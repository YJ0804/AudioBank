import React from 'react';
import { AuthButton } from './Auth';
import { Music2 } from 'lucide-react';
import { Link } from 'react-router-dom';

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-natural-bg">
      <header className="border-b border-natural-primary/10 bg-natural-bg/70 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 group">
            <div className="p-2 bg-natural-primary text-white rounded-lg transition-transform group-hover:rotate-12">
              <Music2 className="w-5 h-5" />
            </div>
            <span className="text-2xl font-bold tracking-tight serif text-natural-primary">聲存存摺</span>
          </Link>
          <AuthButton />
        </div>
      </header>
      <main className="flex-1 max-w-5xl mx-auto w-full px-4 py-8">
        {children}
      </main>
      <footer className="border-t border-natural-primary/10 py-8">
        <div className="max-w-5xl mx-auto px-4 text-center text-sm text-natural-text/60">
          <p>© 2026 聲存存摺 (AudioBank) - 音樂就是資產，用存摺紀錄一生僅有一次的場次</p>
        </div>
      </footer>
    </div>
  );
}
