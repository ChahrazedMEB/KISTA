import { seDeconnecter } from "@/app/actions/connexion";
import { formaterTelephone } from "@/lib/telephone";
import { livreurConnecte } from "../donnees";

export const metadata = { title: "Profil" };

export default async function Profil() {
  const { profil, livreur } = await livreurConnecte();
  return (
    <main className="scr">
      <h1 className="hd">Profil</h1>
      <div className="row" style={{ marginBottom: 14 }}>
        <div className="av">{livreur.nom.split(" ").map((m) => m[0]).join("").slice(0, 2)}</div>
        <div><b>{livreur.nom}</b><div className="k">{formaterTelephone(profil.telephone)}</div></div>
      </div>
      <div className="box">
        <dl className="dl">
          <dt>Compte</dt><dd><span className="pill go">Activé</span></dd>
          <dt>Scooter</dt><dd>{livreur.scooter || "Non renseigné"}</dd>
        </dl>
      </div>
      <div className="grow" />
      <form action={seDeconnecter.bind(null, "livreur")}><button className="btn ghost">Se déconnecter</button></form>
    </main>
  );
}
