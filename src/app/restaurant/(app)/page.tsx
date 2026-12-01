import { restaurantConnecte } from "./donnees";

export default async function Livrer() {
  const { restaurant } = await restaurantConnecte();
  return (
    <main className="scr">
      <p className="k" style={{ margin: "8px 0 0" }}>{restaurant.nom}</p>
      <h1 className="hd" style={{ marginTop: 2 }}>Nouvelle demande</h1>
      <div className="box">
        <b>Bientôt disponible</b>
        <p style={{ margin: "4px 0 0", fontSize: 14 }}>
          La création d&apos;une demande de livraison (adresse, numéro du client, montant à encaisser) arrive à la prochaine étape.
        </p>
      </div>
    </main>
  );
}
