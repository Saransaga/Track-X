import { NextResponse } from 'next/server';
import { parseExpenseWithDeepSeek } from '@/lib/deepseek';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const transcript = body?.transcript;

    if (!transcript || typeof transcript !== 'string' || !transcript.trim()) {
      return NextResponse.json(
        { error: 'transcript is required and must be a non-empty string' },
        { status: 400 }
      );
    }

    const result = await parseExpenseWithDeepSeek(transcript.trim());

    if (!result.amount || result.amount <= 0) {
      return NextResponse.json(
        { error: 'Could not extract a valid amount from the transcript', parsed: result },
        { status: 422 }
      );
    }

    return NextResponse.json(result);
  } catch (err) {
    console.error('[parse-expense]', err);
    return NextResponse.json(
      { error: 'Failed to parse expense' },
      { status: 500 }
    );
  }
}
