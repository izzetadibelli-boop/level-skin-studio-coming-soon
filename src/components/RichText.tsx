export function RichText({ text }: { text: string }) {
  const blocks = text.split(/\n\n+/);
  return (
    <div className="prose-legal max-w-2xl">
      {blocks.map((block, index) =>
        block.startsWith("## ") ? (
          <h2 key={index}>{block.slice(3)}</h2>
        ) : (
          <p key={index}>{block}</p>
        ),
      )}
    </div>
  );
}
