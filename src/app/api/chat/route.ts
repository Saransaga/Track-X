import { NextResponse } from 'next/server';
import { streamChatWithContext } from '@/lib/deepseek';
import { readAllMonthData, listSheetTabs } from '@/lib/sheets';
import { readSettings } from '@/lib/settings';
import type { MonthData } from '@/types';

const EMPTY_MONTH: MonthData = {
  dateHeaders: [],
  categoryLabels: [],
  matrix: [],
  totalsPerCategory: {},
  totalsPerDay: {},
  grandTotal: 0,
};

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { message, tab } = body ?? {};

    if (!message || typeof message !== 'string' || !message.trim()) {
      return NextResponse.json({ error: 'message is required' }, { status: 400 });
    }

    const [tabs, settings] = await Promise.all([
      listSheetTabs(),
      readSettings(),
    ]);

    const selectedTab = (tab && tabs.includes(tab)) ? tab : (tabs[tabs.length - 1] ?? '');

    // Load all months in parallel for cross-month AI context
    const allMonthDataArr = await Promise.all(
      tabs.map((t) => readAllMonthData(t).catch(() => EMPTY_MONTH))
    );

    const selectedIdx = tabs.indexOf(selectedTab);
    const selectedMonthData = allMonthDataArr[selectedIdx] ?? allMonthDataArr[allMonthDataArr.length - 1] ?? EMPTY_MONTH;

    const allMonthsSummary = tabs.map((t, i) => ({
      tab: t,
      grandTotal: allMonthDataArr[i]?.grandTotal ?? 0,
      totalsPerCategory: allMonthDataArr[i]?.totalsPerCategory ?? {},
    }));

    const stream = await streamChatWithContext(
      message.trim(),
      selectedMonthData,
      settings.monthlyBudget,
      selectedTab,
      allMonthsSummary,
    );

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        Connection: 'keep-alive',
      },
    });
  } catch (err) {
    console.error('[chat]', err);
    return NextResponse.json({ error: 'Failed to process chat' }, { status: 500 });
  }
}
