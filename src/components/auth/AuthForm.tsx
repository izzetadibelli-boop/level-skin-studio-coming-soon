"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { usePhrase } from "@/components/public/CopyProvider";
import { type Locale } from "@/lib/i18n";

export function AuthForm({
  locale,
  mode,
  next,
}: {
  locale: Locale;
  mode: "login" | "signup";
  next?: string;
}) {
  const router = useRouter();
  const { copy, t } = usePhrase(locale);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const safeNext = next && next.startsWith("/") && !next.startsWith("//") ? next : `/${locale}/account`;

  async function submit(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    setError("");
    const res = await fetch(mode === "login" ? "/api/auth/login" : "/api/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, phone, password, locale }),
    });
    const data = (await res.json()) as { error?: string; role?: string };
    setPending(false);
    if (!res.ok) {
      const code = data.error;
      setError(
        code === "EXISTS"
          ? t(copy.auth.exists)
          :         code === "SHORT" || code === "WEAK"
            ? t(copy.auth.short)
            : code === "RATE"
              ? t(copy.auth.rate)
              : t(copy.auth.bad),
      );
      return;
    }
    if (data.role === "ADMIN") {
      window.location.href = "/admin";
      return;
    }
    if (safeNext.startsWith("/admin")) {
      setError("Cette entrée est réservée à l'équipe.");
      await fetch("/api/auth/logout", { method: "POST" });
      return;
    }
    router.push(safeNext);
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="mx-auto w-full max-w-md space-y-4">
      {mode === "signup" ? (
        <>
          <label className="block">
            <span className="label">{t(copy.booking.name)}</span>
            <input className="field" required minLength={2} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
          </label>
          <label className="block">
            <span className="label">{t(copy.booking.phone)}</span>
            <input className="field" value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" />
          </label>
        </>
      ) : null}
      <label className="block">
        <span className="label">{mode === "login" ? t(copy.auth.identifier) : t(copy.booking.email)}</span>
        <input
          className="field"
          required
          type={mode === "login" ? "text" : "email"}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete={mode === "login" ? "username" : "email"}
        />
      </label>
      <label className="block">
        <span className="label">{t(copy.auth.password)}</span>
        <input className="field" required type="password" minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={mode === "login" ? "current-password" : "new-password"} />
      </label>
      {mode === "login" ? (
        <p className="text-right text-sm">
          <Link className="underline" href={`/${locale}/account/forgot`}>
            {t(copy.auth.forgot)}
          </Link>
        </p>
      ) : null}
      {error ? <p className="text-sm">{error}</p> : null}
      <button className="btn w-full" disabled={pending} type="submit">
        {mode === "login" ? t(copy.auth.submitLogin) : t(copy.auth.submitSignup)}
      </button>
      <p className="text-sm text-mute">{t(copy.auth.demo)}</p>
      {mode === "login" ? (
        <p className="text-sm">
          {t(copy.auth.noAccount)}{" "}
          <Link className="underline" href={`/${locale}/account/signup`}>
            {t(copy.auth.signupTitle)}
          </Link>
        </p>
      ) : (
        <p className="text-sm">
          {t(copy.auth.hasAccount)}{" "}
          <Link className="underline" href={`/${locale}/account/login`}>
            {t(copy.auth.loginTitle)}
          </Link>
        </p>
      )}
    </form>
  );
}
