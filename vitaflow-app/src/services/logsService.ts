import { supabase } from '../lib/supabase';
import type {
  IntakeLog as DbIntakeLog,
  OutputLog as DbOutputLog,
  VitalsLog as DbVitalsLog,
  MedicationLog as DbMedicationLog,
  SleepLog as DbSleepLog,
} from '../lib/database.types';
import type {
  Log,
  IntakeLog,
  OutputLog,
  VitalsLog,
  MedicationLog,
  SleepLog,
} from '../types';

export interface ServiceResult<T> {
  data: T | null;
  error: { message: string; code?: string } | null;
}

function transformIntakeLog(row: DbIntakeLog): IntakeLog {
  return {
    id: row.id,
    type: 'intake',
    loggedAt: row.logged_at,
    itemName: row.item_name,
    fluidMl: row.fluid_ml,
    sodiumMg: row.sodium_mg,
    proteinG: row.protein_g,
    fatG: row.fat_g,
    calories: row.calories,
    aiEstimated: row.ai_estimated,
  };
}

function transformOutputLog(row: DbOutputLog): OutputLog {
  return {
    id: row.id,
    type: 'output',
    loggedAt: row.logged_at,
    outputType: row.output_type,
    volumeMl: row.volume_ml,
    notes: row.notes || undefined,
  };
}

function transformVitalsLog(row: DbVitalsLog): VitalsLog {
  return {
    id: row.id,
    type: 'vitals',
    loggedAt: row.logged_at,
    weightKg: row.weight_kg ?? undefined,
    bloodPressureSystolic: row.blood_pressure_systolic ?? undefined,
    bloodPressureDiastolic: row.blood_pressure_diastolic ?? undefined,
    heartRate: row.heart_rate ?? undefined,
    o2Saturation: row.o2_saturation ?? undefined,
    leftCalfCm: row.left_calf_cm ?? undefined,
    rightCalfCm: row.right_calf_cm ?? undefined,
    leftThighCm: row.left_thigh_cm ?? undefined,
    rightThighCm: row.right_thigh_cm ?? undefined,
  };
}

function transformMedicationLog(row: DbMedicationLog): MedicationLog {
  return {
    id: row.id,
    type: 'medication',
    loggedAt: row.logged_at,
    medicationName: row.medication_name,
    dosage: row.dosage || undefined,
    notes: row.notes || undefined,
  };
}

function transformSleepLog(row: DbSleepLog): SleepLog {
  return {
    id: row.id,
    type: 'sleep',
    loggedAt: row.logged_at,
    durationHours: row.duration_hours,
    quality: row.quality || undefined,
    notes: row.notes || undefined,
  };
}

// Wrapper for PatientContext compatibility
export interface FetchLogsResult {
  logs: Log[];
  error: Error | null;
}

export async function fetchLogs(
  patientId: string,
  timeRange: { startTime: Date; endTime: Date }
): Promise<FetchLogsResult> {
  const result = await fetchAllLogs(patientId, timeRange.startTime, timeRange.endTime);
  return {
    logs: result.data || [],
    error: result.error ? new Error(result.error.message) : null,
  };
}

export interface AddLogResult {
  log: Log | null;
  error: Error | null;
}

export async function addLog(
  patientId: string,
  log: Omit<Log, 'id'>
): Promise<AddLogResult> {
  let result: ServiceResult<Log>;

  switch (log.type) {
    case 'intake':
      result = await addIntakeLog(patientId, log as Omit<IntakeLog, 'id' | 'type'>);
      break;
    case 'output':
      result = await addOutputLog(patientId, log as Omit<OutputLog, 'id' | 'type'>);
      break;
    case 'vitals':
      result = await addVitalsLog(patientId, log as Omit<VitalsLog, 'id' | 'type'>);
      break;
    case 'medication':
      result = await addMedicationLog(patientId, log as Omit<MedicationLog, 'id' | 'type'>);
      break;
    case 'sleep':
      result = await addSleepLog(patientId, log as Omit<SleepLog, 'id' | 'type'>);
      break;
    default:
      return { log: null, error: new Error(`Unknown log type`) };
  }

  return {
    log: result.data,
    error: result.error ? new Error(result.error.message) : null,
  };
}

