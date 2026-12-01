"use client";

import { useActionState } from "react";
import { entrerEnDemo, type EtatDemo } from "@/app/actions/demo";

type EspaceDemo = "restaurant" | "livreur";
const LIBELLES: Record<EspaceDemo, string> = { restaurant: "Restaurant", livreur: "Livreur" };

function Bouton({ espace, principal }: { espace: EspaceDemo; principal?: boolean }) {
  const [etat, agir, enCours] = useActionState<EtatDemo, FormData>(entrerEnDemo.bind(null, espace), {});
  return (
    <form action={agir}>
      <button className={`btn ${principal ? "" : "ghost"} demo-${espace}`} disabled={enCours}>
        {enCours ? "Ouverture…" : `Démo ${LIBELLES[espace]} : entrer directement`}
      </button>
      {etat.erreur && <div className="err" role="alert">{etat.erreur}</div>}
    </form>
  );
}

/** Accès direct aux espaces pour les démonstrations (sans numéro ni code). */
export function BoutonsDemo({ espaces = ["restaurant", "livreur"] }: { espaces?: EspaceDemo[] }) {
  return (
    <div className="demo">
      {espaces.map((e, i) => <Bouton key={e} espace={e} principal={espaces.length === 1 || i === 0} />)}
    </div>
  );
}
