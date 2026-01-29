import { useState } from 'react';
import { Scale, Heart, Activity, Save, Loader2 } from 'lucide-react';
import { Input } from '../../ui/Input';
import { usePatient } from '../../../context/PatientContext';
import type { VitalsLog } from '../../../types';

export function VitalsTab() {
  const { addLog } = usePatient();

  // Weight
  const [weightKg, setWeightKg] = useState('');

  // Cardiovascular
  const [bpSystolic, setBpSystolic] = useState('');
  const [bpDiastolic, setBpDiastolic] = useState('');
  const [heartRate, setHeartRate] = useState('');
  const [o2Saturation, setO2Saturation] = useState('');

  // Swelling Tracker
  const [leftCalf, setLeftCalf] = useState('');
  const [rightCalf, setRightCalf] = useState('');
  const [leftThigh, setLeftThigh] = useState('');
  const [rightThigh, setRightThigh] = useState('');

  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    // At least one field should be filled
    const hasData = weightKg || bpSystolic || bpDiastolic || heartRate || o2Saturation ||
      leftCalf || rightCalf || leftThigh || rightThigh;

    if (!hasData || isSaving) return;

    setIsSaving(true);

    const log: Omit<VitalsLog, 'id'> = {
      type: 'vitals',
      loggedAt: new Date().toISOString(),
      weightKg: parseFloat(weightKg) || undefined,
      bloodPressureSystolic: parseInt(bpSystolic) || undefined,
      bloodPressureDiastolic: parseInt(bpDiastolic) || undefined,
      heartRate: parseInt(heartRate) || undefined,
      o2Saturation: parseFloat(o2Saturation) || undefined,
      leftCalfCm: parseFloat(leftCalf) || undefined,
      rightCalfCm: parseFloat(rightCalf) || undefined,
      leftThighCm: parseFloat(leftThigh) || undefined,
      rightThighCm: parseFloat(rightThigh) || undefined
    };

    await addLog(log);

    // Reset form
    setWeightKg('');
    setBpSystolic('');
    setBpDiastolic('');
    setHeartRate('');
    setO2Saturation('');
    setLeftCalf('');
    setRightCalf('');
    setLeftThigh('');
    setRightThigh('');
    setIsSaving(false);
  };

  return (
    <div className="space-y-6">
      {/* Group A: Weight */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <Scale className="w-4 h-4 text-green-500" />
          <h4 className="text-xs font-semibold uppercase tracking-wide text-[var(--color-text-secondary)]">
            Weight
          </h4>
        </div>
        <Input
          label="WEIGHT (KG)"
          type="number"
          step="0.1"
          value={weightKg}
          onChange={(e) => setWeightKg(e.target.value)}
          placeholder="e.g. 70.5"
          icon={<Scale className="w-4 h-4" />}
        />
      </div>

      {/* Group B: Cardiovascular */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <Heart className="w-4 h-4 text-red-500" />
          <h4 className="text-xs font-semibold uppercase tracking-wide text-[var(--color-text-secondary)]">
            Cardiovascular
          </h4>
        </div>

        <div className="space-y-4">
          {/* Blood Pressure */}
          <div>
            <label className="block text-xs font-medium text-[var(--color-text-secondary)] uppercase tracking-wide mb-1.5">
              BLOOD PRESSURE
            </label>
            <div className="flex items-center gap-2">
              <div className="flex-1">
                <input
                  type="number"
                  value={bpSystolic}
                  onChange={(e) => setBpSystolic(e.target.value)}
                  placeholder="Sys"
                  className="w-full px-3 py-2.5 bg-[var(--color-input-bg)] border border-[var(--color-input-border)] rounded-lg text-[var(--color-text-primary)] placeholder:text-[var(--color-text-secondary)] focus:outline-none focus:ring-2 focus:ring-orange-500 text-center"
                />
              </div>
              <span className="text-lg text-[var(--color-text-secondary)]">/</span>
              <div className="flex-1">
                <input
                  type="number"
                  value={bpDiastolic}
                  onChange={(e) => setBpDiastolic(e.target.value)}
                  placeholder="Dia"
                  className="w-full px-3 py-2.5 bg-[var(--color-input-bg)] border border-[var(--color-input-border)] rounded-lg text-[var(--color-text-primary)] placeholder:text-[var(--color-text-secondary)] focus:outline-none focus:ring-2 focus:ring-orange-500 text-center"
                />
              </div>
            </div>
          </div>

          {/* Heart Rate and O2 */}
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="BPM"
              type="number"
              value={heartRate}
              onChange={(e) => setHeartRate(e.target.value)}
              placeholder="e.g. 72"
              icon={<Heart className="w-4 h-4" />}
            />
            <Input
              label="% SpO2"
              type="number"
              step="0.1"
              value={o2Saturation}
              onChange={(e) => setO2Saturation(e.target.value)}
              placeholder="e.g. 98"
            />
          </div>
        </div>
      </div>

      {/* Group C: Swelling Tracker */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <Activity className="w-4 h-4 text-amber-500" />
          <h4 className="text-xs font-semibold uppercase tracking-wide text-[var(--color-text-secondary)]">
            Swelling Tracker (cm)
          </h4>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Input
            label="LEFT CALF (CM)"
            type="number"
            step="0.1"
            value={leftCalf}
            onChange={(e) => setLeftCalf(e.target.value)}
            placeholder="cm"
          />
          <Input
            label="RIGHT CALF (CM)"
            type="number"
            step="0.1"
            value={rightCalf}
            onChange={(e) => setRightCalf(e.target.value)}
            placeholder="cm"
          />
          <Input
            label="LEFT THIGH (CM)"
            type="number"
            step="0.1"
            value={leftThigh}
            onChange={(e) => setLeftThigh(e.target.value)}
            placeholder="cm"
          />
          <Input
            label="RIGHT THIGH (CM)"
            type="number"
            step="0.1"
            value={rightThigh}
            onChange={(e) => setRightThigh(e.target.value)}
            placeholder="cm"
          />
        </div>
      </div>

      <button
        onClick={handleSave}
        disabled={isSaving}
        className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-slate-800 hover:bg-slate-700 disabled:bg-slate-600 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors"
      >
        {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
        {isSaving ? 'SAVING...' : 'SAVE ENTRY'}
      </button>
    </div>
  );
}
