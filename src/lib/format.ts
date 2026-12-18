import { locTag, type Locale } from "./i18n";

export function formatTime(min: number) {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function formatDuration(min: number, locale: Locale) {
  const h = Math.floor(min / 60);
  const m = min % 60;
  if (locale === "en") {
    if (h && m) return `${h} h ${m} min`;
    if (h) return h === 1 ? "1 hour" : `${h} hours`;
    return `${m} min`;
  }
  if (h && m) return `${h} h ${m}`;
  if (h) return `${h} h`;
  return `${m} min`;
}

export function formatPrice(cents: number, locale: Locale) {
  const hasCents = cents % 100 !== 0;
  return new Intl.NumberFormat(locTag(locale), {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: hasCents ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(cents / 100);
}

export function formatDateLong(date: string, locale: Locale) {
  const [y, m, d] = date.split("-").map(Number);
  const formatted = new Intl.DateTimeFormat(locTag(locale), {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(y, m - 1, d)));
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

export function dayName(weekday: number, locale: Locale, width: "long" | "short" = "long") {
  const ref = new Date(Date.UTC(2023, 0, 1 + weekday));
  const name = new Intl.DateTimeFormat(locTag(locale), { weekday: width, timeZone: "UTC" }).format(ref);
  return name.charAt(0).toUpperCase() + name.slice(1);
}

export type HourRow = { weekday: number; closed: boolean; startMin: number; endMin: number };

export function hourLines(rows: HourRow[], locale: Locale, closedWord: string) {
  const order = [1, 2, 3, 4, 5, 6, 0];
  const by = new Map(rows.map((r) => [r.weekday, r]));
  const lines: string[] = [];
  let i = 0;
  while (i < order.length) {
    const row = by.get(order[i]);
    if (!row) {
      i += 1;
      continue;
    }
    let j = i;
    while (j + 1 < order.length) {
      const next = by.get(order[j + 1]);
      if (!next || next.closed !== row.closed || next.startMin !== row.startMin || next.endMin !== row.endMin) break;
      j += 1;
    }
    const label =
      i === j ? dayName(order[i], locale) : `${dayName(order[i], locale)} – ${dayName(order[j], locale)}`;
    const value = row.closed ? closedWord : `${formatTime(row.startMin)}–${formatTime(row.endMin)}`;
    lines.push(`${label} · ${value}`);
    i = j + 1;
  }
  return lines;
}

export function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}
