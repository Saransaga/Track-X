'use client';

import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, Edit2 } from 'lucide-react';

interface Props {
  open: boolean;
  category: string;
  amount: number;
  onConfirm: (category: string, amount: number) => void;
  onClose: () => void;
}

export function ExpenseConfirmModal({ open, category, amount, onConfirm, onClose }: Props) {
  const [editCategory, setEditCategory] = useState(category);
  const [editAmount, setEditAmount] = useState(amount.toString());

  // Reset state when modal opens
  const handleOpenChange = (o: boolean) => {
    if (o) {
      setEditCategory(category);
      setEditAmount(amount.toString());
    } else {
      onClose();
    }
  };

  const handleConfirm = () => {
    const parsedAmount = parseFloat(editAmount);
    if (!editCategory.trim() || isNaN(parsedAmount) || parsedAmount <= 0) return;
    onConfirm(editCategory.trim(), parsedAmount);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-sm rounded-xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-gray-900">
            <CheckCircle className="w-5 h-5 text-indigo-500" />
            Confirm Expense
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="bg-indigo-50 rounded-lg p-4 text-center">
            <p className="text-xs text-indigo-400 uppercase tracking-wide mb-1">Parsed from voice</p>
            <p className="text-2xl font-bold text-indigo-700">${parseFloat(editAmount || '0').toFixed(2)}</p>
            <Badge variant="secondary" className="mt-1 text-indigo-600 bg-indigo-100">{editCategory}</Badge>
          </div>

          <div className="space-y-3">
            <div>
              <label className="text-xs font-medium text-gray-500 flex items-center gap-1 mb-1">
                <Edit2 className="w-3 h-3" /> Category
              </label>
              <Input
                value={editCategory}
                onChange={(e) => setEditCategory(e.target.value)}
                className="text-sm"
                placeholder="e.g. Dinner"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-500 flex items-center gap-1 mb-1">
                <Edit2 className="w-3 h-3" /> Amount (SGD)
              </label>
              <Input
                type="number"
                value={editAmount}
                onChange={(e) => setEditAmount(e.target.value)}
                className="text-sm"
                placeholder="0.00"
                step="0.01"
                min="0"
              />
            </div>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={onClose} className="flex-1">Cancel</Button>
          <Button onClick={handleConfirm} className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white">
            Log Expense
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
