import { blockOverlap, isFullDay, type TimeBlock } from "./blocked-slots";
import type { Locale } from "./i18n";
import { getSettings } from "./content";
import { prisma } from "./prisma";
import { addDays, brusselsNow, diffDays, weekdaySun0 } from "./time";

export class AppError extends Error {
  constructor(public code: string, public locale: Locale = "fr") {
    super(code);
  }
}

type Interval = { start: number; end: number };
type Hour = { weekday: number; startMin: number; endMin: number };
type Opening = { weekday: number; closed: boolean; startMin: number; endMin: number };
type Prac = { id: string; sortOrder: number; hours: Hour[] };
type Appt = { id?: string; practitionerId: string | null; date: string; startMin: number; endMin: number };

export type Slot = { startMin: number; endMin: number; holders: (string | null)[] };

function intersects(a: Interval, b: Interval): Interval | null {
  const start = Math.max(a.start, b.start);
  const end = Math.min(a.end, b.end);
  if (end <= start) return null;
  return { start, end };
}

function startsIn(intervals: Interval[], duration: number, step: number) {
  const set = new Set<number>();
  for (const interval of intervals) {
    for (let t = interval.start; t + duration <= interval.end; t += step) set.add(t);
  }
  return [...set].sort((a, b) => a - b);
}

function overlaps(start: number, end: number, rows: { startMin: number; endMin: number }[]) {
  return rows.some((row) => start < row.endMin && end > row.startMin);
}

function blocking(holder: string | null, date: string, all: Appt[]) {
  return all.filter((row) => {
    if (row.date !== date) return false;
    if (holder === null) return true;
    return row.practitionerId === holder || row.practitionerId === null;
  });
}

export function computeDay(args: {
  date: string;
  duration: number;
  step: number;
  opening: Opening[];
  closed: Set<string>;
  practitioners: Prac[];
  appointments: Appt[];
  blockedSlots?: TimeBlock[];
  practitionerId?: string | null;
  now: { date: string; minutes: number };
  minLeadMinutes: number;
  staff?: boolean;
  horizonDays: number;
}): Slot[] {
  const { date, duration, step, now } = args;
  if (args.closed.has(date)) return [];
  const dayBlocks = (args.blockedSlots ?? []).filter((block) => block.date === date);
  if (dayBlocks.some(isFullDay)) return [];
  const ahead = diffDays(now.date, date);
  const horizon = args.staff ? Math.max(365, args.horizonDays) : args.horizonDays;
  if (ahead < 0 || ahead > horizon) return [];
  const studioRow = args.opening.find((row) => row.weekday === weekdaySun0(date));
  if (!studioRow || studioRow.closed) return [];
  const studio: Interval = { start: studioRow.startMin, end: studioRow.endMin };
  const requested = args.practitionerId && args.practitionerId !== "any" ? args.practitionerId : null;

  const holders: (string | null)[] =
    args.practitioners.length === 0
      ? [null]
      : args.practitioners
          .filter((p) => !requested || p.id === requested)
          .sort((a, b) => a.sortOrder - b.sortOrder)
          .map((p) => p.id);

  if (requested && !holders.includes(requested)) return [];

  const byStart = new Map<number, Slot>();
  const lead = args.staff ? 0 : args.minLeadMinutes;

  for (const holder of holders) {
    let intervals: Interval[] = [studio];
    if (holder) {
      const prac = args.practitioners.find((p) => p.id === holder);
      if (!prac) continue;
      if (prac.hours.length > 0) {
        intervals = prac.hours
          .filter((hour) => hour.weekday === weekdaySun0(date))
          .map((hour) => intersects(studio, { start: hour.startMin, end: hour.endMin }))
          .filter((interval): interval is Interval => Boolean(interval));
      }
    }
    const taken = blocking(holder, date, args.appointments);
    for (const start of startsIn(intervals, duration, step)) {
      const end = start + duration;
      const offset = ahead * 1440 + start;
      if (offset < now.minutes + lead) continue;
      if (overlaps(start, end, taken)) continue;
      if (dayBlocks.some((block) => blockOverlap(start, end, block))) continue;
      const existing = byStart.get(start);
      if (existing) existing.holders.push(holder);
      else byStart.set(start, { startMin: start, endMin: end, holders: [holder] });
    }
  }

  return [...byStart.values()].sort((a, b) => a.startMin - b.startMin);
}

