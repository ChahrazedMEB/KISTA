"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { exigerEspace } from "@/lib/session";
import { clientAdmin } from "@/lib/supabase/admin";
import { formaterTelephone, normaliserTelephone } from "@/lib/telephone";

const texte = (f: FormData, cle: string) => String(f.get(cle) ?? "").trim();

function retour(chemin: string, cle: "ok" | "erreur", message: string): never {
  redirect(`${chemin}?${cle}=${encodeURIComponent(message)}`);
}

/** Crée le compte de connexion (téléphone) et le profil. Renvoie l'id, ou un message d'erreur. */
async function creerCompte(role: "restaurant" | "livreur", nom: string, saisieTel: string): Promise<{ id: string } | { erreur: string }> {
  const tel = normaliserTelephone(saisieTel);
  if (!nom) return { erreur: "Le nom est obligatoire." };
  if (!tel) return { erreur: "Numéro invalide : 10 chiffres commençant par 05, 06 ou 07." };
  const admin = clientAdmin();
  const { data: existant } = await admin.from("profils").select("role").eq("telephone", tel).maybeSingle();
  if (existant) return { erreur: `Le numéro ${formaterTelephone(tel)} est déjà utilisé par un compte ${existant.role}.` };

  const { data, error } = await admin.auth.admin.createUser({ phone: tel, phone_confirm: true, user_metadata: { nom, role } });
  if (error || !data.user) return { erreur: `Création du compte impossible : ${error?.message ?? "erreur inconnue"}` };
  const { error: errProfil } = await admin.from("profils").insert({ id: data.user.id, role, telephone: tel, nom });
  if (errProfil) {
    await admin.auth.admin.deleteUser(data.user.id);
    return { erreur: `Création du profil impossible : ${errProfil.message}` };
  }
  return { id: data.user.id };
}

async function annulerCompte(id: string) {
  await clientAdmin().auth.admin.deleteUser(id); // supprime aussi le profil (cascade)
}

export async function creerRestaurant(form: FormData) {
  await exigerEspace("admin");
  const nom = texte(form, "nom");
  const conseillerTel = texte(form, "conseiller_telephone");
  if (conseillerTel && !normaliserTelephone(conseillerTel)) retour("/admin/restaurants", "erreur", "Numéro du conseiller invalide.");
  const compte = await creerCompte("restaurant", nom, texte(form, "telephone"));
  if ("erreur" in compte) retour("/admin/restaurants", "erreur", compte.erreur);

  const { error } = await clientAdmin().from("restaurants").insert({
    id: compte.id,
    nom,
    adresse: texte(form, "adresse"),
    quartier: texte(form, "quartier"),
    formule: texte(form, "formule") || "Quartier",
    conseiller_nom: texte(form, "conseiller_nom"),
    conseiller_telephone: conseillerTel ? normaliserTelephone(conseillerTel)! : "",
  });
  if (error) {
    await annulerCompte(compte.id);
    retour("/admin/restaurants", "erreur", `Création impossible : ${error.message}`);
  }
  revalidatePath("/admin", "layout");
  retour("/admin/restaurants", "ok", `${nom} est créé. Le restaurant peut se connecter avec son numéro.`);
}

export async function changerStatutRestaurant(id: string, statut: "actif" | "standby") {
  await exigerEspace("admin");
  const { data, error } = await clientAdmin().from("restaurants").update({ statut }).eq("id", id).select("nom").single();
  if (error) retour("/admin/restaurants", "erreur", error.message);
  revalidatePath("/admin", "layout");
  retour("/admin/restaurants", "ok", statut === "standby" ? `${data.nom} est en standby.` : `${data.nom} est réactivé.`);
}

export async function creerLivreur(form: FormData) {
  await exigerEspace("admin");
  const nom = texte(form, "nom");
  const compte = await creerCompte("livreur", nom, texte(form, "telephone"));
  if ("erreur" in compte) retour("/admin/livreurs", "erreur", compte.erreur);
  const activer = form.get("activer") === "on";
  const { error } = await clientAdmin().from("livreurs").insert({ id: compte.id, nom, scooter: texte(form, "scooter"), active: activer });
  if (error) {
    await annulerCompte(compte.id);
    retour("/admin/livreurs", "erreur", `Création impossible : ${error.message}`);
  }
  revalidatePath("/admin", "layout");
  retour("/admin/livreurs", "ok", activer ? `${nom} est ajouté et activé.` : `${nom} est ajouté. Activez son compte pour qu'il puisse se connecter.`);
}

export async function changerActivationLivreur(id: string, active: boolean) {
  await exigerEspace("admin");
  // Un livreur désactivé est aussi mis en pause pour ne plus recevoir de demandes.
  const maj = active ? { active } : { active, disponibilite: "pause" as const };
  const { data, error } = await clientAdmin().from("livreurs").update(maj).eq("id", id).select("nom").single();
  if (error) retour("/admin/livreurs", "erreur", error.message);
  revalidatePath("/admin", "layout");
  retour("/admin/livreurs", "ok", active ? `Le compte de ${data.nom} est activé.` : `Le compte de ${data.nom} est désactivé.`);
}
