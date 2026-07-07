'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { Save, DollarSign } from 'lucide-react';

export function BudgetSettings() {
  const [budget, setBudget] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    fetch('/api/settings')
      .then((r) => r.json())
      .then((data) => {
        if (data.monthlyBudget > 0) setBudget(data.monthlyBudget.toString());
      })
      .catch(() => toast.error('Failed to load settings'))
      .finally(() => setFetching(false));
  }, []);

  const handleSave = async () => {
    const value = parseFloat(budget);
    if (isNaN(value) || value < 0) {
      toast.error('Please enter a valid budget amount');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ monthlyBudget: value }),
      });

      if (!res.ok) {
        const err = await res.json();
        toast.error(err.error ?? 'Failed to save settings');
        return;
      }

      toast.success('Budget saved!');
    } catch {
      toast.error('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="bg-white border border-gray-100 shadow-sm rounded-xl max-w-md">
      <CardHeader>
        <CardTitle className="text-gray-900 flex items-center gap-2">
          <DollarSign className="w-5 h-5 text-indigo-500" />
          Monthly Budget
        </CardTitle>
        <CardDescription className="text-gray-500">
          Set your spending limit for the month. This is used to calculate your Budget Score.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <label className="text-xs font-medium text-gray-500 mb-1.5 block">Budget Amount (SGD)</label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">$</span>
            <Input
              type="number"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              className="pl-7 text-sm"
              placeholder="e.g. 3000"
              min="0"
              step="50"
              disabled={fetching}
            />
          </div>
        </div>
        <Button
          onClick={handleSave}
          disabled={loading || fetching || !budget}
          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white"
        >
          <Save className="w-4 h-4 mr-2" />
          {loading ? 'Saving…' : 'Save Budget'}
        </Button>
      </CardContent>
    </Card>
  );
}
