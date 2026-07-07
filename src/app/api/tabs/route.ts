export const dynamic = 'force-dynamic';

import { NextResponse } from 'next/server';
import { listSheetTabs } from '@/lib/sheets';

export async function GET() {
  try {
    const tabs = await listSheetTabs();
    return NextResponse.json({ tabs }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (err) {
    console.error('[tabs]', err);
    return NextResponse.json({ error: 'Failed to list sheet tabs' }, { status: 500 });
  }
}