async function loadService(serviceId: string, staff?: boolean) {
  const service = await prisma.service.findFirst({
    where: { id: serviceId, ...(staff ? {} : { active: true }) },
    include: {
      practitioners: { include: { practitioner: { include: { hours: true } } } },
    },
  });
  if (!service) return null;
  const [opening, settings] = await Promise.all([prisma.openingHour.findMany(), getSettings()]);
  const practitioners: Prac[] = service.practitioners
    .map((link) => link.practitioner)
    .filter((p) => p.active)
    .map((p) => ({
      id: p.id,
      sortOrder: p.sortOrder,
      hours: p.hours.map((hour) => ({ weekday: hour.weekday, startMin: hour.startMin, endMin: hour.endMin })),
    }));
  return { service, opening, settings, practitioners };
}

async function loadRange(from: string, to: string, ignoreId?: string) {
  const [closedRows, appointments, blockedSlots] = await Promise.all([
    prisma.closedDay.findMany({ where: { date: { gte: from, lte: to } } }),
    prisma.appointment.findMany({
      where: {
        date: { gte: from, lte: to },
        status: { not: "CANCELLED" },
        ...(ignoreId ? { NOT: { id: ignoreId } } : {}),
      },
      select: { id: true, practitionerId: true, date: true, startMin: true, endMin: true },
    }),
    prisma.blockedSlot.findMany({
      where: { date: { gte: from, lte: to } },
      select: { date: true, startMin: true, endMin: true },
    }),
  ]);
  return { closed: new Set(closedRows.map((row) => row.date)), appointments, blockedSlots };
}

export async function slotsForDate(opts: {
  serviceId: string;
  date: string;
  practitionerId?: string | null;
  ignoreId?: string;
  staff?: boolean;
}) {
  const loaded = await loadService(opts.serviceId, opts.staff);
  if (!loaded) return [];
  const { closed, appointments, blockedSlots } = await loadRange(opts.date, opts.date, opts.ignoreId);
  return computeDay({
    date: opts.date,
    duration: loaded.service.durationMin,
    step: loaded.settings.slotStepMin,
    opening: loaded.opening,
    closed,
    blockedSlots,
    practitioners: loaded.practitioners,
    appointments,
    practitionerId: opts.practitionerId,
    now: brusselsNow(),
    minLeadMinutes: loaded.settings.minLeadMinutes,
    staff: opts.staff,
    horizonDays: loaded.settings.horizonDays,
  });
}

export async function datesWithSlots(opts: {
  serviceId: string;
  from: string;
  to: string;
  practitionerId?: string | null;
  ignoreId?: string;
  staff?: boolean;
}) {
  const loaded = await loadService(opts.serviceId, opts.staff);
  if (!loaded) return [];
  const today = brusselsNow().date;
  const max = addDays(today, opts.staff ? 180 : loaded.settings.horizonDays);
  const from = opts.from < today ? today : opts.from;
  const to = opts.to > max ? max : opts.to;
  if (from > to) return [];
  const { closed, appointments, blockedSlots } = await loadRange(from, to, opts.ignoreId);
  const days: string[] = [];
  for (let date = from; date <= to; date = addDays(date, 1)) {
    const slots = computeDay({
      date,
      duration: loaded.service.durationMin,
      step: loaded.settings.slotStepMin,
      opening: loaded.opening,
      closed,
      blockedSlots,
      practitioners: loaded.practitioners,
      appointments,
      practitionerId: opts.practitionerId,
      now: brusselsNow(),
      minLeadMinutes: loaded.settings.minLeadMinutes,
      staff: opts.staff,
      horizonDays: loaded.settings.horizonDays,
    });
    if (slots.length > 0) days.push(date);
  }
  return days;
}

export function orderHolders(slot: Slot, appointments: Appt[], date: string) {
  return [...slot.holders].sort((a, b) => {
    const load = (id: string | null) => appointments.filter((row) => row.date === date && row.practitionerId === id).length;
    return load(a) - load(b);
  });
}
