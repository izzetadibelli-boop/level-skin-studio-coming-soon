import type { SVGProps } from "react";

/**
 * Crisp thin-line luxury icons (stroke 1.25). Server-safe, no client JS.
 */
type IconProps = SVGProps<SVGSVGElement> & { size?: number };

function Base({ size = 24, children, ...rest }: IconProps & { children: React.ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.25}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      {children}
    </svg>
  );
}

/** 01 — facial care: droplet with soft sparkle (hydradermabrasion / glow). */
export const IconFacial = (p: IconProps) => (
  <Base {...p}>
    <path d="M11 3.5c-2.6 3.4-5 6.2-5 9.3a5 5 0 0 0 10 0c0-3.1-2.4-5.9-5-9.3Z" />
    <path d="M8.8 13.2a2.3 2.3 0 0 0 2 2.4" />
    <path d="M19 3v3M17.5 4.5h3" />
    <path d="M20 16v2.4M18.8 17.2h2.4" />
  </Base>
);

/** 02 — professional peels: fine layers / renewal. */
export const IconLayers = (p: IconProps) => (
  <Base {...p}>
    <path d="m12 3.5 8.5 4.3L12 12 3.5 7.8 12 3.5Z" />
    <path d="m3.5 12 8.5 4.2 8.5-4.2" />
    <path d="m3.5 16.2 8.5 4.3 8.5-4.3" />
  </Base>
);

/** 03 — microneedling: micro-focus diamond / regeneration. */
export const IconDiamond = (p: IconProps) => (
  <Base {...p}>
    <path d="M7 4h10l4 5.2L12 20.5 3 9.2 7 4Z" />
    <path d="M3 9.2h18" />
    <path d="m9.2 9.2 2.8 11.3 2.8-11.3L12 4 9.2 9.2Z" />
  </Base>
);

/** 04 — skin analysis: diagnostic lens with scan lines. */
export const IconScan = (p: IconProps) => (
  <Base {...p}>
    <circle cx="10.5" cy="10.5" r="6.5" />
    <path d="m20.5 20.5-5.3-5.3" />
    <path d="M7.5 9h6M7.5 12h4" />
    <path d="M10.5 2v1.4M10.5 17.6V19" />
  </Base>
);

/** 04 — LED therapy: radiant light rays. */
export const IconLed = (p: IconProps) => (
  <Base {...p}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2" />
    <path d="m5.3 5.3 1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" />
  </Base>
);

export const IconMapPin = (p: IconProps) => (
  <Base {...p}>
    <path d="M12 21s6.5-5.4 6.5-11a6.5 6.5 0 0 0-13 0c0 5.6 6.5 11 6.5 11Z" />
    <circle cx="12" cy="10" r="2.3" />
  </Base>
);

export const IconMail = (p: IconProps) => (
  <Base {...p}>
    <rect x="3" y="5.5" width="18" height="13" rx="1.5" />
    <path d="m3.8 6.5 8.2 6.3 8.2-6.3" />
  </Base>
);

export const IconClock = (p: IconProps) => (
  <Base {...p}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 7.5V12l3 2" />
  </Base>
);

export const IconPhone = (p: IconProps) => (
  <Base {...p}>
    <path d="M5.5 3.5h3l1.6 4.2-2 1.3a11 11 0 0 0 6.9 6.9l1.3-2 4.2 1.6v3a2 2 0 0 1-2.1 2A16.5 16.5 0 0 1 3.5 5.6a2 2 0 0 1 2-2.1Z" />
  </Base>
);

export const IconArrowUpRight = (p: IconProps) => (
  <Base {...p}>
    <path d="M7 17 17 7" />
    <path d="M8.5 7H17v8.5" />
  </Base>
);

export const IconArrowRight = (p: IconProps) => (
  <Base {...p}>
    <path d="M4.5 12h15" />
    <path d="m13.5 6 6 6-6 6" />
  </Base>
);

export const IconChevronLeft = (p: IconProps) => (
  <Base {...p}>
    <path d="m14.5 5.5-6.5 6.5 6.5 6.5" />
  </Base>
);

export const IconChevronRight = (p: IconProps) => (
  <Base {...p}>
    <path d="m9.5 5.5 6.5 6.5-6.5 6.5" />
  </Base>
);

export const IconClose = (p: IconProps) => (
  <Base {...p}>
    <path d="M6 6l12 12M18 6 6 18" />
  </Base>
);

export const IconExpand = (p: IconProps) => (
  <Base {...p}>
    <path d="M14.5 4H20v5.5M9.5 20H4v-5.5" />
    <path d="M20 4l-6.5 6.5M4 20l6.5-6.5" />
  </Base>
);

export const IconSparkles = (p: IconProps) => (
  <Base {...p}>
    <path d="M11 3.5c.6 3.9 2.1 5.4 6 6-3.9.6-5.4 2.1-6 6-.6-3.9-2.1-5.4-6-6 3.9-.6 5.4-2.1 6-6Z" />
    <path d="M18.5 15v4M16.5 17h4" />
  </Base>
);

export const IconShieldCheck = (p: IconProps) => (
  <Base {...p}>
    <path d="M12 3 4.5 5.8v5.4c0 4.6 3.1 8.2 7.5 9.8 4.4-1.6 7.5-5.2 7.5-9.8V5.8L12 3Z" />
    <path d="m8.8 12 2.2 2.2 4.3-4.4" />
  </Base>
);

export const IconScale = (p: IconProps) => (
  <Base {...p}>
    <path d="M12 3.5v17" />
    <path d="M5 7.5h14" />
    <path d="m5 7.5-2.5 6a2.8 2.8 0 0 0 5 0l-2.5-6Z" />
    <path d="m19 7.5-2.5 6a2.8 2.8 0 0 0 5 0l-2.5-6Z" />
  </Base>
);

export const IconInstagram = (p: IconProps) => (
  <Base {...p}>
    <rect x="3.5" y="3.5" width="17" height="17" rx="4.5" />
    <circle cx="12" cy="12" r="3.8" />
    <path d="M17 7h.01" />
  </Base>
);

/** Category icon by index (01..04), falling back to sparkles. */
export function CategoryIcon({ index, size = 26, className }: { index: number; size?: number; className?: string }) {
  const icons = [IconFacial, IconLayers, IconDiamond, IconLed, IconScan];
  const Icon = icons[index] ?? IconSparkles;
  return <Icon size={size} className={className} />;
}
