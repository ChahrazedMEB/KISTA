-- Étape 3 : attribution des courses aux livreurs et déroulé de la course côté livreur.
--
-- Règle d'attribution (première version) : la course est proposée à un seul livreur à la fois,
-- parmi les livreurs activés, « actifs », sans course en cours et sans autre proposition en attente.
-- Il a 20 secondes pour accepter. Après un refus ou 20 s sans réponse, elle passe au suivant.
-- Ordre : le livreur qui a reçu une proposition il y a le plus longtemps passe en premier (tour de rôle).
-- L'étape 4 ajoutera la distance (livreur le plus proche).

-- Début de la recherche en cours (remis à zéro quand le restaurant relance).
alter table public.courses add column recherche_depuis timestamptz not null default now();

-- Fait avancer toutes les recherches : expire les propositions dépassées et propose au livreur suivant.
-- Sans effet si rien n'a changé : peut être appelée aussi souvent que nécessaire.
create or replace function public.avancer_attributions()
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  c record;
  suivant uuid;
begin
  -- Une seule exécution à la fois.
  perform pg_advisory_xact_lock(hashtext('avancer_attributions'));

  -- 1. Propositions expirées, ou dont le livreur n'est plus disponible (pause, désactivé).
  update public.propositions p set statut = 'expiree', repondue_le = now()
   where p.statut = 'proposee'
     and (p.expire_le < now()
          or not exists (select 1 from public.livreurs l where l.id = p.livreur_id and l.active and l.disponibilite = 'actif'));

  -- 2. Chaque course en recherche sans proposition en attente : livreur suivant, ou « aucun livreur ».
  for c in
    select co.id, co.recherche_depuis from public.courses co
     where co.statut = 'recherche'
       and not exists (select 1 from public.propositions p where p.course_id = co.id and p.statut = 'proposee')
     order by co.cree_le
  loop
    select l.id into suivant
      from public.livreurs l
     where l.active and l.disponibilite = 'actif'
       and not exists (select 1 from public.courses x where x.livreur_id = l.id and x.statut in ('attribuee', 'recuperee'))
       and not exists (select 1 from public.propositions p where p.livreur_id = l.id and p.statut = 'proposee')
       and not exists (select 1 from public.propositions p where p.livreur_id = l.id and p.course_id = c.id and p.proposee_le >= c.recherche_depuis)
     order by (select max(p.proposee_le) from public.propositions p where p.livreur_id = l.id) asc nulls first, l.cree_le
     limit 1;

    if suivant is not null then
      insert into public.propositions (course_id, livreur_id) values (c.id, suivant);
    else
      update public.courses set statut = 'aucun_livreur' where id = c.id;
    end if;
  end loop;
end $$;

-- ---------------------------------------------------------------------------
-- Actions du livreur connecté
-- ---------------------------------------------------------------------------
create or replace function public.accepter_proposition(p_proposition bigint)
returns bigint
language plpgsql security definer set search_path = ''
as $$
declare
  pr public.propositions;
begin
  select * into pr from public.propositions where id = p_proposition and livreur_id = (select auth.uid()) for update;
  if pr.id is null then
    raise exception 'Proposition introuvable' using errcode = 'P0002';
  end if;
  if pr.statut <> 'proposee' or pr.expire_le < now() then
    raise exception 'Cette demande a expiré' using errcode = 'P0001';
  end if;
  update public.propositions set statut = 'acceptee', repondue_le = now() where id = pr.id;
  update public.courses set statut = 'attribuee', livreur_id = pr.livreur_id, attribuee_le = now()
   where id = pr.course_id and statut = 'recherche';
  if not found then
    raise exception 'Cette demande n''est plus disponible' using errcode = 'P0001';
  end if;
  return pr.course_id;
end $$;

create or replace function public.refuser_proposition(p_proposition bigint, p_motif text)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  update public.propositions set statut = 'refusee', repondue_le = now(), motif_refus = left(coalesce(p_motif, ''), 100)
   where id = p_proposition and livreur_id = (select auth.uid()) and statut = 'proposee';
  perform public.avancer_attributions();
