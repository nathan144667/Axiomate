# Dashboard Client + Bot Telegram — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Transform the existing mock dashboard into a full client portal with sidebar navigation (Profil, Projets, Factures, Documents) and build API routes that a Telegram bot (via n8n) can call to manage client data remotely.

**Architecture:** Next.js App Router nested layout for `/dashboard/*` with a shared sidebar component. Drizzle ORM for DB (existing pattern). Supabase JS client for Storage (signed URLs). API routes secured by shared secret for the bot. Clerk Admin API to resolve email → user ID.

**Tech Stack:** Next.js 16, Drizzle ORM, Supabase Storage, Clerk Admin API, Tailwind CSS v4, Framer Motion

---

## File Structure

### New files
```
src/app/dashboard/layout.tsx              — Dashboard layout with sidebar wrapper
src/app/dashboard/projets/page.tsx        — Projects list (moved from dashboard/page.tsx)
src/app/dashboard/profil/page.tsx         — Profile view (Clerk user info)
src/app/dashboard/factures/page.tsx       — Invoices list + download
src/app/dashboard/documents/page.tsx      — Documents list + download
src/app/dashboard/actions.ts              — Server Actions (download signed URLs)
src/components/dashboard/DashboardSidebar.tsx  — Client sidebar with active link
src/components/dashboard/InvoiceCard.tsx   — Invoice card component
src/components/dashboard/DocumentCard.tsx  — Document card component
src/components/dashboard/ProfileView.tsx   — Profile display component
src/components/dashboard/EmptyState.tsx    — Reusable empty state component
src/lib/supabase.ts                       — Supabase client (for Storage)
src/lib/bot-auth.ts                       — Bot secret verification helper
src/app/api/bot/projects/route.ts         — Bot API: create/update projects
src/app/api/bot/projects/status/route.ts  — Bot API: update project status
src/app/api/bot/invoices/route.ts         — Bot API: upload invoices
src/app/api/bot/documents/route.ts        — Bot API: upload documents
src/app/api/bot/clients/route.ts          — Bot API: list clients
```

### Modified files
```
src/db/schema.ts                          — Add invoices + documents tables
src/app/dashboard/page.tsx                — Redirect to /dashboard/projets
src/components/layout/HamburgerMenu.tsx   — "Mon Projet" → "Mon Espace"
src/components/layout/Navbar.tsx          — Add "Mon Espace" link for signed-in desktop users
src/middleware.ts                         — Exclude /api/bot/* from Clerk protection
```

---

### Task 1: Add invoices and documents tables to Drizzle schema

**Files:**
- Modify: `src/db/schema.ts`

- [ ] **Step 1: Add the `invoices` table to the schema**

Add after the existing `clientProjects` table in `src/db/schema.ts`:

```typescript
import { pgTable, serial, text, boolean, timestamp, integer } from 'drizzle-orm/pg-core';

// ... existing tables ...

export const invoices = pgTable('invoices', {
  id: serial('id').primaryKey(),
  clerkUserId: text('clerk_user_id').notNull(),
  title: text('title').notNull(),
  filePath: text('file_path').notNull(),
  amount: integer('amount'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const documents = pgTable('documents', {
  id: serial('id').primaryKey(),
  clerkUserId: text('clerk_user_id').notNull(),
  projectId: integer('project_id'),
  title: text('title').notNull(),
  filePath: text('file_path').notNull(),
  fileType: text('file_type').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});
```

- [ ] **Step 2: Push schema to Supabase**

Run: `npm run db:push`
Expected: Tables `invoices` and `documents` created in Supabase PostgreSQL.

- [ ] **Step 3: Commit**

```bash
git add src/db/schema.ts
git commit -m "feat: add invoices and documents tables to Drizzle schema"
```

---

### Task 2: Create Supabase Storage client

**Files:**
- Create: `src/lib/supabase.ts`

- [ ] **Step 1: Create the Supabase client for Storage**

Create `src/lib/supabase.ts`:

```typescript
import { createClient } from '@supabase/supabase-js';

export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
);
```

- [ ] **Step 2: Verify it compiles**

Run: `npx tsc --noEmit`
Expected: No errors related to `src/lib/supabase.ts`.

- [ ] **Step 3: Commit**

```bash
git add src/lib/supabase.ts
git commit -m "feat: add Supabase client for Storage"
```

---

### Task 3: Create bot auth helper and exclude bot routes from Clerk

**Files:**
- Create: `src/lib/bot-auth.ts`
- Modify: `src/middleware.ts`

- [ ] **Step 1: Create the bot auth helper**

Create `src/lib/bot-auth.ts`:

