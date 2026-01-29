import { createContext, useContext, useState, useMemo, useEffect, useCallback, type ReactNode } from 'react';
import type { Patient, PatientSettings, Log, DashboardStats, IntakeLog, OutputLog, VitalsLog, SleepLog } from '../types';
import { mockPatient, mockSettings } from '../data/mockData';
import { useFilter } from './FilterContext';
import { getPatientWithSettings, updatePatient as updatePatientService, updatePatientSettings } from '../services/patientService';
import { fetchLogs, addLog as addLogService, deleteLog as deleteLogService, subscribeToLogs } from '../services/logsService';
import { supabase } from '../lib/supabase';

interface PatientContextType {
  patient: Patient;
  settings: PatientSettings;
  stats: DashboardStats;
  logs: Log[];
  isLoading: boolean;
  error: Error | null;
  isConnectedToDatabase: boolean;
  updatePatient: (patient: Partial<Patient>) => Promise<void>;
  updateSettings: (settings: Partial<PatientSettings>) => Promise<void>;
  addLog: (log: Omit<Log, 'id'>) => Promise<Log | null>;
  deleteLog: (logId: string, logType: Log['type']) => Promise<boolean>;
  refreshLogs: () => Promise<void>;
}

const PatientContext = createContext<PatientContextType | undefined>(undefined);

