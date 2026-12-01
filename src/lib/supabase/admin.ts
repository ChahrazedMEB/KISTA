import "server-only";
import { createClient } from "@supabase/supabase-js";
import { SUPABASE_URL } from "./env";

/** Vérifie que la clé fournie est bien une clé secrète (et non la clé publique, erreur de copie fréquente). */
function cleSecreteValide(cle: string): boolean {
  if (cle.startsWith("sb_secret_")) return true;
  if (cle.startsWith("sb_publishable_")) return false;
  // Anciennes clés JWT : le rôle doit être « service_role ».
  try {
    const charge = JSON.parse(Buffer.from(cle.split(".")[1] ?? "", "base64url").toString("utf8"));
    return charge?.role === "service_role";
  } catch {
    return false;
  }
}

/** Client avec la clé secrète : contourne les règles RLS. Uniquement côté serveur, après vérification du rôle. */
export function clientAdmin() {
  const cle = process.env.SUPABASE_SECRET_KEY;
  if (!cle) throw new Error("SUPABASE_SECRET_KEY manquante");
  if (!cleSecreteValide(cle)) throw new Error("SUPABASE_SECRET_KEY n'est pas une clé secrète (sb_secret_…)");
  if (!SUPABASE_URL) throw new Error("NEXT_PUBLIC_SUPABASE_URL manquante");
  return createClient(SUPABASE_URL, cle, { auth: { persistSession: false, autoRefreshToken: false } });
}
