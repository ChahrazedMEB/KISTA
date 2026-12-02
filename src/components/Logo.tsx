/** Identité KISTA : un scooter de livraison avec son top-case et une clé (le livreur « clé en main »), sur un badge paprika. */
export function Badge({ taille = 36, fond = "var(--paprika)", trait = "#fff" }: { taille?: number; fond?: string; trait?: string }) {
  return (
    <svg width={taille} height={taille} viewBox="0 0 48 48" aria-hidden="true" className="badge">
      <rect width="48" height="48" rx="14" fill={fond} />
      {/* traits de vitesse */}
      <path d="M4 22h4M3 27h5" stroke={trait} strokeWidth="2.4" strokeLinecap="round" opacity=".75" />
      {/* top-case et clé */}
      <rect x="10" y="12" width="12" height="10" rx="2.5" fill={trait} />
      <circle cx="14.6" cy="17" r="2" fill="none" stroke={fond} strokeWidth="1.5" />
      <path d="M16.6 17h3.4M18.8 17v1.8" stroke={fond} strokeWidth="1.5" strokeLinecap="round" />
      {/* scooter */}
      <path d="M11 30.5c0-3 2.2-5 5-5h9l3-9.5" stroke={trait} strokeWidth="3.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M25.5 16h5.5" stroke={trait} strokeWidth="3" strokeLinecap="round" />
      <path d="M27 25.5h5a5 5 0 0 1 5 5" stroke={trait} strokeWidth="3.2" fill="none" strokeLinecap="round" />
      <circle cx="15" cy="34" r="4" fill="none" stroke={trait} strokeWidth="3" />
      <circle cx="34" cy="34" r="4" fill="none" stroke={trait} strokeWidth="3" />
    </svg>
  );
}

/** Logo complet : badge + « kista », avec un complément facultatif (Restaurant, Livreur, Admin…). */
export function Logo({ taille = 32, clair = false, complement, inverse = false }: { taille?: number; clair?: boolean; complement?: string; inverse?: boolean }) {
  return (
    <span className="logo-k" style={{ fontSize: taille * 0.82 }}>
      <Badge taille={taille} {...(inverse ? { fond: "#fff", trait: "var(--paprika)" } : {})} />
      <span className="logo-mot" style={{ color: clair ? "#fff" : "var(--nuit)" }}>kista</span>
      {complement && <span className="logo-comp" style={{ color: clair ? "rgba(255,255,255,.72)" : "var(--m)" }}>{complement}</span>}
    </span>
  );
}
