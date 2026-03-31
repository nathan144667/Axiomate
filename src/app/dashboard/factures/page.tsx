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
