import { describe, it, expect, vi, beforeEach } from 'vitest';
import { supabase } from '../lib/supabase';
import {
  getPatientWithSettings,
  getPatientByUserId,
  getPatientSettings,
  updatePatient,
  updatePatientSettings,
  createPatientWithSettings,
} from './patientService';

// Mock supabase module
vi.mock('../lib/supabase', () => ({
  supabase: {
    from: vi.fn(),
  },
}));

describe('patientService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('getPatientWithSettings', () => {
    it('should return patient with settings when data exists', async () => {
      const mockPatientData = {
        id: 'patient-123',
        user_id: 'user-456',
        name: 'Test Patient',
        date_of_birth: '1990-01-15',
        sex: 'male' as const,
        created_at: '2024-01-01',
        updated_at: '2024-01-01',
        patient_settings: {
          id: 'settings-789',
          patient_id: 'patient-123',
          max_fluid_ml: 1500,
          max_sodium_mg: 2000,
          max_protein_g: 60,
          max_fat_g: 50,
          target_dry_weight_kg: 70,
          day_start_hour: 6,
          created_at: '2024-01-01',
          updated_at: '2024-01-01',
        },
      };

      const mockFrom = vi.fn().mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            single: vi.fn().mockResolvedValue({
              data: mockPatientData,
              error: null,
            }),
          }),
        }),
      });
      vi.mocked(supabase.from).mockImplementation(mockFrom);

      const result = await getPatientWithSettings('user-456');

      expect(result).not.toBeNull();
      expect(result?.patient.id).toBe('patient-123');
      expect(result?.patient.name).toBe('Test Patient');
      expect(result?.patient.dateOfBirth).toBe('1990-01-15');
      expect(result?.patient.sex).toBe('male');
      expect(result?.settings.maxFluidMl).toBe(1500);
      expect(result?.settings.maxSodiumMg).toBe(2000);
      expect(result?.settings.dayStartHour).toBe(6);
    });

    it('should return null when patient not found', async () => {
      const mockFrom = vi.fn().mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            single: vi.fn().mockResolvedValue({
              data: null,
              error: { message: 'Not found' },
            }),
          }),
        }),
      });
      vi.mocked(supabase.from).mockImplementation(mockFrom);

      const result = await getPatientWithSettings('nonexistent-user');

      expect(result).toBeNull();
    });

    it('should return null when settings not found', async () => {
      const mockPatientData = {
        id: 'patient-123',
        user_id: 'user-456',
        name: 'Test Patient',
        date_of_birth: '1990-01-15',
        sex: 'male' as const,
        patient_settings: null,
      };

      const mockFrom = vi.fn().mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            single: vi.fn().mockResolvedValue({
              data: mockPatientData,
              error: null,
            }),
          }),
        }),
      });
      vi.mocked(supabase.from).mockImplementation(mockFrom);

      const result = await getPatientWithSettings('user-456');

      expect(result).toBeNull();
    });
  });

  describe('getPatientByUserId', () => {
    it('should return patient when found', async () => {
      const mockPatientData = {
        id: 'patient-123',
        user_id: 'user-456',
        name: 'Test Patient',
        date_of_birth: '1990-01-15',
        sex: 'female' as const,
      };

      const mockFrom = vi.fn().mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            single: vi.fn().mockResolvedValue({
              data: mockPatientData,
              error: null,
            }),
          }),
        }),
      });
      vi.mocked(supabase.from).mockImplementation(mockFrom);

      const result = await getPatientByUserId('user-456');

      expect(result).not.toBeNull();
      expect(result?.id).toBe('patient-123');
      expect(result?.name).toBe('Test Patient');
    });

    it('should return null on error', async () => {
      const mockFrom = vi.fn().mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            single: vi.fn().mockResolvedValue({
              data: null,
              error: { message: 'Database error' },
            }),
          }),
        }),
      });
      vi.mocked(supabase.from).mockImplementation(mockFrom);

      const result = await getPatientByUserId('user-456');

      expect(result).toBeNull();
    });
  });

  describe('getPatientSettings', () => {
    it('should return settings when found', async () => {
      const mockSettingsData = {
        id: 'settings-789',
        patient_id: 'patient-123',
        max_fluid_ml: 1800,
        max_sodium_mg: 2500,
        max_protein_g: 70,
        max_fat_g: 60,
        target_dry_weight_kg: 75.5,
        day_start_hour: 7,
      };

      const mockFrom = vi.fn().mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            single: vi.fn().mockResolvedValue({
              data: mockSettingsData,
              error: null,
            }),
          }),
        }),
      });
      vi.mocked(supabase.from).mockImplementation(mockFrom);

      const result = await getPatientSettings('patient-123');

      expect(result).not.toBeNull();
      expect(result?.maxFluidMl).toBe(1800);
      expect(result?.maxSodiumMg).toBe(2500);
      expect(result?.targetDryWeightKg).toBe(75.5);
    });
  });

  describe('updatePatient', () => {
    it('should update patient and return updated data', async () => {
      const updatedPatientData = {
        id: 'patient-123',
        user_id: 'user-456',
        name: 'Updated Name',
        date_of_birth: '1990-01-15',
        sex: 'male' as const,
      };

      const mockFrom = vi.fn().mockReturnValue({
        update: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            select: vi.fn().mockReturnValue({
              single: vi.fn().mockResolvedValue({
                data: updatedPatientData,
                error: null,
              }),
            }),
          }),
        }),
      });
      vi.mocked(supabase.from).mockImplementation(mockFrom);

      const result = await updatePatient('patient-123', { name: 'Updated Name' });

      expect(result).not.toBeNull();
      expect(result?.name).toBe('Updated Name');
    });

    it('should return null on update error', async () => {
      const mockFrom = vi.fn().mockReturnValue({
        update: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            select: vi.fn().mockReturnValue({
              single: vi.fn().mockResolvedValue({
                data: null,
                error: { message: 'Update failed' },
              }),
            }),
          }),
        }),
      });
      vi.mocked(supabase.from).mockImplementation(mockFrom);

      const result = await updatePatient('patient-123', { name: 'New Name' });

      expect(result).toBeNull();
    });
  });

  describe('updatePatientSettings', () => {
    it('should update settings and return updated data', async () => {
      const updatedSettingsData = {
        id: 'settings-789',
        patient_id: 'patient-123',
        max_fluid_ml: 2000,
        max_sodium_mg: 2500,
        max_protein_g: 60,
        max_fat_g: 50,
        target_dry_weight_kg: 72,
        day_start_hour: 6,
      };

      const mockFrom = vi.fn().mockReturnValue({
        update: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            select: vi.fn().mockReturnValue({
              single: vi.fn().mockResolvedValue({
                data: updatedSettingsData,
                error: null,
              }),
            }),
          }),
        }),
      });
      vi.mocked(supabase.from).mockImplementation(mockFrom);

      const result = await updatePatientSettings('patient-123', {
        maxFluidMl: 2000,
        maxSodiumMg: 2500,
      });

      expect(result).not.toBeNull();
      expect(result?.maxFluidMl).toBe(2000);
      expect(result?.maxSodiumMg).toBe(2500);
    });

    it('should handle partial updates', async () => {
      const updatedSettingsData = {
        id: 'settings-789',
        patient_id: 'patient-123',
        max_fluid_ml: 1500,
        max_sodium_mg: 2000,
        max_protein_g: 60,
        max_fat_g: 50,
        target_dry_weight_kg: 80,
        day_start_hour: 6,
      };

      const mockFrom = vi.fn().mockReturnValue({
        update: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            select: vi.fn().mockReturnValue({
              single: vi.fn().mockResolvedValue({
                data: updatedSettingsData,
                error: null,
              }),
            }),
          }),
        }),
      });
      vi.mocked(supabase.from).mockImplementation(mockFrom);

      const result = await updatePatientSettings('patient-123', {
        targetDryWeightKg: 80,
      });

      expect(result).not.toBeNull();
      expect(result?.targetDryWeightKg).toBe(80);
    });
  });

  describe('createPatientWithSettings', () => {
    it('should create patient and settings successfully', async () => {
      const mockPatientData = {
        id: 'new-patient-123',
        user_id: 'user-456',
        name: 'New Patient',
        date_of_birth: '1985-05-20',
        sex: 'other' as const,
      };

      const mockSettingsData = {
        id: 'new-settings-789',
        patient_id: 'new-patient-123',
        max_fluid_ml: 1500,
        max_sodium_mg: 2000,
        max_protein_g: 60,
        max_fat_g: 50,
        target_dry_weight_kg: 70,
        day_start_hour: 6,
      };

      // First call creates patient, second creates settings
      const mockFrom = vi.fn().mockImplementation((table) => {
        if (table === 'patients') {
          return {
            insert: vi.fn().mockReturnValue({
              select: vi.fn().mockReturnValue({
                single: vi.fn().mockResolvedValue({
                  data: mockPatientData,
                  error: null,
                }),
              }),
            }),
            delete: vi.fn().mockReturnValue({
              eq: vi.fn().mockResolvedValue({ error: null }),
            }),
          };
        } else {
          return {
            insert: vi.fn().mockReturnValue({
              select: vi.fn().mockReturnValue({
                single: vi.fn().mockResolvedValue({
                  data: mockSettingsData,
                  error: null,
                }),
              }),
            }),
          };
        }
      });
      vi.mocked(supabase.from).mockImplementation(mockFrom);

      const result = await createPatientWithSettings(
        'user-456',
        {
          name: 'New Patient',
          dateOfBirth: '1985-05-20',
          sex: 'other',
        }
      );

      expect(result).not.toBeNull();
      expect(result?.patient.name).toBe('New Patient');
      expect(result?.settings.maxFluidMl).toBe(1500);
    });

    it('should create patient with custom settings', async () => {
      const mockPatientData = {
        id: 'new-patient-123',
        user_id: 'user-456',
        name: 'New Patient',
        date_of_birth: '1985-05-20',
        sex: 'male' as const,
      };

      const mockSettingsData = {
        id: 'new-settings-789',
        patient_id: 'new-patient-123',
        max_fluid_ml: 1800,
        max_sodium_mg: 2200,
        max_protein_g: 70,
        max_fat_g: 55,
        target_dry_weight_kg: 75,
        day_start_hour: 8,
      };

      const mockFrom = vi.fn().mockImplementation((table) => {
        if (table === 'patients') {
          return {
            insert: vi.fn().mockReturnValue({
              select: vi.fn().mockReturnValue({
                single: vi.fn().mockResolvedValue({
                  data: mockPatientData,
                  error: null,
                }),
              }),
            }),
          };
        } else {
          return {
            insert: vi.fn().mockReturnValue({
              select: vi.fn().mockReturnValue({
                single: vi.fn().mockResolvedValue({
                  data: mockSettingsData,
                  error: null,
                }),
              }),
            }),
          };
        }
      });
      vi.mocked(supabase.from).mockImplementation(mockFrom);

      const result = await createPatientWithSettings(
        'user-456',
        {
          name: 'New Patient',
          dateOfBirth: '1985-05-20',
          sex: 'male',
        },
        {
          maxFluidMl: 1800,
          maxSodiumMg: 2200,
          dayStartHour: 8,
        }
      );

      expect(result).not.toBeNull();
      expect(result?.settings.maxFluidMl).toBe(1800);
      expect(result?.settings.dayStartHour).toBe(8);
    });
  });
});
