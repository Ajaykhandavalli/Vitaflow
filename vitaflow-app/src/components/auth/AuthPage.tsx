import { useState } from 'react';
import { Heart, Mail, Lock, User, Calendar, Loader2, AlertCircle, Eye, EyeOff, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';

type AuthMode = 'login' | 'signup' | 'forgot-password';

interface AuthPageProps {
  onAuthSuccess: (needsOnboarding: boolean) => void;
}

export function AuthPage({ onAuthSuccess }: AuthPageProps) {
  const { signIn, signUp, resetPassword, error: authError, clearError } = useAuth();

  const [mode, setMode] = useState<AuthMode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [sex, setSex] = useState<'male' | 'female' | 'other'>('male');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [resetSent, setResetSent] = useState(false);
  const [showWelcome, setShowWelcome] = useState(false);

  const validateEmail = (email: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const validatePassword = (password: string) => {
    return password.length >= 8;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    clearError();

    if (!validateEmail(email)) {
      setLocalError('Please enter a valid email address');
      return;
    }

    if (mode === 'forgot-password') {
      setIsLoading(true);
      const { error } = await resetPassword(email);
      setIsLoading(false);
      if (error) {
        setLocalError(error.message);
      } else {
        setResetSent(true);
      }
      return;
    }

    if (!validatePassword(password)) {
      setLocalError('Password must be at least 8 characters');
      return;
    }

    if (mode === 'signup') {
      if (password !== confirmPassword) {
        setLocalError('Passwords do not match');
        return;
      }
      if (!name.trim()) {
        setLocalError('Please enter your name');
        return;
      }
      if (!dateOfBirth) {
        setLocalError('Please enter your date of birth');
        return;
      }
    }

    setIsLoading(true);

    if (mode === 'login') {
      const { error } = await signIn(email, password);
      setIsLoading(false);
      if (!error) {
        // Login successful - check if user needs onboarding
        // For now, assume existing users don't need onboarding
        onAuthSuccess(false);
      }
    } else if (mode === 'signup') {
      const { error } = await signUp(email, password, {
        name: name.trim(),
        dateOfBirth,
        sex,
      });
      setIsLoading(false);
      if (!error) {
        setShowWelcome(true);
      }
    }
  };

  const switchMode = (newMode: AuthMode) => {
    setMode(newMode);
    setLocalError(null);
    clearError();
    setResetSent(false);
  };

  const displayError = localError || authError;

  return (
    <div className="min-h-screen bg-[var(--color-bg)] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo and Brand */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-orange-400 to-orange-600 mb-4">
            <Heart className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-[var(--color-text-primary)]">VitaFlow</h1>
          <p className="text-[var(--color-text-secondary)] mt-1">Your health companion</p>
        </div>

        {/* Auth Card */}
        <div className="bg-[var(--color-surface)] rounded-2xl border border-[var(--color-border)] p-6 shadow-lg">
          <h2 className="text-xl font-semibold text-[var(--color-text-primary)] mb-6">
            {mode === 'login' && 'Welcome back'}
            {mode === 'signup' && 'Create your account'}
            {mode === 'forgot-password' && 'Reset password'}
          </h2>

          {resetSent ? (
            <div className="text-center py-4">
              <div className="w-12 h-12 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mx-auto mb-4">
                <Mail className="w-6 h-6 text-green-600 dark:text-green-400" />
              </div>
              <h3 className="text-lg font-medium text-[var(--color-text-primary)] mb-2">Check your email</h3>
              <p className="text-[var(--color-text-secondary)] text-sm mb-4">
                We've sent a password reset link to {email}
              </p>
              <Button variant="ghost" onClick={() => switchMode('login')}>
                Back to login
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Name field - only for signup */}
              {mode === 'signup' && (
                <Input
                  label="Full Name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name"
                  icon={<User className="w-4 h-4" />}
                  required
                />
              )}

              {/* Email */}
              <Input
                label="Email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                icon={<Mail className="w-4 h-4" />}
                required
              />

              {/* Password fields - not for forgot password */}
              {mode !== 'forgot-password' && (
                <>
                  <div className="relative">
                    <Input
                      label="Password"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={mode === 'signup' ? 'Create a password (8+ chars)' : 'Enter your password'}
                      icon={<Lock className="w-4 h-4" />}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-8 text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>

                  {mode === 'signup' && (
                    <Input
                      label="Confirm Password"
                      type={showPassword ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Confirm your password"
                      icon={<Lock className="w-4 h-4" />}
                      required
                    />
                  )}
                </>
              )}

              {/* Date of Birth and Sex - only for signup */}
              {mode === 'signup' && (
                <div className="grid grid-cols-2 gap-4">
                  <Input
                    label="Date of Birth"
                    type="date"
                    value={dateOfBirth}
                    onChange={(e) => setDateOfBirth(e.target.value)}
                    icon={<Calendar className="w-4 h-4" />}
                    required
                  />
                  <div>
                    <label className="block text-xs font-medium text-[var(--color-text-secondary)] uppercase tracking-wide mb-1.5">
                      Sex
                    </label>
                    <select
                      value={sex}
                      onChange={(e) => setSex(e.target.value as 'male' | 'female' | 'other')}
                      className="w-full px-3 py-2.5 bg-[var(--color-input-bg)] border border-[var(--color-input-border)] rounded-lg text-[var(--color-text-primary)] focus:outline-none focus:ring-2 focus:ring-orange-500"
                      required
                    >
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                </div>
              )}

              {/* Error Display */}
              {displayError && (
                <div className="flex items-center gap-2 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-red-700 dark:text-red-400 text-sm">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{displayError}</span>
                </div>
              )}

              {/* Forgot Password Link - only for login */}
              {mode === 'login' && (
                <div className="text-right">
                  <button
                    type="button"
                    onClick={() => switchMode('forgot-password')}
                    className="text-sm text-orange-500 hover:text-orange-600"
                  >
                    Forgot password?
                  </button>
                </div>
              )}

              {/* Submit Button */}
              <Button
                type="submit"
                variant="primary"
                className="w-full"
                disabled={isLoading}
                icon={isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : undefined}
              >
                {isLoading ? 'Please wait...' : (
                  mode === 'login' ? 'Sign In' :
                  mode === 'signup' ? 'Create Account' :
                  'Send Reset Link'
                )}
              </Button>

              {/* Mode Switch */}
              <div className="text-center pt-4 border-t border-[var(--color-border)]">
                {mode === 'login' && (
                  <p className="text-sm text-[var(--color-text-secondary)]">
                    Don't have an account?{' '}
                    <button
                      type="button"
                      onClick={() => switchMode('signup')}
                      className="text-orange-500 hover:text-orange-600 font-medium"
                    >
                      Sign up
                    </button>
                  </p>
                )}
                {mode === 'signup' && (
                  <p className="text-sm text-[var(--color-text-secondary)]">
                    Already have an account?{' '}
                    <button
                      type="button"
                      onClick={() => switchMode('login')}
                      className="text-orange-500 hover:text-orange-600 font-medium"
                    >
                      Sign in
                    </button>
                  </p>
                )}
                {mode === 'forgot-password' && (
                  <p className="text-sm text-[var(--color-text-secondary)]">
                    Remember your password?{' '}
                    <button
                      type="button"
                      onClick={() => switchMode('login')}
                      className="text-orange-500 hover:text-orange-600 font-medium"
                    >
                      Sign in
                    </button>
                  </p>
                )}
              </div>
            </form>
          )}
        </div>

        {/* Footer */}
        <p className="text-center text-xs text-[var(--color-text-secondary)] mt-6">
          By continuing, you agree to VitaFlow's Terms of Service and Privacy Policy
        </p>
      </div>

      {/* Welcome Modal */}
      {showWelcome && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-[var(--color-surface)] rounded-2xl border border-[var(--color-border)] p-8 max-w-sm w-full text-center shadow-xl">
            <div className="w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-8 h-8 text-green-600 dark:text-green-400" />
            </div>
            <h3 className="text-xl font-bold text-[var(--color-text-primary)] mb-2">
              Account Created!
            </h3>
            <p className="text-[var(--color-text-secondary)] mb-6">
              Welcome to VitaFlow, {name || 'there'}! Your account is ready to go.
            </p>
            <Button
              variant="primary"
              className="w-full"
              onClick={() => onAuthSuccess(true)}
            >
              Get Started
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
