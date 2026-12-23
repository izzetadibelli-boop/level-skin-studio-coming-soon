import { prisma } from "./prisma";

const MARKER_KEY = "pricesVersion";
const VERSION = "official-prices-2026-12-24";

/** Official prices given by the owner. Diagnostic de peau personnalisé is intentionally absent (stays "Sur consultation"). */
const OFFICIAL_PRICES: Record<string, number> = {
  "purification-profonde": 10000,
  "glass-skin": 11000,
  "soin-signature-level": 15000,
  "soin-anti-imperfections": 11000,
  "soin-anti-taches-uniformite": 11000,
  "soin-anti-age-fermete": 11000,
  "soin-renouvellement-cutane": 11000,
  "soin-regeneration-cutanee": 12000,
};

/**
 * Sets priceCents for the 8 priced official services once per VERSION.
 * Only priceCents changes: names, texts, images, durations and all other rows stay untouched.
 * After it has run, price edits made in the admin panel are never overwritten.
 */
export async function syncOfficialPrices() {
  const marker = await prisma.siteContent.findUnique({ where: { key: MARKER_KEY } });
  if (marker?.value === JSON.stringify(VERSION)) return { applied: false };
  let updated = 0;
  for (const [slug, priceCents] of Object.entries(OFFICIAL_PRICES)) {
    const res = await prisma.service.updateMany({ where: { slug }, data: { priceCents } });
    updated += res.count;
  }
  await prisma.siteContent.upsert({
    where: { key: MARKER_KEY },
    update: { value: JSON.stringify(VERSION) },
    create: { key: MARKER_KEY, value: JSON.stringify(VERSION) },
  });
  return { applied: true, updated };
}
