import type { Metadata } from "next";
import Image from "next/image";
import { loginAction } from "./actions";

export const metadata: Metadata = {
  title: "Anmelden",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;
  const hasError = params.error === "1";
  const isLocked = params.error === "locked";

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#161616] px-5 font-['DM_Sans',Arial,sans-serif]">
      <div className="w-full max-w-sm">
        <Image
          src="/Images/Logo/ASAI_Logo_light.webp"
          alt="Alfred Schnittke Akademie International"
          width={384}
          height={140}
          priority
          className="mx-auto mb-10 h-14 w-auto"
        />
        <form action={loginAction} className="space-y-5 rounded-2xl bg-white p-8 shadow-2xl">
          <div>
            <h1 className="font-['Playfair_Display',Georgia,serif] text-2xl font-medium text-stone-900">Verwaltung</h1>
            <p className="mt-1 text-sm text-stone-500">Termine, Beiträge und Texte der Website pflegen.</p>
          </div>

          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-stone-700">Passwort</span>
            <input
              name="password"
              type="password"
              autoComplete="current-password"
              required
              autoFocus
              className="w-full rounded-lg border border-stone-300 px-3 py-2.5 text-[15px] text-stone-900 focus:border-[#d00000] focus:outline-none focus:ring-2 focus:ring-[#d00000]/15"
            />
          </label>

          {hasError ? <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">Das Passwort ist nicht korrekt.</p> : null}
          {isLocked ? (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
              Zu viele Anmeldeversuche. Bitte in 15 Minuten erneut versuchen.
            </p>
          ) : null}

          <button type="submit" className="w-full rounded-lg bg-[#d00000] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#b00000]">
            Anmelden
          </button>
        </form>
      </div>
    </main>
  );
}
