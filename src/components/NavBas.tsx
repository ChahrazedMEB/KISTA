"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icone, type NomIcone } from "./Icone";

export function NavBas({ liens }: { liens: { href: string; libelle: string; icone: NomIcone }[] }) {
  const chemin = usePathname();
  const racine = liens[0]?.href;
  return (
    <nav className="nav">
      {liens.map((l) => {
        const actif = l.href === racine ? chemin === l.href : chemin.startsWith(l.href);
        return (
          <Link key={l.href} href={l.href} className={actif ? "on" : ""} aria-current={actif ? "page" : undefined}>
            <Icone nom={l.icone} />{l.libelle}
          </Link>
        );
      })}
    </nav>
  );
}
