import { NextResponse } from 'next/server';
import { readSettings, writeSettings } from '@/lib/settings';

export async function GET() {
  try {
    const settings = await readSettings();
    return NextResponse.json(settings);
  } catch (err) {
    console.error('[settings GET]', err);
    return NextResponse.json({ error: 'Failed to read settings' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { monthlyBudget } = body ?? {};

    if (typeof monthlyBudget !== 'number' || monthlyBudget < 0 || !isFinite(monthlyBudget)) {
      return NextResponse.json(
        { error: 'monthlyBudget must be a non-negative finite number' },
        { status: 400 }
      );
    }

    await writeSettings({ monthlyBudget });
    return NextResponse.json({ success: true, monthlyBudget });
  } catch (err) {
    console.error('[settings POST]', err);
    return NextResponse.json({ error: 'Failed to save settings' }, { status: 500 });
  }
}
