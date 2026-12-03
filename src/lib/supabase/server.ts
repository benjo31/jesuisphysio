import "server-only";

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { SUPABASE_ANON_KEY, SUPABASE_URL, supabaseConfigured } from "./env";

type ServerClient = ReturnType<typeof createServerClient>;

/**
 * Client cote serveur, portant la session de l'utilisateur.
 * Toutes les lectures et ecritures de contenu passent par lui : les policies
 * RLS et le trigger de moderation s'appliquent donc systematiquement.
 */
export async function createClient(): Promise<ServerClient | null> {
  if (!supabaseConfigured) return null;

  const cookieStore = await cookies();

  return createServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // Server Component : le rafraichissement de session est gere par le proxy.
        }
      },
    },
  });
}

/**
 * Client service_role : contourne RLS. Reserve aux Server Actions de
 * moderation et d'administration, jamais expose au client.
 */
export function createAdminClient(): ServerClient | null {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!SUPABASE_URL || !key) return null;

  return createServerClient(SUPABASE_URL, key, {
    cookies: { getAll: () => [], setAll: () => {} },
  });
}
