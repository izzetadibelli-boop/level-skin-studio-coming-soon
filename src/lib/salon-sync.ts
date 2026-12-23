import { prisma } from "./prisma";

const MARKER_KEY = "gallerySalonVersion";
const VERSION = "salon-photos-2026-12-24-v2";

const PHOTOS = [
  {
    url: "/media/salon-rituel-vapeur.jpg",
    altFr: "La cabine de soin : préparation d’une serviette mesoestetic et d’un masque en soie sous la lampe LED, vapeur légère",
    altNl: "De behandelcabine: voorbereiding van een mesoestetic-handdoek en een zijden oogmasker onder de LED-lamp, zachte stoom",
    altEn: "The treatment room: preparing a mesoestetic towel and a silk eye mask under the LED lamp, gentle steam",
  },
  {
    url: "/media/salon-skinpassport.jpg",
    altFr: "La brochure mesoestetic Skinpassport au-dessus du tapis Level Skin Studio",
    altNl: "De mesoestetic Skinpassport-brochure boven het Level Skin Studio-matje",
    altEn: "The mesoestetic Skinpassport brochure above the Level Skin Studio mat",
  },
  {
    url: "/media/salon-lampe-led-vapeur.jpg",
    altFr: "Lampe LED en croissant, vapeur, serviette mesoestetic et masque en soie sur la table de soin",
    altNl: "Halvemaanvormige LED-lamp, stoom, mesoestetic-handdoek en zijden oogmasker op de behandeltafel",
    altEn: "Crescent LED lamp, steam, mesoestetic towel and silk eye mask on the treatment bed",
  },
  {
    url: "/media/salon-mesoestetic-niche.jpg",
    altFr: "Devant la niche illuminée mesoestetic mesoprotech",
    altNl: "Bij de verlichte mesoestetic mesoprotech-nis",
    altEn: "Beside the illuminated mesoestetic mesoprotech display",
  },
  {
    url: "/media/salon-skinretin.jpg",
    altFr: "skinretin 0,3 % mesoestetic présenté au studio",
    altNl: "mesoestetic skinretin 0,3 % in het atelier",
    altEn: "mesoestetic skinretin 0.3% presented at the studio",
  },
];

/** Adds the 4 salon photos to the gallery once. Existing gallery rows are never modified or removed. */
export async function syncGallerySalon() {
  const marker = await prisma.siteContent.findUnique({ where: { key: MARKER_KEY } });
  if (marker?.value === JSON.stringify(VERSION)) return { applied: false };
  let added = 0;
  let order = ((await prisma.galleryImage.aggregate({ _max: { sortOrder: true } }))._max.sortOrder ?? 0) + 1;
  for (const photo of PHOTOS) {
    const exists = await prisma.galleryImage.findFirst({ where: { url: photo.url } });
    if (!exists) {
      await prisma.galleryImage.create({ data: { ...photo, sortOrder: order++ } });
      added++;
    }
  }
  await prisma.siteContent.upsert({
    where: { key: MARKER_KEY },
    update: { value: JSON.stringify(VERSION) },
    create: { key: MARKER_KEY, value: JSON.stringify(VERSION) },
  });
  return { applied: true, added };
}

const ME_KEY = "aboutMeVersion";
const ME_VERSION = "about-me-busra-2026-12-24";

