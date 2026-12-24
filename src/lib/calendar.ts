import { l3, type Locale } from "./i18n";

export type CalendarEventInput = {
  id: string;
  date: string; // YYYY-MM-DD in Europe/Brussels
  startMin: number;
  endMin: number;
  title: string;
  description: string;
  location: string;
  url: string;
};

/**
 * Converts a local Europe/Brussels date (YYYY-MM-DD) + minutes since midnight
 * into the exact UTC Date, handling CET (+01:00) and CEST (+02:00) DST automatically.
 */
export function brusselsLocalToUtc(date: string, minutes: number): Date {
  const [y, m, d] = date.split("-").map(Number);
  const hh = Math.floor(minutes / 60);
  const mm = minutes % 60;
  // Start with a naive UTC guess for the same wall-clock fields.
  const guessMs = Date.UTC(y, m - 1, d, hh, mm, 0);
  const fmt = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Brussels",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
  const toOffsetMs = (ms: number) => {
    const parts = Object.fromEntries(fmt.formatToParts(new Date(ms)).map((p) => [p.type, p.value]));
    const asUtc = Date.UTC(
      Number(parts.year),
      Number(parts.month) - 1,
      Number(parts.day),
      Number(parts.hour === "24" ? "0" : parts.hour),
      Number(parts.minute),
      Number(parts.second),
    );
    return asUtc - ms;
  };
  const first = guessMs - toOffsetMs(guessMs);
  // Second pass handles DST boundary hours precisely.
  const second = guessMs - toOffsetMs(first);
  return new Date(second);
}

export function formatIcsUtc(dt: Date): string {
  return dt.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
}

function icsEscape(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r?\n/g, "\\n");
}

export function googleCalendarUrl(event: CalendarEventInput): string {
  const start = formatIcsUtc(brusselsLocalToUtc(event.date, event.startMin));
  const end = formatIcsUtc(brusselsLocalToUtc(event.date, event.endMin));
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: event.title,
    dates: `${start}/${end}`,
    details: event.description,
    location: event.location,
    ctz: "Europe/Brussels",
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function buildIcsFile(event: CalendarEventInput): string {
  const now = formatIcsUtc(new Date());
  const start = formatIcsUtc(brusselsLocalToUtc(event.date, event.startMin));
  const end = formatIcsUtc(brusselsLocalToUtc(event.date, event.endMin));
  const uid = `${event.id}@levelskinstudio.be`;
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Level Skin Studio//Booking//FR",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${icsEscape(uid)}`,
    `DTSTAMP:${now}`,
    `DTSTART:${start}`,
    `DTEND:${end}`,
    `SUMMARY:${icsEscape(event.title)}`,
    `LOCATION:${icsEscape(event.location)}`,
    `DESCRIPTION:${icsEscape(event.description)}`,
    `URL:${icsEscape(event.url)}`,
    "STATUS:CONFIRMED",
    "BEGIN:VALARM",
    "TRIGGER:-PT1H",
    "ACTION:DISPLAY",
    `DESCRIPTION:${icsEscape(event.title)}`,
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ];
  return lines.join("\r\n");
}

export function calendarLabels(locale: Locale) {
  return {
    heading: l3(locale, "Ajouter au calendrier", "Toevoegen aan agenda", "Add to calendar"),
    apple: l3(locale, "Apple Calendar", "Apple Agenda", "Apple Calendar"),
    google: l3(locale, "Google Calendar", "Google Agenda", "Google Calendar"),
  };
}
