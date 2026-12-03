"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { siteUrl } from "@/lib/constants";
import type { FormState } from "./form-state";

const profession = z.enum(["physio", "soignant", "patient", "autre"]);

/** N'accepte qu'un chemin interne : evite une redirection ouverte. */
function safeNext(raw: FormDataEntryValue | null): string {
  const value = typeof raw === "string" ? raw : "";
  return value.startsWith("/") && !value.startsWith("//")
    ? value
    : "/compte/contributions";
}

function fail(error: z.ZodError): FormState {
  const fieldErrors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    fieldErrors[key] ??= issue.message;
  }
  return { ok: false, message: "Vérifiez les champs signalés.", fieldErrors };
}

/* -------------------------------------------------------------------------- */
/* Connexion                                                                   */
/* -------------------------------------------------------------------------- */

const signInSchema = z.object({
  email: z.email("Adresse email invalide."),
  password: z.string().min(1, "Mot de passe requis."),
});

export async function signIn(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = signInSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) return fail(parsed.error);

  const supabase = await createClient();
  if (!supabase) return { ok: false, message: "Service indisponible." };

  const { error } = await supabase.auth.signInWithPassword(parsed.data);

  if (error) {
    return {
      ok: false,
      message:
        error.message === "Email not confirmed"
          ? "Confirmez d'abord votre adresse via le lien reçu par email."
          : "Email ou mot de passe incorrect.",
    };
  }

  revalidatePath("/", "layout");
  redirect(safeNext(formData.get("suite")));
}

/* -------------------------------------------------------------------------- */
/* Inscription                                                                 */
/* -------------------------------------------------------------------------- */

const signUpSchema = z.object({
  firstName: z.string().trim().min(2, "Prénom trop court.").max(60),
  lastName: z.string().trim().min(2, "Nom trop court.").max(60),
  pseudonym: z
    .union([z.string().trim().min(2, "Pseudonyme trop court.").max(40), z.literal("")])
    .optional(),
  profession,
  bio: z.string().trim().max(400).optional(),
  email: z.email("Adresse email invalide."),
  password: z.string().min(8, "8 caractères minimum."),
});

export async function signUp(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = signUpSchema.safeParse({
    firstName: formData.get("firstName"),
    lastName: formData.get("lastName"),
    pseudonym: formData.get("pseudonym") || undefined,
    profession: formData.get("profession"),
    bio: formData.get("bio") || undefined,
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) return fail(parsed.error);

  const supabase = await createClient();
  if (!supabase) return { ok: false, message: "Service indisponible." };

  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: {
        first_name: parsed.data.firstName,
        last_name: parsed.data.lastName,
        pseudonym: parsed.data.pseudonym || null,
        profession: parsed.data.profession,
        bio: parsed.data.bio || null,
      },
      emailRedirectTo: `${siteUrl()}/compte/connexion`,
    },
  });

  if (error) {
    return {
      ok: false,
      message:
        error.code === "user_already_exists"
          ? "Un compte existe déjà avec cette adresse."
          : "Inscription impossible. Réessayez.",
    };
  }

  // Confirmation par email activee : pas de session tant que le lien n'est pas ouvert.
  if (!data.session) {
    redirect("/compte/inscription/confirmation");
  }

  revalidatePath("/", "layout");
  redirect(safeNext(formData.get("suite")));
}

/* -------------------------------------------------------------------------- */
/* Profil                                                                      */
/* -------------------------------------------------------------------------- */

const profileSchema = z.object({
  firstName: z.string().trim().min(2, "Prénom trop court.").max(60),
  lastName: z.string().trim().min(2, "Nom trop court.").max(60),
  pseudonym: z
    .union([z.string().trim().min(2, "Pseudonyme trop court.").max(40), z.literal("")])
    .optional(),
  profession,
  bio: z.string().trim().max(400).optional(),
});

export async function updateProfile(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = profileSchema.safeParse({
    firstName: formData.get("firstName"),
    lastName: formData.get("lastName"),
    pseudonym: formData.get("pseudonym") || undefined,
    profession: formData.get("profession"),
    bio: formData.get("bio") || undefined,
  });
  if (!parsed.success) return fail(parsed.error);

  const supabase = await createClient();
  if (!supabase) return { ok: false, message: "Service indisponible." };

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, message: "Session expirée. Reconnectez-vous." };

  const { error } = await supabase
    .from("profiles")
    .update({
      first_name: parsed.data.firstName,
      last_name: parsed.data.lastName,
      pseudonym: parsed.data.pseudonym || null,
      profession: parsed.data.profession,
      bio: parsed.data.bio || null,
    })
    .eq("id", user.id);

  if (error) return { ok: false, message: "Enregistrement impossible." };

  revalidatePath("/", "layout");
  return { ok: true, message: "Profil mis à jour." };
}

export async function signOut(): Promise<void> {
  const supabase = await createClient();
  await supabase?.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/");
}
