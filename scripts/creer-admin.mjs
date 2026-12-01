// Crée un compte admin : node --env-file=.env.local scripts/creer-admin.mjs 0550000000 "Prénom Nom"
import { client, compte } from "./comptes.mjs";

const [tel, ...nom] = process.argv.slice(2);
if (!tel || !nom.length) {
  console.error('Usage : node --env-file=.env.local scripts/creer-admin.mjs 05XXXXXXXX "Prénom Nom"');
  process.exit(1);
}
const id = await compte(client(), "admin", nom.join(" "), tel);
console.log(`Compte admin prêt (${id}). Connexion sur /admin avec ce numéro et le code reçu par SMS.`);
