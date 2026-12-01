"use client";

import { useState } from "react";
import { enregistrerPosition } from "../actions";

export function PositionRestaurant({ enregistree }: { enregistree: boolean }) {
  const [etat, setEtat] = useState<"" | "attente" | "ok" | "refus" | "erreur">("");

  function enregistrer() {
    if (!("geolocation" in navigator)) return setEtat("erreur");
    setEtat("attente");
    navigator.geolocation.getCurrentPosition(
      async (pos) => setEtat((await enregistrerPosition(pos.coords.latitude, pos.coords.longitude)) ? "ok" : "erreur"),
      (err) => setEtat(err.code === err.PERMISSION_DENIED ? "refus" : "erreur"),
      { enableHighAccuracy: true, timeout: 20000 },
    );
  }

  return (
    <div className="box">
      <div className="row sp">
        <div>
          <b>Position du restaurant</b>
          <div className="k">{enregistree || etat === "ok" ? "Enregistrée : les livreurs les plus proches sont prévenus en premier." : "Pas encore enregistrée."}</div>
        </div>
        <span className={`pill ${enregistree || etat === "ok" ? "go" : "wait"}`}>{enregistree || etat === "ok" ? "OK" : "À faire"}</span>
      </div>
      <button className="btn ghost" type="button" onClick={enregistrer} disabled={etat === "attente"} style={{ marginTop: 10 }}>
        {etat === "attente" ? "Localisation…" : enregistree || etat === "ok" ? "Mettre à jour (sur place)" : "Enregistrer la position (sur place)"}
      </button>
      {etat === "refus" && <div className="err">Autorisez la localisation dans le navigateur, puis réessayez.</div>}
      {etat === "erreur" && <div className="err">La position n&apos;a pas pu être enregistrée. Réessayez.</div>}
    </div>
  );
}
