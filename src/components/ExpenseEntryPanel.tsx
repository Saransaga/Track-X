/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useState, useRef } from 'react';
import { Mic, MicOff, Check, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

const CATEGORIES = [
  'Breakfast', 'Lunch', 'Dinner', 'Drinks and 🍨', 'Snacks',
  'Groceries', 'Vegetables', 'Fish/Chicken', 'Fruits', 'Medicine',
  'Medical Consultation', 'Entertainment', 'Gifts',
  'Bills - Mobile and Broadband', 'TV OTTs & Subscription',
  'Electricity & water', 'Rent', 'Tax', 'BUS/MRT', 'Tickets',
  'cab/taxi', 'Insurance', 'flowers', 'Misc', 'Sahasraa items',
  'Online Purchase', 'Apparels',
];

function getTodayInputValue(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

function toSheetDateLabel(dateInputValue: string): string {
  // Parse as local noon to avoid timezone shifts from date-only strings
  const d = new Date(dateInputValue + 'T12:00:00');
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

interface Props {
  tabs: string[];
  currentTab: string;
  onExpenseLogged: () => void;
}

export function ExpenseEntryPanel({ tabs, currentTab, onExpenseLogged }: Props) {
  const [mode, setMode] = useState<'manual' | 'voice'>('manual');
  const [category, setCategory] = useState('');
  const [amount, setAmount] = useState('');
  const [dateValue, setDateValue] = useState(getTodayInputValue());
  const [selectedTab, setSelectedTab] = useState(currentTab || tabs[tabs.length - 1] || '');
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [parsing, setParsing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const recognitionRef = useRef<any>(null);

  const startListening = () => {
    const w = window as any;
    const SR: (new () => any) | undefined = w.SpeechRecognition ?? w.webkitSpeechRecognition;
    if (!SR) {
      toast.error('Voice input requires Chrome or Edge');
      return;
    }
    const recognition = new SR();
    recognitionRef.current = recognition;
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    setListening(true);
    setTranscript('');

    recognition.onresult = async (event: any) => {
      const text = (event.results[0][0].transcript as string);
      setTranscript(text);
      setListening(false);
      setParsing(true);
      try {
        const res = await fetch('/api/parse-expense', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ transcript: text }),
        });
        if (res.ok) {
          const parsed = await res.json();
          if (parsed.category) setCategory(parsed.category);
          if (parsed.amount) setAmount(String(parsed.amount));
        }
      } catch { /* ignore parse errors */ }
      finally { setParsing(false); }
    };

    recognition.onerror = (event: any) => {
      setListening(false);
      if (event.error !== 'aborted') toast.error(`Voice error: ${event.error}`);
    };
    recognition.onend = () => setListening(false);
    recognition.start();
  };

  const stopListening = () => {
    recognitionRef.current?.stop();
    setListening(false);
  };

  const handleSubmit = async () => {
    if (!category) { toast.error('Please select a category'); return; }
    const amt = parseFloat(amount);
    if (!amount || isNaN(amt) || amt <= 0) { toast.error('Please enter a valid amount'); return; }
    if (!dateValue) { toast.error('Please pick a date'); return; }

    const tabToLog = selectedTab || currentTab;
    setSubmitting(true);
    try {
      const res = await fetch('/api/log-expense', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category,
          amount: amt,
          dateLabel: toSheetDateLabel(dateValue),
          tabName: tabToLog,
        }),
      });
      const json = await res.json();
      if (!res.ok) { toast.error(json.error ?? 'Failed to log expense'); return; }
      toast.success(`Logged $${amt.toFixed(2)} to ${category}`);
      setCategory('');
      setAmount('');
      setDateValue(getTodayInputValue());
      setTranscript('');
      onExpenseLogged();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white border border-gray-100 shadow-sm rounded-xl p-5 space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-gray-700">Log Expense</p>
        <div className="flex bg-gray-100 rounded-lg p-0.5 gap-0.5">
          {(['manual', 'voice'] as const).map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={cn(
                'px-3 py-1 text-xs font-medium rounded-md transition-all',
                mode === m ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
              )}
            >
              {m === 'voice' ? '🎙 Voice' : '✏️ Manual'}
            </button>
          ))}
        </div>
      </div>

      {mode === 'voice' && (
        <div className="flex flex-col items-center gap-3 py-2">
          <button
            onClick={listening ? stopListening : startListening}
            disabled={parsing || submitting}
            className={cn(
              'w-16 h-16 rounded-full flex items-center justify-center transition-all shadow-md',
              listening
                ? 'bg-red-500 hover:bg-red-600 animate-pulse'
                : 'bg-indigo-600 hover:bg-indigo-700'
            )}
          >
            {listening
              ? <MicOff className="w-6 h-6 text-white" />
              : <Mic className="w-6 h-6 text-white" />
            }
          </button>
          <p className="text-xs text-gray-400 text-center">
            {listening
              ? 'Listening… tap to stop'
              : parsing
                ? 'Parsing with AI…'
                : 'Tap the mic and say your expense — form auto-fills below'}
          </p>
          {transcript && (
            <div className="w-full bg-indigo-50 rounded-lg px-3 py-2 text-xs text-indigo-700 italic">
              &ldquo;{transcript}&rdquo;
            </div>
          )}
        </div>
      )}

      {/* Shared form — visible in both modes */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="sm:col-span-2">
          <label className="text-xs font-medium text-gray-500 mb-1 block">Category</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="">Select category…</option>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        <div>
          <label className="text-xs font-medium text-gray-500 mb-1 block">Amount (SGD)</label>
          <Input
            type="number"
            min="0"
            step="0.01"
            placeholder="0.00"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="text-sm"
          />
        </div>

        <div>
          <label className="text-xs font-medium text-gray-500 mb-1 block">Date</label>
          <input
            type="date"
            value={dateValue}
            onChange={(e) => setDateValue(e.target.value)}
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        {tabs.length > 1 && (
          <div className="sm:col-span-2">
            <label className="text-xs font-medium text-gray-500 mb-1 block">Log to month</label>
            <select
              value={selectedTab}
              onChange={(e) => setSelectedTab(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {tabs.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
        )}
      </div>

      <Button
        onClick={handleSubmit}
        disabled={submitting || parsing || listening}
        className="w-full bg-indigo-600 hover:bg-indigo-700 text-white gap-2"
      >
        {submitting
          ? <Loader2 className="w-4 h-4 animate-spin" />
          : <Check className="w-4 h-4" />
        }
        {submitting ? 'Logging…' : 'Log Expense'}
      </Button>
    </div>
  );
}
