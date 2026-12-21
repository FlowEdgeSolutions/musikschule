"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { CmsData } from "@/lib/cms/types";
import { isUpcoming } from "@/lib/dates";
import { prepareForSave } from "./model";
import { Button, cx } from "./ui";
import { CheckInView } from "./views/CheckInView";
import { ContactsView } from "./views/ContactsView";
import { EventsView } from "./views/EventsView";
import { OverviewView } from "./views/OverviewView";
import { PostsView } from "./views/PostsView";
import { TicketsView } from "./views/TicketsView";

export type Section = "uebersicht" | "veranstaltungen" | "reservierungen" | "einlass" | "anfragen" | "beitraege";
export type Route = { section: Section; id?: string };
export type Navigate = (route: Route) => void;
export type UpdateData = (updater: (current: CmsData) => CmsData) => void;
/** Übernimmt, was der Server schon gespeichert hat: gilt nicht als ungespeicherte Änderung. */
export type ApplySaved = UpdateData;

const SECTIONS: { key: Section; label: string; icon: string }[] = [
  { key: "uebersicht", label: "Übersicht", icon: "M3 12l9-9 9 9M5 10v10h5v-6h4v6h5V10" },
  { key: "veranstaltungen", label: "Veranstaltungen", icon: "M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V6a2 2 0 012-2z" },
  { key: "reservierungen", label: "Reservierungen", icon: "M4 4h16v16H4zM4 9h16M9 4v16" },
  { key: "einlass", label: "Einlass", icon: "M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M7 12h10" },
  { key: "anfragen", label: "Anfragen", icon: "M4 6h16v12H4zM4 7l8 6 8-6" },
  { key: "beitraege", label: "Beiträge", icon: "M4 5h16M4 10h16M4 15h10M4 20h7" },
];

