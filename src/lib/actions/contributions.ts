"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient, createAdminClient } from "@/lib/supabase/server";
import { notifyModerators } from "@/lib/email/notify";
import { excerptFrom, slugify } from "@/lib/format";
import type { ResourceKind } from "@/lib/constants";
import type { FormState } from "./form-state";

const profession = z.enum(["physio", "soignant", "patient", "autre"]);
const space = z.enum(["association", "profession", "patient", "sante"]);
const kind = z.enum(["pdf", "video", "image", "link", "doc"]);
const contentType = z.enum([
  "revue_presse",
  "etude_donnees",
  "ressource",
  "communication",
  "discussion",
]);

/** Etiquettes : liste d'ids (multi-selection) + un tag libre optionnel. */
const topicFields = {
  topicIds: z.array(z.uuid()).optional(),
  newTopic: z.string().trim().max(60).optional(),
};

const MAX_UPLOAD = 12 * 1024 * 1024;

const guest = {
  pseudonym: z.string().trim().min(2).max(40).optional(),
  guestProfession: profession.optional(),
  email: z.union([z.email(), z.literal("")]).optional(),
};

function fail(error: z.ZodError): FormState {
  const fieldErrors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    fieldErrors[key] ??= issue.message;
  }
  return { ok: false, message: "Vérifiez les champs signalés.", fieldErrors };
}

/** Slug libre dans une table donnee, suffixe si necessaire. */
async function uniqueSlug(
  supabase: NonNullable<Awaited<ReturnType<typeof createClient>>>,
  table: "articles" | "debates",
  base: string,
  scope?: { column: string; value: string },
): Promise<string> {
  const root = slugify(base) || "contribution";

  let query = supabase.from(table).select("slug").like("slug", `${root}%`);
  if (scope) query = query.eq(scope.column, scope.value);

  const { data } = await query;
  const rows = (data ?? []) as unknown as { slug: string }[];
  const taken = new Set(rows.map((r) => r.slug));

  if (!taken.has(root)) return root;
  for (let i = 2; i < 60; i++) {
    const candidate = `${root}-${i}`;
    if (!taken.has(candidate)) return candidate;
  }
  return `${root}-${Date.now().toString(36)}`;
}

async function uploadMedia(
  supabase: NonNullable<Awaited<ReturnType<typeof createClient>>>,
  folder: string,
  file: File,
): Promise<{ url: string; path: string } | { error: string }> {
  if (file.size > MAX_UPLOAD) return { error: "Fichier trop lourd (12 Mo max)." };

  const ext = file.name.includes(".") ? file.name.split(".").pop() : "bin";
  const path = `${folder}/${crypto.randomUUID()}.${(ext ?? "bin").toLowerCase()}`;

  const { error } = await supabase.storage
    .from("media")
    .upload(path, file, { contentType: file.type || undefined, upsert: false });

  if (error) return { error: "Téléversement impossible. Réessayez." };

  const { data } = supabase.storage.from("media").getPublicUrl(path);
  return { url: data.publicUrl, path };
}

/* -------------------------------------------------------------------------- */
/* Actualite                                                                   */
/* -------------------------------------------------------------------------- */

const articleSchema = z.object({
  title: z.string().trim().min(8, "Titre trop court.").max(140),
  excerpt: z.string().trim().max(280).optional(),
  coverUrl: z.union([z.url(), z.literal("")]).optional(),
  body: z
    .string()
    .trim()
    .min(200, "Un article fait au moins 200 caractères.")
    .max(40000),
  ...topicFields,
  contentType: contentType.optional(),
  ...guest,
});

