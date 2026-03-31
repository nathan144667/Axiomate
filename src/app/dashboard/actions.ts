"use server";
import { auth } from "@clerk/nextjs/server";
import { supabase } from "@/lib/supabase";

export async function getDownloadUrl(bucket: string, filePath: string): Promise<{ url: string | null; error: string | null }> {
  const { userId } = await auth();
  if (!userId) return { url: null, error: "Non authentifié" };
  if (!filePath.startsWith(`${userId}/`)) return { url: null, error: "Accès non autorisé" };
  const { data, error } = await supabase.storage.from(bucket).createSignedUrl(filePath, 3600);
  if (error) return { url: null, error: "Impossible de générer le lien de téléchargement" };
  return { url: data.signedUrl, error: null };
}
