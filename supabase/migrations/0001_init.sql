-- =============================================================================
-- #jesuisphysio - schema initial
-- A executer dans le SQL editor du projet Supabase (une seule fois).
-- =============================================================================

create extension if not exists "pgcrypto";

-- -----------------------------------------------------------------------------
-- Enums
-- -----------------------------------------------------------------------------
do $$ begin
  create type app_role as enum ('admin', 'moderator', 'member');
exception when duplicate_object then null; end $$;

do $$ begin
  create type profession as enum ('physio', 'soignant', 'patient', 'autre');
exception when duplicate_object then null; end $$;

do $$ begin
  create type content_status as enum ('pending', 'approved', 'rejected');
exception when duplicate_object then null; end $$;

do $$ begin
  create type debate_space as enum ('association', 'profession', 'sante');
exception when duplicate_object then null; end $$;

do $$ begin
  create type vote_choice as enum ('oui', 'non');
exception when duplicate_object then null; end $$;

do $$ begin
  create type resource_kind as enum ('pdf', 'video', 'image', 'link', 'doc');
exception when duplicate_object then null; end $$;

-- -----------------------------------------------------------------------------
-- Profils
-- -----------------------------------------------------------------------------
create table if not exists public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  first_name   text not null default '',
  last_name    text not null default '',
  pseudonym    text unique,
  profession   profession not null default 'autre',
  bio          text,
  role         app_role not null default 'member',
  avatar_url   text,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

comment on column public.profiles.pseudonym is
  'Si renseigne, affiche seul aux autres utilisateurs a la place du nom.';

-- Nom public : pseudonyme si present, sinon prenom + initiale du nom
create or replace function public.display_name(p public.profiles)
returns text language sql immutable as $$
  select coalesce(
    nullif(trim(p.pseudonym), ''),
    nullif(trim(p.first_name || ' ' || left(nullif(p.last_name, ''), 1) || '.'), ''),
    'Contributeur'
  );
$$;

-- -----------------------------------------------------------------------------
-- Helpers de securite (SECURITY DEFINER pour eviter la recursion RLS)
-- -----------------------------------------------------------------------------
create or replace function public.current_app_role()
returns app_role language sql stable security definer set search_path = public as $$
  select role from public.profiles where id = auth.uid();
$$;

create or replace function public.is_staff()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce(
    (select role in ('admin', 'moderator') from public.profiles where id = auth.uid()),
    false
  );
$$;

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce(
    (select role = 'admin' from public.profiles where id = auth.uid()),
    false
  );
$$;

-- Creation automatique du profil a l'inscription
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, first_name, last_name, pseudonym, profession, bio)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'first_name', ''),
    coalesce(new.raw_user_meta_data ->> 'last_name', ''),
    nullif(trim(coalesce(new.raw_user_meta_data ->> 'pseudonym', '')), ''),
    coalesce((new.raw_user_meta_data ->> 'profession')::profession, 'autre'),
    nullif(trim(coalesce(new.raw_user_meta_data ->> 'bio', '')), '')
  )
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Un membre ne peut pas s'auto-promouvoir
create or replace function public.protect_profile_role()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.role is distinct from old.role and not public.is_admin() then
    new.role := old.role;
  end if;
  new.updated_at := now();
  return new;
end $$;

drop trigger if exists protect_profile_role_trg on public.profiles;
create trigger protect_profile_role_trg
  before update on public.profiles
  for each row execute function public.protect_profile_role();

-- -----------------------------------------------------------------------------
-- Moderation : tout contenu cree par un non-staff part en attente
-- -----------------------------------------------------------------------------
create or replace function public.force_moderation()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  new.author_id   := auth.uid();
  new.reviewed_by := null;
  new.reviewed_at := null;

  if public.is_staff() then
    new.status := 'approved';
    new.published_at := coalesce(new.published_at, now());
    -- un membre du staff signe avec son compte, pas avec un pseudo jetable
    new.guest_pseudonym := null;
    new.guest_profession := null;
    new.guest_email := null;
  else
    new.status := 'pending';
    new.published_at := null;
  end if;

  return new;
end $$;

