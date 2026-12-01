import Link from "next/link";
import { Statut } from "@/components/Statut";
import { EN_COURS, heure, type StatutCourse } from "@/lib/courses";
import { clientServeur } from "@/lib/supabase/serveur";
import { restaurantConnecte } from "../donnees";

export const metadata = { title: "Mes courses" };

export default async function MesCourses({ searchParams }: { searchParams: Promise<{ filtre?: string }> }) {
  const { filtre } = await searchParams;
  const terminees = filtre === "terminees";
  const { restaurant } = await restaurantConnecte();
  const supabase = await clientServeur();
  const requete = supabase
    .from("courses")
    .select("id, statut, adresse_livraison, cree_le, livreurs(nom)")
    .eq("restaurant_id", restaurant.id)
    .order("cree_le", { ascending: false })
    .limit(50);
  const { data: courses } = await (terminees ? requete.not("statut", "in", `(${EN_COURS.join(",")})`) : requete.in("statut", EN_COURS));

  return (
    <main className="scr">
      <h1 className="hd">Mes courses</h1>
      <nav className="seg" aria-label="Filtre">
        <Link href="/restaurant/courses" className={!terminees ? "on" : ""} style={{ flex: 1, textAlign: "center", textDecoration: "none", padding: 9, borderRadius: 9, fontWeight: 600, fontSize: 14 }}>En cours</Link>
        <Link href="/restaurant/courses?filtre=terminees" className={terminees ? "on" : ""} style={{ flex: 1, textAlign: "center", textDecoration: "none", padding: 9, borderRadius: 9, fontWeight: 600, fontSize: 14 }}>Terminées</Link>
      </nav>
      {!courses?.length ? (
        <p className="empty">{terminees ? "Aucune course terminée." : "Aucune course en cours."}</p>
      ) : (
        courses.map((c) => {
          const livreur = (c.livreurs as unknown as { nom: string } | null)?.nom;
          return (
            <Link key={c.id} href={`/restaurant/courses/${c.id}`} className="ligne">
              <div>
                <b>{c.adresse_livraison}</b>
                <div className="k">{heure(c.cree_le)}{livreur ? ` · ${livreur}` : ""}</div>
              </div>
              <Statut statut={c.statut as StatutCourse} />
            </Link>
          );
        })
      )}
    </main>
  );
}
