import { debutDuJourAlger, ilYa, montant } from "@/lib/courses";
import { clientServeur } from "@/lib/supabase/serveur";
import { livreurConnecte } from "../donnees";

export const metadata = { title: "Revenus" };

export default async function Revenus() {
  const { livreur } = await livreurConnecte();
  const supabase = await clientServeur();
  const debutMois = ilYa(30);
  // Seules les courses dont la remise en main propre a été validée sont payées.
  const { data } = await supabase
    .from("courses")
    .select("remuneration_livreur, livree_le")
    .eq("livreur_id", livreur.id)
    .eq("statut", "livree")
    .gte("livree_le", debutMois);
  const jour = debutDuJourAlger();
  const semaine = ilYa(7);
  const somme = (depuis: string) => (data ?? []).filter((c) => c.livree_le! >= depuis);
  const periodes = [
    { libelle: "Aujourd'hui", liste: somme(jour) },
    { libelle: "7 derniers jours", liste: somme(semaine) },
    { libelle: "30 derniers jours", liste: data ?? [] },
  ];
  return (
    <main className="scr">
      <h1 className="hd">Revenus</h1>
      {periodes.map((p) => (
        <div className="box" key={p.libelle}>
          <div className="k">{p.libelle}</div>
          <div className="row sp">
            <span className="big">{montant(p.liste.reduce((s, c) => s + c.remuneration_livreur, 0))}</span>
            <span className="k">{p.liste.length} course{p.liste.length > 1 ? "s" : ""}</span>
          </div>
        </div>
      ))}
      <p className="hint">Revenu des courses livrées et validées (récupération puis remise en main propre).</p>
    </main>
  );
}
