import { supabase } from '../lib/supabase';
import type {
  DailyTask,
  DailyTaskInsert,
  DailyTaskUpdate,
  DailyTaskCompletionInsert,
  DailyTaskWithCompletion,
} from '../lib/database.types';

export interface ServiceResult<T> {
  data: T | null;
  error: { message: string; code?: string } | null;
}

function getTodayDateString(): string {
  return new Date().toISOString().split('T')[0];
}

export async function fetchDailyTasks(patientId: string): Promise<ServiceResult<DailyTask[]>> {
  const { data, error } = await supabase
    .from('daily_tasks')
    .select('*')
    .eq('patient_id', patientId)
    .eq('is_active', true)
    .order('sort_order', { ascending: true });

  if (error) {
    return { data: null, error: { message: error.message, code: error.code } };
  }

  return { data: data || [], error: null };
}

export async function fetchDailyTasksWithCompletions(
  patientId: string,
  date?: string
): Promise<ServiceResult<DailyTaskWithCompletion[]>> {
  const targetDate = date || getTodayDateString();

  const [tasksResult, completionsResult] = await Promise.all([
    supabase
      .from('daily_tasks')
      .select('*')
      .eq('patient_id', patientId)
      .eq('is_active', true)
      .order('sort_order', { ascending: true }),
    supabase
      .from('daily_task_completions')
      .select('task_id')
      .eq('patient_id', patientId)
      .eq('completed_date', targetDate),
  ]);

  if (tasksResult.error) {
    return { data: null, error: { message: tasksResult.error.message, code: tasksResult.error.code } };
  }

  if (completionsResult.error) {
    return { data: null, error: { message: completionsResult.error.message, code: completionsResult.error.code } };
  }

  const completedTaskIds = new Set((completionsResult.data || []).map(c => c.task_id));

  const tasksWithCompletion: DailyTaskWithCompletion[] = (tasksResult.data || []).map(task => ({
    ...task,
    isCompleted: completedTaskIds.has(task.id),
  }));

  return { data: tasksWithCompletion, error: null };
}

export async function createDailyTask(
  patientId: string,
  taskText: string,
  sortOrder?: number
): Promise<ServiceResult<DailyTask>> {
  const insertData: DailyTaskInsert = {
    patient_id: patientId,
    task_text: taskText,
    sort_order: sortOrder,
  };

  const { data, error } = await supabase
    .from('daily_tasks')
    .insert(insertData)
    .select()
    .single();

  if (error) {
    return { data: null, error: { message: error.message, code: error.code } };
  }

  return { data, error: null };
}

export async function updateDailyTask(
  taskId: string,
  updates: DailyTaskUpdate
): Promise<ServiceResult<DailyTask>> {
  const { data, error } = await supabase
    .from('daily_tasks')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', taskId)
    .select()
    .single();

  if (error) {
    return { data: null, error: { message: error.message, code: error.code } };
  }

  return { data, error: null };
}

export async function deleteDailyTask(taskId: string): Promise<ServiceResult<boolean>> {
  const { error } = await supabase
    .from('daily_tasks')
    .update({ is_active: false, updated_at: new Date().toISOString() })
    .eq('id', taskId);

  if (error) {
    return { data: null, error: { message: error.message, code: error.code } };
  }

  return { data: true, error: null };
}

export async function toggleTaskCompletion(
  patientId: string,
  taskId: string,
  date?: string
): Promise<ServiceResult<{ isCompleted: boolean }>> {
  const targetDate = date || getTodayDateString();

  const { data: existing, error: checkError } = await supabase
    .from('daily_task_completions')
    .select('id')
    .eq('task_id', taskId)
    .eq('completed_date', targetDate)
    .single();

  if (checkError && checkError.code !== 'PGRST116') {
    return { data: null, error: { message: checkError.message, code: checkError.code } };
  }

  if (existing) {
    const { error: deleteError } = await supabase
      .from('daily_task_completions')
      .delete()
      .eq('id', existing.id);

    if (deleteError) {
      return { data: null, error: { message: deleteError.message, code: deleteError.code } };
    }

    return { data: { isCompleted: false }, error: null };
  } else {
    const insertData: DailyTaskCompletionInsert = {
      task_id: taskId,
      patient_id: patientId,
      completed_date: targetDate,
    };

    const { error: insertError } = await supabase
      .from('daily_task_completions')
      .insert(insertData);

    if (insertError) {
      return { data: null, error: { message: insertError.message, code: insertError.code } };
    }

    return { data: { isCompleted: true }, error: null };
  }
}

