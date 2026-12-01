"use server";

import { redirect } from "next/navigation";
import { clientAdmin } from "@/lib/supabase/admin";
import { clientServeur } from "@/lib/supabase/serveur";

/** Comptes de démonstration : numéros enregistrés comme numéros de test dans Supabase (code fixe 123456). */
const DEMO = {
  restaurant: { telephone: "213550112233", nom: "Restaurant démo" },
  livreur: { telephone: "213555123456", nom: "Livreur démo" },
} as const;
const CODE_DEMO = "123456";

export type EtatDemo = { erreur?: string };

/** Crée le compte de démo s'il n'existe pas encore (et active le livreur). */
async function preparerCompte(espace: keyof typeof DEMO): Promise<string | null> {
  const admin = clientAdmin();
  const { telephone, nom } = DEMO[espace];
  const { data: profil } = await admin.from("profils").select("id, role").eq("telephone", telephone).maybeSingle();
  let id = profil?.id as string | undefined;
  if (profil && profil.role !== espace) return `Le numéro de démo ${espace} est déjà utilisé par un compte ${profil.role}.`;

  if (!id) {
    const { data, error } = await admin.auth.admin.createUser({ phone: telephone, phone_confirm: true, user_metadata: { nom, role: espace } });
    if (error || !data.user) return "Création du compte de démo impossible.";
    id = data.user.id;
    const { error: e } = await admin.from("profils").insert({ id, role: espace, telephone, nom });
    if (e) return "Création du profil de démo impossible.";
  }

  if (espace === "restaurant") {
    // Position par défaut : Alger Centre (modifiable dans Compte).
    await admin.from("restaurants").upsert(
      { id, nom, adresse: "Rue Didouche Mourad, Alger Centre", quartier: "Alger Centre", latitude: 36.7731, longitude: 3.0588 },
      { onConflict: "id", ignoreDuplicates: true },
    );
  } else {
    await admin.from("livreurs").upsert({ id, nom, scooter: "Sym Fiddle 125", active: true }, { onConflict: "id", ignoreDuplicates: true });
    await admin.from("livreurs").update({ active: true }).eq("id", id);
  }
  return null;
}

/** Entre directement dans l'espace restaurant ou livreur, sans saisir de numéro ni de code. */
export async function entrerEnDemo(espace: keyof typeof DEMO, _etat: EtatDemo): Promise<EtatDemo> {
  if (!(espace in DEMO)) return { erreur: "Espace inconnu." };
  try {
    const erreur = await preparerCompte(espace);
    if (erreur) return { erreur };
  } catch {
    return { erreur: "Configuration du serveur incomplète." };
  }

  const supabase = await clientServeur();
  await supabase.auth.signOut();
  const phone = "+" + DEMO[espace].telephone;
  const envoi = await supabase.auth.signInWithOtp({ phone, options: { shouldCreateUser: false } });
  const verif = envoi.error ? envoi : await supabase.auth.verifyOtp({ phone, token: CODE_DEMO, type: "sms" });
  if (verif.error) {
    console.error("Connexion démo impossible", verif.error.message);
    return { erreur: `Ajoutez ${DEMO[espace].telephone}=123456 aux numéros de test dans Supabase (Authentication > Phone).` };
  }
  redirect(`/${espace}`);
}
