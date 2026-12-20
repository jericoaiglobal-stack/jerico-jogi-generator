(function () {
  var TPL_VERSION = 'hu-2026.12-v1';
  'use strict';
  var BASE = 'https://raw.githubusercontent.com/jericoaiglobal-stack/jerico-jogi-generator/main/templates/hu/';
  var DOCS = [
    { id: 'aszf', title: 'ÁSZF' },
    { id: 'adatkezeles', title: 'Adatkezelési tájékoztató' },
    { id: 'suti', title: 'Süti-tájékoztató' },
    { id: 'elallas', title: 'Elállási nyilatkozat' },
    { id: 'impresszum', title: 'Impresszum' }
  ];
  var LABELS = {
    cegnev: 'Cégnév', szekhely: 'Székhely', cegjegyzekszam: 'Cégjegyzékszám / nyilv. szám',
    adoszam: 'Adószám', email: 'E-mail', telefon: 'Telefon', webshop_url: 'Webshop címe',
    tarhely_neve: 'Tárhelyszolgáltató neve', tarhely_cime: 'Tárhelyszolgáltató címe',
    tarhely_email: 'Tárhelyszolgáltató e-mail', hataly_kezdete: 'Hatály kezdete',
    afa_szoveg: 'ÁFA szöveg (pl. „bruttó, az ÁFÁ-t tartalmazzák”)', fizetesi_modok: 'Fizetési módok',
    szallitasi_modok: 'Szállítási módok', szallitasi_ido: 'Szállítási idő', panasz_elerhetoseg: 'Panasz elérhetősége'
  };
  var texts = {};
  var current = 'aszf';
  var STORE = 'jjg_adatok';
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function vars(t) { var m = t.match(/\{\{\s*([a-z0-9_]+)\s*\}\}/gi) || []; return m.map(function (x) { return x.replace(/[{}\s]/g, ''); }); }
  function data() { try { return JSON.parse(localStorage.getItem(STORE) || '{}'); } catch (e) { return {}; } }
  function fill(t, d) { return t.replace(/\{\{\s*([a-z0-9_]+)\s*\}\}/gi, function (_, k) { return d[k] ? esc(d[k]) : '<mark>[' + esc(LABELS[k] || k) + ']</mark>'; }); }
  function inline(s) { return s.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>'); }
  function md(src) {
    var out = [], list = null;
    src.split('\n').forEach(function (line) {
      var m;
      if ((m = line.match(/^(-|\d+\.)\s+(.*)/))) { var tag = m[1] === '-' ? 'ul' : 'ol'; if (list !== tag) { if (list) out.push('</' + list + '>'); out.push('<' + tag + '>'); list = tag; } out.push('<li>' + inline(m[2]) + '</li>'); return; }
      if (list) { out.push('</' + list + '>'); list = null; }
      if ((m = line.match(/^(#{1,3})\s+(.*)/))) out.push('<h' + m[1].length + '>' + inline(m[2]) + '</h' + m[1].length + '>');
      else if ((m = line.match(/^>\s?(.*)/))) out.push('<blockquote>' + inline(m[1]) + '</blockquote>');
      else if (line.trim()) out.push('<p>' + inline(line) + '</p>');
    });
    if (list) out.push('</' + list + '>');
    return out.join('\n');
  }
  function buildForm() {
    var all = [];
    Object.keys(texts).forEach(function (k) { vars(texts[k]).forEach(function (v) { if (all.indexOf(v) < 0) all.push(v); }); });
    var d = data(), f = document.getElementById('form');
    f.innerHTML = all.map(function (v) { return '<label>' + esc(LABELS[v] || v) + '<input name="' + v + '" value="' + esc(d[v] || '') + '"></label>'; }).join('');
    function check(el) { var n = el.name, v = el.value.trim(), ok = true, msg = '';
    if (!v) { ok = false; msg = 'Kötelező mező'; }
    else if (/mail/i.test(n) && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) { ok = false; msg = 'Érvénytelen e-mail-cím'; }
    else if (/adoszam|tax/i.test(n) && !/^\d{8}-\d-\d{2}$/.test(v)) { ok = false; msg = 'Formátum: 12345678-1-23'; }
    else if (/telefon|phone/i.test(n) && !/^\+?[\d\s\-\/()]{7,}$/.test(v)) { ok = false; msg = 'Érvénytelen telefonszám'; }
    el.style.borderColor = ok ? '' : '#c0392b'; el.title = msg; el.setAttribute('aria-invalid', ok ? 'false' : 'true'); return ok; }
    f.addEventListener('blur', function (e) { if (e.target.name) check(e.target); }, true);
    f.addEventListener('input', function (e) { check(e.target); var dd = data(); dd[e.target.name] = e.target.value; localStorage.setItem(STORE, JSON.stringify(dd)); render(); });
  }
  function render() {
    var t = texts[current] || '';
    document.getElementById('preview').innerHTML = md(fill(t, data())) + '<footer class="docver" style="margin-top:2em;font-size:.8em;color:#666;border-top:1px solid #ddd;padding-top:.5em">Sablonverzió: ' + TPL_VERSION + ' · Generálva: ' + new Date().toLocaleDateString('hu-HU') + ' · Sablon, nem jogi tanácsadás; közzététel előtt ügyvédi jóváhagyás szükséges.</footer>';
    document.querySelectorAll('#tabs button').forEach(function (b) { var on = b.dataset.id === current; b.classList.toggle('on', on); b.setAttribute('aria-selected', on ? 'true' : 'false'); b.tabIndex = on ? 0 : -1; });
  }
  function download() {
    var doc = DOCS.filter(function (x) { return x.id === current; })[0];
    var html = '<!doctype html><html lang="hu"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><title>' + esc(doc.title) + '</title><style>body{font-family:system-ui,sans-serif;max-width:800px;margin:2em auto;padding:0 1em;line-height:1.55}h1,h2,h3{break-after:avoid;page-break-after:avoid}p,li,table,tr,footer{break-inside:avoid;page-break-inside:avoid}@media print{body{margin:0;max-width:none}}</style></head><body>' + document.getElementById('preview').innerHTML + '</body></html>';
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
    a.download = doc.id + '.html'; a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
    var st = document.querySelector('.sr-status'); if (st) { st.textContent = doc.title + ' let\u00f6ltve (HTML).'; setTimeout(function () { st.textContent = ''; }, 3000); }
    var b = document.getElementById('dl'), t = b.textContent; b.textContent = 'Let\u00f6ltve \u2713'; setTimeout(function () { b.textContent = t; }, 2000);
  }
  function init() {
    var tabs = document.getElementById('tabs');
    tabs.innerHTML = DOCS.map(function (d) { return '<button type="button" role="tab" aria-controls="preview" data-id="' + d.id + '">' + esc(d.title) + '</button>'; }).join('');
    tabs.setAttribute('role', 'tablist');
    tabs.addEventListener('keydown', function (e) {
      var keys = { ArrowRight: 1, ArrowLeft: -1, Home: 'h', End: 'e' };
      if (!(e.key in keys)) return;
      e.preventDefault();
      var i = DOCS.findIndex(function (d) { return d.id === current; });
      var k = keys[e.key];
      i = k === 'h' ? 0 : k === 'e' ? DOCS.length - 1 : (i + k + DOCS.length) % DOCS.length;
      current = DOCS[i].id; render();
      var b = tabs.querySelector('[data-id="' + current + '"]'); if (b) b.focus();
    });
    tabs.addEventListener('click', function (e) { if (e.target.dataset.id) { current = e.target.dataset.id; render(); } });
    document.getElementById('dl').addEventListener('click', download);
    document.getElementById('pdf').addEventListener('click', function () { window.print(); });
    var eb = document.createElement('button'); eb.type = 'button'; eb.id = 'embed'; eb.textContent = 'Beágyazható link másolása';
    document.getElementById('pdf').insertAdjacentElement('afterend', eb);
    var st = document.createElement('span'); st.className = 'sr-status'; st.setAttribute('role', 'status'); st.setAttribute('aria-live', 'polite'); st.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)';
    eb.insertAdjacentElement('afterend', st);
    eb.addEventListener('click', function () {
      var h = btoa(unescape(encodeURIComponent(JSON.stringify(data())))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
      var url = new URL('embed.html?doc=' + current, location.href).href + '#' + h;
      var done = function () { st.textContent = 'A beágyazható link a vágólapra került.'; setTimeout(function () { st.textContent = ''; }, 3000); eb.textContent = 'Link kimásolva ✓'; setTimeout(function () { eb.textContent = 'Beágyazható link másolása'; }, 2000); };
      if (navigator.clipboard) navigator.clipboard.writeText(url).then(done, function () { window.prompt('Beágyazható link:', url); });
      else window.prompt('Beágyazható link:', url);
    });
    var rb = document.createElement('button'); rb.type = 'button'; rb.id = 'reset'; rb.textContent = 'Űrlap törlése';
    eb.insertAdjacentElement('afterend', rb);
    rb.addEventListener('click', function () {
      if (!window.confirm('Biztosan törlöd az összes beírt adatot?')) return;
      localStorage.removeItem(STORE); document.querySelectorAll('#form input').forEach(function (i) { i.value = ''; i.style.borderColor = ''; i.removeAttribute('aria-invalid'); i.title = ''; }); render();
    });
    Promise.all(DOCS.map(function (d) { return fetch(BASE + d.id + '.md').then(function (r) { return r.text(); }).then(function (t) { texts[d.id] = t; }); }))
      .then(function () { buildForm(); render(); })
      .catch(function () { document.getElementById('preview').textContent = 'A sablonok betöltése nem sikerült.'; });
  }
  document.addEventListener('DOMContentLoaded', init);
})();
