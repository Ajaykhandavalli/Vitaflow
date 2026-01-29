import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  getLogsInTimeRange,
  calculateStats,
  getPatientWithSettings,
  getReportData,
  logMappers,
} from '../reportService';
import type { PatientSettings } from '../../lib/database.types';
import type { Log } from '../../types';

// Mock the supabase module
vi.mock('../../lib/supabase', () => ({
  supabase: {
    from: vi.fn(() => ({
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      gte: vi.fn().mockReturnThis(),
      lte: vi.fn().mockReturnThis(),
      order: vi.fn().mockReturnThis(),
      single: vi.fn(),
    })),
    rpc: vi.fn(),
  },
}));

describe('reportService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('logMappers', () => {
    describe('mapIntakeLog', () => {
      it('should correctly map an intake log from database format', () => {
        const dbLog = {
          id: 'log-1',
          patient_id: 'patient-1',
          item_name: 'Water',
          fluid_ml: 200,
          sodium_mg: 0,
          protein_g: 0,
          fat_g: 0,
          calories: 0,
          ai_estimated: false,
          logged_at: '2025-01-01T10:00:00Z',
          created_at: '2025-01-01T10:00:00Z',
        };

        const result = logMappers.mapIntakeLog(dbLog);

        expect(result.id).toBe('log-1');
        expect(result.type).toBe('intake');
        expect(result.itemName).toBe('Water');
        expect(result.fluidMl).toBe(200);
        expect(result.loggedAt).toBe('2025-01-01T10:00:00Z');
      });
    });

    describe('mapOutputLog', () => {
      it('should correctly map an output log from database format', () => {
        const dbLog = {
          id: 'log-2',
          patient_id: 'patient-1',
          output_type: 'urine' as const,
          volume_ml: 350,
          notes: 'Morning',
          logged_at: '2025-01-01T08:00:00Z',
          created_at: '2025-01-01T08:00:00Z',
        };

        const result = logMappers.mapOutputLog(dbLog);

        expect(result.id).toBe('log-2');
        expect(result.type).toBe('output');
        expect(result.outputType).toBe('urine');
        expect(result.volumeMl).toBe(350);
        expect(result.notes).toBe('Morning');
      });
    });

    describe('mapVitalsLog', () => {
      it('should correctly map a vitals log from database format', () => {
        const dbLog = {
          id: 'log-3',
          patient_id: 'patient-1',
          weight_kg: 71.5,
          blood_pressure_systolic: 120,
          blood_pressure_diastolic: 80,
          heart_rate: 72,
          o2_saturation: 98,
          left_calf_cm: null,
          right_calf_cm: null,
          left_thigh_cm: null,
          right_thigh_cm: null,
          logged_at: '2025-01-01T07:00:00Z',
          created_at: '2025-01-01T07:00:00Z',
        };

        const result = logMappers.mapVitalsLog(dbLog);

        expect(result.id).toBe('log-3');
        expect(result.type).toBe('vitals');
        expect(result.weightKg).toBe(71.5);
        expect(result.bloodPressureSystolic).toBe(120);
        expect(result.bloodPressureDiastolic).toBe(80);
        expect(result.heartRate).toBe(72);
        expect(result.o2Saturation).toBe(98);
      });

      it('should handle null values correctly', () => {
        const dbLog = {
          id: 'log-4',
          patient_id: 'patient-1',
          weight_kg: null,
          blood_pressure_systolic: null,
          blood_pressure_diastolic: null,
          heart_rate: null,
          o2_saturation: null,
          left_calf_cm: null,
          right_calf_cm: null,
          left_thigh_cm: null,
          right_thigh_cm: null,
          logged_at: '2025-01-01T07:00:00Z',
          created_at: '2025-01-01T07:00:00Z',
        };

        const result = logMappers.mapVitalsLog(dbLog);

        expect(result.weightKg).toBeUndefined();
        expect(result.bloodPressureSystolic).toBeUndefined();
      });
    });

    describe('mapMedicationLog', () => {
      it('should correctly map a medication log from database format', () => {
        const dbLog = {
          id: 'log-5',
          patient_id: 'patient-1',
          medication_name: 'Furosemide',
          dosage: '40mg',
          notes: 'Morning dose',
          logged_at: '2025-01-01T08:00:00Z',
          created_at: '2025-01-01T08:00:00Z',
        };

        const result = logMappers.mapMedicationLog(dbLog);

        expect(result.id).toBe('log-5');
        expect(result.type).toBe('medication');
        expect(result.medicationName).toBe('Furosemide');
        expect(result.dosage).toBe('40mg');
        expect(result.notes).toBe('Morning dose');
      });
    });

    describe('mapSleepLog', () => {
      it('should correctly map a sleep log from database format', () => {
        const dbLog = {
          id: 'log-6',
          patient_id: 'patient-1',
          duration_hours: 7.5,
          quality: 'good' as const,
          notes: 'Restful sleep',
          logged_at: '2025-01-01T06:00:00Z',
          created_at: '2025-01-01T06:00:00Z',
        };

        const result = logMappers.mapSleepLog(dbLog);

        expect(result.id).toBe('log-6');
        expect(result.type).toBe('sleep');
        expect(result.durationHours).toBe(7.5);
        expect(result.quality).toBe('good');
        expect(result.notes).toBe('Restful sleep');
      });
    });
  });

  describe('calculateStats', () => {
    const mockSettings: PatientSettings = {
      id: 'settings-1',
      patient_id: 'patient-1',
      max_fluid_ml: 1500,
      max_sodium_mg: 2000,
      max_protein_g: 60,
      max_fat_g: 50,
      target_dry_weight_kg: 70,
      day_start_hour: 6,
      created_at: '2025-01-01T00:00:00Z',
      updated_at: '2025-01-01T00:00:00Z',
    };

    it('should calculate correct stats from logs', () => {
      const logs: Log[] = [
        {
          id: '1',
          type: 'intake',
          loggedAt: '2025-01-01T10:00:00Z',
          itemName: 'Water',
          fluidMl: 200,
          sodiumMg: 0,
          proteinG: 0,
          fatG: 0,
          calories: 0,
          aiEstimated: false,
        },
        {
          id: '2',
          type: 'intake',
          loggedAt: '2025-01-01T12:00:00Z',
          itemName: 'Lunch',
          fluidMl: 300,
          sodiumMg: 500,
          proteinG: 25,
          fatG: 15,
          calories: 450,
          aiEstimated: true,
        },
        {
          id: '3',
          type: 'output',
          loggedAt: '2025-01-01T11:00:00Z',
          outputType: 'urine',
          volumeMl: 350,
        },
      ];

      const stats = calculateStats(logs, mockSettings);

      expect(stats.intakeMl).toBe(500);
      expect(stats.outputMl).toBe(350);
      expect(stats.netFluidMl).toBe(150);
      expect(stats.sodiumMg).toBe(500);
      expect(stats.proteinG).toBe(25);
      expect(stats.fatG).toBe(15);
      expect(stats.calories).toBe(450);
      expect(stats.sodiumMaxMg).toBe(2000);
      expect(stats.proteinMaxG).toBe(60);
      expect(stats.fatMaxG).toBe(50);
      expect(stats.targetWeightKg).toBe(70);
    });

    it('should handle empty logs array', () => {
      const stats = calculateStats([], mockSettings);

      expect(stats.intakeMl).toBe(0);
      expect(stats.outputMl).toBe(0);
      expect(stats.netFluidMl).toBe(0);
      expect(stats.sodiumMg).toBe(0);
      expect(stats.currentWeightKg).toBeNull();
      expect(stats.sleepHours).toBe(0);
    });

    it('should get latest vitals correctly', () => {
      const logs: Log[] = [
        {
          id: '1',
          type: 'vitals',
          loggedAt: '2025-01-01T07:00:00Z',
          weightKg: 71,
          bloodPressureSystolic: 120,
          bloodPressureDiastolic: 80,
        },
        {
          id: '2',
          type: 'vitals',
          loggedAt: '2025-01-01T19:00:00Z',
          weightKg: 71.5,
          bloodPressureSystolic: 118,
          bloodPressureDiastolic: 78,
        },
      ];

      // Note: Logs should be sorted by time descending (newest first)
      const sortedLogs = [...logs].sort(
        (a, b) => new Date(b.loggedAt).getTime() - new Date(a.loggedAt).getTime()
      );

      const stats = calculateStats(sortedLogs, mockSettings);

      // Should use the latest (first in sorted array)
      expect(stats.currentWeightKg).toBe(71.5);
    });

    it('should get latest sleep correctly', () => {
      const logs: Log[] = [
        {
          id: '1',
          type: 'sleep',
          loggedAt: '2025-01-01T06:00:00Z',
          durationHours: 6,
          quality: 'fair',
        },
        {
          id: '2',
          type: 'sleep',
          loggedAt: '2025-01-02T06:00:00Z',
          durationHours: 8,
          quality: 'good',
        },
      ];

      const sortedLogs = [...logs].sort(
        (a, b) => new Date(b.loggedAt).getTime() - new Date(a.loggedAt).getTime()
      );

      const stats = calculateStats(sortedLogs, mockSettings);

      expect(stats.sleepHours).toBe(8);
      expect(stats.sleepQuality).toBe('good');
    });

    it('should calculate edema measurements correctly', () => {
      const logs: Log[] = [
        {
          id: '1',
          type: 'vitals',
          loggedAt: '2025-01-01T07:00:00Z',
          leftCalfCm: 35.5,
          rightCalfCm: 35.2,
          leftThighCm: 52.1,
          rightThighCm: 52.0,
        },
      ];

      const stats = calculateStats(logs, mockSettings);

      expect(stats.edema.leftCalf).toBe(35.5);
      expect(stats.edema.rightCalf).toBe(35.2);
      expect(stats.edema.leftThigh).toBe(52.1);
      expect(stats.edema.rightThigh).toBe(52.0);
    });
  });

  describe('getLogsInTimeRange', () => {
    it('should fetch all log types and combine them', async () => {
      const { supabase } = await import('../../lib/supabase');

      // Mock all five log type queries
      const mockIntakeLogs = [
        { id: '1', item_name: 'Water', fluid_ml: 200, sodium_mg: 0, protein_g: 0, fat_g: 0, calories: 0, ai_estimated: false, logged_at: '2025-01-01T10:00:00Z', created_at: '2025-01-01T10:00:00Z' }
      ];
      const mockOutputLogs = [
        { id: '2', output_type: 'urine', volume_ml: 300, notes: null, logged_at: '2025-01-01T11:00:00Z', created_at: '2025-01-01T11:00:00Z' }
      ];

      let callCount = 0;
      vi.mocked(supabase.from).mockImplementation(() => {
        callCount++;
        const createChain = (data: unknown[]) => ({
          select: vi.fn().mockReturnValue({
            eq: vi.fn().mockReturnValue({
              gte: vi.fn().mockReturnValue({
                lte: vi.fn().mockReturnValue({
                  order: vi.fn().mockResolvedValue({ data, error: null }),
                }),
              }),
            }),
          }),
        });

        // Return different data based on call order
        if (callCount === 1) return createChain(mockIntakeLogs) as never;
        if (callCount === 2) return createChain(mockOutputLogs) as never;
        return createChain([]) as never;
      });

      const result = await getLogsInTimeRange(
        'patient-123',
        new Date('2025-01-01'),
        new Date('2025-01-02')
      );

      // Should have combined intake and output logs
      expect(result.length).toBeGreaterThanOrEqual(2);
    });
  });

  describe('getPatientWithSettings', () => {
    it('should fetch patient and settings together', async () => {
      const { supabase } = await import('../../lib/supabase');

      const mockPatient = {
        id: 'patient-123',
        user_id: 'user-1',
        name: 'Test Patient',
        date_of_birth: '1990-01-01',
        sex: 'male',
        created_at: '2025-01-01T00:00:00Z',
        updated_at: '2025-01-01T00:00:00Z',
      };

      const mockSettings = {
        id: 'settings-1',
        patient_id: 'patient-123',
        max_fluid_ml: 1500,
        max_sodium_mg: 2000,
        max_protein_g: 60,
        max_fat_g: 50,
        target_dry_weight_kg: 70,
        day_start_hour: 6,
        created_at: '2025-01-01T00:00:00Z',
        updated_at: '2025-01-01T00:00:00Z',
      };

      let callCount = 0;
      vi.mocked(supabase.from).mockImplementation(() => {
        callCount++;
        const createChain = (data: unknown) => ({
          select: vi.fn().mockReturnValue({
            eq: vi.fn().mockReturnValue({
              single: vi.fn().mockResolvedValue({ data, error: null }),
            }),
          }),
        });

        if (callCount === 1) return createChain(mockPatient) as never;
        return createChain(mockSettings) as never;
      });

      const result = await getPatientWithSettings('patient-123');

      expect(result.patient).toEqual(mockPatient);
      expect(result.settings).toEqual(mockSettings);
    });
  });

  describe('getReportData', () => {
    it('should combine patient, settings, logs, and stats', async () => {
      const { supabase } = await import('../../lib/supabase');

      const mockPatient = {
        id: 'patient-123',
        user_id: 'user-1',
        name: 'Test Patient',
        date_of_birth: '1990-01-01',
        sex: 'male' as const,
        created_at: '2025-01-01T00:00:00Z',
        updated_at: '2025-01-01T00:00:00Z',
      };

      const mockSettings = {
        id: 'settings-1',
        patient_id: 'patient-123',
        max_fluid_ml: 1500,
        max_sodium_mg: 2000,
        max_protein_g: 60,
        max_fat_g: 50,
        target_dry_weight_kg: 70,
        day_start_hour: 6,
        created_at: '2025-01-01T00:00:00Z',
        updated_at: '2025-01-01T00:00:00Z',
      };

      let callCount = 0;
      vi.mocked(supabase.from).mockImplementation(() => {
        callCount++;
        const createChain = (data: unknown, returnSingle = false) => ({
          select: vi.fn().mockReturnValue({
            eq: vi.fn().mockReturnValue(
              returnSingle
                ? { single: vi.fn().mockResolvedValue({ data, error: null }) }
                : {
                    gte: vi.fn().mockReturnValue({
                      lte: vi.fn().mockReturnValue({
                        order: vi.fn().mockResolvedValue({ data: [], error: null }),
                      }),
                    }),
                    single: vi.fn().mockResolvedValue({ data, error: null }),
                  }
            ),
          }),
        });

        if (callCount <= 2) return createChain(callCount === 1 ? mockPatient : mockSettings, true) as never;
        return createChain([]) as never;
      });

      const result = await getReportData(
        'patient-123',
        new Date('2025-01-01'),
        new Date('2025-01-02')
      );

      expect(result).not.toBeNull();
      expect(result?.patient.name).toBe('Test Patient');
      expect(result?.settings.max_fluid_ml).toBe(1500);
      expect(result?.logs).toBeDefined();
      expect(result?.stats).toBeDefined();
    });

    it('should return null if patient not found', async () => {
      const { supabase } = await import('../../lib/supabase');

      vi.mocked(supabase.from).mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            single: vi.fn().mockResolvedValue({ data: null, error: null }),
          }),
        }),
      } as never);

      const result = await getReportData(
        'nonexistent-patient',
        new Date('2025-01-01'),
        new Date('2025-01-02')
      );

      expect(result).toBeNull();
    });
  });
});
