"use client";

import { useState, type FormEvent } from "react";
import { Logo } from "@/components/Logo";

export function AdminLogin({ showDemoHint = false }: { showDemoHint?: boolean }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    setError("");
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = (await res.json()) as { role?: string };
    if (!res.ok || data.role !== "ADMIN") {
      setError("Accès réservé à l'équipe du studio.");
      await fetch("/api/auth/logout", { method: "POST" });
      setPending(false);
      return;
    }
    window.location.href = "/admin";
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-paper px-6">
      <form onSubmit={submit} className="w-full max-w-sm text-center">
        <Logo className="mx-auto h-36 w-36" />
        <h1 className="font-serif text-4xl">Administration</h1>
        <div className="mt-8 space-y-4 text-left">
          <label className="block">
            <span className="label">E-mail ou identifiant</span>
            <input className="field" type="text" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </label>
          <label className="block">
            <span className="label">Mot de passe</span>
            <input className="field" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </label>
          {error ? <p className="text-sm">{error}</p> : null}
          <button className="btn w-full" disabled={pending}>
            Entrer
          </button>
          {showDemoHint ? <p className="text-sm text-mute">Démonstration : admin@levelskinstudio.be · StudioAdmin!2026</p> : null}
        </div>
      </form>
    </main>
  );
}
