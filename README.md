# KISTA · livreur clé en main

Application de livraison en scooter pour les restaurants (Algérie) : une seule application web installable (PWA) avec trois espaces.

| Espace | Adresse | Couleur | Pour qui |
| --- | --- | --- | --- |
| Restaurant | `/restaurant` | noir | demander un livreur, suivre ses courses |
| Livreur | `/livreur` | vert | recevoir les courses, valider récupération et remise, voir ses revenus |
| Back-office | `/admin` | noir | créer et activer les comptes, suivre l'activité |

Connexion partout par **numéro de téléphone + code SMS**. Les comptes sont créés uniquement depuis le back-office.

## Stack

- [Next.js](https://nextjs.org) 16 (App Router, server actions), TypeScript
- [Supabase](https://supabase.com) : base Postgres, connexion par téléphone (OTP SMS), règles d'accès (RLS), temps réel
- Hébergement prévu : Vercel (application) + Supabase région Europe

## Démarrer en local

Prérequis : Node 20+, Docker.

```bash
npm install
cp .env.example .env.local
cp supabase/.env.example supabase/.env
npx supabase start          # base locale ; affiche l'URL et les clés à copier dans .env.local
node --env-file=.env.local scripts/demo.mjs   # comptes de démo
npm run dev
```

Comptes de démo (code SMS : **123456**, aucun SMS réel n'est envoyé) :

| Rôle | Numéro |
| --- | --- |
| Admin | 0550 00 00 00 |
| Restaurant (Pizzeria El Bahia) | 0550 11 22 33 |
| Livreur activé (Yacine B.) | 0555 12 34 56 |
| Livreur à activer (Sofiane M.) | 0556 21 09 87 |

## Mise en production (résumé)

1. Créer un projet Supabase (région Europe), appliquer `supabase/migrations` (`npx supabase db push`).
2. Dans Supabase : Authentication > Sign In / Providers > Phone, activer et brancher un fournisseur SMS ; désactiver les inscriptions libres.
3. Créer le premier admin : `node --env-file=.env.local scripts/creer-admin.mjs 05XXXXXXXX "Prénom Nom"`.
4. Déployer sur Vercel avec les variables de `.env.example`.

## Plan

1. **Fondations** : base de données, connexion SMS, back-office des comptes ✓
2. **Restaurant** : création d'une demande, suivi, annulation, historique, note ✓
3. **Livreur** : réception avec compte à rebours de 20 s, récupération, remise, revenus, première attribution (tour de rôle) ✓
4. **Proximité et suivi** : livreur le plus proche (GPS), carte, lien de suivi client (WhatsApp / SMS) ← *étape actuelle*
5. Pilote avec 2 ou 3 restaurants, version Android
