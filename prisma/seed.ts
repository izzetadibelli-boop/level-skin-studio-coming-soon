import { seed } from "../src/lib/seed";

seed({ reset: true })
  .then((result) => {
    console.log("Seeded Level Skin Studio", result);
  })
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    const { prisma } = await import("../src/lib/prisma");
    await prisma.$disconnect();
  });
