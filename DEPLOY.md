# Telepítés (Jerico Jogi Generátor)

1. **GitHub Pages:** Settings → Pages → Source: `main` / root. (János jóváhagyására vár.)
2. **Supabase:** projekt `jerico-jogi-generator` (EU/Frankfurt, ingyenes). A séma a `supabase/` mappában, migrációként.
3. **config.js:** ide kerül a Supabase URL és a *publishable (anon)* kulcs. Service role kulcsot soha ne tegyél a frontendbe.
4. **Ellenőrzés:** `index.html` (űrlap + előnézet), `auth.html` (belépés), `review.html?token=...` (vélemény), `admin.html`.
5. **Jogi:** nyilvános dokumentum csak `lawyer_approved = true` sablonból jelenhet meg (lásd `LAWYER_REVIEW.md`). A szövegek sablonok, nem jogi tanácsadás.
