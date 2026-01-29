import { supabase } from '../lib/supabase';
import type { PatientUpdate, PatientSettingsUpdate } from '../lib/database.types';
import type { Patient, PatientSettings } from '../types';

// Types for API responses
export interface PatientWithSettings {
  patient: Patient;
  settings: PatientSettings;
}

export interface ServiceError {
  message: string;
  code?: string;
}

export interface ServiceResult<T> {
  data: T | null;
  error: ServiceError | null;
}

// Transform database row to frontend Patient type
function transformPatient(row: {
  id: string;
  name: string;
  date_of_birth: string;
  sex: 'male' | 'female' | 'other';
}): Patient {
  return {
    id: row.id,
    name: row.name,
    dateOfBirth: row.date_of_birth,
    sex: row.sex,
  };
}

// Transform database row to frontend PatientSettings type
function transformSettings(row: {
  max_fluid_ml: number;
  max_sodium_mg: number;
  max_protein_g: number;
  max_fat_g: number;
  target_dry_weight_kg: number;
  day_start_hour: number;
}): PatientSettings {
  return {
    maxFluidMl: row.max_fluid_ml,
    maxSodiumMg: row.max_sodium_mg,
    maxProteinG: row.max_protein_g,
    maxFatG: row.max_fat_g,
    targetDryWeightKg: row.target_dry_weight_kg,
    dayStartHour: row.day_start_hour,
  };
}

// Get current authenticated user
export async function getCurrentUser(): Promise<ServiceResult<{ id: string; email: string }>> {
  const { data: { user }, error } = await supabase.auth.getUser();

  if (error) {
    return { data: null, error: { message: error.message, code: error.name } };
  }

  if (!user) {
    return { data: null, error: { message: 'Not authenticated', code: 'NOT_AUTHENTICATED' } };
  }

  return { data: { id: user.id, email: user.email || '' }, error: null };
}

// Get patient profile with settings
export async function getPatientWithSettings(): Promise<ServiceResult<PatientWithSettings>> {
  const { data: { user }, error: authError } = await supabase.auth.getUser();

  if (authError || !user) {
    return {
      data: null,
      error: { message: authError?.message || 'Not authenticated', code: 'NOT_AUTHENTICATED' }
    };
  }

  const { data, error } = await supabase
    .from('patients')
    .select(`
      id,
      name,
      date_of_birth,
      sex,
      patient_settings (
        max_fluid_ml,
        max_sodium_mg,
        max_protein_g,
        max_fat_g,
        target_dry_weight_kg,
        day_start_hour
      )
    `)
    .eq('user_id', user.id)
    .single();

  if (error) {
    return { data: null, error: { message: error.message, code: error.code } };
  }

  if (!data) {
    return { data: null, error: { message: 'Patient not found', code: 'NOT_FOUND' } };
  }

  const settings = Array.isArray(data.patient_settings)
    ? data.patient_settings[0]
    : data.patient_settings;

  if (!settings) {
    return { data: null, error: { message: 'Settings not found', code: 'NOT_FOUND' } };
  }

  return {
    data: {
      patient: transformPatient(data),
      settings: transformSettings(settings),
    },
    error: null,
  };
}

// Update patient profile
export async function updatePatientProfile(
  patientId: string,
  updates: Partial<Patient>
): Promise<ServiceResult<Patient>> {
  const dbUpdates: PatientUpdate = {};

  if (updates.name !== undefined) dbUpdates.name = updates.name;
  if (updates.dateOfBirth !== undefined) dbUpdates.date_of_birth = updates.dateOfBirth;
  if (updates.sex !== undefined) dbUpdates.sex = updates.sex;
  dbUpdates.updated_at = new Date().toISOString();

  const { data, error } = await supabase
    .from('patients')
    .update(dbUpdates)
    .eq('id', patientId)
    .select('id, name, date_of_birth, sex')
    .single();

  if (error) {
    return { data: null, error: { message: error.message, code: error.code } };
  }

  return { data: transformPatient(data), error: null };
}

