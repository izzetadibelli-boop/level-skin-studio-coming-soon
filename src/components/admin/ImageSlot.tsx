"use client";

import { useState } from "react";
import { uploadImage } from "@/components/admin/client";

export function ImageSlot({
  label,
  value,
  gallery,
  onChange,
}: {
  label: string;
  value: string;
  gallery: { url: string; alt: string }[];
  onChange: (url: string) => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="space-y-2">
      <span className="label">{label}</span>
      {value ? <img src={value} alt="" className="max-h-48 w-full bg-cream object-contain" /> : <p className="text-sm text-mute">Aucune image</p>}
      <div className="flex flex-wrap gap-2">
        <label className="btn cursor-pointer px-4 py-2">
          Téléverser
          <input
            className="hidden"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={async (event) => {
              const file = event.target.files?.[0];
              if (file) onChange(await uploadImage(file));
            }}
          />
        </label>
        <button type="button" className="btn-ghost btn px-4 py-2" onClick={() => setOpen((current) => !current)}>
          Choisir dans la galerie
        </button>
      </div>
      {open ? (
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
          {gallery.map((image) => (
            <button key={image.url} type="button" className={`border p-1 ${value === image.url ? "border-ink" : "border-line"}`} onClick={() => onChange(image.url)}>
              <img src={image.url} alt={image.alt} className="h-20 w-full object-contain" />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
