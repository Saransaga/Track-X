export const dynamic = 'force-dynamic';

import { NextResponse } from 'next/server';
import { listSheetTabs, readAllMonthData } from '@/lib/sheets';

export async function GET() {
  try {
    const tabs = await listSheetTabs();

    const results = await Promise.all(
      tabs.map(async (tab) => {
        try {
          const data = await readAllMonthData(tab);
          return {
            tab,
            grandTotal: data.grandTotal,
            totalsPerCategory: data.totalsPerCategory,
          };
        } catch {
          return { tab, grandTotal: 0, totalsPerCategory: {} as Record<string, number> };
        }
      })
    );

    return NextResponse.json({ months: results }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (err) {
    console.error('[monthly-summary]', err);
    return NextResponse.json({ error: 'Failed to fetch monthly summary' }, { status: 500 });
  }
}