```typescript
import { NextRequest, NextResponse } from 'next/server';

export function verifyBotSecret(req: NextRequest): NextResponse | null {
  const secret = req.headers.get('x-bot-secret');
  if (!secret || secret !== process.env.BOT_SECRET) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  return null;
}
```

- [ ] **Step 2: Update middleware to skip Clerk auth on bot API routes**

In `src/middleware.ts`, replace the entire file with:

```typescript
import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";

const isProtectedRoute = createRouteMatcher(["/dashboard(.*)"]);
const isBotApiRoute = createRouteMatcher(["/api/bot(.*)"]);

export default clerkMiddleware(async (auth, req) => {
  if (isBotApiRoute(req)) {
    return;
  }
  if (isProtectedRoute(req)) {
    await auth.protect();
  }
});

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
```

- [ ] **Step 3: Verify it compiles**

Run: `npx tsc --noEmit`
Expected: No errors.

- [ ] **Step 4: Commit**

```bash
git add src/lib/bot-auth.ts src/middleware.ts
git commit -m "feat: add bot auth helper and exclude bot routes from Clerk"
```

---

### Task 4: Build the dashboard sidebar component

**Files:**
- Create: `src/components/dashboard/DashboardSidebar.tsx`

- [ ] **Step 1: Create the sidebar component**

Create `src/components/dashboard/DashboardSidebar.tsx`:

```tsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import Image from "next/image";

const sidebarLinks = [
  { href: "/dashboard/projets", label: "Mes Projets", icon: "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" },
  { href: "/dashboard/factures", label: "Factures", icon: "M9 14l6-6m-5.5.5h.01m4.99 5h.01M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16l3.5-2 3.5 2 3.5-2 3.5 2z" },
  { href: "/dashboard/documents", label: "Documents", icon: "M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" },
  { href: "/dashboard/profil", label: "Profil", icon: "M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" },
] as const;

export default function DashboardSidebar() {
  const pathname = usePathname();
  const { user } = useUser();

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden md:flex w-64 shrink-0 flex-col border-r border-white/10 bg-[#0a0a0f] p-6 gap-6">
        {/* User info */}
        <div className="flex items-center gap-3">
          {user?.imageUrl ? (
            <Image
              src={user.imageUrl}
              alt={user.fullName ?? "Avatar"}
              width={40}
              height={40}
              className="rounded-full"
            />
          ) : (
            <div className="h-10 w-10 rounded-full bg-blue-500 flex items-center justify-center text-white font-bold text-sm">
              {user?.firstName?.[0] ?? "?"}
            </div>
          )}
          <div className="min-w-0">
            <p className="text-sm font-medium text-white truncate">
              {user?.fullName ?? "Client"}
            </p>
            <p className="text-xs text-zinc-500 truncate">
              {user?.primaryEmailAddress?.emailAddress}
            </p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex flex-col gap-1">
          {sidebarLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${
                  isActive
                    ? "bg-blue-500/15 text-blue-400 font-medium"
                    : "text-zinc-400 hover:text-white hover:bg-white/5"
                }`}
              >
                <svg
                  className="h-5 w-5 shrink-0"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={1.5}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d={link.icon} />
                </svg>
                {link.label}
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* Mobile tabs */}
      <div className="flex md:hidden border-b border-white/10 overflow-x-auto">
        {sidebarLinks.map((link) => {
          const isActive = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`flex-shrink-0 px-4 py-3 text-sm border-b-2 transition-colors ${
                isActive
                  ? "border-blue-500 text-blue-400 font-medium"
                  : "border-transparent text-zinc-400 hover:text-white"
              }`}
            >
              {link.label}
            </Link>
          );
        })}
      </div>
    </>
  );
}
```

- [ ] **Step 2: Verify it compiles**

Run: `npx tsc --noEmit`
Expected: No errors.

- [ ] **Step 3: Commit**

```bash
git add src/components/dashboard/DashboardSidebar.tsx
git commit -m "feat: add dashboard sidebar with active link and mobile tabs"
```

---

### Task 5: Create dashboard layout and redirect root

**Files:**
- Create: `src/app/dashboard/layout.tsx`
- Modify: `src/app/dashboard/page.tsx`

- [ ] **Step 1: Create the dashboard layout**

Create `src/app/dashboard/layout.tsx`:

```tsx
import DashboardSidebar from "@/components/dashboard/DashboardSidebar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-[calc(100vh-4rem)] pt-16">
      <DashboardSidebar />
      <div className="flex-1 overflow-y-auto p-6 md:p-10">
        {children}
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Replace dashboard/page.tsx with a redirect**

Replace the entire content of `src/app/dashboard/page.tsx` with:

