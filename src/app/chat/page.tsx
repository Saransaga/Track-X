import { ChatInterface } from '@/components/ChatInterface';
import { Bot } from 'lucide-react';

export const metadata = {
  title: 'Ask AI — TrackX',
};

export default function ChatPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 h-[calc(100vh-3.5rem)] flex flex-col">
      <div className="mb-6">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-indigo-100 flex items-center justify-center">
            <Bot className="w-5 h-5 text-indigo-600" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Ask AI</h1>
            <p className="text-sm text-gray-500">Chat with TrackX about your spending habits</p>
          </div>
        </div>
      </div>
      <div className="flex-1 bg-white border border-gray-100 shadow-sm rounded-xl p-4 flex flex-col overflow-hidden">
        <ChatInterface />
      </div>
    </div>
  );
}