export async function fetchAllLogs(
  patientId: string,
  startTime: Date,
  endTime: Date
): Promise<ServiceResult<Log[]>> {
  try {
    const startISO = startTime.toISOString();
    const endISO = endTime.toISOString();

    const [intakeRes, outputRes, vitalsRes, medicationRes, sleepRes] = await Promise.all([
      supabase
        .from('intake_logs')
        .select('*')
        .eq('patient_id', patientId)
        .gte('logged_at', startISO)
        .lte('logged_at', endISO)
        .order('logged_at', { ascending: false }),
      supabase
        .from('output_logs')
        .select('*')
        .eq('patient_id', patientId)
        .gte('logged_at', startISO)
        .lte('logged_at', endISO)
        .order('logged_at', { ascending: false }),
      supabase
        .from('vitals_logs')
        .select('*')
        .eq('patient_id', patientId)
        .gte('logged_at', startISO)
        .lte('logged_at', endISO)
        .order('logged_at', { ascending: false }),
      supabase
        .from('medication_logs')
        .select('*')
        .eq('patient_id', patientId)
        .gte('logged_at', startISO)
        .lte('logged_at', endISO)
        .order('logged_at', { ascending: false }),
      supabase
        .from('sleep_logs')
        .select('*')
        .eq('patient_id', patientId)
        .gte('logged_at', startISO)
        .lte('logged_at', endISO)
        .order('logged_at', { ascending: false }),
    ]);

    if (intakeRes.error) throw intakeRes.error;
    if (outputRes.error) throw outputRes.error;
    if (vitalsRes.error) throw vitalsRes.error;
    if (medicationRes.error) throw medicationRes.error;
    if (sleepRes.error) throw sleepRes.error;

    const logs: Log[] = [
      ...(intakeRes.data || []).map(transformIntakeLog),
      ...(outputRes.data || []).map(transformOutputLog),
      ...(vitalsRes.data || []).map(transformVitalsLog),
      ...(medicationRes.data || []).map(transformMedicationLog),
      ...(sleepRes.data || []).map(transformSleepLog),
    ];

    logs.sort((a, b) => new Date(b.loggedAt).getTime() - new Date(a.loggedAt).getTime());

    return { data: logs, error: null };
  } catch (error) {
    return {
      data: null,
      error: { message: error instanceof Error ? error.message : 'Failed to fetch logs' },
    };
  }
}

export async function addIntakeLog(
  patientId: string,
  log: Omit<IntakeLog, 'id' | 'type'>
): Promise<ServiceResult<IntakeLog>> {
  const { data, error } = await supabase
    .from('intake_logs')
    .insert({
      patient_id: patientId,
      item_name: log.itemName,
      fluid_ml: log.fluidMl,
      sodium_mg: log.sodiumMg,
      protein_g: log.proteinG,
      fat_g: log.fatG,
      calories: log.calories,
      ai_estimated: log.aiEstimated,
      logged_at: log.loggedAt,
    })
    .select()
    .single();

  if (error) {
    return { data: null, error: { message: error.message, code: error.code } };
  }

  return { data: transformIntakeLog(data), error: null };
}

export async function addOutputLog(
  patientId: string,
  log: Omit<OutputLog, 'id' | 'type'>
): Promise<ServiceResult<OutputLog>> {
  const { data, error } = await supabase
    .from('output_logs')
    .insert({
      patient_id: patientId,
      output_type: log.outputType,
      volume_ml: log.volumeMl,
      notes: log.notes || null,
      logged_at: log.loggedAt,
    })
    .select()
    .single();

  if (error) {
    return { data: null, error: { message: error.message, code: error.code } };
  }

  return { data: transformOutputLog(data), error: null };
}

export async function addVitalsLog(
  patientId: string,
  log: Omit<VitalsLog, 'id' | 'type'>
): Promise<ServiceResult<VitalsLog>> {
  const { data, error } = await supabase
    .from('vitals_logs')
    .insert({
      patient_id: patientId,
      weight_kg: log.weightKg ?? null,
      blood_pressure_systolic: log.bloodPressureSystolic ?? null,
      blood_pressure_diastolic: log.bloodPressureDiastolic ?? null,
      heart_rate: log.heartRate ?? null,
      o2_saturation: log.o2Saturation ?? null,
      left_calf_cm: log.leftCalfCm ?? null,
      right_calf_cm: log.rightCalfCm ?? null,
      left_thigh_cm: log.leftThighCm ?? null,
      right_thigh_cm: log.rightThighCm ?? null,
      logged_at: log.loggedAt,
    })
    .select()
    .single();

  if (error) {
    return { data: null, error: { message: error.message, code: error.code } };
  }

  return { data: transformVitalsLog(data), error: null };
}

export async function addMedicationLog(
  patientId: string,
  log: Omit<MedicationLog, 'id' | 'type'>
): Promise<ServiceResult<MedicationLog>> {
  const { data, error } = await supabase
    .from('medication_logs')
    .insert({
      patient_id: patientId,
      medication_name: log.medicationName,
      dosage: log.dosage || null,
      notes: log.notes || null,
      logged_at: log.loggedAt,
    })
    .select()
    .single();

  if (error) {
    return { data: null, error: { message: error.message, code: error.code } };
  }

  return { data: transformMedicationLog(data), error: null };
}

