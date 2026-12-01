-- Étape 4 : positions GPS et attribution au livreur le plus proche du restaurant.

-- Distance à vol d'oiseau en kilomètres (formule de haversine).
create or replace function public.distance_km(lat1 double precision, lng1 double precision, lat2 double precision, lng2 double precision)
returns double precision
language sql immutable parallel safe set search_path = ''
as $$
  select 2 * 6371 * asin(sqrt(
    power(sin(radians(lat2 - lat1) / 2), 2)
    + cos(radians(lat1)) * cos(radians(lat2)) * power(sin(radians(lng2 - lng1) / 2), 2)
  ))
$$;

-- Le livreur connecté envoie sa position (toutes les ~15 s quand l'app est ouverte).
create or replace function public.maj_ma_position(p_lat double precision, p_lng double precision)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if p_lat is null or p_lng is null or p_lat not between -90 and 90 or p_lng not between -180 and 180 then
    raise exception 'Position invalide' using errcode = '22023';
  end if;
  update public.livreurs set latitude = p_lat, longitude = p_lng, position_le = now()
   where id = (select auth.uid()) and active;
end $$;

-- Le restaurant connecté enregistre sa position (bouton dans « Compte », une fois sur place).
create or replace function public.enregistrer_position_restaurant(p_lat double precision, p_lng double precision)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if p_lat is null or p_lng is null or p_lat not between -90 and 90 or p_lng not between -180 and 180 then
    raise exception 'Position invalide' using errcode = '22023';
  end if;
  update public.restaurants set latitude = p_lat, longitude = p_lng where id = (select auth.uid());
  if not found then
    raise exception 'Réservé aux restaurants' using errcode = '42501';
  end if;
end $$;

-- Attribution : même règle qu'à l'étape 3, mais le livreur le plus proche du restaurant passe en premier.
-- Un livreur sans position récente (moins de 10 minutes) passe après ceux qui en ont une ;
-- à égalité (ou si le restaurant n'a pas de position), on garde le tour de rôle.
create or replace function public.avancer_attributions()
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  c record;
  suivant uuid;
begin
  perform pg_advisory_xact_lock(hashtext('avancer_attributions'));

  update public.propositions p set statut = 'expiree', repondue_le = now()
   where p.statut = 'proposee'
     and (p.expire_le < now()
          or not exists (select 1 from public.livreurs l where l.id = p.livreur_id and l.active and l.disponibilite = 'actif'));

  for c in
    select co.id, co.recherche_depuis, r.latitude as r_lat, r.longitude as r_lng
      from public.courses co join public.restaurants r on r.id = co.restaurant_id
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
     order by
       case when c.r_lat is not null and l.latitude is not null and l.position_le > now() - interval '10 minutes'
            then public.distance_km(c.r_lat, c.r_lng, l.latitude, l.longitude) end asc nulls last,
       (select max(p.proposee_le) from public.propositions p where p.livreur_id = l.id) asc nulls first,
       l.cree_le
     limit 1;

    if suivant is not null then
      insert into public.propositions (course_id, livreur_id) values (c.id, suivant);
    else
      update public.courses set statut = 'aucun_livreur' where id = c.id;
    end if;
  end loop;
end $$;

revoke execute on function public.maj_ma_position(double precision, double precision) from public, anon;
revoke execute on function public.enregistrer_position_restaurant(double precision, double precision) from public, anon;
grant execute on function public.maj_ma_position(double precision, double precision) to authenticated;
grant execute on function public.enregistrer_position_restaurant(double precision, double precision) to authenticated;
