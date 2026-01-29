import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import { FilterProvider, useFilter } from './FilterContext';

// Test component that uses the filter context
function TestComponent() {
  const { timeRange, setTimeRange, resetToToday } = useFilter();

  return (
    <div>
      <span data-testid="start-time">{timeRange.startTime.toISOString()}</span>
      <span data-testid="end-time">{timeRange.endTime.toISOString()}</span>
      <button
        data-testid="set-range"
        onClick={() => setTimeRange({
          startTime: new Date('2024-01-01T06:00:00Z'),
          endTime: new Date('2024-01-02T06:00:00Z')
        })}
      >
        Set Range
      </button>
      <button
        data-testid="reset"
        onClick={() => resetToToday(6)}
      >
        Reset
      </button>
    </div>
  );
}

describe('FilterContext', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('FilterProvider', () => {
    it('should provide default time range based on day start hour', () => {
      // Set time to 10:00 AM on Jan 15, 2024
      vi.setSystemTime(new Date('2024-01-15T10:00:00'));

      render(
        <FilterProvider>
          <TestComponent />
        </FilterProvider>
      );

      const startTime = new Date(screen.getByTestId('start-time').textContent!);
      const endTime = new Date(screen.getByTestId('end-time').textContent!);

      // Default day start is 6 AM
      expect(startTime.getHours()).toBe(6);
      expect(startTime.getMinutes()).toBe(0);

      // End time should be 24 hours after start
      expect(endTime.getTime() - startTime.getTime()).toBe(24 * 60 * 60 * 1000);
    });

    it('should use previous day start if current time is before day start hour', () => {
      // Set time to 4:00 AM on Jan 15, 2024 (before 6 AM day start)
      vi.setSystemTime(new Date('2024-01-15T04:00:00'));

      render(
        <FilterProvider>
          <TestComponent />
        </FilterProvider>
      );

      const startTime = new Date(screen.getByTestId('start-time').textContent!);

      // Should go back to Jan 14 at 6 AM
      expect(startTime.getDate()).toBe(14);
      expect(startTime.getHours()).toBe(6);
    });

    it('should allow setting custom time range', async () => {
      vi.setSystemTime(new Date('2024-01-15T10:00:00'));

      render(
        <FilterProvider>
          <TestComponent />
        </FilterProvider>
      );

      await act(async () => {
        screen.getByTestId('set-range').click();
      });

      const startTime = new Date(screen.getByTestId('start-time').textContent!);
      const endTime = new Date(screen.getByTestId('end-time').textContent!);

      expect(startTime.toISOString()).toBe('2024-01-01T06:00:00.000Z');
      expect(endTime.toISOString()).toBe('2024-01-02T06:00:00.000Z');
    });

    it('should reset to today when resetToToday is called', async () => {
      vi.setSystemTime(new Date('2024-01-15T10:00:00'));

      render(
        <FilterProvider>
          <TestComponent />
        </FilterProvider>
      );

      // First set a custom range
      await act(async () => {
        screen.getByTestId('set-range').click();
      });

      // Then reset
      await act(async () => {
        screen.getByTestId('reset').click();
      });

      const startTime = new Date(screen.getByTestId('start-time').textContent!);

      // Should be back to Jan 15 at 6 AM
      expect(startTime.getDate()).toBe(15);
      expect(startTime.getHours()).toBe(6);
    });
  });

  describe('useFilter', () => {
    it('should throw error when used outside FilterProvider', () => {
      // Suppress console.error for this test
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

      expect(() => {
        render(<TestComponent />);
      }).toThrow('useFilter must be used within a FilterProvider');

      consoleSpy.mockRestore();
    });
  });
});

describe('Time Range Calculations', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should handle midnight edge case correctly', () => {
    // Set time to exactly midnight
    vi.setSystemTime(new Date('2024-01-15T00:00:00'));

    render(
      <FilterProvider>
        <TestComponent />
      </FilterProvider>
    );

    const startTime = new Date(screen.getByTestId('start-time').textContent!);

    // Midnight is before 6 AM, so should use Jan 14 at 6 AM
    expect(startTime.getDate()).toBe(14);
    expect(startTime.getHours()).toBe(6);
  });

  it('should handle exactly day start hour correctly', () => {
    // Set time to exactly 6 AM
    vi.setSystemTime(new Date('2024-01-15T06:00:00'));

    render(
      <FilterProvider>
        <TestComponent />
      </FilterProvider>
    );

    const startTime = new Date(screen.getByTestId('start-time').textContent!);

    // Exactly at day start, should use today
    expect(startTime.getDate()).toBe(15);
    expect(startTime.getHours()).toBe(6);
  });

  it('should handle late night correctly', () => {
    // Set time to 11 PM
    vi.setSystemTime(new Date('2024-01-15T23:00:00'));

    render(
      <FilterProvider>
        <TestComponent />
      </FilterProvider>
    );

    const startTime = new Date(screen.getByTestId('start-time').textContent!);

    // 11 PM is after 6 AM, so should use Jan 15 at 6 AM
    expect(startTime.getDate()).toBe(15);
    expect(startTime.getHours()).toBe(6);
  });
});
