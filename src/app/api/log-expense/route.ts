import { NextResponse } from 'next/server';
import { writeExpenseToCell } from '@/lib/sheets';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { category, amount, date, dateLabel, tabName } = body ?? {};

    if (!category || typeof category !== 'string' || !category.trim()) {
      return NextResponse.json(
        { error: 'category is required' },
        { status: 400 }
      );
    }

    if (!amount || typeof amount !== 'number' || amount <= 0 || !isFinite(amount)) {
      return NextResponse.json(
        { error: 'amount must be a positive finite number' },
        { status: 400 }
      );
    }

    const result = await writeExpenseToCell({
      categoryName: category.trim(),
      amount,
      dateLabelOverride: dateLabel ?? date,
      tabName: tabName ?? undefined,
    });

    if (!result.success) {
      const status = result.error?.includes('not found') ? 404 : 500;
      return NextResponse.json({ error: result.error }, { status });
    }

    return NextResponse.json({
      success: true,
      cell: result.cell,
      message: `Logged $${amount.toFixed(2)} to ${category} (cell ${result.cell})`,
    });
  } catch (err) {
    console.error('[log-expense]', err);
    return NextResponse.json({ error: 'Failed to log expense' }, { status: 500 });
  }
}
