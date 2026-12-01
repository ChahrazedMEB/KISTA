const CHEMINS = {
  accueil: <path d="M3 11l9-7 9 7v9H5v-9" />,
  liste: <path d="M8 6h13M8 12h13M8 18h13M3 6h1M3 12h1M3 18h1" />,
  utilisateur: <><circle cx="12" cy="8" r="4" /><path d="M4 21c1-4 4-6 8-6s7 2 8 6" /></>,
  portefeuille: <><rect x="3" y="6" width="18" height="13" rx="2" /><path d="M16 12h2" /></>,
  horloge: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  pause: <path d="M9 5v14M15 5v14" />,
  verrou: <><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 018 0v4" /></>,
  coche: <path d="M5 12l5 5 9-10" />,
  telephone: <path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2" />,
  etoile: <path d="M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z" />,
  croix: <path d="M6 6l12 12M18 6L6 18" />,
  carte: <><path d="M12 21s-7-6.2-7-11a7 7 0 0114 0c0 4.8-7 11-7 11z" /><circle cx="12" cy="10" r="2.5" /></>,
} as const;

export type NomIcone = keyof typeof CHEMINS;

export function Icone({ nom, className = "ico" }: { nom: NomIcone; className?: string }) {
  return <svg viewBox="0 0 24 24" className={className} aria-hidden="true">{CHEMINS[nom]}</svg>;
}
