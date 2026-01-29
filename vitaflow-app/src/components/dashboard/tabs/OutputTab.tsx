import { useState } from 'react';
import { Save, Loader2 } from 'lucide-react';
import { Input } from '../../ui/Input';
import { usePatient } from '../../../context/PatientContext';
import type { OutputLog, OutputType } from '../../../types';

const outputTypeOptions: { value: OutputType; label: string }[] = [
  { value: 'urine', label: 'Urine Void' },
  { value: 'bowel', label: 'Bowel Movement' },
  { value: 'emesis', label: 'Emesis / Vomit' },
  { value: 'sweat', label: 'Excessive Sweat' },
  { value: 'other', label: 'Other' },
];

export function OutputTab() {
  const { addLog } = usePatient();

  const [outputType, setOutputType] = useState<OutputType>('urine');
  const [volumeMl, setVolumeMl] = useState('');
  const [notes, setNotes] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    if (!volumeMl || isSaving) return;

    setIsSaving(true);

    const log: Omit<OutputLog, 'id'> = {
      type: 'output',
      loggedAt: new Date().toISOString(),
      outputType,
      volumeMl: parseInt(volumeMl) || 0,
      notes: notes.trim() || undefined
    };

    await addLog(log);

    // Reset form
    setVolumeMl('');
    setNotes('');
    setIsSaving(false);
  };

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-xs font-medium text-[var(--color-text-secondary)] uppercase tracking-wide mb-1.5">
          OUTPUT TYPE
        </label>
        <select
          value={outputType}
          onChange={(e) => setOutputType(e.target.value as OutputType)}
          className="w-full px-3 py-2.5 bg-[var(--color-input-bg)] border border-[var(--color-input-border)] rounded-lg text-[var(--color-text-primary)] focus:outline-none focus:ring-2 focus:ring-orange-500"
        >
          {outputTypeOptions.map(option => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <Input
        label="VOLUME (ML)"
        type="number"
        value={volumeMl}
        onChange={(e) => setVolumeMl(e.target.value)}
        placeholder="e.g. 250"
      />

      <button
        onClick={handleSave}
        disabled={!volumeMl || isSaving}
        className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-slate-800 hover:bg-slate-700 disabled:bg-slate-600 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors"
      >
        {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
        {isSaving ? 'SAVING...' : 'SAVE ENTRY'}
      </button>
    </div>
  );
}
