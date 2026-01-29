import { useState } from 'react';
import { Heart, Droplets, Scale, CheckCircle2, ArrowRight, ArrowLeft, Loader2, Sparkles } from 'lucide-react';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { usePatient } from '../../context/PatientContext';

interface OnboardingWizardProps {
  onComplete: () => void;
}

type OnboardingStep = 'welcome' | 'fluid-limits' | 'diet-limits' | 'weight' | 'complete';

const STEPS: OnboardingStep[] = ['welcome', 'fluid-limits', 'diet-limits', 'weight', 'complete'];

export function OnboardingWizard({ onComplete }: OnboardingWizardProps) {
  const { patient, updateSettings } = usePatient();
  const [currentStep, setCurrentStep] = useState<OnboardingStep>('welcome');
  const [isLoading, setIsLoading] = useState(false);

  // Form state for settings
  const [maxFluidMl, setMaxFluidMl] = useState('1500');
  const [maxSodiumMg, setMaxSodiumMg] = useState('2000');
  const [maxProteinG, setMaxProteinG] = useState('60');
  const [maxFatG, setMaxFatG] = useState('65');
  const [targetDryWeightKg, setTargetDryWeightKg] = useState('70');
  const [dayStartHour, setDayStartHour] = useState('6');

  const currentStepIndex = STEPS.indexOf(currentStep);
  const progress = ((currentStepIndex + 1) / STEPS.length) * 100;

  const goToNextStep = () => {
    const nextIndex = currentStepIndex + 1;
    if (nextIndex < STEPS.length) {
      setCurrentStep(STEPS[nextIndex]);
    }
  };

  const goToPreviousStep = () => {
    const prevIndex = currentStepIndex - 1;
    if (prevIndex >= 0) {
      setCurrentStep(STEPS[prevIndex]);
    }
  };

  const handleComplete = async () => {
    setIsLoading(true);
    try {
      await updateSettings({
        maxFluidMl: parseInt(maxFluidMl) || 1500,
        maxSodiumMg: parseInt(maxSodiumMg) || 2000,
        maxProteinG: parseInt(maxProteinG) || 60,
        maxFatG: parseInt(maxFatG) || 65,
        targetDryWeightKg: parseFloat(targetDryWeightKg) || 70,
        dayStartHour: parseInt(dayStartHour) || 6,
      });
      onComplete();
    } catch (error) {
      console.error('Failed to save settings:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const renderStep = () => {
    switch (currentStep) {
      case 'welcome':
        return (
          <div className="text-center py-8">
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center mx-auto mb-6">
              <Sparkles className="w-12 h-12 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-[var(--color-text-primary)] mb-4">
              Welcome, {patient.name}!
            </h2>
            <p className="text-[var(--color-text-secondary)] mb-8 max-w-sm mx-auto">
              Let's set up your health profile. This will help VitaFlow provide personalized insights and track your daily limits.
            </p>
            <div className="space-y-3 text-left max-w-xs mx-auto mb-8">
              <div className="flex items-center gap-3 text-[var(--color-text-secondary)]">
                <Droplets className="w-5 h-5 text-blue-500" />
                <span>Set fluid & diet limits</span>
              </div>
              <div className="flex items-center gap-3 text-[var(--color-text-secondary)]">
                <Scale className="w-5 h-5 text-green-500" />
                <span>Define your target weight</span>
              </div>
              <div className="flex items-center gap-3 text-[var(--color-text-secondary)]">
                <Heart className="w-5 h-5 text-orange-500" />
                <span>Start tracking your health</span>
              </div>
            </div>
            <Button variant="primary" onClick={goToNextStep} icon={<ArrowRight className="w-4 h-4" />}>
              Let's Get Started
            </Button>
          </div>
        );

      case 'fluid-limits':
        return (
          <div className="py-4">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                <Droplets className="w-5 h-5 text-blue-500" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-[var(--color-text-primary)]">Fluid Limits</h2>
                <p className="text-sm text-[var(--color-text-secondary)]">Set your daily fluid intake limit</p>
              </div>
            </div>

            <div className="space-y-6">
              <div>
                <Input
                  label="Maximum Daily Fluid Intake (mL)"
                  type="number"
                  value={maxFluidMl}
                  onChange={(e) => setMaxFluidMl(e.target.value)}
                  placeholder="1500"
                  icon={<Droplets className="w-4 h-4" />}
                  helperText="Recommended by your healthcare provider for fluid restriction"
                />
              </div>

              <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl border border-blue-200 dark:border-blue-800">
                <h4 className="font-medium text-blue-700 dark:text-blue-400 mb-2">Common Fluid Limits</h4>
                <div className="grid grid-cols-3 gap-2">
                  {['1000', '1500', '2000'].map((value) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setMaxFluidMl(value)}
                      className={`py-2 px-3 rounded-lg text-sm font-medium transition-colors ${
                        maxFluidMl === value
                          ? 'bg-blue-500 text-white'
                          : 'bg-white dark:bg-gray-800 text-[var(--color-text-primary)] border border-[var(--color-border)] hover:border-blue-500'
                      }`}
                    >
                      {value} mL
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex justify-between mt-8">
              <Button variant="ghost" onClick={goToPreviousStep} icon={<ArrowLeft className="w-4 h-4" />}>
                Back
              </Button>
              <Button variant="primary" onClick={goToNextStep} icon={<ArrowRight className="w-4 h-4" />}>
                Continue
              </Button>
            </div>
          </div>
        );

      case 'diet-limits':
        return (
          <div className="py-4">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
                <Heart className="w-5 h-5 text-purple-500" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-[var(--color-text-primary)]">Diet Limits</h2>
                <p className="text-sm text-[var(--color-text-secondary)]">Set your daily nutritional limits</p>
              </div>
            </div>

            <div className="space-y-4">
              <Input
                label="Maximum Sodium (mg)"
                type="number"
                value={maxSodiumMg}
                onChange={(e) => setMaxSodiumMg(e.target.value)}
                placeholder="2000"
                helperText="Common limit for heart/kidney patients: 1500-2000 mg"
              />

              <Input
                label="Maximum Protein (g)"
                type="number"
                value={maxProteinG}
                onChange={(e) => setMaxProteinG(e.target.value)}
                placeholder="60"
                helperText="Based on your dietary requirements"
              />

              <Input
                label="Maximum Fat (g)"
                type="number"
                value={maxFatG}
                onChange={(e) => setMaxFatG(e.target.value)}
                placeholder="65"
                helperText="For cardiovascular health management"
              />
            </div>

            <div className="p-4 bg-amber-50 dark:bg-amber-900/20 rounded-xl border border-amber-200 dark:border-amber-800 mt-6">
              <p className="text-sm text-amber-700 dark:text-amber-400">
                <strong>Note:</strong> These limits should be based on recommendations from your healthcare provider. You can adjust them later in Settings.
              </p>
            </div>

            <div className="flex justify-between mt-8">
              <Button variant="ghost" onClick={goToPreviousStep} icon={<ArrowLeft className="w-4 h-4" />}>
                Back
              </Button>
              <Button variant="primary" onClick={goToNextStep} icon={<ArrowRight className="w-4 h-4" />}>
                Continue
              </Button>
            </div>
          </div>
        );

      case 'weight':
        return (
          <div className="py-4">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                <Scale className="w-5 h-5 text-green-500" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-[var(--color-text-primary)]">Target Weight</h2>
                <p className="text-sm text-[var(--color-text-secondary)]">Set your target "dry" weight</p>
              </div>
            </div>

            <div className="space-y-6">
              <Input
                label='Target "Dry" Weight (kg)'
                type="number"
                step="0.1"
                value={targetDryWeightKg}
                onChange={(e) => setTargetDryWeightKg(e.target.value)}
                placeholder="70"
                icon={<Scale className="w-4 h-4" />}
                helperText="Your target weight without excess fluid"
              />

              <Input
                label="Day Start Hour (0-23)"
                type="number"
                min="0"
                max="23"
                value={dayStartHour}
                onChange={(e) => setDayStartHour(e.target.value)}
                placeholder="6"
                helperText="When your daily tracking period starts (e.g., 6 = 6:00 AM)"
              />
            </div>

            <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-xl border border-green-200 dark:border-green-800 mt-6">
              <h4 className="font-medium text-green-700 dark:text-green-400 mb-2">What is "Dry" Weight?</h4>
              <p className="text-sm text-green-600 dark:text-green-400">
                Your dry weight is your weight without excess fluid retention. It's the weight your healthcare team uses as a baseline to monitor fluid balance.
              </p>
            </div>

            <div className="flex justify-between mt-8">
              <Button variant="ghost" onClick={goToPreviousStep} icon={<ArrowLeft className="w-4 h-4" />}>
                Back
              </Button>
              <Button variant="primary" onClick={goToNextStep} icon={<ArrowRight className="w-4 h-4" />}>
                Continue
              </Button>
            </div>
          </div>
        );

      case 'complete':
        return (
          <div className="text-center py-8">
            <div className="w-20 h-20 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="w-10 h-10 text-green-500" />
            </div>
            <h2 className="text-2xl font-bold text-[var(--color-text-primary)] mb-4">
              You're All Set!
            </h2>
            <p className="text-[var(--color-text-secondary)] mb-8 max-w-sm mx-auto">
              Your health profile is ready. Start logging your daily intake, output, and vitals to get personalized insights.
            </p>

            <div className="bg-[var(--color-surface-elevated)] rounded-xl p-4 mb-8 max-w-sm mx-auto text-left">
              <h4 className="font-medium text-[var(--color-text-primary)] mb-3">Your Settings Summary</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-[var(--color-text-secondary)]">Fluid Limit</span>
                  <span className="text-[var(--color-text-primary)] font-medium">{maxFluidMl} mL/day</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--color-text-secondary)]">Sodium Limit</span>
                  <span className="text-[var(--color-text-primary)] font-medium">{maxSodiumMg} mg/day</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--color-text-secondary)]">Target Weight</span>
                  <span className="text-[var(--color-text-primary)] font-medium">{targetDryWeightKg} kg</span>
                </div>
              </div>
            </div>

            <Button
              variant="primary"
              onClick={handleComplete}
              disabled={isLoading}
              icon={isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Heart className="w-4 h-4" />}
            >
              {isLoading ? 'Saving...' : 'Start Using VitaFlow'}
            </Button>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-[var(--color-bg)] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Progress Bar */}
        <div className="mb-6">
          <div className="flex justify-between text-xs text-[var(--color-text-secondary)] mb-2">
            <span>Step {currentStepIndex + 1} of {STEPS.length}</span>
            <span>{Math.round(progress)}% complete</span>
          </div>
          <div className="h-2 bg-[var(--color-surface)] rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-orange-400 to-orange-600 transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Content Card */}
        <div className="bg-[var(--color-surface)] rounded-2xl border border-[var(--color-border)] p-6 shadow-lg">
          {renderStep()}
        </div>

        {/* Skip option for non-welcome steps */}
        {currentStep !== 'welcome' && currentStep !== 'complete' && (
          <p className="text-center text-sm text-[var(--color-text-secondary)] mt-4">
            Not sure?{' '}
            <button
              type="button"
              onClick={goToNextStep}
              className="text-orange-500 hover:text-orange-600"
            >
              Use defaults and continue
            </button>
          </p>
        )}
      </div>
    </div>
  );
}