```tsx
import { redirect } from "next/navigation";

export default function DashboardPage() {
  redirect("/dashboard/projets");
}
```

- [ ] **Step 3: Verify it compiles**

Run: `npx tsc --noEmit`
Expected: No errors.

- [ ] **Step 4: Commit**

```bash
git add src/app/dashboard/layout.tsx src/app/dashboard/page.tsx
git commit -m "feat: add dashboard layout with sidebar and redirect root to projets"
```

---

### Task 6: Create the projets sub-page

**Files:**
- Create: `src/app/dashboard/projets/page.tsx`
- Create: `src/components/dashboard/EmptyState.tsx`

- [ ] **Step 1: Create a reusable empty state component**

Create `src/components/dashboard/EmptyState.tsx`:

```tsx
export default function EmptyState({ message }: { message: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-12 text-center">
      <p className="text-zinc-400">{message}</p>
    </div>
  );
}
```

- [ ] **Step 2: Create the projets page**

Create `src/app/dashboard/projets/page.tsx`:

```tsx
import type { Metadata } from "next";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { clientProjects } from "@/db/schema";
import { eq } from "drizzle-orm";
import ClientProject from "@/components/dashboard/ClientProject";
import EmptyState from "@/components/dashboard/EmptyState";

export const metadata: Metadata = {
  title: "Mes Projets — Axiomate",
  description: "Suivez l'avancement de vos projets Axiomate.",
};

export default async function ProjetsPage() {
  const { userId } = await auth();

  if (!userId) {
    redirect("/sign-in");
  }

  const projects = await db
    .select()
    .from(clientProjects)
    .where(eq(clientProjects.clerkUserId, userId));

  return (
    <div>
      <h1 className="text-3xl font-bold mb-2">
        Mes{" "}
        <span className="bg-gradient-to-r from-blue-500 via-violet-500 to-cyan-500 bg-clip-text text-transparent">
          Projets
        </span>
      </h1>
      <p className="text-zinc-400 mb-8">
        Retrouvez ici l&apos;avancement de vos projets Axiomate.
      </p>

      {projects.length === 0 ? (
        <EmptyState message="Aucun projet en cours. Contactez-nous pour démarrer !" />
      ) : (
        <div className="space-y-6">
          {projects.map((project) => (
            <ClientProject
              key={project.id}
              title={project.title}
              status={project.status as "En cours" | "Terminé" | "En attente"}
              description={project.description}
              deliverables={project.deliverables}
              links={project.links.map((l) => {
                const parsed = JSON.parse(l);
                return { label: parsed.label, url: parsed.url };
              })}
            />
          ))}
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 3: Verify it compiles**

Run: `npx tsc --noEmit`
Expected: No errors.

- [ ] **Step 4: Commit**

```bash
git add src/app/dashboard/projets/page.tsx src/components/dashboard/EmptyState.tsx
git commit -m "feat: add projets sub-page with real Drizzle queries"
```

---

### Task 7: Create the profil sub-page

**Files:**
- Create: `src/components/dashboard/ProfileView.tsx`
- Create: `src/app/dashboard/profil/page.tsx`

- [ ] **Step 1: Create the ProfileView component**

Create `src/components/dashboard/ProfileView.tsx`:

```tsx
import Image from "next/image";

interface ProfileViewProps {
  fullName: string | null;
  email: string;
  imageUrl: string;
  createdAt: Date | null;
}

