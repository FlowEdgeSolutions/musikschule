"use client";

import { useState, type ChangeEvent } from "react";
import type { CmsData, CmsPost } from "@/lib/cms/types";
import { formatGermanDate, parseCmsDate } from "@/lib/dates";
import type { Navigate, Route, UpdateData } from "../AdminApp";
import { newPost } from "../model";
import { Badge, Button, Card, EmptyState, Field, PageHeader, Toggle } from "../ui";

type Props = { data: CmsData; update: UpdateData; navigate: Navigate; route: Route };

export function PostsView({ data, update, navigate, route }: Props) {
  const post = route.id ? data.posts.find((p) => p.id === route.id) : undefined;

  if (route.id && !post) {
    return <EmptyState title="Dieser Beitrag existiert nicht mehr." action={<Button onClick={() => navigate({ section: "beitraege" })}>Zur Übersicht</Button>} />;
  }

  return post ? <PostEditor post={post} update={update} navigate={navigate} /> : <PostList data={data} update={update} navigate={navigate} />;
}

function PostList({ data, update, navigate }: Omit<Props, "route">) {
  const add = () => {
    const created = newPost();
    update((c) => ({ ...c, posts: [created, ...c.posts] }));
    navigate({ section: "beitraege", id: created.id });
  };

  const posts = [...data.posts].sort((a, b) => (parseCmsDate(b.publishedAt) ?? "").localeCompare(parseCmsDate(a.publishedAt) ?? ""));

  return (
    <>
      <PageHeader
        title="Beiträge"
        description="Kurze Meldungen für „Aktuelles“ auf der Startseite. Die neueste steht vorn."
        actions={<Button variant="primary" onClick={add}>Neuer Beitrag</Button>}
      />

      {posts.length === 0 ? (
        <EmptyState title="Noch keine Beiträge." action={<Button variant="primary" onClick={add}>Neuer Beitrag</Button>} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => navigate({ section: "beitraege", id: p.id })}
              className="overflow-hidden rounded-xl border border-stone-200 bg-white text-left shadow-sm transition hover:shadow"
            >
              <div className="aspect-[16/10] bg-stone-100">
                {p.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element -- Vorschau eines hochgeladenen Bildes
                  <img src={p.imageUrl} alt="" className="h-full w-full object-cover" />
                ) : (
                  <span className="flex h-full items-center justify-center text-sm text-stone-400">Kein Bild</span>
                )}
              </div>
              <div className="p-4">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="text-sm text-stone-600">{formatGermanDate(p.publishedAt)}</span>
                  {p.status === "draft" ? <Badge tone="gray">Nicht sichtbar</Badge> : <Badge tone="green">Sichtbar</Badge>}
                </div>
                <p className="font-medium text-stone-900">{p.title || "Ohne Titel"}</p>
              </div>
            </button>
          ))}
        </div>
      )}
    </>
  );
}

function PostEditor({ post, update, navigate }: { post: CmsPost; update: UpdateData; navigate: Navigate }) {
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");

  const set = (patch: Partial<CmsPost>) =>
    update((c) => ({ ...c, posts: c.posts.map((p) => (p.id === post.id ? { ...p, ...patch } : p)) }));

  const back = () => navigate({ section: "beitraege" });

  const remove = () => {
    if (!window.confirm(`„${post.title || "Ohne Titel"}“ wirklich löschen? Das wird beim Speichern endgültig.`)) return;
    update((c) => ({ ...c, posts: c.posts.filter((p) => p.id !== post.id) }));
    back();
  };

  const upload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setUploading(true);
    setUploadError("");
    try {
      const body = new FormData();
      body.append("file", file);
      const response = await fetch("/api/admin/upload", { method: "POST", body });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error ?? "Upload fehlgeschlagen.");
      set({ imageUrl: payload.url });
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : "Upload fehlgeschlagen.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <>
      <PageHeader title={post.title || "Neuer Beitrag"} back={{ label: "Alle Beiträge", onClick: back }} />

      <div className="grid gap-6 lg:grid-cols-[1fr_21rem]">
        <Card title="Inhalt">
          <div className="space-y-5">
            <Field label="Überschrift" value={post.title} onChange={(title) => set({ title })} />
            <div className="max-w-xs">
              <Field
                label="Datum"
                type="date"
                value={parseCmsDate(post.publishedAt) ?? ""}
                onChange={(publishedAt) => set({ publishedAt })}
              />
            </div>
            <Field label="Kurztext" rows={3} value={post.excerpt} onChange={(excerpt) => set({ excerpt })} hint="Erscheint auf der Startseite unter der Überschrift." />
            <Field
              label="Ausführlicher Text"
              rows={12}
              value={post.body}
              onChange={(body) => set({ body })}
              hint="Leerzeile = neuer Absatz · „## “ am Zeilenanfang = Zwischenüberschrift · „- “ = Aufzählung · **fett** · [Linktext](https://…)"
            />
          </div>
        </Card>

        <div className="space-y-6">
          <Card title="Sichtbarkeit">
            <Toggle
              label="Auf der Website zeigen"
              description={post.status === "published" ? "Ja — Besucher sehen diesen Beitrag." : "Nein — der Beitrag ist versteckt."}
              checked={post.status === "published"}
              onChange={(on) => set({ status: on ? "published" : "draft" })}
            />
          </Card>

          <Card title="Bild">
            <div className="space-y-3">
              <div className="aspect-[16/10] overflow-hidden rounded-lg bg-stone-100">
                {post.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element -- Vorschau eines hochgeladenen Bildes
                  <img src={post.imageUrl} alt="" className="h-full w-full object-cover" />
                ) : (
                  <span className="flex h-full items-center justify-center text-sm text-stone-400">Kein Bild</span>
                )}
              </div>
              <label className="block">
                <span className="inline-flex w-full cursor-pointer items-center justify-center rounded-lg border border-stone-400 bg-white px-5 py-3 text-base font-medium hover:bg-stone-50">
                  {uploading ? "Wird hochgeladen …" : post.imageUrl ? "Anderes Bild wählen" : "Bild hochladen"}
                </span>
                <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={upload} disabled={uploading} />
              </label>
              <p className="text-sm text-stone-600">Ein Foto von Ihrem Computer auswählen (höchstens 8 MB).</p>
              {uploadError ? <p className="text-base text-red-700">{uploadError}</p> : null}
              {post.imageUrl ? (
                <Button variant="ghost" className="w-full" onClick={() => set({ imageUrl: "", imageAlt: "" })}>
                  Bild entfernen
                </Button>
              ) : null}
            </div>
          </Card>

          <Card>
            <Button variant="danger" className="w-full" onClick={remove}>
              Beitrag löschen
            </Button>
          </Card>
        </div>
      </div>
    </>
  );
}
