export const dynamic = 'force-dynamic';

import { NextResponse } from 'next/server';
import { readAllMonthData } from '@/lib/sheets';
import { calculateBudgetScore } from '@/lib/budget-score';
import { readSettings } from '@/lib/settings';
import { getDaysInMonth, getDayOfMonth } from '@/lib/utils';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const tab = searchParams.get('tab') ?? undefined;

    const [monthData, settings] = await Promise.all([
      readAllMonthData(tab),
      readSettings(),
    ]);

    const today = new Date();
    const totalDaysInMonth = getDaysInMonth(today);
    const dayOfMonth = getDayOfMonth(today);
    const daysRemaining = totalDaysInMonth - dayOfMonth;
    const dailyAverage = monthData.grandTotal / Math.max(dayOfMonth, 1);

    const scoreResult = calculateBudgetScore(
      monthData.grandTotal,
      settings.monthlyBudget,
      dayOfMonth,
      totalDaysInMonth
    );

    return NextResponse.json(
      {
        ...monthData,
        activeTab: tab ?? (process.env.GOOGLE_SHEET_TAB_NAME ?? 'Sheet1'),
        budgetScore: scoreResult.score,
        budgetScoreLabel: scoreResult.label,
        budgetScoreColor: scoreResult.color,
        projectedMonthlySpend: scoreResult.projectedMonthlySpend,
        monthlyBudget: settings.monthlyBudget,
        daysElapsed: dayOfMonth,
        totalDaysInMonth,
        daysRemaining,
        dailyAverage,
      },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (err) {
    console.error('[sheet-data]', err);
    return NextResponse.json({ error: 'Failed to load sheet data' }, { status: 500 });
  }
}
