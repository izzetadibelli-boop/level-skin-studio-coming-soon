"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Progressive-enhancement motion controller.
 * - Server HTML renders every element fully visible.
 * - After hydration, elements below the fold are marked "pending" and revealed on scroll.
 * - Elements already in (or above) the viewport are revealed immediately, never hidden.
 * - A generous fallback reveals everything after a timeout, so nothing can stay hidden.
 * - prefers-reduced-motion: no hiding at all.
 */
export function LuxuryMotion() {
  const pathname = usePathname();

  useEffect(() => {
    const root = document.documentElement;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Header scroll state + scroll progress hairline.
    const header = document.querySelector<HTMLElement>("header.site-header");
    const progress = document.querySelector<HTMLElement>(".lss-progress > span");
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY || root.scrollTop;
        if (header) {
          header.classList.toggle("is-scrolled", y > 24);
          root.style.setProperty("--lss-header-h", `${Math.round(header.getBoundingClientRect().height)}px`);
        }
        if (progress) {
          const max = Math.max(1, root.scrollHeight - window.innerHeight);
          progress.style.transform = `scaleX(${Math.min(1, Math.max(0, y / max))})`;
        }
        ticking = false;
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    let observer: IntersectionObserver | null = null;
    let fallback = 0;
    const revealAll = () => {
      document.querySelectorAll<HTMLElement>(".lss-reveal:not(.is-in)").forEach((el) => el.classList.add("is-in"));
    };

    if (!reduce && "IntersectionObserver" in window) {
      root.classList.add("lss-motion-ready");
      const vh = window.innerHeight;
      const items = Array.from(document.querySelectorAll<HTMLElement>("main .lss-reveal"));
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-in");
              observer?.unobserve(entry.target);
            }
          }
        },
        { rootMargin: "0px 0px -6% 0px", threshold: 0.04 },
      );
      // Stagger siblings that share a parent.
      const groups = new Map<Element, number>();
      for (const el of items) {
        const rect = el.getBoundingClientRect();
        if (rect.top < vh * 0.94) {
          el.classList.add("is-in");
          continue;
        }
        const parent = el.parentElement;
        if (parent) {
          const n = groups.get(parent) ?? 0;
          groups.set(parent, n + 1);
          if (!el.style.getPropertyValue("--lss-delay")) {
            el.style.setProperty("--lss-delay", `${Math.min(n, 5) * 90}ms`);
          }
        }
        el.classList.add("is-pending");
        observer.observe(el);
      }
      // Safety net: anything still pending but on screen gets revealed; and if the user
      // never scrolls, off-screen items stay pending only until they enter the viewport.
      fallback = window.setTimeout(() => {
        document.querySelectorAll<HTMLElement>(".lss-reveal.is-pending:not(.is-in)").forEach((el) => {
          const r = el.getBoundingClientRect();
          if (r.top < window.innerHeight && r.bottom > 0) el.classList.add("is-in");
        });
      }, 1500);
    } else {
      revealAll();
    }

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      observer?.disconnect();
      if (fallback) window.clearTimeout(fallback);
      // On route change, reveal everything left pending so the next page never inherits hidden nodes.
      revealAll();
    };
  }, [pathname]);

  return (
    <div className="lss-progress" aria-hidden="true">
      <span />
    </div>
  );
}
