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