export async function createArticle(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = articleSchema.safeParse({
    title: formData.get("title"),
    excerpt: formData.get("excerpt") || undefined,
    coverUrl: formData.get("coverUrl") || undefined,
    body: formData.get("body"),
    topicIds: formData.getAll("topicIds").filter(Boolean),
    newTopic: formData.get("newTopic") || undefined,
    contentType: formData.get("contentType") || undefined,
    pseudonym: formData.get("pseudonym") || undefined,
    guestProfession: formData.get("guestProfession") || undefined,
    email: formData.get("email") || undefined,
  });
  if (!parsed.success) return fail(parsed.error);

  const supabase = await createClient();
  if (!supabase) return { ok: false, message: "Service indisponible." };

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user && !parsed.data.pseudonym) {
    return {
      ok: false,
      message: "Indiquez un pseudonyme pour signer votre texte.",
      fieldErrors: { pseudonym: "Champ requis." },
    };
  }

  let cover = parsed.data.coverUrl || null;
  const file = formData.get("coverFile");
  if (file instanceof File && file.size > 0) {
    const result = await uploadMedia(supabase, "covers", file);
    if ("error" in result) {
      return { ok: false, message: result.error, fieldErrors: { coverFile: result.error } };
    }
    cover = result.url;
  }

  const slug = await uniqueSlug(supabase, "articles", parsed.data.title);

  const topicIds = await resolveTopicIds(
    supabase,
    parsed.data.topicIds ?? [],
    parsed.data.newTopic,
  );

  const { error } = await supabase.from("articles").insert({
    slug,
    title: parsed.data.title,
    excerpt: parsed.data.excerpt || excerptFrom(parsed.data.body),
    cover_url: cover,
    body: parsed.data.body,
    topic_ids: topicIds,
    content_type: parsed.data.contentType ?? null,
    guest_pseudonym: user ? null : parsed.data.pseudonym,
    guest_profession: user ? null : (parsed.data.guestProfession ?? null),
    guest_email: user ? null : parsed.data.email || null,
  });

  if (error) return { ok: false, message: "Enregistrement impossible. Réessayez." };

  await notifyModerators({
    kind: "article",
    title: parsed.data.title,
    author: user ? "Un membre inscrit" : (parsed.data.pseudonym ?? "Contributeur anonyme"),
  });

  revalidatePath("/actualites");
  redirect("/contribuer/merci?type=actualite");
}

/** Verifie que l'article existe et appartient bien a l'utilisateur connecte. */
async function ownArticle(
  supabase: NonNullable<Awaited<ReturnType<typeof createClient>>>,
  id: string,
): Promise<{ userId: string } | { error: FormState }> {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: { ok: false, message: "Connectez-vous pour modifier votre actualité." } };
  }

  const { data } = await supabase
    .from("articles")
    .select("author_id")
    .eq("id", id)
    .maybeSingle();

  const row = data as { author_id: string | null } | null;
  if (!row || row.author_id !== user.id) {
    return { error: { ok: false, message: "Cette actualité ne vous appartient pas." } };
  }

  return { userId: user.id };
}

export async function updateArticle(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const id = String(formData.get("id") ?? "");
  if (!id) return { ok: false, message: "Actualité introuvable." };

  const parsed = articleSchema.safeParse({
    title: formData.get("title"),
    excerpt: formData.get("excerpt") || undefined,
    coverUrl: formData.get("coverUrl") || undefined,
    body: formData.get("body"),
    topicIds: formData.getAll("topicIds").filter(Boolean),
    newTopic: formData.get("newTopic") || undefined,
    contentType: formData.get("contentType") || undefined,
  });
  if (!parsed.success) return fail(parsed.error);

  const supabase = await createClient();
  if (!supabase) return { ok: false, message: "Service indisponible." };

  const owner = await ownArticle(supabase, id);
  if ("error" in owner) return owner.error;

  const topicIds = await resolveTopicIds(
    supabase,
    parsed.data.topicIds ?? [],
    parsed.data.newTopic,
  );

  let cover = parsed.data.coverUrl ?? undefined;
  const file = formData.get("coverFile");
  if (file instanceof File && file.size > 0) {
    const result = await uploadMedia(supabase, "covers", file);
    if ("error" in result) {
      return { ok: false, message: result.error, fieldErrors: { coverFile: result.error } };
    }
    cover = result.url;
  }

  const patch: Record<string, unknown> = {
    title: parsed.data.title,
    excerpt: parsed.data.excerpt || excerptFrom(parsed.data.body),
    body: parsed.data.body,
    topic_ids: topicIds,
    content_type: parsed.data.contentType ?? null,
    status: "pending",
    rejection_reason: null,
    reviewed_by: null,
    reviewed_at: null,
    published_at: null,
  };
  if (cover !== undefined) patch.cover_url = cover || null;

  // Passage par le client service_role : la policy RLS n'autorise l'auteur a
  // modifier que les articles encore en attente. La propriete est verifiee ci-dessus.
  const admin = createAdminClient();
  if (!admin) return { ok: false, message: "Service indisponible." };

  const { error } = await admin.from("articles").update(patch).eq("id", id);
  if (error) return { ok: false, message: "Enregistrement impossible. Réessayez." };

  revalidatePath("/actualites");
  revalidatePath("/compte/contributions");
  redirect("/contribuer/merci?type=actualite-maj");
}