-- -----------------------------------------------------------------------------
-- Actualites
-- -----------------------------------------------------------------------------
create table if not exists public.articles (
  id               uuid primary key default gen_random_uuid(),
  slug             text not null unique,
  title            text not null,
  excerpt          text,
  cover_url        text,
  body             text not null default '',
  status           content_status not null default 'pending',
  author_id        uuid references public.profiles (id) on delete set null,
  guest_pseudonym  text,
  guest_profession profession,
  guest_email      text,
  rejection_reason text,
  reviewed_by      uuid references public.profiles (id) on delete set null,
  reviewed_at      timestamptz,
  published_at     timestamptz,
  view_count       integer not null default 0,
  created_at       timestamptz not null default now()
);

create index if not exists articles_status_idx on public.articles (status, published_at desc);

drop trigger if exists articles_moderation on public.articles;
create trigger articles_moderation
  before insert on public.articles
  for each row execute function public.force_moderation();

-- -----------------------------------------------------------------------------
-- Thematiques + ressources
-- -----------------------------------------------------------------------------
create table if not exists public.topics (
  id         uuid primary key default gen_random_uuid(),
  slug       text not null unique,
  name       text not null,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.resources (
  id               uuid primary key default gen_random_uuid(),
  title            text not null,
  description      text,
  kind             resource_kind not null default 'link',
  url              text not null,
  storage_path     text,
  topic_id         uuid references public.topics (id) on delete set null,
  status           content_status not null default 'pending',
  author_id        uuid references public.profiles (id) on delete set null,
  guest_pseudonym  text,
  guest_profession profession,
  guest_email      text,
  rejection_reason text,
  reviewed_by      uuid references public.profiles (id) on delete set null,
  reviewed_at      timestamptz,
  published_at     timestamptz,
  download_count   integer not null default 0,
  created_at       timestamptz not null default now()
);

create index if not exists resources_status_idx on public.resources (status, published_at desc);
create index if not exists resources_topic_idx on public.resources (topic_id);

drop trigger if exists resources_moderation on public.resources;
create trigger resources_moderation
  before insert on public.resources
  for each row execute function public.force_moderation();

-- -----------------------------------------------------------------------------
-- Debats
-- -----------------------------------------------------------------------------
create table if not exists public.debates (
  id               uuid primary key default gen_random_uuid(),
  slug             text not null,
  space            debate_space not null,
  question         text not null,
  context          text,
  cover_url        text,
  topic_id         uuid references public.topics (id) on delete set null,
  status           content_status not null default 'pending',
  author_id        uuid references public.profiles (id) on delete set null,
  guest_pseudonym  text,
  guest_profession profession,
  guest_email      text,
  rejection_reason text,
  reviewed_by      uuid references public.profiles (id) on delete set null,
  reviewed_at      timestamptz,
  published_at     timestamptz,
  closes_at        timestamptz,
  created_at       timestamptz not null default now(),
  unique (space, slug)
);

create index if not exists debates_status_idx on public.debates (status, published_at desc);
create index if not exists debates_topic_idx on public.debates (topic_id);

drop trigger if exists debates_moderation on public.debates;
create trigger debates_moderation
  before insert on public.debates
  for each row execute function public.force_moderation();

-- -----------------------------------------------------------------------------
-- Votes (visiteurs anonymes autorises, dedup par cookie)
-- -----------------------------------------------------------------------------
create table if not exists public.debate_votes (
  id                uuid primary key default gen_random_uuid(),
  debate_id         uuid not null references public.debates (id) on delete cascade,
  choice            vote_choice not null,
  user_id           uuid references public.profiles (id) on delete cascade,
  anon_id           text,
  voter_profession  profession,
  created_at        timestamptz not null default now(),
  constraint debate_votes_identity check (user_id is not null or anon_id is not null)
);

create unique index if not exists debate_votes_user_uniq
  on public.debate_votes (debate_id, user_id) where user_id is not null;
create unique index if not exists debate_votes_anon_uniq
  on public.debate_votes (debate_id, anon_id) where anon_id is not null;
create index if not exists debate_votes_debate_idx on public.debate_votes (debate_id);

-- -----------------------------------------------------------------------------
-- Arguments (commentaires)
-- -----------------------------------------------------------------------------
create table if not exists public.comments (
  id               uuid primary key default gen_random_uuid(),
  debate_id        uuid not null references public.debates (id) on delete cascade,
  parent_id        uuid references public.comments (id) on delete cascade,
  body             text not null,
  choice           vote_choice,
  status           content_status not null default 'pending',
  author_id        uuid references public.profiles (id) on delete set null,
  guest_pseudonym  text,
  guest_profession profession,
  guest_email      text,
  rejection_reason text,
  reviewed_by      uuid references public.profiles (id) on delete set null,
  reviewed_at      timestamptz,
  published_at     timestamptz,
  useful_count     integer not null default 0,
  created_at       timestamptz not null default now()
);

create index if not exists comments_debate_idx on public.comments (debate_id, status, created_at desc);

drop trigger if exists comments_moderation on public.comments;
create trigger comments_moderation
  before insert on public.comments
  for each row execute function public.force_moderation();

create table if not exists public.comment_reactions (
  id         uuid primary key default gen_random_uuid(),
  comment_id uuid not null references public.comments (id) on delete cascade,
  user_id    uuid references public.profiles (id) on delete cascade,
  anon_id    text,
  created_at timestamptz not null default now(),
  constraint comment_reactions_identity check (user_id is not null or anon_id is not null)
);

create unique index if not exists comment_reactions_user_uniq
  on public.comment_reactions (comment_id, user_id) where user_id is not null;
create unique index if not exists comment_reactions_anon_uniq
  on public.comment_reactions (comment_id, anon_id) where anon_id is not null;

create or replace function public.sync_useful_count()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  update public.comments c
     set useful_count = (
       select count(*) from public.comment_reactions r
        where r.comment_id = coalesce(new.comment_id, old.comment_id)
     )
   where c.id = coalesce(new.comment_id, old.comment_id);
  return coalesce(new, old);
end $$;

drop trigger if exists comment_reactions_sync on public.comment_reactions;
create trigger comment_reactions_sync
  after insert or delete on public.comment_reactions
  for each row execute function public.sync_useful_count();

-- -----------------------------------------------------------------------------
-- Journaux
-- -----------------------------------------------------------------------------
create table if not exists public.moderation_log (
  id          uuid primary key default gen_random_uuid(),
  actor_id    uuid references public.profiles (id) on delete set null,
  entity_type text not null,
  entity_id   uuid not null,
  action      text not null,
  reason      text,
  created_at  timestamptz not null default now()
);

create table if not exists public.email_log (
  id          uuid primary key default gen_random_uuid(),
  kind        text not null,
  to_email    text not null,
  status      text not null,
  provider_id text,
  error       text,
  created_at  timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- Vue : debats publies + resultats du vote
-- -----------------------------------------------------------------------------
create or replace view public.debates_with_stats as
select
  d.*,
  coalesce(v.oui, 0)   as votes_oui,
  coalesce(v.non, 0)   as votes_non,
  coalesce(v.total, 0) as votes_total,
  coalesce(c.count, 0) as comment_count
from public.debates d
left join lateral (
  select
    count(*) filter (where choice = 'oui') as oui,
    count(*) filter (where choice = 'non') as non,
    count(*)                               as total
  from public.debate_votes where debate_id = d.id
) v on true
left join lateral (
  select count(*) as count
  from public.comments
  where debate_id = d.id and status = 'approved'
) c on true;

alter view public.debates_with_stats set (security_invoker = on);

-- Compteurs de la file de moderation (badge du dashboard)
create or replace function public.pending_counts()
returns table (articles bigint, debates bigint, resources bigint, comments bigint)
language sql stable security definer set search_path = public as $$
  select
    (select count(*) from public.articles  where status = 'pending'),
    (select count(*) from public.debates   where status = 'pending'),
    (select count(*) from public.resources where status = 'pending'),
    (select count(*) from public.comments  where status = 'pending')
  where public.is_staff();
$$;

-- Statistiques publiques de la page d'accueil
create or replace function public.public_stats()
returns table (debates bigint, votes bigint, arguments bigint, resources bigint)
language sql stable security definer set search_path = public as $$
  select
    (select count(*) from public.debates   where status = 'approved'),
    (select count(*) from public.debate_votes),
    (select count(*) from public.comments  where status = 'approved'),
    (select count(*) from public.resources where status = 'approved');
$$;

-- =============================================================================
-- Row Level Security
-- =============================================================================
alter table public.profiles          enable row level security;
alter table public.articles          enable row level security;
alter table public.topics            enable row level security;
alter table public.resources         enable row level security;
alter table public.debates           enable row level security;
alter table public.debate_votes      enable row level security;
alter table public.comments          enable row level security;
alter table public.comment_reactions enable row level security;
alter table public.moderation_log    enable row level security;
alter table public.email_log         enable row level security;

-- Profils : lisibles par tous (le nom public est calcule cote applicatif)
drop policy if exists profiles_read on public.profiles;
create policy profiles_read on public.profiles for select using (true);

drop policy if exists profiles_update_own on public.profiles;
create policy profiles_update_own on public.profiles for update
  using (id = auth.uid() or public.is_admin())
  with check (id = auth.uid() or public.is_admin());

drop policy if exists profiles_delete_admin on public.profiles;
create policy profiles_delete_admin on public.profiles for delete using (public.is_admin());

-- Actualites
drop policy if exists articles_read on public.articles;
create policy articles_read on public.articles for select
  using (status = 'approved' or author_id = auth.uid() or public.is_staff());

drop policy if exists articles_insert on public.articles;
create policy articles_insert on public.articles for insert with check (true);

drop policy if exists articles_update on public.articles;
create policy articles_update on public.articles for update
  using (public.is_staff() or (author_id = auth.uid() and status = 'pending'))
  with check (public.is_staff() or (author_id = auth.uid() and status = 'pending'));

drop policy if exists articles_delete on public.articles;
create policy articles_delete on public.articles for delete using (public.is_staff());

-- Thematiques : lisibles par tous, creables par tous (rattachees a du contenu modere)
drop policy if exists topics_read on public.topics;
create policy topics_read on public.topics for select using (true);

drop policy if exists topics_insert on public.topics;
create policy topics_insert on public.topics for insert with check (true);

drop policy if exists topics_write_staff on public.topics;
create policy topics_write_staff on public.topics for update using (public.is_staff());

drop policy if exists topics_delete_staff on public.topics;
create policy topics_delete_staff on public.topics for delete using (public.is_staff());

-- Ressources
drop policy if exists resources_read on public.resources;
create policy resources_read on public.resources for select
  using (status = 'approved' or author_id = auth.uid() or public.is_staff());

drop policy if exists resources_insert on public.resources;
create policy resources_insert on public.resources for insert with check (true);

drop policy if exists resources_update on public.resources;
create policy resources_update on public.resources for update
  using (public.is_staff() or (author_id = auth.uid() and status = 'pending'))
  with check (public.is_staff() or (author_id = auth.uid() and status = 'pending'));

drop policy if exists resources_delete on public.resources;
create policy resources_delete on public.resources for delete using (public.is_staff());

-- Debats
drop policy if exists debates_read on public.debates;
create policy debates_read on public.debates for select
  using (status = 'approved' or author_id = auth.uid() or public.is_staff());

drop policy if exists debates_insert on public.debates;
create policy debates_insert on public.debates for insert with check (true);

drop policy if exists debates_update on public.debates;
create policy debates_update on public.debates for update
  using (public.is_staff() or (author_id = auth.uid() and status = 'pending'))
  with check (public.is_staff() or (author_id = auth.uid() and status = 'pending'));

drop policy if exists debates_delete on public.debates;
create policy debates_delete on public.debates for delete using (public.is_staff());

-- Votes : lecture publique (agregee), un vote par personne
drop policy if exists votes_read on public.debate_votes;
create policy votes_read on public.debate_votes for select using (true);

drop policy if exists votes_insert on public.debate_votes;
create policy votes_insert on public.debate_votes for insert
  with check (user_id is null or user_id = auth.uid());

drop policy if exists votes_update on public.debate_votes;
create policy votes_update on public.debate_votes for update
  using (user_id = auth.uid() or public.is_staff());

drop policy if exists votes_delete on public.debate_votes;
create policy votes_delete on public.debate_votes for delete
  using (user_id = auth.uid() or public.is_staff());

-- Arguments
drop policy if exists comments_read on public.comments;
create policy comments_read on public.comments for select
  using (status = 'approved' or author_id = auth.uid() or public.is_staff());

drop policy if exists comments_insert on public.comments;
create policy comments_insert on public.comments for insert with check (true);

drop policy if exists comments_update on public.comments;
create policy comments_update on public.comments for update
  using (public.is_staff() or (author_id = auth.uid() and status = 'pending'))
  with check (public.is_staff() or (author_id = auth.uid() and status = 'pending'));

drop policy if exists comments_delete on public.comments;
create policy comments_delete on public.comments for delete using (public.is_staff());

-- Reactions "utile"
drop policy if exists reactions_read on public.comment_reactions;
create policy reactions_read on public.comment_reactions for select using (true);

drop policy if exists reactions_insert on public.comment_reactions;
create policy reactions_insert on public.comment_reactions for insert
  with check (user_id is null or user_id = auth.uid());

drop policy if exists reactions_delete on public.comment_reactions;
create policy reactions_delete on public.comment_reactions for delete using (true);

-- Journaux : staff uniquement
drop policy if exists modlog_read on public.moderation_log;
create policy modlog_read on public.moderation_log for select using (public.is_staff());

drop policy if exists modlog_insert on public.moderation_log;
create policy modlog_insert on public.moderation_log for insert with check (public.is_staff());

drop policy if exists emaillog_read on public.email_log;
create policy emaillog_read on public.email_log for select using (public.is_admin());

-- =============================================================================
-- RPC applicatives
-- =============================================================================

-- Vote : un seul par personne, changeable. Gere les index uniques partiels que
-- l'upsert PostgREST ne sait pas cibler.
create or replace function public.cast_vote(
  p_debate     uuid,
  p_choice     vote_choice,
  p_anon       text default null,
  p_profession profession default null
)
returns void language plpgsql security definer set search_path = public as $$
declare
  v_user uuid := auth.uid();
begin
  if not exists (
    select 1 from public.debates
     where id = p_debate and status = 'approved'
       and (closes_at is null or closes_at > now())
  ) then
    raise exception 'debat indisponible';
  end if;

  if v_user is not null then
    insert into public.debate_votes (debate_id, choice, user_id, voter_profession)
    values (p_debate, p_choice, v_user, p_profession)
    on conflict (debate_id, user_id) where user_id is not null
    do update set choice = excluded.choice, created_at = now();
  elsif p_anon is not null and length(p_anon) between 8 and 64 then
    insert into public.debate_votes (debate_id, choice, anon_id, voter_profession)
    values (p_debate, p_choice, p_anon, p_profession)
    on conflict (debate_id, anon_id) where anon_id is not null
    do update set choice = excluded.choice, created_at = now();
  else
    raise exception 'identite de vote manquante';
  end if;
end $$;

-- Reaction "utile" : bascule on/off
create or replace function public.toggle_useful(
  p_comment uuid,
  p_anon    text default null
)
returns integer language plpgsql security definer set search_path = public as $$
declare
  v_user uuid := auth.uid();
  v_deleted int;
begin
  if v_user is not null then
    delete from public.comment_reactions
     where comment_id = p_comment and user_id = v_user;
    get diagnostics v_deleted = row_count;
    if v_deleted = 0 then
      insert into public.comment_reactions (comment_id, user_id) values (p_comment, v_user);
    end if;
  elsif p_anon is not null and length(p_anon) between 8 and 64 then
    delete from public.comment_reactions
     where comment_id = p_comment and anon_id = p_anon;
    get diagnostics v_deleted = row_count;
    if v_deleted = 0 then
      insert into public.comment_reactions (comment_id, anon_id) values (p_comment, p_anon);
    end if;
  else
    raise exception 'identite manquante';
  end if;

  return (select useful_count from public.comments where id = p_comment);
end $$;

create or replace function public.increment_article_views(p_slug text)
returns void language sql security definer set search_path = public as $$
  update public.articles set view_count = view_count + 1
   where slug = p_slug and status = 'approved';
$$;

create or replace function public.increment_resource_downloads(p_id uuid)
returns void language sql security definer set search_path = public as $$
  update public.resources set download_count = download_count + 1
   where id = p_id and status = 'approved';
$$;

-- =============================================================================
-- Storage
-- =============================================================================
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do nothing;

drop policy if exists media_public_read on storage.objects;
create policy media_public_read on storage.objects for select
  using (bucket_id = 'media');

drop policy if exists media_upload on storage.objects;
create policy media_upload on storage.objects for insert
  with check (bucket_id = 'media');

drop policy if exists media_staff_delete on storage.objects;
create policy media_staff_delete on storage.objects for delete
  using (bucket_id = 'media' and public.is_staff());

-- =============================================================================
-- Thematiques de depart
-- =============================================================================
insert into public.topics (slug, name) values
  ('tarification-2027', 'Tarification 2027'),
  ('etudes-et-donnees', 'Etudes et donnees'),
  ('revue-de-presse', 'Revue de presse'),
  ('visuels-de-campagne', 'Visuels de campagne'),
  ('modeles-de-courriers', 'Modeles de courriers'),
  ('temoignages-patients', 'Temoignages de patients')
on conflict (slug) do nothing;