export function PatientProvider({ children }: { children: ReactNode }) {
  const [patient, setPatient] = useState<Patient>(mockPatient);
  const [settings, setSettings] = useState<PatientSettings>(mockSettings);
  const [logs, setLogs] = useState<Log[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [userId, setUserId] = useState<string | null>(null);

  // Get time range from filter context
  const { timeRange } = useFilter();

  // Get current user session
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUserId(session?.user?.id ?? null);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUserId(session?.user?.id ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Load patient profile when user ID changes
  useEffect(() => {
    async function loadPatientProfile() {
      if (!userId) {
        // No user logged in, use mock data
        setIsLoading(false);
        return;
      }

      const result = await getPatientWithSettings(userId);
      if (result) {
        setPatient(result.patient);
        setSettings(result.settings);
      }
      // If no result, keep using mock data
      setIsLoading(false);
    }
    loadPatientProfile();
  }, [userId]);

  // Load logs when time range or patient changes
  const loadLogs = useCallback(async () => {
    if (!patient.id || patient.id === mockPatient.id) {
      // Using mock patient, no logs to fetch
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    const result = await fetchLogs(patient.id, timeRange);

    if (result.error) {
      setError(result.error);
    } else {
      setLogs(result.logs);
    }

    setIsLoading(false);
  }, [patient.id, timeRange]);

  useEffect(() => {
    loadLogs();
  }, [loadLogs]);

  // Subscribe to real-time log updates
  useEffect(() => {
    if (!patient.id || patient.id === mockPatient.id) {
      return;
    }

    const handleInsert = (log: Log) => {
      // Check if the log is within the current time range before adding
      const logTime = new Date(log.loggedAt);
      if (logTime >= timeRange.startTime && logTime <= timeRange.endTime) {
        setLogs(prev => {
          // Avoid duplicates
          if (prev.some(l => l.id === log.id)) return prev;
          // Insert at the correct position (sorted by date desc)
          const newLogs = [...prev, log];
          newLogs.sort((a, b) => new Date(b.loggedAt).getTime() - new Date(a.loggedAt).getTime());
          return newLogs;
        });
      }
    };

    const handleDelete = (logId: string) => {
      setLogs(prev => prev.filter(l => l.id !== logId));
    };

    const unsubscribe = subscribeToLogs(patient.id, handleInsert, handleDelete);

    return () => {
      unsubscribe();
    };
  }, [patient.id, timeRange]);

  // Calculate stats dynamically from logs within the time range
  const stats = useMemo<DashboardStats>(() => {
    const filteredLogs = logs.filter(log => {
      const logTime = new Date(log.loggedAt);
      return logTime >= timeRange.startTime && logTime <= timeRange.endTime;
    });

    // Calculate intake totals
    const intakeLogs = filteredLogs.filter((log): log is IntakeLog => log.type === 'intake');
    const intakeMl = intakeLogs.reduce((sum, log) => sum + log.fluidMl, 0);
    const sodiumMg = intakeLogs.reduce((sum, log) => sum + log.sodiumMg, 0);
    const proteinG = intakeLogs.reduce((sum, log) => sum + log.proteinG, 0);
    const fatG = intakeLogs.reduce((sum, log) => sum + log.fatG, 0);
    const calories = intakeLogs.reduce((sum, log) => sum + log.calories, 0);

    // Calculate output total
    const outputLogs = filteredLogs.filter((log): log is OutputLog => log.type === 'output');
    const outputMl = outputLogs.reduce((sum, log) => sum + log.volumeMl, 0);

    // Get latest vitals
    const vitalsLogs = filteredLogs.filter((log): log is VitalsLog => log.type === 'vitals');
    const latestVitals = vitalsLogs.length > 0 ? vitalsLogs[0] : null;

    // Get latest sleep
    const sleepLogs = filteredLogs.filter((log): log is SleepLog => log.type === 'sleep');
    const latestSleep = sleepLogs.length > 0 ? sleepLogs[0] : null;

    return {
      netFluidMl: intakeMl - outputMl,
      intakeMl,
      outputMl,
      currentWeightKg: latestVitals?.weightKg ?? null,
      targetWeightKg: settings.targetDryWeightKg,
      sleepHours: latestSleep?.durationHours ?? 0,
      sleepQuality: latestSleep?.quality ?? null,
      edema: {
        leftCalf: latestVitals?.leftCalfCm ?? null,
        rightCalf: latestVitals?.rightCalfCm ?? null,
        leftThigh: latestVitals?.leftThighCm ?? null,
        rightThigh: latestVitals?.rightThighCm ?? null,
      },
      sodiumMg,
      sodiumMaxMg: settings.maxSodiumMg,
      proteinG,
      proteinMaxG: settings.maxProteinG,
      fatG,
      fatMaxG: settings.maxFatG,
      calories
    };
  }, [logs, timeRange, settings]);

  const updatePatientHandler = async (updates: Partial<Patient>) => {
    // Optimistically update local state
    setPatient(prev => ({ ...prev, ...updates }));

    // Persist to database if not using mock data
    if (patient.id !== mockPatient.id) {
      const result = await updatePatientService(patient.id, updates);
      if (!result) {
        console.error('Failed to update patient');
      }
    }
  };

  const updateSettingsHandler = async (updates: Partial<PatientSettings>) => {
    // Optimistically update local state
    setSettings(prev => ({ ...prev, ...updates }));

    // Persist to database if not using mock data
    if (patient.id !== mockPatient.id) {
      const result = await updatePatientSettings(patient.id, updates);
      if (!result) {
        console.error('Failed to update settings');
      }
    }
  };

  const addLogHandler = async (log: Omit<Log, 'id'>): Promise<Log | null> => {
    // If using mock data, generate local ID and add to state
    if (patient.id === mockPatient.id) {
      const newLog = { ...log, id: `local-${Date.now()}` } as Log;
      setLogs(prev => [newLog, ...prev]);
      return newLog;
    }

    const result = await addLogService(patient.id, log);

    if (result.error || !result.log) {
      console.error('Failed to add log:', result.error);
      return null;
    }

    // Add to local state (at the beginning since logs are sorted by date desc)
    setLogs(prev => [result.log!, ...prev]);
    return result.log;
  };

  const deleteLogHandler = async (logId: string, logType: Log['type']): Promise<boolean> => {
    // If using mock data, just remove from state
    if (patient.id === mockPatient.id || logId.startsWith('local-')) {
      setLogs(prev => prev.filter(log => log.id !== logId));
      return true;
    }

    const result = await deleteLogService(logId, logType);

    if (result.error) {
      console.error('Failed to delete log:', result.error);
      return false;
    }

    // Remove from local state
    setLogs(prev => prev.filter(log => log.id !== logId));
    return true;
  };

  const refreshLogs = async () => {
    await loadLogs();
  };

  // Check if connected to database (not using mock data)
  const isConnectedToDatabase = patient.id !== mockPatient.id;

  return (
    <PatientContext.Provider value={{
      patient,
      settings,
      stats,
      logs,
      isLoading,
      error,
      isConnectedToDatabase,
      updatePatient: updatePatientHandler,
      updateSettings: updateSettingsHandler,
      addLog: addLogHandler,
      deleteLog: deleteLogHandler,
      refreshLogs
    }}>
      {children}
    </PatientContext.Provider>
  );
}

export function usePatient() {
  const context = useContext(PatientContext);
  if (context === undefined) {
    throw new Error('usePatient must be used within a PatientProvider');
  }
  return context;
}