export async function deleteArticle(formData: FormData): Promise<void> {
  const id = String(formData.get("id") ?? "");
  if (!id) return;

  const supabase = await createClient();
  if (!supabase) return;

  const owner = await ownArticle(supabase, id);
  if ("error" in owner) return;

  // La policy RLS de suppression est reservee au staff : on passe donc par le
  // client service_role apres avoir verifie la propriete de l'article.
  const admin = createAdminClient();
  if (!admin) return;

  await admin.from("articles").delete().eq("id", id);

  revalidatePath("/actualites");
  revalidatePath("/compte/contributions");
  redirect("/compte/contributions");
}

/* -------------------------------------------------------------------------- */
/* Debat                                                                       */
/* -------------------------------------------------------------------------- */

const debateSchema = z.object({
  space,
  question: z
    .string()
    .trim()
    .min(12, "Formulez une question complète.")
    .max(180),
  context: z.string().trim().max(2000).optional(),
  ...topicFields,
  ...guest,
});

/**
 * Resout les etiquettes : les ids existants, plus un eventuel tag libre cree
 * a la volee (il atterrit dans le groupe « Autres themes » par defaut).
 */
async function resolveTopicIds(
  supabase: NonNullable<Awaited<ReturnType<typeof createClient>>>,
  topicIds: string[],
  newTopic: string | undefined,
): Promise<string[]> {
  const ids = [...new Set(topicIds)];

  const name = newTopic?.trim();
  if (name) {
    const slug = slugify(name);
    if (slug) {
      const { data: created } = await supabase
        .from("topics")
        .insert({ slug, name })
        .select("id")
        .maybeSingle();

      let newId = (created as { id: string } | null)?.id ?? null;
      if (!newId) {
        const { data: existing } = await supabase
          .from("topics")
          .select("id")
          .eq("slug", slug)
          .maybeSingle();
        newId = (existing as { id: string } | null)?.id ?? null;
      }
      if (newId && !ids.includes(newId)) ids.push(newId);
    }
  }

  return ids;
}

