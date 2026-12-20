// Tokenes véleménybeküldés: csak érvényes, fel nem használt tokennel (submit_review RPC)
(function () {
  var msg = document.getElementById('msg');
  var form = document.getElementById('f');
  var starsEl = document.getElementById('stars');
  var rating = 0;
  function say(t, cls) { msg.textContent = t; msg.className = cls || ''; }
  var token = new URLSearchParams(location.search).get('t') || '';
  if (!/^[0-9a-f]{48}$/.test(token)) { form.hidden = true; say('Érvénytelen vagy hiányzó értékelő link.', 'err'); return; }
  for (var i = 1; i <= 5; i++) {
    (function (n) {
      var b = document.createElement('button');
      b.type = 'button'; b.textContent = '★'; b.setAttribute('aria-label', n + ' csillag');
      b.setAttribute('aria-pressed', 'false');
      b.onclick = function () { rating = n; paint(); };
      b.onkeydown = function (e) { var k = e.key, t = null; if (k === 'ArrowRight' || k === 'ArrowUp') t = Math.min(5, n + 1); else if (k === 'ArrowLeft' || k === 'ArrowDown') t = Math.max(1, n - 1); else if (k === 'Home') t = 1; else if (k === 'End') t = 5; if (t) { e.preventDefault(); rating = t; paint(); starsEl.children[t - 1].focus(); } };
      starsEl.appendChild(b);
    })(i);
  }
  function paint() { Array.prototype.forEach.call(starsEl.children, function (b, i) { b.className = i < rating ? 'on' : ''; b.setAttribute('aria-pressed', i + 1 === rating ? 'true' : 'false'); }); }
  var cfg = window.JG_CONFIG || {};
  if (!cfg.SUPABASE_ANON_KEY || !window.supabase) { say('A véleménybeküldés még nincs bekapcsolva.', 'err'); document.getElementById('send').disabled = true; return; }
  var sb = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY);
  form.onsubmit = async function (e) {
    e.preventDefault();
    if (!rating) { say('Kérjük, válasszon 1–5 csillagot.', 'err'); return; }
    var btn = document.getElementById('send'); btn.disabled = true;
    btn.setAttribute('aria-busy', 'true'); say('Küldés folyamatban…', '');
    var res;
    try { res = await sb.rpc('submit_review', { p_token: token, p_rating: rating, p_body: document.getElementById('body').value.slice(0, 2000) }); }
    catch (err) { res = { error: { message: 'network' } }; }
    finally { btn.removeAttribute('aria-busy'); }
    if (res.error && res.error.message === 'network') { btn.disabled = false; say('Nincs kapcsolat a szerverrel. Ellenőrizze az internetet, és próbálja újra.', 'err'); return; }
    if (res.error) {
      btn.disabled = false;
      say(/invalid_or_used_token/.test(res.error.message) ? 'Ez a link már fel lett használva vagy lejárt.' : 'Hiba történt, próbálja újra.', 'err');
      return;
    }
    form.hidden = true; say('Köszönjük a véleményét!', 'ok');
  };
})();
