import { NextRequest, NextResponse } from "next/server";
import { verifyBotSecret } from "@/lib/bot-auth";
import { createClerkClient } from "@clerk/nextjs/server";

const clerk = createClerkClient({ secretKey: process.env.CLERK_SECRET_KEY! });

export async function GET(req: NextRequest) {
  const authError = verifyBotSecret(req);
  if (authError) return authError;

  const users = await clerk.users.getUserList({ limit: 100 });

  const clients = users.data.map((user) => ({
    id: user.id,
    fullName: user.fullName,
    email: user.primaryEmailAddress?.emailAddress ?? null,
  }));

  return NextResponse.json({ clients });
}
