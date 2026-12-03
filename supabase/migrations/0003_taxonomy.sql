-- 0003 : refonte des etiquettes (themes groupes + multi-selection),
-- type de contenu, et 4e espace de debat « Patient ».
--
-- A lancer une seule fois dans le SQL editor Supabase. Ordre important :
-- la valeur d'enum 'patient' est ajoutee avant tout le reste et n'est
-- utilisee par aucune autre instruction de ce fichier.

-- 1. Nouvel espace de debat -------------------------------------------------
alter type debate_space add value if not exists 'patient';

-- 2. Groupement des thematiques ---------------------------------------------
alter table public.topics
  add column if not exists theme_group text not null default 'autres',
  add column if not exists blurb       text,
  add column if not exists sort        integer not null default 100;

create index if not exists topics_group_idx on public.topics (theme_group, sort);

-- 3. Seed des 13 themes predefinis (re-jouable) -----------------------------
insert into public.topics (slug, name, theme_group, blurb, sort) values
  ('organisation-des-associations', 'Organisation des associations', 'association',
    'Fonctionnement des associations, instances, elections, regions et evolutions organisationnelles.', 1),
  ('vie-associative', 'Vie associative', 'association',
    'Projets, evenements, reseaux et engagement des membres.', 2),
  ('promotion-de-la-profession', 'Promotion de la profession', 'association',
    'Actions visant a valoriser, defendre et renforcer la visibilite de la physiotherapie et de ses professionnels.', 3),
  ('conditions-d-exercice', 'Conditions d''exercice', 'profession',
    'Salaires, carriere, conditions de travail et evolution professionnelle.', 4),
  ('formation', 'Formation', 'profession',
    'Formation initiale, specialisee et continue.', 5),
  ('recherche-et-innovation', 'Recherche et innovation', 'profession',
    'Recherche clinique, technologies, donnees de sante et innovation.', 6),
  ('domaine-et-contexte-clinique', 'Domaine et contexte clinique', 'profession',
    'Specialites cliniques, populations de patients et milieux de pratique (cabinet, hopital, EMS, domicile, etc.).', 7),
  ('acces-et-parcours-de-soins', 'Acces et parcours de soins', 'patient',
    'Disponibilite, accessibilite, coordination et continuite des soins.', 8),
  ('qualite-et-experience-patient', 'Qualite et experience patient', 'patient',
    'Qualite, securite, satisfaction et participation des patients.', 9),
  ('politique-de-sante', 'Politique de sante', 'sante',
    'Reformes, reglementations et place de la physiotherapie dans le systeme de sante.', 10),
  ('financement', 'Financement', 'sante',
    'Tarifs, remboursements, assurances et financement des prestations.', 11),
  ('sante-publique', 'Sante publique', 'sante',
    'Prevention, vieillissement, activite physique et enjeux de sante de la population.', 12),
  ('durabilite-du-systeme', 'Durabilite du systeme', 'sante',
    'Maitrise des couts, efficience, numerisation et transformation du systeme de sante.', 13)
on conflict (slug) do update set
  name        = excluded.name,
  theme_group = excluded.theme_group,
  blurb       = excluded.blurb,
  sort        = excluded.sort;

-- 4. Type de contenu (actualites + ressources) ------------------------------
do $$ begin
  create type content_type as enum
    ('revue_presse', 'etude_donnees', 'ressource', 'communication', 'discussion');
exception when duplicate_object then null;
end $$;

alter table public.articles  add column if not exists content_type content_type;
alter table public.resources add column if not exists content_type content_type;

-- 5. Etiquettes multiples (tableau d'ids) -----------------------------------
alter table public.articles  add column if not exists topic_ids uuid[] not null default '{}';
alter table public.resources add column if not exists topic_ids uuid[] not null default '{}';
alter table public.debates   add column if not exists topic_ids uuid[] not null default '{}';

create index if not exists articles_topics_idx  on public.articles  using gin (topic_ids);
create index if not exists resources_topics_idx on public.resources using gin (topic_ids);
create index if not exists debates_topics_idx   on public.debates   using gin (topic_ids);

-- 6. Reprise de l'ancienne thematique unique --------------------------------
update public.resources set topic_ids = array[topic_id] where topic_id is not null and topic_ids = '{}';
update public.debates   set topic_ids = array[topic_id] where topic_id is not null and topic_ids = '{}';

-- 7. Suppression de topic_id + recreation de la vue -------------------------
drop view if exists public.debates_with_stats;

drop index if exists public.resources_topic_idx;
drop index if exists public.debates_topic_idx;
alter table public.resources drop column if exists topic_id;
alter table public.debates   drop column if exists topic_id;

create view public.debates_with_stats as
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
