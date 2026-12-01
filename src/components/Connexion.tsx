"use client";

import { startTransition, useActionState } from "react";
import { connexion, type EtatConnexion } from "@/app/actions/connexion";
import type { Espace } from "@/lib/session";
import { formaterTelephone } from "@/lib/telephone";
import { BoutonsDemo } from "./BoutonsDemo";

const TITRES: Record<Espace, string> = { restaurant: "Restaurant", livreur: "Livreur", admin: "Admin" };
const AIDES: Record<Espace, string> = {
  restaurant: "Votre compte est créé par notre équipe. Utilisez le numéro communiqué à votre conseiller.",
  livreur: "Votre compte doit avoir été activé par votre responsable.",
  admin: "Accès réservé à l'équipe KISTA.",
};

export function Connexion({ espace }: { espace: Espace }) {
  const [etat, agir, enCours] = useActionState<EtatConnexion, FormData>(connexion.bind(null, espace), { etape: "telephone" });
  const tel = etat.telephone ?? "";
  const envoyerIntention = (intention: string) => {
    const f = new FormData();
    f.set("intention", intention);
    f.set("telephone", tel);
    startTransition(() => agir(f));
  };

  if (etat.etape === "telephone") {
    return (
      <form action={agir} className="scr" key="tel">
        <div className="logo"><span>KISTA</span>{TITRES[espace]}</div>
        <p className="k" style={{ margin: "0 0 18px" }}>Livreur clé en main</p>
        <p style={{ fontWeight: 700, fontSize: 18, margin: 0 }}>Connexion</p>
        <label htmlFor="telephone">Numéro de téléphone{espace === "restaurant" ? " enregistré" : ""}</label>
        <input id="telephone" name="telephone" inputMode="tel" autoComplete="tel" placeholder="05xx xx xx xx"
          defaultValue={/^213\d{9}$/.test(tel) ? formaterTelephone(tel) : tel} className={etat.erreur ? "bad" : ""} required />
        {etat.erreur && <div className="err" role="alert">{etat.erreur}</div>}
        <div className="grow" />
        <button className="btn" name="intention" value="envoyer" disabled={enCours}>{enCours ? "Envoi…" : "Recevoir un code par SMS"}</button>
        <p className="hint">{AIDES[espace]}</p>
        {espace !== "admin" && <div style={{ marginTop: 14 }}><BoutonsDemo espaces={[espace]} /></div>}
      </form>
    );
  }

  return (
    <form action={agir} className="scr" key="code">
      <div className="logo"><span>KISTA</span>{TITRES[espace]}</div>
      <button className="lnk" type="button" onClick={() => envoyerIntention("modifier")}>‹ Modifier le numéro</button>
      <p style={{ fontWeight: 700, fontSize: 18, margin: "6px 0 0" }}>Saisissez le code</p>
      <p className="k" style={{ margin: "2px 0 0" }}>Envoyé par SMS au {formaterTelephone(tel)}</p>
      <input type="hidden" name="telephone" value={tel} />
      <input type="hidden" name="intention" value="verifier" />
      <label htmlFor="code">Code à 6 chiffres</label>
      <input id="code" name="code" className={`code ${etat.erreur ? "bad" : ""}`} inputMode="numeric" maxLength={6}
        autoComplete="one-time-code" autoFocus />
      {etat.erreur && <div className="err" role="alert">{etat.erreur}</div>}
      <button className="lnk" type="button" onClick={() => envoyerIntention("renvoyer")} disabled={enCours}>
        {etat.renvoye ? "Nouveau code envoyé" : "Renvoyer le code"}
      </button>
      <div className="grow" />
      <button className="btn" disabled={enCours}>{enCours ? "Vérification…" : "Se connecter"}</button>
    </form>
  );
}
