"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createAdminSession, verifyAdminPassword } from "@/lib/admin-auth";
import { createRateLimiter } from "@/lib/rate-limit";
import { clientIpFrom } from "@/lib/request-guard";

// Schutz gegen Passwort-Raten: 5 Versuche je Adresse in 15 Minuten.
const perIp = createRateLimiter({ limit: 5, windowMs: 15 * 60 * 1000 });
// Zweite Grenze über alle Adressen hinweg, falls ein Angreifer viele Adressen
// benutzt. Großzügig gewählt, damit er die Verwaltung damit nicht aussperren kann.
const overall = createRateLimiter({ limit: 60, windowMs: 15 * 60 * 1000 });

const MAX_PASSWORD_LENGTH = 256;

export const loginAction = async (formData: FormData) => {
  const ip = clientIpFrom(await headers());

  if (!perIp.consume(ip).allowed || !overall.consume("alle").allowed) {
    console.warn(`[admin-login] gesperrt: zu viele Versuche von ${ip}`);
    redirect("/admin/login?error=locked");
  }

  const password = String(formData.get("password") ?? "");
  const valid = password.length <= MAX_PASSWORD_LENGTH && (await verifyAdminPassword(password));

  if (!valid) {
    console.warn(`[admin-login] fehlgeschlagen von ${ip}`);
    redirect("/admin/login?error=1");
  }

  perIp.reset(ip);
  await createAdminSession();
  redirect("/admin");
};
