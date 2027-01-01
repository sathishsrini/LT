import { NextResponse } from 'next/server';
import { normalize } from '@/lib/data.js';
import { dbConfigured, readData, writeData } from '@/lib/mongo.js';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    return NextResponse.json({ data: normalize(await readData()) });
  } catch (err) {
    return NextResponse.json({ error: dbConfigured() ? err.message : 'MONGODB_URI is not configured.' }, { status: 503 });
  }
}

export async function PUT(request) {
  try {
    const body = await request.json();
    if (!body || typeof body !== 'object' || !Array.isArray(body.topics)) {
      return NextResponse.json({ error: 'Invalid payload.' }, { status: 400 });
    }
    return NextResponse.json({ data: await writeData(normalize(body)) });
  } catch (err) {
    return NextResponse.json({ error: dbConfigured() ? err.message : 'MONGODB_URI is not configured.' }, { status: dbConfigured() ? 500 : 503 });
  }
}
