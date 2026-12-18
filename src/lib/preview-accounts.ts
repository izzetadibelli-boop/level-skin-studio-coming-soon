import { hashSync } from "bcryptjs";
import { prisma } from "./prisma";

function randomSecret() {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

const OWNER_EMAIL = (process.env.OWNER_ADMIN_EMAIL || "info@levelskinstudio.be").trim().toLowerCase();
const OWNER_USERNAME = "izzet";
const DEMO_ADMIN_EMAIL = "admin@levelskinstudio.be";

export async function ensureOwnerAdmin() {
  const password = process.env.OWNER_ADMIN_PASSWORD;
  if (!password) return;
  const passwordHash = hashSync(password, 10);
  const data = {
    username: OWNER_USERNAME,
    name: "İzzet Adibelli",
    role: "ADMIN",
    locale: "fr",
    passwordHash,
  };
  await prisma.user.upsert({
    where: { email: OWNER_EMAIL },
    update: data,
    create: { email: OWNER_EMAIL, phone: "", ...data },
  });
}

export async function disablePublishedDemoAdmin() {
  if (process.env.PREVIEW_MODE !== "1" && process.env.NODE_ENV !== "production") return;
  const passwordHash = hashSync(randomSecret(), 10);
  await prisma.user.updateMany({
    where: { email: DEMO_ADMIN_EMAIL },
    data: { passwordHash },
  });
}

export async function applyPreviewAccounts() {
  await ensureOwnerAdmin();
  await disablePublishedDemoAdmin();
}
