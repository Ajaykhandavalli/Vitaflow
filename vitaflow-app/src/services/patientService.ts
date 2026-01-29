import { supabase } from '../lib/supabase';
import type { Database } from '../lib/database.types';
import type { Patient, PatientSettings } from '../types';

type PatientRow = Database['public']['Tables']['patients']['Row'];
type PatientSettingsRow = Database['public']['Tables']['patient_settings']['Row'];

// Convert database row to frontend Patient type
function mapPatientRow(row: PatientRow): Patient {
  return {
    id: row.id,
    name: row.name,
    dateOfBirth: row.date_of_birth,
    sex: row.sex,
  };
}

// Convert database row to frontend PatientSettings type
function mapSettingsRow(row: PatientSettingsRow): PatientSettings {
  return {
    maxFluidMl: row.max_fluid_ml,
    maxSodiumMg: row.max_sodium_mg,
    maxProteinG: row.max_protein_g,
    maxFatG: row.max_fat_g,
    targetDryWeightKg: row.target_dry_weight_kg,
    dayStartHour: row.day_start_hour,
  };
}

export interface PatientWithSettings {
  patient: Patient;
  settings: PatientSettings;
}

export async function getPatientWithSettings(userId: string): Promise<PatientWithSettings | null> {
  const { data: patientData, error: patientError } = await supabase
    .from('patients')
    .select('*, patient_settings(*)')
    .eq('user_id', userId)
    .single();

  if (patientError || !patientData) {
    console.error('Error fetching patient:', patientError);
    return null;
  }

  const settingsData = Array.isArray(patientData.patient_settings)
    ? patientData.patient_settings[0]
    : patientData.patient_settings;

  if (!settingsData) {
    console.error('Patient settings not found');
    return null;
  }

  return {
    patient: mapPatientRow(patientData),
    settings: mapSettingsRow(settingsData),
  };
}

export async function getPatientByUserId(userId: string): Promise<Patient | null> {
  const { data, error } = await supabase
    .from('patients')
    .select('*')
    .eq('user_id', userId)
    .single();

  if (error || !data) {
    console.error('Error fetching patient:', error);
    return null;
  }

  return mapPatientRow(data);
}

export async function getPatientSettings(patientId: string): Promise<PatientSettings | null> {
  const { data, error } = await supabase
    .from('patient_settings')
    .select('*')
    .eq('patient_id', patientId)
    .single();

  if (error || !data) {
    console.error('Error fetching settings:', error);
    return null;
  }

  return mapSettingsRow(data);
}

export async function updatePatient(
  patientId: string,
  updates: Partial<Patient>
): Promise<Patient | null> {
  const dbUpdates: Database['public']['Tables']['patients']['Update'] = {};

  if (updates.name !== undefined) dbUpdates.name = updates.name;
  if (updates.dateOfBirth !== undefined) dbUpdates.date_of_birth = updates.dateOfBirth;
  if (updates.sex !== undefined) dbUpdates.sex = updates.sex;

  const { data, error } = await supabase
    .from('patients')
    .update(dbUpdates)
    .eq('id', patientId)
    .select()
    .single();

  if (error || !data) {
    console.error('Error updating patient:', error);
    return null;
  }

  return mapPatientRow(data);
}

export async function updatePatientSettings(
  patientId: string,
  updates: Partial<PatientSettings>
): Promise<PatientSettings | null> {
  const dbUpdates: Database['public']['Tables']['patient_settings']['Update'] = {};

  if (updates.maxFluidMl !== undefined) dbUpdates.max_fluid_ml = updates.maxFluidMl;
  if (updates.maxSodiumMg !== undefined) dbUpdates.max_sodium_mg = updates.maxSodiumMg;
  if (updates.maxProteinG !== undefined) dbUpdates.max_protein_g = updates.maxProteinG;
  if (updates.maxFatG !== undefined) dbUpdates.max_fat_g = updates.maxFatG;
  if (updates.targetDryWeightKg !== undefined) dbUpdates.target_dry_weight_kg = updates.targetDryWeightKg;
  if (updates.dayStartHour !== undefined) dbUpdates.day_start_hour = updates.dayStartHour;

  const { data, error } = await supabase
    .from('patient_settings')
    .update(dbUpdates)
    .eq('patient_id', patientId)
    .select()
    .single();

  if (error || !data) {
    console.error('Error updating settings:', error);
    return null;
  }

  return mapSettingsRow(data);
}

export async function createPatientWithSettings(
  userId: string,
  patientData: Omit<Patient, 'id'>,
  settingsData?: Partial<PatientSettings>
): Promise<PatientWithSettings | null> {
  // Create patient first
  const { data: patient, error: patientError } = await supabase
    .from('patients')
    .insert({
      user_id: userId,
      name: patientData.name,
      date_of_birth: patientData.dateOfBirth,
      sex: patientData.sex,
    })
    .select()
    .single();

  if (patientError || !patient) {
    console.error('Error creating patient:', patientError);
    return null;
  }

  // Create settings with defaults
  const { data: settings, error: settingsError } = await supabase
    .from('patient_settings')
    .insert({
      patient_id: patient.id,
      max_fluid_ml: settingsData?.maxFluidMl ?? 1500,
      max_sodium_mg: settingsData?.maxSodiumMg ?? 2000,
      max_protein_g: settingsData?.maxProteinG ?? 60,
      max_fat_g: settingsData?.maxFatG ?? 50,
      target_dry_weight_kg: settingsData?.targetDryWeightKg ?? 70,
      day_start_hour: settingsData?.dayStartHour ?? 6,
    })
    .select()
    .single();

  if (settingsError || !settings) {
    console.error('Error creating settings:', settingsError);
    // Rollback patient creation
    await supabase.from('patients').delete().eq('id', patient.id);
    return null;
  }

  return {
    patient: mapPatientRow(patient),
    settings: mapSettingsRow(settings),
  };
}
