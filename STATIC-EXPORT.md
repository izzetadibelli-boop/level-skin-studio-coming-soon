# Static launch build (www.levelskinstudio.be)

The live site is hosted as a Render static site, so the public pages are exported as static HTML
(rendered from this Next.js app with its local SQLite seed data) into the `main` branch root.

Flags (src/lib/features.ts):
- RESERVATIONS_ENABLED = false  -> booking + customer account pages show "Réservations en ligne bientôt disponibles".
  Set to true (or NEXT_PUBLIC_RESERVATIONS_ENABLED=true) to bring reservations back.
- SHOW_ADMIN_LINK = false       -> hides the footer /admin link on the static hosting.
- HIDE_DEMO_CONTENT = true      -> hides seeded example practitioners, example hours/closed days and example testimonials.

The booking wizard, account pages, API routes, Prisma schema and admin panel are all kept intact in this branch.

## Export method (important)
Save the raw server response of each page (`curl http://localhost:3123/<locale>/<page>`), NOT the
browser DOM (`page.content()`). The hydrated DOM contains post-hydration side effects that break
the static copy: leftover streaming reveal scripts (`$RS(...)`, which throw
"Cannot read properties of null (reading 'parentNode')"), `style="--banner: …"` on <html>
(intermittent React hydration error #418), and a client-rendered copy of the cookie banner.
Also copy every `_next/static/media/*.woff2` referenced by the CSS (fallback fonts otherwise 404).
