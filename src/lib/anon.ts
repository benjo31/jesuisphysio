import "server-only";

import { cookies } from "next/headers";
import { ANON_COOKIE } from "@/lib/data/debates";

const ONE_YEAR = 60 * 60 * 24 * 365;

/**
 * Identifiant anonyme stable, utilise pour dedupliquer les votes des
 * visiteurs sans compte. Ne peut etre pose que depuis une Server Action.
 */
export async function ensureAnonId(): Promise<string> {
  const store = await cookies();
  const existing = store.get(ANON_COOKIE)?.value;
  if (existing && existing.length >= 8) return existing;

  const id = crypto.randomUUID().replace(/-/g, "");
  store.set(ANON_COOKIE, id, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: ONE_YEAR,
  });
  return id;
}
