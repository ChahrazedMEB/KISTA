import "server-only";
import { cache } from "react";
import { exigerEspace } from "@/lib/session";
import { clientServeur } from "@/lib/supabase/serveur";

export type Livreur = { id: string; nom: string; active: boolean; disponibilite: "actif" | "pause"; scooter: string };

export const livreurConnecte = cache(async () => {
  const profil = await exigerEspace("livreur");
  const supabase = await clientServeur();
  const { data } = await supabase.from("livreurs").select("id, nom, active, disponibilite, scooter").eq("id", profil.id).single();
  return { profil, livreur: data as Livreur };
});
