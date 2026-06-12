# Guichet — V1

> **Guichet permet aux agents IA de souscrire des services administratifs vérifiés pour leurs utilisateurs, en une conversation.**

Vertical de lancement : **la domiciliation d'entreprise** (un métier, pas cinq). Spec complète : `guichet-spec.md`.

## Les trois faces du produit

| Face | Où | Rôle |
|---|---|---|
| **Serveur MCP** | `/api/mcp` | 5 outils : infos réseau, recherche d'offres, fiche, souscription, statut |
| **Pages GEO** | `/` | comparatif public + schema.org — la page que ChatGPT/Perplexity citent |
| **Coffre + séquestre** | `/dossiers/[id]` | paiement humain, pièces hors-chat, fonds libérés à la livraison |

Plus : `/pro` (back-office prestataire — marquer livré = libérer les fonds), `/radar` (trafic agent temps réel), `/.well-known/agent-services.json` (découverte).

## Démarrer (30 secondes, mode démo)

```bash
npm install
npm run dev
```

Sans config : 4 prestataires fictifs (Paris ×2, Lyon, Marseille), 6 offres. Dossiers et événements en mémoire.

## La démo qui vend

1. Déployer sur Vercel (ou tunnel ngrok), définir `NEXT_PUBLIC_BASE_URL`.
2. claude.ai → Paramètres → Connecteurs → URL `https://votre-domaine/api/mcp`.
3. Scénario : « Je crée ma SASU, trouve-moi une domiciliation à Paris à moins de 30 € » → Claude compare (agréments inclus) → « souscris la moins chère, email x@y.fr » → lien de paiement → ouvrir `/radar` qui s'est rempli en direct.

## Machine à états du dossier

`pending_payment` → (paiement) → `awaiting_documents` → (dépôt pièces) → `in_review` → (prestataire livre) → `delivered` (fonds libérés).

En V1 les transitions sont des stubs POST (`/api/dossiers/[id]/pay|documents|deliver`). En production : `pay` = webhook Stripe Checkout/Connect, `documents` = upload Supabase Storage chiffré, `deliver` = action prestataire authentifiée déclenchant le transfert Connect.

## Production

1. Supabase : exécuter `supabase/schema.sql`, insérer les vrais prestataires (`verified=true` UNIQUEMENT après la checklist : Kbis, **agrément préfectoral**, RC pro, dossier-test, DPA).
2. Env : `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `NEXT_PUBLIC_BASE_URL`, `STRIPE_PAYMENT_LINK` (provisoire avant Connect).
3. ⚠️ Le mode mémoire est réservé au dev local — sur Vercel, configurez Supabase.

## Hors V1 (volontaire)

Stripe Connect complet · upload réel des pièces · multi-tenant prestataires · onboarding self-serve · avis publics. Voir spec §8.

## Les 3 premiers gestes après déploiement (avant tout code en plus)

1. Champ « Comment nous avez-vous connu ? (ChatGPT/IA) » dans le tunnel Cartegriz + filtre référents IA dans les analytics — mesurer la pente de la demande.
2. 5 appels prestataires (réseau/famille) : « branche-toi, gratuit, payé au dossier ».
3. 10 requêtes cibles testées chaque semaine sur ChatGPT/Perplexity : Guichet est-il cité ? (KPI GEO)

Stack : Next.js 15 · mcp-handler · Supabase · Vercel.
