"use client";

export async function postAdmin(body: unknown) {
  const res = await fetch("/api/admin", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = (await res.json()) as { error?: string; id?: string };
  if (!res.ok) {
    const message = (data as { message?: string }).message;
    throw new Error(data.error === "SLOT_BLOCKED" && message ? message : data.error || "GENERIC");
  }
  return data;
}

export async function uploadImage(file: File) {
  const form = new FormData();
  form.set("file", file);
  const res = await fetch("/api/admin/upload", { method: "POST", body: form });
  const data = (await res.json()) as { url?: string };
  if (!res.ok || !data.url) throw new Error("INVALID");
  return data.url;
}

export function minutesToTime(min: number) {
  return `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;
}

export function timeToMinutes(value: string) {
  const [h, m] = value.split(":").map(Number);
  return (h || 0) * 60 + (m || 0);
}
