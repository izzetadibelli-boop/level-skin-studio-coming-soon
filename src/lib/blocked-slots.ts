import type { Locale } from "./i18n";

export const blockedMessages: Record<Locale, string> = {
  fr: "Ce créneau n'est plus disponible car le studio est fermé à ce moment-là. Veuillez choisir un autre horaire.",
  nl: "Dit tijdstip is niet meer beschikbaar omdat de studio dan gesloten is. Kies een ander tijdstip.",
  en: "This time is no longer available because the studio is closed then. Please choose another time.",
};

export type TimeBlock = { date: string; startMin: number; endMin: number };

export function isFullDay(block: { startMin: number; endMin: number }) {
  return block.startMin <= 0 && block.endMin >= 1440;
}

export function blockOverlap(start: number, end: number, block: { startMin: number; endMin: number }) {
  return start < block.endMin && end > block.startMin;
}

export function validDate(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(value + "T00:00:00Z");
  return Number.isFinite(d.getTime()) && d.toISOString().slice(0, 10) === value;
}
