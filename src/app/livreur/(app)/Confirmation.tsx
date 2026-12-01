"use client";

import { useState } from "react";

/** Bouton d'étape qui demande une confirmation avant d'envoyer l'action. */
export function Confirmation({ libelle, titre, texte, action }: { libelle: string; titre: string; texte: string; action: () => Promise<void> }) {
  const [ouvert, setOuvert] = useState(false);
  if (!ouvert) return <button className="btn" type="button" onClick={() => setOuvert(true)}>{libelle}</button>;
  return (
    <div className="box" style={{ border: "2px solid var(--p)", background: "#fff" }}>
      <b style={{ fontSize: 17 }}>{titre}</b>
      <p className="k" style={{ margin: "2px 0 12px" }}>{texte}</p>
      <form action={action}><button className="btn">Je confirme</button></form>
      <button className="btn ghost" type="button" onClick={() => setOuvert(false)}>Pas encore</button>
    </div>
  );
}
