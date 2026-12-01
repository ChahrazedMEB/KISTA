import { redirect } from "next/navigation";
import { Connexion } from "@/components/Connexion";
import { profilConnecte } from "@/lib/session";

export const metadata = { title: "Connexion restaurant" };

export default async function ConnexionRestaurant() {
  const profil = await profilConnecte();
  if (profil?.role === "restaurant") redirect("/restaurant");
  return <Connexion espace="restaurant" />;
}
