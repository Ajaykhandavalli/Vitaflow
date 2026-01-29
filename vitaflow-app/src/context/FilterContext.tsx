import { createContext, useContext, useState, type ReactNode } from 'react';
import type { TimeRange } from '../types';

interface FilterContextType {
  timeRange: TimeRange;
  setTimeRange: (range: TimeRange) => void;
  resetToToday: (dayStartHour: number) => void;
}

const FilterContext = createContext<FilterContextType | undefined>(undefined);

function getDefaultTimeRange(dayStartHour: number = 6): TimeRange {
  const now = new Date();
  const today = new Date(now);
  today.setHours(dayStartHour, 0, 0, 0);

  // If current time is before day start, go back to yesterday's start
  if (now < today) {
    today.setDate(today.getDate() - 1);
  }

  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  return {
    startTime: today,
    endTime: tomorrow
  };
}

export function FilterProvider({ children }: { children: ReactNode }) {
  const [timeRange, setTimeRange] = useState<TimeRange>(() => getDefaultTimeRange(6));

  const resetToToday = (dayStartHour: number) => {
    setTimeRange(getDefaultTimeRange(dayStartHour));
  };

  return (
    <FilterContext.Provider value={{ timeRange, setTimeRange, resetToToday }}>
      {children}
    </FilterContext.Provider>
  );
}

export function useFilter() {
  const context = useContext(FilterContext);
  if (context === undefined) {
    throw new Error('useFilter must be used within a FilterProvider');
  }
  return context;
}
