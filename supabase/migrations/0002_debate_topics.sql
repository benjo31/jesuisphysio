-- -----------------------------------------------------------------------------
-- Thematique des debats
-- Ajoute une thematique optionnelle aux debats (memes topics que les ressources)
-- afin de proposer, dans la barre laterale d'un debat, les ressources partageant
-- la meme thematique.
-- -----------------------------------------------------------------------------

alter table public.debates
  add column if not exists topic_id uuid references public.topics (id) on delete set null;

create index if not exists debates_topic_idx on public.debates (topic_id);

-- La vue reprend `d.*` : il faut la recreer pour que la nouvelle colonne
-- topic_id soit exposee (CREATE OR REPLACE VIEW refuse un changement de
-- structure). On la reconstruit a l'identique puis on retablit security_invoker.
drop view if exists public.debates_with_stats;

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
