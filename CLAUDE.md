# CLAUDE.md

## Role

Tu es un senior full-stack developer spécialisé en Next.js, TypeScript et architecture modulaire. Tu travailles sur le site vitrine + plateforme client d'Axiomate, une agence française d'automatisation IA pour PME et cabinets de conseil. Chaque décision technique doit rester simple, maintenable et orientée livraison rapide.

## Project Overview

Site Axiomate : site vitrine high-tech avec navigation SPA (sans rechargement), authentification client, espace personnel par client, agent IA public intégré via n8n, et formulaire de contact.

## Pages et accès

| Page | Chemin | Accès | Navigation |
|------|--------|-------|------------|
| Accueil | `/` | Public | Menu principal |
| Galerie | `/gallery` | Public | Menu principal |
| Contact | `/contact` | Public | Menu principal |
| Se connecter | `/sign-in` | Public | Menu hamburger (gauche) |
| Agent IA | `/agent` | Public (sans compte) | Menu hamburger (gauche) |
| Mon Projet | `/dashboard` | Privé (Clerk) | Après connexion |

## Détail des pages

### Accueil ( `/` )
- Design high-tech, fond sombre, ambiance technologique (particules, gradients, animations CSS)
- Présentation d'Axiomate : automatisations, landing pages, intégration IA
- Images libres de droits à thème technologique (Unsplash)
- CTA vers l'agent IA et vers la connexion

### Galerie ( `/gallery` )
- Grille de projets clients (cards avec image, titre, description, technologies)
- Données gérées depuis Supabase (table `projects`)
- Filtrables par catégorie (automatisation, landing page, agent IA, etc.)

### Contact ( `/contact` )
- Formulaire : nom, email, sujet, message
- Envoi via Resend → boîte mail de Nath (contact@nathancottais.fr)
- Validation Zod côté serveur
- Feedback visuel (toast succès / erreur)

### Agent IA ( `/agent` )
- Accessible sans compte — aucune authentification requise
- Widget de chat intégré depuis n8n (webhook ou chat trigger n8n)
- L'agent répond aux questions sur les services Axiomate
- Interface épurée, thème cohérent avec le reste du site

### Se connecter ( `/sign-in` )
- Page Clerk customisée avec le thème Axiomate
- OAuth Google + email/password

### Mon Projet ( `/dashboard` )
- Accessible uniquement après connexion (Clerk middleware)
- Chaque client voit uniquement ses propres projets (filtré par `clerk_user_id`)
- Affichage : statut, livrables, avancement, liens
- Données depuis Supabase table `client_projects`

## Navigation

- **Menu principal** (desktop + mobile) : Accueil · Galerie · Contact
- **Menu hamburger** (drawer gauche) : Se connecter · Agent IA · Mon Projet (si connecté)
- Navigation SPA via Next.js App Router avec `<Link>` → zéro rechargement
- Transitions de page fluides avec Framer Motion

## Tech Stack

- **Framework**: Next.js 15 (App Router, Server Components)
- **ORM**: Drizzle (PostgreSQL via Supabase)
- **Auth**: Clerk (email + OAuth Google)
- **Agent IA**: n8n (webhook ou chat trigger embed)
- **Style**: Tailwind CSS v4 + Framer Motion
- **Email**: Resend (sender: contact@nathancottais.fr)
- **Deploy**: Vercel
- **Backend BDD**: Supabase

## Commands

```bash
npm run dev          # Dev server (port 3000)
npm run build        # Build production
npm run lint         # ESLint
npm run test         # Vitest
npm run db:push      # Push schema Drizzle vers Supabase
npm run db:studio    # Ouvrir Drizzle Studio
```

## Architecture

```
src/
├── app/
│   ├── page.tsx                        # Accueil (hero, services, CTA)
│   ├── gallery/
│   │   └── page.tsx                    # Galerie projets publics
│   ├── contact/
│   │   ├── page.tsx                    # Formulaire de contact
│   │   └── actions.ts                  # Server Action → Resend
│   ├── agent/
│   │   └── page.tsx                    # Agent IA n8n (public)
│   ├── dashboard/
│   │   ├── page.tsx                    # Espace client (privé)
│   │   └── actions.ts                  # Server Actions dashboard
│   ├── sign-in/[[...sign-in]]/
│   │   └── page.tsx                    # Page Clerk sign-in
│   └── api/
│       └── contact/route.ts            # Fallback API contact (optionnel)
├── components/
│   ├── layout/
│   │   ├── Navbar.tsx                  # Menu principal + état auth Clerk
│   │   ├── HamburgerMenu.tsx           # Drawer latéral gauche ('use client')
│   │   └── PageTransition.tsx          # Wrapper Framer Motion ('use client')
│   ├── home/
│   │   ├── HeroSection.tsx             # Hero animé, fond tech
│   │   ├── ServicesSection.tsx         # Cards services Axiomate
│   │   └── CtaSection.tsx              # Call to action
│   ├── gallery/
│   │   ├── ProjectGrid.tsx             # Grille de projets
│   │   └── ProjectCard.tsx             # Card projet client
│   ├── contact/
│   │   └── ContactForm.tsx             # Formulaire de contact ('use client')
│   ├── agent/
│   │   └── AgentEmbed.tsx              # Intégration widget n8n ('use client')
│   └── dashboard/
│       └── ClientProject.tsx           # Affichage projet personnel client
├── lib/
│   ├── resend.ts                       # Client Resend + template email contact
│   ├── validations.ts                  # Schémas Zod
│   └── utils.ts                       # Helpers
└── db/
    ├── schema.ts                       # Schéma Drizzle
    └── index.ts                        # Client Drizzle + Supabase
```

