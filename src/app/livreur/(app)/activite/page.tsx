import { Statut } from "@/components/Statut";
import { heure, type StatutCourse } from "@/lib/courses";
import { clientServeur } from "@/lib/supabase/serveur";
import { livreurConnecte } from "../donnees";

export const metadata = { title: "Activité" };

type Ligne = { cle: string; quand: string; restaurant: string; adresse: string; badge: React.ReactNode; detail?: string };

export default async function Activite() {
  const { livreur } = await livreurConnecte();
  const supabase = await clientServeur();
  const [{ data: courses }, { data: manquees }] = await Promise.all([
    supabase.from("courses").select("id, statut, adresse_livraison, attribuee_le, cree_le, restaurants(nom)")
      .eq("livreur_id", livreur.id).order("cree_le", { ascending: false }).limit(50),
    supabase.from("propositions").select("id, statut, motif_refus, proposee_le, courses(adresse_livraison, restaurants(nom))")
      .eq("livreur_id", livreur.id).in("statut", ["refusee", "expiree"]).order("proposee_le", { ascending: false }).limit(50),
  ]);

  const lignes: Ligne[] = [
    ...(courses ?? []).map((c) => ({
      cle: `c${c.id}`, quand: c.attribuee_le ?? c.cree_le,
      restaurant: (c.restaurants as unknown as { nom: string } | null)?.nom ?? "", adresse: c.adresse_livraison,
      badge: <Statut statut={c.statut as StatutCourse} />,
    })),
    ...(manquees ?? []).map((p) => {
      const c = p.courses as unknown as { adresse_livraison: string; restaurants: { nom: string } | null } | null;
      return {
        cle: `p${p.id}`, quand: p.proposee_le, restaurant: c?.restaurants?.nom ?? "", adresse: c?.adresse_livraison ?? "",
        badge: <span className="pill off">{p.statut === "refusee" ? "Refusée" : "Expirée"}</span>,
        detail: p.statut === "refusee" ? p.motif_refus ?? undefined : undefined,
      };
    }),
  ].sort((a, b) => b.quand.localeCompare(a.quand)).slice(0, 60);

  return (
    <main className="scr">
      <h1 className="hd">Activité</h1>
      {!lignes.length ? <p className="empty">Aucune activité pour le moment.</p> : lignes.map((l) => (
        <div key={l.cle} className="ligne">
          <div>
            <b>{l.restaurant}</b>
            <div className="k">{heure(l.quand)} · {l.adresse}{l.detail ? ` · ${l.detail}` : ""}</div>
          </div>
          {l.badge}
        </div>
      ))}
    </main>
  );
}
