"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { clientServeur } from "@/lib/supabase/serveur";
import { normaliserTelephone } from "@/lib/telephone";

export type EtatDemande = { erreur?: string; champ?: "adresse" | "client" | "montant" };

/** Crée la demande de livraison puis ouvre l'écran de suivi. */
export async function creerDemande(_etat: EtatDemande, form: FormData): Promise<EtatDemande> {
  const adresse = String(form.get("adresse") ?? "").trim();
  const client = normaliserTelephone(String(form.get("client") ?? ""));
  const brut = String(form.get("montant") ?? "").replace(/[\s  ]/g, "").replace(/da$/i, "");
  const note = String(form.get("note") ?? "").trim().slice(0, 280);

  if (!adresse) return { erreur: "Indiquez l'adresse de livraison.", champ: "adresse" };
  if (adresse.length > 200) return { erreur: "Adresse trop longue (200 caractères au maximum).", champ: "adresse" };
  if (!client) return { erreur: "Numéro du client : 10 chiffres, par exemple 0661 22 33 44.", champ: "client" };
  const montant = brut === "" ? 0 : Number(brut);
  if (!Number.isInteger(montant) || montant < 0 || montant > 1_000_000) {
    return { erreur: "Montant à encaisser en dinars, sans virgule (laissez vide si la commande est déjà payée).", champ: "montant" };
  }

  const supabase = await clientServeur();
  const { data: id, error } = await supabase.rpc("creer_course", {
    p_adresse: adresse, p_telephone_client: client, p_montant: montant, p_note: note,
  });
  if (error || !id) {
    console.error("Création de course refusée", error?.message);
    return { erreur: error?.message.includes("standby") ? "Votre compte est en standby : les demandes sont suspendues." : "La demande n'a pas pu être envoyée. Réessayez." };
  }
  revalidatePath("/restaurant", "layout");
  redirect(`/restaurant/courses/${id}`);
}

export async function annulerCourse(id: number) {
  const supabase = await clientServeur();
  const { error } = await supabase.rpc("annuler_course", { p_course: id });
  if (error) console.error("Annulation refusée", error.message);
  revalidatePath("/restaurant", "layout");
}

export async function relancerCourse(id: number) {
  const supabase = await clientServeur();
  const { error } = await supabase.rpc("relancer_course", { p_course: id });
  if (error) console.error("Relance refusée", error.message);
  revalidatePath("/restaurant", "layout");
}

export async function noterCourse(id: number, note: number) {
  const supabase = await clientServeur();
  const { error } = await supabase.rpc("noter_course", { p_course: id, p_note: note });
  if (error) console.error("Note refusée", error.message);
  revalidatePath("/restaurant", "layout");
}

export async function enregistrerPosition(lat: number, lng: number): Promise<boolean> {
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return false;
  const supabase = await clientServeur();
  const { error } = await supabase.rpc("enregistrer_position_restaurant", { p_lat: lat, p_lng: lng });
  if (error) console.error("Position du restaurant refusée", error.message);
  revalidatePath("/restaurant/compte");
  return !error;
}
