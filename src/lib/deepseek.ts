import OpenAI from 'openai';
import type { MonthData } from '@/types';

let _client: OpenAI | null = null;
function getClient(): OpenAI {
  if (!_client) {
    _client = new OpenAI({
      apiKey: process.env.DEEPSEEK_API_KEY!,
      baseURL: 'https://api.deepseek.com/v1',
    });
  }
  return _client;
}

const CATEGORIES = [
  'Breakfast',
  'Lunch',
  'Dinner',
  'Drinks and 🍨',
  'Snacks',
  'Groceries',
  'Vegetables',
  'Fish/Chicken',
  'Fruits',
  'Medicine',
  'Medical Consultation',
  'Entertainment',
  'Gifts',
  'Bills - Mobile and Broadband',
  'TV OTTs & Subscription',
  'Electricity & water',
  'Rent',
  'Tax',
  'BUS/MRT',
  'Tickets',
  'cab/taxi',
  'Insurance',
  'flowers',
  'Misc',
  'Sahasraa items',
  'Online Purchase',
  'Apparels',
] as const;

const CATEGORIES_LIST = CATEGORIES.join('\n- ');

export async function parseExpenseWithDeepSeek(
  transcript: string
): Promise<{ category: string; amount: number }> {
  const systemPrompt = `You are a personal finance assistant that extracts expense information from voice transcripts.

The valid expense categories are EXACTLY (match case-insensitively but return the exact string below):
- ${CATEGORIES_LIST}

Return ONLY valid JSON in this exact format with no markdown, no explanation:
{"category": "<exact category string>", "amount": <positive number>}

Rules:
- amount must be a positive number (float or int), numeric value only
- Match the closest category from the list above; return the EXACT string as listed (including emoji, slashes, case)
- If no clear amount is found, return 0
- If no matching category, use "Misc"`;

  const response = await getClient().chat.completions.create({
    model: 'deepseek-chat',
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: `Voice transcript: "${transcript}"` },
    ],
    temperature: 0.1,
    max_tokens: 100,
    response_format: { type: 'json_object' },
  });

  const raw = response.choices[0]?.message?.content ?? '{}';
  const parsed = JSON.parse(raw);

  return {
    category: parsed.category ?? 'Misc',
    amount: Math.abs(Number(parsed.amount)) || 0,
  };
}

interface MonthSummary {
  tab: string;
  grandTotal: number;
  totalsPerCategory: Record<string, number>;
}

export async function streamChatWithContext(
  userMessage: string,
  monthData: MonthData,
  monthlyBudget: number,
  selectedTab?: string,
  allMonthsSummary?: MonthSummary[]
): Promise<ReadableStream<Uint8Array>> {
  const today = new Date();
  const totalDaysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
  const dayOfMonth = today.getDate();
  const daysRemaining = totalDaysInMonth - dayOfMonth;

  const categoryBreakdown = Object.entries(monthData.totalsPerCategory)
    .filter(([, v]) => v > 0)
    .sort(([, a], [, b]) => b - a)
    .map(([cat, total]) => `  ${cat}: $${total.toFixed(2)}`)
    .join('\n');

  const todayLabel = today.toLocaleDateString('en-US', {
    month: 'long', day: 'numeric', year: 'numeric',
  });

  const allMonthsSection = allMonthsSummary && allMonthsSummary.length > 0
    ? '\n\n=== ALL MONTHS OVERVIEW ===\n' +
      allMonthsSummary
        .map(({ tab, grandTotal, totalsPerCategory }) => {
          const top3 = Object.entries(totalsPerCategory)
            .sort(([, a], [, b]) => b - a)
            .slice(0, 3)
            .map(([cat, val]) => `${cat}: $${val.toFixed(0)}`)
            .join(', ');
          const isCurrent = tab === selectedTab;
          return `${tab}: $${grandTotal.toFixed(2)}${isCurrent ? ' ← analyzing' : ''}${top3 ? ` (top: ${top3})` : ''}`;
        })
        .join('\n')
    : '';

  const systemPrompt = `You are TrackX, a smart personal finance coach. You have the user's expense data.

=== SELECTED MONTH: ${selectedTab ?? 'Current'} ===
Date: ${todayLabel}
Days elapsed: ${dayOfMonth} of ${totalDaysInMonth}
Days remaining: ${daysRemaining}
Monthly budget: $${monthlyBudget.toFixed(2)}
Total spent so far: $${monthData.grandTotal.toFixed(2)}
Remaining budget: $${(monthlyBudget - monthData.grandTotal).toFixed(2)}

Spending by category (highest first):
${categoryBreakdown || '  No spending recorded yet'}${allMonthsSection}

=== INSTRUCTIONS ===
- Be concise, specific, and use the actual numbers above
- Be encouraging but honest about overspending
- Format currency with 2 decimal places and $ prefix
- You can answer cross-month questions using the All Months Overview above
- If budget is 0, note it's not set and give relative advice`;

  const stream = await getClient().chat.completions.create({
    model: 'deepseek-chat',
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userMessage },
    ],
    temperature: 0.7,
    max_tokens: 700,
    stream: true,
  });

  return new ReadableStream<Uint8Array>({
    async start(controller) {
      for await (const chunk of stream) {
        const text = chunk.choices[0]?.delta?.content ?? '';
        if (text) {
          controller.enqueue(
            new TextEncoder().encode(`data: ${JSON.stringify({ text })}\n\n`)
          );
        }
      }
      controller.enqueue(new TextEncoder().encode('data: [DONE]\n\n'));
      controller.close();
    },
  });
}
