-- Étape 2 : le restaurant crée, annule et note ses courses.
-- Toutes les écritures passent par ces fonctions, qui vérifient le compte connecté.

alter table public.courses
  add constraint courses_telephone_client_format check (telephone_client ~ '^213[5-7][0-9]{8}$') not valid,
  add constraint courses_montant_max check (montant_a_encaisser <= 1000000),
  add constraint courses_note_longueur check (length(note) <= 280),
  add constraint courses_adresse_longueur check (length(adresse_livraison) <= 200);

-- Crée une demande de livraison pour le restaurant connecté. Renvoie l'identifiant de la course.
create or replace function public.creer_course(
  p_adresse text,
  p_telephone_client text,
  p_montant integer default 0,
  p_note text default ''
)
returns bigint
language plpgsql security definer set search_path = ''
as $$
declare
  resto public.restaurants;
  nouvelle_id bigint;
begin
  select * into resto from public.restaurants where id = (select auth.uid());
  if resto.id is null then
    raise exception 'Réservé aux restaurants' using errcode = '42501';
  end if;
  if resto.statut <> 'actif' then
    raise exception 'Compte en standby : les demandes sont suspendues' using errcode = 'P0001';
  end if;
  if coalesce(trim(p_adresse), '') = '' then
    raise exception 'Adresse de livraison obligatoire' using errcode = '22023';
  end if;
  if coalesce(p_telephone_client, '') !~ '^213[5-7][0-9]{8}$' then
    raise exception 'Numéro du client invalide' using errcode = '22023';
  end if;
  if coalesce(p_montant, 0) < 0 then
    raise exception 'Montant invalide' using errcode = '22023';
  end if;

  insert into public.courses (restaurant_id, adresse_livraison, telephone_client, montant_a_encaisser, note)
  values (resto.id, trim(p_adresse), p_telephone_client, coalesce(p_montant, 0), trim(coalesce(p_note, '')))
  returning id into nouvelle_id;
  return nouvelle_id;
end $$;

-- Annule une course tant que le livreur ne l'a pas récupérée.
create or replace function public.annuler_course(p_course bigint)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  c public.courses;
begin
  select * into c from public.courses where id = p_course and restaurant_id = (select auth.uid()) for update;
  if c.id is null then
    raise exception 'Course introuvable' using errcode = 'P0002';
  end if;
  if c.statut not in ('recherche', 'aucun_livreur', 'attribuee') then
    raise exception 'Cette course ne peut plus être annulée' using errcode = 'P0001';
  end if;
  update public.courses set statut = 'annulee', annulee_le = now() where id = c.id;
  update public.propositions set statut = 'annulee', repondue_le = now()
   where course_id = c.id and statut = 'proposee';
end $$;

-- Relance la recherche d'un livreur quand personne n'a accepté.
create or replace function public.relancer_course(p_course bigint)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  update public.courses set statut = 'recherche'
   where id = p_course and restaurant_id = (select auth.uid()) and statut = 'aucun_livreur';
  if not found then
    raise exception 'Cette course ne peut pas être relancée' using errcode = 'P0001';
  end if;
end $$;

-- Le restaurant note le livreur (1 à 5) une fois la course livrée.
create or replace function public.noter_course(p_course bigint, p_note smallint)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if p_note not between 1 and 5 then
    raise exception 'Note entre 1 et 5' using errcode = '22023';
  end if;
  update public.courses set note_restaurant = p_note
   where id = p_course and restaurant_id = (select auth.uid()) and statut = 'livree';
  if not found then
    raise exception 'Seule une course livrée peut être notée' using errcode = 'P0001';
  end if;
end $$;

revoke execute on function public.creer_course(text, text, integer, text) from public, anon;
revoke execute on function public.annuler_course(bigint) from public, anon;
revoke execute on function public.relancer_course(bigint) from public, anon;
revoke execute on function public.noter_course(bigint, smallint) from public, anon;
grant execute on function public.creer_course(text, text, integer, text) to authenticated;
grant execute on function public.annuler_course(bigint) to authenticated;
grant execute on function public.relancer_course(bigint) to authenticated;
grant execute on function public.noter_course(bigint, smallint) to authenticated;

-- Le restaurant voit le profil (nom, téléphone) du livreur attribué à l'une de ses courses, pour pouvoir l'appeler.
create policy "profil : livreur d'une course du restaurant" on public.profils
  for select to authenticated
  using (exists (select 1 from public.courses c where c.livreur_id = profils.id and c.restaurant_id = (select auth.uid())));
