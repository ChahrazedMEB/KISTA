import Link from "next/link";
import { Actualisation } from "@/components/Actualisation";
import { Icone } from "@/components/Icone";
import { montant, secondesAvant } from "@/lib/courses";
import { clientServeur } from "@/lib/supabase/serveur";
import { formaterTelephone } from "@/lib/telephone";
import { changerDisponibilite, validerRecuperation, validerRemise } from "./actions";
import { Confirmation } from "./Confirmation";
import { livreurConnecte } from "./donnees";
import { Offre } from "./Offre";
import { SuiviGPS } from "./SuiviGPS";

type Resto = { nom: string; adresse: string; profils: { telephone: string } | null } | null;
type CourseLivreur = {
  id: number; statut: "attribuee" | "recuperee"; adresse_livraison: string; telephone_client: string;
  montant_a_encaisser: number; note: string; remuneration_livreur: number; restaurants: Resto;
};

const INFOS: Record<string, string> = {
  expiree: "Cette demande n'est plus disponible : elle a expiré ou a été annulée.",
  annulee: "Cette course a été annulée par le restaurant.",
  erreur: "L'action n'a pas pu être enregistrée. Réessayez.",
};

const itineraire = (adresse: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(adresse + ", Algérie")}`;
const encaisser = (n: number) => (n ? montant(n) : "Rien, déjà payée");

export default async function CoursesLivreur({ searchParams }: { searchParams: Promise<{ fin?: string; info?: string }> }) {
  const { fin, info } = await searchParams;
  const { livreur } = await livreurConnecte();
  const supabase = await clientServeur();
  await supabase.rpc("avancer_attributions");

  // Écran de fin après la remise en main propre.
  if (fin && /^\d+$/.test(fin)) {
    const { data: c } = await supabase.from("courses").select("id, statut, remuneration_livreur, adresse_livraison").eq("id", Number(fin)).eq("livreur_id", livreur.id).maybeSingle();
    if (c?.statut === "livree") {
      return (
        <main className="scr">
          <div className="mark"><Icone nom="coche" /></div>
          <h1 className="hd center" style={{ margin: "0 0 4px" }}>Course terminée</h1>
          <p className="center" style={{ margin: 0 }}>Remise validée pour {c.adresse_livraison}.</p>
          <p className="price center" style={{ margin: "14px 0 0", color: "var(--p)" }}>+ {montant(c.remuneration_livreur)}</p>
          <p className="k center">ajoutés à vos revenus</p>
          <div className="grow" />
          <Link href="/livreur" className="btn">Retour aux courses</Link>
        </main>
      );
    }
  }

  const [{ data: enCours }, { data: propositions }] = await Promise.all([
    supabase.from("courses")
      .select("id, statut, adresse_livraison, telephone_client, montant_a_encaisser, note, remuneration_livreur, restaurants(nom, adresse, profils(telephone))")
      .eq("livreur_id", livreur.id).in("statut", ["attribuee", "recuperee"]).limit(1),
    supabase.from("propositions")
      .select("id, expire_le, courses(adresse_livraison, montant_a_encaisser, remuneration_livreur, restaurants(nom, adresse))")
      .eq("livreur_id", livreur.id).eq("statut", "proposee").limit(1),
  ]);
  const course = (enCours?.[0] ?? null) as unknown as CourseLivreur | null;
  const message = info && INFOS[info] ? <div className="toast" role="status">{INFOS[info]}</div> : null;

  // Course en cours : récupération puis remise.
  if (course) {
    const r = course.restaurants;
    const telResto = r?.profils?.telephone;
    const recup = course.statut === "attribuee";
    return (
      <main className="scr">
        <Actualisation secondes={5} />
        <SuiviGPS />
        {message}
        <p className="k" style={{ margin: "8px 0 0" }}>Étape {recup ? "1" : "2"} sur 2</p>
        <h1 className="hd" style={{ marginTop: 2 }}>{recup ? "Récupération" : "Livraison"}</h1>
        {recup ? (
          <div className="box">
            <div className="k">Restaurant</div>
            <b style={{ fontSize: 18 }}>{r?.nom}</b>
            {r?.adresse && <div>{r.adresse}</div>}
          </div>
        ) : (
          <div className="box">
            <div className="k">Client</div>
            <b style={{ fontSize: 18 }}>{course.adresse_livraison}</b>
            <div>{formaterTelephone(course.telephone_client)}</div>
            {course.note && <div className="k" style={{ marginTop: 6 }}>Note : {course.note}</div>}
          </div>
        )}
        <div className="acts">
          {recup ? (
            telResto ? <a href={`tel:+${telResto}`}><Icone nom="telephone" />Appeler</a> : <span />
          ) : (
            <a href={`tel:+${course.telephone_client}`}><Icone nom="telephone" />Appeler</a>
          )}
          <a href={itineraire(recup ? r?.adresse || r?.nom || "" : course.adresse_livraison)} target="_blank" rel="noopener"><Icone nom="carte" />Itinéraire</a>
        </div>
        <div className="box">
          <dl className="dl">
            <dt>À encaisser</dt><dd><b>{encaisser(course.montant_a_encaisser)}</b></dd>
            <dt>Revenu de la course</dt><dd>{montant(course.remuneration_livreur)}</dd>
            {recup && <><dt>Livraison</dt><dd>{course.adresse_livraison}</dd></>}
          </dl>
        </div>
        <div className="grow" />
        {recup ? (
          <Confirmation libelle="J'ai récupéré la commande" titre="Commande récupérée ?"
            texte="Confirmez seulement si vous avez la commande en main. Le restaurant sera prévenu."
            action={validerRecuperation.bind(null, course.id)} />
        ) : (
          <Confirmation libelle="Confirmer la remise au client" titre="Remise en main propre ?"
            texte={`Confirmez que le client a reçu sa commande${course.montant_a_encaisser ? ` et que vous avez encaissé ${montant(course.montant_a_encaisser)}` : ""}. Sans cette validation, la course n'est pas payée.`}
            action={validerRemise.bind(null, course.id)} />
        )}
      </main>
    );
  }

  const actif = livreur.disponibilite === "actif";
  const prop = propositions?.[0] as unknown as {
    id: number; expire_le: string;
    courses: { adresse_livraison: string; montant_a_encaisser: number; remuneration_livreur: number; restaurants: { nom: string; adresse: string } | null } | null;
  } | undefined;
  const restant = prop ? secondesAvant(prop.expire_le) : 0;

  return (
    <main className="scr">
      {actif && <><Actualisation secondes={2} /><SuiviGPS /></>}
      {message}
      <p className="k" style={{ margin: "8px 0 0" }}>Bonjour {livreur.nom}</p>
      <h1 className="hd" style={{ marginTop: 2 }}>{actif ? "Vous êtes actif" : "Vous êtes en pause"}</h1>
      <div className="seg" role="group" aria-label="Disponibilité">
        <form action={changerDisponibilite.bind(null, "actif")} style={{ display: "contents" }}>
          <button className={actif ? "on" : ""} aria-pressed={actif}>Actif</button>
        </form>
        <form action={changerDisponibilite.bind(null, "pause")} style={{ display: "contents" }}>
          <button className={!actif ? "on pz" : ""} aria-pressed={!actif}>En pause</button>
        </form>
      </div>
      {prop && prop.courses && restant > 0 ? (
        <Offre key={prop.id} id={prop.id} restant={restant}
          restaurant={prop.courses.restaurants?.nom ?? ""} adresseRestaurant={prop.courses.restaurants?.adresse ?? ""}
          adresseClient={prop.courses.adresse_livraison} remuneration={montant(prop.courses.remuneration_livreur)}
          aEncaisser={encaisser(prop.courses.montant_a_encaisser)} />
      ) : actif ? (
        <div className="center">
          <div className="radar" aria-hidden="true"><b /></div>
          <b>En attente de demandes</b>
          <p className="k" style={{ marginTop: 4 }}>Les demandes des restaurants apparaissent ici. Vous avez 20 secondes pour accepter.</p>
        </div>
      ) : (
        <div className="center">
          <div className="mark grey"><Icone nom="pause" /></div>
          <b>Aucune demande ne vous est proposée</b>
          <p className="k" style={{ marginTop: 4 }}>Passez en « Actif » pour recevoir des courses.</p>
        </div>
      )}
    </main>
  );
}
