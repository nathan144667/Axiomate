import { NextRequest, NextResponse } from "next/server";
import { verifyBotSecret } from "@/lib/bot-auth";
import { db } from "@/db";
import { invoices } from "@/db/schema";
import { supabase } from "@/lib/supabase";
import { createClerkClient } from "@clerk/nextjs/server";

const clerk = createClerkClient({ secretKey: process.env.CLERK_SECRET_KEY! });

export async function POST(req: NextRequest) {
  const authError = verifyBotSecret(req);
  if (authError) return authError;

  const formData = await req.formData();
  const email = formData.get("email") as string;
  const title = formData.get("title") as string;
  const amountStr = formData.get("amount") as string | null;
  const file = formData.get("file") as File | null;

  if (!email || !title || !file) {
    return NextResponse.json({ error: "email, title, and file are required" }, { status: 400 });
  }

  const users = await clerk.users.getUserList({ emailAddress: [email] });

  if (users.totalCount === 0) {
    return NextResponse.json({ error: `No user found with email: ${email}` }, { status: 404 });
  }

  const clerkUserId = users.data[0].id;
  const fileName = `${Date.now()}-${file.name}`;
  const filePath = `${clerkUserId}/${fileName}`;

  const arrayBuffer = await file.arrayBuffer();
  const { error: uploadError } = await supabase.storage
    .from("invoices")
    .upload(filePath, arrayBuffer, {
      contentType: file.type,
      upsert: false,
    });

  if (uploadError) {
    return NextResponse.json({ error: `Upload failed: ${uploadError.message}` }, { status: 500 });
  }

  const amount = amountStr ? parseInt(amountStr, 10) : null;

  const [invoice] = await db
    .insert(invoices)
    .values({
      clerkUserId,
      title,
      filePath,
      amount: isNaN(amount as number) ? null : amount,
    })
    .returning();

  return NextResponse.json({ success: true, invoice });
}
