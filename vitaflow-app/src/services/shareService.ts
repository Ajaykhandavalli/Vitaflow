import { supabase, generateShareToken } from '../lib/supabase';
import type { ShareToken } from '../lib/database.types';

export interface CreateShareTokenParams {
  patientId: string;
  startTime: Date;
  endTime: Date;
  expiresHours?: number;
}

export interface CreateShareTokenResult {
  success: boolean;
  token?: string;
  tokenId?: string;
  expiresAt?: string;
  shareUrl?: string;
  error?: string;
}

export interface ValidateTokenResult {
  valid: boolean;
  patientId?: string;
  startTime?: string;
  endTime?: string;
  expiresAt?: string;
  viewCount?: number;
  error?: string;
}

// Log types for shared report data
export interface SharedIntakeLog {
  id: string;
  item_name: string;
  fluid_ml: number;
  sodium_mg: number;
  protein_g: number;
  fat_g: number;
  calories: number;
  ai_estimated: boolean;
  logged_at: string;
}

export interface SharedOutputLog {
  id: string;
  output_type: string;
  volume_ml: number;
  notes: string | null;
  logged_at: string;
}

export interface SharedVitalsLog {
  id: string;
  weight_kg: number | null;
  blood_pressure_systolic: number | null;
  blood_pressure_diastolic: number | null;
  heart_rate: number | null;
  o2_saturation: number | null;
  left_calf_cm: number | null;
  right_calf_cm: number | null;
  left_thigh_cm: number | null;
  right_thigh_cm: number | null;
  logged_at: string;
}

export interface SharedMedicationLog {
  id: string;
  medication_name: string;
  dosage: string | null;
  notes: string | null;
  logged_at: string;
}

export interface SharedSleepLog {
  id: string;
  duration_hours: number;
  quality: string | null;
  notes: string | null;
  logged_at: string;
}

export interface SharedReportData {
  success: boolean;
  patient?: {
    id: string;
    name: string;
  };
  settings?: {
    max_fluid_ml: number;
    max_sodium_mg: number;
    max_protein_g: number;
    max_fat_g: number;
    target_dry_weight_kg: number;
    day_start_hour: number;
  };
  timeRange?: {
    start_time: string;
    end_time: string;
  };
  summary?: {
    intake_ml: number;
    output_ml: number;
    net_fluid_ml: number;
    sodium_mg: number;
    protein_g: number;
    fat_g: number;
    calories: number;
  };
  logs?: {
    intake: SharedIntakeLog[];
    output: SharedOutputLog[];
    vitals: SharedVitalsLog[];
    medication: SharedMedicationLog[];
    sleep: SharedSleepLog[];
  };
  error?: string;
}

// Generate the share URL base path
function getShareUrlBase(): string {
  // Use the current origin, or fallback to a default
  if (typeof window !== 'undefined') {
    return `${window.location.origin}/share`;
  }
  return 'https://vitaflow.app/share';
}

/**
 * Creates a new share token for a patient's data within a specified time range
 */
export async function createShareToken(params: CreateShareTokenParams): Promise<CreateShareTokenResult> {
  const { patientId, startTime, endTime, expiresHours = 168 } = params;

  try {
    // Generate a secure token
    const token = generateShareToken();

    // Call the database function to create the token
    const { data, error } = await supabase.rpc('create_share_token', {
      p_patient_id: patientId,
      p_token: token,
      p_start_time: startTime.toISOString(),
      p_end_time: endTime.toISOString(),
      p_expires_hours: expiresHours
    });

    if (error) {
      console.error('Error creating share token:', error);
      return {
        success: false,
        error: error.message
      };
    }

    const result = data as { success: boolean; token_id?: string; token?: string; expires_at?: string; error?: string };

    if (!result.success) {
      return {
        success: false,
        error: result.error || 'Failed to create share token'
      };
    }

    const shareUrl = `${getShareUrlBase()}/${token}`;

    return {
      success: true,
      token: result.token,
      tokenId: result.token_id,
      expiresAt: result.expires_at,
      shareUrl
    };
  } catch (err) {
    console.error('Error creating share token:', err);
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Unknown error occurred'
    };
  }
}