export const defaultAboutMe = {
  eyebrow: { fr: "La fondatrice", nl: "De oprichtster", en: "The founder" },
  title: { fr: "About me", nl: "Over mij", en: "About me" },
  body: {
    fr: "Je suis Büşra, maman d’un petit garçon, esthéticienne diplômée et une femme qui a toujours rêvé de créer quelque chose qui lui ressemble.\n\nLa vie m’a appris à avancer, à me dépasser et à croire en mes rêves. Aujourd’hui, à travers Level Skin Studio, j’ai enfin trouvé ma place.\n\nLevel n’est pas simplement un nom. Il représente mon histoire : grandir, évoluer et franchir chaque étape, à son rythme.\n\nCe studio, c’est un petit bout de moi que j’ai aujourd’hui le bonheur de partager avec vous.\n\nAvec tout mon cœur,\nBüşra",
    nl: "Ik ben Büşra, mama van een kleine jongen, gediplomeerd schoonheidsspecialiste en een vrouw die er altijd van heeft gedroomd iets te creëren dat bij haar past.\n\nHet leven heeft me geleerd om vooruit te gaan, mezelf te overtreffen en in mijn dromen te geloven. Vandaag heb ik dankzij Level Skin Studio eindelijk mijn plek gevonden.\n\nLevel is niet zomaar een naam. Het staat voor mijn verhaal: groeien, evolueren en elke stap zetten, op mijn eigen ritme.\n\nDeze studio is een klein stukje van mezelf dat ik vandaag met veel vreugde met u deel.\n\nMet heel mijn hart,\nBüşra",
    en: "I’m Büşra, a mum of a little boy, a qualified beautician and a woman who has always dreamed of creating something that reflects who she is.\n\nLife has taught me to keep moving forward, to push beyond my limits and to believe in my dreams. Today, through Level Skin Studio, I have finally found my place.\n\nLevel is not just a name. It represents my story: growing, evolving and moving through every stage, at my own pace.\n\nThis studio is a little piece of me that I am now so happy to share with you.\n\nWith all my heart,\nBüşra",
  },
  image: "/media/busra-portrait.jpg",
  imageAlt: { fr: "Büşra, fondatrice de Level Skin Studio", nl: "Büşra, oprichtster van Level Skin Studio", en: "Büşra, founder of Level Skin Studio" },
};

/** Creates the editable "aboutMe" content key once (admin edits afterwards are preserved). */
export async function syncAboutMe() {
  const marker = await prisma.siteContent.findUnique({ where: { key: ME_KEY } });
  if (marker?.value === JSON.stringify(ME_VERSION)) return { applied: false };
  const row = await prisma.siteContent.findUnique({ where: { key: "aboutMe" } });
  if (!row) await prisma.siteContent.create({ data: { key: "aboutMe", value: JSON.stringify(defaultAboutMe) } });
  await prisma.siteContent.upsert({
    where: { key: ME_KEY },
    update: { value: JSON.stringify(ME_VERSION) },
    create: { key: ME_KEY, value: JSON.stringify(ME_VERSION) },
  });
  return { applied: true, created: !row };
}

const GALLERY_CLEAN_KEY = "galleryCleanupVersion";
const GALLERY_CLEAN_VERSION = "gallery-no-portraits-2026-12-24-v5";

/** Gallery rows removed once (owner: gallery = salon / product photos only). Files stay in public/media. */
const GALLERY_REMOVE = [
  "/media/salon-rituel-vapeur.jpg",
  "/media/studio/portrait.jpg",
  "/media/le-studio-portrait.jpg",
  "/media/le-studio.jpg",
  "/media/busra-portrait.jpg",
  "/media/meso/melan-130.jpg",
  "/media/meso/sun-mist.jpg",
];

export async function syncGalleryCleanup() {
  const marker = await prisma.siteContent.findUnique({ where: { key: GALLERY_CLEAN_KEY } });
  if (marker?.value === JSON.stringify(GALLERY_CLEAN_VERSION)) return { applied: false };
  const res = await prisma.galleryImage.deleteMany({ where: { url: { in: GALLERY_REMOVE } } });
  await prisma.siteContent.upsert({
    where: { key: GALLERY_CLEAN_KEY },
    update: { value: JSON.stringify(GALLERY_CLEAN_VERSION) },
    create: { key: GALLERY_CLEAN_KEY, value: JSON.stringify(GALLERY_CLEAN_VERSION) },
  });
  return { applied: true, removed: res.count };
}
