"use client";

import { motion } from "framer-motion";
import Image from "next/image";

export interface ProjectCardProps {
  title: string;
  description: string;
  category: string;
  image_url: string | null;
  technologies: string[];
}

export default function ProjectCard({
  title,
  description,
  image_url,
  technologies,
}: ProjectCardProps) {
  return (
    <motion.div
      layout
      className="group overflow-hidden rounded-xl border border-white/10 bg-white/5 backdrop-blur transition-colors hover:border-blue-500/50 hover:shadow-[0_0_30px_-5px_rgba(59,130,246,0.3)]"
      whileHover={{ scale: 1.02 }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
    >
      {/* Image / gradient placeholder */}
      <div className="relative aspect-video w-full overflow-hidden">
        {image_url ? (
          <Image
            src={image_url}
            alt={title}
            fill
            className="object-cover transition-transform duration-300 group-hover:scale-105"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-blue-600/30 via-violet-600/20 to-cyan-600/30">
            <span className="text-4xl text-white/30">Axiomate</span>
          </div>
        )}
      </div>

      {/* Card body */}
      <div className="p-5">
        <h3 className="mb-2 text-lg font-semibold text-white">{title}</h3>
        <p className="mb-4 line-clamp-2 text-sm leading-relaxed text-gray-400">
          {description}
        </p>

        {/* Technology tags */}
        {technologies.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {technologies.map((tech) => (
              <span
                key={tech}
                className="rounded-full border border-white/10 bg-white/5 px-3 py-0.5 text-xs text-gray-300"
              >
                {tech}
              </span>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}
