const catalog = {
  "melan-130": { w: 1080, h: 1080, widths: [480, 768, 1080] },
  "purifying-mousse": { w: 1080, h: 1920, widths: [480, 768, 1080] },
  "sun-mist": { w: 1080, h: 1350, widths: [480, 768, 1080] },
  "cleansing-range": { w: 1402, h: 1122, widths: [480, 768, 1080, 1402] },
  "melan-tran3x": { w: 1448, h: 1086, widths: [480, 768, 1080, 1440, 1448] },
  "sun-pouch": { w: 1402, h: 1122, widths: [480, 768, 1080, 1402] },
  "ha-densimatrix": { w: 1448, h: 1086, widths: [480, 768, 1080, 1440, 1448] },
  "blemiderm": { w: 1448, h: 1086, widths: [480, 768, 1080, 1440, 1448] },
  "skin-balance": { w: 1448, h: 1086, widths: [480, 768, 1080, 1440, 1448] },
  "exopeptide": { w: 1448, h: 1086, widths: [480, 768, 1080, 1440, 1448] },
} as const;

export type MesoId = keyof typeof catalog;

export function mesoIdFromSrc(src: string): MesoId | null {
  const match = src.match(/\/media\/meso\/([a-z0-9-]+)\.jpg$/);
  if (match && match[1] in catalog) return match[1] as MesoId;
  return null;
}

function srcSet(id: string, widths: readonly number[], ext: "webp" | "avif") {
  return widths.map((width) => `/media/meso/${id}-${width}.${ext} ${width}w`).join(", ");
}

export function StudioImage({
  id,
  alt,
  priority = false,
  sizes = "(min-width: 1024px) 640px, 100vw",
  className = "",
}: {
  id: MesoId;
  alt: string;
  priority?: boolean;
  sizes?: string;
  className?: string;
}) {
  const item = catalog[id];
  return (
    <picture className={`block ${className}`}>
      <source type="image/avif" srcSet={srcSet(id, item.widths, "avif")} sizes={sizes} />
      <source type="image/webp" srcSet={srcSet(id, item.widths, "webp")} sizes={sizes} />
      <img
        src={`/media/meso/${id}.jpg`}
        alt={alt}
        width={item.w}
        height={item.h}
        sizes={sizes}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        decoding="async"
        className="mx-auto h-auto max-h-[78vh] w-full object-contain"
      />
    </picture>
  );
}

export function SmartImage({
  src,
  alt,
  priority = false,
  sizes,
  className = "",
}: {
  src: string;
  alt: string;
  priority?: boolean;
  sizes?: string;
  className?: string;
}) {
  const id = mesoIdFromSrc(src);
  if (id) return <StudioImage id={id} alt={alt} priority={priority} sizes={sizes} className={className} />;
  if (src === "/media/studio/portrait.jpg") {
    return (
      <picture className={`block ${className}`}>
        <source type="image/avif" srcSet="/media/studio/portrait.avif" />
        <source type="image/webp" srcSet="/media/studio/portrait.webp" />
        <img
          src="/media/studio/portrait.jpg"
          alt={alt}
          width={900}
          height={1600}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          className="mx-auto h-auto max-h-[78vh] w-full object-contain"
        />
      </picture>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      className={`mx-auto h-auto max-h-[78vh] w-full object-contain ${className}`}
    />
  );
}
