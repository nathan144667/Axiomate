import { NextRequest, NextResponse } from "next/server";
import { verifyBotSecret } from "@/lib/bot-auth";
import { db } from "@/db";
import { clientProjects } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { createClerkClient } from "@clerk/nextjs/server";

const clerk = createClerkClient({ secretKey: process.env.CLERK_SECRET_KEY! });

export async function POST(req: NextRequest) {
  const authError = verifyBotSecret(req);
  if (authError) return authError;

  const body = await req.json();
  const { email, project_title, status } = body;

  if (!email || !project_title || !status) {
    return NextResponse.json({ error: "email, project_title, and status are required" }, { status: 400 });
  }

  const users = await clerk.users.getUserList({ emailAddress: [email] });

  if (users.totalCount === 0) {
    return NextResponse.json({ error: `No user found with email: ${email}` }, { status: 404 });
  }

  const clerkUserId = users.data[0].id;

  const updated = await db
    .update(clientProjects)
    .set({ status })
    .where(and(eq(clientProjects.clerkUserId, clerkUserId), eq(clientProjects.title, project_title)))
    .returning();

  if (updated.length === 0) {
    return NextResponse.json({ error: `No project found: "${project_title}"` }, { status: 404 });
  }

  return NextResponse.json({ success: true, project: updated[0] });
}
