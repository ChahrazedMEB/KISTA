// Données de démo (local) : node --env-file=.env.local scripts/demo.mjs
// Les numéros ci-dessous sont déclarés dans supabase/config.toml : le code SMS est toujours 123456.
import { client, compte } from "./comptes.mjs";

const sb = client();

await compte(sb, "admin", "Admin démo", "0550000000");

const resto = await compte(sb, "restaurant", "Pizzeria El Bahia", "0550112233");
await sb.from("restaurants").upsert({
  id: resto, nom: "Pizzeria El Bahia", adresse: "12 bd de la Soummam, Oran", quartier: "Gambetta",
  formule: "Attitré", conseiller_nom: "Nadia", conseiller_telephone: "213555000000",
});

const yacine = await compte(sb, "livreur", "Yacine B.", "0555123456");
await sb.from("livreurs").upsert({ id: yacine, nom: "Yacine B.", active: true, scooter: "Scooter 125 · 01234-125-31" });

const sofiane = await compte(sb, "livreur", "Sofiane M.", "0556210987");
await sb.from("livreurs").upsert({ id: sofiane, nom: "Sofiane M.", active: false, scooter: "Scooter 125 · 04567-125-31" });

console.log(`Données de démo prêtes. Code SMS : 123456
  Admin       0550 00 00 00  → /admin
  Restaurant  0550 11 22 33  → /restaurant  (Pizzeria El Bahia)
  Livreur     0555 12 34 56  → /livreur     (Yacine B., activé)
  Livreur     0556 21 09 87  → /livreur     (Sofiane M., à activer)`);
