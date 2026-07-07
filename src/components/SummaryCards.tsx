'use client';

import { Card, CardContent } from '@/components/ui/card';
import { TrendingDown, CalendarDays, BarChart2, Target } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';

interface Props {
  totalSpent: number;
  daysRemaining: number;
  dailyAverage: number;
  monthlyBudget: number;
}

export function SummaryCards({ totalSpent, daysRemaining, dailyAverage, monthlyBudget }: Props) {
  const remaining = monthlyBudget > 0 ? monthlyBudget - totalSpent : null;

  const cards = [
    {
      label: 'Total Spent',
      value: formatCurrency(totalSpent),
      icon: TrendingDown,
      iconColor: 'text-indigo-500',
      bgColor: 'bg-indigo-50',
    },
    {
      label: 'Days Remaining',
      value: `${daysRemaining} days`,
      icon: CalendarDays,
      iconColor: 'text-violet-500',
      bgColor: 'bg-violet-50',
    },
    {
      label: 'Daily Average',
      value: formatCurrency(dailyAverage),
      icon: BarChart2,
      iconColor: 'text-emerald-500',
      bgColor: 'bg-emerald-50',
    },
    {
      label: 'Budget Remaining',
      value: remaining !== null ? formatCurrency(remaining) : 'Not set',
      icon: Target,
      iconColor: remaining !== null && remaining < 0 ? 'text-red-500' : 'text-amber-500',
      bgColor: remaining !== null && remaining < 0 ? 'bg-red-50' : 'bg-amber-50',
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card) => (
        <Card key={card.label} className="bg-white border border-gray-100 shadow-sm rounded-xl">
          <CardContent className="p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">{card.label}</p>
                <p className="mt-1.5 text-xl font-semibold text-gray-900">{card.value}</p>
              </div>
              <div className={`p-2 rounded-lg ${card.bgColor}`}>
                <card.icon className={`w-4 h-4 ${card.iconColor}`} />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
