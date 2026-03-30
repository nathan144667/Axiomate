import type { Metadata } from "next";
import AgentEmbed from "@/components/agent/AgentEmbed";

export const metadata: Metadata = {
  title: "Agent IA Axiomate",
  description: "Discutez avec l'agent IA d'Axiomate pour en savoir plus sur nos services d'automatisation.",
};

export default function AgentPage() {
  return (
    <section className="px-6 py-24 max-w-4xl mx-auto">
      <h1 className="text-4xl md:text-5xl font-bold text-center mb-4">
        Agent{" "}
        <span className="bg-gradient-to-r from-blue-500 via-violet-500 to-cyan-500 bg-clip-text text-transparent">
          IA Axiomate
        </span>
      </h1>
      <p className="text-zinc-400 text-center max-w-xl mx-auto mb-12">
        Posez vos questions sur nos services d&apos;automatisation, de création
        de sites et d&apos;intégration IA. Notre agent vous répond
        instantanément.
      </p>

      <AgentEmbed />
    </section>
  );
}