end $$;

-- Le livreur confirme avoir récupéré la commande au restaurant.
create or replace function public.valider_recuperation(p_course bigint)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  update public.courses set statut = 'recuperee', recuperee_le = now()
   where id = p_course and livreur_id = (select auth.uid()) and statut = 'attribuee';
  if not found then
    raise exception 'Cette course ne peut pas être marquée récupérée' using errcode = 'P0001';
  end if;
end $$;

-- Le livreur confirme la remise en main propre au client : la course est payée.
create or replace function public.valider_remise(p_course bigint)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  update public.courses set statut = 'livree', livree_le = now()
   where id = p_course and livreur_id = (select auth.uid()) and statut = 'recuperee';
  if not found then
    raise exception 'La récupération doit être validée avant la remise' using errcode = 'P0001';
  end if;
end $$;

-- ---------------------------------------------------------------------------
-- Les fonctions de l'étape 2 déclenchent maintenant l'attribution
-- ---------------------------------------------------------------------------
create or replace function public.relancer_course(p_course bigint)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  update public.courses set statut = 'recherche', recherche_depuis = now()
   where id = p_course and restaurant_id = (select auth.uid()) and statut = 'aucun_livreur';
  if not found then
    raise exception 'Cette course ne peut pas être relancée' using errcode = 'P0001';
  end if;
  perform public.avancer_attributions();
end $$;

-- Le livreur qui passe en pause libère aussitôt sa proposition en attente.
create or replace function public.changer_ma_disponibilite(nouvelle public.disponibilite_livreur)
returns public.disponibilite_livreur
language plpgsql security definer set search_path = ''
as $$
declare
  ok boolean;
begin
  update public.livreurs set disponibilite = nouvelle
   where id = (select auth.uid()) and active
  returning true into ok;
  if ok is null then
    raise exception 'Compte livreur non activé' using errcode = 'P0001';
  end if;
  perform public.avancer_attributions();
  return nouvelle;
end $$;

-- Déclencheur : une nouvelle course part tout de suite en recherche.
create or replace function public.apres_creation_course()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  perform public.avancer_attributions();
  return null;
end $$;

create trigger courses_attribution_initiale
  after insert on public.courses
  for each statement execute function public.apres_creation_course();

-- ---------------------------------------------------------------------------
-- Droits
-- ---------------------------------------------------------------------------
revoke execute on function public.apres_creation_course() from public, anon, authenticated;
revoke execute on function public.avancer_attributions() from public, anon;
revoke execute on function public.accepter_proposition(bigint) from public, anon;
revoke execute on function public.refuser_proposition(bigint, text) from public, anon;
revoke execute on function public.valider_recuperation(bigint) from public, anon;
revoke execute on function public.valider_remise(bigint) from public, anon;
grant execute on function public.avancer_attributions() to authenticated;
grant execute on function public.accepter_proposition(bigint) to authenticated;
grant execute on function public.refuser_proposition(bigint, text) to authenticated;
grant execute on function public.valider_recuperation(bigint) to authenticated;
grant execute on function public.valider_remise(bigint) to authenticated;

-- Le livreur voit le profil (nom, téléphone) du restaurant d'une course qui lui est proposée ou attribuée.
create policy "profil : restaurant d'une course du livreur" on public.profils
  for select to authenticated
  using (
    exists (select 1 from public.courses c where c.restaurant_id = profils.id and c.livreur_id = (select auth.uid()))
    or exists (
      select 1 from public.propositions p join public.courses c on c.id = p.course_id
       where c.restaurant_id = profils.id and p.livreur_id = (select auth.uid())
    )
  );

-- Expiration des propositions toutes les 5 secondes, même si personne n'a l'application ouverte.
create extension if not exists pg_cron;
select cron.schedule('avancer-attributions', '5 seconds', 'select public.avancer_attributions()');
