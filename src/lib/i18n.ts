import { blockedMessages } from "./blocked-slots";
export const locales = ["fr", "nl", "en"] as const;
export type Locale = (typeof locales)[number];
export type L10n = { fr: string; nl: string; en: string };

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}

export function tx(locale: Locale, item: L10n) {
  return item[locale];
}

export function l3(locale: Locale, fr: string, nl: string, en: string) {
  return locale === "nl" ? nl : locale === "en" ? en : fr;
}

export function locTag(locale: Locale) {
  return locale === "nl" ? "nl-BE" : locale === "en" ? "en-GB" : "fr-BE";
}

export const ui = {
  meta: {
    home: { fr: "Studio de soins à Bruxelles", nl: "Huidstudio in Brussel", en: "Skin studio in Brussels" },
    services: { fr: "Soins", nl: "Behandelingen", en: "Services" },
    about: { fr: "Le studio", nl: "Het atelier", en: "The studio" },
    gallery: { fr: "Galerie", nl: "Galerij", en: "Gallery" },
    contact: { fr: "Contact", nl: "Contact", en: "Contact" },
    booking: { fr: "Réserver", nl: "Reserveren", en: "Book" },
    account: { fr: "Compte", nl: "Account", en: "Account" },
    privacy: { fr: "Confidentialité", nl: "Privacy", en: "Privacy" },
    cookies: { fr: "Cookies", nl: "Cookies", en: "Cookies" },
    login: { fr: "Connexion", nl: "Aanmelden", en: "Sign in" },
    signup: { fr: "Créer un compte", nl: "Account aanmaken", en: "Create an account" },
    confirmation: { fr: "Confirmation", nl: "Bevestiging", en: "Confirmation" },
  },
  nav: {
    home: { fr: "Accueil", nl: "Home", en: "Home" },
    services: { fr: "Soins", nl: "Behandelingen", en: "Services" },
    about: { fr: "Le studio", nl: "Het atelier", en: "The studio" },
    aboutMe: { fr: "About me", nl: "Over mij", en: "About me" },
    gallery: { fr: "Galerie", nl: "Galerij", en: "Gallery" },
    contact: { fr: "Contact", nl: "Contact", en: "Contact" },
    book: { fr: "Réserver", nl: "Reserveren", en: "Book" },
    account: { fr: "Compte", nl: "Account", en: "Account" },
    signIn: { fr: "Connexion", nl: "Aanmelden", en: "Sign in" },
    myAccount: { fr: "Mon compte", nl: "Mijn account", en: "My account" },
    adminLink: { fr: "Administration", nl: "Beheer", en: "Admin" },
    logout: { fr: "Se déconnecter", nl: "Afmelden", en: "Log out" },
    menu: { fr: "Menu", nl: "Menu", en: "Menu" },
    close: { fr: "Fermer", nl: "Sluiten", en: "Close" },
  },
  footer: {
    visit: { fr: "Adresse", nl: "Adres", en: "Address" },
    hours: { fr: "Horaires", nl: "Openingsuren", en: "Hours" },
    legal: { fr: "Informations", nl: "Informatie", en: "Information" },
    rights: { fr: "Tous droits réservés", nl: "Alle rechten voorbehouden", en: "All rights reserved" },
    example: { fr: "Contenu d'exemple", nl: "Voorbeeldinhoud", en: "Example content" },
  },
  cookie: {
    text: {
      fr: "Ce site n'utilise que des cookies essentiels : session, langue et mémorisation de ce choix. Aucun cookie publicitaire.",
      nl: "Deze site gebruikt alleen essentiële cookies: sessie, taal en het onthouden van deze keuze. Geen advertentiecookies.",
      en: "This site uses only essential cookies: session, language and remembering this choice. No advertising cookies.",
    },
    accept: { fr: "Accepter", nl: "Aanvaarden", en: "Accept" },
    refuse: { fr: "Refuser", nl: "Weigeren", en: "Refuse" },
    more: { fr: "En savoir plus", nl: "Meer info", en: "Learn more" },
  },
  home: {
    discover: { fr: "Découvrir les soins", nl: "Ontdek de behandelingen", en: "View the services" },
    book: { fr: "Prendre rendez-vous", nl: "Afspraak maken", en: "Book an appointment" },
    servicesEyebrow: { fr: "La carte", nl: "Het aanbod", en: "The menu" },
    servicesTitle: { fr: "Soins du moment", nl: "Zorgen van het moment", en: "Treatments" },
    allServices: { fr: "Tous les soins", nl: "Alle behandelingen", en: "All services" },
    stories: { fr: "Paroles", nl: "Stemmen", en: "Notes" },
    gallery: { fr: "Le lieu", nl: "De plek", en: "The room" },
    seeGallery: { fr: "Voir la galerie", nl: "Bekijk de galerij", en: "See the gallery" },
    ctaTitle: { fr: "Une heure pour votre peau.", nl: "Een uur voor uw huid.", en: "An hour for your skin." },
    ctaText: {
      fr: "Choisissez un soin, un horaire, et laissez le reste au studio.",
      nl: "Kies een behandeling en een uur. De rest laten wij aan het atelier.",
      en: "Choose a treatment and a time. The studio will take care of the rest.",
    },
    brandsEyebrow: { fr: "Nos marques", nl: "Onze merken", en: "Our brands" },
    brandsTitle: { fr: "mesoestetic en cabine", nl: "mesoestetic in de cabine", en: "mesoestetic in the treatment room" },
    brandsText: {
      fr: "Le studio travaille avec les soins professionnels mesoestetic. Cette mention présente les produits utilisés en cabine. Elle n'est pas un partenariat officiel et n'implique aucune approbation de la marque.",
      nl: "Het atelier werkt met de professionele verzorging van mesoestetic. Deze vermelding toont de producten die in de cabine worden gebruikt. Ze is geen officiële samenwerking en houdt geen erkenning van het merk in.",
      en: "The studio works with mesoestetic professional skincare. This note presents the products used in the treatment room. It is not an official partnership and does not imply an endorsement by the brand.",
    },
  },
  services: {
    book: { fr: "Réserver ce soin", nl: "Deze behandeling reserveren", en: "Book this treatment" },
    lede: {
      fr: "Éclat, purification et correction ciblée.",
      nl: "Glans, zuivering en gerichte correctie.",
      en: "Radiance, purification and targeted correction.",
    },
    consult: { fr: "Sur consultation", nl: "Op consultatie", en: "On consultation" },
    empty: { fr: "Les soins seront publiés ici.", nl: "De behandelingen verschijnen hier.", en: "Treatments will be published here." },
  },
  about: {
    team: { fr: "L'équipe", nl: "Het team", en: "The team" },
    teamLede: {
      fr: "Profils d'exemple. Les fiches se modifient dans l'administration.",
      nl: "Voorbeeldprofielen. De fiches wijzigt u in het beheerpaneel.",
      en: "Example profiles. Edit them in the admin panel.",
    },
  },
  gallery: {
    lede: {
      fr: "Les soins professionnels mesoestetic utilisés en cabine. Les étiquettes restent entières.",
      nl: "De professionele mesoestetic-verzorging in de cabine. De etiketten blijven heel.",
      en: "The mesoestetic professional products used in the treatment room. Labels stay whole.",
    },
    empty: { fr: "La galerie est encore vide.", nl: "De galerij is nog leeg.", en: "The gallery is still empty." },
  },
  contact: {
    lede: {
      fr: "Une question, un conseil ? Écrivez-nous, nous vous répondrons avec plaisir.",
      nl: "Een vraag of advies nodig? Schrijf ons, we antwoorden u graag.",
      en: "A question or some advice? Write to us, we will be happy to answer.",
    },
    phone: { fr: "Téléphone", nl: "Telefoon", en: "Phone" },
    email: { fr: "E-mail", nl: "E-mail", en: "Email" },
    whatsapp: { fr: "Écrire sur WhatsApp", nl: "Schrijven via WhatsApp", en: "Message on WhatsApp" },
    instagram: { fr: "Instagram", nl: "Instagram", en: "Instagram" },
    map: { fr: "Carte — Rue de l'Écuyer 5, Bruxelles", nl: "Kaart — Rue de l'Écuyer 5, Brussel", en: "Map — Rue de l'Écuyer 5, Brussels" },
    hours: { fr: "Ouverture", nl: "Openingsuren", en: "Opening hours" },
    closed: { fr: "Fermé", nl: "Gesloten", en: "Closed" },
  },
  booking: {
    eyebrow: { fr: "Rendez-vous", nl: "Afspraak", en: "Appointment" },
    title: { fr: "Réserver", nl: "Reserveren", en: "Book" },
    lede: {
      fr: "Quatre étapes. Le créneau est bloqué dès la confirmation, sans double réservation.",
      nl: "Vier stappen. Het uur wordt bij bevestiging geblokkeerd, zonder dubbele boeking.",
      en: "Four steps. The time is held as soon as you confirm, with no double booking.",
    },
    steps: {
      fr: "Soin|Praticienne|Horaire|Coordonnées",
      nl: "Behandeling|Specialist|Moment|Gegevens",
      en: "Service|Practitioner|Time|Details",
    },
    any: { fr: "Sans préférence", nl: "Geen voorkeur", en: "No preference" },
    anyHint: {
      fr: "Nous attribuons la praticienne disponible.",
      nl: "We wijzen de beschikbare specialist toe.",
      en: "We assign whoever is available.",
    },
    continue: { fr: "Continuer", nl: "Verder", en: "Continue" },
    back: { fr: "Retour", nl: "Terug", en: "Back" },
    confirm: { fr: "Confirmer le rendez-vous", nl: "Afspraak bevestigen", en: "Confirm appointment" },
    name: { fr: "Nom", nl: "Naam", en: "Name" },
    email: { fr: "E-mail", nl: "E-mail", en: "Email" },
    phone: { fr: "Téléphone", nl: "Telefoon", en: "Phone" },
    notes: { fr: "Note pour le studio", nl: "Nota voor het atelier", en: "Note for the studio" },
    notesPh: { fr: "Facultatif", nl: "Optioneel", en: "Optional" },
    noSlots: { fr: "Aucun créneau ce jour-là.", nl: "Geen uren op deze dag.", en: "No times on this day." },
    pickDay: { fr: "Choisissez un jour ouvert.", nl: "Kies een open dag.", en: "Choose an open day." },
    pickService: { fr: "Choisissez d'abord un soin.", nl: "Kies eerst een behandeling.", en: "Choose a treatment first." },
    accountHint: {
      fr: "Vous avez déjà un compte ?",
      nl: "Heeft u al een account?",
      en: "Already have an account?",
    },
    login: { fr: "Se connecter", nl: "Aanmelden", en: "Sign in" },
    sending: { fr: "Confirmation…", nl: "Bevestigen…", en: "Confirming…" },
    nonePract: { fr: "Aucune praticienne pour ce soin.", nl: "Geen specialist voor deze behandeling.", en: "No practitioner for this treatment." },
  },
  confirm: {
    title: {
      fr: "Votre rendez-vous est confirmé.",
      nl: "Uw afspraak is bevestigd.",
      en: "Your appointment is confirmed.",
    },
    text: {
      fr: "Merci pour votre confiance.\n\nNous avons hâte de vous accueillir chez Level Skin Studio pour un moment dédié à votre peau.\n\nÀ très bientôt.",
      nl: "Bedankt voor uw vertrouwen.\n\nWe kijken ernaar uit om u te verwelkomen bij Level Skin Studio voor een moment gewijd aan uw huid.\n\nTot heel binnenkort.",
      en: "Thank you for your trust.\n\nWe look forward to welcoming you at Level Skin Studio for a moment dedicated to your skin.\n\nSee you very soon.",
    },
    spamNote: {
      fr: "Vous ne recevez pas l’e-mail ? Pensez à vérifier votre dossier spam ou courriers indésirables.",
      nl: "Geen e-mail ontvangen? Controleer dan ook uw map spam of ongewenste e-mail.",
      en: "Didn't receive the email? Please check your spam or junk folder.",
    },
    when: { fr: "Quand", nl: "Wanneer", en: "When" },
    service: { fr: "Soin", nl: "Behandeling", en: "Service" },
    with: { fr: "Avec", nl: "Bij", en: "With" },
    studio: { fr: "Le studio", nl: "Het atelier", en: "The studio" },
    ref: { fr: "Référence", nl: "Referentie", en: "Reference" },
    cancelled: {
      fr: "Votre rendez-vous a bien été annulé.\n\nVous pouvez réserver un nouveau rendez-vous à tout moment sur notre site.\n\nAu plaisir de vous accueillir prochainement chez Level Skin Studio.",
      nl: "Uw afspraak is geannuleerd.\n\nU kunt op elk moment een nieuwe afspraak boeken via onze website.\n\nWe hopen u binnenkort weer te mogen verwelkomen bij Level Skin Studio.",
      en: "Your appointment has been cancelled.\n\nYou can book a new appointment at any time on our website.\n\nWe look forward to welcoming you soon at Level Skin Studio.",
    },
    completed: { fr: "Ce rendez-vous est passé.", nl: "Deze afspraak is voorbij.", en: "This appointment has passed." },
    addToAccount: { fr: "Créer un compte pour le retrouver", nl: "Maak een account om hem terug te vinden", en: "Create an account to find it again" },
    backHome: { fr: "Retour à l'accueil", nl: "Terug naar home", en: "Back home" },
  },
  manage: {
    cancel: { fr: "Annuler", nl: "Annuleren", en: "Cancel" },
    reschedule: { fr: "Déplacer", nl: "Verplaatsen", en: "Reschedule" },
    keep: { fr: "Conserver ce rendez-vous", nl: "Afspraak behouden", en: "Keep this appointment" },
    confirmCancel: { fr: "Confirmer l'annulation", nl: "Annulering bevestigen", en: "Confirm cancellation" },
    saveMove: { fr: "Enregistrer le nouvel horaire", nl: "Nieuw uur bewaren", en: "Save the new time" },
    policy: {
      fr: "Annulation et déplacement en ligne jusqu'à {hours} h avant le rendez-vous.",
      nl: "Online annuleren of verplaatsen tot {hours} u voor de afspraak.",
      en: "Cancel or reschedule online up to {hours} h before the appointment.",
    },
    locked: {
      fr: "Le délai de modification en ligne est passé. Contactez le studio.",
      nl: "De termijn voor online wijzigen is verstreken. Contacteer het atelier.",
      en: "The online change window has passed. Please contact the studio.",
    },
    doneCancel: {
      fr: "Votre rendez-vous a bien été annulé.\n\nVous pouvez réserver un nouveau rendez-vous à tout moment sur notre site.\n\nAu plaisir de vous accueillir prochainement chez Level Skin Studio.",
      nl: "Uw afspraak is geannuleerd.\n\nU kunt op elk moment een nieuwe afspraak boeken via onze website.\n\nWe hopen u binnenkort weer te mogen verwelkomen bij Level Skin Studio.",
      en: "Your appointment has been cancelled.\n\nYou can book a new appointment at any time on our website.\n\nWe look forward to welcoming you soon at Level Skin Studio.",
    },
    doneMove: { fr: "Le rendez-vous est déplacé.", nl: "De afspraak is verplaatst.", en: "The appointment has been moved." },
  },
  account: {
    hello: { fr: "Bonjour", nl: "Hallo", en: "Hello" },
    upcoming: { fr: "À venir", nl: "Gepland", en: "Upcoming" },
    past: { fr: "Passés", nl: "Voorbij", en: "Past" },
    emptyUp: { fr: "Aucun rendez-vous à venir.", nl: "Geen komende afspraken.", en: "No upcoming appointments." },
    emptyPast: { fr: "Aucun rendez-vous passé.", nl: "Geen vorige afspraken.", en: "No past appointments." },
    profile: { fr: "Profil", nl: "Profiel", en: "Profile" },
    logout: { fr: "Se déconnecter", nl: "Afmelden", en: "Sign out" },
    book: { fr: "Nouveau rendez-vous", nl: "Nieuwe afspraak", en: "New appointment" },
    save: { fr: "Enregistrer", nl: "Bewaren", en: "Save" },
    saved: { fr: "Profil mis à jour.", nl: "Profiel bijgewerkt.", en: "Profile updated." },
    password: { fr: "Nouveau mot de passe", nl: "Nieuw wachtwoord", en: "New password" },
    currentPassword: { fr: "Mot de passe actuel", nl: "Huidig wachtwoord", en: "Current password" },
    language: { fr: "Langue", nl: "Taal", en: "Language" },
    detail: { fr: "Détail", nl: "Detail", en: "Detail" },
  },
  auth: {
    loginTitle: { fr: "Connexion", nl: "Aanmelden", en: "Sign in" },
    signupTitle: { fr: "Créer un compte", nl: "Account aanmaken", en: "Create an account" },
    identifier: { fr: "E-mail ou identifiant", nl: "E-mail of gebruikersnaam", en: "Email or username" },
    password: { fr: "Mot de passe", nl: "Wachtwoord", en: "Password" },
    submitLogin: { fr: "Entrer", nl: "Binnen", en: "Enter" },
    submitSignup: { fr: "Créer le compte", nl: "Account aanmaken", en: "Create account" },
    noAccount: { fr: "Pas encore de compte ?", nl: "Nog geen account?", en: "No account yet?" },
    hasAccount: { fr: "Déjà inscrite ?", nl: "Al een account?", en: "Already registered?" },
    demo: {
      fr: "Compte exemple : cliente@example.com · Cliente!2026",
      nl: "Voorbeeldaccount: cliente@example.com · Cliente!2026",
      en: "Example account: cliente@example.com · Cliente!2026",
    },
    bad: { fr: "Identifiant ou mot de passe incorrect.", nl: "Onjuiste gegevens.", en: "Incorrect username or password." },
    exists: { fr: "Un compte existe déjà avec cet e-mail.", nl: "Er bestaat al een account met dit e-mailadres.", en: "An account already exists with this email." },
    short: { fr: "Au moins 8 caractères, avec une lettre et un chiffre.", nl: "Minstens 8 tekens, met een letter en een cijfer.", en: "At least 8 characters, with a letter and a number." },
    forgot: { fr: "Mot de passe oublié", nl: "Wachtwoord vergeten", en: "Forgot password" },
    forgotLede: {
      fr: "Indiquez votre e-mail. S'il correspond à un compte, un lien valable deux heures part vers vous.",
      nl: "Vul uw e-mail in. Als die bij een account hoort, sturen we een link die twee uur geldig is.",
      en: "Enter your email. If it matches an account, a link valid for two hours is sent to you.",
    },
    forgotSent: {
      fr: "Si un compte existe pour cette adresse, le lien est en route.",
      nl: "Als er een account bij dit adres hoort, is de link onderweg.",
      en: "If an account exists for this address, the link is on its way.",
    },
    resetTitle: { fr: "Nouveau mot de passe", nl: "Nieuw wachtwoord", en: "New password" },
    confirmPassword: { fr: "Confirmer", nl: "Bevestigen", en: "Confirm" },
    mismatch: { fr: "Les deux mots de passe diffèrent.", nl: "De twee wachtwoorden verschillen.", en: "The two passwords do not match." },
    expired: { fr: "Ce lien n'est plus valable. Demandez-en un nouveau.", nl: "Deze link is niet meer geldig. Vraag een nieuwe.", en: "This link is no longer valid. Ask for a new one." },
    resetDone: { fr: "Mot de passe enregistré.", nl: "Wachtwoord bewaard.", en: "Password saved." },
    rate: { fr: "Trop de tentatives. Réessayez dans quelques minutes.", nl: "Te veel pogingen. Probeer over enkele minuten opnieuw.", en: "Too many attempts. Try again in a few minutes." },
  },
  status: {
    CONFIRMED: { fr: "Confirmé", nl: "Bevestigd", en: "Confirmed" },
    CANCELLED: { fr: "Annulé", nl: "Geannuleerd", en: "Cancelled" },
    COMPLETED: { fr: "Terminé", nl: "Afgerond", en: "Completed" },
  },
  errors: {
    SLOT_TAKEN: {
      fr: "Ce créneau vient d'être pris. Choisissez un autre horaire.",
      nl: "Dit uur is net bezet. Kies een ander moment.",
      en: "That time was just taken. Please choose another.",
    },
    POLICY: {
      fr: "Ce rendez-vous ne peut plus être modifié en ligne.",
      nl: "Deze afspraak kan online niet meer worden gewijzigd.",
      en: "This appointment can no longer be changed online.",
    },
    INVALID: {
      fr: "Merci de vérifier les informations saisies.",
      nl: "Controleer de ingevulde gegevens.",
      en: "Please check the details you entered.",
    },
    RATE: {
      fr: "Trop de réservations pour cette adresse. Contactez le studio.",
      nl: "Te veel boekingen voor dit adres. Contacteer het atelier.",
      en: "Too many bookings for this address. Please contact the studio.",
    },
    NOT_FOUND: { fr: "Introuvable.", nl: "Niet gevonden.", en: "Not found." },
    GENERIC: {
      fr: "Une erreur est survenue. Réessayez.",
      nl: "Er ging iets mis. Probeer opnieuw.",
      en: "Something went wrong. Please try again.",
    },
  },
  legalNote: {
    fr: "Modèle à faire valider par un conseil juridique — ceci n'est pas un avis juridique.",
    nl: "Modeltekst, te laten nakijken door een jurist — dit is geen juridisch advies.",
    en: "Template to be reviewed by counsel — this is not legal advice.",
  },
} as const;

export function errorText(locale: Locale, code: string, errors?: Record<string, L10n>) {
  if (code === "SLOT_BLOCKED") return blockedMessages[locale];
  const bag = errors ?? (ui.errors as Record<string, L10n>);
  return bag[code]?.[locale] ?? bag.GENERIC?.[locale] ?? ui.errors.GENERIC[locale];
}
