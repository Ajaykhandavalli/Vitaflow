import { useState } from 'react';
import { Pill, Save, Loader2 } from 'lucide-react';
import { Input } from '../../ui/Input';
import { usePatient } from '../../../context/PatientContext';
import type { MedicationLog } from '../../../types';

export function MedsTab() {
  const { addLog } = usePatient();

  const [medicationName, setMedicationName] = useState('');
  const [dosage, setDosage] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    if (!medicationName.trim() || isSaving) return;

    setIsSaving(true);

    const log: Omit<MedicationLog, 'id'> = {
      type: 'medication',
      loggedAt: new Date().toISOString(),
      medicationName: medicationName.trim(),
      dosage: dosage.trim() || undefined
    };

    await addLog(log);

    // Reset form
    setMedicationName('');
    setDosage('');
    setIsSaving(false);
  };

  return (
    <div className="space-y-4">
      <Input
        label="MEDICATION NAME"
        type="text"
        value={medicationName}
        onChange={(e) => setMedicationName(e.target.value)}
        placeholder="e.g. Furosemide"
        icon={<Pill className="w-4 h-4" />}
      />

      <Input
        label="DOSAGE"
        type="text"
        value={dosage}
        onChange={(e) => setDosage(e.target.value)}
        placeholder="e.g. 40mg"
      />

      <button
        onClick={handleSave}
        disabled={!medicationName.trim() || isSaving}
        className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-slate-800 hover:bg-slate-700 disabled:bg-slate-600 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors"
      >
        {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
        {isSaving ? 'SAVING...' : 'SAVE ENTRY'}
      </button>
    </div>
  );
}
