"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export const PrintButton = () => (
  <button type="button" className="karte__button" onClick={() => window.print()}>
    Drucken oder als PDF sichern
  </button>
);

/** Nur für angemeldete Mitarbeitende: Einlass direkt nach dem Scannen mit der normalen Handykamera. */
export const CheckInButton = ({ code }: { code: string }) => {
  const router = useRouter();
  const [state, setState] = useState<"idle" | "sending" | "error">("idle");

  const submit = async () => {
    setState("sending");
    const response = await fetch("/api/admin/checkin", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ scan: code }),
    }).catch(() => null);
    if (response?.ok) router.refresh();
    else setState("error");
  };

  return (
    <button type="button" className="karte__button karte__button--primary" onClick={submit} disabled={state === "sending"}>
      {state === "error" ? "Fehlgeschlagen. Erneut versuchen" : "Einlass buchen"}
    </button>
  );
};
