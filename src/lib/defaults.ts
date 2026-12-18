import { ui, type L10n } from "./i18n";
import { categoryNotes } from "./menu";

export type Testimonial = { name: string; role: L10n; quote: L10n };

export type SiteBundle = {
  notice: { enabled: boolean; text: L10n };
  hero: { eyebrow: L10n; title: L10n; subtitle: L10n; image: string; imageAlt: L10n };
  about: { eyebrow: L10n; title: L10n; body: L10n; image: string; imageAlt: L10n };
  contact: {
    address: string;
    postalCity: string;
    country: string;
    addressNote: L10n;
    phoneDisplay: string;
    phoneTel: string;
    email: string;
    whatsapp: string;
    instagram: string;
    instagramHandle: string;
    mapEmbed: string;
    accessNote: L10n;
  };
  testimonials: Testimonial[];
  privacy: L10n;
  cookies: L10n;
  brands: { eyebrow: L10n; title: L10n; text: L10n; images: string[] };
  categoryBlocks: { matchFr: string; kicker: L10n; intro: L10n; note: L10n }[];
  copy: {
    nav: Record<"home" | "services" | "about" | "gallery" | "contact" | "book" | "signIn" | "myAccount" | "adminLink" | "logout" | "menu" | "close", L10n>;
    footer: Record<"visit" | "hours" | "legal" | "rights" | "note" | "privacy", L10n>;
    home: Record<"book" | "discover" | "servicesEyebrow" | "servicesTitle" | "allServices" | "stories" | "gallery" | "seeGallery" | "ctaTitle" | "ctaText", L10n>;
    servicesPage: Record<"lede" | "book" | "consult" | "empty" | "concerns", L10n>;
    aboutPage: Record<"team" | "teamLede", L10n>;
    galleryPage: Record<"lede" | "empty", L10n>;
    contactPage: Record<"lede" | "phone" | "email" | "whatsapp" | "hours" | "closed" | "map", L10n>;
    meta: Record<"home" | "services" | "about" | "gallery" | "contact" | "booking" | "account" | "privacy" | "cookies" | "login" | "signup" | "confirmation", L10n>;
    cookie: Record<"text" | "accept" | "refuse" | "more", L10n>;
    booking: Record<
      | "eyebrow"
      | "title"
      | "lede"
      | "steps"
      | "any"
      | "anyHint"
      | "continue"
      | "back"
      | "confirm"
      | "name"
      | "email"
      | "phone"
      | "notes"
      | "notesPh"
      | "noSlots"
      | "pickDay"
      | "pickService"
      | "accountHint"
      | "login"
      | "sending"
      | "nonePract",
      L10n
    >;
    confirm: Record<"title" | "text" | "when" | "service" | "with" | "studio" | "ref" | "cancelled" | "completed" | "addToAccount" | "backHome", L10n>;
    manage: Record<"cancel" | "reschedule" | "keep" | "confirmCancel" | "saveMove" | "policy" | "locked" | "doneCancel" | "doneMove", L10n>;
    account: Record<
      "hello" | "upcoming" | "past" | "emptyUp" | "emptyPast" | "profile" | "logout" | "book" | "save" | "saved" | "password" | "currentPassword" | "language" | "detail",
      L10n
    >;
    auth: Record<
      | "loginTitle"
      | "loginLede"
      | "signupTitle"
      | "identifier"
      | "password"
      | "submitLogin"
      | "submitSignup"
      | "noAccount"
      | "hasAccount"
      | "demo"
      | "bad"
      | "exists"
      | "short"
      | "forgot"
      | "forgotLede"
      | "forgotSent"
      | "resetTitle"
      | "confirmPassword"
      | "mismatch"
      | "expired"
      | "resetDone"
      | "rate",
      L10n
    >;
    status: Record<"CONFIRMED" | "CANCELLED" | "COMPLETED", L10n>;
    errors: Record<"SLOT_TAKEN" | "POLICY" | "INVALID" | "RATE" | "NOT_FOUND" | "GENERIC", L10n>;
    legal: Record<"note" | "privacyTitle" | "cookiesTitle" | "eyebrow", L10n>;
    notFound: Record<"text" | "home", L10n>;
  };
  settings: {
    cancellationHours: number;
    reminderHours: number;
    minLeadMinutes: number;
    slotStepMin: number;
    horizonDays: number;
    studioName: string;
  };
  comingSoon: {
    enabled: boolean;
    eyebrow: L10n;
    title: L10n;
    text: L10n;
    place: L10n;
    email: string;
    image: string;
    imageAlt: L10n;
  };
};

