import { NavBas } from "@/components/NavBas";
import { Logo } from "@/components/Logo";
import { Icone } from "@/components/Icone";
import { seDeconnecter } from "@/app/actions/connexion";
import { lienWhatsApp } from "@/lib/telephone";
import { restaurantConnecte } from "./donnees";

export default async function LayoutAppRestaurant({ children }: { children: React.ReactNode }) {
  const { restaurant } = await restaurantConnecte();

  if (restaurant.statut === "standby") {
    const tel = restaurant.conseiller_telephone;
    return (
      <div className="scr">
        <div className="mark grey"><Icone nom="pause" /></div>
        <h1 className="hd center">Compte en standby</h1>
        <p className="center" style={{ marginTop: 0 }}>
          Les demandes de livraison sont suspendues pour <b>{restaurant.nom}</b>.
        </p>
        <div className="box">
          Si vous n&apos;êtes pas à l&apos;origine de l&apos;arrêt de votre compte, contactez votre conseiller
          {restaurant.conseiller_nom ? <> <b>{restaurant.conseiller_nom}</b></> : null}.
        </div>
        <div className="grow" />
        {tel ? (
          <a className="btn" href={lienWhatsApp(tel, `Bonjour, je suis ${restaurant.nom}. Mon compte est en standby.`)} target="_blank" rel="noopener">
            Contacter mon conseiller sur WhatsApp
          </a>
        ) : (
          <p className="hint">Votre conseiller n&apos;est pas encore renseigné. Contactez l&apos;équipe KISTA.</p>
        )}
        <form action={seDeconnecter.bind(null, "restaurant")}><button className="btn ghost" style={{ marginTop: 8 }}>Se déconnecter</button></form>
      </div>
    );
  }

  return (
    <>
      <header className="barre"><Logo taille={28} clair complement="Restaurant" /></header>
      {children}
      <NavBas liens={[
        { href: "/restaurant", libelle: "Livrer", icone: "accueil" },
        { href: "/restaurant/courses", libelle: "Mes courses", icone: "liste" },
        { href: "/restaurant/compte", libelle: "Compte", icone: "utilisateur" },
      ]} />
    </>
  );
}
