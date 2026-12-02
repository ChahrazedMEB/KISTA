import { Logo } from "@/components/Logo";
import { seDeconnecter } from "@/app/actions/connexion";
import { EN_COURS } from "@/lib/courses";
import { exigerEspace } from "@/lib/session";
import { clientServeur } from "@/lib/supabase/serveur";
import { Menu } from "./Menu";

export const metadata = { title: "Back-office" };

export default async function LayoutAdmin({ children }: { children: React.ReactNode }) {
  await exigerEspace("admin");
  const supabase = await clientServeur();
  const [{ count: aActiver }, { count: enCours }] = await Promise.all([
    supabase.from("livreurs").select("id", { count: "exact", head: true }).eq("active", false),
    supabase.from("courses").select("id", { count: "exact", head: true }).in("statut", EN_COURS),
  ]);
  return (
    <div className="adm">
      <aside className="side">
        <div className="lg"><Logo taille={30} clair complement="Admin" /></div>
        <Menu aActiver={aActiver ?? 0} enCours={enCours ?? 0} />
        <form action={seDeconnecter.bind(null, "admin")}><button>Se déconnecter</button></form>
      </aside>
      <main className="main">{children}</main>
    </div>
  );
}
