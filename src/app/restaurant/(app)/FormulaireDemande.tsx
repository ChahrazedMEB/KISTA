"use client";

import { useActionState, useState } from "react";
import { creerDemande, type EtatDemande } from "./actions";

export function FormulaireDemande({ adressesRecentes }: { adressesRecentes: string[] }) {
  const [etat, envoyer, enCours] = useActionState<EtatDemande, FormData>(creerDemande, {});
  const [adresse, setAdresse] = useState("");
  const [client, setClient] = useState("");
  const [montant, setMontant] = useState("");
  const [note, setNote] = useState("");
  const [dejaPaye, setDejaPaye] = useState(false);

  return (
    <form action={envoyer} style={{ display: "contents" }}>
      <label htmlFor="adresse">Adresse de livraison</label>
      <input id="adresse" name="adresse" value={adresse} onChange={(e) => setAdresse(e.target.value)} maxLength={200}
        placeholder="Quartier, rue, bâtiment" className={etat.champ === "adresse" ? "bad" : ""} autoComplete="off" />
      {adressesRecentes.length > 0 && (
        <div className="chips" aria-label="Adresses récentes">
          {adressesRecentes.map((a) => (
            <button type="button" key={a} className={a === adresse ? "on" : ""} onClick={() => setAdresse(a)}>{a}</button>
          ))}
        </div>
      )}

      <label htmlFor="client">Numéro du client</label>
      <input id="client" name="client" value={client} onChange={(e) => setClient(e.target.value)} inputMode="tel" placeholder="06xx xx xx xx" className={etat.champ === "client" ? "bad" : ""} />

      <label htmlFor="montant">Montant à encaisser <span>(en DA)</span></label>
      {dejaPaye ? (
        <input id="montant" value="Commande déjà payée" disabled />
      ) : (
        <input id="montant" name="montant" value={montant} onChange={(e) => setMontant(e.target.value)} inputMode="numeric" placeholder="Ex. 2650" className={etat.champ === "montant" ? "bad" : ""} />
      )}
      <div className="chips">
        <button type="button" className={dejaPaye ? "on" : ""} aria-pressed={dejaPaye} onClick={() => setDejaPaye(!dejaPaye)}>Déjà payée</button>
      </div>

      <label htmlFor="note">Note pour le livreur <span>(facultatif)</span></label>
      <textarea id="note" name="note" value={note} onChange={(e) => setNote(e.target.value)} maxLength={280} placeholder="Ex. sonner à l'interphone, 3e étage" />

      {etat.erreur && <div className="err" role="alert">{etat.erreur}</div>}
      <div className="grow" />
      <button className="btn" disabled={enCours}>{enCours ? "Envoi…" : "Trouver un livreur"}</button>
    </form>
  );
}
