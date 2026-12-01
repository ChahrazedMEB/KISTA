"use server";

import { revalidatePath } from "next/cache";
import { clientServeur } from "@/lib/supabase/serveur";

export async function changerDisponibilite(nouvelle: "actif" | "pause") {
  const supabase = await clientServeur();
  const { error } = await supabase.rpc("changer_ma_disponibilite", { nouvelle });
  if (error) console.error("Changement de disponibilité refusé", error.message);
  revalidatePath("/livreur", "layout");
}
