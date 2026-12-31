import Link from "next/link";
import { dayName, formatTime } from "@/lib/format";
import { isFullDay } from "@/lib/blocked-slots";
import { addDays, weekdaySun0 } from "@/lib/time";

const START = 8 * 60;
const END = 20 * 60;
const PPM = 0.7;

export function WeekCalendar({
  weekStart,
  appointments,
  blocks = [],
}: {
  weekStart: string;
  blocks?: { id: string; date: string; startMin: number; endMin: number; note: string | null }[];
  appointments: {
    id: string;
    date: string;
    startMin: number;
    endMin: number;
    status: string;
    customerName: string;
    serviceName: string;
  }[];
}) {
  const days = Array.from({ length: 7 }, (_, index) => addDays(weekStart, index));
  const height = (END - START) * PPM;
  return (
    <div className="hidden overflow-x-auto border border-line bg-cream md:block">
      <div className="grid min-w-[880px] grid-cols-[58px_repeat(7,minmax(0,1fr))]">
        <div />
        {days.map((day) => (
          <div key={day} className="border-b border-l border-line px-2 py-3 text-center">
            <p className="text-[10px] uppercase tracking-[0.14em] text-mute">{dayName(weekdaySun0(day), "fr", "short")}</p>
            <p className="font-sans text-xl">{Number(day.slice(-2))}</p>
          </div>
        ))}
        <div className="relative" style={{ height }}>
          {Array.from({ length: (END - START) / 60 + 1 }, (_, index) => (
            <span key={index} className="absolute right-1 text-[10px] text-mute" style={{ top: index * 60 * PPM - 6 }}>
              {formatTime(START + index * 60)}
            </span>
          ))}
        </div>
        {days.map((day) => (
          <div key={`${day}-col`} className="relative border-l border-line" style={{ height }}>
            {Array.from({ length: (END - START) / 60 }, (_, index) => (
              <span key={index} className="absolute inset-x-0 border-t border-line/70" style={{ top: index * 60 * PPM }} />
            ))}
            {blocks
              .filter((block) => block.date === day && block.endMin > START && block.startMin < END)
              .map((block) => {
                const start = Math.max(START, block.startMin);
                const end = Math.min(END, block.endMin);
                const hours = isFullDay(block) ? "Toute la journée" : formatTime(block.startMin) + " – " + formatTime(block.endMin);
                return (
                  <Link
                    key={block.id}
                    href="/admin/closures"
                    title={["Fermé", hours, block.note].filter(Boolean).join(" · ")}
                    className="absolute inset-x-0 z-0 overflow-hidden border-y border-neutral-400 px-1.5 py-1 text-[11px] leading-tight text-neutral-700"
                    style={{
                      top: (start - START) * PPM,
                      height: (end - start) * PPM,
                      background: "repeating-linear-gradient(135deg, #e5e5e5 0, #e5e5e5 6px, #cccccc 6px, #cccccc 12px)",
                    }}
                  >
                    <span className="block font-medium">Fermé</span>
                    <span className="block">{hours}</span>
                  </Link>
                );
              })}
            {appointments
              .filter((item) => item.date === day)
              .map((item) => {
                const top = Math.max(0, (item.startMin - START) * PPM);
                const block = Math.max(32, (item.endMin - item.startMin) * PPM);
                return (
                  <Link
                    key={item.id}
                    href={`/admin/appointments/${item.id}`}
                    className={`absolute inset-x-1 z-10 overflow-hidden px-1.5 py-1 text-[11px] leading-tight ${item.status === "CANCELLED" ? "bg-deep text-mute line-through" : item.status === "COMPLETED" ? "bg-deep text-ink" : "bg-ink text-paper"}`}
                    style={{ top, height: block }}
                  >
                    <span className="block">
                      {formatTime(item.startMin)} {item.customerName}
                    </span>
                    <span className="block opacity-80">{item.serviceName}</span>
                  </Link>
                );
              })}
          </div>
        ))}
      </div>
    </div>
  );
}
