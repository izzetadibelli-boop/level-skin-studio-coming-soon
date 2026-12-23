"use client";

import { useEffect, useState } from "react";

export type NavItem = { id: string; num: string; label: string };

/** Sticky frosted category quick-nav for the services page. Plain anchor links work without JS. */
export function ServicesNav({ items, label }: { items: NavItem[]; label: string }) {
  const [active, setActive] = useState(items[0]?.id ?? "");

  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const sections = items.map((item) => document.getElementById(item.id)).filter((el): el is HTMLElement => !!el);
    if (!sections.length) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const headerH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--lss-header-h")) || 120;
      const line = headerH + 110;
      let current = sections[0].id;
      for (const section of sections) {
        if (section.getBoundingClientRect().top <= line) current = section.id;
      }
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
        current = sections[sections.length - 1].id;
      }
      setActive(current);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [items]);

  // Keep the active pill visible inside the horizontally scrollable strip on mobile.
  useEffect(() => {
    const pill = document.querySelector<HTMLElement>(`[data-svc-pill="${active}"]`);
    const strip = pill?.parentElement;
    if (!pill || !strip || strip.scrollWidth <= strip.clientWidth) return;
    const left = pill.offsetLeft - (strip.clientWidth - pill.clientWidth) / 2;
    strip.scrollTo({ left, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [active]);

  if (items.length < 2) return null;
  return (
    <nav className="svc-nav" aria-label={label}>
      <div className="svc-nav-strip">
        {items.map((item) => (
          <a
            key={item.id}
            href={`#${item.id}`}
            data-svc-pill={item.id}
            className={`svc-pill${active === item.id ? " is-active" : ""}`}
            aria-current={active === item.id ? "true" : undefined}
            onClick={(event) => {
              const target = document.getElementById(item.id);
              if (!target) return;
              event.preventDefault();
              target.scrollIntoView({
                behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
                block: "start",
              });
              setActive(item.id);
              try {
                history.replaceState(null, "", `#${item.id}`);
              } catch {
                /* ignore */
              }
            }}
          >
            <span className="svc-pill-num">{item.num}</span>
            <span>{item.label}</span>
          </a>
        ))}
      </div>
    </nav>
  );
}
