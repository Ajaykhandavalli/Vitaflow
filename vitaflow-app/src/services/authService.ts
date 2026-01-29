import { supabase } from '../lib/supabase';
import type { Session } from '@supabase/supabase-js';

export interface AuthResult<T> {
  data: T | null;
  error: { message: string; code?: string } | null;
}

export interface AuthUser {
  id: string;
  email: string;
}

export interface AuthState {
  user: AuthUser | null;
  session: Session | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

export interface SignUpData {
  email: string;
  password: string;
  name?: string;
}

export interface SignInData {
  email: string;
  password: string;
}

export async function signUp(
  email: string,
  password: string
): Promise<AuthResult<{ user: AuthUser; session: Session | null }>> {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
  });

  if (error) {
    return { data: null, error: { message: error.message, code: error.name } };
  }

  if (!data.user) {
    return { data: null, error: { message: 'User creation failed', code: 'USER_CREATION_FAILED' } };
  }

  return {
    data: {
      user: { id: data.user.id, email: data.user.email || '' },
      session: data.session,
    },
    error: null,
  };
}

export async function signIn(
  email: string,
  password: string
): Promise<AuthResult<{ user: AuthUser; session: Session }>> {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    return { data: null, error: { message: error.message, code: error.name } };
  }

  if (!data.user || !data.session) {
    return { data: null, error: { message: 'Sign in failed', code: 'SIGN_IN_FAILED' } };
  }

  return {
    data: {
      user: { id: data.user.id, email: data.user.email || '' },
      session: data.session,
    },
    error: null,
  };
}

export async function signOut(): Promise<AuthResult<boolean>> {
  const { error } = await supabase.auth.signOut();

  if (error) {
    return { data: null, error: { message: error.message, code: error.name } };
  }

  return { data: true, error: null };
}

export async function getCurrentUser(): Promise<AuthResult<AuthUser>> {
  const { data: { user }, error } = await supabase.auth.getUser();

  if (error) {
    return { data: null, error: { message: error.message, code: error.name } };
  }

  if (!user) {
    return { data: null, error: { message: 'Not authenticated', code: 'NOT_AUTHENTICATED' } };
  }

  return {
    data: { id: user.id, email: user.email || '' },
    error: null,
  };
}

export async function getCurrentSession(): Promise<AuthResult<Session>> {
  const { data: { session }, error } = await supabase.auth.getSession();

  if (error) {
    return { data: null, error: { message: error.message, code: error.name } };
  }

  if (!session) {
    return { data: null, error: { message: 'No active session', code: 'NO_SESSION' } };
  }

  return { data: session, error: null };
}

export async function resetPassword(email: string): Promise<AuthResult<boolean>> {
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/reset-password`,
  });

  if (error) {
    return { data: null, error: { message: error.message, code: error.name } };
  }

  return { data: true, error: null };
}

export async function updatePassword(newPassword: string): Promise<AuthResult<boolean>> {
  const { error } = await supabase.auth.updateUser({
    password: newPassword,
  });

  if (error) {
    return { data: null, error: { message: error.message, code: error.name } };
  }

  return { data: true, error: null };
}

export function onAuthStateChange(
  callback: (user: AuthUser | null) => void
): () => void {
  const { data: { subscription } } = supabase.auth.onAuthStateChange(
    (_event, session) => {
      if (session?.user) {
        callback({ id: session.user.id, email: session.user.email || '' });
      } else {
        callback(null);
      }
    }
  );

  return () => {
    subscription.unsubscribe();
  };
}

export async function refreshSession(): Promise<AuthResult<Session>> {
  const { data: { session }, error } = await supabase.auth.refreshSession();

  if (error) {
    return { data: null, error: { message: error.message, code: error.name } };
  }

  if (!session) {
    return { data: null, error: { message: 'Failed to refresh session', code: 'REFRESH_FAILED' } };
  }

  return { data: session, error: null };
}
