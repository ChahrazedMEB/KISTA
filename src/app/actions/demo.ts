"use server";

import { randomBytes } from "node:crypto";
import { redirect } from "next/navigation";
import { clientAdmin } from "@/lib/supabase/admin";
import { clientServeur } from "@/lib/supabase/serveur";

/** Comptes de démonstration (aussi utilisables avec le code fixe 123456, numéros de test Supabase). */
const DEMO = {
  restaurant: { telephone: "213550112233", nom: "Restaurant démo" },
  livreur: { telephone: "213555123456", nom: "Livreur démo" },
} as const;

export type EtatDemo = { erreur?: string };

/** Crée le compte de démo s'il n'existe pas encore (et active le livreur). */
async function preparerCompte(espace: keyof typeof DEMO): Promise<{ erreur: string } | { id: string }> {
  const admin = clientAdmin();
  const { telephone, nom } = DEMO[espace];
  const { data: profil } = await admin.from("profils").select("id, role").eq("telephone", telephone).maybeSingle();
  let id = profil?.id as string | undefined;
  if (profil && profil.role !== espace) return { erreur: `Le numéro de démo ${espace} est déjà utilisé par un compte ${profil.role}.` };

  if (!id) {
    const { data, error } = await admin.auth.admin.createUser({ phone: telephone, phone_confirm: true, user_metadata: { nom, role: espace } });
    if (error || !data.user) return { erreur: "Création du compte de démo impossible." };
    id = data.user.id;
    const { error: e } = await admin.from("profils").insert({ id, role: espace, telephone, nom });
    if (e) return { erreur: "Création du profil de démo impossible." };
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
  return { id };
}

/** Ouvre la session du compte de démo de l'espace. Renvoie un message d'erreur, ou null si tout va bien. */
async function ouvrirSessionDemo(espace: keyof typeof DEMO): Promise<string | null> {
  if (!(espace in DEMO)) return "Espace inconnu.";
  // Mot de passe temporaire, renouvelé à chaque entrée : évite la limite d'envoi de codes SMS.
  const motDePasse = randomBytes(24).toString("base64url");
  try {
    const compte = await preparerCompte(espace);
    if ("erreur" in compte) return compte.erreur;
    const { error } = await clientAdmin().auth.admin.updateUserById(compte.id, { password: motDePasse });
    if (error) return "Préparation du compte de démo impossible.";
  } catch {
    return "Configuration du serveur incomplète.";
  }
  const supabase = await clientServeur();
  await supabase.auth.signOut();
  const { error } = await supabase.auth.signInWithPassword({ phone: "+" + DEMO[espace].telephone, password: motDePasse });
  if (error) {
    console.error("Connexion démo impossible", error.message);
    return "Connexion au compte de démo impossible.";
  }
  return null;
}

/** Entre directement dans l'espace restaurant ou livreur, sans saisir de numéro ni de code. */
export async function entrerEnDemo(espace: keyof typeof DEMO, _etat: EtatDemo): Promise<EtatDemo> {
  const erreur = await ouvrirSessionDemo(espace);
  if (erreur) return { erreur };
  redirect(`/${espace}`);
}

/** Menu de démo : va sur un écran d'un autre espace en changeant de compte de démo. */
export async function allerEnDemo(espace: keyof typeof DEMO, chemin: string) {
  const erreur = await ouvrirSessionDemo(espace);
  if (erreur) redirect(`/?erreur=${encodeURIComponent(erreur)}`);
  redirect(chemin.startsWith(`/${espace}`) ? chemin : `/${espace}`);
}
