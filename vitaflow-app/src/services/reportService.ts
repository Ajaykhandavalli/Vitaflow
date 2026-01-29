import { supabase } from '../lib/supabase';
import type {
  IntakeLog,
  OutputLog,
  VitalsLog,
  MedicationLog,
  SleepLog,
  Patient,
  PatientSettings
} from '../lib/database.types';
import type { Log, DashboardStats } from '../types';

export interface ReportData {
  patient: Patient;
  settings: PatientSettings;
  logs: Log[];
  stats: DashboardStats;
  startTime: Date;
  endTime: Date;
}

// Convert database intake log to frontend format
function mapIntakeLog(dbLog: IntakeLog): Log {
  return {
    id: dbLog.id,
    type: 'intake' as const,
    loggedAt: dbLog.logged_at,
    itemName: dbLog.item_name,
    fluidMl: dbLog.fluid_ml,
    sodiumMg: dbLog.sodium_mg,
    proteinG: Number(dbLog.protein_g),
    fatG: Number(dbLog.fat_g),
    calories: dbLog.calories,
    aiEstimated: dbLog.ai_estimated
  };
}

// Convert database output log to frontend format
function mapOutputLog(dbLog: OutputLog): Log {
  return {
    id: dbLog.id,
    type: 'output' as const,
    loggedAt: dbLog.logged_at,
    outputType: dbLog.output_type,
    volumeMl: dbLog.volume_ml,
    notes: dbLog.notes || undefined
  };
}

// Convert database vitals log to frontend format
function mapVitalsLog(dbLog: VitalsLog): Log {
  return {
    id: dbLog.id,
    type: 'vitals' as const,
    loggedAt: dbLog.logged_at,
    weightKg: dbLog.weight_kg ? Number(dbLog.weight_kg) : undefined,
    bloodPressureSystolic: dbLog.blood_pressure_systolic || undefined,
    bloodPressureDiastolic: dbLog.blood_pressure_diastolic || undefined,
    heartRate: dbLog.heart_rate || undefined,
    o2Saturation: dbLog.o2_saturation ? Number(dbLog.o2_saturation) : undefined,
    leftCalfCm: dbLog.left_calf_cm ? Number(dbLog.left_calf_cm) : undefined,
    rightCalfCm: dbLog.right_calf_cm ? Number(dbLog.right_calf_cm) : undefined,
    leftThighCm: dbLog.left_thigh_cm ? Number(dbLog.left_thigh_cm) : undefined,
    rightThighCm: dbLog.right_thigh_cm ? Number(dbLog.right_thigh_cm) : undefined
  };
}

// Convert database medication log to frontend format
function mapMedicationLog(dbLog: MedicationLog): Log {
  return {
    id: dbLog.id,
    type: 'medication' as const,
    loggedAt: dbLog.logged_at,
    medicationName: dbLog.medication_name,
    dosage: dbLog.dosage || undefined,
    notes: dbLog.notes || undefined
  };
}

// Convert database sleep log to frontend format
function mapSleepLog(dbLog: SleepLog): Log {
  return {
    id: dbLog.id,
    type: 'sleep' as const,
    loggedAt: dbLog.logged_at,
    durationHours: Number(dbLog.duration_hours),
    quality: dbLog.quality || undefined,
    notes: dbLog.notes || undefined
  };
}

/**
 * Fetches all logs for a patient within a time range
 */
export async function getLogsInTimeRange(
  patientId: string,
  startTime: Date,
  endTime: Date
): Promise<Log[]> {
  const startIso = startTime.toISOString();
  const endIso = endTime.toISOString();

  // Fetch all log types in parallel
  const [intakeResult, outputResult, vitalsResult, medicationResult, sleepResult] = await Promise.all([
    supabase
      .from('intake_logs')
      .select('*')
      .eq('patient_id', patientId)
      .gte('logged_at', startIso)
      .lte('logged_at', endIso)
      .order('logged_at', { ascending: false }),
    supabase
      .from('output_logs')
      .select('*')
      .eq('patient_id', patientId)
      .gte('logged_at', startIso)
      .lte('logged_at', endIso)
      .order('logged_at', { ascending: false }),
    supabase
      .from('vitals_logs')
      .select('*')
      .eq('patient_id', patientId)
      .gte('logged_at', startIso)
      .lte('logged_at', endIso)
      .order('logged_at', { ascending: false }),
    supabase
      .from('medication_logs')
      .select('*')
      .eq('patient_id', patientId)
      .gte('logged_at', startIso)
      .lte('logged_at', endIso)
      .order('logged_at', { ascending: false }),
    supabase
      .from('sleep_logs')
      .select('*')
      .eq('patient_id', patientId)
      .gte('logged_at', startIso)
      .lte('logged_at', endIso)
      .order('logged_at', { ascending: false })
  ]);

  // Map and combine all logs
  const logs: Log[] = [];

  if (intakeResult.data) {
    logs.push(...intakeResult.data.map(mapIntakeLog));
  }
  if (outputResult.data) {
    logs.push(...outputResult.data.map(mapOutputLog));
  }
  if (vitalsResult.data) {
    logs.push(...vitalsResult.data.map(mapVitalsLog));
  }
  if (medicationResult.data) {
    logs.push(...medicationResult.data.map(mapMedicationLog));
  }
  if (sleepResult.data) {
    logs.push(...sleepResult.data.map(mapSleepLog));
  }

  // Sort all logs by logged_at descending
  logs.sort((a, b) => new Date(b.loggedAt).getTime() - new Date(a.loggedAt).getTime());

  return logs;
}

