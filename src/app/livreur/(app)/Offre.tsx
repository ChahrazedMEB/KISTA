"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { MOTIFS_REFUS } from "@/lib/courses";
import { accepterProposition, refuserProposition } from "./actions";

type Props = {
  id: number; restant: number; restaurant: string; adresseRestaurant: string; adresseClient: string;
  remuneration: string; aEncaisser: string;
};

/** Proposition de course avec compte à rebours de 20 s. */
export function Offre(p: Props) {
  const router = useRouter();
  const [restant, setRestant] = useState(p.restant);
  const [refus, setRefus] = useState(false);

  useEffect(() => {
    const t = setInterval(() => setRestant((r) => r - 1), 1000);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    if (restant <= 0) router.refresh();
  }, [restant, router]);

  if (refus) {
    return (
      <div className="offer">
        <b style={{ fontSize: 18 }}>Pourquoi refusez-vous ?</b>
        <p className="k" style={{ margin: "2px 0 4px" }}>La demande sera proposée à un autre livreur.</p>
        {MOTIFS_REFUS.map((m) => (
          <form key={m} action={refuserProposition.bind(null, p.id, m)}><button className="opt">{m}</button></form>
        ))}
        <button className="lnk" type="button" onClick={() => setRefus(false)} style={{ marginTop: 6 }}>‹ Retour à la demande</button>
      </div>
    );
  }

  return (
    <div className="offer" role="alert">
      <div className="row sp">
        <b style={{ fontSize: 18 }}>Nouvelle demande</b>
        <span className="pill go" aria-live="polite">{Math.max(restant, 0)} s</span>
      </div>
      <div className="timer"><i style={{ width: `${Math.max(0, (restant / 20) * 100)}%` }} /></div>
      <div className="price">{p.remuneration}</div>
      <p className="k" style={{ margin: "0 0 10px" }}>Revenu de la course</p>
      <dl className="dl" style={{ marginBottom: 14 }}>
        <dt>Restaurant</dt><dd><b>{p.restaurant}</b></dd>
        {p.adresseRestaurant && <><dt>Retrait</dt><dd>{p.adresseRestaurant}</dd></>}
        <dt>Livraison</dt><dd>{p.adresseClient}</dd>
        <dt>À encaisser</dt><dd>{p.aEncaisser}</dd>
      </dl>
      <div className="btns">
        <button className="btn red" type="button" onClick={() => setRefus(true)}>Refuser</button>
        <form action={accepterProposition.bind(null, p.id)}><button className="btn" style={{ width: "100%" }}>Accepter</button></form>
      </div>
    </div>
  );
}
