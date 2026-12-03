import "server-only";

import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "./supabase/server";
import { isStaffRole } from "./constants";
import type { Profile } from "./types";

export type Session = {
  userId: string;
  email: string | null;
  profile: Profile | null;
};

/**
 * Session courante. `cache()` evite de reinterroger Supabase pour chaque
 * composant serveur d'un meme rendu.
 */
export const getSession = cache(async (): Promise<Session | null> => {
  const supabase = await createClient();
  if (!supabase) return null;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  return {
    userId: user.id,
    email: user.email ?? null,
    profile: (profile as Profile | null) ?? null,
  };
});

export async function getProfile(): Promise<Profile | null> {
  return (await getSession())?.profile ?? null;
}

export async function isStaff(): Promise<boolean> {
  return isStaffRole((await getProfile())?.role);
}

export async function requireSession(redirectTo = "/compte/profil"): Promise<Session> {
  const session = await getSession();
  if (!session) {
    redirect(`/compte/connexion?suite=${encodeURIComponent(redirectTo)}`);
  }
  return session;
}

export async function requireStaff(): Promise<Session> {
  const session = await requireSession("/gestion");
  if (!isStaffRole(session.profile?.role)) redirect("/");
  return session;
}

export async function requireAdmin(): Promise<Session> {
  const session = await requireSession("/gestion");
  if (session.profile?.role !== "admin") redirect("/gestion");
  return session;
}
