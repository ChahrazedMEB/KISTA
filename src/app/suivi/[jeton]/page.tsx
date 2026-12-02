import { Logo } from "@/components/Logo";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Actualisation } from "@/components/Actualisation";
import { Carte, type Point } from "@/components/Carte";
import { Icone } from "@/components/Icone";
import { EN_COURS, heure, montant, type StatutCourse } from "@/lib/courses";
import { clientAdmin } from "@/lib/supabase/admin";

export const metadata: Metadata = { title: "Suivi de votre commande", robots: { index: false, follow: false } };

type Suivi = {
  statut: StatutCourse; montant_a_encaisser: number; cree_le: string; attribuee_le: string | null; recuperee_le: string | null; livree_le: string | null;
  restaurants: { nom: string; latitude: number | null; longitude: number | null } | null;
  livreurs: { nom: string; latitude: number | null; longitude: number | null; position_le: string | null } | null;
};

const TITRES: Record<StatutCourse, string> = {
  recherche: "Commande en préparation",
  aucun_livreur: "Commande en préparation",
  attribuee: "Le livreur va chercher votre commande",
  recuperee: "Votre commande est en route",
  livree: "Commande livrée",
  annulee: "Livraison annulée",
};

/** Page publique, sans compte, ouverte depuis le lien envoyé au client. */
export default async function SuiviClient({ params }: { params: Promise<{ jeton: string }> }) {
  const { jeton } = await params;
  if (!/^[0-9a-f]{24}$/.test(jeton)) notFound();
  const { data } = await clientAdmin()
    .from("courses")
    .select("statut, montant_a_encaisser, cree_le, attribuee_le, recuperee_le, livree_le, restaurants(nom, latitude, longitude), livreurs(nom, latitude, longitude, position_le)")
    .eq("jeton_suivi", jeton)
    .maybeSingle();
  if (!data) notFound();
  const s = data as unknown as Suivi;
  const enRoute = s.statut === "attribuee" || s.statut === "recuperee";
  const prenom = s.livreurs?.nom.split(" ")[0];

  const points: Point[] = [];
  if (enRoute && s.restaurants?.latitude != null && s.restaurants.longitude != null) points.push({ lat: s.restaurants.latitude, lng: s.restaurants.longitude, type: "restaurant", libelle: s.restaurants.nom });
  if (enRoute && s.livreurs?.latitude != null && s.livreurs.longitude != null) points.push({ lat: s.livreurs.latitude, lng: s.livreurs.longitude, type: "livreur", libelle: prenom ?? "Livreur" });

  const etapes: [string, string | null][] = [
    ["Commande prise en charge", s.cree_le],
    ["Livreur attribué", s.attribuee_le],
    ["Commande récupérée", s.recuperee_le],
    ["Livrée", s.livree_le],
  ];
  const rang = etapes.filter(([, t]) => t).length - 1;

  return (
    <main className="public espace-livreur">
      {EN_COURS.includes(s.statut) && <Actualisation secondes={5} />}
      <div className="logo" style={{ marginTop: 8 }}><Logo taille={32} complement="Suivi" /></div>
      <p className="k" style={{ margin: "0 0 4px" }}>{s.restaurants?.nom}</p>
      {s.statut === "livree" && <div className="mark"><Icone nom="coche" /></div>}
      <h1 className="hd" style={{ marginTop: 0 }}>{TITRES[s.statut]}</h1>
      {enRoute && prenom && <p style={{ marginTop: -6 }}><b>{prenom}</b> {s.statut === "recuperee" ? "arrive chez vous." : "est en route vers le restaurant."}</p>}
      {points.length > 0 && <Carte points={points} hauteur={260} />}
      {s.statut !== "annulee" && (
        <div className="box apayer">
          <span>{s.statut === "livree" ? "Réglé au livreur" : "À régler au livreur"}</span>
          <b>{s.montant_a_encaisser ? montant(s.montant_a_encaisser) : "Déjà payée"}</b>
        </div>
      )}
      {s.statut !== "annulee" && (
        <div className="box">
          <ul className="steps">
            {etapes.map(([libelle, t], i) => (
              <li key={libelle} className={i <= rang ? "d" : i === rang + 1 ? "c" : ""}><i />{libelle}<em>{heure(t)}</em></li>
            ))}
          </ul>
        </div>
      )}
      <div className="grow" />
      <p className="hint">KISTA · cette page se met à jour toute seule.</p>
    </main>
  );
}
