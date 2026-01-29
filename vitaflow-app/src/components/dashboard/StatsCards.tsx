import { Droplets, Scale, Moon, Activity, Zap, Beef, Droplet, Flame } from 'lucide-react';
import { Card } from '../ui/Card';
import { usePatient } from '../../context/PatientContext';

export function StatsCards() {
  const { stats, settings } = usePatient();

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {/* Net Fluid Card */}
      <Card className="relative overflow-hidden">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 text-[var(--color-text-secondary)] text-sm mb-1">
              <Droplets className="w-4 h-4 text-blue-500" />
              <span>NET FLUID</span>
            </div>
            <div className="text-3xl font-bold text-[var(--color-text-primary)]">
              {stats.netFluidMl}
              <span className="text-lg font-normal text-[var(--color-text-secondary)] ml-1">mL</span>
            </div>
            <div className="text-xs text-[var(--color-text-secondary)] mt-1">
              IN: {stats.intakeMl} | OUT: {stats.outputMl}
            </div>
          </div>
        </div>
      </Card>

      {/* Weight Card */}
      <Card className="relative overflow-hidden">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 text-[var(--color-text-secondary)] text-sm mb-1">
              <Scale className="w-4 h-4 text-green-500" />
              <span>WEIGHT</span>
            </div>
            <div className="text-3xl font-bold text-[var(--color-text-primary)]">
              {stats.currentWeightKg !== null ? stats.currentWeightKg : '--'}
              <span className="text-lg font-normal text-[var(--color-text-secondary)] ml-1">kg</span>
            </div>
            <div className="text-xs text-[var(--color-text-secondary)] mt-1">
              TARGET: {settings.targetDryWeightKg} KG
            </div>
          </div>
        </div>
      </Card>

      {/* Sleep Card */}
      <Card className="relative overflow-hidden">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 text-[var(--color-text-secondary)] text-sm mb-1">
              <Moon className="w-4 h-4 text-indigo-500" />
              <span>SLEEP</span>
            </div>
            <div className="text-3xl font-bold text-[var(--color-text-primary)]">
              {stats.sleepHours}
              <span className="text-lg font-normal text-[var(--color-text-secondary)] ml-1">h</span>
            </div>
            <div className="text-xs text-[var(--color-text-secondary)] mt-1">
              QUALITY: {stats.sleepQuality || '--'}
            </div>
          </div>
        </div>
      </Card>

      {/* Edema Card */}
      <Card className="relative overflow-hidden">
        <div>
          <div className="flex items-center gap-2 text-[var(--color-text-secondary)] text-sm mb-2">
            <Activity className="w-4 h-4 text-amber-500" />
            <span>EDEMA (L/R)</span>
          </div>
          <div className="space-y-1">
            <div className="flex justify-between text-sm">
              <span className="text-[var(--color-text-secondary)]">CALF</span>
              <span className="font-semibold text-[var(--color-text-primary)]">
                {stats.edema.leftCalf ?? '-'} / {stats.edema.rightCalf ?? '-'}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-[var(--color-text-secondary)]">THIGH</span>
              <span className="font-semibold text-[var(--color-text-primary)]">
                {stats.edema.leftThigh ?? '-'} / {stats.edema.rightThigh ?? '-'}
              </span>
            </div>
          </div>
        </div>
      </Card>

      {/* Sodium Card */}
      <Card className="relative overflow-hidden">
        <div>
          <div className="flex items-center justify-between mb-1">
            <span className="text-[var(--color-text-secondary)] text-sm">SODIUM</span>
            <Zap className="w-4 h-4 text-yellow-500" />
          </div>
          <div className="text-2xl font-bold text-[var(--color-text-primary)]">
            {stats.sodiumMg}
            <span className="text-sm font-normal text-[var(--color-text-secondary)] ml-1">mg</span>
          </div>
          <div className="text-xs text-[var(--color-text-secondary)]">
            Max: {settings.maxSodiumMg}mg
          </div>
          <div className="mt-2 h-1.5 bg-[var(--color-border)] rounded-full overflow-hidden">
            <div
              className="h-full bg-yellow-500 rounded-full transition-all"
              style={{ width: `${Math.min((stats.sodiumMg / settings.maxSodiumMg) * 100, 100)}%` }}
            />
          </div>
        </div>
      </Card>

      {/* Protein Card */}
      <Card className="relative overflow-hidden">
        <div>
          <div className="flex items-center justify-between mb-1">
            <span className="text-[var(--color-text-secondary)] text-sm">PROTEIN</span>
            <Beef className="w-4 h-4 text-red-500" />
          </div>
          <div className="text-2xl font-bold text-[var(--color-text-primary)]">
            {stats.proteinG}
            <span className="text-sm font-normal text-[var(--color-text-secondary)] ml-1">g</span>
          </div>
          <div className="text-xs text-[var(--color-text-secondary)]">
            Max: {settings.maxProteinG}g
          </div>
          <div className="mt-2 h-1.5 bg-[var(--color-border)] rounded-full overflow-hidden">
            <div
              className="h-full bg-red-500 rounded-full transition-all"
              style={{ width: `${Math.min((stats.proteinG / settings.maxProteinG) * 100, 100)}%` }}
            />
          </div>
        </div>
      </Card>

      {/* Fat Card */}
      <Card className="relative overflow-hidden">
        <div>
          <div className="flex items-center justify-between mb-1">
            <span className="text-[var(--color-text-secondary)] text-sm">FAT</span>
            <Droplet className="w-4 h-4 text-purple-500" />
          </div>
          <div className="text-2xl font-bold text-[var(--color-text-primary)]">
            {stats.fatG}
            <span className="text-sm font-normal text-[var(--color-text-secondary)] ml-1">g</span>
          </div>
          <div className="text-xs text-[var(--color-text-secondary)]">
            Max: {settings.maxFatG}g
          </div>
          <div className="mt-2 h-1.5 bg-[var(--color-border)] rounded-full overflow-hidden">
            <div
              className="h-full bg-purple-500 rounded-full transition-all"
              style={{ width: `${Math.min((stats.fatG / settings.maxFatG) * 100, 100)}%` }}
            />
          </div>
        </div>
      </Card>

      {/* Calories Card */}
      <Card className="relative overflow-hidden">
        <div>
          <div className="flex items-center justify-between mb-1">
            <span className="text-[var(--color-text-secondary)] text-sm">CALORIES</span>
            <Flame className="w-4 h-4 text-orange-500" />
          </div>
          <div className="text-2xl font-bold text-[var(--color-text-primary)]">
            {stats.calories}
          </div>
          <div className="text-xs text-[var(--color-text-secondary)]">
            Daily Total
          </div>
          <div className="mt-2 h-1.5 bg-[var(--color-border)] rounded-full overflow-hidden">
            <div
              className="h-full bg-orange-500 rounded-full transition-all"
              style={{ width: `${Math.min((stats.calories / 2000) * 100, 100)}%` }}
            />
          </div>
        </div>
      </Card>
    </div>
  );
}
