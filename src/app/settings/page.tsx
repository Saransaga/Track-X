import { BudgetSettings } from '@/components/BudgetSettings';
import { Settings } from 'lucide-react';

export const metadata = {
  title: 'Settings — TrackX',
};

export default function SettingsPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-indigo-100 flex items-center justify-center">
            <Settings className="w-5 h-5 text-indigo-600" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Settings</h1>
            <p className="text-sm text-gray-500">Configure your TrackX preferences</p>
          </div>
        </div>
      </div>
      <BudgetSettings />
    </div>
  );
}
