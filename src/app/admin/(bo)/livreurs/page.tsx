import { debutDuJourAlger, EN_COURS, montant } from "@/lib/courses";
import { clientServeur } from "@/lib/supabase/serveur";
import { formaterTelephone } from "@/lib/telephone";
import { changerActivationLivreur, creerLivreur } from "../actions";
import { Messages } from "../Messages";

export const metadata = { title: "Livreurs" };

export default async function Livreurs({ searchParams }: { searchParams: Promise<{ ok?: string; erreur?: string }> }) {
  const supabase = await clientServeur();
  const [{ data: livreurs }, { data: courses }] = await Promise.all([
    supabase.from("livreurs").select("id, nom, adresse, demo, active, disponibilite, scooter, profils(telephone)").order("nom"),
    supabase.from("courses").select("livreur_id, statut, remuneration_livreur").gte("cree_le", debutDuJourAlger()).not("livreur_id", "is", null),
  ]);
  const duJour = (id: string) => (courses ?? []).filter((c) => c.livreur_id === id);
  return (
    <>
      <div className="hrow"><div>
        <h2>Livreurs</h2>
        <div className="k">Un livreur ne peut se connecter qu&apos;une fois son compte activé. Revenus = courses livrées et validées.</div>
      </div></div>
      <Messages searchParams={searchParams} />
      <form className="form" action={creerLivreur}>
        <div><label htmlFor="nl-n">Nom</label><input id="nl-n" name="nom" required placeholder="Ex. Amine K." /></div>
        <div><label htmlFor="nl-t">Téléphone</label><input id="nl-t" name="telephone" required inputMode="tel" placeholder="05xx xx xx xx" /></div>
        <div><label htmlFor="nl-s">Scooter</label><input id="nl-s" name="scooter" placeholder="Ex. 125 · 01234-125-31" /></div>
        <label style={{ display: "flex", gap: 8, alignItems: "center", height: 44, margin: 0 }}>
          <input type="checkbox" name="activer" defaultChecked style={{ width: "auto" }} /> Activer tout de suite
        </label>
        <button className="mb b">Ajouter le livreur</button>
      </form>
      {!livreurs?.length ? <p className="empty">Aucun livreur pour le moment.</p> : (
        <div className="tw"><table>
          <thead><tr><th>Livreur</th><th>Téléphone</th><th>Adresse</th><th>Scooter</th><th>Compte</th><th>Disponibilité</th><th>Courses auj.</th><th>Revenus auj.</th><th /></tr></thead>
          <tbody>
            {livreurs.map((l) => {
              const cj = duJour(l.id);
              const livrees = cj.filter((c) => c.statut === "livree");
              const enCourse = cj.some((c) => EN_COURS.includes(c.statut));
              return (
                <tr key={l.id}>
                  <td><b>{l.nom}</b>{l.demo && <> <span className="pill">Démo</span></>}</td>
                  <td className="n">{formaterTelephone((l.profils as unknown as { telephone: string } | null)?.telephone)}</td>
                  <td>{l.adresse}</td>
                  <td>{l.scooter}</td>
                  <td><span className={`pill ${l.active ? "go" : "wait"}`}>{l.active ? "Activé" : "À activer"}</span></td>
                  <td>{!l.active ? "—" : enCourse ? <span className="pill wait">En course</span> : l.disponibilite === "actif" ? <span className="pill go">En ligne</span> : <span className="pill">En pause</span>}</td>
                  <td className="n">{livrees.length}</td>
                  <td className="n">{montant(livrees.reduce((s, c) => s + c.remuneration_livreur, 0))}</td>
                  <td>
                    <form action={changerActivationLivreur.bind(null, l.id, !l.active)}>
                      <button className={`mb ${l.active ? "" : "b"}`}>{l.active ? "Désactiver" : "Activer"}</button>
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
