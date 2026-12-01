import { clientServeur } from "@/lib/supabase/serveur";
import { formaterTelephone } from "@/lib/telephone";
import { changerStatutRestaurant, creerRestaurant } from "../actions";
import { Messages } from "../Messages";

export const metadata = { title: "Restaurants" };

export default async function Restaurants({ searchParams }: { searchParams: Promise<{ ok?: string; erreur?: string }> }) {
  const supabase = await clientServeur();
  const { data: restaurants } = await supabase
    .from("restaurants")
    .select("id, nom, quartier, formule, statut, conseiller_nom, profils(telephone)")
    .order("nom");
  return (
    <>
      <div className="hrow"><div>
        <h2>Restaurants</h2>
        <div className="k">Le restaurant se connecte avec le numéro enregistré ici et un code SMS.</div>
      </div></div>
      <Messages searchParams={searchParams} />
      <form className="form" action={creerRestaurant}>
        <div><label htmlFor="nr-n">Nom</label><input id="nr-n" name="nom" required placeholder="Ex. Grill 7" /></div>
        <div><label htmlFor="nr-t">Téléphone</label><input id="nr-t" name="telephone" required inputMode="tel" placeholder="05xx xx xx xx" /></div>
        <div><label htmlFor="nr-a">Adresse</label><input id="nr-a" name="adresse" placeholder="Ex. 12 bd de la Soummam, Oran" /></div>
        <div><label htmlFor="nr-q">Quartier</label><input id="nr-q" name="quartier" placeholder="Ex. Bir El Djir" /></div>
        <div><label htmlFor="nr-f">Formule</label>
          <select id="nr-f" name="formule"><option>Quartier</option><option>Soirée</option><option>Attitré</option><option>Premium</option></select></div>
        <div><label htmlFor="nr-cn">Conseiller</label><input id="nr-cn" name="conseiller_nom" placeholder="Ex. Nadia" /></div>
        <div><label htmlFor="nr-ct">Tél. conseiller (WhatsApp)</label><input id="nr-ct" name="conseiller_telephone" inputMode="tel" placeholder="05xx xx xx xx" /></div>
        <button className="mb b">Créer le restaurant</button>
      </form>
      {!restaurants?.length ? <p className="empty">Aucun restaurant pour le moment.</p> : (
        <div className="tw"><table>
          <thead><tr><th>Restaurant</th><th>Téléphone</th><th>Quartier</th><th>Formule</th><th>Conseiller</th><th>Statut</th><th /></tr></thead>
          <tbody>
            {restaurants.map((r) => {
              const actif = r.statut === "actif";
              return (
                <tr key={r.id}>
                  <td><b>{r.nom}</b></td>
                  <td className="n">{formaterTelephone((r.profils as unknown as { telephone: string } | null)?.telephone)}</td>
                  <td>{r.quartier}</td>
                  <td>{r.formule}</td>
                  <td>{r.conseiller_nom}</td>
                  <td><span className={`pill ${actif ? "go" : "off"}`}>{actif ? "Actif" : "Standby"}</span></td>
                  <td>
                    <form action={changerStatutRestaurant.bind(null, r.id, actif ? "standby" : "actif")}>
                      <button className="mb">{actif ? "Mettre en standby" : "Réactiver"}</button>
                    </form>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table></div>
      )}
    </>
  );
}
