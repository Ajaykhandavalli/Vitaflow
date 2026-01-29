import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { OnboardingWizard } from './OnboardingWizard';

// Mock the PatientContext
vi.mock('../../context/PatientContext', () => ({
  usePatient: vi.fn(() => ({
    patient: { id: '1', name: 'Test User', dateOfBirth: '1990-01-01', sex: 'male' },
    updateSettings: vi.fn(),
  })),
}));

import { usePatient } from '../../context/PatientContext';

describe('OnboardingWizard', () => {
  const mockOnComplete = vi.fn();
  const mockUpdateSettings = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    mockUpdateSettings.mockResolvedValue(undefined);
    vi.mocked(usePatient).mockReturnValue({
      patient: { id: '1', name: 'Test User', dateOfBirth: '1990-01-01', sex: 'male' },
      settings: {
        maxFluidMl: 1500,
        maxSodiumMg: 2000,
        maxProteinG: 60,
        maxFatG: 65,
        targetDryWeightKg: 70,
        dayStartHour: 6,
      },
      stats: {} as any,
      logs: [],
      isLoading: false,
      error: null,
      isConnectedToDatabase: true,
      updatePatient: vi.fn(),
      updateSettings: mockUpdateSettings,
      addLog: vi.fn(),
      deleteLog: vi.fn(),
      refreshLogs: vi.fn(),
    });
  });

  it('should render welcome step by default', () => {
    render(<OnboardingWizard onComplete={mockOnComplete} />);

    expect(screen.getByText(/welcome, test user/i)).toBeInTheDocument();
    expect(screen.getByText(/let's get started/i)).toBeInTheDocument();
  });

  it('should show progress indicator', () => {
    render(<OnboardingWizard onComplete={mockOnComplete} />);

    expect(screen.getByText(/step 1 of 5/i)).toBeInTheDocument();
  });

  it('should navigate to fluid limits step', () => {
    render(<OnboardingWizard onComplete={mockOnComplete} />);

    fireEvent.click(screen.getByText(/let's get started/i));

    expect(screen.getByText('Fluid Limits')).toBeInTheDocument();
    expect(screen.getByText('Set your daily fluid intake limit')).toBeInTheDocument();
  });

  it('should navigate through all steps to completion', async () => {
    render(<OnboardingWizard onComplete={mockOnComplete} />);

    // Step 1: Welcome -> Fluid Limits
    fireEvent.click(screen.getByText(/let's get started/i));
    expect(screen.getByText('Fluid Limits')).toBeInTheDocument();

    // Step 2: Fluid Limits -> Diet Limits (use getAllByRole and get the last button which is "Continue")
    const continueButtons = screen.getAllByRole('button', { name: /^continue$/i });
    fireEvent.click(continueButtons[continueButtons.length - 1]);
    expect(screen.getByText('Diet Limits')).toBeInTheDocument();

    // Step 3: Diet Limits -> Weight
    const continueButtons2 = screen.getAllByRole('button', { name: /^continue$/i });
    fireEvent.click(continueButtons2[continueButtons2.length - 1]);
    expect(screen.getByText('Target Weight')).toBeInTheDocument();

    // Step 4: Weight -> Complete
    const continueButtons3 = screen.getAllByRole('button', { name: /^continue$/i });
    fireEvent.click(continueButtons3[continueButtons3.length - 1]);
    expect(screen.getByText(/you're all set/i)).toBeInTheDocument();
  });

  it('should allow navigation back', () => {
    render(<OnboardingWizard onComplete={mockOnComplete} />);

    // Navigate to fluid limits
    fireEvent.click(screen.getByText(/let's get started/i));
    expect(screen.getByText('Fluid Limits')).toBeInTheDocument();

    // Navigate to diet limits
    const continueButtons = screen.getAllByRole('button', { name: /^continue$/i });
    fireEvent.click(continueButtons[continueButtons.length - 1]);
    expect(screen.getByText('Diet Limits')).toBeInTheDocument();

    // Go back
    fireEvent.click(screen.getByRole('button', { name: /^back$/i }));
    expect(screen.getByText('Fluid Limits')).toBeInTheDocument();
  });

  it('should allow selecting preset fluid values', () => {
    render(<OnboardingWizard onComplete={mockOnComplete} />);

    // Navigate to fluid limits
    fireEvent.click(screen.getByText(/let's get started/i));

    // Click on 1000 mL preset
    fireEvent.click(screen.getByRole('button', { name: '1000 mL' }));

    // Check the button is selected (has different styling)
    const button = screen.getByRole('button', { name: '1000 mL' });
    expect(button.className).toContain('bg-blue-500');
  });

  it('should show settings summary on complete step', () => {
    render(<OnboardingWizard onComplete={mockOnComplete} />);

    // Helper to click continue button
    const clickContinue = () => {
      const buttons = screen.getAllByRole('button', { name: /^continue$/i });
      fireEvent.click(buttons[buttons.length - 1]);
    };

    // Navigate through all steps
    fireEvent.click(screen.getByText(/let's get started/i));
    clickContinue();
    clickContinue();
    clickContinue();

    // Should show summary
    expect(screen.getByText('Your Settings Summary')).toBeInTheDocument();
    expect(screen.getByText('Fluid Limit')).toBeInTheDocument();
    expect(screen.getByText('Sodium Limit')).toBeInTheDocument();
    expect(screen.getByText('Target Weight')).toBeInTheDocument();
  });

  it('should call updateSettings and onComplete on finish', async () => {
    render(<OnboardingWizard onComplete={mockOnComplete} />);

    // Helper to click continue button
    const clickContinue = () => {
      const buttons = screen.getAllByRole('button', { name: /^continue$/i });
      fireEvent.click(buttons[buttons.length - 1]);
    };

    // Navigate through all steps
    fireEvent.click(screen.getByText(/let's get started/i));
    clickContinue();
    clickContinue();
    clickContinue();

    // Click finish
    fireEvent.click(screen.getByRole('button', { name: /start using vitaflow/i }));

    await waitFor(() => {
      expect(mockUpdateSettings).toHaveBeenCalledWith({
        maxFluidMl: 1500,
        maxSodiumMg: 2000,
        maxProteinG: 60,
        maxFatG: 65,
        targetDryWeightKg: 70,
        dayStartHour: 6,
      });
    });

    await waitFor(() => {
      expect(mockOnComplete).toHaveBeenCalled();
    });
  });

  it('should update progress bar as user progresses', () => {
    render(<OnboardingWizard onComplete={mockOnComplete} />);

    // Helper to click continue button
    const clickContinue = () => {
      const buttons = screen.getAllByRole('button', { name: /^continue$/i });
      fireEvent.click(buttons[buttons.length - 1]);
    };

    // Step 1: 20%
    expect(screen.getByText('20% complete')).toBeInTheDocument();

    // Navigate to step 2
    fireEvent.click(screen.getByText(/let's get started/i));
    expect(screen.getByText('40% complete')).toBeInTheDocument();

    // Navigate to step 3
    clickContinue();
    expect(screen.getByText('60% complete')).toBeInTheDocument();

    // Navigate to step 4
    clickContinue();
    expect(screen.getByText('80% complete')).toBeInTheDocument();

    // Navigate to step 5
    clickContinue();
    expect(screen.getByText('100% complete')).toBeInTheDocument();
  });
});
