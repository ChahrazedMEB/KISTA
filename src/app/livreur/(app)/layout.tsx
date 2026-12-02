import { NavBas } from "@/components/NavBas";
import { Logo } from "@/components/Logo";
import { Icone } from "@/components/Icone";
import { seDeconnecter } from "@/app/actions/connexion";
import { livreurConnecte } from "./donnees";

export default async function LayoutAppLivreur({ children }: { children: React.ReactNode }) {
  const { livreur } = await livreurConnecte();

  if (!livreur.active) {
    return (
      <div className="scr">
        <div className="mark grey"><Icone nom="verrou" /></div>
        <h1 className="hd center">Compte non activé</h1>
        <p className="center" style={{ marginTop: 0 }}>
          Votre compte a été désactivé par votre responsable. Vous ne recevez plus de demandes de course.
        </p>
        <div className="grow" />
        <form action={seDeconnecter.bind(null, "livreur")}><button className="btn ghost">Se déconnecter</button></form>
      </div>
    );
  }

  return (
    <>
      <header className="barre"><Logo taille={28} clair inverse complement="Livreur" /></header>
      {children}
      <NavBas liens={[
        { href: "/livreur", libelle: "Courses", icone: "accueil" },
        { href: "/livreur/revenus", libelle: "Revenus", icone: "portefeuille" },
        { href: "/livreur/activite", libelle: "Activité", icone: "horloge" },
        { href: "/livreur/profil", libelle: "Profil", icone: "utilisateur" },
      ]} />
    </>
  );
}