// Update patient settings
export async function updatePatientSettings(
  patientId: string,
  updates: Partial<PatientSettings>
): Promise<ServiceResult<PatientSettings>> {
  const dbUpdates: PatientSettingsUpdate = {};

  if (updates.maxFluidMl !== undefined) dbUpdates.max_fluid_ml = updates.maxFluidMl;
  if (updates.maxSodiumMg !== undefined) dbUpdates.max_sodium_mg = updates.maxSodiumMg;
  if (updates.maxProteinG !== undefined) dbUpdates.max_protein_g = updates.maxProteinG;
  if (updates.maxFatG !== undefined) dbUpdates.max_fat_g = updates.maxFatG;
  if (updates.targetDryWeightKg !== undefined) dbUpdates.target_dry_weight_kg = updates.targetDryWeightKg;
  if (updates.dayStartHour !== undefined) dbUpdates.day_start_hour = updates.dayStartHour;
  dbUpdates.updated_at = new Date().toISOString();

  const { data, error } = await supabase
    .from('patient_settings')
    .update(dbUpdates)
    .eq('patient_id', patientId)
    .select('max_fluid_ml, max_sodium_mg, max_protein_g, max_fat_g, target_dry_weight_kg, day_start_hour')
    .single();

  if (error) {
    return { data: null, error: { message: error.message, code: error.code } };
  }

  return { data: transformSettings(data), error: null };
}

// Create a new patient with default settings (for onboarding)
export async function createPatientWithSettings(
  name: string,
  dateOfBirth: string,
  sex: 'male' | 'female' | 'other'
): Promise<ServiceResult<PatientWithSettings>> {
  const { data: { user }, error: authError } = await supabase.auth.getUser();

  if (authError || !user) {
    return {
      data: null,
      error: { message: authError?.message || 'Not authenticated', code: 'NOT_AUTHENTICATED' }
    };
  }

  // Create patient
  const { data: patient, error: patientError } = await supabase
    .from('patients')
    .insert({
      user_id: user.id,
      name,
      date_of_birth: dateOfBirth,
      sex,
    })
    .select('id, name, date_of_birth, sex')
    .single();

  if (patientError) {
    return { data: null, error: { message: patientError.message, code: patientError.code } };
  }

  // Create default settings
  const { data: settings, error: settingsError } = await supabase
    .from('patient_settings')
    .insert({
      patient_id: patient.id,
      max_fluid_ml: 1500,
      max_sodium_mg: 2000,
      max_protein_g: 60,
      max_fat_g: 50,
      target_dry_weight_kg: 70,
      day_start_hour: 6,
    })
    .select('max_fluid_ml, max_sodium_mg, max_protein_g, max_fat_g, target_dry_weight_kg, day_start_hour')
    .single();

  if (settingsError) {
    return { data: null, error: { message: settingsError.message, code: settingsError.code } };
  }

  return {
    data: {
      patient: transformPatient(patient),
      settings: transformSettings(settings),
    },
    error: null,
  };
}

// Check if the database is accessible and tables exist
export async function checkDatabaseConnection(): Promise<ServiceResult<boolean>> {
  try {
    const { error } = await supabase
      .from('patients')
      .select('id')
      .limit(1);

    if (error) {
      return { data: false, error: { message: error.message, code: error.code } };
    }

    return { data: true, error: null };
  } catch (err) {
    return {
      data: false,
      error: { message: err instanceof Error ? err.message : 'Unknown error', code: 'CONNECTION_ERROR' }
    };
  }
}

// User preferences service (theme)
export async function getUserTheme(): Promise<ServiceResult<'light' | 'dark'>> {
  const { data: { user }, error: authError } = await supabase.auth.getUser();

  if (authError || !user) {
    // Return default theme for unauthenticated users
    return { data: 'light', error: null };
  }

  const { data, error } = await supabase
    .from('user_preferences')
    .select('theme')
    .eq('user_id', user.id)
    .single();

  if (error) {
    if (error.code === 'PGRST116') {
      // No preferences found, return default
      return { data: 'light', error: null };
    }
    return { data: null, error: { message: error.message, code: error.code } };
  }

  return { data: data.theme, error: null };
}

export async function updateUserTheme(theme: 'light' | 'dark'): Promise<ServiceResult<'light' | 'dark'>> {
  const { data: { user }, error: authError } = await supabase.auth.getUser();

  if (authError || !user) {
    return {
      data: null,
      error: { message: authError?.message || 'Not authenticated', code: 'NOT_AUTHENTICATED' }
    };
  }

  // Upsert user preferences
  const { data, error } = await supabase
    .from('user_preferences')
    .upsert({
      user_id: user.id,
      theme,
      updated_at: new Date().toISOString(),
    }, { onConflict: 'user_id' })
    .select('theme')
    .single();

  if (error) {
    return { data: null, error: { message: error.message, code: error.code } };
  }

  return { data: data.theme, error: null };
}
