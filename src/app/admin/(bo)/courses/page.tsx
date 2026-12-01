import { clientServeur } from "@/lib/supabase/serveur";
import { TableauCourses, type LigneCourse } from "../TableauCourses";

export const metadata = { title: "Courses" };

export default async function Courses() {
  const supabase = await clientServeur();
  const { data } = await supabase
    .from("courses")
    .select("id, cree_le, statut, adresse_livraison, restaurants(nom), livreurs(nom)")
    .order("cree_le", { ascending: false })
    .limit(200);
  return (
    <>
      <h2>Courses</h2>
      <div className="k" style={{ marginBottom: 14 }}>Les 200 dernières courses, tous restaurants confondus.</div>
      <TableauCourses courses={(data ?? []) as unknown as LigneCourse[]} />
    </>
  );
}
