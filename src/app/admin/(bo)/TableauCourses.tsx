import { Statut } from "@/components/Statut";
import { heure, type StatutCourse } from "@/lib/courses";

export type LigneCourse = {
  id: number; cree_le: string; statut: StatutCourse; adresse_livraison: string;
  restaurants: { nom: string } | null; livreurs: { nom: string } | null;
};

export function TableauCourses({ courses }: { courses: LigneCourse[] }) {
  if (!courses.length) return <p className="empty">Aucune course pour le moment.</p>;
  return (
    <div className="tw">
      <table>
        <thead><tr><th>Heure</th><th>Restaurant</th><th>Adresse</th><th>Livreur</th><th>Statut</th></tr></thead>
        <tbody>
          {courses.map((c) => (
            <tr key={c.id}>
              <td className="n">{heure(c.cree_le)}</td>
              <td>{c.restaurants?.nom}</td>
              <td>{c.adresse_livraison}</td>
              <td>{c.livreurs?.nom ?? "—"}</td>
              <td><Statut statut={c.statut} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
