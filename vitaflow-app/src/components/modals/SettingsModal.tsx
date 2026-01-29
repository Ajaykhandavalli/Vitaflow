import { useState, useEffect } from 'react';
import { User, Droplets, Zap, Scale, Save, Loader2, AlertCircle } from 'lucide-react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { usePatient } from '../../context/PatientContext';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SettingsModal({ isOpen, onClose }: SettingsModalProps) {
  const { patient, settings, updatePatient, updateSettings, isLoading: contextLoading } = usePatient();

  // Local form state
  const [name, setName] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [sex, setSex] = useState<'male' | 'female' | 'other'>('male');
  const [maxFluidMl, setMaxFluidMl] = useState('');
  const [maxSodiumMg, setMaxSodiumMg] = useState('');
  const [maxProteinG, setMaxProteinG] = useState('');
  const [maxFatG, setMaxFatG] = useState('');
  const [targetDryWeightKg, setTargetDryWeightKg] = useState('');
  const [dayStartHour, setDayStartHour] = useState('');

  // Loading and error states
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setName(patient.name);
      setDateOfBirth(patient.dateOfBirth);
      setSex(patient.sex);
      setMaxFluidMl(settings.maxFluidMl.toString());
      setMaxSodiumMg(settings.maxSodiumMg.toString());
      setMaxProteinG(settings.maxProteinG.toString());
      setMaxFatG(settings.maxFatG.toString());
      setTargetDryWeightKg(settings.targetDryWeightKg.toString());
      setDayStartHour(settings.dayStartHour.toString());
      setSaveError(null);
    }
  }, [isOpen, patient, settings]);

  const validateForm = (): string | null => {
    if (!name.trim()) return 'Name is required';
    if (!dateOfBirth) return 'Date of birth is required';
    const fluid = parseInt(maxFluidMl);
    if (isNaN(fluid) || fluid < 0) return 'Max fluid must be a positive number';
    const sodium = parseInt(maxSodiumMg);
    if (isNaN(sodium) || sodium < 0) return 'Max sodium must be a positive number';
    const protein = parseInt(maxProteinG);
    if (isNaN(protein) || protein < 0) return 'Max protein must be a positive number';
    const fat = parseInt(maxFatG);
    if (isNaN(fat) || fat < 0) return 'Max fat must be a positive number';
    const weight = parseFloat(targetDryWeightKg);
    if (isNaN(weight) || weight <= 0) return 'Target weight must be a positive number';
    const hour = parseInt(dayStartHour);
    if (isNaN(hour) || hour < 0 || hour > 23) return 'Day start hour must be between 0 and 23';
    return null;
  };

  const handleSave = async () => {
    const validationError = validateForm();
    if (validationError) {
      setSaveError(validationError);
      return;
    }

    setIsSaving(true);
    setSaveError(null);

    try {
      await updatePatient({
        name: name.trim(),
        dateOfBirth,
        sex
      });
      await updateSettings({
        maxFluidMl: parseInt(maxFluidMl) || 1500,
        maxSodiumMg: parseInt(maxSodiumMg) || 2000,
        maxProteinG: parseInt(maxProteinG) || 60,
        maxFatG: parseInt(maxFatG) || 50,
        targetDryWeightKg: parseFloat(targetDryWeightKg) || 70,
        dayStartHour: parseInt(dayStartHour) || 6
      });
      onClose();
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : 'Failed to save settings');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Patient Profile & Settings"
    >
      <div className="space-y-6 max-h-[70vh] overflow-y-auto pr-2">
        {/* Personal Details Section */}
        <section>
          <div className="flex items-center gap-2 mb-4">
            <User className="w-4 h-4 text-orange-500" />
            <h3 className="text-xs font-semibold uppercase tracking-wide text-[var(--color-text-secondary)]">
              Personal Details
            </h3>
          </div>

          <div className="space-y-4">
            <Input
              label="Name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter patient name"
            />

            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Date of Birth"
                type="date"
                value={dateOfBirth}
                onChange={(e) => setDateOfBirth(e.target.value)}
              />

              <div>
                <label className="block text-xs font-medium text-[var(--color-text-secondary)] uppercase tracking-wide mb-1.5">
                  Sex
                </label>
                <select
                  value={sex}
                  onChange={(e) => setSex(e.target.value as 'male' | 'female' | 'other')}
                  className="w-full px-3 py-2.5 bg-[var(--color-input-bg)] border border-[var(--color-input-border)] rounded-lg text-[var(--color-text-primary)] focus:outline-none focus:ring-2 focus:ring-orange-500"
                >
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </div>
          </div>
        </section>

        {/* Medical Limits & Targets Section */}
        <section>
          <h3 className="text-xs font-semibold uppercase tracking-wide text-[var(--color-text-secondary)] mb-4">
            Medical Limits & Targets
          </h3>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Max Fluid (mL)"
              type="number"
              value={maxFluidMl}
              onChange={(e) => setMaxFluidMl(e.target.value)}
              icon={<Droplets className="w-4 h-4" />}
            />

            <Input
              label="Max Sodium (mg)"
              type="number"
              value={maxSodiumMg}
              onChange={(e) => setMaxSodiumMg(e.target.value)}
              icon={<Zap className="w-4 h-4" />}
            />

            <Input
              label="Max Protein (g)"
              type="number"
              value={maxProteinG}
              onChange={(e) => setMaxProteinG(e.target.value)}
              icon={<Zap className="w-4 h-4" />}
            />

            <Input
              label="Max Fat (g)"
              type="number"
              value={maxFatG}
              onChange={(e) => setMaxFatG(e.target.value)}
              icon={<Zap className="w-4 h-4" />}
            />
          </div>

          <div className="mt-4">
            <Input
              label='Target "Dry" Weight (kg)'
              type="number"
              step="0.1"
              value={targetDryWeightKg}
              onChange={(e) => setTargetDryWeightKg(e.target.value)}
              icon={<Scale className="w-4 h-4" />}
            />
          </div>
        </section>

        {/* App Preferences Section */}
        <section>
          <h3 className="text-xs font-semibold uppercase tracking-wide text-[var(--color-text-secondary)] mb-4">
            App Preferences
          </h3>

          <Input
            label="Start of Day (Hour)"
            type="number"
            min="0"
            max="23"
            value={dayStartHour}
            onChange={(e) => setDayStartHour(e.target.value)}
            helperText="Logs reset at this time daily (0-23)."
          />
        </section>

        {/* Error Display */}
        {saveError && (
          <div className="flex items-center gap-2 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-red-700 dark:text-red-400 text-sm">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{saveError}</span>
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-[var(--color-border)]">
          <Button variant="ghost" onClick={onClose} disabled={isSaving}>
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={handleSave}
            disabled={isSaving || contextLoading}
            icon={isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          >
            {isSaving ? 'Saving...' : 'Save Settings'}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
