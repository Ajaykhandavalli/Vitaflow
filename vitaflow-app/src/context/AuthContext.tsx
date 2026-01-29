import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import { supabase } from '../lib/supabase';
import type { User, Session } from '@supabase/supabase-js';
import { getPatientByUserId, createPatientWithSettings } from '../services/patientService';
import type { Patient } from '../types';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  patient: Patient | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  error: string | null;
  signUp: (email: string, password: string, patientData?: { name: string; dateOfBirth: string; sex: 'male' | 'female' | 'other' }) => Promise<{ error: Error | null }>;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<{ error: Error | null }>;
  refreshPatient: () => Promise<void>;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [patient, setPatient] = useState<Patient | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch patient profile for a user
  const fetchPatient = useCallback(async (userId: string): Promise<Patient | null> => {
    try {
      return await getPatientByUserId(userId);
    } catch (err) {
      console.error('Failed to fetch patient:', err);
      return null;
    }
  }, []);

  useEffect(() => {
    let mounted = true;

    async function initializeAuth() {
      try {
        const { data: { session: currentSession } } = await supabase.auth.getSession();

        if (!mounted) return;

        setSession(currentSession);

        if (currentSession?.user) {
          setUser(currentSession.user);
          const patientProfile = await fetchPatient(currentSession.user.id);
          if (mounted) {
            setPatient(patientProfile);
          }
        }
      } catch (err) {
        if (mounted) {
          console.error('Auth initialization error:', err);
          setError(err instanceof Error ? err.message : 'Authentication error');
        }
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    }

    initializeAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, newSession) => {
        if (!mounted) return;

        setSession(newSession);
        setUser(newSession?.user ?? null);

        if (newSession?.user) {
          const patientProfile = await fetchPatient(newSession.user.id);
          if (mounted) {
            setPatient(patientProfile);
          }
        } else {
          setPatient(null);
        }

        if (event === 'SIGNED_OUT') {
          setPatient(null);
        }

        setIsLoading(false);
      }
    );

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [fetchPatient]);

  const signUp = async (
    email: string,
    password: string,
    patientData?: { name: string; dateOfBirth: string; sex: 'male' | 'female' | 'other' }
  ) => {
    setIsLoading(true);
    setError(null);

    try {
      const { data, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
      });

      if (signUpError) {
        setError(signUpError.message);
        return { error: new Error(signUpError.message) };
      }

      // If no session returned (email confirmation enabled), auto sign in
      if (!data.session && data.user) {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (signInError) {
          console.warn('Auto sign-in after signup failed:', signInError.message);
        }
      }

      const currentUser = data.user || (await supabase.auth.getUser()).data.user;

      // If patient data is provided and we have a user, create the patient profile
      if (currentUser && patientData) {
        try {
          const result = await createPatientWithSettings(currentUser.id, {
            name: patientData.name,
            dateOfBirth: patientData.dateOfBirth,
            sex: patientData.sex,
          });
          if (result) {
            setPatient(result.patient);
          }
        } catch (err) {
          console.error('Failed to create patient profile:', err);
        }
      }

      return { error: null };
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Sign up failed';
      setError(errorMessage);
      return { error: new Error(errorMessage) };
    } finally {
      setIsLoading(false);
    }
  };

  const signIn = async (email: string, password: string) => {
    setIsLoading(true);
    setError(null);

    try {
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (signInError) {
        setError(signInError.message);
        return { error: new Error(signInError.message) };
      }

      if (data.user) {
        const patientProfile = await fetchPatient(data.user.id);
        setPatient(patientProfile);
      }

      return { error: null };
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Sign in failed';
      setError(errorMessage);
      return { error: new Error(errorMessage) };
    } finally {
      setIsLoading(false);
    }
  };

  const signOut = async () => {
    setIsLoading(true);
    setError(null);

    try {
      await supabase.auth.signOut();
      setUser(null);
      setSession(null);
      setPatient(null);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Sign out failed';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const resetPassword = async (email: string) => {
    try {
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });

      if (resetError) {
        return { error: new Error(resetError.message) };
      }

      return { error: null };
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Password reset failed';
      return { error: new Error(errorMessage) };
    }
  };

  const refreshPatient = useCallback(async () => {
    if (!user) return;
    const patientProfile = await fetchPatient(user.id);
    setPatient(patientProfile);
  }, [user, fetchPatient]);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        patient,
        isLoading,
        isAuthenticated: !!user && !!session,
        error,
        signUp,
        signIn,
        signOut,
        resetPassword,
        refreshPatient,
        clearError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