/**
 * Calculates dashboard stats from logs
 */
export function calculateStats(
  logs: Log[],
  settings: PatientSettings
): DashboardStats {
  const intakeLogs = logs.filter((log): log is Log & { type: 'intake' } => log.type === 'intake');
  const outputLogs = logs.filter((log): log is Log & { type: 'output' } => log.type === 'output');
  const vitalsLogs = logs.filter((log): log is Log & { type: 'vitals' } => log.type === 'vitals');
  const sleepLogs = logs.filter((log): log is Log & { type: 'sleep' } => log.type === 'sleep');

  // Calculate intake totals
  const intakeMl = intakeLogs.reduce((sum, log) => sum + (log.fluidMl || 0), 0);
  const sodiumMg = intakeLogs.reduce((sum, log) => sum + (log.sodiumMg || 0), 0);
  const proteinG = intakeLogs.reduce((sum, log) => sum + (log.proteinG || 0), 0);
  const fatG = intakeLogs.reduce((sum, log) => sum + (log.fatG || 0), 0);
  const calories = intakeLogs.reduce((sum, log) => sum + (log.calories || 0), 0);

  // Calculate output total
  const outputMl = outputLogs.reduce((sum, log) => sum + (log.volumeMl || 0), 0);

  // Get latest vitals (logs are already sorted by time desc)
  const latestVitals = vitalsLogs.length > 0 ? vitalsLogs[0] : null;

  // Get latest sleep
  const latestSleep = sleepLogs.length > 0 ? sleepLogs[0] : null;

  return {
    netFluidMl: intakeMl - outputMl,
    intakeMl,
    outputMl,
    currentWeightKg: latestVitals?.weightKg ?? null,
    targetWeightKg: Number(settings.target_dry_weight_kg),
    sleepHours: latestSleep?.durationHours ?? 0,
    sleepQuality: latestSleep?.quality ?? null,
    edema: {
      leftCalf: latestVitals?.leftCalfCm ?? null,
      rightCalf: latestVitals?.rightCalfCm ?? null,
      leftThigh: latestVitals?.leftThighCm ?? null,
      rightThigh: latestVitals?.rightThighCm ?? null
    },
    sodiumMg,
    sodiumMaxMg: settings.max_sodium_mg,
    proteinG,
    proteinMaxG: settings.max_protein_g,
    fatG,
    fatMaxG: settings.max_fat_g,
    calories
  };
}

/**
 * Fetches patient data with settings
 */
export async function getPatientWithSettings(patientId: string): Promise<{
  patient: Patient | null;
  settings: PatientSettings | null;
}> {
  const [patientResult, settingsResult] = await Promise.all([
    supabase
      .from('patients')
      .select('*')
      .eq('id', patientId)
      .single(),
    supabase
      .from('patient_settings')
      .select('*')
      .eq('patient_id', patientId)
      .single()
  ]);

  return {
    patient: patientResult.data,
    settings: settingsResult.data
  };
}

/**
 * Fetches complete report data for a patient within a time range
 */
export async function getReportData(
  patientId: string,
  startTime: Date,
  endTime: Date
): Promise<ReportData | null> {
  try {
    // Fetch patient and settings
    const { patient, settings } = await getPatientWithSettings(patientId);

    if (!patient || !settings) {
      console.error('Patient or settings not found');
      return null;
    }

    // Fetch logs
    const logs = await getLogsInTimeRange(patientId, startTime, endTime);

    // Calculate stats
    const stats = calculateStats(logs, settings);

    return {
      patient,
      settings,
      logs,
      stats,
      startTime,
      endTime
    };
  } catch (err) {
    console.error('Error fetching report data:', err);
    return null;
  }
}

/**
 * Uses the dashboard summary RPC for efficient stats calculation
 */
export async function getDashboardSummary(
  patientId: string,
  startTime: Date,
  endTime: Date
): Promise<DashboardStats | null> {
  try {
    const { data, error } = await supabase.rpc('get_dashboard_summary', {
      p_patient_id: patientId,
      p_start_time: startTime.toISOString(),
      p_end_time: endTime.toISOString()
    });

    if (error) {
      console.error('Error fetching dashboard summary:', error);
      return null;
    }

    // The RPC returns a JSON object with the summary stats
    // Map it to DashboardStats format
    const summary = data as Record<string, number>;

    // We need patient settings for max values
    const { settings } = await getPatientWithSettings(patientId);

    if (!settings) {
      return null;
    }

    return {
      netFluidMl: summary.net_fluid_ml || 0,
      intakeMl: summary.intake_ml || 0,
      outputMl: summary.output_ml || 0,
      currentWeightKg: null, // Need to fetch separately
      targetWeightKg: Number(settings.target_dry_weight_kg),
      sleepHours: 0, // Need to fetch separately
      sleepQuality: null,
      edema: {
        leftCalf: null,
        rightCalf: null,
        leftThigh: null,
        rightThigh: null
      },
      sodiumMg: summary.sodium_mg || 0,
      sodiumMaxMg: settings.max_sodium_mg,
      proteinG: summary.protein_g || 0,
      proteinMaxG: settings.max_protein_g,
      fatG: summary.fat_g || 0,
      fatMaxG: settings.max_fat_g,
      calories: summary.calories || 0
    };
  } catch (err) {
    console.error('Error fetching dashboard summary:', err);
    return null;
  }
}

// Export log mappers for use in other services
export const logMappers = {
  mapIntakeLog,
  mapOutputLog,
  mapVitalsLog,
  mapMedicationLog,
  mapSleepLog
};
