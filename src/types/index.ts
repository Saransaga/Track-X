export interface ParsedExpense {
  category: string;
  amount: number;
}

export interface LogExpenseRequest extends ParsedExpense {
  date?: string; // optional override in "Wed, Jun 3" format
}

export interface LogExpenseResponse {
  success: boolean;
  cell: string;
  message: string;
  error?: string;
}

export interface MonthData {
  dateHeaders: string[];
  categoryLabels: string[];
  matrix: (number | null)[][];
  totalsPerCategory: Record<string, number>;
  totalsPerDay: Record<string, number>;
  grandTotal: number;
}

export interface DashboardData extends MonthData {
  activeTab: string;
  budgetScore: number;
  budgetScoreLabel: string;
  budgetScoreColor: string;
  monthlyBudget: number;
  projectedMonthlySpend: number;
  daysElapsed: number;
  totalDaysInMonth: number;
  daysRemaining: number;
  dailyAverage: number;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface BudgetScoreResult {
  score: number;
  label: 'Excellent' | 'Good' | 'Warning' | 'Critical';
  color: string;
  velocityRatio: number;
  projectedMonthlySpend: number;
}

export interface Settings {
  monthlyBudget: number;
}
