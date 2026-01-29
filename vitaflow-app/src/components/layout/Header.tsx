import { useState } from 'react';
import { Heart, Calendar, Sun, Moon, Settings, LayoutDashboard, Bot, TrendingUp, FileText } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useNavigation } from '../../context/NavigationContext';
import { TimeRangeModal } from '../modals/TimeRangeModal';
import { SettingsModal } from '../modals/SettingsModal';
import type { NavItem } from '../../types';

export function Header() {
  const { theme, toggleTheme } = useTheme();
  const { activeNav, setActiveNav } = useNavigation();
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);

  const navItems: { id: NavItem; label: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'buddy-ai', label: 'Buddy AI', icon: <Bot className="w-4 h-4" /> },
    { id: 'trends', label: 'Trends', icon: <TrendingUp className="w-4 h-4" /> },
    { id: 'logs', label: 'Logs', icon: <FileText className="w-4 h-4" /> },
  ];

  return (
    <>
      {/* Main Header */}
      <header className="sticky top-0 z-40 bg-[var(--color-background)] border-b border-[var(--color-border)]">
        <div className="max-w-7xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <div className="flex items-center gap-2">
              <Heart className="w-8 h-8 text-orange-500 fill-orange-500" />
              <span className="text-xl font-bold text-[var(--color-text-primary)]">VitalFlow</span>
            </div>

            {/* Center Navigation */}
            <nav className="hidden md:flex items-center bg-[var(--color-surface)] rounded-full p-1">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActiveNav(item.id)}
                  className={`
                    flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all
                    ${activeNav === item.id
                      ? 'bg-orange-500 text-white'
                      : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
                    }
                  `}
                >
                  {item.icon}
                  {item.label}
                </button>
              ))}
            </nav>

            {/* Right Actions */}
            <div className="flex items-center gap-2">
              {/* Filter Range Button */}
              <button
                onClick={() => setIsFilterModalOpen(true)}
                className="flex items-center gap-2 px-4 py-2 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-full text-sm text-[var(--color-text-primary)] hover:bg-[var(--color-surface-elevated)] transition-colors"
              >
                <Calendar className="w-4 h-4" />
                <span>Filter Range</span>
              </button>

              {/* Theme Toggle */}
              <button
                onClick={toggleTheme}
                className="p-2 rounded-lg hover:bg-[var(--color-surface)] transition-colors"
                aria-label="Toggle theme"
              >
                {theme === 'light' ? (
                  <Moon className="w-5 h-5 text-[var(--color-text-secondary)]" />
                ) : (
                  <Sun className="w-5 h-5 text-[var(--color-text-secondary)]" />
                )}
              </button>

              {/* Settings */}
              <button
                onClick={() => setIsSettingsModalOpen(true)}
                className="p-2 rounded-lg hover:bg-[var(--color-surface)] transition-colors"
                aria-label="Settings"
              >
                <Settings className="w-5 h-5 text-[var(--color-text-secondary)]" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Modals */}
      <TimeRangeModal
        isOpen={isFilterModalOpen}
        onClose={() => setIsFilterModalOpen(false)}
      />
      <SettingsModal
        isOpen={isSettingsModalOpen}
        onClose={() => setIsSettingsModalOpen(false)}
      />
    </>
  );
}
