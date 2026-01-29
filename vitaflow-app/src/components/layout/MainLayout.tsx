import type { ReactNode } from 'react';
import { Header } from './Header';
import { BottomNav } from './BottomNav';

interface MainLayoutProps {
  children: ReactNode;
}

export function MainLayout({ children }: MainLayoutProps) {
  return (
    <div className="min-h-screen bg-[var(--color-background)]">
      <Header />
      <main className="max-w-7xl mx-auto px-4 py-4 pb-20 md:py-6 md:pb-6">
        {children}
      </main>
      <BottomNav />
    </div>
  );
}
