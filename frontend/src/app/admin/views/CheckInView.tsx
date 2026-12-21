"use client";

import jsQR from "jsqr";
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import type { CmsData } from "@/lib/cms/types";
import { todayInHamburg } from "@/lib/dates";
import { formatCode, type CheckInResult, type Guest } from "@/lib/tickets/types";
import { eventIso, isPastEvent, shortDate, sortEventsChronologically } from "../model";
import { FilterSelect } from "../table";
import { Button, Card, EmptyState, PageHeader, SearchInput, cx } from "../ui";

const time = (iso: string) => new Date(iso).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" });

type Outcome = CheckInResult | { result: "error"; message: string };

const describe = (outcome: Outcome): { tone: "ok" | "warn" | "bad"; title: string; text: string } => {
  if (outcome.result === "error") return { tone: "bad", title: "Nicht gebucht", text: outcome.message };
  const guest = outcome.name ? `${outcome.name}, Karte ${outcome.number} von ${outcome.total}` : "";
  switch (outcome.result) {
    case "ok":
      return { tone: "ok", title: "Einlass", text: guest };
    case "already":
      return { tone: "warn", title: "Schon eingelöst", text: `${guest}${outcome.checkedInAt ? `, um ${time(outcome.checkedInAt)} Uhr` : ""}` };
    case "cancelled":
      return { tone: "bad", title: "Karte abgesagt", text: guest };
    case "wrong-event":
      return { tone: "bad", title: "Andere Veranstaltung", text: `${guest}. Die Karte gilt für „${outcome.eventTitle}“.` };
    default:
      return { tone: "bad", title: "Karte unbekannt", text: "Das ist keine Karte der Akademie." };
  }
};

/** Einlass am Abend: QR-Codes mit der Handykamera scannen, Nummer eintippen oder in der Liste antippen. */
export function CheckInView({ data }: { data: CmsData }) {
  const events = useMemo(
    () => sortEventsChronologically(data.events.filter((e) => e.ticketModes.includes("online") && eventIso(e) && !isPastEvent(e))),
    [data.events],
  );
  const [chosen, setChosen] = useState("");
  const event = events.find((e) => e.id === chosen) ?? events[0];

  if (!event) {
    return (
      <>
        <PageHeader title="Einlass" />
        <EmptyState title="Keine kommende Veranstaltung mit Online-Reservierung." text="Kreuzen Sie bei einer Veranstaltung unter „Karten“ „Online reservieren“ an." />
      </>
    );
  }

  const isToday = eventIso(event) === todayInHamburg();

  return (
    <>
      <PageHeader title="Einlass" description="Karten scannen und Gäste einbuchen. Jede Karte gilt nur einmal." />
      <div className="mb-4">
        <FilterSelect
          label="Veranstaltung"
          value={event.id}
          onChange={setChosen}
          options={events.map((e) => ({ value: e.id, label: `${shortDate(e)} · ${e.title}` }))}
        />
        {isToday ? null : <p className="mt-2 text-base text-amber-800">Diese Veranstaltung ist nicht heute.</p>}
      </div>
      <Door key={event.id} eventId={event.id} />
    </>
  );
}