/**
 * Creates a share token directly via table insert (fallback if RPC isn't available)
 */
export async function createShareTokenDirect(params: CreateShareTokenParams): Promise<CreateShareTokenResult> {
  const { patientId, startTime, endTime, expiresHours = 168 } = params;

  try {
    const token = generateShareToken();
    const expiresAt = new Date(Date.now() + expiresHours * 60 * 60 * 1000);

    const { data, error } = await supabase
      .from('share_tokens')
      .insert({
        patient_id: patientId,
        token,
        start_time: startTime.toISOString(),
        end_time: endTime.toISOString(),
        expires_at: expiresAt.toISOString()
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating share token:', error);
      return {
        success: false,
        error: error.message
      };
    }

    const shareUrl = `${getShareUrlBase()}/${token}`;

    return {
      success: true,
      token: data.token,
      tokenId: data.id,
      expiresAt: data.expires_at,
      shareUrl
    };
  } catch (err) {
    console.error('Error creating share token:', err);
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Unknown error occurred'
    };
  }
}

/**
 * Validates a share token and returns its details
 */
export async function validateShareToken(token: string): Promise<ValidateTokenResult> {
  try {
    const { data, error } = await supabase.rpc('validate_share_token', {
      p_token: token
    });

    if (error) {
      console.error('Error validating share token:', error);
      return {
        valid: false,
        error: error.message
      };
    }

    // Map snake_case response from database to camelCase interface
    const dbResult = data as {
      valid: boolean;
      patient_id?: string;
      start_time?: string;
      end_time?: string;
      expires_at?: string;
      view_count?: number;
      error?: string;
    };

    return {
      valid: dbResult.valid,
      patientId: dbResult.patient_id,
      startTime: dbResult.start_time,
      endTime: dbResult.end_time,
      expiresAt: dbResult.expires_at,
      viewCount: dbResult.view_count,
      error: dbResult.error,
    };
  } catch (err) {
    console.error('Error validating share token:', err);
    return {
      valid: false,
      error: err instanceof Error ? err.message : 'Unknown error occurred'
    };
  }
}

/**
 * Gets the full shared report data for a valid token
 */
export async function getSharedReportData(token: string): Promise<SharedReportData> {
  try {
    const { data, error } = await supabase.rpc('get_shared_report_data', {
      p_token: token
    });

    if (error) {
      console.error('Error getting shared report data:', error);
      return {
        success: false,
        error: error.message
      };
    }

    return data as unknown as SharedReportData;
  } catch (err) {
    console.error('Error getting shared report data:', err);
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Unknown error occurred'
    };
  }
}

/**
 * Gets all share tokens for a patient
 */
export async function getShareTokensForPatient(patientId: string): Promise<ShareToken[]> {
  try {
    const { data, error } = await supabase
      .from('share_tokens')
      .select('*')
      .eq('patient_id', patientId)
      .eq('is_active', true)
      .gt('expires_at', new Date().toISOString())
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error getting share tokens:', error);
      return [];
    }

    return data || [];
  } catch (err) {
    console.error('Error getting share tokens:', err);
    return [];
  }
}

/**
 * Deactivates a share token
 */
export async function deactivateShareToken(tokenId: string): Promise<boolean> {
  try {
    const { data, error } = await supabase.rpc('deactivate_share_token', {
      p_token_id: tokenId
    });

    if (error) {
      console.error('Error deactivating share token:', error);
      return false;
    }

    const result = data as unknown as { success: boolean };
    return result?.success ?? true;
  } catch (err) {
    console.error('Error deactivating share token:', err);
    return false;
  }
}

/**
 * Generates the share URL for a token
 */
export function getShareUrl(token: string): string {
  return `${getShareUrlBase()}/${token}`;
}

/**
 * Copies the share URL to clipboard
 */
export async function copyShareUrlToClipboard(token: string): Promise<boolean> {
  try {
    const url = getShareUrl(token);
    await navigator.clipboard.writeText(url);
    return true;
  } catch (err) {
    console.error('Failed to copy share URL:', err);
    return false;
  }
}
