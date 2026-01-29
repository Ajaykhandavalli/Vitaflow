import { useState, useEffect } from 'react';
import { Heart, CheckCircle2, Circle, Sparkles, Loader2 } from 'lucide-react';
import { Card } from '../ui/Card';
import { usePatient } from '../../context/PatientContext';
import {
  fetchDailyTasksWithCompletions,
  toggleTaskCompletion,
  seedDefaultTasks,
} from '../../services/dailyTasksService';
import type { DailyTaskWithCompletion } from '../../lib/database.types';

const fallbackTasks = [
  { id: '1', text: 'Weigh every morning (Post-void).' },
  { id: '2', text: 'Measure Calves & Thighs.' },
  { id: '3', text: 'Stick to Low Sodium goals.' },
];

const affirmations = [
  "You are stronger than you know, {name}. Keep fighting.",
  "Every small victory counts, {name}. You've got this.",
  "Your health journey matters, {name}. Stay committed.",
  "One day at a time, {name}. Progress over perfection.",
  "You're doing amazing, {name}. Be proud of yourself.",
];

export function DailyAffirmationWidget() {
  const { patient } = usePatient();
  const [tasks, setTasks] = useState<DailyTaskWithCompletion[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [localCheckedItems, setLocalCheckedItems] = useState<Set<string>>(new Set());
  const [togglingTaskId, setTogglingTaskId] = useState<string | null>(null);

  const isUsingMockData = patient.id === '1';

  useEffect(() => {
    async function loadTasks() {
      if (isUsingMockData) {
        setIsLoading(false);
        return;
      }

      setIsLoading(true);

      await seedDefaultTasks(patient.id);

      const result = await fetchDailyTasksWithCompletions(patient.id);

      if (result.data) {
        setTasks(result.data);
      }

      setIsLoading(false);
    }

    loadTasks();
  }, [patient.id, isUsingMockData]);

  const today = new Date();
  const dayIndex = today.getDate() % affirmations.length;
  const affirmation = affirmations[dayIndex].replace('{name}', patient.name);

  const handleToggleTask = async (taskId: string) => {
    if (isUsingMockData) {
      setLocalCheckedItems(prev => {
        const newSet = new Set(prev);
        if (newSet.has(taskId)) {
          newSet.delete(taskId);
        } else {
          newSet.add(taskId);
        }
        return newSet;
      });
      return;
    }

    setTogglingTaskId(taskId);

    const result = await toggleTaskCompletion(patient.id, taskId);

    if (result.data) {
      setTasks(prev =>
        prev.map(task =>
          task.id === taskId
            ? { ...task, isCompleted: result.data!.isCompleted }
            : task
        )
      );
    }

    setTogglingTaskId(null);
  };

  const displayTasks = isUsingMockData
    ? fallbackTasks.map(task => ({
        id: task.id,
        patient_id: patient.id,
        task_text: task.text,
        sort_order: parseInt(task.id),
        is_active: true,
        created_at: '',
        updated_at: '',
        isCompleted: localCheckedItems.has(task.id),
      }))
    : tasks;

  const completedCount = displayTasks.filter(task => task.isCompleted).length;
  const totalCount = displayTasks.length;

  return (
    <Card className="h-full">
      <div className="flex items-center gap-2 mb-4">
        <Heart className="w-5 h-5 text-pink-500" />
        <h3 className="text-sm font-semibold uppercase tracking-wide text-[var(--color-text-secondary)]">
          Daily Affirmation & Essentials
        </h3>
      </div>

      <div className="bg-gradient-to-r from-pink-500/10 to-purple-500/10 border border-pink-500/20 rounded-lg p-4 mb-6">
        <div className="flex items-start gap-3">
          <Sparkles className="w-5 h-5 text-pink-500 flex-shrink-0 mt-0.5" />
          <p className="text-[var(--color-text-primary)] italic leading-relaxed">
            "{affirmation}"
          </p>
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold uppercase tracking-wide text-[var(--color-text-secondary)]">
            Daily Essentials
          </span>
          <span className="text-xs text-[var(--color-text-secondary)]">
            {isLoading ? '...' : `${completedCount}/${totalCount}`} completed
          </span>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-6 h-6 animate-spin text-pink-500" />
          </div>
        ) : (
          <div className="space-y-3">
            {displayTasks.map((task, index) => {
              const isToggling = togglingTaskId === task.id;
              return (
                <button
                  key={task.id}
                  onClick={() => handleToggleTask(task.id)}
                  disabled={isToggling}
                  className="w-full flex items-center gap-3 p-3 rounded-lg border border-[var(--color-border)] hover:bg-[var(--color-input-bg)] transition-colors text-left disabled:opacity-50"
                >
                  {isToggling ? (
                    <Loader2 className="w-5 h-5 animate-spin text-pink-500 flex-shrink-0" />
                  ) : task.isCompleted ? (
                    <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />
                  ) : (
                    <Circle className="w-5 h-5 text-[var(--color-text-secondary)] flex-shrink-0" />
                  )}
                  <span className={`flex-1 ${task.isCompleted ? 'line-through text-[var(--color-text-secondary)]' : 'text-[var(--color-text-primary)]'}`}>
                    <span className="font-semibold mr-2">{index + 1}.</span>
                    {task.task_text}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        <div className="mt-4 h-2 bg-[var(--color-border)] rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-pink-500 to-purple-500 rounded-full transition-all duration-300"
            style={{ width: `${totalCount > 0 ? (completedCount / totalCount) * 100 : 0}%` }}
          />
        </div>
      </div>
    </Card>
  );
}
