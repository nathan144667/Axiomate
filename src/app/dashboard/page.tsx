import type { Metadata } from "next";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import ClientProject from "@/components/dashboard/ClientProject";

export const metadata: Metadata = {
  title: "Mon Projet — Axiomate",
  description: "Suivez l'avancement de votre projet Axiomate.",
};

// Mock data — à remplacer par un fetch Supabase (table `client_projects` filtré par clerk_user_id)
function getMockClientProjects(clerkUserId: string) {
  return [
    {
      id: "1",
      clerk_user_id: clerkUserId,
      title: "Automatisation Pipeline Commercial",
      status: "En cours" as const,
      description:
        "Mise en place d'un workflow automatisé pour qualifier les leads entrants et les synchroniser avec votre CRM.",
      deliverables: [
        "Workflow n8n configuré",
        "Intégration HubSpot",
        "Documentation technique",
      ],
      links: [
        { label: "Board projet", url: "#" },
        { label: "Documentation", url: "#" },
      ],
    },
  ];
}

export default async function DashboardPage() {
  const { userId } = await auth();

  if (!userId) {
    redirect("/sign-in");
  }

  const projects = getMockClientProjects(userId);

  return (
    <section className="px-6 py-24 max-w-5xl mx-auto">
      <h1 className="text-4xl md:text-5xl font-bold mb-4">
        Mon{" "}
        <span className="bg-gradient-to-r from-blue-500 via-violet-500 to-cyan-500 bg-clip-text text-transparent">
          Projet
        </span>
      </h1>
      <p className="text-zinc-400 mb-12">
        Retrouvez ici l&apos;avancement de vos projets Axiomate.
      </p>

      {projects.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-white/5 p-12 text-center">
          <p className="text-zinc-400">
            Aucun projet en cours. Contactez-nous pour démarrer !
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          {projects.map((project) => (
            <ClientProject key={project.id} {...project} />
          ))}
        </div>
      )}
    </section>
  );
}
