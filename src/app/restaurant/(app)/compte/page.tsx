import { seDeconnecter } from "@/app/actions/connexion";
import { formaterTelephone, lienWhatsApp } from "@/lib/telephone";
import { restaurantConnecte } from "../donnees";
import { PositionRestaurant } from "./PositionRestaurant";

export const metadata = { title: "Compte" };

export default async function Compte() {
  const { profil, restaurant } = await restaurantConnecte();
  return (
    <main className="scr">
      <h1 className="hd">Compte</h1>
      <div className="box">
        <dl className="dl">
          <dt>Restaurant</dt><dd><b>{restaurant.nom}</b></dd>
          <dt>Téléphone</dt><dd>{formaterTelephone(profil.telephone)}</dd>
          {restaurant.adresse && <><dt>Adresse</dt><dd>{restaurant.adresse}</dd></>}
          {restaurant.quartier && <><dt>Quartier</dt><dd>{restaurant.quartier}</dd></>}
          <dt>Formule</dt><dd>{restaurant.formule}</dd>
        </dl>
      </div>
      <PositionRestaurant enregistree={restaurant.latitude !== null} />
      {restaurant.conseiller_telephone && (
        <div className="box">
          <div className="k">Votre conseiller</div>
          <div className="row sp">
            <b>{restaurant.conseiller_nom || formaterTelephone(restaurant.conseiller_telephone)}</b>
            <a href={lienWhatsApp(restaurant.conseiller_telephone)} target="_blank" rel="noopener" style={{ fontWeight: 600, fontSize: 14 }}>WhatsApp</a>
          </div>
        </div>
      )}
      <div className="grow" />
      <form action={seDeconnecter.bind(null, "restaurant")}><button className="btn ghost">Se déconnecter</button></form>
    </main>
  );
}
