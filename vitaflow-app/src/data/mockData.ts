import type { Patient, PatientSettings, DashboardStats, Log } from '../types';

export const mockPatient: Patient = {
  id: '1',
  name: 'Justin',
  dateOfBirth: '1994-01-01',
  sex: 'male'
};

export const mockSettings: PatientSettings = {
  maxFluidMl: 1500,
  maxSodiumMg: 2000,
  maxProteinG: 60,
  maxFatG: 50,
  targetDryWeightKg: 70,
  dayStartHour: 6
};

export const mockStats: DashboardStats = {
  netFluidMl: 0,
  intakeMl: 0,
  outputMl: 0,
  currentWeightKg: null,
  targetWeightKg: 70,
  sleepHours: 0,
  sleepQuality: null,
  edema: {
    leftCalf: null,
    rightCalf: null,
    leftThigh: null,
    rightThigh: null
  },
  sodiumMg: 0,
  sodiumMaxMg: 2000,
  proteinG: 0,
  proteinMaxG: 60,
  fatG: 0,
  fatMaxG: 50,
  calories: 0
};

// Sample logs for demonstration
export const mockLogs: Log[] = [
  // You can add sample logs here when needed
  // Example intake log:
  // {
  //   id: '1',
  //   type: 'intake',
  //   loggedAt: formatTime(new Date(now.getTime() - 30 * 60000)),
  //   itemName: 'snadwhich',
  //   fluidMl: 90111,
  //   sodiumMg: 380,
  //   proteinG: 24,
  //   fatG: 10,
  //   calories: 350,
  //   aiEstimated: true
  // } as IntakeLog,
  // Example output log:
  // {
  //   id: '2',
  //   type: 'output',
  //   loggedAt: formatTime(new Date(now.getTime() - 60 * 60000)),
  //   outputType: 'urine',
  //   volumeMl: 111,
  //   notes: ''
  // } as OutputLog,
];

// Helper function to generate a unique ID
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

// Helper to format date for display
export function formatLogTime(isoString: string): string {
  const date = new Date(isoString);
  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  });
}

// Helper to format date for datetime-local input
export function formatDateTimeLocal(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

// Helper to parse datetime-local value
export function parseDateTimeLocal(value: string): Date {
  return new Date(value);
}
