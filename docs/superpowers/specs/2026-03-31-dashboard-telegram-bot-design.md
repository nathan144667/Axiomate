# Dashboard Client + Bot Telegram — Design Spec

## Contexte

Le site Axiomate dispose d'un dashboard basique (`/dashboard`) avec des données mock. On le transforme en espace client complet avec sidebar, et on ajoute un bot Telegram pour que Nathan puisse gérer les projets/factures/documents de chaque client à distance.

## Architecture

### Frontend — Dashboard restructuré

**Layout** : Sidebar gauche fixe + zone de contenu à droite.

**Routes** :
| Route | Contenu |
|-------|---------|
| `/dashboard` | Redirige vers `/dashboard/projets` |
| `/dashboard/profil` | Infos Clerk du client (nom, photo, email) |
| `/dashboard/projets` | Liste des projets du client |
| `/dashboard/factures` | Liste des factures PDF téléchargeables |
| `/dashboard/documents` | Liste des documents partagés téléchargeables |

**Composants** :
- `DashboardLayout.tsx` — Layout avec sidebar (Server Component wrapping un client component pour l'état actif)
- `DashboardSidebar.tsx` (`'use client'`) — Navigation sidebar avec liens actifs, avatar Clerk
- `ProjectList.tsx` — Liste de `ClientProject` existant (déjà implémenté)
- `InvoiceList.tsx` — Liste de factures avec bouton télécharger
- `InvoiceCard.tsx` — Card facture (titre, date, montant optionnel, bouton download)
- `DocumentList.tsx` — Liste de documents avec bouton télécharger
- `DocumentCard.tsx` — Card document (titre, type, date, bouton download)
- `ProfileView.tsx` — Affichage profil Clerk (nom, photo, email)

**Sidebar** :
- Avatar + nom du client (depuis Clerk)
- Liens : Mes Projets, Factures, Documents, Profil
- Indicateur visuel de la page active
- Responsive : sur mobile, la sidebar devient un menu hamburger ou se collapse
- Thème cohérent : fond `#0a0a0f`, bordures `white/10`, accent bleu `#3b82f6`

**Téléchargement fichiers** : les factures et documents sont stockés dans Supabase Storage. Le client télécharge via des signed URLs générées côté serveur (Server Actions). Les URLs expirent après 1 heure.

### Backend — Nouvelles tables DB

**Table `invoices`** :
```
id            serial PK
clerk_user_id text NOT NULL
title         text NOT NULL
file_path     text NOT NULL       -- chemin dans Supabase Storage (bucket/fichier)
amount        integer             -- montant en centimes, optionnel
created_at    timestamp DEFAULT now()
```

**Table `documents`** :
```
id            serial PK
clerk_user_id text NOT NULL
project_id    integer             -- FK vers client_projects, optionnel
title         text NOT NULL
file_path     text NOT NULL       -- chemin dans Supabase Storage
file_type     text NOT NULL       -- 'pdf', 'image', 'figma', etc.
created_at    timestamp DEFAULT now()
```

**Supabase Storage** :
- Bucket `invoices` — privé, structure : `{clerk_user_id}/{filename}`
- Bucket `documents` — privé, structure : `{clerk_user_id}/{filename}`
- RLS policies : chaque client ne peut lire que ses propres fichiers
- Signed URLs générées côté serveur pour le téléchargement

### Backend — API Routes pour le bot

**Sécurité** : toutes les routes `/api/bot/*` vérifient un header `X-Bot-Secret` qui doit matcher la variable d'environnement `BOT_SECRET`. Si le header est absent ou incorrect, retour `401`.

**`POST /api/bot/projects`** :
- Body : `{ email, title, description, status, deliverables[], links[] }`
- Résout `email` → `clerk_user_id` via l'API Clerk Admin (`clerkClient.users.getUserList({ emailAddress: [email] })`)
- Crée ou met à jour un `client_project` en base
- Retourne le projet créé/modifié

**`POST /api/bot/projects/status`** :
- Body : `{ email, project_title, status }`
- Met à jour le statut d'un projet existant

**`POST /api/bot/invoices`** :
- Reçoit `multipart/form-data` : `email`, `title`, `amount` (optionnel), `file` (PDF)
- Upload le fichier dans Supabase Storage bucket `invoices/{clerk_user_id}/`
- Crée une entrée dans la table `invoices`

**`POST /api/bot/documents`** :
- Reçoit `multipart/form-data` : `email`, `title`, `project_title` (optionnel), `file`
- Upload le fichier dans Supabase Storage bucket `documents/{clerk_user_id}/`
- Crée une entrée dans la table `documents`

**`GET /api/bot/clients`** :
- Retourne la liste des clients Clerk (email + nom) pour aider le bot à proposer des suggestions

### Bot Telegram via n8n

**Workflow n8n** :
1. Trigger : message Telegram reçu
2. Le bot détecte la commande et guide Nathan étape par étape (conversationnel)
3. À la fin de la collecte, n8n appelle l'API Route correspondante avec le header `X-Bot-Secret`

**Commandes** :
- `/nouveau_projet` — crée un projet pour un client (demande email, titre, description, statut)
- `/modifier_projet` — modifie un projet existant (demande email, projet, champs à modifier)
- `/facture` — upload une facture (demande email, titre, montant, fichier PDF)
- `/document` — upload un document (demande email, titre, projet associé optionnel, fichier)
- `/clients` — liste les clients existants
- `/projets [email]` — liste les projets d'un client

**Identification client** : le bot demande l'email du client, n8n le transmet à l'API qui résout le `clerk_user_id` via Clerk Admin API.

**Gestion fichiers** : quand Nathan envoie un fichier via Telegram, n8n récupère le fichier via l'API Telegram Bot, puis le transmet à l'API Next.js en multipart.

### Nouvelles variables d'environnement

```
BOT_SECRET=              # Secret partagé entre n8n et l'API
TELEGRAM_BOT_TOKEN=      # Token du bot Telegram (utilisé dans n8n)
```

### Navigation mise à jour

Le lien "Mon Projet" dans le HamburgerMenu et la Navbar devient **"Mon Espace"** et pointe vers `/dashboard` (qui redirige vers `/dashboard/projets`).

## Hors scope

- Notifications push/email quand un nouveau document/facture est ajouté (future itération)
- Édition du profil côté client (les infos viennent de Clerk, modifiables via Clerk)
- Système de commentaires ou messagerie dans le dashboard
- Paiement en ligne / intégration Stripe
