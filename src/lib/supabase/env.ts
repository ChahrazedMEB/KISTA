/** Nettoie une valeur copiée-collée : espaces, retours à la ligne et guillemets en trop. */
function propre(valeur: string | undefined): string {
  return (valeur ?? "").trim().replace(/^["']+|["']+$/g, "").trim();
}

/** Ne garde que https://xxx.supabase.co, même si l'adresse a été copiée avec un chemin (/rest/v1, /…). */
function urlPropre(valeur: string | undefined): string {
  const brut = propre(valeur);
  if (!brut) return "";
  try {
    return new URL(brut.includes("://") ? brut : `https://${brut}`).origin;
  } catch {
    return brut;
  }
}

export const SUPABASE_URL = urlPropre(process.env.NEXT_PUBLIC_SUPABASE_URL);
export const SUPABASE_PUBLISHABLE_KEY = propre(process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
export const SUPABASE_SECRET_KEY = propre(process.env.SUPABASE_SECRET_KEY);