function Door({ eventId }: { eventId: string }) {
  const [guests, setGuests] = useState<Guest[] | null>(null);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [scanning, setScanning] = useState(false);
  const [code, setCode] = useState("");
  const [query, setQuery] = useState("");

  const load = useCallback(async () => {
    const response = await fetch(`/api/admin/checkin?eventId=${encodeURIComponent(eventId)}`).catch(() => null);
    if (!response?.ok) return;
    setGuests(((await response.json()) as { guests: Guest[] }).guests);
  }, [eventId]);

  // Regelmäßig neu laden: Am Eingang können mehrere Geräte gleichzeitig scannen.
  useEffect(() => {
    const first = window.setTimeout(load, 0);
    const timer = window.setInterval(load, 15_000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(timer);
    };
  }, [load]);

  const post = useCallback(
    async (body: object) => {
      const response = await fetch("/api/admin/checkin", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
      }).catch(() => null);
      void load();
      if (response?.ok) return response.json();
      const message = !response
        ? "Keine Verbindung zum Server."
        : response.status === 401
          ? "Ihre Sitzung ist abgelaufen. Bitte melden Sie sich neu an."
          : "Der Server meldet einen Fehler. Bitte noch einmal versuchen.";
      setOutcome({ result: "error", message });
      return null;
    },
    [load],
  );

  const submit = useCallback(
    async (scan: string) => {
      const result = (await post({ scan, eventId })) as CheckInResult | null;
      if (!result) return;
      setOutcome(result);
      // Kurz vibrieren, damit man beim Scannen nicht auf den Text schauen muss (nur Android).
      navigator.vibrate?.(result.result === "ok" ? 80 : [120, 80, 120]);
    },
    [post, eventId],
  );

  const undo = async (guest: Guest) => {
    if (!window.confirm(`Einlass von ${guest.name} (Karte ${guest.number}) zurücknehmen?`)) return;
    if (await post({ undo: guest.code })) setOutcome(null);
  };

  const submitCode = (event: FormEvent) => {
    event.preventDefault();
    if (!code.trim()) return;
    void submit(code);
    setCode("");
  };

  const message = outcome ? describe(outcome) : null;
  const inside = guests?.filter((g) => g.checkedInAt).length ?? 0;
  const q = query.trim().toLowerCase();
  const list = guests?.filter((g) => !q || `${g.name} ${g.listName} ${g.code} ${formatCode(g.code)}`.toLowerCase().includes(q)) ?? [];

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:items-start">
      <div className="space-y-4">
        <div role="status" aria-live="assertive">
          {message ? (
            <div
              className={cx(
                "rounded-xl px-5 py-4 text-white",
                message.tone === "ok" && "bg-emerald-700",
                message.tone === "warn" && "bg-amber-700",
                message.tone === "bad" && "bg-red-700",
              )}
            >
              <p className="text-2xl font-semibold">{message.title}</p>
              <p className="mt-1 text-lg">{message.text}</p>
            </div>
          ) : null}
        </div>

        <Card>
          {scanning ? <Scanner onScan={submit} /> : null}
          <Button variant={scanning ? "secondary" : "primary"} className="w-full" onClick={() => setScanning((v) => !v)}>
            {scanning ? "Kamera ausschalten" : "Karten scannen"}
          </Button>
          <form onSubmit={submitCode} className="mt-5 flex items-end gap-2">
            <label className="min-w-0 flex-1">
              <span className="mb-2 block text-base font-medium text-stone-800">Kartennummer</span>
              <input
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="z. B. K7Q4-9XMP"
                autoCapitalize="characters"
                autoComplete="off"
                spellCheck={false}
                className="w-full rounded-lg border border-stone-400 px-4 py-3 text-[17px] uppercase placeholder:normal-case placeholder:text-stone-400 focus:border-[#d00000] focus:outline-none focus:ring-2 focus:ring-[#d00000]/15"
              />
            </label>
            <Button type="submit">Buchen</Button>
          </form>
        </Card>
      </div>

      <Card title="Gästeliste" description={guests ? `${inside} von ${guests.length} Gästen sind da.` : "Wird geladen …"}>
        <SearchInput value={query} onChange={setQuery} placeholder="Name oder Nummer …" />
        {guests && list.length === 0 ? (
          <p className="mt-5 text-base text-stone-600">{q ? "Keine Treffer." : "Für diese Veranstaltung gibt es noch keine Karten."}</p>
        ) : null}
        <ul className="mt-3 divide-y divide-stone-100">
          {list.map((guest) => (
            <li key={guest.code} className="flex items-center justify-between gap-3 py-3">
              <span className="min-w-0 [overflow-wrap:anywhere]">
                <span className="block font-medium text-stone-900">{guest.listName}</span>
                <span className="block text-sm text-stone-600">
                  Karte {guest.number} von {guest.total} · {formatCode(guest.code)}
                </span>
              </span>
              {guest.checkedInAt ? (
                <button
                  type="button"
                  onClick={() => undo(guest)}
                  aria-label={`Einlass von ${guest.name} zurücknehmen`}
                  className="shrink-0 rounded-lg bg-emerald-50 px-3 py-2.5 text-base font-medium text-emerald-800"
                >
                  ✓ {time(guest.checkedInAt)}
                </button>
              ) : (
                <Button className="shrink-0 !px-4 !py-2.5" onClick={() => submit(guest.code)}>
                  Einlass
                </Button>
              )}
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}

/** Kamerabild mit laufender QR-Erkennung. Läuft vollständig im Browser, es wird kein Bild übertragen. */
function Scanner({ onScan }: { onScan: (text: string) => Promise<void> }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let stream: MediaStream | null = null;
    let timer = 0;
    let stopped = false;
    let last = { text: "", at: 0 };
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d", { willReadFrequently: true });

    const tick = async () => {
      const video = videoRef.current;
      if (stopped || !video || !context) return;
      if (video.videoWidth > 0) {
        // Verkleinert reicht für die Erkennung und schont ältere Handys.
        const scale = Math.min(1, 640 / Math.max(video.videoWidth, video.videoHeight));
        canvas.width = Math.round(video.videoWidth * scale);
        canvas.height = Math.round(video.videoHeight * scale);
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        const image = context.getImageData(0, 0, canvas.width, canvas.height);
        const text = jsQR(image.data, image.width, image.height, { inversionAttempts: "dontInvert" })?.data;
        if (text) {
          // Solange dieselbe Karte vor der Kamera bleibt, nicht noch einmal buchen.
          const repeated = text === last.text && Date.now() - last.at < 4000;
          last = { text, at: Date.now() };
          if (!repeated) await onScan(text);
        }
      }
      if (!stopped) timer = window.setTimeout(tick, 150);
    };

    const start = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false });
        if (stopped) return stream.getTracks().forEach((track) => track.stop());
        const video = videoRef.current;
        if (!video) return;
        video.srcObject = stream;
        await video.play();
        void tick();
      } catch {
        if (!stopped) setError("Die Kamera ist nicht verfügbar. Bitte erlauben Sie den Zugriff im Browser oder tippen Sie die Kartennummer ein.");
      }
    };
    void start();

    return () => {
      stopped = true;
      window.clearTimeout(timer);
      stream?.getTracks().forEach((track) => track.stop());
    };
  }, [onScan]);

  return error ? (
    <p role="alert" className="mb-4 text-base text-red-700">{error}</p>
  ) : (
    <video ref={videoRef} muted playsInline className="mb-4 aspect-square w-full rounded-lg bg-black object-cover" />
  );
}
