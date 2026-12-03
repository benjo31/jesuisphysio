"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createAdminClient, createClient } from "@/lib/supabase/server";
import { isStaffRole, siteUrl } from "@/lib/constants";
import { notifyApproval } from "@/lib/email/notify";
import type { Profile } from "@/lib/types";
import type { FormState } from "./form-state";

const entity = z.enum(["articles", "debates", "resources", "comments"]);
type Entity = z.infer<typeof entity>;

const decisionSchema = z.object({
  entity,
  id: z.uuid(),
  action: z.enum(["approve", "reject", "delete"]),
  reason: z.string().trim().max(300).optional(),
});

/** Chemins publics a rafraichir apres une decision. */
const REVALIDATE: Record<Entity, string[]> = {
  articles: ["/actualites", "/"],
  debates: ["/debats", "/"],
  resources: ["/ressources", "/"],
  comments: ["/debats"],
};

/** Colonnes a relire apres approbation, pour notifier un contributeur anonyme. */
const REVIEW_SELECT: Record<Entity, string> = {
  articles: "guest_email, title, slug",
  debates: "guest_email, question, slug, space",
  resources: "guest_email, title",
  comments: "guest_email, body, debate:debates(slug, space, question)",
};

type ReviewRow = {
  guest_email?: string | null;
  title?: string | null;
  slug?: string | null;
  question?: string | null;
  space?: string | null;
  body?: string | null;
  debate?: { slug: string; space: string; question: string } | null;
};

function reviewPath(table: Entity, row: ReviewRow): string {
  switch (table) {
    case "articles":
      return `/actualites/${row.slug}`;
    case "debates":
      return `/debats/${row.space}/${row.slug}`;
    case "resources":
      return "/ressources";
    case "comments":
      return row.debate
        ? `/debats/${row.debate.space}/${row.debate.slug}`
        : "/debats";
  }
}

function reviewTitle(table: Entity, row: ReviewRow): string {
  switch (table) {
    case "articles":
      return row.title ?? "";
    case "debates":
      return row.question ?? "";
    case "resources":
      return row.title ?? "";
    case "comments":
      return row.debate?.question ?? row.body ?? "";
  }
}

type Actor = { supabase: NonNullable<Awaited<ReturnType<typeof createClient>>>; profile: Profile };

/** Verifie la session et le role avant toute ecriture de moderation. */
async function requireStaffActor(): Promise<Actor | null> {
  const supabase = await createClient();
  if (!supabase) return null;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  const profile = (data as Profile | null) ?? null;
  if (!profile || !isStaffRole(profile.role)) return null;

  return { supabase, profile };
}

/**
 * Approuve, refuse ou supprime une contribution.
 * Les policies RLS reservent deja ces ecritures au staff : la verification
 * ci-dessus sert a echouer proprement plutot qu'a servir de seule barriere.
 */
