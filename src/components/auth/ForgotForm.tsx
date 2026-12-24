"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Logo } from "@/components/Logo";
import { usePhrase } from "@/components/public/CopyProvider";
import { type Locale } from "@/lib/i18n";

export function ForgotForm({ locale }: { locale: Locale }) {
  const { copy, t } = usePhrase(locale);
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    await fetch("/api/auth/forgot", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, locale }),
    });
    setPending(false);
    setSent(true);
  }

  return (
    <div className="mx-auto max-w-md px-4 pb-24 pt-8 text-center sm:px-6 md:pt-16">
      <Logo className="mx-auto h-44 w-44" />
      <h1 className="mt-3 font-serif text-5xl">{t(copy.auth.forgot)}</h1>
      <p className="mt-4 text-sm leading-relaxed text-mute">{t(copy.auth.forgotLede)}</p>
      {sent ? (
        <p className="mt-8 text-sm">{t(copy.auth.forgotSent)}</p>
      ) : (
        <form onSubmit={submit} className="mt-8 space-y-4 text-left">
          <label className="block">
            <span className="label">{t(copy.booking.email)}</span>
            <input className="field" required type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
          </label>
          <button className="btn w-full" disabled={pending}>
            {t(copy.auth.submitLogin)}
          </button>
        </form>
      )}
      <p className="mt-6 text-sm">
        <Link className="underline" href={`/${locale}/account/login`}>
          {t(copy.auth.loginTitle)}
        </Link>
      </p>
    </div>
  );
}
