"use client";

import { useEffect, useMemo, useState } from "react";
import { formatTime } from "@/lib/format";
import { usePhrase } from "@/components/public/CopyProvider";
import { locTag, type Locale } from "@/lib/i18n";

export function SlotPicker({
  serviceId,
  practitionerId,
  locale,
  today,
  ignoreId,
  staff,
  value,
  onChange,
}: {
  serviceId: string;
  practitionerId: string;
  locale: Locale;
  today: string;
  ignoreId?: string;
  staff?: boolean;
  value: { date: string; startMin: number } | null;
  onChange: (value: { date: string; startMin: number }) => void;
}) {
  const { copy, t } = usePhrase(locale);
  const [cursor, setCursor] = useState(today.slice(0, 7));
  const [openDays, setOpenDays] = useState<string[]>([]);
  const [day, setDay] = useState<string | null>(value?.date ?? null);
  const [slots, setSlots] = useState<{ startMin: number; endMin: number }[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setDay(null);
    setSlots([]);
  }, [serviceId, practitionerId]);

  useEffect(() => {
    if (!serviceId) return;
    const [year, month] = cursor.split("-").map(Number);
    const last = new Date(Date.UTC(year, month, 0)).getUTCDate();
    const params = new URLSearchParams({
      serviceId,
      practitionerId: practitionerId || "any",
      from: `${cursor}-01`,
      to: `${cursor}-${String(last).padStart(2, "0")}`,
    });
    if (ignoreId) params.set("ignore", ignoreId);
    if (staff) params.set("staff", "1");
    let cancel = false;
    setLoading(true);
    fetch(`/api/availability?${params}`)
      .then((res) => res.json())
      .then((data: { days?: string[] }) => {
        if (!cancel) setOpenDays(data.days ?? []);
      })
      .finally(() => {
        if (!cancel) setLoading(false);
      });
    return () => {
      cancel = true;
    };
  }, [cursor, serviceId, practitionerId, ignoreId, staff]);

  useEffect(() => {
    if (!serviceId || !day) return;
    const params = new URLSearchParams({
      serviceId,
      practitionerId: practitionerId || "any",
      date: day,
    });
    if (ignoreId) params.set("ignore", ignoreId);
    if (staff) params.set("staff", "1");
    let cancel = false;
    fetch(`/api/availability?${params}`)
      .then((res) => res.json())
      .then((data: { slots?: { startMin: number; endMin: number }[] }) => {
        if (!cancel) setSlots(data.slots ?? []);
      });
    return () => {
      cancel = true;
    };
  }, [day, serviceId, practitionerId, ignoreId, staff]);

  const cells = useMemo(() => {
    const [year, month] = cursor.split("-").map(Number);
    const first = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
    const lead = (first + 6) % 7;
    const count = new Date(Date.UTC(year, month, 0)).getUTCDate();
    const items: ({ date: string; n: number } | null)[] = Array.from({ length: lead }, () => null);
    for (let n = 1; n <= count; n++) {
      items.push({ n, date: `${cursor}-${String(n).padStart(2, "0")}` });
    }
    return items;
  }, [cursor]);

  const weekdayLabels = Array.from({ length: 7 }, (_, index) =>
    new Intl.DateTimeFormat(locTag(locale), { weekday: "narrow", timeZone: "UTC" }).format(
      new Date(Date.UTC(2026, 11, 7 + index)),
    ),
  );
  const [year, month] = cursor.split("-").map(Number);
  const monthLabel = new Intl.DateTimeFormat(locTag(locale), {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, 1)));

  function shift(delta: number) {
    const [y, m] = cursor.split("-").map(Number);
    const next = new Date(Date.UTC(y, m - 1 + delta, 1)).toISOString().slice(0, 7);
    const min = today.slice(0, 7);
    if (next < min) return;
    setCursor(next);
  }

  if (!serviceId) {
    return <p className="text-sm text-mute">{t(copy.booking.pickService)}</p>;
  }

  return (
    <div>
      <div className="flex items-center justify-between gap-2">
        <button type="button" className="inline-flex h-11 w-11 items-center justify-center text-sm" onClick={() => shift(-1)} aria-label="Previous">
          ←
        </button>
        <p className="min-w-0 text-center font-serif text-2xl capitalize">{monthLabel}</p>
        <button type="button" className="inline-flex h-11 w-11 items-center justify-center text-sm" onClick={() => shift(1)} aria-label="Next">
          →
        </button>
      </div>
      <div className="mt-4 grid grid-cols-7 gap-1 text-center text-[10px] uppercase tracking-normal text-mute sm:text-[11px]">
        {weekdayLabels.map((label) => (
          <span key={label}>{label}</span>
        ))}
      </div>
      <div className="mt-2 grid grid-cols-7 gap-1">
        {cells.map((cell, index) => {
          if (!cell) return <span key={`e-${index}`} />;
          const open = openDays.includes(cell.date);
          const selected = day === cell.date;
          return (
            <button
              key={cell.date}
              type="button"
              disabled={!open}
              onClick={() => setDay(cell.date)}
              className={`min-h-11 text-sm ${selected ? "bg-ink text-paper" : open ? "hover:bg-deep" : "text-line"}`}
            >
              {cell.n}
            </button>
          );
        })}
      </div>
      {loading ? <p className="mt-4 text-xs uppercase tracking-[0.16em] text-mute">…</p> : null}
      <div className="mt-6">
        {!day ? <p className="text-sm text-mute">{t(copy.booking.pickDay)}</p> : null}
        {day && slots.length === 0 ? <p className="text-sm text-mute">{t(copy.booking.noSlots)}</p> : null}
        <div className="flex flex-wrap gap-2">
          {slots.map((slot) => {
            const selected = value?.date === day && value.startMin === slot.startMin;
            return (
              <button
                key={slot.startMin}
                type="button"
                onClick={() => day && onChange({ date: day, startMin: slot.startMin })}
                className={`min-h-11 border px-3 text-sm ${selected ? "border-ink bg-ink text-paper" : "border-line bg-cream hover:border-ink"}`}
              >
                {formatTime(slot.startMin)}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
