(function () {
  'use strict';
  var cfg = window.JG_CONFIG || {};
  var $ = function (id) { return document.getElementById(id); };
  function msg(t, err) { var m = $('msg'); m.textContent = t; m.className = err ? 'err' : 'ok'; }
  if (!cfg.SUPABASE_ANON_KEY || !window.supabase) { msg('A belépés még nincs bekapcsolva (hiányzó beállítás).', true); return; }
  var sb = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY);
  function slugify(s) {
    return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48);
  }
  async function refresh() {
    var u = (await sb.auth.getUser()).data.user;
    $('login').hidden = !!u; $('app').hidden = !u;
    if (!u) return;
    $('who').textContent = u.email;
    var r = await sb.from('shops').select('id,name,slug,plan,verified_at').order('created_at');
    if (r.error) { msg(r.error.message, true); return; }
    var ul = $('shops'); ul.innerHTML = '';
    r.data.forEach(function (s) {
      var li = document.createElement('li');
      li.textContent = s.name + ' (' + s.slug + ') – ' + s.plan + (s.verified_at ? ' – hitelesített' : ' – hitelesítésre vár');
      ul.appendChild(li);
    });
    if (!r.data.length) ul.innerHTML = '<li>Még nincs boltod.</li>';
  }
  $('loginForm').addEventListener('submit', async function (e) {
    e.preventDefault();
    var r = await sb.auth.signInWithOtp({ email: $('email').value.trim(), options: { emailRedirectTo: location.href.split('#')[0] } });
    msg(r.error ? r.error.message : 'Elküldtük a belépő linket az e-mail címedre.', !!r.error);
  });
  $('shopForm').addEventListener('submit', async function (e) {
    e.preventDefault();
    var u = (await sb.auth.getUser()).data.user; if (!u) return;
    var name = $('shopName').value.trim(); if (!name) return;
    var r = await sb.from('shops').insert({ owner_id: u.id, name: name, slug: slugify(name) + '-' + Math.random().toString(36).slice(2, 6), plan: $('plan').value });
    msg(r.error ? r.error.message : 'Bolt létrehozva.', !!r.error);
    if (!r.error) { $('shopName').value = ''; refresh(); }
  });
  $('logout').addEventListener('click', async function () { await sb.auth.signOut(); refresh(); });
  sb.auth.onAuthStateChange(function () { refresh(); });
  refresh();
})();
