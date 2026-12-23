import { IconSparkles } from "@/components/public/LuxuryIcons";

/**
 * Luxury renderer for editable service descriptions.
 * Same parsing rules as RichText (blank lines = paragraphs, "- " lines = list),
 * but bullet lists become refined protocol cards. A leading "Label : " in an item
 * becomes the card title. Text is never altered.
 */
export function ServiceText({ text, className = "" }: { text: string; className?: string }) {
  const lines = text.replace(/\r/g, "").split("\n");
  const blocks: ({ type: "p"; lines: string[] } | { type: "ul"; lines: string[] })[] = [];
  let paragraph: string[] = [];
  const flush = () => {
    if (paragraph.length) blocks.push({ type: "p", lines: paragraph });
    paragraph = [];
  };
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) {
      flush();
      continue;
    }
    if (/^[-•*]\s+/.test(line)) {
      flush();
      const last = blocks[blocks.length - 1];
      const item = line.replace(/^[-•*]\s+/, "");
      if (last && last.type === "ul") last.lines.push(item);
      else blocks.push({ type: "ul", lines: [item] });
    } else {
      paragraph.push(line);
    }
  }
  flush();
  if (blocks.length === 0) return null;
  if (blocks.length === 1 && blocks[0].type === "p" && blocks[0].lines.length === 1) {
    return <p className={className}>{blocks[0].lines[0]}</p>;
  }
  return (
    <div className={`space-y-4 ${className}`}>
      {blocks.map((block, index) =>
        block.type === "ul" ? (
          <ul key={index} className="protocol-grid">
            {block.lines.map((item) => {
              const m = item.match(/^([^:]{2,40}?)\s*:\s*(.+)$/);
              return (
                <li key={item} className="protocol-card">
                  <span className="protocol-icon">
                    <IconSparkles size={16} />
                  </span>
                  {m ? (
                    <span className="protocol-body">
                      <span className="protocol-title">{m[1]}</span>
                      <span className="protocol-text">{m[2]}</span>
                    </span>
                  ) : (
                    <span className="protocol-body">
                      <span className="protocol-text">{item}</span>
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        ) : (
          <p key={index}>{block.lines.join(" ")}</p>
        ),
      )}
    </div>
  );
}

type ChipKey = "estheskin" | "meso" | "led" | "hydra" | "airpeel" | "micro" | "custom";

const CHIP_LABELS: Record<ChipKey, Record<"fr" | "nl" | "en", string>> = {
  estheskin: { fr: "EsthéSkin®", nl: "EsthéSkin®", en: "EsthéSkin®" },
  meso: { fr: "Mesoestetic®", nl: "Mesoestetic®", en: "Mesoestetic®" },
  led: { fr: "Thérapie LED", nl: "LED-therapie", en: "LED therapy" },
  hydra: { fr: "Hydradermabrasion", nl: "Hydradermabrasie", en: "Hydradermabrasion" },
  airpeel: { fr: "Jet Air Peel", nl: "Jet Air Peel", en: "Jet Air Peel" },
  micro: { fr: "Microneedling", nl: "Microneedling", en: "Microneedling" },
  custom: { fr: "Sur mesure", nl: "Op maat", en: "Tailor-made" },
};

/** Technology chips derived strictly from words present in the treatment description. */
export function techChips(descriptions: string[], locale: "fr" | "nl" | "en"): string[] {
  const all = descriptions.join(" \n ");
  const keys: ChipKey[] = [];
  if (/esth[ée]skin/i.test(all)) keys.push("estheskin");
  if (/hydradermabras/i.test(all)) keys.push("hydra");
  if (/jet air peel/i.test(all)) keys.push("airpeel");
  if (/microneedling/i.test(all)) keys.push("micro");
  if (/mesoestetic/i.test(all)) keys.push("meso");
  if (/\bLED\b/i.test(all)) keys.push("led");
  if (/personnalis|sur mesure|op maat|gepersonaliseerd|personali[sz]ed|tailor/i.test(all)) keys.push("custom");
  return keys.map((k) => CHIP_LABELS[k][locale]);
}
