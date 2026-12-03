import "server-only";

import { createAdminClient, createClient } from "@/lib/supabase/server";
import { topicsById, withTopics } from "@/lib/data/resources";
import type { ContentStatus } from "@/lib/constants";
import type {
  ArticleWithAuthor,
  Comment,
  Debate,
  Profile,
  Resource,
  ResourceWithTopics,
} from "@/lib/types";

/** Les files d'attente listent le plus ancien d'abord : on traite dans l'ordre. */
const ORDER = { ascending: true } as const;

export async function listArticlesToReview(
  status: ContentStatus = "pending",
): Promise<ArticleWithAuthor[]> {
  const supabase = await createClient();
  if (!supabase) return [];

  const { data } = await supabase
    .from("articles")
    .select("*, author:profiles!articles_author_id_fkey(*)")
    .eq("status", status)
    .order("created_at", ORDER)
    .limit(100);

  return (data ?? []) as unknown as ArticleWithAuthor[];
}

export async function listDebatesToReview(
  status: ContentStatus = "pending",
): Promise<Debate[]> {
  const supabase = await createClient();
  if (!supabase) return [];

  const { data } = await supabase
    .from("debates")
    .select("*")
    .eq("status", status)
    .order("created_at", ORDER)
    .limit(100);

  return (data ?? []) as unknown as Debate[];
}

export async function listResourcesToReview(
  status: ContentStatus = "pending",
): Promise<ResourceWithTopics[]> {
  const supabase = await createClient();
  if (!supabase) return [];

  const { data } = await supabase
    .from("resources")
    .select("*")
    .eq("status", status)
    .order("created_at", ORDER)
    .limit(100);

  const rows = (data ?? []) as unknown as Resource[];
  return withTopics(rows, await topicsById());
}

export type CommentToReview = Comment & {
  debate: Pick<Debate, "id" | "slug" | "space" | "question"> | null;
};

export async function listCommentsToReview(
  status: ContentStatus = "pending",
): Promise<CommentToReview[]> {
  const supabase = await createClient();
  if (!supabase) return [];

  const { data } = await supabase
    .from("comments")
    .select("*, debate:debates(id, slug, space, question)")
    .eq("status", status)
    .order("created_at", ORDER)
    .limit(100);

  return (data ?? []) as unknown as CommentToReview[];
}

export type MemberRow = Profile & {
  email: string | null;
  counts: { articles: number; debates: number; resources: number };
};

/**
 * Adresses email des inscrits. Elles vivent dans `auth.users`, donc hors de
 * portee de RLS : il faut le client service_role. Sans lui, on affiche le
 * reste du profil sans email plutot que de casser la page.
 */
async function emailsById(): Promise<Map<string, string>> {
  const admin = createAdminClient();
  const map = new Map<string, string>();
  if (!admin) return map;

  const { data } = await admin.auth.admin.listUsers({ page: 1, perPage: 1000 });
  for (const user of data?.users ?? []) {
    if (user.email) map.set(user.id, user.email);
  }
  return map;
}

/** Liste des inscrits, avec le volume de contributions de chacun. */
export async function listMembers(): Promise<MemberRow[]> {
  const supabase = await createClient();
  if (!supabase) return [];

  const [{ data: profiles }, articles, debates, resources, emails] =
    await Promise.all([
      supabase
        .from("profiles")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(500),
      supabase.from("articles").select("author_id"),
      supabase.from("debates").select("author_id"),
      supabase.from("resources").select("author_id"),
      emailsById(),
    ]);

  const tally = (rows: { author_id: string | null }[] | null) => {
    const map = new Map<string, number>();
    for (const row of rows ?? []) {
      if (row.author_id) map.set(row.author_id, (map.get(row.author_id) ?? 0) + 1);
    }
    return map;
  };

  const byArticle = tally(articles.data as { author_id: string | null }[] | null);
  const byDebate = tally(debates.data as { author_id: string | null }[] | null);
  const byResource = tally(
    resources.data as { author_id: string | null }[] | null,
  );

  return ((profiles ?? []) as unknown as Profile[]).map((profile) => ({
    ...profile,
    email: emails.get(profile.id) ?? null,
    counts: {
      articles: byArticle.get(profile.id) ?? 0,
      debates: byDebate.get(profile.id) ?? 0,
      resources: byResource.get(profile.id) ?? 0,
    },
  }));
}
