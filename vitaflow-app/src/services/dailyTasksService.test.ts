import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  fetchDailyTasks,
  fetchDailyTasksWithCompletions,
  createDailyTask,
  updateDailyTask,
  deleteDailyTask,
  toggleTaskCompletion,
  seedDefaultTasks,
} from './dailyTasksService';
import { supabase } from '../lib/supabase';

vi.mock('../lib/supabase', () => ({
  supabase: {
    from: vi.fn(),
    channel: vi.fn(() => ({
      on: vi.fn().mockReturnThis(),
      subscribe: vi.fn().mockReturnThis(),
    })),
    removeChannel: vi.fn(),
  },
}));

describe('dailyTasksService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('fetchDailyTasks', () => {
    it('should fetch active daily tasks for a patient', async () => {
      const mockTasks = [
        {
          id: 'task-1',
          patient_id: 'patient-1',
          task_text: 'Weigh every morning',
          sort_order: 1,
          is_active: true,
          created_at: '2024-01-01T00:00:00Z',
          updated_at: '2024-01-01T00:00:00Z',
        },
        {
          id: 'task-2',
          patient_id: 'patient-1',
          task_text: 'Measure calves',
          sort_order: 2,
          is_active: true,
          created_at: '2024-01-01T00:00:00Z',
          updated_at: '2024-01-01T00:00:00Z',
        },
      ];

      (supabase.from as ReturnType<typeof vi.fn>).mockReturnValue({
        select: vi.fn().mockReturnThis(),
        eq: vi.fn().mockReturnThis(),
        order: vi.fn().mockResolvedValue({ data: mockTasks, error: null }),
      });

      const result = await fetchDailyTasks('patient-1');

      expect(result.error).toBeNull();
      expect(result.data).toHaveLength(2);
      expect(result.data?.[0].task_text).toBe('Weigh every morning');
    });

    it('should handle errors', async () => {
      const mockError = { message: 'Database error', code: 'ERROR' };

      (supabase.from as ReturnType<typeof vi.fn>).mockReturnValue({
        select: vi.fn().mockReturnThis(),
        eq: vi.fn().mockReturnThis(),
        order: vi.fn().mockResolvedValue({ data: null, error: mockError }),
      });

      const result = await fetchDailyTasks('patient-1');

      expect(result.error).toBeTruthy();
      expect(result.data).toBeNull();
    });
  });

  describe('fetchDailyTasksWithCompletions', () => {
    it('should fetch tasks with completion status', async () => {
      const mockTasks = [
        {
          id: 'task-1',
          patient_id: 'patient-1',
          task_text: 'Weigh every morning',
          sort_order: 1,
          is_active: true,
          created_at: '2024-01-01T00:00:00Z',
          updated_at: '2024-01-01T00:00:00Z',
        },
        {
          id: 'task-2',
          patient_id: 'patient-1',
          task_text: 'Measure calves',
          sort_order: 2,
          is_active: true,
          created_at: '2024-01-01T00:00:00Z',
          updated_at: '2024-01-01T00:00:00Z',
        },
      ];

      const mockCompletions = [{ task_id: 'task-1' }];

      (supabase.from as ReturnType<typeof vi.fn>).mockImplementation((table: string) => {
        if (table === 'daily_tasks') {
          return {
            select: vi.fn().mockReturnThis(),
            eq: vi.fn().mockReturnThis(),
            order: vi.fn().mockResolvedValue({ data: mockTasks, error: null }),
          };
        } else {
          // daily_task_completions query doesn't use order, just select + eq + eq
          const eqMock = vi.fn();
          eqMock.mockReturnValueOnce({ eq: eqMock });
          eqMock.mockResolvedValueOnce({ data: mockCompletions, error: null });
          return {
            select: vi.fn().mockReturnValue({ eq: eqMock }),
          };
        }
      });

      const result = await fetchDailyTasksWithCompletions('patient-1');

      expect(result.error).toBeNull();
      expect(result.data).toHaveLength(2);
      expect(result.data?.[0].isCompleted).toBe(true);
      expect(result.data?.[1].isCompleted).toBe(false);
    });
  });

  describe('createDailyTask', () => {
    it('should create a new daily task', async () => {
      const mockTask = {
        id: 'new-task',
        patient_id: 'patient-1',
        task_text: 'New task',
        sort_order: 4,
        is_active: true,
        created_at: '2024-01-01T00:00:00Z',
        updated_at: '2024-01-01T00:00:00Z',
      };

      (supabase.from as ReturnType<typeof vi.fn>).mockReturnValue({
        insert: vi.fn().mockReturnThis(),
        select: vi.fn().mockReturnThis(),
        single: vi.fn().mockResolvedValue({ data: mockTask, error: null }),
      });

      const result = await createDailyTask('patient-1', 'New task', 4);

      expect(result.error).toBeNull();
      expect(result.data?.task_text).toBe('New task');
    });
  });

  describe('updateDailyTask', () => {
    it('should update a daily task', async () => {
      const mockUpdatedTask = {
        id: 'task-1',
        patient_id: 'patient-1',
        task_text: 'Updated task text',
        sort_order: 1,
        is_active: true,
        created_at: '2024-01-01T00:00:00Z',
        updated_at: '2024-01-02T00:00:00Z',
      };

      (supabase.from as ReturnType<typeof vi.fn>).mockReturnValue({
        update: vi.fn().mockReturnThis(),
        eq: vi.fn().mockReturnThis(),
        select: vi.fn().mockReturnThis(),
        single: vi.fn().mockResolvedValue({ data: mockUpdatedTask, error: null }),
      });

      const result = await updateDailyTask('task-1', { task_text: 'Updated task text' });

      expect(result.error).toBeNull();
      expect(result.data?.task_text).toBe('Updated task text');
    });
  });

  describe('deleteDailyTask', () => {
    it('should soft delete a daily task by setting is_active to false', async () => {
      (supabase.from as ReturnType<typeof vi.fn>).mockReturnValue({
        update: vi.fn().mockReturnThis(),
        eq: vi.fn().mockResolvedValue({ error: null }),
      });

      const result = await deleteDailyTask('task-1');

      expect(result.error).toBeNull();
      expect(result.data).toBe(true);
    });
  });

  describe('toggleTaskCompletion', () => {
    it('should mark a task as completed if not already completed', async () => {
      (supabase.from as ReturnType<typeof vi.fn>).mockImplementation((table: string) => {
        if (table === 'daily_task_completions') {
          return {
            select: vi.fn().mockReturnThis(),
            eq: vi.fn().mockReturnThis(),
            single: vi.fn().mockResolvedValue({ data: null, error: { code: 'PGRST116' } }),
            insert: vi.fn().mockResolvedValue({ error: null }),
          };
        }
        return {};
      });

      const result = await toggleTaskCompletion('patient-1', 'task-1');

      expect(result.error).toBeNull();
      expect(result.data?.isCompleted).toBe(true);
    });

    it('should unmark a task as completed if already completed', async () => {
      const mockExistingCompletion = { id: 'completion-1' };

      (supabase.from as ReturnType<typeof vi.fn>).mockImplementation(() => {
        return {
          select: vi.fn().mockReturnThis(),
          eq: vi.fn().mockReturnThis(),
          single: vi.fn().mockResolvedValue({ data: mockExistingCompletion, error: null }),
          delete: vi.fn().mockReturnThis(),
        };
      });

      // Need to mock delete separately
      let fromCallCount = 0;
      (supabase.from as ReturnType<typeof vi.fn>).mockImplementation(() => {
        fromCallCount++;
        if (fromCallCount === 1) {
          return {
            select: vi.fn().mockReturnThis(),
            eq: vi.fn().mockReturnThis(),
            single: vi.fn().mockResolvedValue({ data: mockExistingCompletion, error: null }),
          };
        } else {
          return {
            delete: vi.fn().mockReturnThis(),
            eq: vi.fn().mockResolvedValue({ error: null }),
          };
        }
      });

      const result = await toggleTaskCompletion('patient-1', 'task-1');

      expect(result.error).toBeNull();
      expect(result.data?.isCompleted).toBe(false);
    });
  });

  describe('seedDefaultTasks', () => {
    it('should seed default tasks for a new patient', async () => {
      const mockDefaultTasks = [
        {
          id: 'task-1',
          patient_id: 'patient-1',
          task_text: 'Weigh every morning (Post-void).',
          sort_order: 1,
          is_active: true,
          created_at: '2024-01-01T00:00:00Z',
          updated_at: '2024-01-01T00:00:00Z',
        },
        {
          id: 'task-2',
          patient_id: 'patient-1',
          task_text: 'Measure Calves & Thighs.',
          sort_order: 2,
          is_active: true,
          created_at: '2024-01-01T00:00:00Z',
          updated_at: '2024-01-01T00:00:00Z',
        },
        {
          id: 'task-3',
          patient_id: 'patient-1',
          task_text: 'Stick to Low Sodium goals.',
          sort_order: 3,
          is_active: true,
          created_at: '2024-01-01T00:00:00Z',
          updated_at: '2024-01-01T00:00:00Z',
        },
      ];

      let callCount = 0;
      (supabase.from as ReturnType<typeof vi.fn>).mockImplementation(() => {
        callCount++;
        if (callCount === 1) {
          // First call: check existing tasks
          return {
            select: vi.fn().mockReturnThis(),
            eq: vi.fn().mockReturnThis(),
            limit: vi.fn().mockResolvedValue({ data: [], error: null }),
          };
        } else if (callCount === 2) {
          // Second call: insert default tasks
          return {
            insert: vi.fn().mockReturnThis(),
            select: vi.fn().mockResolvedValue({ data: mockDefaultTasks, error: null }),
          };
        }
        return {};
      });

      const result = await seedDefaultTasks('patient-1');

      expect(result.error).toBeNull();
      expect(result.data).toHaveLength(3);
    });

    it('should return existing tasks if patient already has tasks', async () => {
      const mockExistingTasks = [
        {
          id: 'existing-1',
          patient_id: 'patient-1',
          task_text: 'Existing task',
          sort_order: 1,
          is_active: true,
          created_at: '2024-01-01T00:00:00Z',
          updated_at: '2024-01-01T00:00:00Z',
        },
      ];

      let callCount = 0;
      (supabase.from as ReturnType<typeof vi.fn>).mockImplementation(() => {
        callCount++;
        if (callCount === 1) {
          // First call: check existing tasks - returns existing
          return {
            select: vi.fn().mockReturnThis(),
            eq: vi.fn().mockReturnThis(),
            limit: vi.fn().mockResolvedValue({ data: [{ id: 'existing-1' }], error: null }),
          };
        } else {
          // Second call: fetch all tasks
          return {
            select: vi.fn().mockReturnThis(),
            eq: vi.fn().mockReturnThis(),
            order: vi.fn().mockResolvedValue({ data: mockExistingTasks, error: null }),
          };
        }
      });

      const result = await seedDefaultTasks('patient-1');

      expect(result.error).toBeNull();
      expect(result.data?.[0].task_text).toBe('Existing task');
    });
  });
});
