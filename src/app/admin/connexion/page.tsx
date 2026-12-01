import { redirect } from "next/navigation";
import { Connexion } from "@/components/Connexion";
import { profilConnecte } from "@/lib/session";

export const metadata = { title: "Connexion admin" };

export default async function ConnexionAdmin() {
  const profil = await profilConnecte();
  if (profil?.role === "admin") redirect("/admin");
  return <div className="connexion-admin"><Connexion espace="admin" /></div>;
}
