/** Renders the Le Studio text: paragraphs, with the closing tagline as a subtle accent line. */
export function AboutBody({ text, className = "" }: { text: string; className?: string }) {
  const paragraphs = text.split(/\n\n+/).map((p) => p.trim()).filter(Boolean);
  return (
    <div className={className}>
      {paragraphs.map((paragraph, i) => {
        const tagline = /^take your skin to the next level\.?$/i.test(paragraph);
        return tagline ? (
          <p key={i} className="about-tagline mt-7 flex items-center gap-4 font-serif text-2xl font-light tracking-[0.01em] text-[#8a6a40] sm:text-3xl">
            <span className="h-px w-8 shrink-0 bg-gradient-to-r from-[#c5a880] to-transparent" aria-hidden="true" />
            <span>{paragraph}</span>
          </p>
        ) : (
          <p key={i} className={i === 0 ? "text-lg leading-relaxed text-ink sm:text-xl" : "mt-4"}>
            {paragraph}
          </p>
        );
      })}
    </div>
  );
}
