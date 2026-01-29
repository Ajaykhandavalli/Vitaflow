import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { AuthPage } from './AuthPage';

// Mock the AuthContext
vi.mock('../../context/AuthContext', () => ({
  useAuth: vi.fn(() => ({
    signIn: vi.fn(),
    signUp: vi.fn(),
    resetPassword: vi.fn(),
    error: null,
    clearError: vi.fn(),
  })),
}));

import { useAuth } from '../../context/AuthContext';

describe('AuthPage', () => {
  const mockOnAuthSuccess = vi.fn();
  const mockSignIn = vi.fn();
  const mockSignUp = vi.fn();
  const mockResetPassword = vi.fn();
  const mockClearError = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useAuth).mockReturnValue({
      signIn: mockSignIn,
      signUp: mockSignUp,
      resetPassword: mockResetPassword,
      error: null,
      clearError: mockClearError,
      user: null,
      session: null,
      patient: null,
      isLoading: false,
      isAuthenticated: false,
      signOut: vi.fn(),
      refreshPatient: vi.fn(),
    });
  });

  it('should render login form by default', () => {
    render(<AuthPage onAuthSuccess={mockOnAuthSuccess} />);

    expect(screen.getByText('Welcome back')).toBeInTheDocument();
    expect(screen.getByText('Email')).toBeInTheDocument();
    expect(screen.getByText('Password')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument();
  });

  it('should switch to signup form', () => {
    render(<AuthPage onAuthSuccess={mockOnAuthSuccess} />);

    fireEvent.click(screen.getByText(/sign up/i));

    expect(screen.getByText('Create your account')).toBeInTheDocument();
    expect(screen.getByText('Full Name')).toBeInTheDocument();
    expect(screen.getByText('Date of Birth')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /create account/i })).toBeInTheDocument();
  });

  it('should switch to forgot password form', () => {
    render(<AuthPage onAuthSuccess={mockOnAuthSuccess} />);

    fireEvent.click(screen.getByText(/forgot password/i));

    expect(screen.getByText('Reset password')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /send reset link/i })).toBeInTheDocument();
  });

  it('should show validation error for invalid email', async () => {
    render(<AuthPage onAuthSuccess={mockOnAuthSuccess} />);

    const emailInput = screen.getByPlaceholderText(/enter your email/i);
    const passwordInput = screen.getByPlaceholderText(/enter your password/i);

    fireEvent.change(emailInput, { target: { value: 'invalid-email' } });
    fireEvent.change(passwordInput, { target: { value: 'password123' } });

    // Submit the form directly
    const form = emailInput.closest('form');
    fireEvent.submit(form!);

    await waitFor(() => {
      expect(screen.getByText(/please enter a valid email/i)).toBeInTheDocument();
    });
  });

  it('should show validation error for short password', async () => {
    render(<AuthPage onAuthSuccess={mockOnAuthSuccess} />);

    const emailInput = screen.getByPlaceholderText(/enter your email/i);
    const passwordInput = screen.getByPlaceholderText(/enter your password/i);

    fireEvent.change(emailInput, { target: { value: 'test@example.com' } });
    fireEvent.change(passwordInput, { target: { value: 'short' } });
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(screen.getByText(/password must be at least 8 characters/i)).toBeInTheDocument();
    });
  });

  it('should call signIn on login form submit', async () => {
    mockSignIn.mockResolvedValue({ error: null });
    render(<AuthPage onAuthSuccess={mockOnAuthSuccess} />);

    const emailInput = screen.getByPlaceholderText(/enter your email/i);
    const passwordInput = screen.getByPlaceholderText(/enter your password/i);

    fireEvent.change(emailInput, { target: { value: 'test@example.com' } });
    fireEvent.change(passwordInput, { target: { value: 'password123' } });
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(mockSignIn).toHaveBeenCalledWith('test@example.com', 'password123');
    });
  });

  it('should call signUp with patient data on signup form submit', async () => {
    mockSignUp.mockResolvedValue({ error: null });
    render(<AuthPage onAuthSuccess={mockOnAuthSuccess} />);

    // Switch to signup
    fireEvent.click(screen.getByText(/sign up/i));

    // Fill in the form using placeholders
    fireEvent.change(screen.getByPlaceholderText(/enter your name/i), { target: { value: 'Test User' } });
    fireEvent.change(screen.getByPlaceholderText(/enter your email/i), { target: { value: 'test@example.com' } });
    fireEvent.change(screen.getByPlaceholderText(/create a password/i), { target: { value: 'password123' } });
    fireEvent.change(screen.getByPlaceholderText(/confirm your password/i), { target: { value: 'password123' } });

    // Find date input by type
    const dateInput = document.querySelector('input[type="date"]') as HTMLInputElement;
    fireEvent.change(dateInput, { target: { value: '1990-01-01' } });

    fireEvent.click(screen.getByRole('button', { name: /create account/i }));

    await waitFor(() => {
      expect(mockSignUp).toHaveBeenCalledWith('test@example.com', 'password123', {
        name: 'Test User',
        dateOfBirth: '1990-01-01',
        sex: 'male',
      });
    });
  });

  it('should show password mismatch error', async () => {
    render(<AuthPage onAuthSuccess={mockOnAuthSuccess} />);

    // Switch to signup
    fireEvent.click(screen.getByText(/sign up/i));

    // Fill in form with mismatched passwords
    fireEvent.change(screen.getByPlaceholderText(/enter your name/i), { target: { value: 'Test User' } });
    fireEvent.change(screen.getByPlaceholderText(/enter your email/i), { target: { value: 'test@example.com' } });
    fireEvent.change(screen.getByPlaceholderText(/create a password/i), { target: { value: 'password123' } });
    fireEvent.change(screen.getByPlaceholderText(/confirm your password/i), { target: { value: 'different' } });

    const dateInput = document.querySelector('input[type="date"]') as HTMLInputElement;
    fireEvent.change(dateInput, { target: { value: '1990-01-01' } });

    fireEvent.click(screen.getByRole('button', { name: /create account/i }));

    await waitFor(() => {
      expect(screen.getByText(/passwords do not match/i)).toBeInTheDocument();
    });
  });

  it('should call onAuthSuccess with needsOnboarding=false on login', async () => {
    mockSignIn.mockResolvedValue({ error: null });
    render(<AuthPage onAuthSuccess={mockOnAuthSuccess} />);

    const emailInput = screen.getByPlaceholderText(/enter your email/i);
    const passwordInput = screen.getByPlaceholderText(/enter your password/i);

    fireEvent.change(emailInput, { target: { value: 'test@example.com' } });
    fireEvent.change(passwordInput, { target: { value: 'password123' } });
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(mockOnAuthSuccess).toHaveBeenCalledWith(false);
    });
  });

  it('should call onAuthSuccess with needsOnboarding=true on signup', async () => {
    mockSignUp.mockResolvedValue({ error: null });
    render(<AuthPage onAuthSuccess={mockOnAuthSuccess} />);

    // Switch to signup
    fireEvent.click(screen.getByText(/sign up/i));

    // Fill in the form
    fireEvent.change(screen.getByPlaceholderText(/enter your name/i), { target: { value: 'Test User' } });
    fireEvent.change(screen.getByPlaceholderText(/enter your email/i), { target: { value: 'test@example.com' } });
    fireEvent.change(screen.getByPlaceholderText(/create a password/i), { target: { value: 'password123' } });
    fireEvent.change(screen.getByPlaceholderText(/confirm your password/i), { target: { value: 'password123' } });

    const dateInput = document.querySelector('input[type="date"]') as HTMLInputElement;
    fireEvent.change(dateInput, { target: { value: '1990-01-01' } });

    fireEvent.click(screen.getByRole('button', { name: /create account/i }));

    await waitFor(() => {
      expect(mockOnAuthSuccess).toHaveBeenCalledWith(true);
    });
  });

  it('should display auth error from context', () => {
    vi.mocked(useAuth).mockReturnValue({
      signIn: mockSignIn,
      signUp: mockSignUp,
      resetPassword: mockResetPassword,
      error: 'Invalid credentials',
      clearError: mockClearError,
      user: null,
      session: null,
      patient: null,
      isLoading: false,
      isAuthenticated: false,
      signOut: vi.fn(),
      refreshPatient: vi.fn(),
    });

    render(<AuthPage onAuthSuccess={mockOnAuthSuccess} />);

    expect(screen.getByText('Invalid credentials')).toBeInTheDocument();
  });
});
