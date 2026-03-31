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
