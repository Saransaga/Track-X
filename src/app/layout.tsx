import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Toaster } from '@/components/ui/sonner';
import { LayoutDashboard, MessageSquare, Settings } from 'lucide-react';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

export const metadata: Metadata = {
  title: 'TrackX — Personal Finance',
  description: 'Voice-powered expense tracker with AI insights',
  manifest: '/manifest.json',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <head>
        <meta name="theme-color" content="#6366f1" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="TrackX" />
        <link rel="apple-touch-icon" href="/icon.svg" />
      </head>
      <body className={`${inter.className} min-h-screen bg-gray-50`}>
        {/* Top nav */}
        <nav className="bg-white border-b border-gray-100 sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center">
                <span className="text-white text-xs font-bold">TX</span>
              </div>
              <span className="font-semibold text-gray-900">TrackX</span>
            </div>
            {/* Desktop nav — hidden on mobile (bottom nav handles it) */}
            <div className="hidden sm:flex items-center gap-1">
              <a href="/" className="px-3 py-1.5 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors">
                Dashboard
              </a>
              <a href="/chat" className="px-3 py-1.5 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors">
                Ask AI
              </a>
              <a href="/settings" className="px-3 py-1.5 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors">
                Settings
              </a>
            </div>
          </div>
        </nav>

        {/* Page content — bottom padding on mobile for the fixed bottom nav */}
        <main className="pb-20 sm:pb-0">{children}</main>

        {/* Mobile bottom nav */}
        <nav className="sm:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 z-50 flex">
          <a href="/" className="flex-1 flex flex-col items-center justify-center py-3 gap-0.5 text-gray-500 hover:text-indigo-600 active:text-indigo-700 transition-colors">
            <LayoutDashboard className="w-5 h-5" />
            <span className="text-[10px] font-medium">Dashboard</span>
          </a>
          <a href="/chat" className="flex-1 flex flex-col items-center justify-center py-3 gap-0.5 text-gray-500 hover:text-indigo-600 active:text-indigo-700 transition-colors">
            <MessageSquare className="w-5 h-5" />
            <span className="text-[10px] font-medium">Ask AI</span>
          </a>
          <a href="/settings" className="flex-1 flex flex-col items-center justify-center py-3 gap-0.5 text-gray-500 hover:text-indigo-600 active:text-indigo-700 transition-colors">
            <Settings className="w-5 h-5" />
            <span className="text-[10px] font-medium">Settings</span>
          </a>
        </nav>

        <Toaster position="bottom-right" richColors />
      </body>
    </html>
  );
}
