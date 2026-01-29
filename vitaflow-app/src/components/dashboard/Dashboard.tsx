import { AddEntryPanel } from './AddEntryPanel';
import { LogPanel } from './LogPanel';
import { StatsCards } from './StatsCards';
import { FluidAllowanceWidget } from './FluidAllowanceWidget';
import { DailyAffirmationWidget } from './DailyAffirmationWidget';

export function Dashboard() {
  return (
    <div className="space-y-6">
      {/* Entry and Log Panels - Left panel 45%, Right panel 55% */}
      <div className="grid grid-cols-1 lg:grid-cols-[45fr_55fr] gap-6">
        <AddEntryPanel />
        <LogPanel />
      </div>

      {/* Stats Cards */}
      <StatsCards />

      {/* Bottom Widgets - Fluid Allowance & Daily Affirmation */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <FluidAllowanceWidget />
        <DailyAffirmationWidget />
      </div>
    </div>
  );
}