const privacyFr = `## Responsable du traitement
Level Skin Studio — entreprise exemple, numéro BCE à compléter.
Avenue Louise 000, 1050 Bruxelles, Belgique.
Contact : bonjour@levelskinstudio.be

## Données collectées
Identité, e-mail, téléphone, détails du rendez-vous, notes que vous nous laissez, et données techniques strictement nécessaires au fonctionnement du site : session de connexion, langue choisie et mémorisation de votre choix de cookies.

## Finalités
Gestion des rendez-vous, envoi des confirmations et des rappels, tenue de l'historique client, réponse à vos demandes, et obligations comptables le cas échéant.

## Bases légales
Exécution de mesures précontractuelles et du contrat (la réservation), intérêt légitime (sécurité du site et preuve des rendez-vous), obligation légale, et consentement lorsque celui-ci est requis.

## Durées de conservation
Dossier de rendez-vous : trois ans après le dernier soin, sauf obligation plus longue. Compte client : jusqu'à votre demande de suppression. Journaux techniques : douze mois.

## Destinataires
L'équipe du studio. Le prestataire d'e-mail (Resend) n'intervient que pour acheminer les messages transactionnels, s'il est configuré. Aucune vente de données.

## Vos droits
Accès, rectification, effacement, limitation, opposition et portabilité. Vous pouvez introduire une réclamation auprès de l'Autorité de protection des données, rue de la Presse 35, 1000 Bruxelles — autoriteprotectiondonnees.be.

Pour exercer vos droits : bonjour@levelskinstudio.be.`;

const privacyNl = `## Verwerkingsverantwoordelijke
Level Skin Studio — voorbeeldonderneming, KBO-nummer aan te vullen.
Louizalaan 000, 1050 Brussel, België.
Contact: bonjour@levelskinstudio.be

## Welke gegevens
Identiteit, e-mail, telefoon, details van de afspraak, notities die u nalaat, en technische gegevens die strikt nodig zijn voor de site: sessie, gekozen taal en het onthouden van uw cookiemelding.

## Doeleinden
Beheer van afspraken, bevestigingen en herinneringen, klantenhistoriek, antwoorden op uw vragen, en boekhoudkundige plichten wanneer die gelden.

## Rechtsgronden
Uitvoering van precontractuele stappen en van de overeenkomst (de reservatie), gerechtvaardigd belang (beveiliging en bewijs van afspraken), wettelijke plicht, en toestemming waar die vereist is.

## Bewaartermijnen
Afspraakkossier: drie jaar na de laatste behandeling, tenzij een langere plicht geldt. Account: tot uw vraag tot verwijdering. Technische logboeken: twaalf maanden.

## Ontvangers
Het team van het atelier. De e-mailprovider (Resend) wordt alleen gebruikt om transactionele berichten te versturen, als die is ingesteld. Geen verkoop van gegevens.

## Uw rechten
Inzage, verbetering, wissing, beperking, bezwaar en overdraagbaarheid. U kunt een klacht indienen bij de Gegevensbeschermingsautoriteit, Drukpersstraat 35, 1000 Brussel — gegevensbeschermingsautoriteit.be.

Voor uw rechten: bonjour@levelskinstudio.be.`;

const privacyEn = `## Controller
Level Skin Studio — example business, company number to be completed.
Avenue Louise 000, 1050 Brussels, Belgium.
Contact: bonjour@levelskinstudio.be

## Data we collect
Identity, email, phone, appointment details, notes you leave us, and the technical data strictly required to run the site: sign-in session, chosen language, and remembering your cookie choice.

## Purposes
Managing appointments, sending confirmations and reminders, keeping a client history, answering your requests, and accounting duties where they apply.

## Legal bases
Steps prior to a contract and performance of the booking, legitimate interests (security of the site and a record of appointments), legal obligation, and consent where it is required.

## Retention
Appointment file: three years after the last treatment, unless a longer duty applies. Account: until you ask us to delete it. Technical logs: twelve months.

## Recipients
The studio team. The email provider (Resend) is used only to deliver transactional messages, if it is configured. We do not sell data.

## Your rights
Access, rectification, erasure, restriction, objection and portability. You may lodge a complaint with the Belgian Data Protection Authority, rue de la Presse 35, 1000 Brussels — dataprotectionauthority.be.

To exercise your rights: bonjour@levelskinstudio.be.`;

