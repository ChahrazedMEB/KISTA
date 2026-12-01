import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { clientServeur } from "./supabase/serveur";

export type Espace = "restaurant" | "livreur" | "admin";
export type Profil = { id: string; role: Espace; nom: string; telephone: string };

/** Profil de l'utilisateur connecté, ou null. */
export const profilConnecte = cache(async (): Promise<Profil | null> => {
  const supabase = await clientServeur();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return null;
  const { data: profil } = await supabase
    .from("profils")
    .select("id, role, nom, telephone")
    .eq("id", data.user.id)
    .maybeSingle();
  return (profil as Profil | null) ?? null;
});

/** Redirige vers la connexion de l'espace si l'utilisateur n'a pas le bon rôle. */
export async function exigerEspace(espace: Espace): Promise<Profil> {
  const profil = await profilConnecte();
  if (!profil || profil.role !== espace) redirect(`/${espace}/connexion`);
  return profil;
}