export async function addSleepLog(
  patientId: string,
  log: Omit<SleepLog, 'id' | 'type'>
): Promise<ServiceResult<SleepLog>> {
  const { data, error } = await supabase
    .from('sleep_logs')
    .insert({
      patient_id: patientId,
      duration_hours: log.durationHours,
      quality: log.quality || null,
      notes: log.notes || null,
      logged_at: log.loggedAt,
    })
    .select()
    .single();

  if (error) {
    return { data: null, error: { message: error.message, code: error.code } };
  }

  return { data: transformSleepLog(data), error: null };
}

export async function deleteLog(logId: string, logType: Log['type']): Promise<ServiceResult<boolean>> {
  const tableMap = {
    intake: 'intake_logs',
    output: 'output_logs',
    vitals: 'vitals_logs',
    medication: 'medication_logs',
    sleep: 'sleep_logs',
  } as const;

  const table = tableMap[logType];

  const { error } = await supabase
    .from(table)
    .delete()
    .eq('id', logId);

  if (error) {
    return { data: null, error: { message: error.message, code: error.code } };
  }

  return { data: true, error: null };
}

export async function getDashboardSummary(
  patientId: string,
  startTime: Date,
  endTime: Date
): Promise<ServiceResult<{
  intakeMl: number;
  outputMl: number;
  netFluidMl: number;
  sodiumMg: number;
  proteinG: number;
  fatG: number;
  calories: number;
}>> {
  try {
    const { data, error } = await supabase.rpc('get_dashboard_summary', {
      p_patient_id: patientId,
      p_start_time: startTime.toISOString(),
      p_end_time: endTime.toISOString(),
    });

    if (error) throw error;

    const summary = data as {
      intake_ml: number;
      output_ml: number;
      net_fluid_ml: number;
      sodium_mg: number;
      protein_g: number;
      fat_g: number;
      calories: number;
    };

    return {
      data: {
        intakeMl: summary.intake_ml || 0,
        outputMl: summary.output_ml || 0,
        netFluidMl: summary.net_fluid_ml || 0,
        sodiumMg: summary.sodium_mg || 0,
        proteinG: summary.protein_g || 0,
        fatG: summary.fat_g || 0,
        calories: summary.calories || 0,
      },
      error: null,
    };
  } catch (error) {
    return {
      data: null,
      error: { message: error instanceof Error ? error.message : 'Failed to fetch summary' },
    };
  }
}

export function subscribeToLogs(
  patientId: string,
  onInsert: (log: Log) => void,
  onDelete: (logId: string, logType: Log['type']) => void
) {
  const channel = supabase
    .channel(`patient-logs-${patientId}`)
    .on(
      'postgres_changes',
      { event: 'INSERT', schema: 'public', table: 'intake_logs', filter: `patient_id=eq.${patientId}` },
      (payload) => onInsert(transformIntakeLog(payload.new as DbIntakeLog))
    )
    .on(
      'postgres_changes',
      { event: 'INSERT', schema: 'public', table: 'output_logs', filter: `patient_id=eq.${patientId}` },
      (payload) => onInsert(transformOutputLog(payload.new as DbOutputLog))
    )
    .on(
      'postgres_changes',
      { event: 'INSERT', schema: 'public', table: 'vitals_logs', filter: `patient_id=eq.${patientId}` },
      (payload) => onInsert(transformVitalsLog(payload.new as DbVitalsLog))
    )
    .on(
      'postgres_changes',
      { event: 'INSERT', schema: 'public', table: 'medication_logs', filter: `patient_id=eq.${patientId}` },
      (payload) => onInsert(transformMedicationLog(payload.new as DbMedicationLog))
    )
    .on(
      'postgres_changes',
      { event: 'INSERT', schema: 'public', table: 'sleep_logs', filter: `patient_id=eq.${patientId}` },
      (payload) => onInsert(transformSleepLog(payload.new as DbSleepLog))
    )
    .on(
      'postgres_changes',
      { event: 'DELETE', schema: 'public', table: 'intake_logs', filter: `patient_id=eq.${patientId}` },
      (payload) => onDelete((payload.old as { id: string }).id, 'intake')
    )
    .on(
      'postgres_changes',
      { event: 'DELETE', schema: 'public', table: 'output_logs', filter: `patient_id=eq.${patientId}` },
      (payload) => onDelete((payload.old as { id: string }).id, 'output')
    )
    .on(
      'postgres_changes',
      { event: 'DELETE', schema: 'public', table: 'vitals_logs', filter: `patient_id=eq.${patientId}` },
      (payload) => onDelete((payload.old as { id: string }).id, 'vitals')
    )
    .on(
      'postgres_changes',
      { event: 'DELETE', schema: 'public', table: 'medication_logs', filter: `patient_id=eq.${patientId}` },
      (payload) => onDelete((payload.old as { id: string }).id, 'medication')
    )
    .on(
      'postgres_changes',
      { event: 'DELETE', schema: 'public', table: 'sleep_logs', filter: `patient_id=eq.${patientId}` },
      (payload) => onDelete((payload.old as { id: string }).id, 'sleep')
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}