export async function createDebate(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = debateSchema.safeParse({
    space: formData.get("space"),
    question: formData.get("question"),
    context: formData.get("context") || undefined,
    topicIds: formData.getAll("topicIds").filter(Boolean),
    newTopic: formData.get("newTopic") || undefined,
    pseudonym: formData.get("pseudonym") || undefined,
    guestProfession: formData.get("guestProfession") || undefined,
    email: formData.get("email") || undefined,
  });
  if (!parsed.success) return fail(parsed.error);

  const supabase = await createClient();
  if (!supabase) return { ok: false, message: "Service indisponible." };

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user && !parsed.data.pseudonym) {
    return {
      ok: false,
      message: "Indiquez un pseudonyme pour signer votre question.",
      fieldErrors: { pseudonym: "Champ requis." },
    };
  }

  const slug = await uniqueSlug(supabase, "debates", parsed.data.question, {
    column: "space",
    value: parsed.data.space,
  });

  const topicIds = await resolveTopicIds(
    supabase,
    parsed.data.topicIds ?? [],
    parsed.data.newTopic,
  );

  const { error } = await supabase.from("debates").insert({
    slug,
    space: parsed.data.space,
    question: parsed.data.question,
    context: parsed.data.context || null,
    topic_ids: topicIds,
    guest_pseudonym: user ? null : parsed.data.pseudonym,
    guest_profession: user ? null : (parsed.data.guestProfession ?? null),
    guest_email: user ? null : parsed.data.email || null,
  });

  if (error) return { ok: false, message: "Enregistrement impossible. Réessayez." };

  await notifyModerators({
    kind: "debate",
    title: parsed.data.question,
    author: user ? "Un membre inscrit" : (parsed.data.pseudonym ?? "Contributeur anonyme"),
  });

  revalidatePath("/debats");
  redirect("/contribuer/merci?type=debat");
}

/* -------------------------------------------------------------------------- */
/* Ressource                                                                   */
/* -------------------------------------------------------------------------- */

const resourceSchema = z.object({
  title: z.string().trim().min(4, "Titre trop court.").max(160),
  description: z.string().trim().max(600).optional(),
  kind,
  url: z.union([z.url("Lien invalide."), z.literal("")]).optional(),
  ...topicFields,
  contentType: contentType.optional(),
  ...guest,
});

export async function createResource(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = resourceSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description") || undefined,
    kind: formData.get("kind"),
    url: formData.get("url") || undefined,
    topicIds: formData.getAll("topicIds").filter(Boolean),
    newTopic: formData.get("newTopic") || undefined,
    contentType: formData.get("contentType") || undefined,
    pseudonym: formData.get("pseudonym") || undefined,
    guestProfession: formData.get("guestProfession") || undefined,
    email: formData.get("email") || undefined,
  });
  if (!parsed.success) return fail(parsed.error);

  const supabase = await createClient();
  if (!supabase) return { ok: false, message: "Service indisponible." };

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user && !parsed.data.pseudonym) {
    return {
      ok: false,
      message: "Indiquez un pseudonyme pour signer votre dépôt.",
      fieldErrors: { pseudonym: "Champ requis." },
    };
  }

  let url = parsed.data.url || "";
  let storagePath: string | null = null;

  const file = formData.get("file");
  if (file instanceof File && file.size > 0) {
    const result = await uploadMedia(supabase, "ressources", file);
    if ("error" in result) {
      return { ok: false, message: result.error, fieldErrors: { file: result.error } };
    }
    url = result.url;
    storagePath = result.path;
  }

  if (!url) {
    return {
      ok: false,
      message: "Ajoutez un fichier ou un lien.",
      fieldErrors: { url: "Lien requis si aucun fichier n'est téléversé." },
    };
  }

  const topicIds = await resolveTopicIds(
    supabase,
    parsed.data.topicIds ?? [],
    parsed.data.newTopic,
  );

  const { error } = await supabase.from("resources").insert({
    title: parsed.data.title,
    description: parsed.data.description || null,
    kind: parsed.data.kind as ResourceKind,
    url,
    storage_path: storagePath,
    topic_ids: topicIds,
    content_type: parsed.data.contentType ?? null,
    guest_pseudonym: user ? null : parsed.data.pseudonym,
    guest_profession: user ? null : (parsed.data.guestProfession ?? null),
    guest_email: user ? null : parsed.data.email || null,
  });

  if (error) return { ok: false, message: "Enregistrement impossible. Réessayez." };

  await notifyModerators({
    kind: "resource",
    title: parsed.data.title,
    author: user ? "Un membre inscrit" : (parsed.data.pseudonym ?? "Contributeur anonyme"),
  });

  revalidatePath("/ressources");
  redirect("/contribuer/merci?type=ressource");
}
