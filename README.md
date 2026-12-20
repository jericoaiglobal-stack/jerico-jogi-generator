# Jerico Jogi Generátor

Eladható jogidokumentum-generátor magyar webshopoknak: ÁSZF, adatkezelési tájékoztató, süti-tájékoztató, elállási nyilatkozat, impresszum, valamint tokenes vélemény-kezelés. Csomagok: classic, elite, global.

> A szövegek sablonok, nem jogi tanácsadás. Dokumentum nyilvánosan csak ügyvédi jóváhagyás (`lawyer_approved`) után jelenhet meg.

## Oldalak
| Fájl | Funkció |
|---|---|
| `landing.html` | Eladási nyitóoldal (classic / elite / global) |
| `index.html` + `app.js` | Webshop-adatok űrlap → előnézet, HTML letöltés, PDF nyomtatás, beágyazható link |
| `embed.html` + `embed.js` | Beágyazható dokumentumnézet (`embed.html?doc=aszf#<adat>`) |
| `auth.html` + `auth.js` | Supabase magic-link belépés, boltok kezelése |
| `review.html` + `review.js` | Vélemény beküldése egyszer használatos tokennel (`?t=<token>`) |
| `admin.html` + `admin.js` | Boltok, vélemény-tokenek, vélemények kezelése |
| `nav.js` | Közös menü |
| `templates/hu/*.md` | Magyar sablonok `{{változókkal}}` |
| `supabase/migrations/0001_init.sql` | Séma + RLS + RPC-k |
| `404.html` | Hibaoldal (noindex) |
| `favicon.svg` | Ikon |
| `robots.txt`, `sitemap.xml` | Keresőmotor-beállítás (review/embed/admin/auth kizárva) |

## Telepítés
1. Supabase-projekt: futtasd a `supabase/migrations/0001_init.sql` migrációt.
2. `config.js`: add meg a Supabase URL-t és a **publishable (anon)** kulcsot. Service role kulcsot soha ne tegyél a frontendbe.
3. GitHub Pages: Settings → Pages → Branch: `main`, mappa: `/ (root)`.

## Biztonság
- RLS minden táblán (shops, templates, documents, review_tokens, reviews).
- Dokumentum csak hitelesített boltnál és ügyvéd által jóváhagyott sablonból nyilvános.
- Vélemény csak érvényes, fel nem használt, nem lejárt tokennel küldhető be (`submit_review` RPC).
- Sablon jóváhagyása és bolt hitelesítése csak szerveroldalon (service role).

## Ügyvédi ellenőrzés

A sablonok élesítése előtti ügyvédi ellenőrzőlista: [LAWYER_REVIEW.md](LAWYER_REVIEW.md). Dokumentum nyilvánosan csak `lawyer_approved` után jelenhet meg.

## Telepítés

Lásd: [DEPLOY.md](DEPLOY.md)