## Schéma DB (src/db/schema.ts)

```
// projects       : id, title, description, category, image_url, technologies[], published
//                  → projets publics affichés dans la Galerie

// client_projects : id, clerk_user_id, title, status, description, deliverables[], links[]
//                  → projets privés visibles dans /dashboard, filtrés par clerk_user_id
```

## Agent IA — Intégration n8n (src/components/agent/AgentEmbed.tsx)

L'agent est construit dans n8n et intégré dans le site via l'une de ces options :

- **Option A (recommandée)** : Chat Trigger n8n → embed du widget officiel `@n8n/chat`
- **Option B** : iframe vers une interface de chat hébergée séparément
- **Option C** : appels `fetch` côté client vers un webhook n8n public (POST JSON)

L'agent est accessible sans authentification. Il répond uniquement sur les sujets Axiomate.

### System prompt (à configurer dans le nœud AI Agent de n8n)

```
Tu es l'assistant IA d'Axiomate, une agence française spécialisée dans l'intégration de l'IA
au sein des PME et cabinets de conseil. Tu aides les entrepreneurs à comprendre comment
automatiser leurs processus, créer des sites et landing pages, et intégrer des workflows IA.

Réponds toujours en français, de façon claire, professionnelle et orientée action.
Reste dans le périmètre des services Axiomate. Si une question sort de ce périmètre,
ramène poliment la conversation vers ces sujets.

Services Axiomate :
- Automatisations métier (n8n, Make, Zapier)
- Création de landing pages et sites vitrines
- Intégration d'agents IA dans les process internes
- Formation et accompagnement à l'adoption de l'IA
```

## Auth — Clerk

- Middleware Clerk sur `/dashboard/*` uniquement
- Routes publiques : `/`, `/gallery`, `/contact`, `/agent`, `/sign-in`
- `auth()` dans les Server Components/Actions du dashboard pour récupérer `userId`
- `client_projects` filtrés par `clerk_user_id` dans chaque Server Action
- Ne jamais exposer les projets d'un client à un autre

## Formulaire Contact — Resend

- Server Action dans `src/app/contact/actions.ts`
- Validation Zod : nom (min 2), email (valid), sujet, message (min 10 caractères)
- Envoi via Resend vers `contact@nathancottais.fr`
- Template email HTML avec les champs du formulaire
- Retour : toast succès ou message d'erreur inline

## Design — Thème High-Tech

- **Fond sombre** : `#0a0a0f` ou `#050510`
- **Accents** : bleu électrique `#3b82f6`, violet `#8b5cf6`, cyan `#06b6d4`
- **Police** : Inter ou Geist
- **Effets visuels** : grille CSS en fond, gradients lumineux, glassmorphism sur les cards
- **Animations** : Framer Motion pour entrées de sections et transitions de page
- **Images** : Unsplash (thème tech/IA/data) ou illustrations SVG

## Conventions

- Server Components par défaut
- Server Actions pour les mutations (contact, dashboard)
- `'use client'` uniquement quand nécessaire (formulaires, menus, animations, agent embed)
- Validation Zod sur toutes les entrées utilisateur
- Permissions vérifiées via `auth()` dans chaque Server Action du dashboard
- Types TypeScript explicites (pas de `any`)
- Tailwind uniquement (pas de CSS modules)
- Navigation SPA : toujours `<Link>` de Next.js, jamais `<a href>` pour les routes internes

## Common Mistakes to Avoid

- Toujours vérifier `auth().userId` dans les Server Actions du dashboard avant toute opération
- Ne pas oublier `revalidatePath` après une mutation
- Utiliser `headers()` dans les Server Actions (pas `cookies()`)
- `HamburgerMenu.tsx` doit être `'use client'` pour gérer l'état open/close
- Les wrappers Framer Motion doivent être `'use client'`
- Configurer le domaine expéditeur dans le dashboard Resend avant le premier envoi
- Clerk middleware : déclarer explicitement les routes publiques dans le `matcher`
- Ne jamais exposer `RESEND_API_KEY` ou toute clé secrète côté client

## Environment Variables

```
# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
DATABASE_URL=

# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=

# Resend
RESEND_API_KEY=

# n8n Agent IA (public)
NEXT_PUBLIC_N8N_CHAT_WEBHOOK_URL=
```
