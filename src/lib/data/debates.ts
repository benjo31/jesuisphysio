import "server-only";

import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { topicsById } from "@/lib/data/resources";
import { resolveTopics } from "@/lib/topics";
import type { DebateSpace, VoteChoice } from "@/lib/constants";
import type {
  CommentWithAuthor,
  Debate,
  DebateWithStats,
  Profile,
} from "@/lib/types";

export const ANON_COOKIE = "jip_anon";

/** Identifiant anonyme stable, pose par la Server Action de vote. */
export async function readAnonId(): Promise<string | null> {
  const store = await cookies();
  return store.get(ANON_COOKIE)?.value ?? null;
}

export async function listDebates(options?: {
  space?: DebateSpace;
  limit?: number;
}): Promise<DebateWithStats[]> {
  const supabase = await createClient();
  if (!supabase) return [];

  let query = supabase
    .from("debates_with_stats")
    .select("*")
    .eq("status", "approved")
    .order("published_at", { ascending: false, nullsFirst: false })
    .limit(options?.limit ?? 40);

  if (options?.space) query = query.eq("space", options.space);

  const { data } = await query;
  const rows = (data ?? []) as unknown as DebateWithStats[];
  if (rows.length === 0) return rows;
  const byId = await topicsById();
  return rows.map((d) => ({
    ...d,
    topics: resolveTopics(d.topic_ids ?? [], byId),
  }));
}

export async function getDebate(
  space: DebateSpace,
  slug: string,
): Promise<DebateWithStats | null> {
  const supabase = await createClient();
  if (!supabase) return null;

  const { data } = await supabase
    .from("debates_with_stats")
    .select("*")
    .eq("space", space)
    .eq("slug", slug)
    .maybeSingle();

  return (data as unknown as DebateWithStats) ?? null;
}

export async function getDebateAuthor(
  debate: Debate,
): Promise<Profile | null> {
  if (!debate.author_id) return null;
  const supabase = await createClient();
  if (!supabase) return null;

  const { data } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", debate.author_id)
    .maybeSingle();

  return (data as unknown as Profile) ?? null;
}

export async function listComments(
  debateId: string,
): Promise<CommentWithAuthor[]> {
  const supabase = await createClient();
  if (!supabase) return [];

  const { data } = await supabase
    .from("comments")
    .select("*, author:profiles!comments_author_id_fkey(*)")
    .eq("debate_id", debateId)
    .eq("status", "approved")
    .order("useful_count", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(200);

  return (data ?? []) as unknown as CommentWithAuthor[];
}

/** Vote deja exprime par la personne courante, pour pre-selectionner l'UI. */
export async function getMyVote(
  debateId: string,
): Promise<VoteChoice | null> {
  const supabase = await createClient();
  if (!supabase) return null;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  const anonId = await readAnonId();

  if (!user && !anonId) return null;

  const query = supabase
    .from("debate_votes")
    .select("choice")
    .eq("debate_id", debateId)
    .limit(1);

  const { data } = user
    ? await query.eq("user_id", user.id)
    : await query.eq("anon_id", anonId!);

  return (data?.[0]?.choice as VoteChoice) ?? null;
}

export async function listMyDebates(userId: string): Promise<Debate[]> {
  const supabase = await createClient();
  if (!supabase) return [];

  const { data } = await supabase
    .from("debates")
    .select("*")
    .eq("author_id", userId)
    .order("created_at", { ascending: false });

  return (data ?? []) as unknown as Debate[];
}
