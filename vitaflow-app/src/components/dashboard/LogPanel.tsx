import { useState } from 'react';
import { ChevronLeft, ChevronRight, Droplets, Droplet, Activity, Pill, Moon, Bot, Share2 } from 'lucide-react';
import { Card } from '../ui/Card';
import { usePatient } from '../../context/PatientContext';
import { useFilter } from '../../context/FilterContext';
import type { Log, IntakeLog, OutputLog, VitalsLog, MedicationLog, SleepLog } from '../../types';
import { formatLogTime } from '../../utils/dateUtils';
import { ShareLogModal } from '../modals/ShareLogModal';

export function LogPanel() {
  const { logs } = usePatient();
  const { timeRange, setTimeRange } = useFilter();
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);

  // Filter logs by time range
  const filteredLogs = logs.filter(log => {
    const logTime = new Date(log.loggedAt);
    return logTime >= timeRange.startTime && logTime <= timeRange.endTime;
  });

  // Navigate to previous day
  const goToPreviousDay = () => {
    const newStart = new Date(timeRange.startTime);
    newStart.setDate(newStart.getDate() - 1);
    const newEnd = new Date(timeRange.endTime);
    newEnd.setDate(newEnd.getDate() - 1);
    setTimeRange({ startTime: newStart, endTime: newEnd });
  };

  // Navigate to next day
  const goToNextDay = () => {
    const newStart = new Date(timeRange.startTime);
    newStart.setDate(newStart.getDate() + 1);
    const newEnd = new Date(timeRange.endTime);
    newEnd.setDate(newEnd.getDate() + 1);
    setTimeRange({ startTime: newStart, endTime: newEnd });
  };

  // Format date for display
  const formatDateDisplay = () => {
    const today = new Date();
    const isToday = timeRange.startTime.toDateString() === today.toDateString();

    if (isToday) {
      return 'Today';
    }

    return timeRange.startTime.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatTimeDisplay = () => {
    const start = timeRange.startTime.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
    const end = timeRange.endTime.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
    return `${start} - ${end}`;
  };

  const renderLogItem = (log: Log) => {
    switch (log.type) {
      case 'intake': {
        const intakeLog = log as IntakeLog;
        return (
          <div key={log.id} className="bg-[var(--color-surface-elevated)] rounded-lg p-3 mb-2 border border-[var(--color-border)]">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center flex-shrink-0">
                <Droplets className="w-5 h-5 text-blue-500" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-[var(--color-text-primary)] capitalize">
                    {intakeLog.itemName}
                  </span>
                  <span className="text-xs text-[var(--color-text-secondary)]">
                    {formatLogTime(log.loggedAt)}
                  </span>
                </div>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-sm font-medium text-blue-500">
                    +{intakeLog.fluidMl}ml
                  </span>
                  {intakeLog.sodiumMg > 0 && (
                    <span className={`text-sm ${intakeLog.sodiumMg > 500 ? 'text-red-500' : 'text-[var(--color-text-secondary)]'}`}>
                      {intakeLog.sodiumMg}mg Na
                    </span>
                  )}
                </div>
                {intakeLog.aiEstimated && (
                  <div className="flex items-center gap-1 mt-2">
                    <Bot className="w-3 h-3 text-blue-500" />
                    <span className="text-xs text-blue-500 italic">
                      *AI estimated values: {intakeLog.itemName}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      }
      case 'output': {
        const outputLog = log as OutputLog;
        const outputTypeLabels: Record<string, string> = {
          'urine': 'Urine Void',
          'bowel': 'Bowel Movement',
          'emesis': 'Emesis / Vomit',
          'sweat': 'Excessive Sweat',
          'other': 'Other Output'
        };
        return (
          <div key={log.id} className="bg-[var(--color-surface-elevated)] rounded-lg p-3 mb-2 border border-[var(--color-border)]">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-red-500/20 flex items-center justify-center flex-shrink-0">
                <Droplet className="w-5 h-5 text-red-500" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-[var(--color-text-primary)]">
                    {outputTypeLabels[outputLog.outputType] || outputLog.outputType}
                  </span>
                  <span className="text-xs text-[var(--color-text-secondary)]">
                    {formatLogTime(log.loggedAt)}
                  </span>
                </div>
                <div className="text-sm font-medium text-red-500 mt-1">
                  -{outputLog.volumeMl}ml
                </div>
              </div>
            </div>
          </div>
        );
      }
      case 'vitals': {
        const vitalsLog = log as VitalsLog;
        return (
          <div key={log.id} className="bg-[var(--color-surface-elevated)] rounded-lg p-3 mb-2 border border-[var(--color-border)]">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-green-500/20 flex items-center justify-center flex-shrink-0">
                <Activity className="w-5 h-5 text-green-500" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-[var(--color-text-primary)]">
                    Vitals Check
                  </span>
                  <span className="text-xs text-[var(--color-text-secondary)]">
                    {formatLogTime(log.loggedAt)}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2 mt-1 text-sm">
                  {vitalsLog.weightKg && (
                    <span className="text-green-600">{vitalsLog.weightKg}kg</span>
                  )}
                  {vitalsLog.bloodPressureSystolic && vitalsLog.bloodPressureDiastolic && (
                    <span className={vitalsLog.bloodPressureSystolic > 140 ? 'text-red-500' : 'text-[var(--color-text-secondary)]'}>
                      BP {vitalsLog.bloodPressureSystolic}/{vitalsLog.bloodPressureDiastolic}
                    </span>
                  )}
                  {vitalsLog.heartRate && (
                    <span className={vitalsLog.heartRate > 100 ? 'text-red-500' : 'text-[var(--color-text-secondary)]'}>
                      {vitalsLog.heartRate} bpm
                    </span>
                  )}
                  {vitalsLog.o2Saturation && (
                    <span className={vitalsLog.o2Saturation < 95 ? 'text-red-500' : 'text-[var(--color-text-secondary)]'}>
                      SpO2 {vitalsLog.o2Saturation}%
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      }
      case 'medication': {
        const medLog = log as MedicationLog;
        return (
          <div key={log.id} className="bg-[var(--color-surface-elevated)] rounded-lg p-3 mb-2 border border-[var(--color-border)]">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-purple-500/20 flex items-center justify-center flex-shrink-0">
                <Pill className="w-5 h-5 text-purple-500" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-[var(--color-text-primary)]">
                    {medLog.medicationName}
                  </span>
                  <span className="text-xs text-[var(--color-text-secondary)]">
                    {formatLogTime(log.loggedAt)}
                  </span>
                </div>
                {medLog.dosage && (
                  <div className="text-sm text-purple-500 mt-1">
                    {medLog.dosage}
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      }
      case 'sleep': {
        const sleepLog = log as SleepLog;
        return (
          <div key={log.id} className="bg-[var(--color-surface-elevated)] rounded-lg p-3 mb-2 border border-[var(--color-border)]">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-indigo-500/20 flex items-center justify-center flex-shrink-0">
                <Moon className="w-5 h-5 text-indigo-500" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-[var(--color-text-primary)]">
                    Sleep Logged
                  </span>
                  <span className="text-xs text-[var(--color-text-secondary)]">
                    {formatLogTime(log.loggedAt)}
                  </span>
                </div>
                <div className="flex items-center gap-2 mt-1 text-sm">
                  <span className="text-indigo-500 font-medium">{sleepLog.durationHours}h</span>
                  {sleepLog.quality && (
                    <span className="text-[var(--color-text-secondary)] capitalize">
                      ({sleepLog.quality})
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      }
      default:
        return null;
    }
  };

  return (
    <Card padding="none" className="h-full flex flex-col">
      {/* Header with date navigator and Share button */}
      <div className="p-4 border-b border-[var(--color-border)]">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-[var(--color-text-primary)]">
            Log <span className="text-[var(--color-text-secondary)]">({filteredLogs.length})</span>
          </h3>
          <div className="flex items-center gap-3">
            {/* Share Button */}
            <button
              onClick={() => setIsShareModalOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-500 hover:bg-blue-600 text-white text-sm font-medium rounded-lg transition-colors"
              title="Share Log"
            >
              <Share2 className="w-4 h-4" />
              Share
            </button>
            {/* Date Navigator */}
            <div className="flex items-center gap-2">
              <button
                onClick={goToPreviousDay}
                className="p-1 hover:bg-[var(--color-surface)] rounded transition-colors"
              >
                <ChevronLeft className="w-4 h-4 text-[var(--color-text-secondary)]" />
              </button>
              <span className="text-sm font-medium text-[var(--color-text-primary)] min-w-[80px] text-center">
                {formatDateDisplay()}
              </span>
              <button
                onClick={goToNextDay}
                className="p-1 hover:bg-[var(--color-surface)] rounded transition-colors"
              >
                <ChevronRight className="w-4 h-4 text-[var(--color-text-secondary)]" />
              </button>
            </div>
          </div>
        </div>
        <div className="text-xs text-[var(--color-text-secondary)] mt-1">
          {formatTimeDisplay()}
        </div>
      </div>

      {/* Log Content */}
      <div className="flex-1 overflow-y-auto p-4">
        {filteredLogs.length > 0 ? (
          <div>
            <h4 className="text-xs font-semibold uppercase text-orange-500 mb-3 flex items-center justify-between">
              <span>DAILY HISTORY</span>
              <span className="bg-orange-500 text-white text-xs px-2 py-0.5 rounded-full">
                {filteredLogs.length} RECORDS
              </span>
            </h4>
            {filteredLogs.map(renderLogItem)}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="w-16 h-16 rounded-full bg-[var(--color-surface)] flex items-center justify-center mb-4">
              <Droplets className="w-8 h-8 text-[var(--color-text-secondary)]" />
            </div>
            <p className="text-[var(--color-text-secondary)]">
              No logs recorded for this day yet.
            </p>
          </div>
        )}
      </div>

      {/* Share Modal */}
      <ShareLogModal
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
      />
    </Card>
  );
}
