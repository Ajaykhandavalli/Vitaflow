import { useState } from 'react';
import { Bot, Save, Loader2 } from 'lucide-react';
import { Input } from '../../ui/Input';
import { usePatient } from '../../../context/PatientContext';
import type { IntakeLog } from '../../../types';

export function IntakeTab() {
  const { addLog } = usePatient();

  const [itemName, setItemName] = useState('');
  const [fluidMl, setFluidMl] = useState('');
  const [sodiumMg, setSodiumMg] = useState('');
  const [proteinG, setProteinG] = useState('');
  const [fatG, setFatG] = useState('');
  const [calories, setCalories] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const handleEstimate = () => {
    // Future: Call AI to estimate nutritional values based on item name
    console.log('Estimating values for:', itemName);
  };

  const handleSave = async () => {
    if (!itemName.trim() || isSaving) return;

    setIsSaving(true);

    const log: Omit<IntakeLog, 'id'> = {
      type: 'intake',
      loggedAt: new Date().toISOString(),
      itemName: itemName.trim(),
      fluidMl: parseInt(fluidMl) || 0,
      sodiumMg: parseInt(sodiumMg) || 0,
      proteinG: parseFloat(proteinG) || 0,
      fatG: parseFloat(fatG) || 0,
      calories: parseInt(calories) || 0,
      aiEstimated: false
    };

    await addLog(log);

    // Reset form
    setItemName('');
    setFluidMl('');
    setSodiumMg('');
    setProteinG('');
    setFatG('');
    setCalories('');
    setIsSaving(false);
  };

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-xs font-medium text-[var(--color-text-secondary)] uppercase tracking-wide mb-1.5">
          Item Name / Description
        </label>
        <div className="flex gap-2">
          <input
            type="text"
            value={itemName}
            onChange={(e) => setItemName(e.target.value)}
            placeholder="e.g. Grilled Chicken Salad"
            className="flex-1 px-3 py-2.5 bg-[var(--color-input-bg)] border border-[var(--color-input-border)] rounded-lg text-[var(--color-text-primary)] placeholder:text-[var(--color-text-secondary)] focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            onClick={handleEstimate}
            className="p-2.5 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors"
            title="Estimate nutrients automatically"
          >
            <Bot className="w-5 h-5" />
          </button>
        </div>
        <p className="text-xs text-blue-500 mt-1">
          Tap the bot to estimate nutrients automatically.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Input
          label="FLUID (ML)"
          type="number"
          value={fluidMl}
          onChange={(e) => setFluidMl(e.target.value)}
          placeholder="0"
        />
        <Input
          label="SODIUM (MG)"
          type="number"
          value={sodiumMg}
          onChange={(e) => setSodiumMg(e.target.value)}
          placeholder="0"
        />
      </div>

      <div className="grid grid-cols-3 gap-4">
        <Input
          label="PROTEIN (G)"
          type="number"
          step="0.1"
          value={proteinG}
          onChange={(e) => setProteinG(e.target.value)}
          placeholder="0"
        />
        <Input
          label="FAT (G)"
          type="number"
          step="0.1"
          value={fatG}
          onChange={(e) => setFatG(e.target.value)}
          placeholder="0"
        />
        <Input
          label="CALS"
          type="number"
          value={calories}
          onChange={(e) => setCalories(e.target.value)}
          placeholder="0"
        />
      </div>

      <button
        onClick={handleSave}
        disabled={!itemName.trim() || isSaving}
        className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-slate-800 hover:bg-slate-700 disabled:bg-slate-600 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors"
      >
        {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
        {isSaving ? 'SAVING...' : 'SAVE ENTRY'}
      </button>
    </div>
  );
}
