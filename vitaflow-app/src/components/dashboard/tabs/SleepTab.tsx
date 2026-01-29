import { useState } from 'react';
import { Moon, Save, Loader2 } from 'lucide-react';
import { Input } from '../../ui/Input';
import { usePatient } from '../../../context/PatientContext';
import type { SleepLog } from '../../../types';

export function SleepTab() {
  const { addLog } = usePatient();

  const [durationHours, setDurationHours] = useState('');
  const [quality, setQuality] = useState<'poor' | 'fair' | 'good' | 'excellent' | ''>('');
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    if (!durationHours || isSaving) return;

    setIsSaving(true);

    const log: Omit<SleepLog, 'id'> = {
      type: 'sleep',
      loggedAt: new Date().toISOString(),
      durationHours: parseFloat(durationHours) || 0,
      quality: quality || undefined
    };

    await addLog(log);

    // Reset form
    setDurationHours('');
    setQuality('');
    setIsSaving(false);
  };

  return (
    <div className="space-y-4">
      <Input
        label="HOURS SLEPT"
        type="number"
        step="0.5"
        value={durationHours}
        onChange={(e) => setDurationHours(e.target.value)}
        placeholder="e.g. 7.5"
        icon={<Moon className="w-4 h-4" />}
      />

      <div>
        <label className="block text-xs font-medium text-[var(--color-text-secondary)] uppercase tracking-wide mb-1.5">
          QUALITY
        </label>
        <select
          value={quality}
          onChange={(e) => setQuality(e.target.value as 'poor' | 'fair' | 'good' | 'excellent' | '')}
          className="w-full px-3 py-2.5 bg-[var(--color-input-bg)] border border-[var(--color-input-border)] rounded-lg text-[var(--color-text-primary)] focus:outline-none focus:ring-2 focus:ring-orange-500"
        >
          <option value="">Select quality...</option>
          <option value="poor">Poor</option>
          <option value="fair">Fair</option>
          <option value="good">Good</option>
          <option value="excellent">Excellent</option>
        </select>
      </div>

      <button
        onClick={handleSave}
        disabled={!durationHours || isSaving}
        className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-slate-800 hover:bg-slate-700 disabled:bg-slate-600 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors"
      >
        {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
        {isSaving ? 'SAVING...' : 'SAVE ENTRY'}
      </button>
    </div>
  );
}
