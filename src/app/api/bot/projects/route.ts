import { NextRequest, NextResponse } from "next/server";
import { verifyBotSecret } from "@/lib/bot-auth";
import { db } from "@/db";
import { clientProjects } from "@/db/schema";
import { createClerkClient } from "@clerk/nextjs/server";

const clerk = createClerkClient({ secretKey: process.env.CLERK_SECRET_KEY! });

export async function POST(req: NextRequest) {
  const authError = verifyBotSecret(req);
  if (authError) return authError;

  const body = await req.json();
  const { email, title, description, status, deliverables, links } = body;

  if (!email || !title || !description) {
    return NextResponse.json({ error: "email, title, and description are required" }, { status: 400 });
  }

  const users = await clerk.users.getUserList({ emailAddress: [email] });

  if (users.totalCount === 0) {
    return NextResponse.json({ error: `No user found with email: ${email}` }, { status: 404 });
  }

  const clerkUserId = users.data[0].id;

  const linksJson = (links ?? []).map((l: { label: string; url: string }) => JSON.stringify(l));

  const [project] = await db
    .insert(clientProjects)
    .values({
      clerkUserId,
      title,
      description,
      status: status ?? "en_attente",
      deliverables: deliverables ?? [],
      links: linksJson,
    })
    .returning();

  return NextResponse.json({ success: true, project });
}
