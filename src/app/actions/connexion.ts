"use server";

import { redirect } from "next/navigation";
import type { Espace } from "@/lib/session";
import { clientAdmin } from "@/lib/supabase/admin";
import { clientServeur } from "@/lib/supabase/serveur";
import { normaliserTelephone } from "@/lib/telephone";

export type EtatConnexion = { etape: "telephone" | "code"; telephone?: string; erreur?: string; renvoye?: boolean };

const ESPACES: Espace[] = ["restaurant", "livreur", "admin"];

const MESSAGES_INCONNU: Record<Espace, string> = {
  restaurant: "Ce numéro n'est associé à aucun restaurant. Contactez votre conseiller.",
  livreur: "Ce numéro n'est associé à aucun compte livreur.",
  admin: "Ce numéro n'a pas accès au back-office.",
};

/** Point d'entrée unique du formulaire de connexion (champ « intention »). */
export async function connexion(espace: Espace, etat: EtatConnexion, form: FormData): Promise<EtatConnexion> {
  const intention = String(form.get("intention") ?? "");
  if (intention === "modifier") return { etape: "telephone", telephone: etat.telephone };
  if (intention === "verifier") return verifierCode(espace, etat, form);
  return demanderCode(espace, etat, form);
}

/** Étape 1 : vérifie que le numéro correspond à un compte de cet espace, puis envoie le code SMS. */
async function demanderCode(espace: Espace, _etat: EtatConnexion, form: FormData): Promise<EtatConnexion> {
  if (!ESPACES.includes(espace)) return { etape: "telephone", erreur: "Espace inconnu." };
  const saisie = String(form.get("telephone") ?? "");
  const tel = normaliserTelephone(saisie);
  if (!tel) return { etape: "telephone", telephone: saisie, erreur: "Saisissez un numéro à 10 chiffres, par exemple 0550 11 22 33." };

  const CONFIG = "Connexion impossible : configuration du serveur incomplète (clés Supabase). Contactez l'administrateur.";
  let admin;
  try {
    admin = clientAdmin();
  } catch (e) {
    const code = e instanceof Error ? e.message : "INCONNU";
    console.error("Configuration Supabase invalide", code);
    return { etape: "telephone", telephone: saisie, erreur: `${CONFIG} (${code})` };
  }
  const { data: profil, error: errProfil } = await admin.from("profils").select("id, role").eq("telephone", tel).maybeSingle();
  if (errProfil) {
    // Le plus souvent : clé secrète ou URL Supabase incorrecte dans les variables d'environnement.
    console.error("Lecture des profils impossible", errProfil.message);
    return { etape: "telephone", telephone: saisie, erreur: `${CONFIG} (LECTURE : ${errProfil.message.slice(0, 80)})` };
  }
  if (!profil || profil.role !== espace) return { etape: "telephone", telephone: saisie, erreur: MESSAGES_INCONNU[espace] };

  if (espace === "livreur") {
    const { data: liv } = await admin.from("livreurs").select("active").eq("id", profil.id).maybeSingle();
    if (!liv?.active) {
      return { etape: "telephone", telephone: saisie, erreur: "Votre compte n'est pas encore activé. Contactez votre responsable." };
    }
  }

  const supabase = await clientServeur();
  const { error } = await supabase.auth.signInWithOtp({ phone: "+" + tel, options: { shouldCreateUser: false } });
  if (error) {
    console.error("Envoi du code SMS impossible", error.message);
    return { etape: "telephone", telephone: saisie, erreur: "Le code n'a pas pu être envoyé. Réessayez dans quelques instants." };
  }
  return { etape: "code", telephone: tel, renvoye: form.get("intention") === "renvoyer" };
}

/** Étape 2 : vérifie le code reçu par SMS et ouvre la session. */
async function verifierCode(espace: Espace, etat: EtatConnexion, form: FormData): Promise<EtatConnexion> {
  const tel = normaliserTelephone(String(form.get("telephone") ?? ""));
  const code = String(form.get("code") ?? "").replace(/\D/g, "");
  if (!tel) return { etape: "telephone", erreur: "Numéro invalide, recommencez." };
  if (code.length !== 6) return { ...etat, etape: "code", telephone: tel, erreur: "Le code contient 6 chiffres.", renvoye: false };

  const supabase = await clientServeur();
  const { data, error } = await supabase.auth.verifyOtp({ phone: "+" + tel, token: code, type: "sms" });
  if (error || !data.user) return { etape: "code", telephone: tel, erreur: "Code incorrect ou expiré." };

  const { data: profil } = await supabase.from("profils").select("role").eq("id", data.user.id).maybeSingle();
  if (profil?.role !== espace) {
    await supabase.auth.signOut();
    return { etape: "telephone", erreur: MESSAGES_INCONNU[espace] };
  }
  redirect(`/${espace}`);
}

export async function seDeconnecter(espace: Espace) {
  const supabase = await clientServeur();
  await supabase.auth.signOut();
  redirect(ESPACES.includes(espace) ? `/${espace}/connexion` : "/");
}
