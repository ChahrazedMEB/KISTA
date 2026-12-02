"use client";

import { useState } from "react";
import { annulerCourse } from "../../actions";

export function Annulation({ id, attribuee }: { id: number; attribuee: boolean }) {
  const [confirmer, setConfirmer] = useState(false);
  if (!confirmer) {
    return <button className="lnk red" type="button" onClick={() => setConfirmer(true)} style={{ alignSelf: "center" }}>Annuler la demande</button>;
  }
  return (
    <div className="box" style={{ marginTop: 8 }}>
      <b>Annuler cette demande ?</b>
      <p className="k" style={{ margin: "2px 0 10px" }}>
        {attribuee ? "Le livreur est déjà en route vers votre restaurant. Il sera prévenu." : "La recherche d'un livreur sera arrêtée."}
      </p>
      <form action={annulerCourse.bind(null, id)}>
        <button className="btn" style={{ background: "var(--rouge)" }}>Oui, annuler</button>
      </form>
      <button className="btn ghost" type="button" onClick={() => setConfirmer(false)}>Non, garder la demande</button>
    </div>
  );
}
