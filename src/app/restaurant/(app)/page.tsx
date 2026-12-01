import { clientServeur } from "@/lib/supabase/serveur";
import { restaurantConnecte } from "./donnees";
import { FormulaireDemande } from "./FormulaireDemande";

export default async function Livrer() {
  const { restaurant } = await restaurantConnecte();
  const supabase = await clientServeur();
  const { data } = await supabase
    .from("courses")
    .select("adresse_livraison")
    .eq("restaurant_id", restaurant.id)
    .order("cree_le", { ascending: false })
    .limit(30);
  const recentes = [...new Set((data ?? []).map((c) => c.adresse_livraison))].slice(0, 4);

  return (
    <main className="scr">
      <p className="k" style={{ margin: "8px 0 0" }}>{restaurant.nom}</p>
      <h1 className="hd" style={{ marginTop: 2, marginBottom: 4 }}>Nouvelle demande</h1>
      <FormulaireDemande adressesRecentes={recentes} />
    </main>
  );
}
