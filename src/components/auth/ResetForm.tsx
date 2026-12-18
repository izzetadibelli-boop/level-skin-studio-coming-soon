"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Logo } from "@/components/Logo";
import { usePhrase } from "@/components/public/CopyProvider";
import { type Locale } from "@/lib/i18n";

export function ResetForm({ locale, token }: { locale: Locale; token: string }) {
  const { copy, t } = usePhrase(locale);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    if (password !== confirm) {
      setError(t(copy.auth.mismatch));
      return;
    }
    setPending(true);
    const res = await fetch("/api/auth/reset", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, password }),
    });
    const data = (await res.json()) as { error?: string; role?: string };
    setPending(false);
    if (!res.ok) {
      setError(data.error === "EXPIRED" ? t(copy.auth.expired) : t(copy.auth.short));
      return;
    }
    window.location.href = data.role === "ADMIN" ? "/admin" : `/${locale}/account`;
  }

  return (
    <div className="mx-auto max-w-md px-4 pb-24 pt-8 text-center sm:px-6 md:pt-16">
      <Logo className="mx-auto h-32 w-32" />
      <h1 className="mt-3 font-serif text-5xl">{t(copy.auth.resetTitle)}</h1>
      <p className="mt-4 text-sm text-mute">{t(copy.auth.short)}</p>
      <form onSubmit={submit} className="mt-8 space-y-4 text-left">
        <label className="block">
          <span className="label">{t(copy.auth.password)}</span>
          <input className="field" required type="password" minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" />
        </label>
        <label className="block">
          <span className="label">{t(copy.auth.confirmPassword)}</span>
          <input className="field" required type="password" minLength={8} value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" />
        </label>
        {error ? <p className="text-sm">{error}</p> : null}
        <button className="btn w-full" disabled={pending}>
          {t(copy.account.save)}
        </button>
      </form>
      <p className="mt-6 text-sm">
        <Link className="underline" href={`/${locale}/account/forgot`}>
          {t(copy.auth.forgot)}
        </Link>
      </p>
    </div>
  );
}
