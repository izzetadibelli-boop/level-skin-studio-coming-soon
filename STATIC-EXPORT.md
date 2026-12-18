# Static launch build (www.levelskinstudio.be)

The live site is hosted as a Render static site, so the public pages are exported as static HTML
(rendered from this Next.js app with its local SQLite seed data) into the `main` branch root.

Flags (src/lib/features.ts):
- RESERVATIONS_ENABLED = false  -> booking + customer account pages show "Réservations en ligne bientôt disponibles".
  Set to true (or NEXT_PUBLIC_RESERVATIONS_ENABLED=true) to bring reservations back.
- SHOW_ADMIN_LINK = false       -> hides the footer /admin link on the static hosting.
- HIDE_DEMO_CONTENT = true      -> hides seeded example practitioners, example hours/closed days and example testimonials.

The booking wizard, account pages, API routes, Prisma schema and admin panel are all kept intact in this branch.
