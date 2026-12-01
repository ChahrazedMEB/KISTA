export type StatutCourse = "recherche" | "aucun_livreur" | "attribuee" | "recuperee" | "livree" | "annulee";

export const LIBELLES_STATUT: Record<StatutCourse, { libelle: string; classe: string }> = {
  recherche: { libelle: "Recherche", classe: "wait" },
  aucun_livreur: { libelle: "Aucun livreur", classe: "off" },
  attribuee: { libelle: "En route", classe: "wait" },
  recuperee: { libelle: "Récupérée", classe: "go" },
  livree: { libelle: "Livrée", classe: "" },
  annulee: { libelle: "Annulée", classe: "off" },
};

export const EN_COURS: StatutCourse[] = ["recherche", "aucun_livreur", "attribuee", "recuperee"];

export function heure(iso: string | null | undefined): string {
  if (!iso) return "";
  return new Date(iso).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit", timeZone: "Africa/Algiers" });
}

export function montant(n: number): string {
  return n.toLocaleString("fr-FR").replace(/ | /g, " ") + " DA";
}

/** Début de la journée en Algérie (UTC+1, pas d'heure d'été), au format ISO. */
export function debutDuJourAlger(): string {
  const maintenant = new Date(Date.now() + 60 * 60 * 1000);
  maintenant.setUTCHours(0, 0, 0, 0);
  return new Date(maintenant.getTime() - 60 * 60 * 1000).toISOString();
}

/** Date ISO d'il y a n jours. */
export function ilYa(jours: number): string {
  return new Date(Date.now() - jours * 24 * 3600 * 1000).toISOString();
}

export const MOTIFS_REFUS = ["Trop loin de ma position", "Problème de scooter", "Je termine une course", "Autre raison"];

/** Secondes restantes avant une échéance (0 si dépassée). */
export function secondesAvant(iso: string): number {
  return Math.max(0, Math.round((new Date(iso).getTime() - Date.now()) / 1000));
}
