import type { Metadata } from "next";
import ProjectGrid from "@/components/gallery/ProjectGrid";

export const metadata: Metadata = {
  title: "Nos Réalisations — Axiomate",
  description: "Découvrez les projets réalisés par Axiomate : automatisations, landing pages, agents IA et plus.",
};

// Mock data — à remplacer par un fetch Supabase (table `projects`)
const mockProjects = [
  {
    id: "1",
    title: "Automatisation CRM",
    description:
      "Workflow n8n connectant HubSpot, Slack et Google Sheets pour un cabinet de conseil parisien.",
    category: "automatisation",
    image_url: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600&q=80",
    technologies: ["n8n", "HubSpot", "Slack"],
    published: true,
  },
  {
    id: "2",
    title: "Landing Page SaaS",
    description:
      "Site vitrine haute conversion pour une startup IA avec animations Framer Motion.",
    category: "landing page",
    image_url: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600&q=80",
    technologies: ["Next.js", "Tailwind CSS", "Framer Motion"],
    published: true,
  },
  {
    id: "3",
    title: "Agent IA Support Client",
    description:
      "Chatbot IA intégré au site d'une PME pour répondre aux questions fréquentes 24/7.",
    category: "agent IA",
    image_url: "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=600&q=80",
    technologies: ["n8n", "OpenAI", "Next.js"],
    published: true,
  },
  {
    id: "4",
    title: "Dashboard Analytics",
    description:
      "Tableau de bord temps réel connecté à plusieurs sources de données via API.",
    category: "automatisation",
    image_url: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600&q=80",
    technologies: ["Next.js", "Supabase", "Chart.js"],
    published: true,
  },
];

export default function GalleryPage() {
  return (
    <section className="px-6 py-24 max-w-7xl mx-auto">
      <h1 className="text-4xl md:text-5xl font-bold text-center mb-4">
        Nos{" "}
        <span className="bg-gradient-to-r from-blue-500 via-violet-500 to-cyan-500 bg-clip-text text-transparent">
          Réalisations
        </span>
      </h1>
      <p className="text-zinc-400 text-center max-w-2xl mx-auto mb-16">
        Découvrez comment nous aidons les PME et cabinets de conseil à intégrer
        l&apos;IA dans leurs processus.
      </p>

      <ProjectGrid projects={mockProjects} />
    </section>
  );
}
