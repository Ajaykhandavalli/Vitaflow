import { LayoutDashboard, Bot, TrendingUp, FileText } from 'lucide-react';
import { useNavigation } from '../../context/NavigationContext';
import type { NavItem } from '../../types';

const navItems: { id: NavItem; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'buddy-ai', label: 'Buddy AI', icon: Bot },
  { id: 'trends', label: 'Trends', icon: TrendingUp },
  { id: 'logs', label: 'Logs', icon: FileText },
];

export function BottomNav() {
  const { activeNav, setActiveNav } = useNavigation();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-[var(--color-background)] border-t border-[var(--color-border)] md:hidden">
      <div className="flex items-center justify-around py-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeNav === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveNav(item.id)}
              className={`flex flex-col items-center gap-1 px-3 py-1 rounded-lg transition-colors ${
                isActive
                  ? 'text-orange-500'
                  : 'text-[var(--color-text-secondary)]'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-xs font-medium">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
