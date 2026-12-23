import { cache } from "react";
import { defaults, type SiteBundle, type Testimonial } from "./defaults";
import type { L10n } from "./i18n";
import { prisma } from "./prisma";

function asL10n(value: unknown, fallback: L10n): L10n {
  if (!value || typeof value !== "object") return fallback;
  const row = value as Record<string, unknown>;
  return {
    fr: typeof row.fr === "string" ? row.fr : fallback.fr,
    nl: typeof row.nl === "string" ? row.nl : fallback.nl,
    en: typeof row.en === "string" ? row.en : fallback.en,
  };
}

function mergeCopy<T extends Record<string, L10n>>(fallback: T, value: unknown): T {
  const src = (value && typeof value === "object" ? value : {}) as Record<string, unknown>;
  const out = { ...fallback };
  for (const key of Object.keys(fallback) as (keyof T)[]) {
    out[key] = asL10n(src[key as string], fallback[key]) as T[keyof T];
  }
  return out;
}

function asNum(value: unknown, fallback: number) {
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) ? n : fallback;
}

export function sanitizeBundle(input: unknown): SiteBundle {
  const raw = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  const hero = (raw.hero ?? {}) as Record<string, unknown>;
  const about = (raw.about ?? {}) as Record<string, unknown>;
  const contact = (raw.contact ?? {}) as Record<string, unknown>;
  const notice = (raw.notice ?? {}) as Record<string, unknown>;
  const background = (raw.background ?? {}) as Record<string, unknown>;
  const settings = (raw.settings ?? {}) as Record<string, unknown>;
  const soon = (raw.comingSoon ?? {}) as Record<string, unknown>;
  const testimonials = Array.isArray(raw.testimonials) ? raw.testimonials : defaults.testimonials;

  const cleanTestimonials: Testimonial[] = testimonials.slice(0, 12).map((item, index) => {
    const row = (item ?? {}) as Record<string, unknown>;
    const fallback = defaults.testimonials[index] ?? defaults.testimonials[0];
    return {
      name: String(row.name ?? fallback.name).slice(0, 80),
      role: asL10n(row.role, fallback.role),
      quote: asL10n(row.quote, fallback.quote),
    };
  });

  return {
    background: {
      image: String(background.image ?? defaults.background.image).slice(0, 400) || defaults.background.image,
      opacity: Math.max(0.05, Math.min(0.9, asNum(background.opacity, defaults.background.opacity))),
      blur: Math.max(0, Math.min(20, asNum(background.blur, defaults.background.blur))),
    },
    notice: {
      enabled: notice.enabled !== false,
      text: asL10n(notice.text, defaults.notice.text),
    },
    hero: {
      eyebrow: asL10n(hero.eyebrow, defaults.hero.eyebrow),
      title: asL10n(hero.title, defaults.hero.title),
      subtitle: asL10n(hero.subtitle, defaults.hero.subtitle),
      image: String(hero.image ?? defaults.hero.image).slice(0, 400),
      imageAlt: asL10n(hero.imageAlt, defaults.hero.imageAlt),
    },
    about: {
      eyebrow: asL10n(about.eyebrow, defaults.about.eyebrow),
      title: asL10n(about.title, defaults.about.title),
      body: asL10n(about.body, defaults.about.body),
      image: String(about.image ?? defaults.about.image).slice(0, 400),
      imageAlt: asL10n(about.imageAlt, defaults.about.imageAlt),
    },
    aboutMe: (() => {
      const me = (raw.aboutMe ?? {}) as Record<string, unknown>;
      return {
        eyebrow: asL10n(me.eyebrow, defaults.aboutMe.eyebrow),
        title: asL10n(me.title, defaults.aboutMe.title),
        body: asL10n(me.body, defaults.aboutMe.body),
        image: String(me.image ?? defaults.aboutMe.image).slice(0, 400),
        imageAlt: asL10n(me.imageAlt, defaults.aboutMe.imageAlt),
      };
    })(),
    contact: {
      address: String(contact.address ?? defaults.contact.address).slice(0, 160),
      postalCity: String(contact.postalCity ?? defaults.contact.postalCity).slice(0, 120),
      country: String(contact.country ?? defaults.contact.country).slice(0, 80),
      addressNote: asL10n(contact.addressNote, defaults.contact.addressNote),
      phoneDisplay: String(contact.phoneDisplay ?? defaults.contact.phoneDisplay).slice(0, 40),
      phoneTel: String(contact.phoneTel ?? defaults.contact.phoneTel).slice(0, 40),
      email: String(contact.email ?? defaults.contact.email).slice(0, 160),
      whatsapp: String(contact.whatsapp ?? defaults.contact.whatsapp).replace(/[^\d]/g, "").slice(0, 20),
      instagram: String(contact.instagram ?? defaults.contact.instagram).slice(0, 240),
      instagramHandle: String(contact.instagramHandle ?? defaults.contact.instagramHandle).slice(0, 80),
      mapEmbed: String(contact.mapEmbed ?? defaults.contact.mapEmbed).slice(0, 600),
      accessNote: asL10n(contact.accessNote, defaults.contact.accessNote),
    },
    testimonials: cleanTestimonials,
    privacy: asL10n(raw.privacy, defaults.privacy),
    cookies: asL10n(raw.cookies, defaults.cookies),
    brands: {
      eyebrow: asL10n((raw.brands as { eyebrow?: unknown } | undefined)?.eyebrow, defaults.brands.eyebrow),
      title: asL10n((raw.brands as { title?: unknown } | undefined)?.title, defaults.brands.title),
      text: asL10n((raw.brands as { text?: unknown } | undefined)?.text, defaults.brands.text),
      images: Array.isArray((raw.brands as { images?: unknown } | undefined)?.images)
        ? ((raw.brands as { images: unknown[] }).images.map((item) => String(item)).filter(Boolean).slice(0, 8))
        : defaults.brands.images,
    },
    categoryBlocks: Array.isArray(raw.categoryBlocks)
      ? (raw.categoryBlocks as unknown[]).slice(0, 12).map((item, index) => {
          const row = (item ?? {}) as Record<string, unknown>;
          const fallback = defaults.categoryBlocks[index] ?? defaults.categoryBlocks[0];
          return {
            matchFr: String(row.matchFr ?? fallback?.matchFr ?? "").slice(0, 160),
            kicker: asL10n(row.kicker, fallback?.kicker ?? { fr: "", nl: "", en: "" }),
            intro: asL10n(row.intro, fallback?.intro ?? { fr: "", nl: "", en: "" }),
            note: asL10n(row.note, fallback?.note ?? { fr: "", nl: "", en: "" }),
          };
        })
      : defaults.categoryBlocks,
    copy: {
      nav: mergeCopy(defaults.copy.nav, (raw.copy as { nav?: unknown } | undefined)?.nav),
      footer: mergeCopy(defaults.copy.footer, (raw.copy as { footer?: unknown } | undefined)?.footer),
      home: mergeCopy(defaults.copy.home, (raw.copy as { home?: unknown } | undefined)?.home),
      servicesPage: mergeCopy(defaults.copy.servicesPage, (raw.copy as { servicesPage?: unknown } | undefined)?.servicesPage),
      aboutPage: mergeCopy(defaults.copy.aboutPage, (raw.copy as { aboutPage?: unknown } | undefined)?.aboutPage),
      galleryPage: mergeCopy(defaults.copy.galleryPage, (raw.copy as { galleryPage?: unknown } | undefined)?.galleryPage),
      contactPage: mergeCopy(defaults.copy.contactPage, (raw.copy as { contactPage?: unknown } | undefined)?.contactPage),
      meta: mergeCopy(defaults.copy.meta, (raw.copy as { meta?: unknown } | undefined)?.meta),
      cookie: mergeCopy(defaults.copy.cookie, (raw.copy as { cookie?: unknown } | undefined)?.cookie),
      booking: mergeCopy(defaults.copy.booking, (raw.copy as { booking?: unknown } | undefined)?.booking),
      confirm: mergeCopy(defaults.copy.confirm, (raw.copy as { confirm?: unknown } | undefined)?.confirm),
      manage: mergeCopy(defaults.copy.manage, (raw.copy as { manage?: unknown } | undefined)?.manage),
      account: mergeCopy(defaults.copy.account, (raw.copy as { account?: unknown } | undefined)?.account),
      auth: mergeCopy(defaults.copy.auth, (raw.copy as { auth?: unknown } | undefined)?.auth),
      status: mergeCopy(defaults.copy.status, (raw.copy as { status?: unknown } | undefined)?.status),
      errors: mergeCopy(defaults.copy.errors, (raw.copy as { errors?: unknown } | undefined)?.errors),
      legal: mergeCopy(defaults.copy.legal, (raw.copy as { legal?: unknown } | undefined)?.legal),
      notFound: mergeCopy(defaults.copy.notFound, (raw.copy as { notFound?: unknown } | undefined)?.notFound),
    },
    settings: {
      cancellationHours: Math.min(168, Math.max(0, asNum(settings.cancellationHours, defaults.settings.cancellationHours))),
      reminderHours: Math.min(168, Math.max(1, asNum(settings.reminderHours, defaults.settings.reminderHours))),
      minLeadMinutes: Math.min(7 * 24 * 60, Math.max(0, asNum(settings.minLeadMinutes, defaults.settings.minLeadMinutes))),
      slotStepMin: Math.min(120, Math.max(5, asNum(settings.slotStepMin, defaults.settings.slotStepMin))),
      horizonDays: Math.min(365, Math.max(7, asNum(settings.horizonDays, defaults.settings.horizonDays))),
      studioName: String(settings.studioName ?? defaults.settings.studioName).slice(0, 80),
      reservationsEnabled: typeof settings.reservationsEnabled === "boolean" ? settings.reservationsEnabled : defaults.settings.reservationsEnabled,
    },
    comingSoon: {
      enabled: typeof soon.enabled === "boolean" ? soon.enabled : defaults.comingSoon.enabled,
      eyebrow: asL10n(soon.eyebrow, defaults.comingSoon.eyebrow),
      title: asL10n(soon.title, defaults.comingSoon.title),
      text: asL10n(soon.text, defaults.comingSoon.text),
      place: asL10n(soon.place, defaults.comingSoon.place),
      email: String(soon.email ?? defaults.comingSoon.email).slice(0, 160),
      image: String(soon.image ?? defaults.comingSoon.image).slice(0, 400),
      imageAlt: asL10n(soon.imageAlt, defaults.comingSoon.imageAlt),
    },
  };
}

async function readBundle(): Promise<SiteBundle> {
  let rows: { key: string; value: string }[] = [];
  try {
    rows = await prisma.siteContent.findMany();
  } catch {
    return defaults;
  }
  if (rows.length === 0) return defaults;
  const merged: Record<string, unknown> = {};
  for (const row of rows) {
    try {
      merged[row.key] = JSON.parse(row.value) as unknown;
    } catch {
      merged[row.key] = undefined;
    }
  }
  return sanitizeBundle({ ...defaults, ...merged });
}

export const getContent = cache(readBundle);

export async function getSettings() {
  const content = await getContent();
  return content.settings;
}

export async function saveBundle(input: unknown) {
  const bundle = sanitizeBundle(input);
  const entries = Object.entries(bundle) as [string, unknown][];
  await prisma.$transaction(
    entries.map(([key, value]) =>
      prisma.siteContent.upsert({
        where: { key },
        update: { value: JSON.stringify(value) },
        create: { key, value: JSON.stringify(value) },
      }),
    ),
  );
  return bundle;
}
