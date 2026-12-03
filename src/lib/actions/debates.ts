"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { ensureAnonId } from "@/lib/anon";
import { readAnonId } from "@/lib/data/debates";
import { createClient } from "@/lib/supabase/server";
import { notifyModerators } from "@/lib/email/notify";

const profession = z.enum(["physio", "soignant", "patient", "autre"]);
const choice = z.enum(["oui", "non"]);

export type ActionState = {
  ok: boolean;
  message?: string;
  fieldErrors?: Record<string, string>;
};

const voteSchema = z.object({
  debateId: z.uuid(),
  path: z.string().startsWith("/"),
  choice,
  profession: profession.optional(),
});

export async function voteAction(formData: FormData): Promise<void> {
  const parsed = voteSchema.safeParse({
    debateId: formData.get("debateId"),
    path: formData.get("path"),
    choice: formData.get("choice"),
    profession: formData.get("profession") || undefined,
  });
  if (!parsed.success) return;

  const supabase = await createClient();
  if (!supabase) return;

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const anonId = user ? null : await ensureAnonId();

  await supabase.rpc("cast_vote", {
    p_debate: parsed.data.debateId,
    p_choice: parsed.data.choice,
    p_anon: anonId,
    p_profession: parsed.data.profession ?? null,
  });

  revalidatePath(parsed.data.path);
}

const commentSchema = z.object({
  debateId: z.uuid(),
  path: z.string().startsWith("/"),
  body: z
    .string()
    .trim()
    .min(20, "Développez un peu : 20 caractères minimum.")
    .max(2500, "2500 caractères maximum."),
  choice: choice.optional(),
  pseudonym: z.string().trim().min(2).max(40).optional(),
  guestProfession: profession.optional(),
  email: z.union([z.email(), z.literal("")]).optional(),
});

export async function commentAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = commentSchema.safeParse({
    debateId: formData.get("debateId"),
    path: formData.get("path"),
    body: formData.get("body"),
    choice: formData.get("choice") || undefined,
    pseudonym: formData.get("pseudonym") || undefined,
    guestProfession: formData.get("guestProfession") || undefined,
    email: formData.get("email") || undefined,
  });

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      fieldErrors[key] ??= issue.message;
    }
    return { ok: false, message: "Vérifiez les champs.", fieldErrors };
  }

  const supabase = await createClient();
  if (!supabase) {
    return { ok: false, message: "Service indisponible pour le moment." };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { debateId, body, choice: side, pseudonym, guestProfession, email } =
    parsed.data;

  if (!user && !pseudonym) {
    return {
      ok: false,
      message: "Choisissez un pseudonyme pour signer votre argument.",
      fieldErrors: { pseudonym: "Champ requis." },
    };
  }

  const { error } = await supabase.from("comments").insert({
    debate_id: debateId,
    body,
    choice: side ?? null,
    guest_pseudonym: user ? null : pseudonym,
    guest_profession: user ? null : (guestProfession ?? null),
    guest_email: user ? null : email || null,
  });

  if (error) {
    return { ok: false, message: "Envoi impossible. Réessayez." };
  }

  await notifyModerators({
    kind: "comment",
    title: body.length > 80 ? `${body.slice(0, 80)}…` : body,
    author: user ? "Un membre inscrit" : (pseudonym ?? "Contributeur anonyme"),
  });

  revalidatePath(parsed.data.path);

  return {
    ok: true,
    message: user
      ? "Argument envoyé. Il apparaîtra après relecture."
      : "Merci. Votre argument passe en relecture avant publication.",
  };
}

export async function toggleUsefulAction(formData: FormData): Promise<void> {
  const commentId = z.uuid().safeParse(formData.get("commentId"));
  const path = String(formData.get("path") ?? "");
  if (!commentId.success || !path.startsWith("/")) return;

  const supabase = await createClient();
  if (!supabase) return;

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const anonId = user ? null : ((await readAnonId()) ?? (await ensureAnonId()));

  await supabase.rpc("toggle_useful", {
    p_comment: commentId.data,
    p_anon: anonId,
  });

  revalidatePath(path);
}
