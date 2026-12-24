/**
 * Feature flags for the public site.
 *
 * RESERVATIONS_ENABLED — online booking, customer accounts ("Mon espace" / sign in)
 * and the related links. Kept in the codebase but PASSIVE (false) since launch day
 * (18 December 2026) at the owner's request: "Kaldırma, pasif kalsın".
 *
 * To re-enable reservations later: set RESERVATIONS_ENABLED to true below
 * (or set the environment variable NEXT_PUBLIC_RESERVATIONS_ENABLED=true), rebuild.
 * Nothing else needs to change: booking pages, wizard, APIs, accounts and admin stay intact.
 */
export const RESERVATIONS_ENABLED: boolean =
  process.env.NEXT_PUBLIC_RESERVATIONS_ENABLED === "false" ? false : true;

/**
 * Footer link to /admin. The admin panel needs the Node server + database, which the
 * static launch hosting does not run, so the public link is hidden (the admin code is intact).
 */
export const SHOW_ADMIN_LINK: boolean = false;

/**
 * Public launch content switch. When true, demo/example data from the seed
 * (example practitioner profiles, example closed days, placeholder opening hours)
 * is not shown, and the example testimonials are left out.
 */
export const HIDE_DEMO_CONTENT: boolean = true;

/** Public contact address shown when online reservations are passive. */
export const CONTACT_EMAIL = "info@levelskinstudio.be";

export const reservationsPausedCopy = {
  eyebrow: { fr: "Réservations", nl: "Reserveringen", en: "Reservations" },
  title: {
    fr: "Réservations en ligne bientôt disponibles",
    nl: "Online reserveren binnenkort beschikbaar",
    en: "Online booking coming soon",
  },
  text: {
    fr: "En attendant, contactez-nous à",
    nl: "Neem intussen contact met ons op via",
    en: "In the meantime, contact us at",
  },
  contact: { fr: "Nous contacter", nl: "Contacteer ons", en: "Contact us" },
  services: { fr: "Découvrir nos soins", nl: "Ontdek onze behandelingen", en: "Discover our treatments" },
} as const;
