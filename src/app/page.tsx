'use client';

import { useState, useEffect, useCallback } from 'react';
import { RefreshCw, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SummaryCards } from '@/components/SummaryCards';
import { BudgetScoreCard } from '@/components/BudgetScoreCard';
import { CategoryPieChart } from '@/components/CategoryPieChart';
import { DailyLineChart } from '@/components/DailyLineChart';
import { CategoryBarChart } from '@/components/CategoryBarChart';
import { ExpenseEntryPanel } from '@/components/ExpenseEntryPanel';
import { MonthlyStackedBarChart } from '@/components/MonthlyStackedBarChart';
import type { DashboardData } from '@/types';

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [tabs, setTabs] = useState<string[]>([]);
  const [selectedTab, setSelectedTab] = useState<string>('');

  // Fetch available tabs once on mount
  useEffect(() => {
    fetch('/api/tabs')
      .then((r) => r.json())
      .then((d: { tabs?: string[] }) => {
        const list = d.tabs ?? [];
        setTabs(list);
        // Default to the last tab (most recent month) if none selected
        if (!selectedTab && list.length > 0) {
          setSelectedTab(list[list.length - 1]);
        }
      })
      .catch(() => {/* silently fail — tab selector just won't show */});
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchData = useCallback(async (silent = false, tab?: string) => {
    const activeTab = tab ?? selectedTab;
    if (!silent) setLoading(true);
    else setRefreshing(true);
    setError(null);

    try {
      const url = activeTab ? `/api/sheet-data?tab=${encodeURIComponent(activeTab)}` : '/api/sheet-data';
      const res = await fetch(url);
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error ?? 'Failed to load data');
      }
      const json = await res.json();
      setData(json);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unknown error');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [selectedTab]);

  // Fetch data when selectedTab changes
  useEffect(() => {
    if (selectedTab) fetchData();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedTab]);

  const handleTabChange = (tab: string) => {
    setSelectedTab(tab);
    // fetchData will fire via useEffect above
  };

  const currentDefaultTab = process.env.NEXT_PUBLIC_DEFAULT_TAB ?? tabs[tabs.length - 1] ?? '';
  const isCurrentMonth = !selectedTab || selectedTab === currentDefaultTab;

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 rounded w-48" />
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => <div key={i} className="h-24 bg-gray-200 rounded-xl" />)}
          </div>
          <div className="h-48 bg-gray-200 rounded-xl" />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="h-64 bg-gray-200 rounded-xl" />
            <div className="h-64 bg-gray-200 rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-red-50 border border-red-100 rounded-xl p-6 text-center">
          <p className="text-red-600 font-medium mb-2">Failed to load dashboard</p>
          <p className="text-red-400 text-sm mb-4">{error}</p>
          <Button onClick={() => fetchData()} variant="outline" size="sm">Try Again</Button>
        </div>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            {selectedTab || 'Current month'} · {data.daysElapsed} days elapsed
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Month / Tab Selector */}
          {tabs.length > 1 && (
            <div className="relative">
              <select
                value={selectedTab}
                onChange={(e) => handleTabChange(e.target.value)}
                className="appearance-none bg-white border border-gray-200 rounded-lg px-3 py-1.5 pr-8 text-sm text-gray-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
              >
                {tabs.map((tab) => (
                  <option key={tab} value={tab}>{tab}</option>
                ))}
              </select>
              <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none" />
            </div>
          )}

          <Button
            variant="outline"
            size="sm"
            onClick={() => fetchData(true)}
            disabled={refreshing}
            className="gap-2"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
      </div>

      {/* Expense entry — voice + manual, with date/month picker */}
      <ExpenseEntryPanel
        tabs={tabs}
        currentTab={selectedTab}
        onExpenseLogged={() => fetchData(true)}
      />

      {/* Historical view banner */}
      {!isCurrentMonth && selectedTab && (
        <div className="bg-amber-50 border border-amber-100 rounded-xl px-4 py-3 flex items-center justify-between">
          <p className="text-sm text-amber-700">
            Viewing historical data for <strong>{selectedTab}</strong>. Switch to the current month to log expenses.
          </p>
          <button
            onClick={() => handleTabChange(tabs[tabs.length - 1])}
            className="text-xs text-amber-600 font-medium hover:text-amber-800 underline ml-4 flex-shrink-0"
          >
            Go to current month
          </button>
        </div>
      )}

      {/* Summary Cards + Budget Score */}
      <SummaryCards
        totalSpent={data.grandTotal}
        daysRemaining={data.daysRemaining}
        dailyAverage={data.dailyAverage}
        monthlyBudget={data.monthlyBudget}
      />

      <BudgetScoreCard
        score={data.budgetScore}
        label={data.budgetScoreLabel}
        projectedMonthlySpend={data.projectedMonthlySpend}
        monthlyBudget={data.monthlyBudget}
        totalSpent={data.grandTotal}
      />

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <CategoryPieChart totalsPerCategory={data.totalsPerCategory} />
        <CategoryBarChart totalsPerCategory={data.totalsPerCategory} />
      </div>

      <DailyLineChart totalsPerDay={data.totalsPerDay} />

      {/* Month-on-month stacked bar chart */}
      <MonthlyStackedBarChart />
    </div>
  );
}
