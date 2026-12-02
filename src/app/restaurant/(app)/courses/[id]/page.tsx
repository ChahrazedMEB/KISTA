import Link from "next/link";
import { notFound } from "next/navigation";
import { Icone } from "@/components/Icone";
import { EN_COURS, heure, montant, type StatutCourse } from "@/lib/courses";
import { clientServeur } from "@/lib/supabase/serveur";
import { formaterTelephone } from "@/lib/telephone";
import { relancerCourse } from "../../actions";
import { restaurantConnecte } from "../../donnees";
import { Actualisation } from "@/components/Actualisation";
import { Carte, type Point } from "@/components/Carte";
import { urlSite } from "@/lib/site";
import { Annulation } from "./Annulation";
import { Notation } from "./Notation";
import { Partage } from "./Partage";

export const metadata = { title: "Suivi de la course" };

type Course = {
  id: number; statut: StatutCourse; adresse_livraison: string; telephone_client: string; montant_a_encaisser: number;
  note: string; note_restaurant: number | null; cree_le: string; attribuee_le: string | null; recuperee_le: string | null;
  livree_le: string | null; annulee_le: string | null;
  jeton_suivi: string;
  livreurs: { nom: string; scooter: string; latitude: number | null; longitude: number | null; profils: { telephone: string } | null } | null;
};

const ETAPES: [StatutCourse, string, keyof Course][] = [
  ["recherche", "Demande envoyée", "cree_le"],
  ["attribuee", "Livreur en route vers vous", "attribuee_le"],
  ["recuperee", "Commande récupérée", "recuperee_le"],
  ["livree", "Remise au client", "livree_le"],
];

export default async function SuiviCourse({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^\d+$/.test(id)) notFound();
  const { restaurant } = await restaurantConnecte();
  const supabase = await clientServeur();
  await supabase.rpc("avancer_attributions");
  const { data } = await supabase
    .from("courses")
    .select("id, statut, adresse_livraison, telephone_client, montant_a_encaisser, note, note_restaurant, cree_le, attribuee_le, recuperee_le, livree_le, annulee_le, jeton_suivi, livreurs(nom, scooter, latitude, longitude, profils(telephone))")
    .eq("id", Number(id))
    .eq("restaurant_id", restaurant.id)
    .maybeSingle();
  if (!data) notFound();
  const c = data as unknown as Course;
  const enCours = EN_COURS.includes(c.statut);
  const rang = c.statut === "aucun_livreur" ? 0 : ETAPES.findIndex(([s]) => s === c.statut);
  const telLivreur = c.livreurs?.profils?.telephone;
  const enRoute = c.statut === "attribuee" || c.statut === "recuperee";
  const points: Point[] = [];
  if (enRoute && restaurant.latitude !== null && restaurant.longitude !== null) points.push({ lat: restaurant.latitude, lng: restaurant.longitude, type: "restaurant", libelle: restaurant.nom });
  if (enRoute && c.livreurs?.latitude != null && c.livreurs?.longitude != null) points.push({ lat: c.livreurs.latitude, lng: c.livreurs.longitude, type: "livreur", libelle: c.livreurs.nom });
  const lienSuivi = `${await urlSite()}/suivi/${c.jeton_suivi}`;

  return (
    <main className="scr">
      {enCours && <Actualisation />}
      <Link href="/restaurant/courses" className="retour">‹ Mes courses</Link>

      {c.statut === "recherche" && (<>
        <div className="radar" aria-hidden="true"><b /></div>
        <h1 className="hd center" style={{ margin: "0 0 4px" }}>Recherche d&apos;un livreur…</h1>
        <p className="k center" style={{ marginTop: 0 }}>La demande est proposée aux livreurs disponibles les plus proches.</p>
      </>)}
      {c.statut === "aucun_livreur" && (<>
        <div className="mark grey"><Icone nom="croix" /></div>
        <h1 className="hd center" style={{ margin: "0 0 4px" }}>Aucun livreur disponible</h1>
        <p className="k center" style={{ marginTop: 0 }}>Tous les livreurs sont occupés pour le moment.</p>
        <form action={relancerCourse.bind(null, c.id)}><button className="btn">Relancer la recherche</button></form>
      </>)}
      {(c.statut === "attribuee" || c.statut === "recuperee") && (
        <h1 className="hd" style={{ margin: "4px 0 10px" }}>{c.statut === "attribuee" ? "Livreur en route vers vous" : "En route vers le client"}</h1>
      )}
      {c.statut === "livree" && (<>
        <div className="mark"><Icone nom="coche" /></div>
        <h1 className="hd center" style={{ margin: "0 0 4px" }}>Course livrée</h1>
        <p className="k center" style={{ marginTop: 0 }}>Remise en main propre à {heure(c.livree_le)}.</p>
      </>)}
      {c.statut === "annulee" && (<>
        <div className="mark grey"><Icone nom="croix" /></div>
        <h1 className="hd center" style={{ margin: "0 0 4px" }}>Course annulée</h1>
        <p className="k center" style={{ marginTop: 0 }}>Annulée à {heure(c.annulee_le)}.</p>
      </>)}

      {points.length > 0 && <Carte points={points} />}

      {c.livreurs && (
        <div className="box row sp">
          <div className="row">
            <div className="av">{c.livreurs.nom.split(" ").map((m) => m[0]).join("").slice(0, 2)}</div>
            <div><b>{c.livreurs.nom}</b><div className="k">{c.livreurs.scooter}</div></div>
          </div>
          {telLivreur && enCours && (
            <div className="ic"><a href={`tel:+${telLivreur}`} aria-label={`Appeler ${c.livreurs.nom}`}><Icone nom="telephone" /></a></div>
          )}
        </div>
      )}

      {c.statut !== "annulee" && (
        <div className="box">
          <ul className="steps">
            {ETAPES.map(([s, libelle, champ], i) => (
              <li key={s} className={i <= rang ? "d" : i === rang + 1 && c.statut !== "aucun_livreur" ? "c" : ""}>
                <i />{libelle}<em>{heure(c[champ] as string | null)}</em>
              </li>
            ))}
          </ul>
        </div>
      )}

      {enCours && c.statut !== "aucun_livreur" && <Partage lien={lienSuivi} telephoneClient={c.telephone_client} restaurant={restaurant.nom} aPayer={c.montant_a_encaisser} />}

      {c.statut === "livree" && <Notation id={c.id} note={c.note_restaurant} />}

      <div className="box">
        <dl className="dl">
          <dt>Adresse</dt><dd>{c.adresse_livraison}</dd>
          <dt>Client</dt><dd><a href={`tel:+${c.telephone_client}`}>{formaterTelephone(c.telephone_client)}</a></dd>
          <dt>À encaisser</dt><dd>{c.montant_a_encaisser ? montant(c.montant_a_encaisser) : "Déjà payée"}</dd>
          {c.note && <><dt>Note</dt><dd>{c.note}</dd></>}
          <dt>Course</dt><dd>n° {c.id} · {heure(c.cree_le)}</dd>
        </dl>
      </div>

      {["recherche", "aucun_livreur", "attribuee"].includes(c.statut) && <Annulation id={c.id} attribuee={c.statut === "attribuee"} />}
    </main>
  );
}
