import { Statut } from "@/components/Statut";
import { heure } from "@/lib/courses";
import { clientServeur } from "@/lib/supabase/serveur";
import { restaurantConnecte } from "../donnees";

export const metadata = { title: "Mes courses" };

export default async function MesCourses() {
  const { restaurant } = await restaurantConnecte();
  const supabase = await clientServeur();
  const { data: courses } = await supabase
    .from("courses")
    .select("id, statut, adresse_livraison, cree_le, livreurs(nom)")
    .eq("restaurant_id", restaurant.id)
    .order("cree_le", { ascending: false })
    .limit(50);

  return (
    <main className="scr">
      <h1 className="hd">Mes courses</h1>
      {!courses?.length ? (
        <p className="empty">Aucune course pour le moment.</p>
      ) : (
        courses.map((c) => (
          <div key={c.id} className="row sp" style={{ padding: "12px 0", borderBottom: "1px solid var(--l)", fontSize: 14.5 }}>
            <div>
              <b>{c.adresse_livraison}</b>
              <div className="k">{heure(c.cree_le)}{(c.livreurs as unknown as { nom: string } | null)?.nom ? ` · ${(c.livreurs as unknown as { nom: string }).nom}` : ""}</div>
            </div>
            <Statut statut={c.statut} />
          </div>
        ))
      )}
    </main>
  );
}
