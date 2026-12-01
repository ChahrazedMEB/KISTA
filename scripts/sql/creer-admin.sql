-- Crée le compte administrateur, à exécuter une fois dans Supabase > SQL Editor.
-- Remplacez les deux valeurs ci-dessous avant de cliquer sur « Run ».
do $$
declare
  v_telephone text := '0550000000';   -- numéro de l'admin, 10 chiffres
  v_nom text := 'Prénom Nom';         -- nom affiché
  tel text;
  uid uuid := gen_random_uuid();
begin
  tel := regexp_replace(v_telephone, '\D', '', 'g');
  if tel ~ '^0[5-7][0-9]{8}$' then tel := '213' || substr(tel, 2); end if;
  if tel !~ '^213[5-7][0-9]{8}$' then raise exception 'Numéro invalide : %', v_telephone; end if;
  if exists (select 1 from public.profils where telephone = tel) then
    raise notice 'Ce numéro a déjà un compte.'; return;
  end if;

  insert into auth.users (instance_id, id, aud, role, phone, phone_confirmed_at, raw_app_meta_data, raw_user_meta_data,
                          created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change,
                          phone_change, phone_change_token, email_change_token_current, reauthentication_token)
  values ('00000000-0000-0000-0000-000000000000', uid, 'authenticated', 'authenticated', tel, now(),
          '{"provider":"phone","providers":["phone"]}', jsonb_build_object('nom', v_nom, 'role', 'admin'),
          now(), now(), '', '', '', '', '', '', '', '');
  insert into auth.identities (provider_id, user_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
  values (uid::text, uid, jsonb_build_object('sub', uid::text, 'phone', tel, 'phone_verified', true), 'phone', now(), now(), now());
  insert into public.profils (id, role, telephone, nom) values (uid, 'admin', tel, v_nom);
  raise notice 'Compte admin créé pour %', tel;
end $$;