const cookiesFr = `## Ce que nous déposons
Un cookie de session, si vous vous connectez, pour vous reconnaître. Un cookie de langue, pour rouvrir le site dans la langue choisie. Une mémoire locale de votre choix sur cette bannière.

## Ce que nous ne déposons pas
Aucun cookie de mesure d'audience, aucun cookie publicitaire, aucun traceur tiers.

## Durée
La session dure quatorze jours. La langue est conservée un an. Votre choix de bannière reste dans le navigateur jusqu'à ce que vous l'effaciez.

## Accepter ou refuser
Les deux choix ferment la bannière. Refuser ne retire pas les cookies essentiels, sans lesquels la connexion et la langue ne peuvent pas être retenues. Vous pouvez aussi les effacer dans votre navigateur.`;

const cookiesNl = `## Wat we plaatsen
Een sessiecookie als u zich aanmeldt, zodat we u herkennen. Een taalcookie, zodat de site opnieuw opent in de gekozen taal. Een lokale herinnering van uw keuze op deze banner.

## Wat we niet plaatsen
Geen publieksmeting, geen advertentiecookies, geen volgers van derden.

## Duur
De sessie duurt veertien dagen. De taal blijft een jaar bewaard. Uw bannerkeuze blijft in de browser tot u die wist.

## Aanvaarden of weigeren
Beide keuzes sluiten de banner. Weigeren verwijdert de essentiële cookies niet: zonder die cookies kunnen aanmelding en taal niet worden onthouden. U kunt ze ook wissen in uw browser.`;

const cookiesEn = `## What we store
A session cookie if you sign in, so we recognise you. A language cookie, so the site reopens in the language you chose. A local note of your choice on this banner.

## What we do not store
No analytics cookies, no advertising cookies, no third-party trackers.

## How long
The session lasts fourteen days. The language choice is kept for one year. Your banner choice stays in the browser until you clear it.

## Accept or refuse
Either choice dismisses the banner. Refusing does not remove essential cookies, without which sign-in and language cannot be remembered. You can also delete them in your browser.`;

