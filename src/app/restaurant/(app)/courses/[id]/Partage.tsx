"use client";

import { useState } from "react";
import { montant } from "@/lib/courses";

/** Envoi du lien de suivi au client : WhatsApp, SMS ou copie. */
export function Partage({ lien, telephoneClient, restaurant, aPayer }: { lien: string; telephoneClient: string; restaurant: string; aPayer: number }) {
  const [copie, setCopie] = useState(false);
  const paiement = aPayer ? ` Montant à régler au livreur : ${montant(aPayer)}.` : " Votre commande est déjà payée.";
  const message = `Bonjour, votre commande ${restaurant} est en route.${paiement} Suivez votre livreur en direct : ${lien}`;
  return (
    <div className="box">
      <b>Partager le suivi avec le client</b>
      <p className="k" style={{ margin: "2px 0 10px" }}>Le client voit où est le livreur, sans créer de compte.</p>
      <div className="btns">
        <a className="btn" href={`https://wa.me/${telephoneClient}?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener">WhatsApp</a>
        <a className="btn ghost" style={{ background: "#fff" }} href={`sms:+${telephoneClient}?body=${encodeURIComponent(message)}`}>SMS</a>
      </div>
      <button className="lnk" type="button" onClick={async () => {
        try { await navigator.clipboard.writeText(lien); setCopie(true); } catch { setCopie(false); }
      }}>{copie ? "Lien copié" : "Copier le lien"}</button>
    </div>
  );
}