// Die Ansicht steht im Adress-Hash (#veranstaltungen/<id>), damit „Zurück“ im Browser funktioniert.
const readRoute = (): Route => {
  const [section, id] = window.location.hash.replace(/^#/, "").split("/");
  return SECTIONS.some((s) => s.key === section) ? { section: section as Section, id: id || undefined } : { section: "uebersicht" };
};

export function AdminApp({ initialData, logoutAction }: { initialData: CmsData; logoutAction: () => Promise<void> }) {
  const [data, setData] = useState(initialData);
  const [saved, setSaved] = useState(initialData);
  const [route, setRoute] = useState<Route>({ section: "uebersicht" });
  const [menuOpen, setMenuOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ tone: "ok" | "error"; text: string } | null>(null);

  useEffect(() => {
    const sync = () => setRoute(readRoute());
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  const navigate: Navigate = useCallback((next) => {
    window.location.hash = next.id ? `${next.section}/${next.id}` : next.section;
    setMenuOpen(false);
    window.scrollTo({ top: 0 });
  }, []);

  // Neue Reservierungen und Kontaktanfragen kommen jederzeit über die Website herein. Beim Öffnen
  // der Liste nur fehlende Anfragen nachladen — laufende Änderungen bleiben unberührt.
  useEffect(() => {
    if (route.section !== "reservierungen" && route.section !== "anfragen" && route.section !== "uebersicht") return;
    let cancelled = false;
    fetch("/api/admin/cms")
      .then((response) => (response.ok ? (response.json() as Promise<CmsData>) : null))
      .then((fresh) => {
        if (!fresh || cancelled) return;
        const addNew = (current: CmsData) => {
          const knownTickets = new Set(current.tickets.map((t) => t.id));
          const newTickets = fresh.tickets.filter((t) => !knownTickets.has(t.id));
          const knownContacts = new Set(current.contacts.map((c) => c.id));
          const newContacts = fresh.contacts.filter((c) => !knownContacts.has(c.id));
          if (!newTickets.length && !newContacts.length) return current;
          return {
            ...current,
            tickets: [...newTickets, ...current.tickets],
            contacts: [...newContacts, ...current.contacts],
          };
        };
        setData(addNew);
        setSaved(addNew);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [route.section]);

  const update: UpdateData = useCallback((updater) => setData((current) => updater(current)), []);

  const applySaved: ApplySaved = useCallback((updater) => {
    setData((current) => updater(current));
    setSaved((current) => updater(current));
  }, []);

  const dirty = useMemo(() => JSON.stringify(data) !== JSON.stringify(saved), [data, saved]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  useEffect(() => {
    if (notice?.tone !== "ok") return;
    const timer = window.setTimeout(() => setNotice(null), 3500);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const save = async () => {
    setSaving(true);
    setNotice(null);
    try {
      const response = await fetch("/api/admin/cms", {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(prepareForSave(data)),
      });
      if (response.status === 401) throw new Error("Ihre Sitzung ist abgelaufen. Bitte melden Sie sich neu an — Ihre Änderungen bleiben in diesem Fenster erhalten.");
      if (!response.ok) throw new Error("Speichern fehlgeschlagen. Bitte versuchen Sie es erneut.");
      const fresh = (await response.json()) as CmsData;
      setData(fresh);
      setSaved(fresh);
      setNotice({ tone: "ok", text: "Gespeichert. Die Website ist jetzt aktuell." });
    } catch (error) {
      setNotice({ tone: "error", text: error instanceof Error ? error.message : "Speichern fehlgeschlagen." });
    } finally {
      setSaving(false);
    }
  };

  const discard = () => {
    if (window.confirm("Alle Änderungen seit dem letzten Speichern rückgängig machen?")) setData(saved);
  };

  const counts = {
    upcoming: data.events.filter((e) => e.status === "published" && isUpcoming(e.date)).length,
    newTickets: data.tickets.filter((t) => t.status === "new").length,
    newContacts: data.contacts.filter((c) => c.status === "new").length,
  };

  const viewProps = { data, update, navigate, route };

  return (
    <div className="min-h-screen bg-[#f6f5f3] font-['DM_Sans',Arial,sans-serif] text-stone-800">
      {/* Kopfzeile nur auf kleinen Bildschirmen */}
      <div className="sticky top-0 z-30 flex items-center justify-between bg-[#161616] px-4 py-3 lg:hidden">
        <Image src="/Images/Logo/ASAI_Logo_light.webp" alt="Alfred Schnittke Akademie" width={384} height={140} className="h-9 w-auto" />
        <button type="button" onClick={() => setMenuOpen((v) => !v)} className="rounded-md px-4 py-2.5 text-base text-white ring-1 ring-white/20">
          {menuOpen ? "Schließen" : "Menü"}
        </button>
      </div>

      <aside
        className={cx(
          "fixed inset-y-0 left-0 z-40 flex w-72 max-w-[85vw] flex-col overflow-y-auto bg-[#161616] text-stone-300 transition-transform lg:translate-x-0",
          menuOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="px-6 pb-6 pt-7">
          <Image src="/Images/Logo/ASAI_Logo_light.webp" alt="Alfred Schnittke Akademie" width={384} height={140} className="h-11 w-auto" />
          <p className="mt-4 text-[11px] uppercase tracking-[0.2em] text-stone-500">Verwaltung</p>
        </div>

        <nav className="flex-1 space-y-1 px-3" aria-label="Bereiche">
          {SECTIONS.map((section) => {
            const active = route.section === section.key;
            const count = section.key === "reservierungen" ? counts.newTickets : section.key === "anfragen" ? counts.newContacts : 0;
            return (
              <button
                key={section.key}
                type="button"
                onClick={() => navigate({ section: section.key })}
                className={cx(
                  "flex w-full items-center gap-3 rounded-lg px-4 py-3.5 text-left text-[17px] transition",
                  active ? "bg-white/10 text-white" : "hover:bg-white/5 hover:text-white",
                )}
              >
                <svg viewBox="0 0 24 24" className={cx("h-5 w-5 shrink-0", active ? "text-[#ff4d4d]" : "text-stone-500")} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d={section.icon} />
                </svg>
                <span className="flex-1">{section.label}</span>
                {count > 0 ? <span className="rounded-full bg-[#d00000] px-2 py-0.5 text-xs font-semibold text-white">{count}</span> : null}
              </button>
            );
          })}
        </nav>

        <div className="space-y-1 border-t border-white/10 px-3 py-4">
          <a href="/" target="_blank" rel="noopener" className="flex items-center gap-3 rounded-lg px-4 py-3 text-base hover:bg-white/5 hover:text-white">
            Website ansehen <span aria-hidden className="text-stone-500">↗</span>
          </a>
          <form action={logoutAction}>
            <button type="submit" className="w-full rounded-lg px-4 py-3 text-left text-base hover:bg-white/5 hover:text-white">
              Abmelden
            </button>
          </form>
        </div>
      </aside>

      {menuOpen ? <button type="button" aria-label="Menü schließen" onClick={() => setMenuOpen(false)} className="fixed inset-0 z-30 bg-black/40 lg:hidden" /> : null}

      <main className="px-5 pb-32 pt-8 text-[17px] sm:px-8 lg:ml-72 lg:px-12 lg:pt-12">
        <div className="mx-auto max-w-5xl">
          {route.section === "uebersicht" ? <OverviewView {...viewProps} counts={counts} /> : null}
          {route.section === "veranstaltungen" ? <EventsView {...viewProps} /> : null}
          {route.section === "reservierungen" ? <TicketsView {...viewProps} applySaved={applySaved} /> : null}
          {route.section === "einlass" ? <CheckInView data={data} /> : null}
          {route.section === "anfragen" ? <ContactsView {...viewProps} /> : null}
          {route.section === "beitraege" ? <PostsView {...viewProps} /> : null}
        </div>
      </main>

      {/* Speicherleiste: erscheint, sobald etwas geändert wurde */}
      {dirty || notice ? (
        <div className="fixed inset-x-0 bottom-0 z-20 lg:left-72">
          <div className="mx-3 mb-3 flex max-w-5xl flex-wrap items-center justify-between gap-3 rounded-xl bg-[#161616] px-4 py-3 text-base text-white shadow-2xl sm:mx-8 sm:mb-5 sm:px-6 sm:py-4 lg:mx-auto">
            <span className={cx(notice?.tone === "error" && "text-red-300", notice?.tone === "ok" && !dirty && "text-emerald-300")}>
              {notice && (notice.tone === "error" || !dirty) ? notice.text : "Sie haben etwas geändert. Bitte speichern Sie, damit es auf der Website erscheint."}
            </span>
            {dirty ? (
              <span className="flex w-full flex-wrap gap-2 sm:w-auto">
                <Button variant="ghost" className="!text-stone-200 hover:!bg-white/10 hover:!text-white" onClick={discard} disabled={saving}>
                  Rückgängig machen
                </Button>
                <Button variant="primary" className="flex-1" onClick={save} disabled={saving}>
                  {saving ? "Wird gespeichert …" : "Speichern"}
                </Button>
              </span>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
