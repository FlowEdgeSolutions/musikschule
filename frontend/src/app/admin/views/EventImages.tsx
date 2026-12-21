"use client";

import { useState, type ChangeEvent } from "react";
import { Badge, Button, Card } from "../ui";

const MAX_IMAGES = 12;

const uploadImage = async (file: File): Promise<string> => {
  const body = new FormData();
  body.append("file", file);
  const response = await fetch("/api/admin/upload", { method: "POST", body });
  const payload = (await response.json().catch(() => ({}))) as { url?: string; error?: string };
  if (!response.ok || !payload.url) throw new Error(payload.error ?? "Upload fehlgeschlagen.");
  return payload.url;
};

/** Bilder einer Veranstaltung: hochladen, entfernen, Titelbild festlegen (immer das erste). */
export function EventImages({ images, onChange }: { images: string[]; onChange: (images: string[]) => void }) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const upload = async (event: ChangeEvent<HTMLInputElement>) => {
    const files = [...(event.target.files ?? [])].slice(0, MAX_IMAGES - images.length);
    event.target.value = "";
    if (files.length === 0) return;
    setUploading(true);
    setError("");
    const added: string[] = [];
    try {
      for (const file of files) added.push(await uploadImage(file));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Upload fehlgeschlagen.");
    }
    // Auch wenn eines scheitert: die schon hochgeladenen behalten.
    if (added.length) onChange([...images, ...added]);
    setUploading(false);
  };

  return (
    <Card title="Bilder" description="Plakat und Fotos. Das Titelbild erscheint auf der Startseite und groß auf der Seite der Veranstaltung.">
      {images.length ? (
        <ul className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {images.map((src, index) => (
            <li key={src} className="overflow-hidden rounded-lg border border-stone-200">
              <div className="aspect-[4/3] bg-stone-100">
                {/* eslint-disable-next-line @next/next/no-img-element -- Vorschau eines hochgeladenen Bildes */}
                <img src={src} alt={`Bild ${index + 1}`} className="h-full w-full object-contain" />
              </div>
              <div className="flex flex-wrap items-center gap-1 p-2">
                {index === 0 ? (
                  <Badge tone="green">Titelbild</Badge>
                ) : (
                  <Button variant="ghost" className="!px-2 !py-2 !text-sm" onClick={() => onChange([src, ...images.filter((other) => other !== src)])}>
                    Als Titelbild
                  </Button>
                )}
                <Button variant="ghost" className="!px-2 !py-2 !text-sm" onClick={() => onChange(images.filter((other) => other !== src))}>
                  Entfernen
                </Button>
              </div>
            </li>
          ))}
        </ul>
      ) : null}
      {images.length < MAX_IMAGES ? (
        <label className="block">
          <span className="inline-flex w-full cursor-pointer items-center justify-center rounded-lg border border-stone-400 bg-white px-5 py-3 text-base font-medium hover:bg-stone-50">
            {uploading ? "Wird hochgeladen …" : "Bilder hochladen"}
          </span>
          <input type="file" multiple accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={upload} disabled={uploading} />
        </label>
      ) : null}
      <p className="mt-3 text-sm text-stone-600">JPG, PNG oder WebP, höchstens 8 MB je Bild.</p>
      {error ? <p className="mt-2 text-base text-red-700">{error}</p> : null}
    </Card>
  );
}
