import type {
  AppRole,
  ContentStatus,
  ContentType,
  DebateSpace,
  Profession,
  ResourceKind,
  VoteChoice,
} from "./constants";

export type Profile = {
  id: string;
  first_name: string | null;
  last_name: string | null;
  pseudonym: string | null;
  profession: Profession | null;
  bio: string | null;
  role: AppRole;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
};

/** Auteur tel qu'on l'affiche : compte OU contributeur anonyme approuve. */
export type Byline = {
  name: string;
  profession: Profession | null;
  pseudonym: string | null;
  isGuest: boolean;
};

type Authored = {
  author_id: string | null;
  guest_pseudonym: string | null;
  guest_profession: Profession | null;
  guest_email: string | null;
};

type Moderated = {
  status: ContentStatus;
  rejection_reason: string | null;
  reviewed_by: string | null;
  reviewed_at: string | null;
};

export type Article = Authored &
  Moderated & {
    id: string;
    slug: string;
    title: string;
    excerpt: string | null;
    cover_url: string | null;
    body: string;
    topic_ids: string[];
    content_type: ContentType | null;
    published_at: string | null;
    view_count: number;
    created_at: string;
  };

export type Topic = {
  id: string;
  slug: string;
  name: string;
  theme_group: string;
  blurb: string | null;
  sort: number;
  created_by: string | null;
  created_at: string;
};

export type Resource = Authored &
  Moderated & {
    id: string;
    title: string;
    description: string | null;
    kind: ResourceKind;
    url: string;
    storage_path: string | null;
    topic_ids: string[];
    content_type: ContentType | null;
    download_count: number;
    published_at: string | null;
    created_at: string;
  };

export type Debate = Authored &
  Moderated & {
    id: string;
    slug: string;
    space: DebateSpace;
    question: string;
    context: string | null;
    cover_url: string | null;
    topic_ids: string[];
    closes_at: string | null;
    published_at: string | null;
    created_at: string;
  };

export type DebateStats = {
  votes_oui: number;
  votes_non: number;
  votes_total: number;
  comment_count: number;
};

export type DebateWithStats = Debate &
  DebateStats & {
    /** Thematiques resolues (listes publiques), pour l'affichage des cartes. */
    topics?: Topic[];
  };

export type Comment = Authored &
  Moderated & {
    id: string;
    debate_id: string;
    parent_id: string | null;
    body: string;
    choice: VoteChoice | null;
    useful_count: number;
    published_at: string | null;
    created_at: string;
  };

export type DebateVote = {
  id: string;
  debate_id: string;
  user_id: string | null;
  anon_id: string | null;
  choice: VoteChoice;
  voter_profession: Profession | null;
  created_at: string;
};

export type PendingCounts = {
  articles: number;
  resources: number;
  debates: number;
  comments: number;
  total: number;
};

export type PublicStats = {
  debates: number;
  votes: number;
  arguments: number;
  resources: number;
  articles: number;
};

/* Jointures courantes */

export type ArticleWithAuthor = Article & {
  author: Profile | null;
  topics: Topic[];
};
export type ResourceWithTopics = Resource & { topics: Topic[] };
export type CommentWithAuthor = Comment & { author: Profile | null };
export type DebateListItem = DebateWithStats;
