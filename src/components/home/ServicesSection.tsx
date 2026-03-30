"use client";

import { motion } from "framer-motion";
import { useInView } from "framer-motion";
import { useRef } from "react";

interface Service {
  icon: string;
  title: string;
  description: string;
}

const services: Service[] = [
  {
    icon: "\u26A1",
    title: "Automatisations métier",
    description:
      "Optimisez vos processus avec des workflows automatisés sur n8n, Make ou Zapier. Gagnez du temps sur les tâches répétitives.",
  },
  {
    icon: "\uD83C\uDF10",
    title: "Sites & Landing Pages",
    description:
      "Des sites vitrines et landing pages performants, conçus avec Next.js et déployés sur Vercel pour une vitesse optimale.",
  },
  {
    icon: "\uD83E\uDD16",
    title: "Agents IA sur-mesure",
    description:
      "Des agents intelligents propulsés par GPT-4 et Claude, intégrés dans vos outils pour répondre, analyser et agir.",
  },
  {
    icon: "\uD83C\uDF93",
    title: "Formation & Accompagnement",
    description:
      "Formations pratiques pour adopter l'IA dans votre quotidien professionnel. Accompagnement personnalisé à chaque étape.",
  },
];

const cardVariants = {
  hidden: { opacity: 0, y: 40 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.15, duration: 0.5, ease: "easeOut" as const },
  }),
};

export default function ServicesSection() {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section
      id="services"
      className="relative bg-[#0a0a0f] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.h2
          className="mb-16 text-center text-3xl font-bold text-white sm:text-4xl"
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5 }}
        >
          Nos Services
        </motion.h2>

        <div
          ref={ref}
          className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4"
        >
          {services.map((service, i) => (
            <motion.div
              key={service.title}
              className="group rounded-xl border border-white/10 bg-white/5 p-6 backdrop-blur transition-colors hover:border-blue-500/50 hover:shadow-[0_0_30px_-5px_rgba(59,130,246,0.3)]"
              custom={i}
              variants={cardVariants}
              initial="hidden"
              animate={isInView ? "visible" : "hidden"}
            >
              <span className="mb-4 block text-4xl">{service.icon}</span>
              <h3 className="mb-2 text-lg font-semibold text-white">
                {service.title}
              </h3>
              <p className="text-sm leading-relaxed text-gray-400">
                {service.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
