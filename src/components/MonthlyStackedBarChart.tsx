'use client';

import { useState, useEffect } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatCurrency } from '@/lib/utils';

interface MonthSummary {
  tab: string;
  grandTotal: number;
  totalsPerCategory: Record<string, number>;
}

const PALETTE = [
  '#6366f1', '#10b981', '#f59e0b', '#3b82f6',
  '#ec4899', '#14b8a6', '#f97316', '#8b5cf6', '#64748b',
];

function shortMonth(tab: string): string {
  // "June 2026" → "Jun '26"
  const parts = tab.split(' ');
  if (parts.length === 2) {
    return `${parts[0].slice(0, 3)} '${parts[1].slice(2)}`;
  }
  return tab.slice(0, 6);
}

function shortLabel(s: string): string {
  return s.length > 13 ? s.slice(0, 12) + '…' : s;
}

export function MonthlyStackedBarChart() {
  const [months, setMonths] = useState<MonthSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/monthly-summary')
      .then((r) => r.json())
      .then((d) => { setMonths(d.months ?? []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <Card className="bg-white border border-gray-100 shadow-sm rounded-xl">
        <CardHeader>
          <CardTitle className="text-sm font-medium text-gray-500 uppercase tracking-wide">Month-on-Month Spending</CardTitle>
        </CardHeader>
        <CardContent className="h-72 flex items-center justify-center">
          <div className="animate-pulse h-56 w-full bg-gray-100 rounded-lg" />
        </CardContent>
      </Card>
    );
  }

  const nonEmpty = months.filter((m) => m.grandTotal > 0);

  if (nonEmpty.length === 0) {
    return (
      <Card className="bg-white border border-gray-100 shadow-sm rounded-xl">
        <CardHeader>
          <CardTitle className="text-sm font-medium text-gray-500 uppercase tracking-wide">Month-on-Month Spending</CardTitle>
        </CardHeader>
        <CardContent className="flex items-center justify-center h-48 text-gray-400 text-sm">No data yet</CardContent>
      </Card>
    );
  }

  // Find top 8 categories by cumulative spending across all months
  const cumulative: Record<string, number> = {};
  for (const m of nonEmpty) {
    for (const [cat, val] of Object.entries(m.totalsPerCategory)) {
      cumulative[cat] = (cumulative[cat] ?? 0) + val;
    }
  }
  const sorted = Object.entries(cumulative).sort((a, b) => b[1] - a[1]).map(([c]) => c);
  const topCats = sorted.slice(0, 8);
  const hasOther = sorted.length > 8;

  const chartData = nonEmpty.map((m) => {
    const row: Record<string, string | number> = { month: shortMonth(m.tab) };
    let other = 0;
    for (const [cat, val] of Object.entries(m.totalsPerCategory)) {
      if (topCats.includes(cat)) row[cat] = val;
      else other += val;
    }
    if (hasOther && other > 0) row['Other'] = other;
    return row;
  });

  const bars = [...topCats, ...(hasOther ? ['Other'] : [])];

  return (
    <Card className="bg-white border border-gray-100 shadow-sm rounded-xl">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-gray-500 uppercase tracking-wide">Month-on-Month Spending</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis dataKey="month" tick={{ fontSize: 10, fill: '#9ca3af' }} tickLine={false} axisLine={false} />
            <YAxis tick={{ fontSize: 10, fill: '#9ca3af' }} tickLine={false} axisLine={false} tickFormatter={(v) => `$${v}`} width={45} />
            <Tooltip
              formatter={(value, name) => [formatCurrency(Number(value ?? 0)), shortLabel(String(name))]}
              contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb', fontSize: '11px' }}
            />
            <Legend
              wrapperStyle={{ fontSize: '10px', paddingTop: '8px' }}
              formatter={(value) => shortLabel(String(value))}
            />
            {bars.map((cat, i) => (
              <Bar
                key={cat}
                dataKey={cat}
                stackId="a"
                fill={PALETTE[i % PALETTE.length]}
                radius={i === bars.length - 1 ? [3, 3, 0, 0] : [0, 0, 0, 0]}
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