export async function decide(formData: FormData): Promise<void> {
  const parsed = decisionSchema.safeParse({
    entity: formData.get("entity"),
    id: formData.get("id"),
    action: formData.get("action"),
    reason: formData.get("reason") || undefined,
  });
  if (!parsed.success) return;

  const actor = await requireStaffActor();
  if (!actor) return;

  const { supabase, profile } = actor;
  const { entity: table, id, action, reason } = parsed.data;

  if (action === "delete") {
    await supabase.from(table).delete().eq("id", id);
  } else {
    const approved = action === "approve";
    const { data } = await supabase
      .from(table)
      .update({
        status: approved ? "approved" : "rejected",
        published_at: approved ? new Date().toISOString() : null,
        rejection_reason: approved ? null : (reason ?? null),
        reviewed_by: profile.id,
        reviewed_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select(REVIEW_SELECT[table])
      .maybeSingle();

    // Notifie un contributeur anonyme qui a laisse son email, sans jamais
    // faire echouer la moderation si Resend est indisponible.
    if (approved && data) {
      const row = data as unknown as ReviewRow;
      if (row.guest_email) {
        await notifyApproval({
          kind: table,
          to: row.guest_email,
          title: reviewTitle(table, row),
          path: reviewPath(table, row),
        });
      }
    }
  }

  await supabase.from("moderation_log").insert({
    actor_id: profile.id,
    entity_type: table,
    entity_id: id,
    action,
    reason: reason ?? null,
  });

  revalidatePath("/gestion", "layout");
  for (const path of REVALIDATE[table]) revalidatePath(path);
}

/* -------------------------------------------------------------------------- */
/* Thematique d'une ressource                                                  */
/* -------------------------------------------------------------------------- */

const resourceTopicsSchema = z.object({
  id: z.uuid(),
  topicIds: z.array(z.uuid()),
});

/**
 * Change les etiquettes d'une ressource depuis la file de moderation.
 * Reserve au staff ; une liste vide retire toutes les etiquettes.
 */
export async function setResourceTopics(formData: FormData): Promise<void> {
  const parsed = resourceTopicsSchema.safeParse({
    id: formData.get("id"),
    topicIds: formData.getAll("topicIds").filter(Boolean),
  });
  if (!parsed.success) return;

  const actor = await requireStaffActor();
  if (!actor) return;

  await actor.supabase
    .from("resources")
    .update({ topic_ids: parsed.data.topicIds })
    .eq("id", parsed.data.id);

  revalidatePath("/gestion/ressources");
  revalidatePath("/ressources");
}

const resourceContentTypeSchema = z.object({
  id: z.uuid(),
  contentType: z.union([
    z.enum([
      "revue_presse",
      "etude_donnees",
      "ressource",
      "communication",
      "discussion",
    ]),
    z.literal(""),
  ]),
});

/**
 * Change le type de contenu d'une ressource. Une valeur vide le retire.
 */
export async function setResourceContentType(formData: FormData): Promise<void> {
  const parsed = resourceContentTypeSchema.safeParse({
    id: formData.get("id"),
    contentType: formData.get("contentType") ?? "",
  });
  if (!parsed.success) return;

  const actor = await requireStaffActor();
  if (!actor) return;

  await actor.supabase
    .from("resources")
    .update({ content_type: parsed.data.contentType || null })
    .eq("id", parsed.data.id);

  revalidatePath("/gestion/ressources");
  revalidatePath("/ressources");
}

/* -------------------------------------------------------------------------- */
/* Comptes                                                                     */
/* -------------------------------------------------------------------------- */

const roleSchema = z.object({
  id: z.uuid(),
  role: z.enum(["admin", "moderator", "member"]),
});

async function requireAdminActor(): Promise<Actor | null> {
  const actor = await requireStaffActor();
  return actor?.profile.role === "admin" ? actor : null;
}

/* -------------------------------------------------------------------------- */
/* Invitation                                                                  */
/* -------------------------------------------------------------------------- */

const inviteSchema = z.object({
  email: z.email("Adresse email invalide."),
  role: z.enum(["admin", "moderator", "member"]),
  firstName: z.string().trim().max(60).optional(),
  lastName: z.string().trim().max(60).optional(),
});

/**
 * Invite une personne par email avec un role choisi. Le lien Supabase cree le
 * compte ; le profil est ensuite promu via la session admin, seule habilitee
 * a changer un role (trigger protect_profile_role).
 */
export async function inviteMember(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = inviteSchema.safeParse({
    email: formData.get("email"),
    role: formData.get("role"),
    firstName: formData.get("firstName") || undefined,
    lastName: formData.get("lastName") || undefined,
  });
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      fieldErrors[key] ??= issue.message;
    }
    return { ok: false, message: "Vérifiez les champs signalés.", fieldErrors };
  }

  const actor = await requireAdminActor();
  if (!actor) return { ok: false, message: "Action réservée aux administrateurs." };

  const admin = createAdminClient();
  if (!admin) return { ok: false, message: "Service indisponible." };

  const { data, error } = await admin.auth.admin.inviteUserByEmail(
    parsed.data.email,
    {
      data: {
        first_name: parsed.data.firstName ?? "",
        last_name: parsed.data.lastName ?? "",
      },
      redirectTo: `${siteUrl()}/compte/connexion`,
    },
  );

  if (error || !data.user) {
    return {
      ok: false,
      message:
        error?.code === "email_exists"
          ? "Un compte existe déjà avec cette adresse."
          : "Invitation impossible. Réessayez.",
      fieldErrors: { email: "Adresse déjà utilisée ou invalide." },
    };
  }

  if (parsed.data.role !== "member") {
    await actor.supabase
      .from("profiles")
      .update({ role: parsed.data.role })
      .eq("id", data.user.id);
  }

  await actor.supabase.from("moderation_log").insert({
    actor_id: actor.profile.id,
    entity_type: "profiles",
    entity_id: data.user.id,
    action: "invite",
    reason: null,
  });

  revalidatePath("/gestion/comptes");
  return {
    ok: true,
    message: `Invitation envoyée à ${parsed.data.email}.`,
  };
}

export async function changeRole(formData: FormData): Promise<void> {
  const parsed = roleSchema.safeParse({
    id: formData.get("id"),
    role: formData.get("role"),
  });
  if (!parsed.success) return;

  const actor = await requireAdminActor();
  if (!actor) return;

  // Un admin ne peut pas se retrograder lui-meme : evite de fermer la porte
  // de l'interieur s'il est le seul administrateur.
  if (parsed.data.id === actor.profile.id) return;

  await actor.supabase
    .from("profiles")
    .update({ role: parsed.data.role })
    .eq("id", parsed.data.id);

  revalidatePath("/gestion/comptes");
}

/**
 * Supprime un compte. La ligne `profiles` part en cascade avec `auth.users`,
 * ce qui demande le client service_role.
 */
export async function deleteMember(formData: FormData): Promise<void> {
  const id = z.uuid().safeParse(formData.get("id"));
  if (!id.success) return;

  const actor = await requireAdminActor();
  if (!actor || id.data === actor.profile.id) return;

  const admin = createAdminClient();
  if (!admin) return;

  await admin.auth.admin.deleteUser(id.data);

  await actor.supabase.from("moderation_log").insert({
    actor_id: actor.profile.id,
    entity_type: "profiles",
    entity_id: id.data,
    action: "delete",
    reason: null,
  });

  revalidatePath("/gestion/comptes");
}
