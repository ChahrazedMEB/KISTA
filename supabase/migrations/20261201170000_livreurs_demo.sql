-- Livreurs de démonstration : ils acceptent et livrent tout seuls, pour tester un restaurant sans vrais livreurs.

alter table public.livreurs
  add column if not exists adresse text not null default '',
  add column if not exists demo boolean not null default false;

-- Toutes les 5 s : les livreurs de démo acceptent les propositions (après 3 à 8 s),
-- roulent vers le restaurant, récupèrent la commande (~1 min 30) puis la livrent (~3 min plus tard).
create or replace function public.simuler_livreurs_demo()
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  pr record;
begin
  -- 1. Acceptation des propositions faites aux livreurs de démo.
  for pr in
    select p.id, p.course_id, p.livreur_id from public.propositions p
      join public.livreurs l on l.id = p.livreur_id and l.demo
     where p.statut = 'proposee' and p.expire_le > now()
       and p.proposee_le < now() - make_interval(secs => 3 + (abs(hashtext(p.id::text)) % 6))
  loop
    update public.courses set statut = 'attribuee', livreur_id = pr.livreur_id, attribuee_le = now()
     where id = pr.course_id and statut = 'recherche';
    if found then
      update public.propositions set statut = 'acceptee', repondue_le = now() where id = pr.id;
    end if;
  end loop;

  -- 2. En route vers le restaurant : le livreur se rapproche à chaque passage.
  update public.livreurs l
     set latitude = l.latitude + (r.latitude - l.latitude) * 0.15,
         longitude = l.longitude + (r.longitude - l.longitude) * 0.15
    from public.courses c join public.restaurants r on r.id = c.restaurant_id
   where c.livreur_id = l.id and l.demo and c.statut = 'attribuee'
     and r.latitude is not null and l.latitude is not null;

  -- 3. Récupération puis remise.
  update public.courses c set statut = 'recuperee', recuperee_le = now()
    from public.livreurs l
   where l.id = c.livreur_id and l.demo and c.statut = 'attribuee' and c.attribuee_le < now() - interval '90 seconds';
  update public.courses c set statut = 'livree', livree_le = now()
    from public.livreurs l
   where l.id = c.livreur_id and l.demo and c.statut = 'recuperee' and c.recuperee_le < now() - interval '3 minutes';

  -- 4. En livraison : le livreur s'éloigne un peu du restaurant ; tous gardent une position récente.
  update public.livreurs l
     set latitude = l.latitude + 0.0008 * sin(extract(epoch from now()) / 40 + hashtext(l.id::text)),
         longitude = l.longitude + 0.0008 * cos(extract(epoch from now()) / 40 + hashtext(l.id::text))
    from public.courses c
   where c.livreur_id = l.id and l.demo and c.statut = 'recuperee' and l.latitude is not null;
  update public.livreurs set position_le = now() where demo and active;
end $$;

revoke execute on function public.simuler_livreurs_demo() from public, anon, authenticated;

select cron.schedule('simuler-livreurs-demo', '5 seconds', 'select public.simuler_livreurs_demo()');
