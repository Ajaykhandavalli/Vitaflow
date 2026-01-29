// Patient Types
export interface Patient {
  id: string;
  name: string;
  dateOfBirth: string;
  sex: 'male' | 'female' | 'other';
}

export interface PatientSettings {
  maxFluidMl: number;
  maxSodiumMg: number;
  maxProteinG: number;
  maxFatG: number;
  targetDryWeightKg: number;
  dayStartHour: number;
}

// Log Entry Types
export type LogType = 'intake' | 'output' | 'vitals' | 'medication' | 'sleep';

export interface BaseLog {
  id: string;
  loggedAt: string;
  type: LogType;
}

export interface IntakeLog extends BaseLog {
  type: 'intake';
  itemName: string;
  fluidMl: number;
  sodiumMg: number;
  proteinG: number;
  fatG: number;
  calories: number;
  aiEstimated: boolean;
}

export type OutputType = 'urine' | 'bowel' | 'emesis' | 'sweat' | 'other';

export interface OutputLog extends BaseLog {
  type: 'output';
  outputType: OutputType;
  volumeMl: number;
  notes?: string;
}

export interface VitalsLog extends BaseLog {
  type: 'vitals';
  weightKg?: number;
  bloodPressureSystolic?: number;
  bloodPressureDiastolic?: number;
  heartRate?: number;
  o2Saturation?: number;
  leftCalfCm?: number;
  rightCalfCm?: number;
  leftThighCm?: number;
  rightThighCm?: number;
}

export interface MedicationLog extends BaseLog {
  type: 'medication';
  medicationName: string;
  dosage?: string;
  notes?: string;
}

export interface SleepLog extends BaseLog {
  type: 'sleep';
  durationHours: number;
  quality?: 'poor' | 'fair' | 'good' | 'excellent';
  notes?: string;
}

export type Log = IntakeLog | OutputLog | VitalsLog | MedicationLog | SleepLog;

// Dashboard Stats
export interface DashboardStats {
  netFluidMl: number;
  intakeMl: number;
  outputMl: number;
  currentWeightKg: number | null;
  targetWeightKg: number;
  sleepHours: number;
  sleepQuality: string | null;
  edema: {
    leftCalf: number | null;
    rightCalf: number | null;
    leftThigh: number | null;
    rightThigh: number | null;
  };
  sodiumMg: number;
  sodiumMaxMg: number;
  proteinG: number;
  proteinMaxG: number;
  fatG: number;
  fatMaxG: number;
  calories: number;
}

// Time Range
export interface TimeRange {
  startTime: Date;
  endTime: Date;
}

// Theme
export type Theme = 'light' | 'dark';

// Entry Tab Types
export type EntryTab = 'ai-voice' | 'intake' | 'output' | 'vitals' | 'meds' | 'sleep';

// Navigation
export type NavItem = 'dashboard' | 'buddy-ai' | 'trends' | 'logs';
