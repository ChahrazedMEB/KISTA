import { debutDuJourAlger, EN_COURS } from "@/lib/courses";
import { clientServeur } from "@/lib/supabase/serveur";
import { TableauCourses, type LigneCourse } from "./TableauCourses";

export default async function TableauDeBord() {
  const supabase = await clientServeur();
  const jour = debutDuJourAlger();
  const [coursesJour, livreurs, restaurants, dernieres] = await Promise.all([
    supabase.from("courses").select("statut").gte("cree_le", jour),
    supabase.from("livreurs").select("active, disponibilite"),
    supabase.from("restaurants").select("statut"),
    supabase.from("courses").select("id, cree_le, statut, adresse_livraison, restaurants(nom), livreurs(nom)").order("cree_le", { ascending: false }).limit(8),
  ]);
  const cj = coursesJour.data ?? [];
  const lv = livreurs.data ?? [];
  const rs = restaurants.data ?? [];
  return (
    <>
      <h2>Tableau de bord</h2>
      <div className="k">Aujourd&apos;hui</div>
      <div className="kpis">
        <div><span className="k">Courses du jour</span><b>{cj.length}</b></div>
        <div><span className="k">En cours</span><b>{cj.filter((c) => EN_COURS.includes(c.statut)).length}</b></div>
        <div><span className="k">Livreurs en ligne</span><b>{lv.filter((l) => l.active && l.disponibilite === "actif").length} / {lv.filter((l) => l.active).length}</b></div>
        <div><span className="k">Restaurants actifs</span><b>{rs.filter((r) => r.statut === "actif").length} / {rs.length}</b></div>
      </div>
      <div className="hrow"><b style={{ fontSize: 17 }}>Dernières courses</b><span className="k">{cj.filter((c) => c.statut === "livree").length} livrées aujourd&apos;hui</span></div>
      <TableauCourses courses={(dernieres.data ?? []) as unknown as LigneCourse[]} />
    </>
  );
}
