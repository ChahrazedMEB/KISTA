import "server-only";
import { createClient } from "@supabase/supabase-js";
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_SECRET_KEY, SUPABASE_URL } from "./env";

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

/** Client avec la clé secrète : contourne les règles RLS. Uniquement côté serveur, après vérification du rôle.
 *  Les messages d'erreur sont des codes sans secret, affichés pour aider à corriger les réglages Vercel. */
export function clientAdmin() {
  const cle = SUPABASE_SECRET_KEY;
  if (!cle) throw new Error("CLE_ABSENTE");
  if (SUPABASE_PUBLISHABLE_KEY.startsWith("sb_secret_")) throw new Error("CLES_INVERSEES");
  if (!cleSecreteValide(cle)) throw new Error(cle.startsWith("sb_publishable_") ? "CLE_PUBLIQUE" : "CLE_FORMAT");
  if (!/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(SUPABASE_URL)) throw new Error("URL_INVALIDE");
  return createClient(SUPABASE_URL, cle, { auth: { persistSession: false, autoRefreshToken: false } });
}
