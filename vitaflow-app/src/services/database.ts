import { supabase } from '../lib/supabase';
import { createPatientWithSettings, getPatientWithSettings } from './patientService';

export class DatabaseError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'DatabaseError';
  }
}

export const authService = {
  async signUp(
    email: string,
    password: string,
    name: string,
    dateOfBirth: string,
    sex: 'male' | 'female' | 'other'
  ) {
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
    });

    if (authError) {
      throw new DatabaseError(authError.message);
    }

    if (!authData.user) {
      throw new DatabaseError('Failed to create user account');
    }

    // Create patient profile
    const patientData = await createPatientWithSettings(authData.user.id, {
      name,
      dateOfBirth,
      sex,
    });

    if (!patientData) {
      throw new DatabaseError('Failed to create patient profile');
    }

    return { user: authData.user, session: authData.session };
  },

  async signIn(email: string, password: string) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      throw new DatabaseError(error.message);
    }

    return { user: data.user, session: data.session };
  },

  async signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) {
      throw new DatabaseError(error.message);
    }
  },

  async getSession() {
    const { data: { session }, error } = await supabase.auth.getSession();
    if (error) {
      throw new DatabaseError(error.message);
    }
    return session;
  },

  async getUser() {
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error) {
      throw new DatabaseError(error.message);
    }
    return user;
  },
};

export const patientService = {
  async getPatientWithSettings(userId: string) {
    const result = await getPatientWithSettings(userId);
    if (!result) {
      throw new DatabaseError('Failed to fetch patient data');
    }
    return result;
  },
};
