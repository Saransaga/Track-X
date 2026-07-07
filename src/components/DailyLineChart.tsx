'use client';

import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LabelList,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatCurrency } from '@/lib/utils';

interface Props {
  totalsPerDay: Record<string, number>;
}

export function DailyLineChart({ totalsPerDay }: Props) {
  const data = Object.entries(totalsPerDay)
    .filter(([, v]) => v > 0)
    .map(([date, amount]) => ({
      date: date.split(',')[1]?.trim() ?? date, // "Jun 3" from "Wed, Jun 3"
      amount,
    }));

  if (data.length === 0) {
    return (
      <Card className="bg-white border border-gray-100 shadow-sm rounded-xl">
        <CardHeader><CardTitle className="text-sm font-medium text-gray-500 uppercase tracking-wide">Daily Spending</CardTitle></CardHeader>
        <CardContent className="flex items-center justify-center h-48 text-gray-400 text-sm">No data yet</CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-white border border-gray-100 shadow-sm rounded-xl">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-gray-500 uppercase tracking-wide">Daily Spending</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={240}>
          <LineChart data={data} margin={{ top: 22, right: 16, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#9ca3af' }} tickLine={false} axisLine={false} />
            <YAxis tick={{ fontSize: 11, fill: '#9ca3af' }} tickLine={false} axisLine={false} tickFormatter={(v) => `$${v}`} width={45} />
            <Tooltip
              formatter={(value) => [formatCurrency(Number(value ?? 0)), 'Spent']}
              contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb', fontSize: '12px' }}
            />
            <Line
              type="monotone"
              dataKey="amount"
              stroke="#6366f1"
              strokeWidth={2.5}
              dot={{ fill: '#6366f1', r: 3 }}
              activeDot={{ r: 5 }}
            >
              <LabelList
                dataKey="amount"
                position="top"
                formatter={(v) => `$${Number(v ?? 0).toFixed(0)}`}
                style={{ fontSize: '9px', fill: '#6366f1', fontWeight: '500' }}
              />
            </Line>
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
