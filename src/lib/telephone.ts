/** Numéros algériens mobiles : 05, 06 ou 07 suivis de 8 chiffres. */

/** Convertit « 0550 11 22 33 », « +213 550 11 22 33 »… en « 213550112233 ». Renvoie null si invalide. */
export function normaliserTelephone(saisie: string): string | null {
  let d = String(saisie ?? "").replace(/\D/g, "");
  if (d.startsWith("00213")) d = d.slice(2);
  if (d.startsWith("213")) d = "0" + d.slice(3);
  if (!/^0[5-7]\d{8}$/.test(d)) return null;
  return "213" + d.slice(1);
}

/** « 213550112233 » → « 0550 11 22 33 » */
export function formaterTelephone(tel: string | null | undefined): string {
  if (!tel) return "";
  const d = tel.replace(/\D/g, "");
  const local = d.startsWith("213") ? "0" + d.slice(3) : d;
  if (local.length !== 10) return tel;
  return `${local.slice(0, 4)} ${local.slice(4, 6)} ${local.slice(6, 8)} ${local.slice(8)}`;
}

/** Lien WhatsApp à partir d'un numéro (format local ou international). */
export function lienWhatsApp(tel: string, message?: string): string {
  const n = normaliserTelephone(tel) ?? tel.replace(/\D/g, "");
  return `https://wa.me/${n}${message ? `?text=${encodeURIComponent(message)}` : ""}`;
}
