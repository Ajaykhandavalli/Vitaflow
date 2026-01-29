import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { TimeRangeModal } from './TimeRangeModal';
import { FilterProvider } from '../../context/FilterContext';
import { PatientProvider } from '../../context/PatientContext';

function TestWrapper({ children }: { children: React.ReactNode }) {
  return (
    <FilterProvider>
      <PatientProvider>
        {children}
      </PatientProvider>
    </FilterProvider>
  );
}

describe('TimeRangeModal', () => {
  const mockOnClose = vi.fn();

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2024-01-15T10:00:00'));
    mockOnClose.mockClear();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should render when open', () => {
    render(
      <TestWrapper>
        <TimeRangeModal isOpen={true} onClose={mockOnClose} />
      </TestWrapper>
    );

    expect(screen.getByText('Time Range')).toBeInTheDocument();
  });

  it('should not render when closed', () => {
    render(
      <TestWrapper>
        <TimeRangeModal isOpen={false} onClose={mockOnClose} />
      </TestWrapper>
    );

    expect(screen.queryByText('Time Range')).not.toBeInTheDocument();
  });

  it('should have Apply Filter button', () => {
    render(
      <TestWrapper>
        <TimeRangeModal isOpen={true} onClose={mockOnClose} />
      </TestWrapper>
    );

    expect(screen.getByText('Apply Filter')).toBeInTheDocument();
  });

  it('should have Reset to Today button', () => {
    render(
      <TestWrapper>
        <TimeRangeModal isOpen={true} onClose={mockOnClose} />
      </TestWrapper>
    );

    expect(screen.getByText('Reset to Today')).toBeInTheDocument();
  });

  it('should call onClose when Apply Filter is clicked', () => {
    render(
      <TestWrapper>
        <TimeRangeModal isOpen={true} onClose={mockOnClose} />
      </TestWrapper>
    );

    fireEvent.click(screen.getByText('Apply Filter'));
    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  it('should call onClose when Reset to Today is clicked', () => {
    render(
      <TestWrapper>
        <TimeRangeModal isOpen={true} onClose={mockOnClose} />
      </TestWrapper>
    );

    fireEvent.click(screen.getByText('Reset to Today'));
    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });
});
