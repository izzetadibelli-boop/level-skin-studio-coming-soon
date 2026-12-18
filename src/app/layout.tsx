import type { Metadata } from "next";
import { Inter, Outfit } from "next/font/google";
import "./globals.css";

// Modern geometric display font for headings (replaces Cormorant Garamond).
const display = Outfit({
  subsets: ["latin", "latin-ext"],
  weight: ["200", "300", "400", "500"],
  variable: "--font-display",
  display: "swap",
});

// Crisp body / UI font.
const sans = Inter({
  subsets: ["latin", "latin-ext"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: { default: "Level Skin Studio", template: "%s — Level Skin Studio" },
  description: "Studio de soins de la peau à Bruxelles. Level Skin Studio.",
  openGraph: {
    title: "Level Skin Studio",
    description: "Studio de soins de la peau à Bruxelles.",
    locale: "fr_BE",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${display.variable} ${sans.variable}`}>
      <body className="min-h-screen bg-paper font-sans text-ink antialiased">
        {/* Soft, pale, blurred studio photo as full-site atmosphere (fixed, behind all content). */}
        <div className="site-bg" aria-hidden="true">
          <img src="/media/studio-bg.jpg" alt="" decoding="async" />
        </div>
        <div className="site-shell">{children}</div>
      </body>
    </html>
  );
}
