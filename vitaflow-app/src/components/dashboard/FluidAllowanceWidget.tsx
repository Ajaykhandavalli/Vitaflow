import { Droplets, AlertTriangle } from 'lucide-react';
import { Card } from '../ui/Card';
import { usePatient } from '../../context/PatientContext';

export function FluidAllowanceWidget() {
  const { stats, settings } = usePatient();

  const remaining = settings.maxFluidMl - stats.intakeMl;
  const percentage = Math.min((stats.intakeMl / settings.maxFluidMl) * 100, 100);
  const isExceeded = stats.intakeMl > settings.maxFluidMl;

  // Calculate stroke dasharray for circular progress
  const radius = 70;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <Card className="h-full">
      <div className="flex items-center gap-2 mb-4">
        <Droplets className="w-5 h-5 text-blue-500" />
        <h3 className="text-sm font-semibold uppercase tracking-wide text-[var(--color-text-secondary)]">
          Fluid Allowance
        </h3>
      </div>

      <div className="flex flex-col items-center justify-center py-4">
        {/* Circular Progress Ring */}
        <div className="relative">
          <svg width="180" height="180" className="-rotate-90">
            {/* Background circle */}
            <circle
              cx="90"
              cy="90"
              r={radius}
              fill="none"
              stroke="var(--color-border)"
              strokeWidth="12"
            />
            {/* Progress circle */}
            <circle
              cx="90"
              cy="90"
              r={radius}
              fill="none"
              stroke={isExceeded ? '#ef4444' : '#3b82f6'}
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className="transition-all duration-500"
            />
          </svg>

          {/* Center content */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className={`text-4xl font-bold ${isExceeded ? 'text-red-500' : 'text-[var(--color-text-primary)]'}`}>
              {isExceeded ? '+' : ''}{Math.abs(remaining)}
            </span>
            <span className="text-sm text-[var(--color-text-secondary)]">mL {isExceeded ? 'over' : 'remaining'}</span>
          </div>
        </div>

        {/* Stats */}
        <div className="flex gap-6 mt-4 text-sm">
          <div className="text-center">
            <div className="font-semibold text-[var(--color-text-primary)]">{stats.intakeMl}</div>
            <div className="text-[var(--color-text-secondary)]">Consumed</div>
          </div>
          <div className="text-center">
            <div className="font-semibold text-[var(--color-text-primary)]">{settings.maxFluidMl}</div>
            <div className="text-[var(--color-text-secondary)]">Limit</div>
          </div>
        </div>

        {/* Warning Alert */}
        {isExceeded && (
          <div className="mt-4 flex items-center gap-2 px-4 py-2 bg-red-500/10 border border-red-500/30 rounded-lg">
            <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0" />
            <span className="text-sm text-red-500 font-medium">
              FLUID LIMIT EXCEEDED - CHECK FOR SWELLING
            </span>
          </div>
        )}
      </div>
    </Card>
  );
}
