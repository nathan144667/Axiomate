"use client";

interface ClientProjectProps {
  title: string;
  status: "En cours" | "Terminé" | "En attente";
  description: string;
  deliverables: string[];
  links: { label: string; url: string }[];
}

const statusStyles: Record<ClientProjectProps["status"], string> = {
  "En cours": "border-blue-500/30 bg-blue-500/10 text-blue-400",
  "Terminé": "border-green-500/30 bg-green-500/10 text-green-400",
  "En attente": "border-yellow-500/30 bg-yellow-500/10 text-yellow-400",
};

export default function ClientProject({
  title,
  status,
  description,
  deliverables,
  links,
}: ClientProjectProps) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/5 p-6 backdrop-blur">
      {/* Header */}
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <h3 className="text-lg font-semibold text-white">{title}</h3>
        <span
          className={`rounded-full border px-3 py-1 text-xs font-medium ${statusStyles[status]}`}
        >
          {status}
        </span>
      </div>

      {/* Description */}
      <p className="mb-6 text-sm leading-relaxed text-gray-400">{description}</p>

      {/* Deliverables checklist */}
      {deliverables.length > 0 && (
        <div className="mb-6">
          <h4 className="mb-3 text-sm font-medium text-gray-300">Livrables</h4>
          <ul className="space-y-2">
            {deliverables.map((item) => (
              <li key={item} className="flex items-start gap-2 text-sm text-gray-400">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border border-white/10 bg-white/5 text-xs text-blue-400">
                  &#10003;
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Links */}
      {links.length > 0 && (
        <div className="flex flex-wrap gap-3">
          {links.map((link) => (
            <a
              key={link.url}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-sm text-gray-300 transition-colors hover:border-blue-500/50 hover:text-white"
            >
              {link.label}
              <svg
                className="ml-1.5 h-3 w-3"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                />
              </svg>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