export async function getCompletionStats(
  patientId: string,
  startDate: string,
  endDate: string
): Promise<ServiceResult<{
  totalTasks: number;
  completedTasks: number;
  completionRate: number;
  dailyStats: { date: string; completed: number; total: number }[];
}>> {
  try {
    const [tasksResult, completionsResult] = await Promise.all([
      supabase
        .from('daily_tasks')
        .select('id')
        .eq('patient_id', patientId)
        .eq('is_active', true),
      supabase
        .from('daily_task_completions')
        .select('completed_date, task_id')
        .eq('patient_id', patientId)
        .gte('completed_date', startDate)
        .lte('completed_date', endDate),
    ]);

    if (tasksResult.error) throw tasksResult.error;
    if (completionsResult.error) throw completionsResult.error;

    const totalTasksPerDay = tasksResult.data?.length || 0;
    const completions = completionsResult.data || [];

    const dailyCompletions: { [date: string]: Set<string> } = {};
    completions.forEach(c => {
      if (!dailyCompletions[c.completed_date]) {
        dailyCompletions[c.completed_date] = new Set();
      }
      dailyCompletions[c.completed_date].add(c.task_id);
    });

    const start = new Date(startDate);
    const end = new Date(endDate);
    const dailyStats: { date: string; completed: number; total: number }[] = [];
    let totalCompleted = 0;
    let totalPossible = 0;

    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      const dateStr = d.toISOString().split('T')[0];
      const completedCount = dailyCompletions[dateStr]?.size || 0;
      dailyStats.push({
        date: dateStr,
        completed: completedCount,
        total: totalTasksPerDay,
      });
      totalCompleted += completedCount;
      totalPossible += totalTasksPerDay;
    }

    return {
      data: {
        totalTasks: totalPossible,
        completedTasks: totalCompleted,
        completionRate: totalPossible > 0 ? (totalCompleted / totalPossible) * 100 : 0,
        dailyStats,
      },
      error: null,
    };
  } catch (error) {
    return {
      data: null,
      error: { message: error instanceof Error ? error.message : 'Failed to fetch completion stats' },
    };
  }
}

export async function seedDefaultTasks(patientId: string): Promise<ServiceResult<DailyTask[]>> {
  const defaultTasks = [
    { task_text: 'Weigh every morning (Post-void).', sort_order: 1 },
    { task_text: 'Measure Calves & Thighs.', sort_order: 2 },
    { task_text: 'Stick to Low Sodium goals.', sort_order: 3 },
  ];

  const { data: existingTasks, error: checkError } = await supabase
    .from('daily_tasks')
    .select('id')
    .eq('patient_id', patientId)
    .limit(1);

  if (checkError) {
    return { data: null, error: { message: checkError.message, code: checkError.code } };
  }

  if (existingTasks && existingTasks.length > 0) {
    const { data: allTasks, error: fetchError } = await supabase
      .from('daily_tasks')
      .select('*')
      .eq('patient_id', patientId)
      .eq('is_active', true)
      .order('sort_order', { ascending: true });

    if (fetchError) {
      return { data: null, error: { message: fetchError.message, code: fetchError.code } };
    }

    return { data: allTasks || [], error: null };
  }

  const insertData: DailyTaskInsert[] = defaultTasks.map(task => ({
    patient_id: patientId,
    task_text: task.task_text,
    sort_order: task.sort_order,
  }));

  const { data, error } = await supabase
    .from('daily_tasks')
    .insert(insertData)
    .select();

  if (error) {
    return { data: null, error: { message: error.message, code: error.code } };
  }

  return { data: data || [], error: null };
}

export function subscribeToDailyTasks(
  patientId: string,
  onTaskChange: (tasks: DailyTaskWithCompletion[]) => void
) {
  const refetchTasks = async () => {
    const result = await fetchDailyTasksWithCompletions(patientId);
    if (result.data) {
      onTaskChange(result.data);
    }
  };

  const channel = supabase
    .channel(`daily-tasks-${patientId}`)
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'daily_tasks', filter: `patient_id=eq.${patientId}` },
      () => refetchTasks()
    )
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'daily_task_completions', filter: `patient_id=eq.${patientId}` },
      () => refetchTasks()
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}
