-- Jerico Jogi Generátor – alapséma, RLS minden táblán, biztonságos RPC-k
create extension if not exists pgcrypto;

create table if not exists public.shops (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references auth.users not null,
  slug text unique not null,
  name text not null,
  company jsonb not null default '{}'::jsonb,
  settings jsonb not null default '{}'::jsonb,
  plan text not null default 'classic' check (plan in ('classic','elite','global')),
  verified_at timestamptz,
  created_at timestamptz default now()
);

create table if not exists public.templates (
  id uuid primary key default gen_random_uuid(),
  doc_type text not null check (doc_type in ('aszf','privacy','cookie','withdrawal','impresszum')),
  lang text not null default 'hu',
  version int not null,
  body text not null,
  lawyer_approved boolean not null default false,
  published_at timestamptz,
  unique (doc_type, lang, version)
);

create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid references public.shops on delete cascade not null,
  template_id uuid references public.templates not null,
  doc_type text not null,
  html text not null,
  generated_at timestamptz default now()
);

create table if not exists public.review_tokens (
  token text primary key default encode(gen_random_bytes(24),'hex'),
  shop_id uuid references public.shops on delete cascade not null,
  order_ref text not null,
  expires_at timestamptz not null default now() + interval '60 days',
  used_at timestamptz
);

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid references public.shops on delete cascade not null,
  rating int not null check (rating between 1 and 5),
  body text check (char_length(body) <= 2000),
  order_ref text not null,
  created_at timestamptz default now()
);

alter table public.shops enable row level security;
alter table public.templates enable row level security;
alter table public.documents enable row level security;
alter table public.review_tokens enable row level security;
alter table public.reviews enable row level security;

-- shops: csak a tulajdonos
create policy shops_owner on public.shops for all
  using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

-- templates: csak ügyvéd által jóváhagyott, közzétett sablon olvasható; írni csak service role tud
create policy templates_public_read on public.templates for select
  using (lawyer_approved and published_at is not null);

-- documents: tulajdonos mindent lát; nyilvános csak hitelesített bolt + jóváhagyott sablon esetén
create policy documents_owner on public.documents for all
  using (exists (select 1 from public.shops s where s.id = shop_id and s.owner_id = auth.uid()))
  with check (exists (select 1 from public.shops s where s.id = shop_id and s.owner_id = auth.uid()));
create policy documents_public_read on public.documents for select
  using (exists (select 1 from public.shops s where s.id = shop_id and s.verified_at is not null)
     and exists (select 1 from public.templates t where t.id = template_id and t.lawyer_approved and t.published_at is not null));

-- review_tokens: csak a bolt tulajdonosa kezeli; anon semmit nem lát
create policy review_tokens_owner on public.review_tokens for all
  using (exists (select 1 from public.shops s where s.id = shop_id and s.owner_id = auth.uid()))
  with check (exists (select 1 from public.shops s where s.id = shop_id and s.owner_id = auth.uid()));

-- reviews: nyilvánosan olvasható hitelesített boltnál; tulajdonos olvashat/törölhet; beszúrás csak RPC-n át
create policy reviews_public_read on public.reviews for select
  using (exists (select 1 from public.shops s where s.id = shop_id and s.verified_at is not null));
create policy reviews_owner_read on public.reviews for select
  using (exists (select 1 from public.shops s where s.id = shop_id and s.owner_id = auth.uid()));
create policy reviews_owner_delete on public.reviews for delete
  using (exists (select 1 from public.shops s where s.id = shop_id and s.owner_id = auth.uid()));

-- Vélemény beküldése csak érvényes, fel nem használt, le nem járt tokennel (atomikus)
create or replace function public.submit_review(p_token text, p_rating int, p_body text)
returns uuid language plpgsql security definer set search_path = public as $$
declare t public.review_tokens; rid uuid;
begin
  update public.review_tokens set used_at = now()
   where token = p_token and used_at is null and expires_at > now()
   returning * into t;
  if t.token is null then raise exception 'invalid_or_used_token'; end if;
  insert into public.reviews(shop_id, rating, body, order_ref)
  values (t.shop_id, p_rating, left(p_body, 2000), t.order_ref) returning id into rid;
  return rid;
end $$;
revoke all on function public.submit_review(text,int,text) from public;
grant execute on function public.submit_review(text,int,text) to anon, authenticated;

-- Nyilvános dokumentum lekérése slug + típus alapján (beágyazható linkhez)
create or replace function public.get_public_document(p_slug text, p_doc_type text)
returns table(html text, generated_at timestamptz) language sql stable security invoker set search_path = public as $$
  select d.html, d.generated_at from public.documents d
  join public.shops s on s.id = d.shop_id
  where s.slug = p_slug and d.doc_type = p_doc_type
  order by d.generated_at desc limit 1;
$$;
grant execute on function public.get_public_document(text,text) to anon, authenticated;
