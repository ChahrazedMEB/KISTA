"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { MOTIFS_REFUS } from "@/lib/courses";
import { clientServeur } from "@/lib/supabase/serveur";

export async function changerDisponibilite(nouvelle: "actif" | "pause") {
  const supabase = await clientServeur();
  const { error } = await supabase.rpc("changer_ma_disponibilite", { nouvelle });
  if (error) console.error("Changement de disponibilité refusé", error.message);
  revalidatePath("/livreur", "layout");
}

export async function accepterProposition(id: number) {
  const supabase = await clientServeur();
  const { error } = await supabase.rpc("accepter_proposition", { p_proposition: id });
  revalidatePath("/livreur", "layout");
  if (error) redirect("/livreur?info=expiree");
  redirect("/livreur");
}

export async function refuserProposition(id: number, motif: string) {
  const supabase = await clientServeur();
  const { error } = await supabase.rpc("refuser_proposition", {
    p_proposition: id,
    p_motif: MOTIFS_REFUS.includes(motif) ? motif : "Autre raison",
  });
  if (error) console.error("Refus impossible", error.message);
  revalidatePath("/livreur", "layout");
  redirect("/livreur");
}

export async function validerRecuperation(id: number) {
  const supabase = await clientServeur();
  const { error } = await supabase.rpc("valider_recuperation", { p_course: id });
  revalidatePath("/livreur", "layout");
  redirect(error ? "/livreur?info=annulee" : "/livreur");
}

export async function validerRemise(id: number) {
  const supabase = await clientServeur();
  const { error } = await supabase.rpc("valider_remise", { p_course: id });
  revalidatePath("/livreur", "layout");
  redirect(error ? "/livreur?info=erreur" : `/livreur?fin=${id}`);
}

export async function majPosition(lat: number, lng: number) {
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;
  const supabase = await clientServeur();
  const { error } = await supabase.rpc("maj_ma_position", { p_lat: lat, p_lng: lng });
  if (error) console.error("Position refusée", error.message);
}
