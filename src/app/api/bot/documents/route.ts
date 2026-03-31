import { NextRequest, NextResponse } from "next/server";
import { verifyBotSecret } from "@/lib/bot-auth";
import { db } from "@/db";
import { documents, clientProjects } from "@/db/schema";
import { supabase } from "@/lib/supabase";
import { eq, and } from "drizzle-orm";
import { createClerkClient } from "@clerk/nextjs/server";

const clerk = createClerkClient({ secretKey: process.env.CLERK_SECRET_KEY! });

export async function POST(req: NextRequest) {
  const authError = verifyBotSecret(req);
  if (authError) return authError;

  const formData = await req.formData();
  const email = formData.get("email") as string;
  const title = formData.get("title") as string;
  const projectTitle = formData.get("project_title") as string | null;
  const file = formData.get("file") as File | null;

  if (!email || !title || !file) {
    return NextResponse.json({ error: "email, title, and file are required" }, { status: 400 });
  }

  const users = await clerk.users.getUserList({ emailAddress: [email] });

  if (users.totalCount === 0) {
    return NextResponse.json({ error: `No user found with email: ${email}` }, { status: 404 });
  }

  const clerkUserId = users.data[0].id;

  let projectId: number | null = null;
  if (projectTitle) {
    const [project] = await db
      .select({ id: clientProjects.id })
      .from(clientProjects)
      .where(and(eq(clientProjects.clerkUserId, clerkUserId), eq(clientProjects.title, projectTitle)));

    if (project) {
      projectId = project.id;
    }
  }

  const fileName = `${Date.now()}-${file.name}`;
  const filePath = `${clerkUserId}/${fileName}`;

  const ext = file.name.split(".").pop()?.toLowerCase() ?? "other";
  const fileTypeMap: Record<string, string> = {
    pdf: "pdf",
    png: "image",
    jpg: "image",
    jpeg: "image",
    webp: "image",
    svg: "image",
    fig: "figma",
  };
  const fileType = fileTypeMap[ext] ?? ext;

  const arrayBuffer = await file.arrayBuffer();
  const { error: uploadError } = await supabase.storage
    .from("documents")
    .upload(filePath, arrayBuffer, {
      contentType: file.type,
      upsert: false,
    });

  if (uploadError) {
    return NextResponse.json({ error: `Upload failed: ${uploadError.message}` }, { status: 500 });
  }

  const [doc] = await db
    .insert(documents)
    .values({
      clerkUserId,
      projectId,
      title,
      filePath,
      fileType,
    })
    .returning();

  return NextResponse.json({ success: true, document: doc });
}
