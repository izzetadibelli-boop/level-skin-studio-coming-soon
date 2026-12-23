import type { Locale } from "@/lib/i18n";

/** About me story: paragraphs, then the closing "Avec tout mon cœur," + signature "Büşra" in accent style. */
export function AboutMeBody({ text, className = "" }: { text: string; className?: string }) {
  const paragraphs = text.split(/\n\n+/).map((p) => p.trim()).filter(Boolean);
  return (
    <div className={className}>
      {paragraphs.map((paragraph, i) => {
        const lines = paragraph.split("\n").map((l) => l.trim()).filter(Boolean);
        const signature = lines.length >= 2 && /^Büşra$/.test(lines[lines.length - 1]);
        if (signature) {
          return (
            <div key={i} className="about-signature mt-8">
              <span className="block font-serif text-lg font-light text-ink-soft">{lines.slice(0, -1).join(" ")}</span>
              <span className="mt-1 block font-serif text-3xl font-light tracking-[0.02em] text-[#8a6a40] sm:text-4xl">{lines[lines.length - 1]}</span>
            </div>
          );
        }
        return (
          <p key={i} className={i === 0 ? "text-lg leading-relaxed text-ink" : "mt-4 leading-relaxed"}>
            {lines.join(" ")}
          </p>
        );
      })}
    </div>
  );
}

export type { Locale };
