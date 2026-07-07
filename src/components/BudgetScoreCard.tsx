'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatCurrency } from '@/lib/utils';

interface Props {
  score: number;
  label: string;
  projectedMonthlySpend: number;
  monthlyBudget: number;
  totalSpent: number;
}

const SCORE_COLORS: Record<string, { stroke: string; text: string; bg: string }> = {
  Excellent: { stroke: '#10b981', text: 'text-emerald-600', bg: 'bg-emerald-50' },
  Good:      { stroke: '#3b82f6', text: 'text-blue-600',   bg: 'bg-blue-50' },
  Warning:   { stroke: '#f59e0b', text: 'text-amber-600',  bg: 'bg-amber-50' },
  Critical:  { stroke: '#ef4444', text: 'text-red-600',    bg: 'bg-red-50' },
};

export function BudgetScoreCard({ score, label, projectedMonthlySpend, monthlyBudget, totalSpent }: Props) {
  const colors = SCORE_COLORS[label] ?? SCORE_COLORS.Good;
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const progress = circumference - (score / 100) * circumference;

  return (
    <Card className="bg-white border border-gray-100 shadow-sm rounded-xl">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-gray-500 uppercase tracking-wide">Budget Score</CardTitle>
      </CardHeader>
      <CardContent className="flex items-center gap-6 pt-0">
        {/* SVG Ring */}
        <div className="relative flex-shrink-0">
          <svg width="128" height="128" viewBox="0 0 128 128">
            <circle cx="64" cy="64" r={radius} fill="none" stroke="#f1f5f9" strokeWidth="10" />
            <circle
              cx="64"
              cy="64"
              r={radius}
              fill="none"
              stroke={colors.stroke}
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={progress}
              transform="rotate(-90 64 64)"
              style={{ transition: 'stroke-dashoffset 0.6s ease' }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-2xl font-bold text-gray-900">{score}</span>
            <span className="text-xs text-gray-400">/100</span>
          </div>
        </div>

        {/* Details */}
        <div className="space-y-3 flex-1">
          <div className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${colors.bg} ${colors.text}`}>
            {label}
          </div>
          <div className="space-y-1.5">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Spent</span>
              <span className="font-medium text-gray-900">{formatCurrency(totalSpent)}</span>
            </div>
            {monthlyBudget > 0 && (
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Budget</span>
                <span className="font-medium text-gray-900">{formatCurrency(monthlyBudget)}</span>
              </div>
            )}
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Projected</span>
              <span className={`font-medium ${projectedMonthlySpend > monthlyBudget && monthlyBudget > 0 ? 'text-red-500' : 'text-gray-900'}`}>
                {formatCurrency(projectedMonthlySpend)}
              </span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
