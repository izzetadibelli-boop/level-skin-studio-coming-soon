import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { getContent } from "@/lib/content";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Level Skin Studio — Bruxelles",
  description: "Level Skin Studio, Bruxelles. Take your skin to the next level.",
};

const ENTER: Record<string, string> = { fr: "Entrer", nl: "Binnenkomen", en: "Enter" };
const WHISPER: Record<string, string> = {
  fr: "Espace privé · Sur rendez-vous",
  nl: "Privéruimte · Op afspraak",
  en: "Private space · By appointment",
};

export default async function WelcomePage() {
  const content = await getContent();
  const jar = await cookies();
  const pref = jar.get("lss_locale")?.value;
  const locale = pref === "nl" || pref === "en" ? pref : "fr";
  const bg = content.background?.image || "/media/studio-bg.jpg";
  return (
    <div className="welcome">
      <div
        className="welcome-bg"
        aria-hidden="true"
        style={
          {
            "--welcome-bg-opacity": String(content.background?.opacity ?? 0.42),
            "--welcome-bg-blur": `${content.background?.blur ?? 3}px`,
          } as React.CSSProperties
        }
      >
        <img src={bg} alt="" loading="eager" decoding="sync" fetchPriority="high" />
      </div>
      <div className="welcome-inner">
        <img src="/brand/logo.svg?v=brown2" alt="Level Skin Studio" className="welcome-logo welcome-in" />
        <span className="welcome-rule welcome-in welcome-in-2" aria-hidden="true" />
        <p className="welcome-place welcome-in welcome-in-2">Bruxelles · Place de la Monnaie</p>
        <h1 className="welcome-title welcome-in welcome-in-3">Take your skin to the next level.</h1>
        <p className="welcome-whisper welcome-in welcome-in-3">{WHISPER[locale]}</p>
        <div className="welcome-actions welcome-in welcome-in-4">
          <Link href={"/" + locale} className="btn welcome-enter group">
            {ENTER[locale]}
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.25} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="btn-arrow">
              <path d="M4.5 12h15" />
              <path d="m13.5 6 6 6-6 6" />
            </svg>
          </Link>
          <nav className="welcome-langs" aria-label="Langue / Taal / Language">
            {(["fr", "nl", "en"] as const).map((l, i) => (
              <span key={l} className="welcome-lang-item">
                {i > 0 ? <span className="welcome-dot" aria-hidden="true">·</span> : null}
                <Link href={"/" + l} hrefLang={l} className="welcome-lang">
                  {l.toUpperCase()}
                </Link>
              </span>
            ))}
          </nav>
        </div>
      </div>
      <p className="welcome-foot welcome-in welcome-in-4">Rue de l&apos;Écuyer 5 · 1000 Bruxelles</p>
    </div>
  );
}
