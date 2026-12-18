import { applyPreviewAccounts } from "../src/lib/preview-accounts";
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
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
