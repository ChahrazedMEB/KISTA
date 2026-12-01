-- Schéma initial : comptes (admin, restaurant, livreur), courses et propositions de course.
-- Les comptes sont créés par l'admin depuis le back-office (aucune inscription libre).

create extension if not exists pgcrypto with schema extensions;

-- ---------------------------------------------------------------------------
-- Types
-- ---------------------------------------------------------------------------
create type public.role_utilisateur as enum ('admin', 'restaurant', 'livreur');
create type public.statut_restaurant as enum ('actif', 'standby');
create type public.disponibilite_livreur as enum ('actif', 'pause');
create type public.statut_course as enum (
  'recherche',      -- demande envoyée, l'algorithme cherche un livreur
  'aucun_livreur',  -- personne n'a accepté
  'attribuee',      -- un livreur a accepté et va au restaurant
  'recuperee',      -- le livreur a validé la récupération
  'livree',         -- le livreur a validé la remise en main propre
  'annulee'
);
create type public.statut_proposition as enum ('proposee', 'acceptee', 'refusee', 'expiree', 'annulee');

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

-- Un profil par compte (lié à auth.users). Le téléphone est stocké au format 213XXXXXXXXX.
create table public.profils (
  id uuid primary key references auth.users (id) on delete cascade,
  role public.role_utilisateur not null,
  telephone text not null unique check (telephone ~ '^213[5-7][0-9]{8}$'),
  nom text not null check (length(trim(nom)) > 0),
  cree_le timestamptz not null default now()
);

create table public.restaurants (
  id uuid primary key references public.profils (id) on delete cascade,
  nom text not null,
  adresse text not null default '',
  quartier text not null default '',
  formule text not null default 'Quartier',
  statut public.statut_restaurant not null default 'actif',
  conseiller_nom text not null default '',
  conseiller_telephone text not null default '',
  latitude double precision,
  longitude double precision,
  cree_le timestamptz not null default now()
);

create table public.livreurs (
  id uuid primary key references public.profils (id) on delete cascade,
  nom text not null,
  active boolean not null default false,          -- compte activé par l'admin
  disponibilite public.disponibilite_livreur not null default 'pause',
  scooter text not null default '',
  latitude double precision,
  longitude double precision,
  position_le timestamptz,
  cree_le timestamptz not null default now()
);

create table public.courses (
  id bigint generated always as identity primary key,
  restaurant_id uuid not null references public.restaurants (id) on delete restrict,
  livreur_id uuid references public.livreurs (id) on delete set null,
  statut public.statut_course not null default 'recherche',
  adresse_livraison text not null check (length(trim(adresse_livraison)) > 0),
  telephone_client text not null default '',
  montant_a_encaisser integer not null default 0 check (montant_a_encaisser >= 0),
  note text not null default '',
  remuneration_livreur integer not null default 300 check (remuneration_livreur >= 0),
  jeton_suivi text not null unique default encode(extensions.gen_random_bytes(12), 'hex'),
  note_restaurant smallint check (note_restaurant between 1 and 5),
  cree_le timestamptz not null default now(),
  attribuee_le timestamptz,
  recuperee_le timestamptz,
  livree_le timestamptz,
  annulee_le timestamptz
);
create index courses_restaurant_idx on public.courses (restaurant_id, cree_le desc);
create index courses_livreur_idx on public.courses (livreur_id, cree_le desc);
create index courses_statut_idx on public.courses (statut);

-- Chaque proposition faite à un livreur (acceptée, refusée ou expirée après 20 s).
create table public.propositions (
  id bigint generated always as identity primary key,
  course_id bigint not null references public.courses (id) on delete cascade,
  livreur_id uuid not null references public.livreurs (id) on delete cascade,
  statut public.statut_proposition not null default 'proposee',
  motif_refus text,
  proposee_le timestamptz not null default now(),
  expire_le timestamptz not null default now() + interval '20 seconds',
  repondue_le timestamptz
);
create index propositions_course_idx on public.propositions (course_id);
create index propositions_livreur_idx on public.propositions (livreur_id, proposee_le desc);
-- Un livreur ne peut avoir qu'une proposition en attente à la fois.
create unique index propositions_une_en_attente on public.propositions (livreur_id) where statut = 'proposee';

-- ---------------------------------------------------------------------------
-- Fonctions utilitaires pour les règles d'accès
-- ---------------------------------------------------------------------------
create or replace function public.mon_role()
returns public.role_utilisateur
language sql stable security definer set search_path = ''
as $$ select role from public.profils where id = (select auth.uid()) $$;

create or replace function public.est_admin()
returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.profils where id = (select auth.uid()) and role = 'admin') $$;

-- Le livreur connecté change sa disponibilité (actif / en pause). Refusé si le compte n'est pas activé.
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
  return nouvelle;
end $$;

revoke execute on function public.changer_ma_disponibilite(public.disponibilite_livreur) from public, anon;
grant execute on function public.changer_ma_disponibilite(public.disponibilite_livreur) to authenticated;

-- ---------------------------------------------------------------------------
-- Règles d'accès (RLS). Les écritures de l'admin passent par le serveur (clé secrète).
-- ---------------------------------------------------------------------------
alter table public.profils enable row level security;
alter table public.restaurants enable row level security;
alter table public.livreurs enable row level security;
alter table public.courses enable row level security;
alter table public.propositions enable row level security;

create policy "profil : soi-même ou admin" on public.profils
  for select to authenticated
  using (id = (select auth.uid()) or (select public.est_admin()));

create policy "restaurant : soi-même, admin, ou livreur concerné" on public.restaurants
  for select to authenticated
  using (
    id = (select auth.uid())
    or (select public.est_admin())
    or exists (select 1 from public.courses c where c.restaurant_id = restaurants.id and c.livreur_id = (select auth.uid()))
    or exists (
      select 1 from public.propositions p join public.courses c on c.id = p.course_id
       where c.restaurant_id = restaurants.id and p.livreur_id = (select auth.uid())
    )
  );

create policy "livreur : soi-même, admin, ou restaurant servi" on public.livreurs
  for select to authenticated
  using (
    id = (select auth.uid())
    or (select public.est_admin())
    or exists (select 1 from public.courses c where c.livreur_id = livreurs.id and c.restaurant_id = (select auth.uid()))
  );

create policy "course : restaurant, livreur attribué ou proposé, admin" on public.courses
  for select to authenticated
  using (
    restaurant_id = (select auth.uid())
    or livreur_id = (select auth.uid())
    or (select public.est_admin())
    or exists (select 1 from public.propositions p where p.course_id = courses.id and p.livreur_id = (select auth.uid()))
  );

create policy "proposition : livreur concerné ou admin" on public.propositions
  for select to authenticated
  using (livreur_id = (select auth.uid()) or (select public.est_admin()));
