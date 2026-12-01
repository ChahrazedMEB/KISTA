import { redirect } from "next/navigation";
import { Connexion } from "@/components/Connexion";
import { profilConnecte } from "@/lib/session";

export const metadata = { title: "Connexion livreur" };

export default async function ConnexionLivreur() {
  const profil = await profilConnecte();
  if (profil?.role === "livreur") redirect("/livreur");
  return <Connexion espace="livreur" />;
}
