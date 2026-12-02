/** Identité KISTA : un scooter de livraison de profil avec son top-case (le livreur « clé en main »), sur un badge paprika. */
export function Badge({ taille = 36, fond = "var(--paprika)", trait = "#fff" }: { taille?: number; fond?: string; trait?: string }) {
  return (
    <svg width={taille} height={taille} viewBox="0 0 48 48" aria-hidden="true" className="badge">
      <rect width="48" height="48" rx="14" fill={fond} />
      {/* top-case */}
      <rect x="6" y="8.5" width="12" height="9" rx="2.5" fill={trait} />
      {/* selle */}
      <rect x="9" y="19" width="13" height="3.4" rx="1.7" fill={trait} />
      {/* carénage arrière, plancher, tablier et guidon */}
      <path d="M6.5 32c0-5.5 3.8-9 9.5-9h7v9z" fill={trait} />
      <rect x="20" y="28.5" width="11" height="3.5" rx="1" fill={trait} />
      <path d="M28 32l4.6-18h3.2l-4 18z" fill={trait} />
      <path d="M30.5 13.2h7" stroke={trait} strokeWidth="3" strokeLinecap="round" />
      {/* roues */}
      <circle cx="13" cy="35" r="5.2" fill={trait} />
      <circle cx="13" cy="35" r="2" fill={fond} />
      <circle cx="35.5" cy="35" r="5.2" fill={trait} />
      <circle cx="35.5" cy="35" r="2" fill={fond} />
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
