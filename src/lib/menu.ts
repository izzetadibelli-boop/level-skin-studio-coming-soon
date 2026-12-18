import type { L10n } from "./i18n";

export type CategoryNote = {
  kicker?: L10n;
  intro?: L10n;
  note?: L10n;
};

export const categoryNotes: Record<string, CategoryNote> = {
  "SOINS VISAGE · ESTHÉSKIN BY CORPODERM": {
    kicker: {
      fr: "ESTHÉSKIN BY CORPODERM",
      nl: "ESTHÉSKIN BY CORPODERM",
      en: "ESTHÉSKIN BY CORPODERM",
    },
    note: {
      fr: "Chaque soin est adapté après une analyse de peau.",
      nl: "Elke behandeling wordt aangepast na een huidanalyse.",
      en: "Each treatment is adapted after a skin analysis.",
    },
  },
  MICRONEEDLING: {
    kicker: {
      fr: "Advanced Skin Treatments",
      nl: "Geavanceerde huidbehandelingen",
      en: "Advanced Skin Treatments",
    },
    intro: {
      fr: "Un soin personnalisé pour améliorer la qualité, la texture et l’apparence de la peau.",
      nl: "Een persoonlijke behandeling om de kwaliteit, de textuur en het uitzicht van de huid te verbeteren.",
      en: "A personalised treatment to improve the quality, texture and appearance of the skin.",
    },
  },
  "CHEMICAL PEELS": {
    kicker: {
      fr: "Mesoestetic Professional Treatments",
      nl: "Mesoestetic Professional Treatments",
      en: "Mesoestetic Professional Treatments",
    },
    intro: {
      fr: "Des peelings professionnels adaptés aux différentes préoccupations cutanées.",
      nl: "Professionele peelings, afgestemd op de verschillende huidbekommernissen.",
      en: "Professional peels adapted to different skin concerns.",
    },
  },
};

export function padIndex(index: number) {
  return String(index + 1).padStart(2, "0");
}
