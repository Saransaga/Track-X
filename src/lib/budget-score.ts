import type { BudgetScoreResult } from '@/types';

export function calculateBudgetScore(
  totalSpent: number,
  monthlyBudget: number,
  dayOfMonth: number,
  totalDaysInMonth: number
): BudgetScoreResult {
  if (totalSpent === 0) {
    return {
      score: 100,
      label: 'Excellent',
      color: 'text-emerald-600',
      velocityRatio: 0,
      projectedMonthlySpend: 0,
    };
  }

  if (!monthlyBudget || monthlyBudget <= 0) {
    return {
      score: 50,
      label: 'Good',
      color: 'text-blue-600',
      velocityRatio: 1,
      projectedMonthlySpend: totalSpent,
    };
  }

  const daysElapsed = Math.max(dayOfMonth, 1);
  const expectedFraction = daysElapsed / totalDaysInMonth;
  const actualFraction = totalSpent / monthlyBudget;
  const velocityRatio = actualFraction / expectedFraction;

  const rawScore = (2 - velocityRatio) * 100;
  const score = Math.max(0, Math.min(100, Math.round(rawScore)));

  const dailyRate = totalSpent / daysElapsed;
  const projectedMonthlySpend = Math.round(dailyRate * totalDaysInMonth * 100) / 100;

  let label: BudgetScoreResult['label'];
  let color: string;
  if (score >= 80) { label = 'Excellent'; color = 'text-emerald-600'; }
  else if (score >= 60) { label = 'Good'; color = 'text-blue-600'; }
  else if (score >= 35) { label = 'Warning'; color = 'text-amber-600'; }
  else { label = 'Critical'; color = 'text-red-600'; }

  return { score, label, color, velocityRatio, projectedMonthlySpend };
}
