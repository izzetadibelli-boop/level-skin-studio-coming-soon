import { applyPreviewAccounts } from "../src/lib/preview-accounts";
import { syncOfficialCatalog } from "../src/lib/official-sync";
import { syncAboutText } from "../src/lib/about-sync";
import { syncOfficialPrices } from "../src/lib/prices-sync";
import { syncLedTherapy } from "../src/lib/led-sync";
import { syncAboutTitle } from "../src/lib/about-title-sync";
import { syncHeroWelcome } from "../src/lib/hero-sync";
import { syncHeroImage } from "../src/lib/hero-image-sync";
import { syncGallerySalon, syncAboutMe, syncGalleryCleanup } from "../src/lib/salon-sync";
import { prisma } from "../src/lib/prisma";
import { seed } from "../src/lib/seed";

async function main() {
  const serviceCount = await prisma.service.count();
  if (serviceCount === 0) {
    const result = await seed({ reset: false });
    console.log("Seeded Level Skin Studio (initial)", result);
  } else {
    await applyPreviewAccounts();
    console.log("Level Skin Studio already seeded; ensured owner admin.");
  }
  const sync = await syncOfficialCatalog();
  console.log("Official services sync:", JSON.stringify(sync));
  const aboutSync = await syncAboutText();
  console.log("About text sync:", JSON.stringify(aboutSync));
  const pricesSync = await syncOfficialPrices();
  console.log("Official prices sync:", JSON.stringify(pricesSync));
  const ledSync = await syncLedTherapy();
  console.log("LED therapy sync:", JSON.stringify(ledSync));
  const titleSync = await syncAboutTitle();
  console.log("About title sync:", JSON.stringify(titleSync));
  console.log("Gallery salon sync:", JSON.stringify(await syncGallerySalon()));
  console.log("About me sync:", JSON.stringify(await syncAboutMe()));
  console.log("Hero welcome sync:", JSON.stringify(await syncHeroWelcome()));
  console.log("Hero image sync:", JSON.stringify(await syncHeroImage()));
  console.log("Gallery cleanup:", JSON.stringify(await syncGalleryCleanup()));
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
