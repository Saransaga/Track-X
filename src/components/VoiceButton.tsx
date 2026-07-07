'use client';

import { useState, useCallback } from 'react';
import { Mic, MicOff, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { ExpenseConfirmModal } from './ExpenseConfirmModal';

interface ParsedExpense {
  category: string;
  amount: number;
}

type RecordingState = 'idle' | 'listening' | 'processing';

export function VoiceButton({ onExpenseLogged }: { onExpenseLogged?: () => void }) {
  const [state, setState] = useState<RecordingState>('idle');
  const [parsed, setParsed] = useState<ParsedExpense | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const startListening = useCallback(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const w = window as any;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const SpeechRecognition: (new () => any) | undefined = w.SpeechRecognition ?? w.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      toast.error('Voice input not supported in this browser. Please use Chrome or Edge.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    setState('listening');

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    recognition.onresult = async (event: any) => {
      const transcript = event.results[0][0].transcript;
      setState('processing');

      try {
        const res = await fetch('/api/parse-expense', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ transcript }),
        });

        if (!res.ok) {
          const err = await res.json();
          toast.error(err.error ?? 'Could not parse expense');
          setState('idle');
          return;
        }

        const data: ParsedExpense = await res.json();
        setParsed(data);
        setModalOpen(true);
      } catch {
        toast.error('Network error. Please try again.');
      } finally {
        setState('idle');
      }
    };

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    recognition.onerror = (event: any) => {
      if (event.error !== 'aborted') toast.error(`Microphone error: ${event.error}`);
      setState('idle');
    };

    recognition.onend = () => {
      if (state === 'listening') setState('idle');
    };

    recognition.start();
  }, [state]);

  const handleConfirm = async (category: string, amount: number) => {
    setModalOpen(false);
    try {
      const res = await fetch('/api/log-expense', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ category, amount }),
      });

      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? 'Failed to log expense');
        return;
      }

      toast.success(`Logged ${category} — $${amount.toFixed(2)}`);
      onExpenseLogged?.();
    } catch {
      toast.error('Network error. Please try again.');
    }
  };

  const buttonConfig = {
    idle:       { icon: Mic,     bg: 'bg-indigo-600 hover:bg-indigo-700', label: 'Tap to speak' },
    listening:  { icon: MicOff,  bg: 'bg-red-500 hover:bg-red-600 animate-pulse', label: 'Listening…' },
    processing: { icon: Loader2, bg: 'bg-gray-400 cursor-not-allowed', label: 'Processing…' },
  }[state];

  const Icon = buttonConfig.icon;

  return (
    <>
      <div className="flex flex-col items-center gap-3">
        <button
          onClick={state === 'idle' ? startListening : undefined}
          disabled={state === 'processing'}
          className={`w-20 h-20 rounded-full text-white shadow-lg transition-all duration-200 flex items-center justify-center ${buttonConfig.bg}`}
          aria-label="Record expense"
        >
          <Icon className={`w-8 h-8 ${state === 'processing' ? 'animate-spin' : ''}`} />
        </button>
        <span className="text-sm text-gray-500 font-medium">{buttonConfig.label}</span>
      </div>

      {parsed && (
        <ExpenseConfirmModal
          open={modalOpen}
          category={parsed.category}
          amount={parsed.amount}
          onConfirm={handleConfirm}
          onClose={() => setModalOpen(false)}
        />
      )}
    </>
  );
}
