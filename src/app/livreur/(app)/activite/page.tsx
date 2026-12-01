import { Statut } from "@/components/Statut";
import { heure } from "@/lib/courses";
import { clientServeur } from "@/lib/supabase/serveur";
import { livreurConnecte } from "../donnees";

export const metadata = { title: "Activité" };

export default async function Activite() {
  const { livreur } = await livreurConnecte();
  const supabase = await clientServeur();
  const { data: courses } = await supabase
    .from("courses")
    .select("id, statut, adresse_livraison, cree_le, restaurants(nom)")
    .eq("livreur_id", livreur.id)
    .order("cree_le", { ascending: false })
    .limit(50);
  return (
    <main className="scr">
      <h1 className="hd">Activité</h1>
      {!courses?.length ? (
        <p className="empty">Aucune course pour le moment.</p>
      ) : (
        courses.map((c) => (
          <div key={c.id} className="row sp" style={{ padding: "12px 0", borderBottom: "1px solid var(--l)", fontSize: 14.5 }}>
            <div>
              <b>{(c.restaurants as unknown as { nom: string } | null)?.nom}</b>
              <div className="k">{heure(c.cree_le)} · {c.adresse_livraison}</div>
            </div>
            <Statut statut={c.statut} />
          </div>
        ))
      )}
    </main>
  );
}
