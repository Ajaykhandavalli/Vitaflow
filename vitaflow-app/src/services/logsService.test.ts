import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fetchLogs, addLog, deleteLog } from './logsService';
import { supabase } from '../lib/supabase';
import type { TimeRange } from '../types';

// Mock the supabase client
vi.mock('../lib/supabase', () => ({
  supabase: {
    from: vi.fn()
  }
}));

describe('logsService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('fetchLogs', () => {
    it('should fetch all log types in parallel', async () => {
      const mockIntakeLogs = [
        {
          id: '1',
          patient_id: 'patient-1',
          item_name: 'Water',
          fluid_ml: 200,
          sodium_mg: 0,
          protein_g: 0,
          fat_g: 0,
          calories: 0,
          ai_estimated: false,
          logged_at: '2024-01-01T10:00:00Z',
          created_at: '2024-01-01T10:00:00Z'
        }
      ];

      const mockOutputLogs = [
        {
          id: '2',
          patient_id: 'patient-1',
          output_type: 'urine' as const,
          volume_ml: 150,
          notes: null,
          logged_at: '2024-01-01T11:00:00Z',
          created_at: '2024-01-01T11:00:00Z'
        }
      ];

      const mockChain = {
        select: vi.fn().mockReturnThis(),
        eq: vi.fn().mockReturnThis(),
        gte: vi.fn().mockReturnThis(),
        lte: vi.fn().mockReturnThis(),
        order: vi.fn().mockReturnThis(),
        not: vi.fn().mockReturnThis()
      };

      (supabase.from as ReturnType<typeof vi.fn>).mockImplementation((table: string) => {
        const chain = { ...mockChain };
        if (table === 'intake_logs') {
          chain.order = vi.fn().mockResolvedValue({ data: mockIntakeLogs, error: null });
        } else if (table === 'output_logs') {
          chain.order = vi.fn().mockResolvedValue({ data: mockOutputLogs, error: null });
        } else {
          chain.order = vi.fn().mockResolvedValue({ data: [], error: null });
        }
        return chain;
      });

      const timeRange: TimeRange = {
        startTime: new Date('2024-01-01T00:00:00Z'),
        endTime: new Date('2024-01-02T00:00:00Z')
      };

      const result = await fetchLogs('patient-1', timeRange);

      expect(result.error).toBeNull();
      expect(result.logs.length).toBe(2);
      expect(result.logs[0].type).toBe('output'); // Should be first due to later time
      expect(result.logs[1].type).toBe('intake');
    });

    it('should handle errors gracefully', async () => {
      const mockError = new Error('Database error');

      (supabase.from as ReturnType<typeof vi.fn>).mockReturnValue({
        select: vi.fn().mockReturnThis(),
        eq: vi.fn().mockReturnThis(),
        gte: vi.fn().mockReturnThis(),
        lte: vi.fn().mockReturnThis(),
        order: vi.fn().mockResolvedValue({ data: null, error: mockError })
      });

      const timeRange: TimeRange = {
        startTime: new Date('2024-01-01T00:00:00Z'),
        endTime: new Date('2024-01-02T00:00:00Z')
      };

      const result = await fetchLogs('patient-1', timeRange);

      expect(result.error).toBeTruthy();
      expect(result.logs).toEqual([]);
    });
  });

  describe('addLog', () => {
    it('should add an intake log', async () => {
      const mockInsertedLog = {
        id: 'new-1',
        patient_id: 'patient-1',
        item_name: 'Coffee',
        fluid_ml: 240,
        sodium_mg: 5,
        protein_g: 0,
        fat_g: 0,
        calories: 5,
        ai_estimated: false,
        logged_at: '2024-01-01T08:00:00Z',
        created_at: '2024-01-01T08:00:00Z'
      };

      (supabase.from as ReturnType<typeof vi.fn>).mockReturnValue({
        insert: vi.fn().mockReturnThis(),
        select: vi.fn().mockReturnThis(),
        single: vi.fn().mockResolvedValue({ data: mockInsertedLog, error: null })
      });

      const newLog = {
        type: 'intake' as const,
        loggedAt: '2024-01-01T08:00:00Z',
        itemName: 'Coffee',
        fluidMl: 240,
        sodiumMg: 5,
        proteinG: 0,
        fatG: 0,
        calories: 5,
        aiEstimated: false
      };

      const result = await addLog('patient-1', newLog);

      expect(result.error).toBeNull();
      expect(result.log).toBeTruthy();
      expect(result.log?.id).toBe('new-1');
      expect(result.log?.type).toBe('intake');
    });

    it('should add an output log', async () => {
      const mockInsertedLog = {
        id: 'new-2',
        patient_id: 'patient-1',
        output_type: 'urine' as const,
        volume_ml: 300,
        notes: 'Morning',
        logged_at: '2024-01-01T07:00:00Z',
        created_at: '2024-01-01T07:00:00Z'
      };

      (supabase.from as ReturnType<typeof vi.fn>).mockReturnValue({
        insert: vi.fn().mockReturnThis(),
        select: vi.fn().mockReturnThis(),
        single: vi.fn().mockResolvedValue({ data: mockInsertedLog, error: null })
      });

      const newLog = {
        type: 'output' as const,
        loggedAt: '2024-01-01T07:00:00Z',
        outputType: 'urine' as const,
        volumeMl: 300,
        notes: 'Morning'
      };

      const result = await addLog('patient-1', newLog);

      expect(result.error).toBeNull();
      expect(result.log).toBeTruthy();
      expect(result.log?.type).toBe('output');
    });
  });

  describe('deleteLog', () => {
    it('should delete an intake log and return success result', async () => {
      (supabase.from as ReturnType<typeof vi.fn>).mockReturnValue({
        delete: vi.fn().mockReturnThis(),
        eq: vi.fn().mockResolvedValue({ error: null })
      });

      const result = await deleteLog('log-1', 'intake');

      // deleteLog returns ServiceResult<boolean>: { data: boolean | null, error: {...} | null }
      expect(result.data).toBe(true);
      expect(result.error).toBeNull();
      expect(supabase.from).toHaveBeenCalledWith('intake_logs');
    });

    it('should delete an output log and return success result', async () => {
      (supabase.from as ReturnType<typeof vi.fn>).mockReturnValue({
        delete: vi.fn().mockReturnThis(),
        eq: vi.fn().mockResolvedValue({ error: null })
      });

      const result = await deleteLog('log-2', 'output');

      expect(result.data).toBe(true);
      expect(result.error).toBeNull();
      expect(supabase.from).toHaveBeenCalledWith('output_logs');
    });

    it('should handle delete errors and return failure result', async () => {
      const mockError = { message: 'Delete failed', code: 'ERROR' };

      (supabase.from as ReturnType<typeof vi.fn>).mockReturnValue({
        delete: vi.fn().mockReturnThis(),
        eq: vi.fn().mockResolvedValue({ error: mockError })
      });

      const result = await deleteLog('log-1', 'intake');

      expect(result.data).toBeNull();
      expect(result.error).toEqual({ message: 'Delete failed', code: 'ERROR' });
    });
  });
});
