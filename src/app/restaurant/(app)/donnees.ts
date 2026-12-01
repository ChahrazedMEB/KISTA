import "server-only";
import { cache } from "react";
import { exigerEspace } from "@/lib/session";
import { clientServeur } from "@/lib/supabase/serveur";

export type Restaurant = {
  id: string; nom: string; adresse: string; quartier: string; formule: string;
  statut: "actif" | "standby"; conseiller_nom: string; conseiller_telephone: string;
  latitude: number | null; longitude: number | null;
};

export const restaurantConnecte = cache(async () => {
  const profil = await exigerEspace("restaurant");
  const supabase = await clientServeur();
  const { data } = await supabase
    .from("restaurants")
    .select("id, nom, adresse, quartier, formule, statut, conseiller_nom, conseiller_telephone, latitude, longitude")
    .eq("id", profil.id)
    .single();
  return { profil, restaurant: data as Restaurant };
});
