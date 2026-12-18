"use client";

import { useState, type FormEvent } from "react";
import { usePhrase } from "@/components/public/CopyProvider";
import { type Locale } from "@/lib/i18n";

export function ProfileForm({
  locale,
  user,
}: {
  locale: Locale;
  user: { name: string; email: string; phone: string; locale: string };
}) {
  const { copy, t } = usePhrase(locale);
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [phone, setPhone] = useState(user.phone);
  const [language, setLanguage] = useState(user.locale);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function submit(event: FormEvent) {
    event.preventDefault();
    setMessage("");
    setError("");
    const res = await fetch("/api/account", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, phone, locale: language, currentPassword, newPassword }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setError(data.error === "SHORT" ? t(copy.auth.short) : data.error === "EXISTS" ? t(copy.auth.exists) : t(copy.auth.bad));
      return;
    }
    setCurrentPassword("");
    setNewPassword("");
    setMessage(t(copy.account.saved));
  }

  return (
    <form onSubmit={submit} className="max-w-lg space-y-4">
      <label className="block">
        <span className="label">{t(copy.booking.name)}</span>
        <input className="field" required value={name} onChange={(e) => setName(e.target.value)} />
      </label>
      <label className="block">
        <span className="label">{t(copy.booking.email)}</span>
        <input className="field" required type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
      </label>
      <label className="block">
        <span className="label">{t(copy.booking.phone)}</span>
        <input className="field" value={phone} onChange={(e) => setPhone(e.target.value)} />
      </label>
      <label className="block">
        <span className="label">{t(copy.account.language)}</span>
        <select className="field" value={language} onChange={(e) => setLanguage(e.target.value)}>
          <option value="fr">Français</option>
          <option value="nl">Nederlands</option>
          <option value="en">English</option>
        </select>
      </label>
      <label className="block">
        <span className="label">{t(copy.account.currentPassword)}</span>
        <input className="field" type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} autoComplete="current-password" />
      </label>
      <label className="block">
        <span className="label">{t(copy.account.password)}</span>
        <input className="field" type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} autoComplete="new-password" />
      </label>
      {error ? <p className="text-sm">{error}</p> : null}
      {message ? <p className="text-sm">{message}</p> : null}
      <button className="btn" type="submit">
        {t(copy.account.save)}
      </button>
    </form>
  );
}
