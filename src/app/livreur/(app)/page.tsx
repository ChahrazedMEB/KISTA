import { Icone } from "@/components/Icone";
import { changerDisponibilite } from "./actions";
import { livreurConnecte } from "./donnees";

export default async function CoursesLivreur() {
  const { livreur } = await livreurConnecte();
  const actif = livreur.disponibilite === "actif";
  return (
    <main className="scr">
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
      {actif ? (
        <div className="center">
          <div className="mark"><Icone nom="coche" /></div>
          <b>En attente de demandes</b>
          <p className="k" style={{ marginTop: 4 }}>Les demandes des restaurants vous seront proposées ici. Vous aurez 20 secondes pour accepter.</p>
          <p className="k">La réception des courses arrive à une prochaine étape.</p>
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