export default function ProfileView({ fullName, email, imageUrl, createdAt }: ProfileViewProps) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/5 p-6 backdrop-blur">
      <div className="flex items-center gap-5 mb-6">
        <Image
          src={imageUrl}
          alt={fullName ?? "Avatar"}
          width={80}
          height={80}
          className="rounded-full"
        />
        <div>
          <h2 className="text-xl font-semibold text-white">{fullName ?? "Client"}</h2>
          <p className="text-sm text-zinc-400">{email}</p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-lg border border-white/10 bg-white/5 p-4">
          <p className="text-xs text-zinc-500 mb-1">Email</p>
          <p className="text-sm text-zinc-300">{email}</p>
        </div>
        {createdAt && (
          <div className="rounded-lg border border-white/10 bg-white/5 p-4">
            <p className="text-xs text-zinc-500 mb-1">Membre depuis</p>
            <p className="text-sm text-zinc-300">
              {new Intl.DateTimeFormat("fr-FR", { dateStyle: "long" }).format(createdAt)}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Create the profil page**

Create `src/app/dashboard/profil/page.tsx`:

```tsx
import type { Metadata } from "next";
import { auth, currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import ProfileView from "@/components/dashboard/ProfileView";

export const metadata: Metadata = {
  title: "Mon Profil — Axiomate",
  description: "Vos informations personnelles.",
};

export default async function ProfilPage() {
  const { userId } = await auth();

  if (!userId) {
    redirect("/sign-in");
  }

  const user = await currentUser();

  if (!user) {
    redirect("/sign-in");
  }

  return (
    <div>
      <h1 className="text-3xl font-bold mb-2">
        Mon{" "}
        <span className="bg-gradient-to-r from-blue-500 via-violet-500 to-cyan-500 bg-clip-text text-transparent">
          Profil
        </span>
      </h1>
      <p className="text-zinc-400 mb-8">
        Vos informations personnelles.
      </p>

      <ProfileView
        fullName={user.fullName}
        email={user.primaryEmailAddress?.emailAddress ?? ""}
        imageUrl={user.imageUrl}
        createdAt={user.createdAt ? new Date(user.createdAt) : null}
      />
    </div>
  );
}
```

- [ ] **Step 3: Verify it compiles**

Run: `npx tsc --noEmit`
Expected: No errors.

- [ ] **Step 4: Commit**

```bash
git add src/components/dashboard/ProfileView.tsx src/app/dashboard/profil/page.tsx
git commit -m "feat: add profil sub-page with Clerk user info"
```

---

### Task 8: Create the factures sub-page

**Files:**
- Create: `src/components/dashboard/InvoiceCard.tsx`
- Create: `src/app/dashboard/factures/page.tsx`
- Modify: `src/app/dashboard/actions.ts` (create new)

- [ ] **Step 1: Create the Server Action for signed URL downloads**

Create `src/app/dashboard/actions.ts`:

```typescript
"use server";

import { auth } from "@clerk/nextjs/server";
import { supabase } from "@/lib/supabase";

export async function getDownloadUrl(bucket: string, filePath: string): Promise<{ url: string | null; error: string | null }> {
  const { userId } = await auth();

  if (!userId) {
    return { url: null, error: "Non authentifié" };
  }

  // Verify the file belongs to the authenticated user
  if (!filePath.startsWith(`${userId}/`)) {
    return { url: null, error: "Accès non autorisé" };
  }

  const { data, error } = await supabase.storage
    .from(bucket)
    .createSignedUrl(filePath, 3600); // 1 hour

  if (error) {
    return { url: null, error: "Impossible de générer le lien de téléchargement" };
  }

  return { url: data.signedUrl, error: null };
}
```

- [ ] **Step 2: Create the InvoiceCard component**

Create `src/components/dashboard/InvoiceCard.tsx`:

```tsx
"use client";

import { useState } from "react";
import { getDownloadUrl } from "@/app/dashboard/actions";

interface InvoiceCardProps {
  title: string;
  filePath: string;
  amount: number | null;
  createdAt: Date;
}

export default function InvoiceCard({ title, filePath, amount, createdAt }: InvoiceCardProps) {
  const [loading, setLoading] = useState(false);

  async function handleDownload() {
    setLoading(true);
    const { url, error } = await getDownloadUrl("invoices", filePath);
    setLoading(false);

    if (error || !url) {
      alert(error ?? "Erreur lors du téléchargement");
      return;
    }

    window.open(url, "_blank");
  }

  const formattedDate = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium" }).format(createdAt);
  const formattedAmount = amount != null
    ? new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(amount / 100)
    : null;

  return (
    <div className="rounded-xl border border-white/10 bg-white/5 p-5 backdrop-blur flex items-center justify-between gap-4">
      <div className="min-w-0">
        <h3 className="text-sm font-semibold text-white truncate">{title}</h3>
        <div className="flex items-center gap-3 mt-1">
          <span className="text-xs text-zinc-500">{formattedDate}</span>
          {formattedAmount && (
            <span className="text-xs font-medium text-blue-400">{formattedAmount}</span>
          )}
        </div>
      </div>
      <button
        onClick={handleDownload}
        disabled={loading}
        className="shrink-0 inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-sm text-gray-300 transition-colors hover:border-blue-500/50 hover:text-white disabled:opacity-50"
      >
        {loading ? (
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/20 border-t-white" />
        ) : (
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
          </svg>
        )}
        Télécharger
      </button>
    </div>
  );
}
```

- [ ] **Step 3: Create the factures page**

Create `src/app/dashboard/factures/page.tsx`:

```tsx
import type { Metadata } from "next";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { invoices } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import InvoiceCard from "@/components/dashboard/InvoiceCard";
import EmptyState from "@/components/dashboard/EmptyState";

export const metadata: Metadata = {
  title: "Factures — Axiomate",
  description: "Consultez et téléchargez vos factures.",
};

export default async function FacturesPage() {
  const { userId } = await auth();

  if (!userId) {
    redirect("/sign-in");
  }

  const userInvoices = await db
    .select()
    .from(invoices)
    .where(eq(invoices.clerkUserId, userId))
    .orderBy(desc(invoices.createdAt));

  return (
    <div>
      <h1 className="text-3xl font-bold mb-2">
        Mes{" "}
        <span className="bg-gradient-to-r from-blue-500 via-violet-500 to-cyan-500 bg-clip-text text-transparent">
          Factures
        </span>
      </h1>
      <p className="text-zinc-400 mb-8">
        Consultez et téléchargez vos factures.
      </p>

      {userInvoices.length === 0 ? (
        <EmptyState message="Aucune facture pour le moment." />
      ) : (
        <div className="space-y-4">
          {userInvoices.map((invoice) => (
            <InvoiceCard
              key={invoice.id}
              title={invoice.title}
              filePath={invoice.filePath}
              amount={invoice.amount}
              createdAt={invoice.createdAt}
            />
          ))}
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 4: Verify it compiles**

Run: `npx tsc --noEmit`
Expected: No errors.

- [ ] **Step 5: Commit**

```bash
git add src/app/dashboard/actions.ts src/components/dashboard/InvoiceCard.tsx src/app/dashboard/factures/page.tsx
git commit -m "feat: add factures sub-page with signed URL downloads"
```

---

### Task 9: Create the documents sub-page

**Files:**
- Create: `src/components/dashboard/DocumentCard.tsx`
- Create: `src/app/dashboard/documents/page.tsx`

- [ ] **Step 1: Create the DocumentCard component**

Create `src/components/dashboard/DocumentCard.tsx`:

```tsx
"use client";

import { useState } from "react";
import { getDownloadUrl } from "@/app/dashboard/actions";

interface DocumentCardProps {
  title: string;
  filePath: string;
  fileType: string;
  createdAt: Date;
}

const fileTypeStyles: Record<string, string> = {
  pdf: "border-red-500/30 bg-red-500/10 text-red-400",
  image: "border-green-500/30 bg-green-500/10 text-green-400",
  figma: "border-purple-500/30 bg-purple-500/10 text-purple-400",
};

export default function DocumentCard({ title, filePath, fileType, createdAt }: DocumentCardProps) {
  const [loading, setLoading] = useState(false);

  async function handleDownload() {
    setLoading(true);
    const { url, error } = await getDownloadUrl("documents", filePath);
    setLoading(false);

    if (error || !url) {
      alert(error ?? "Erreur lors du téléchargement");
      return;
    }

    window.open(url, "_blank");
  }

  const formattedDate = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium" }).format(createdAt);
  const badgeStyle = fileTypeStyles[fileType] ?? "border-zinc-500/30 bg-zinc-500/10 text-zinc-400";

  return (
    <div className="rounded-xl border border-white/10 bg-white/5 p-5 backdrop-blur flex items-center justify-between gap-4">
      <div className="min-w-0 flex items-center gap-3">
        <span className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-medium ${badgeStyle}`}>
          {fileType}
        </span>
        <div className="min-w-0">
          <h3 className="text-sm font-semibold text-white truncate">{title}</h3>
          <span className="text-xs text-zinc-500">{formattedDate}</span>
        </div>
      </div>
      <button
        onClick={handleDownload}
        disabled={loading}
        className="shrink-0 inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-sm text-gray-300 transition-colors hover:border-blue-500/50 hover:text-white disabled:opacity-50"
      >
        {loading ? (
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/20 border-t-white" />
        ) : (
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
          </svg>
        )}
        Télécharger
      </button>
    </div>
  );
}
```

- [ ] **Step 2: Create the documents page**

Create `src/app/dashboard/documents/page.tsx`:

```tsx
import type { Metadata } from "next";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { documents } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import DocumentCard from "@/components/dashboard/DocumentCard";
import EmptyState from "@/components/dashboard/EmptyState";

export const metadata: Metadata = {
  title: "Documents — Axiomate",
  description: "Consultez et téléchargez vos documents partagés.",
};

export default async function DocumentsPage() {
  const { userId } = await auth();

  if (!userId) {
    redirect("/sign-in");
  }

  const userDocuments = await db
    .select()
    .from(documents)
    .where(eq(documents.clerkUserId, userId))
    .orderBy(desc(documents.createdAt));

  return (
    <div>
      <h1 className="text-3xl font-bold mb-2">
        Mes{" "}
        <span className="bg-gradient-to-r from-blue-500 via-violet-500 to-cyan-500 bg-clip-text text-transparent">
          Documents
        </span>
      </h1>
      <p className="text-zinc-400 mb-8">
        Consultez et téléchargez vos documents partagés.
      </p>

      {userDocuments.length === 0 ? (
        <EmptyState message="Aucun document partagé pour le moment." />
      ) : (
        <div className="space-y-4">
          {userDocuments.map((doc) => (
            <DocumentCard
              key={doc.id}
              title={doc.title}
              filePath={doc.filePath}
              fileType={doc.fileType}
              createdAt={doc.createdAt}
            />
          ))}
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 3: Verify it compiles**

Run: `npx tsc --noEmit`
Expected: No errors.

- [ ] **Step 4: Commit**

```bash
git add src/components/dashboard/DocumentCard.tsx src/app/dashboard/documents/page.tsx
git commit -m "feat: add documents sub-page with signed URL downloads"
```

---

### Task 10: Update navigation — "Mon Projet" → "Mon Espace"

**Files:**
- Modify: `src/components/layout/HamburgerMenu.tsx`
- Modify: `src/components/layout/Navbar.tsx`

- [ ] **Step 1: Update HamburgerMenu**

In `src/components/layout/HamburgerMenu.tsx`, change line 139:

```tsx
// OLD:
                    Mon Projet

// NEW:
                    Mon Espace
```

- [ ] **Step 2: Add "Mon Espace" link to desktop Navbar for signed-in users**

In `src/components/layout/Navbar.tsx`, add a Link inside the `<Show when="signed-in">` block, before `<UserButton />`. Replace lines 45-47:

```tsx
            <Show when="signed-in">
              <Link
                href="/dashboard"
                className="text-sm text-gray-300 transition-colors hover:text-white"
              >
                Mon Espace
              </Link>
              <UserButton />
            </Show>
```

- [ ] **Step 3: Verify it compiles**

Run: `npx tsc --noEmit`
Expected: No errors.

- [ ] **Step 4: Commit**

```bash
git add src/components/layout/HamburgerMenu.tsx src/components/layout/Navbar.tsx
git commit -m "feat: rename Mon Projet to Mon Espace in navigation"
```

---

### Task 11: Build bot API — projects

**Files:**
- Create: `src/app/api/bot/projects/route.ts`
- Create: `src/app/api/bot/projects/status/route.ts`

- [ ] **Step 1: Create the projects bot API route**

Create `src/app/api/bot/projects/route.ts`:

```typescript
import { NextRequest, NextResponse } from "next/server";
import { verifyBotSecret } from "@/lib/bot-auth";
import { db } from "@/db";
import { clientProjects } from "@/db/schema";
import { createClerkClient } from "@clerk/nextjs/server";

const clerk = createClerkClient({ secretKey: process.env.CLERK_SECRET_KEY! });

export async function POST(req: NextRequest) {
  const authError = verifyBotSecret(req);
  if (authError) return authError;

  const body = await req.json();
  const { email, title, description, status, deliverables, links } = body;

  if (!email || !title || !description) {
    return NextResponse.json({ error: "email, title, and description are required" }, { status: 400 });
  }

  // Resolve email → clerk_user_id
  const users = await clerk.users.getUserList({ emailAddress: [email] });

  if (users.totalCount === 0) {
    return NextResponse.json({ error: `No user found with email: ${email}` }, { status: 404 });
  }

  const clerkUserId = users.data[0].id;

  const linksJson = (links ?? []).map((l: { label: string; url: string }) => JSON.stringify(l));

  const [project] = await db
    .insert(clientProjects)
    .values({
      clerkUserId,
      title,
      description,
      status: status ?? "en_attente",
      deliverables: deliverables ?? [],
      links: linksJson,
    })
    .returning();

  return NextResponse.json({ success: true, project });
}
```

- [ ] **Step 2: Create the project status update route**

Create `src/app/api/bot/projects/status/route.ts`:

```typescript
import { NextRequest, NextResponse } from "next/server";
import { verifyBotSecret } from "@/lib/bot-auth";
import { db } from "@/db";
import { clientProjects } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { createClerkClient } from "@clerk/nextjs/server";

const clerk = createClerkClient({ secretKey: process.env.CLERK_SECRET_KEY! });

export async function POST(req: NextRequest) {
  const authError = verifyBotSecret(req);
  if (authError) return authError;

  const body = await req.json();
  const { email, project_title, status } = body;

  if (!email || !project_title || !status) {
    return NextResponse.json({ error: "email, project_title, and status are required" }, { status: 400 });
  }

  const users = await clerk.users.getUserList({ emailAddress: [email] });

  if (users.totalCount === 0) {
    return NextResponse.json({ error: `No user found with email: ${email}` }, { status: 404 });
  }

  const clerkUserId = users.data[0].id;

  const updated = await db
    .update(clientProjects)
    .set({ status })
    .where(and(eq(clientProjects.clerkUserId, clerkUserId), eq(clientProjects.title, project_title)))
    .returning();

  if (updated.length === 0) {
    return NextResponse.json({ error: `No project found: "${project_title}"` }, { status: 404 });
  }

  return NextResponse.json({ success: true, project: updated[0] });
}
```

- [ ] **Step 3: Verify it compiles**

Run: `npx tsc --noEmit`
Expected: No errors.

- [ ] **Step 4: Commit**

```bash
git add src/app/api/bot/projects/route.ts src/app/api/bot/projects/status/route.ts
git commit -m "feat: add bot API routes for project creation and status update"
```

---

### Task 12: Build bot API — invoices

**Files:**
- Create: `src/app/api/bot/invoices/route.ts`

- [ ] **Step 1: Create the invoices bot API route**

Create `src/app/api/bot/invoices/route.ts`:

```typescript
import { NextRequest, NextResponse } from "next/server";
import { verifyBotSecret } from "@/lib/bot-auth";
import { db } from "@/db";
import { invoices } from "@/db/schema";
import { supabase } from "@/lib/supabase";
import { createClerkClient } from "@clerk/nextjs/server";

const clerk = createClerkClient({ secretKey: process.env.CLERK_SECRET_KEY! });

export async function POST(req: NextRequest) {
  const authError = verifyBotSecret(req);
  if (authError) return authError;

  const formData = await req.formData();
  const email = formData.get("email") as string;
  const title = formData.get("title") as string;
  const amountStr = formData.get("amount") as string | null;
  const file = formData.get("file") as File | null;

  if (!email || !title || !file) {
    return NextResponse.json({ error: "email, title, and file are required" }, { status: 400 });
  }

  // Resolve email → clerk_user_id
  const users = await clerk.users.getUserList({ emailAddress: [email] });

  if (users.totalCount === 0) {
    return NextResponse.json({ error: `No user found with email: ${email}` }, { status: 404 });
  }

  const clerkUserId = users.data[0].id;
  const fileName = `${Date.now()}-${file.name}`;
  const filePath = `${clerkUserId}/${fileName}`;

  // Upload to Supabase Storage
  const arrayBuffer = await file.arrayBuffer();
  const { error: uploadError } = await supabase.storage
    .from("invoices")
    .upload(filePath, arrayBuffer, {
      contentType: file.type,
      upsert: false,
    });

  if (uploadError) {
    return NextResponse.json({ error: `Upload failed: ${uploadError.message}` }, { status: 500 });
  }

  // Insert DB record
  const amount = amountStr ? parseInt(amountStr, 10) : null;

  const [invoice] = await db
    .insert(invoices)
    .values({
      clerkUserId,
      title,
      filePath,
      amount: isNaN(amount as number) ? null : amount,
    })
    .returning();

  return NextResponse.json({ success: true, invoice });
}
```

- [ ] **Step 2: Verify it compiles**

Run: `npx tsc --noEmit`
Expected: No errors.

- [ ] **Step 3: Commit**

```bash
git add src/app/api/bot/invoices/route.ts
git commit -m "feat: add bot API route for invoice upload"
```

---

### Task 13: Build bot API — documents

**Files:**
- Create: `src/app/api/bot/documents/route.ts`

- [ ] **Step 1: Create the documents bot API route**

Create `src/app/api/bot/documents/route.ts`:

```typescript
import { NextRequest, NextResponse } from "next/server";
import { verifyBotSecret } from "@/lib/bot-auth";
import { db } from "@/db";
import { documents, clientProjects } from "@/db/schema";
import { supabase } from "@/lib/supabase";
import { eq, and } from "drizzle-orm";
import { createClerkClient } from "@clerk/nextjs/server";

const clerk = createClerkClient({ secretKey: process.env.CLERK_SECRET_KEY! });

export async function POST(req: NextRequest) {
  const authError = verifyBotSecret(req);
  if (authError) return authError;

  const formData = await req.formData();
  const email = formData.get("email") as string;
  const title = formData.get("title") as string;
  const projectTitle = formData.get("project_title") as string | null;
  const file = formData.get("file") as File | null;

  if (!email || !title || !file) {
    return NextResponse.json({ error: "email, title, and file are required" }, { status: 400 });
  }

  // Resolve email → clerk_user_id
  const users = await clerk.users.getUserList({ emailAddress: [email] });

  if (users.totalCount === 0) {
    return NextResponse.json({ error: `No user found with email: ${email}` }, { status: 404 });
  }

  const clerkUserId = users.data[0].id;

  // Resolve project if provided
  let projectId: number | null = null;
  if (projectTitle) {
    const [project] = await db
      .select({ id: clientProjects.id })
      .from(clientProjects)
      .where(and(eq(clientProjects.clerkUserId, clerkUserId), eq(clientProjects.title, projectTitle)));

    if (project) {
      projectId = project.id;
    }
  }

  const fileName = `${Date.now()}-${file.name}`;
  const filePath = `${clerkUserId}/${fileName}`;

  // Detect file type from extension
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "other";
  const fileTypeMap: Record<string, string> = {
    pdf: "pdf",
    png: "image",
    jpg: "image",
    jpeg: "image",
    webp: "image",
    svg: "image",
    fig: "figma",
  };
  const fileType = fileTypeMap[ext] ?? ext;

  // Upload to Supabase Storage
  const arrayBuffer = await file.arrayBuffer();
  const { error: uploadError } = await supabase.storage
    .from("documents")
    .upload(filePath, arrayBuffer, {
      contentType: file.type,
      upsert: false,
    });

  if (uploadError) {
    return NextResponse.json({ error: `Upload failed: ${uploadError.message}` }, { status: 500 });
  }

  const [doc] = await db
    .insert(documents)
    .values({
      clerkUserId,
      projectId,
      title,
      filePath,
      fileType,
    })
    .returning();

  return NextResponse.json({ success: true, document: doc });
}
```

- [ ] **Step 2: Verify it compiles**

Run: `npx tsc --noEmit`
Expected: No errors.

- [ ] **Step 3: Commit**

```bash
git add src/app/api/bot/documents/route.ts
git commit -m "feat: add bot API route for document upload"
```

---

### Task 14: Build bot API — list clients

**Files:**
- Create: `src/app/api/bot/clients/route.ts`

- [ ] **Step 1: Create the clients list API route**

Create `src/app/api/bot/clients/route.ts`:

```typescript
import { NextRequest, NextResponse } from "next/server";
import { verifyBotSecret } from "@/lib/bot-auth";
import { createClerkClient } from "@clerk/nextjs/server";

const clerk = createClerkClient({ secretKey: process.env.CLERK_SECRET_KEY! });

export async function GET(req: NextRequest) {
  const authError = verifyBotSecret(req);
  if (authError) return authError;

  const users = await clerk.users.getUserList({ limit: 100 });

  const clients = users.data.map((user) => ({
    id: user.id,
    fullName: user.fullName,
    email: user.primaryEmailAddress?.emailAddress ?? null,
  }));

  return NextResponse.json({ clients });
}
```

- [ ] **Step 2: Verify it compiles**

Run: `npx tsc --noEmit`
Expected: No errors.

- [ ] **Step 3: Commit**

```bash
git add src/app/api/bot/clients/route.ts
git commit -m "feat: add bot API route to list clients"
```

---

### Task 15: Add Next.js config for Clerk image domains

**Files:**
- Modify: `src/app/next.config.ts` (root `next.config.ts`)

- [ ] **Step 1: Update next.config.ts to allow Clerk avatar images**

Replace the content of `next.config.ts` (at project root):

```typescript
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "img.clerk.com",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },
};

export default nextConfig;
```

- [ ] **Step 2: Verify it compiles**

Run: `npx tsc --noEmit`
Expected: No errors.

- [ ] **Step 3: Commit**

```bash
git add next.config.ts
git commit -m "feat: add Clerk and Unsplash image domains to Next.js config"
```

---

### Task 16: Final verification — build and manual test

- [ ] **Step 1: Run the full build**

Run: `npm run build`
Expected: Build succeeds with no errors.

- [ ] **Step 2: Add .superpowers/ to .gitignore if not already present**

Check `.gitignore` for `.superpowers/`. If missing, add it:

```bash
echo ".superpowers/" >> .gitignore
```

- [ ] **Step 3: Commit**

```bash
git add .gitignore
git commit -m "chore: add .superpowers/ to gitignore"
```

- [ ] **Step 4: Manual test checklist**

Start the dev server with `npm run dev` and verify:
1. `/dashboard` redirects to `/dashboard/projets`
2. Sidebar shows on desktop, tabs on mobile
3. Active link is highlighted
4. `/dashboard/profil` shows Clerk user info
5. `/dashboard/factures` shows empty state (or invoices if seeded)
6. `/dashboard/documents` shows empty state (or docs if seeded)
7. "Mon Espace" appears in Navbar and HamburgerMenu
8. Navigation between dashboard sub-pages doesn't reload the page
