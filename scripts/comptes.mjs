// Outils de création de comptes, utilisés par creer-admin.mjs et demo.mjs.
import { createClient } from "@supabase/supabase-js";

export function client() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const cle = process.env.SUPABASE_SECRET_KEY;
  if (!url || !cle) {
    console.error("NEXT_PUBLIC_SUPABASE_URL et SUPABASE_SECRET_KEY sont nécessaires (fichier .env.local).");
    process.exit(1);
  }
  return createClient(url, cle, { auth: { persistSession: false, autoRefreshToken: false } });
}

export function normaliser(saisie) {
  let d = String(saisie).replace(/\D/g, "");
  if (d.startsWith("00213")) d = d.slice(2);
  if (d.startsWith("213")) d = "0" + d.slice(3);
  if (!/^0[5-7]\d{8}$/.test(d)) throw new Error(`Numéro invalide : ${saisie}`);
  return "213" + d.slice(1);
}

/** Crée (ou retrouve) un compte et son profil. Renvoie l'id. */
export async function compte(sb, role, nom, saisieTel) {
  const tel = normaliser(saisieTel);
  const { data: existant } = await sb.from("profils").select("id, role").eq("telephone", tel).maybeSingle();
  if (existant) {
    if (existant.role !== role) throw new Error(`${saisieTel} est déjà un compte ${existant.role}`);
    return existant.id;
  }
  const { data, error } = await sb.auth.admin.createUser({ phone: tel, phone_confirm: true, user_metadata: { nom, role } });
  if (error) throw error;
  const { error: e2 } = await sb.from("profils").insert({ id: data.user.id, role, telephone: tel, nom });
  if (e2) throw e2;
  return data.user.id;
}
