"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { IconChevronLeft, IconChevronRight, IconClose, IconExpand } from "@/components/public/LuxuryIcons";

export type GalleryItem = {
  id: string;
  src: string;
  alt: string;
  caption: string;
  w: number;
  h: number;
  group: string;
  groupLabel: string;
};

export type GalleryLabels = {
  all: string;
  filter: string;
  open: string;
  close: string;
  prev: string;
  next: string;
};

export function GalleryShowcase({ items, labels }: { items: GalleryItem[]; labels: GalleryLabels }) {
  const groups = useMemo(() => {
    const seen = new Map<string, string>();
    for (const item of items) if (!seen.has(item.group)) seen.set(item.group, item.groupLabel);
    return [...seen.entries()].map(([key, label]) => ({ key, label }));
  }, [items]);
  const [filter, setFilter] = useState("all");
  const visible = useMemo(() => (filter === "all" ? items : items.filter((i) => i.group === filter)), [items, filter]);
  const [open, setOpen] = useState<number | null>(null);
  const touchX = useRef<number | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  // Safari-safe masonry: CSS Grid with 1px auto-rows; each card spans as many rows as its
  // natural height (+ gap), so columns pack tightly without CSS multi-column layout.
  useLayoutEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;
    const items = Array.from(grid.children) as HTMLElement[];
    const layout = () => {
      for (const item of items) {
        const mb = parseFloat(getComputedStyle(item).marginBottom) || 0;
        item.style.gridRowEnd = `span ${Math.ceil(item.getBoundingClientRect().height + mb)}`;
      }
    };
    layout();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(layout) : null;
    if (ro) {
      ro.observe(grid);
      for (const item of items) ro.observe(item);
    }
    const imgs = Array.from(grid.querySelectorAll("img"));
    for (const img of imgs) img.addEventListener("load", layout);
    window.addEventListener("resize", layout);
    return () => {
      ro?.disconnect();
      for (const img of imgs) img.removeEventListener("load", layout);
      window.removeEventListener("resize", layout);
    };
  }, [visible]);

  const show = (index: number) => {
    lastFocus.current = document.activeElement as HTMLElement;
    setOpen(index);
  };
  const close = useCallback(() => {
    setOpen(null);
    lastFocus.current?.focus?.();
  }, []);
  const step = useCallback(
    (dir: number) => setOpen((cur) => (cur === null ? cur : (cur + dir + visible.length) % visible.length)),
    [visible.length],
  );

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight") step(1);
      else if (e.key === "ArrowLeft") step(-1);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, close, step]);

  useEffect(() => () => {
    document.body.style.overflow = "";
  }, []);

  const current = open === null ? null : visible[open];

  return (
    <>
      {groups.length > 1 ? (
        <div className="gal-filters lss-reveal" role="group" aria-label={labels.filter}>
          {[{ key: "all", label: labels.all }, ...groups].map((g) => (
            <button
              key={g.key}
              type="button"
              className={`gal-filter${filter === g.key ? " is-active" : ""}`}
              aria-pressed={filter === g.key}
              onClick={() => {
                setFilter(g.key);
                setOpen(null);
              }}
            >
              {g.label}
            </button>
          ))}
        </div>
      ) : null}

      <div className="gal-grid" key={filter} ref={gridRef}>
        {visible.map((item, index) => (
          <figure key={item.id} className="gal-item lss-reveal" style={{ ["--lss-delay" as string]: `${(index % 3) * 90}ms` }}>
            <button type="button" className="gal-frame" onClick={() => show(index)} aria-label={`${labels.open} — ${item.caption || item.alt}`}>
              <img
                src={item.src}
                alt={item.alt}
                width={item.w}
                height={item.h}
                loading="eager"
                decoding="async"
                className="gal-img"
              />
              <span className="gal-caption" aria-hidden="true">
                <span className="gal-caption-text">
                  <span className="gal-caption-group">{item.groupLabel}</span>
                  <span className="gal-caption-title">{item.caption || item.alt}</span>
                </span>
                <span className="gal-caption-icon">
                  <IconExpand size={16} />
                </span>
              </span>
            </button>
          </figure>
        ))}
      </div>

      {current && typeof document !== "undefined"
        ? createPortal(
            <div
              className="lb"
              role="dialog"
              aria-modal="true"
              aria-label={current.caption || current.alt}
              onClick={(e) => {
                if (e.target === e.currentTarget) close();
              }}
              onTouchStart={(e) => {
                touchX.current = e.touches[0]?.clientX ?? null;
              }}
              onTouchEnd={(e) => {
                const start = touchX.current;
                const end = e.changedTouches[0]?.clientX;
                touchX.current = null;
                if (start === null || end === undefined) return;
                const dx = end - start;
                if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
              }}
            >
              <div className="lb-top">
                <span className="lb-count">
                  {String((open ?? 0) + 1).padStart(2, "0")} <span aria-hidden="true">/</span> {String(visible.length).padStart(2, "0")}
                </span>
                <button ref={closeRef} type="button" className="lb-btn" onClick={close} aria-label={labels.close}>
                  <IconClose size={20} />
                </button>
              </div>
              {visible.length > 1 ? (
                <button type="button" className="lb-btn lb-prev" onClick={() => step(-1)} aria-label={labels.prev}>
                  <IconChevronLeft size={22} />
                </button>
              ) : null}
              <figure
                className="lb-stage"
                onClick={(e) => {
                  if (e.target === e.currentTarget) close();
                }}
              >
                <img key={current.id} src={current.src} alt={current.alt} className="lb-img" />
                <figcaption className="lb-caption">
                  <span className="lb-caption-group">{current.groupLabel}</span>
                  <span>{current.caption || current.alt}</span>
                </figcaption>
              </figure>
              {visible.length > 1 ? (
                <button type="button" className="lb-btn lb-next" onClick={() => step(1)} aria-label={labels.next}>
                  <IconChevronRight size={22} />
                </button>
              ) : null}
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
