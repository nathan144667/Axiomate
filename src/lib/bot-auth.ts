import { NextRequest, NextResponse } from 'next/server';

export function verifyBotSecret(req: NextRequest): NextResponse | null {
  const secret = req.headers.get('x-bot-secret');
  if (!secret || secret !== process.env.BOT_SECRET) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  return null;
}
