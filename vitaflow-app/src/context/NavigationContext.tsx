import { createContext, useContext, useState, type ReactNode } from 'react';
import type { NavItem } from '../types';

interface NavigationContextType {
  activeNav: NavItem;
  setActiveNav: (nav: NavItem) => void;
}

const NavigationContext = createContext<NavigationContextType | undefined>(undefined);

export function NavigationProvider({ children }: { children: ReactNode }) {
  const [activeNav, setActiveNav] = useState<NavItem>('dashboard');

  return (
    <NavigationContext.Provider value={{ activeNav, setActiveNav }}>
      {children}
    </NavigationContext.Provider>
  );
}

export function useNavigation() {
  const context = useContext(NavigationContext);
  if (context === undefined) {
    throw new Error('useNavigation must be used within a NavigationProvider');
  }
  return context;
}