export const defaults: SiteBundle = {
  notice: {
    enabled: true,
    text: {
      fr: "Contenu de démonstration — textes, tarifs, horaires et coordonnées sont des exemples, modifiables dans l'administration.",
      nl: "Demonstratie-inhoud — teksten, prijzen, uren en contactgegevens zijn voorbeelden en kunnen in het beheerpaneel worden aangepast.",
      en: "Demonstration content — copy, prices, hours and contact details are examples and can be edited in the admin panel.",
    },
  },
  hero: {
    eyebrow: {
      fr: "Soin de la peau — Bruxelles",
      nl: "Huidverzorging — Brussel",
      en: "Skin care — Brussels",
    },
    title: {
      fr: "La peau, dans sa lumière juste.",
      nl: "De huid, in haar juiste licht.",
      en: "Skin, in its truest light.",
    },
    subtitle: {
      fr: "Un atelier de soins visage, pensé comme une parenthèse précise et calme. Sur rendez-vous, au cœur de Bruxelles.",
      nl: "Een atelier voor gezichtszorg, bedacht als een stille en precieze pauze. Op afspraak, in het hart van Brussel.",
      en: "A facial studio, conceived as a precise and quiet pause. By appointment, in the heart of Brussels.",
    },
    image: "/media/meso/melan-130.jpg",
    imageAlt: {
      fr: "mesoprotech melan 130 pigment control, tenu en main",
      nl: "mesoprotech melan 130 pigment control, in de hand",
      en: "mesoprotech melan 130 pigment control, held in hand",
    },
  },
  about: {
    eyebrow: { fr: "Le studio", nl: "Het atelier", en: "The studio" },
    title: {
      fr: "Moins de bruit. Plus de peau.",
      nl: "Minder ruis. Meer huid.",
      en: "Less noise. More skin.",
    },
    body: {
      fr: "Level Skin Studio est un atelier de soins visage à Bruxelles. Le temps s'y pose : lumière basse, gestes lents, formules choisies pour votre peau et rien qui ne serve.\n\nOn y vient pour un éclat, un confort, un regard, ou simplement une heure sans écran. Chaque rendez-vous commence par regarder la peau du jour, pas un protocole figé.\n\nLes textes, tarifs et images de ce site sont des exemples à personnaliser.",
      nl: "Level Skin Studio is een atelier voor gezichtszorg in Brussel. De tijd vertraagt er: laag licht, trage gebaren, formules gekozen voor uw huid en niets wat niet dient.\n\nU komt voor een gloed, comfort, een blik, of gewoon een uur zonder scherm. Elke afspraak begint bij de huid van die dag, niet bij een vast protocol.\n\nDe teksten, prijzen en beelden op deze site zijn voorbeelden om te personaliseren.",
      en: "Level Skin Studio is a facial atelier in Brussels. Time slows here: low light, unhurried hands, formulas chosen for your skin and nothing that does not earn its place.\n\nCome for glow, comfort, the eye area, or simply an hour away from a screen. Each appointment begins with the skin of that day, not a fixed protocol.\n\nThe words, prices and images on this site are examples to be replaced.",
    },
    image: "/media/studio/portrait.jpg",
    imageAlt: {
      fr: "Portrait au studio, veste ivoire",
      nl: "Portret in het atelier, ivoorkleurige blazer",
      en: "Studio portrait, ivory blazer",
    },
  },
  contact: {
    address: "Avenue Louise 000",
    postalCity: "1050 Bruxelles",
    country: "Belgique",
    addressNote: {
      fr: "Adresse d'exemple, à remplacer.",
      nl: "Voorbeeldadres, te vervangen.",
      en: "Example address, to be replaced.",
    },
    phoneDisplay: "+32 2 000 00 00",
    phoneTel: "+3220000000",
    email: "bonjour@levelskinstudio.be",
    whatsapp: "3220000000",
    instagram: "https://instagram.com/levelskinstudio",
    instagramHandle: "@levelskinstudio",
    mapEmbed:
      "https://www.openstreetmap.org/export/embed.html?bbox=4.3498%2C50.8248%2C4.3725%2C50.8372&layer=mapnik&marker=50.8310%2C4.3612",
    accessNote: {
      fr: "Accès d'exemple : tram vers Louise, puis quelques minutes à pied. Le repère sur la carte est provisoire.",
      nl: "Voorbeeld van bereikbaarheid: tram naar Louiza, daarna enkele minuten te voet. De pin op de kaart is voorlopig.",
      en: "Example directions: tram towards Louise, then a short walk. The map pin is provisional.",
    },
  },
  testimonials: [
    {
      name: "Claire D.",
      role: { fr: "Avis exemple", nl: "Voorbeeldreview", en: "Example note" },
      quote: {
        fr: "On sort avec la peau nette et la tête plus lente. Exactement ce que je venais chercher.",
        nl: "Je gaat naar buiten met een heldere huid en een trager hoofd. Precies waar ik voor kwam.",
        en: "You leave with clearer skin and a slower mind. Exactly what I came for.",
      },
    },
    {
      name: "Amina K.",
      role: { fr: "Avis exemple", nl: "Voorbeeldreview", en: "Example note" },
      quote: {
        fr: "Rien de trop, rien de pressé. Le soin signature est devenu mon rendez-vous du mois.",
        nl: "Niets te veel, niets gehaast. De signature-behandeling is mijn maandelijkse afspraak geworden.",
        en: "Nothing extra, nothing rushed. The signature treatment has become my monthly appointment.",
      },
    },
    {
      name: "Léonie M.",
      role: { fr: "Avis exemple", nl: "Voorbeeldreview", en: "Example note" },
      quote: {
        fr: "Un studio qui parle bas. On se sent écoutée avant même d'être allongée.",
        nl: "Een atelier dat zacht spreekt. Je voelt je gehoord nog voor je gaat liggen.",
        en: "A studio that speaks quietly. You feel listened to before you even lie down.",
      },
    },
  ],
  privacy: { fr: privacyFr, nl: privacyNl, en: privacyEn },
  cookies: { fr: cookiesFr, nl: cookiesNl, en: cookiesEn },
  brands: {
    eyebrow: ui.home.brandsEyebrow,
    title: ui.home.brandsTitle,
    text: ui.home.brandsText,
    images: ["/media/meso/sun-pouch.jpg", "/media/meso/ha-densimatrix.jpg", "/media/meso/exopeptide.jpg", "/media/meso/skin-balance.jpg"],
  },
  categoryBlocks: Object.entries(categoryNotes).map(([matchFr, note]) => ({
    matchFr,
    kicker: note.kicker ?? { fr: "", nl: "", en: "" },
    intro: note.intro ?? { fr: "", nl: "", en: "" },
    note: note.note ?? { fr: "", nl: "", en: "" },
  })),
  copy: {
    nav: {
      home: ui.nav.home,
      services: ui.nav.services,
      about: ui.nav.about,
      gallery: ui.nav.gallery,
      contact: ui.nav.contact,
      book: ui.nav.book,
      signIn: ui.nav.signIn,
      myAccount: ui.nav.myAccount,
      adminLink: ui.nav.adminLink,
      logout: ui.nav.logout,
      menu: ui.nav.menu,
      close: ui.nav.close,
    },
    footer: {
      visit: ui.footer.visit,
      hours: ui.footer.hours,
      legal: ui.footer.legal,
      rights: ui.footer.rights,
      note: ui.footer.example,
      privacy: ui.meta.privacy,
    },
    home: {
      book: ui.home.book,
      discover: ui.home.discover,
      servicesEyebrow: ui.home.servicesEyebrow,
      servicesTitle: ui.home.servicesTitle,
      allServices: ui.home.allServices,
      stories: ui.home.stories,
      gallery: ui.home.gallery,
      seeGallery: ui.home.seeGallery,
      ctaTitle: ui.home.ctaTitle,
      ctaText: ui.home.ctaText,
    },
    servicesPage: {
      lede: ui.services.lede,
      book: ui.services.book,
      consult: ui.services.consult,
      empty: ui.services.empty,
      concerns: {
        fr: "Pour les peaux qui présentent :",
        nl: "Voor huiden die het volgende vertonen:",
        en: "For skin that presents:",
      },
    },
    aboutPage: { team: ui.about.team, teamLede: ui.about.teamLede },
    galleryPage: { lede: ui.gallery.lede, empty: ui.gallery.empty },
    contactPage: {
      lede: ui.contact.lede,
      phone: ui.contact.phone,
      email: ui.contact.email,
      whatsapp: ui.contact.whatsapp,
      hours: ui.contact.hours,
      closed: ui.contact.closed,
      map: ui.contact.map,
    },
    meta: { ...ui.meta },
    cookie: { ...ui.cookie },
    booking: { ...ui.booking },
    confirm: { ...ui.confirm },
    manage: { ...ui.manage },
    account: { ...ui.account },
    auth: {
      ...ui.auth,
      loginLede: {
        fr: "Les clientes et l’équipe du studio se connectent ici.",
        nl: "Klanten en het team van het atelier melden zich hier aan.",
        en: "Clients and the studio team sign in here.",
      },
    },
    status: { ...ui.status },
    errors: { ...ui.errors },
    legal: {
      note: ui.legalNote,
      privacyTitle: ui.meta.privacy,
      cookiesTitle: ui.meta.cookies,
      eyebrow: { fr: "RGPD · GDPR", nl: "AVG · GDPR", en: "GDPR" },
    },
    notFound: {
      text: {
        fr: "Cette page n’existe pas.",
        nl: "Deze pagina bestaat niet.",
        en: "This page does not exist.",
      },
      home: ui.nav.home,
    },
  },
  settings: {
    cancellationHours: 24,
    reminderHours: 24,
    minLeadMinutes: 120,
    slotStepMin: 15,
    horizonDays: 60,
    studioName: "Level Skin Studio",
  },
  comingSoon: {
    enabled: true,
    eyebrow: { fr: "Level Skin Studio", nl: "Level Skin Studio", en: "Level Skin Studio" },
    title: { fr: "Coming Soon", nl: "Coming Soon", en: "Coming Soon" },
    text: {
      fr: "Une adresse plus calme pour la peau. Le studio ouvrira prochainement ses portes.",
      nl: "Een stiller adres voor de huid. Het atelier opent binnenkort de deuren.",
      en: "A quieter address for the skin. The studio will open its doors soon.",
    },
    place: { fr: "Bruxelles", nl: "Brussel", en: "Brussels" },
    email: "info@levelskinstudio.be",
    image: "/media/studio/portrait.jpg",
    imageAlt: {
      fr: "Portrait au studio, veste ivoire",
      nl: "Portret in het atelier, ivoorkleurige blazer",
      en: "Studio portrait, ivory blazer",
    },
  },
};
