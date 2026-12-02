"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { allerEnDemo } from "@/app/actions/demo";
import { Logo } from "./Logo";

type EspaceDemo = "restaurant" | "livreur";

const SECTIONS: { espace: EspaceDemo; titre: string; ecrans: { href: string; libelle: string }[] }[] = [
  { espace: "restaurant", titre: "Restaurant", ecrans: [
    { href: "/restaurant", libelle: "Nouvelle demande" },
    { href: "/restaurant/courses", libelle: "Mes courses" },
    { href: "/restaurant/compte", libelle: "Compte" },
  ] },
  { espace: "livreur", titre: "Livreur", ecrans: [
    { href: "/livreur", libelle: "Courses" },
    { href: "/livreur/revenus", libelle: "Revenus" },
    { href: "/livreur/activite", libelle: "Activité" },
    { href: "/livreur/profil", libelle: "Profil" },
  ] },
];

/** Menu affiché à gauche du téléphone sur ordinateur : accès direct à tous les écrans, pour les démos. */
export function MenuDemo({ espace }: { espace: EspaceDemo }) {
  const chemin = usePathname();
  return (
    <aside className="menu-demo" aria-label="Écrans de la démo">
      <Link href="/" className="md-logo"><Logo taille={30} /></Link>
      {SECTIONS.map((s) => (
        <section key={s.espace} className={s.espace === "livreur" ? "md-livreur" : ""}>
          <h3>{s.titre}</h3>
          {s.ecrans.map((e) => {
            const actif = chemin === e.href || (e.href !== `/${s.espace}` && chemin.startsWith(e.href));
            return s.espace === espace ? (
              <Link key={e.href} href={e.href} className={actif ? "on" : ""} aria-current={actif ? "page" : undefined}>{e.libelle}</Link>
            ) : (
              <form key={e.href} action={allerEnDemo.bind(null, s.espace, e.href)}>
                <button>{e.libelle}</button>
              </form>
            );
          })}
        </section>
      ))}
      <section>
        <h3>Back-office</h3>
        <Link href="/admin">Tableau de bord admin</Link>
      </section>
    </aside>
  );
}
