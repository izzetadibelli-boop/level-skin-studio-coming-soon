import { ui, type L10n } from "./i18n";
import { officialCategoryBlocks, officialServicesCopy } from "./official-catalog";

export type Testimonial = { name: string; role: L10n; quote: L10n };

export type SiteBundle = {
  notice: { enabled: boolean; text: L10n };
  background: { image: string; opacity: number; blur: number };
  hero: { eyebrow: L10n; title: L10n; subtitle: L10n; image: string; imageAlt: L10n };
  about: { eyebrow: L10n; title: L10n; body: L10n; image: string; imageAlt: L10n };
  aboutMe: { eyebrow: L10n; title: L10n; body: L10n; image: string; imageAlt: L10n };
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
    nav: Record<"home" | "services" | "about" | "aboutMe" | "gallery" | "contact" | "book" | "signIn" | "myAccount" | "adminLink" | "logout" | "menu" | "close", L10n>;
    footer: Record<"visit" | "hours" | "legal" | "rights" | "note" | "privacy", L10n>;
    home: Record<"book" | "discover" | "servicesEyebrow" | "servicesTitle" | "allServices" | "stories" | "gallery" | "seeGallery" | "ctaTitle" | "ctaText", L10n>;
    servicesPage: Record<"brand" | "tagline" | "lede" | "book" | "consult" | "empty" | "concerns" | "closing1" | "closing2", L10n>;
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
    confirm: Record<"title" | "text" | "when" | "service" | "with" | "studio" | "ref" | "cancelled" | "completed" | "addToAccount" | "backHome" | "spamNote", L10n>;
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
    reservationsEnabled: boolean;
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
Level Skin Studio.
Rue de l'Écuyer 5, 1000 Bruxelles, Belgique.
Contact : info@levelskinstudio.be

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

Pour exercer vos droits : info@levelskinstudio.be.`;

const privacyNl = `## Verwerkingsverantwoordelijke
Level Skin Studio.
Rue de l'Écuyer 5, 1000 Brussel, België.
Contact: info@levelskinstudio.be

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

Voor uw rechten: info@levelskinstudio.be.`;

const privacyEn = `## Controller
Level Skin Studio.
Rue de l'Écuyer 5, 1000 Brussels, Belgium.
Contact: info@levelskinstudio.be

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

To exercise your rights: info@levelskinstudio.be.`;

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
  background: { image: "/media/studio-bg.jpg", opacity: 0.46, blur: 3 },
  notice: {
    enabled: false,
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
      fr: "Bienvenue chez Level Skin Studio.",
      nl: "Welkom bij Level Skin Studio.",
      en: "Welcome to Level Skin Studio.",
    },
    subtitle: {
      fr: "Un lieu imaginé avec passion, où l'on prend soin de votre peau avec attention et douceur.",
      nl: "Een plek bedacht met passie, waar we met aandacht en zachtheid voor uw huid zorgen.",
      en: "A space created with passion, where your skin is cared for with attention and gentleness.",
    },
    image: "/media/hero-studio-mist.jpg",
    imageAlt: {
      fr: "Cabine de soin Level Skin Studio sous la lampe LED et la vapeur douce",
      nl: "Behandelruimte Level Skin Studio met LED-lamp en zachte stoom",
      en: "Level Skin Studio treatment room with LED lamp and soft steam",
    },
  },
  about: {
    eyebrow: { fr: "Le studio", nl: "Het atelier", en: "The studio" },
    title: {
      fr: "Le Studio",
      nl: "Le Studio",
      en: "Le Studio",
    },
    body: {
      fr: "En plein cœur de Bruxelles, face à la Place de la Monnaie, Level Skin Studio vous accueille au premier étage, dans un espace privé et intimiste, à l’abri de l’agitation urbaine.\n\nUn véritable cocon dédié à votre peau, où expertise, soins personnalisés et bien-être se rencontrent pour vous offrir un moment rien qu’à vous.\n\nTake your skin to the next level.",
      nl: "In het hart van Brussel, tegenover het Muntplein, ontvangt Level Skin Studio u op de eerste verdieping, in een private en intieme ruimte, beschut tegen de drukte van de stad.\n\nEen echte cocon gewijd aan uw huid, waar expertise, persoonlijke verzorging en welzijn samenkomen om u een moment helemaal voor uzelf te bieden.\n\nTake your skin to the next level.",
      en: "In the heart of Brussels, facing Place de la Monnaie, Level Skin Studio welcomes you on the first floor, in a private and intimate space, away from the bustle of the city.\n\nA true cocoon dedicated to your skin, where expertise, personalised treatments and well-being come together to offer you a moment that is entirely yours.\n\nTake your skin to the next level.",
    },
    image: "/media/le-studio-portrait.jpg",
    imageAlt: {
      fr: "Portrait au studio, veste ivoire",
      nl: "Portret in het atelier, ivoorkleurige blazer",
      en: "Studio portrait, ivory blazer",
    },
  },
  aboutMe: {
  eyebrow: { fr: "La fondatrice", nl: "De oprichtster", en: "The founder" },
  title: { fr: "About me", nl: "Over mij", en: "About me" },
  body: {
    fr: "Je suis Büşra, maman d’un petit garçon, esthéticienne diplômée et une femme qui a toujours rêvé de créer quelque chose qui lui ressemble.\n\nLa vie m’a appris à avancer, à me dépasser et à croire en mes rêves. Aujourd’hui, à travers Level Skin Studio, j’ai enfin trouvé ma place.\n\nLevel n’est pas simplement un nom. Il représente mon histoire : grandir, évoluer et franchir chaque étape, à son rythme.\n\nCe studio, c’est un petit bout de moi que j’ai aujourd’hui le bonheur de partager avec vous.\n\nAvec tout mon cœur,\nBüşra",
    nl: "Ik ben Büşra, mama van een kleine jongen, gediplomeerd schoonheidsspecialiste en een vrouw die er altijd van heeft gedroomd iets te creëren dat bij haar past.\n\nHet leven heeft me geleerd om vooruit te gaan, mezelf te overtreffen en in mijn dromen te geloven. Vandaag heb ik dankzij Level Skin Studio eindelijk mijn plek gevonden.\n\nLevel is niet zomaar een naam. Het staat voor mijn verhaal: groeien, evolueren en elke stap zetten, op mijn eigen ritme.\n\nDeze studio is een klein stukje van mezelf dat ik vandaag met veel vreugde met u deel.\n\nMet heel mijn hart,\nBüşra",
    en: "I’m Büşra, a mum of a little boy, a qualified beautician and a woman who has always dreamed of creating something that reflects who she is.\n\nLife has taught me to keep moving forward, to push beyond my limits and to believe in my dreams. Today, through Level Skin Studio, I have finally found my place.\n\nLevel is not just a name. It represents my story: growing, evolving and moving through every stage, at my own pace.\n\nThis studio is a little piece of me that I am now so happy to share with you.\n\nWith all my heart,\nBüşra",
  },
  image: "/media/busra-portrait.jpg",
  imageAlt: { fr: "Büşra, fondatrice de Level Skin Studio", nl: "Büşra, oprichtster van Level Skin Studio", en: "Büşra, founder of Level Skin Studio" },
  },
  contact: {
    address: "Rue de l'Écuyer 5",
    postalCity: "1000 Bruxelles",
    country: "Belgique",
    addressNote: {
      fr: "Juste en face de la Place de la Monnaie.",
      nl: "Recht tegenover het Muntplein.",
      en: "Right across from Place de la Monnaie.",
    },
    // No phone, WhatsApp or Instagram details have been supplied yet: left empty so the site does not show placeholder contacts.
    phoneDisplay: "",
    phoneTel: "",
    email: "info@levelskinstudio.be",
    whatsapp: "",
    instagram: "",
    instagramHandle: "",
    mapEmbed:
      "https://www.openstreetmap.org/export/embed.html?bbox=4.3462%2C50.8458%2C4.3602%2C50.8533&layer=mapnik&marker=50.8495%2C4.3532",
    accessNote: { fr: "", nl: "", en: "" },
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
    images: ["/media/meso/exopeptide.jpg", "/media/meso/blemiderm.jpg", "/media/meso/purifying-mousse.jpg", "/media/meso/skin-balance.jpg"],
  },
  categoryBlocks: officialCategoryBlocks.map((block) => ({ ...block })),
  copy: {
    nav: {
      home: ui.nav.home,
      services: ui.nav.services,
      about: ui.nav.about,
      aboutMe: ui.nav.aboutMe,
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
      brand: officialServicesCopy.brand,
      tagline: officialServicesCopy.tagline,
      lede: officialServicesCopy.lede,
      book: ui.services.book,
      consult: ui.services.consult,
      empty: ui.services.empty,
      concerns: {
        fr: "Pour les peaux qui présentent :",
        nl: "Voor huiden die het volgende vertonen:",
        en: "For skin that presents:",
      },
      closing1: officialServicesCopy.closing1,
      closing2: officialServicesCopy.closing2,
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
    cancellationHours: 12,
    reminderHours: 24,
    minLeadMinutes: 120,
    slotStepMin: 15,
    horizonDays: 365,
    studioName: "Level Skin Studio",
    reservationsEnabled: true,
  },
  comingSoon: {
    enabled: false,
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
