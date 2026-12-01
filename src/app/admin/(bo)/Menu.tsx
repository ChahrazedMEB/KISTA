"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function Menu({ aActiver, enCours }: { aActiver: number; enCours: number }) {
  const chemin = usePathname();
  const liens: [string, string, number][] = [
    ["/admin", "Tableau de bord", 0],
    ["/admin/restaurants", "Restaurants", 0],
    ["/admin/livreurs", "Livreurs", aActiver],
    ["/admin/courses", "Courses", enCours],
  ];
  return (
    <>
      {liens.map(([href, libelle, badge]) => {
        const actif = href === "/admin" ? chemin === href : chemin.startsWith(href);
        return (
          <Link key={href} href={href} className={actif ? "on" : ""} aria-current={actif ? "page" : undefined}>
            {libelle}{badge ? <em>{badge}</em> : null}
          </Link>
        );
      })}
    </>
  );
}
