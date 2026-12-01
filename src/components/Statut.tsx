import { LIBELLES_STATUT, type StatutCourse } from "@/lib/courses";

export function Statut({ statut }: { statut: StatutCourse }) {
  const s = LIBELLES_STATUT[statut];
  return <span className={`pill ${s.classe}`}>{s.libelle}</span>;
}
