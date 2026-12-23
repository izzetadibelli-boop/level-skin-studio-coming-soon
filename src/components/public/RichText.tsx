/**
 * Renders an editable multi-line text:
 * - blank lines separate paragraphs
 * - consecutive lines starting with "- ", "• " or "* " become a bullet list
 * Single-line texts render exactly like a plain paragraph.
 */
export function RichText({ text, className = "" }: { text: string; className?: string }) {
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
    const bullet = /^[-•*]\s+/.test(line);
    if (bullet) {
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
    <div className={`space-y-3 ${className}`}>
      {blocks.map((block, index) =>
        block.type === "ul" ? (
          <ul key={index} className="list-disc space-y-1 pl-5">
            {block.lines.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        ) : (
          <p key={index}>{block.lines.join(" ")}</p>
        ),
      )}
    </div>
  );
}
