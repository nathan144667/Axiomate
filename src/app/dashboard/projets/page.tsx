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
