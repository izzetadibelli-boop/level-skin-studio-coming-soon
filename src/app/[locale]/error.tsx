"use client";

export default function LocaleError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="mx-auto max-w-lg px-6 py-24 text-center">
      <h1 className="font-serif text-5xl">Une erreur est survenue</h1>
      <button type="button" className="btn mt-8" onClick={reset}>
        Réessayer
      </button>
    </div>
  );
}
