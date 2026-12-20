// Beágyazható dokumentum: embed.html?doc=aszf#<base64url JSON adatok>
(function () {
  var DOCS = { aszf: 1, adatkezeles: 1, suti: 1, elallas: 1, impresszum: 1 };
  var RAW = 'https://raw.githubusercontent.com/jericoaiglobal-stack/jerico-jogi-generator/main/templates/hu/';
  var out = document.getElementById('doc');
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function decode(h) {
    try { h = h.replace(/-/g, '+').replace(/_/g, '/'); while (h.length % 4) h += '=';
      return JSON.parse(decodeURIComponent(escape(atob(h)))); } catch (e) { return {}; }
  }
  function md(t) {
    return t.split(/\n{2,}/).map(function (b) {
      var m = b.match(/^(#{1,4})\s+(.*)$/);
      if (m) return '<h' + m[1].length + '>' + m[2] + '</h' + m[1].length + '>';
      if (/^[-*]\s/.test(b)) return '<ul>' + b.split('\n').map(function (l) { return '<li>' + l.replace(/^[-*]\s/, '') + '</li>'; }).join('') + '</ul>';
      return '<p>' + b.replace(/\n/g, '<br>') + '</p>';
    }).join('').replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  }
  var doc = new URLSearchParams(location.search).get('doc');
  function done() { out.setAttribute('aria-busy', 'false'); }
  if (!DOCS[doc]) { out.setAttribute('role', 'alert'); out.textContent = 'Ismeretlen dokumentum. Ellenőrizze a beágyazó linket.'; done(); return; }
  var data = decode(location.hash.slice(1));
  fetch(RAW + doc + '.md').then(function (r) { if (!r.ok) throw new Error('http'); return r.text(); }).then(function (t) {
    t = esc(t).replace(/\{\{\s*([\w.]+)\s*\}\}/g, function (_, k) { return data[k] != null && data[k] !== '' ? esc(data[k]) : '[' + k + ']'; });
    out.innerHTML = md(t) + '<p class="note">Sablon alapú dokumentum, nem minősül jogi tanácsadásnak. Közzététel előtt ügyvédi ellenőrzés szükséges.</p>';
    done();
  }).catch(function (e) { out.setAttribute('role', 'alert'); out.textContent = (e && e.message === 'http') ? 'A dokumentum sablonja nem található. Kérjük, próbálja később.' : 'Hálózati hiba: a dokumentum nem tölthető be. Ellenőrizze az internetkapcsolatot, majd frissítse az oldalt.'; done(); });
})();
