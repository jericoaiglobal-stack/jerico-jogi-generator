// Közös navigáció – minden oldal betöltheti: <script src="nav.js" defer></script>
(function () {
  var links = [
    ['landing.html', 'Csomagok'],
    ['index.html', 'Generátor'],
    ['auth.html', 'Belépés / boltok'],
    ['admin.html', 'Admin'],
    ['review.html', 'Vélemény']
  ];
  var here = (location.pathname.split('/').pop() || 'index.html');
  var nav = document.createElement('nav');
  nav.setAttribute('aria-label', 'Fő menü');
  nav.style.cssText = 'display:flex;flex-wrap:wrap;gap:12px;padding:10px 16px;background:#0f1e3a;font:14px system-ui,sans-serif';
  links.forEach(function (l) {
    var a = document.createElement('a');
    a.href = l[0];
    a.textContent = l[1];
    a.style.cssText = 'color:' + (l[0] === here ? '#f5c542' : '#fff') + ';text-decoration:none;font-weight:' + (l[0] === here ? '700' : '400');
    if (l[0] === here) a.setAttribute('aria-current', 'page');
    nav.appendChild(a);
  });
  document.body.insertBefore(nav, document.body.firstChild);
})();
