import { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight, Droplets, Droplet, Activity, Pill, Moon, Bot, Share2, Calendar, Loader2, AlertCircle, RefreshCw } from 'lucide-react';
import { Card } from '../ui/Card';
import { usePatient } from '../../context/PatientContext';
import { useFilter } from '../../context/FilterContext';
import type { Log, IntakeLog, OutputLog, VitalsLog, MedicationLog, SleepLog } from '../../types';
import { formatLogTime } from '../../utils/dateUtils';
import { ShareLogModal } from '../modals/ShareLogModal';

export function Logs() {
  const { logs, isLoading, error, refreshLogs } = usePatient();
  const { timeRange, setTimeRange } = useFilter();
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);

  // Logs are already filtered by time range in the context
  const filteredLogs = useMemo(() => {
    // Double-check filter in case logs span multiple days
    return logs.filter(log => {
      const logTime = new Date(log.loggedAt);
      return logTime >= timeRange.startTime && logTime <= timeRange.endTime;
    });
  }, [logs, timeRange]);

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

  // Format full date range for header
  const formatDateRange = () => {
    const startStr = timeRange.startTime.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
    const endStr = timeRange.endTime.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
    return `${startStr} to ${endStr}`;
  };

  const renderLogItem = (log: Log) => {
    switch (log.type) {
      case 'intake': {
        const intakeLog = log as IntakeLog;
        return (
          <div key={log.id} className="bg-[var(--color-surface-elevated)] rounded-lg p-4 border border-[var(--color-border)]">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-full bg-blue-500/20 flex items-center justify-center flex-shrink-0">
                <Droplets className="w-6 h-6 text-blue-500" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[var(--color-text-primary)] capitalize text-lg">
                    {intakeLog.itemName}
                  </span>
                  <span className="text-sm text-[var(--color-text-secondary)]">
                    {formatLogTime(log.loggedAt)}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-3 mt-2">
                  <span className="text-lg font-medium text-blue-500">
                    +{intakeLog.fluidMl}ml
                  </span>
                  {intakeLog.sodiumMg > 0 && (
                    <span className={`text-sm px-2 py-0.5 rounded-full ${intakeLog.sodiumMg > 500 ? 'bg-red-500/20 text-red-500' : 'bg-gray-500/20 text-[var(--color-text-secondary)]'}`}>
                      {intakeLog.sodiumMg}mg Na
                    </span>
                  )}
                  {intakeLog.proteinG > 0 && (
                    <span className="text-sm px-2 py-0.5 rounded-full bg-gray-500/20 text-[var(--color-text-secondary)]">
                      {intakeLog.proteinG}g protein
                    </span>
                  )}
                  {intakeLog.calories > 0 && (
                    <span className="text-sm px-2 py-0.5 rounded-full bg-gray-500/20 text-[var(--color-text-secondary)]">
                      {intakeLog.calories} cal
                    </span>
                  )}
                </div>
                {intakeLog.aiEstimated && (
                  <div className="flex items-center gap-1 mt-2">
                    <Bot className="w-3 h-3 text-blue-500" />
                    <span className="text-xs text-blue-500 italic">
                      *AI estimated values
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
          <div key={log.id} className="bg-[var(--color-surface-elevated)] rounded-lg p-4 border border-[var(--color-border)]">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-full bg-red-500/20 flex items-center justify-center flex-shrink-0">
                <Droplet className="w-6 h-6 text-red-500" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[var(--color-text-primary)] text-lg">
                    {outputTypeLabels[outputLog.outputType] || outputLog.outputType}
                  </span>
                  <span className="text-sm text-[var(--color-text-secondary)]">
                    {formatLogTime(log.loggedAt)}
                  </span>
                </div>
                <div className="text-lg font-medium text-red-500 mt-2">
                  -{outputLog.volumeMl}ml
                </div>
                {outputLog.notes && (
                  <p className="text-sm text-[var(--color-text-secondary)] mt-2">{outputLog.notes}</p>
                )}
              </div>
            </div>
          </div>
        );
      }
      case 'vitals': {
        const vitalsLog = log as VitalsLog;
        return (
          <div key={log.id} className="bg-[var(--color-surface-elevated)] rounded-lg p-4 border border-[var(--color-border)]">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-full bg-green-500/20 flex items-center justify-center flex-shrink-0">
                <Activity className="w-6 h-6 text-green-500" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[var(--color-text-primary)] text-lg">
                    Vitals Check
                  </span>
                  <span className="text-sm text-[var(--color-text-secondary)]">
                    {formatLogTime(log.loggedAt)}
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-3">
                  {vitalsLog.weightKg && (
                    <div className="bg-green-500/10 rounded-lg p-2 text-center">
                      <span className="text-lg font-semibold text-green-600">{vitalsLog.weightKg} kg</span>
                      <p className="text-xs text-[var(--color-text-secondary)]">Weight</p>
                    </div>
                  )}
                  {vitalsLog.bloodPressureSystolic && vitalsLog.bloodPressureDiastolic && (
                    <div className={`rounded-lg p-2 text-center ${vitalsLog.bloodPressureSystolic > 140 ? 'bg-red-500/10' : 'bg-gray-500/10'}`}>
                      <span className={`text-lg font-semibold ${vitalsLog.bloodPressureSystolic > 140 ? 'text-red-500' : 'text-[var(--color-text-primary)]'}`}>
                        {vitalsLog.bloodPressureSystolic}/{vitalsLog.bloodPressureDiastolic}
                      </span>
                      <p className="text-xs text-[var(--color-text-secondary)]">Blood Pressure</p>
                    </div>
                  )}
                  {vitalsLog.heartRate && (
                    <div className={`rounded-lg p-2 text-center ${vitalsLog.heartRate > 100 ? 'bg-red-500/10' : 'bg-gray-500/10'}`}>
                      <span className={`text-lg font-semibold ${vitalsLog.heartRate > 100 ? 'text-red-500' : 'text-[var(--color-text-primary)]'}`}>
                        {vitalsLog.heartRate} bpm
                      </span>
                      <p className="text-xs text-[var(--color-text-secondary)]">Heart Rate</p>
                    </div>
                  )}
                  {vitalsLog.o2Saturation && (
                    <div className={`rounded-lg p-2 text-center ${vitalsLog.o2Saturation < 95 ? 'bg-red-500/10' : 'bg-gray-500/10'}`}>
                      <span className={`text-lg font-semibold ${vitalsLog.o2Saturation < 95 ? 'text-red-500' : 'text-[var(--color-text-primary)]'}`}>
                        {vitalsLog.o2Saturation}%
                      </span>
                      <p className="text-xs text-[var(--color-text-secondary)]">SpO2</p>
                    </div>
                  )}
                </div>
                {(vitalsLog.leftCalfCm || vitalsLog.rightCalfCm || vitalsLog.leftThighCm || vitalsLog.rightThighCm) && (
                  <div className="mt-3 p-3 bg-amber-500/10 rounded-lg">
                    <p className="text-xs text-amber-600 font-medium mb-2">Edema Measurements</p>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      {(vitalsLog.leftCalfCm || vitalsLog.rightCalfCm) && (
                        <div className="text-[var(--color-text-secondary)]">
                          Calf: L {vitalsLog.leftCalfCm ?? '-'} / R {vitalsLog.rightCalfCm ?? '-'} cm
                        </div>
                      )}
                      {(vitalsLog.leftThighCm || vitalsLog.rightThighCm) && (
                        <div className="text-[var(--color-text-secondary)]">
                          Thigh: L {vitalsLog.leftThighCm ?? '-'} / R {vitalsLog.rightThighCm ?? '-'} cm
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      }
      case 'medication': {
        const medLog = log as MedicationLog;
        return (
          <div key={log.id} className="bg-[var(--color-surface-elevated)] rounded-lg p-4 border border-[var(--color-border)]">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-full bg-purple-500/20 flex items-center justify-center flex-shrink-0">
                <Pill className="w-6 h-6 text-purple-500" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[var(--color-text-primary)] text-lg">
                    {medLog.medicationName}
                  </span>
                  <span className="text-sm text-[var(--color-text-secondary)]">
                    {formatLogTime(log.loggedAt)}
                  </span>
                </div>
                {medLog.dosage && (
                  <div className="text-lg font-medium text-purple-500 mt-2">
                    {medLog.dosage}
                  </div>
                )}
                {medLog.notes && (
                  <p className="text-sm text-[var(--color-text-secondary)] mt-2">{medLog.notes}</p>
                )}
              </div>
            </div>
          </div>
        );
      }
      case 'sleep': {
        const sleepLog = log as SleepLog;
        return (
          <div key={log.id} className="bg-[var(--color-surface-elevated)] rounded-lg p-4 border border-[var(--color-border)]">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-full bg-indigo-500/20 flex items-center justify-center flex-shrink-0">
                <Moon className="w-6 h-6 text-indigo-500" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[var(--color-text-primary)] text-lg">
                    Sleep Logged
                  </span>
                  <span className="text-sm text-[var(--color-text-secondary)]">
                    {formatLogTime(log.loggedAt)}
                  </span>
                </div>
                <div className="flex items-center gap-3 mt-2">
                  <span className="text-lg font-medium text-indigo-500">{sleepLog.durationHours} hours</span>
                  {sleepLog.quality && (
                    <span className="text-sm px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-500 capitalize">
                      {sleepLog.quality}
                    </span>
                  )}
                </div>
                {sleepLog.notes && (
                  <p className="text-sm text-[var(--color-text-secondary)] mt-2">{sleepLog.notes}</p>
                )}
              </div>
            </div>
          </div>
        );
      }
      default:
        return null;
    }
  };

  // Error state
  if (error) {
    return (
      <div className="space-y-6">
        <Card className="flex flex-col items-center justify-center py-16">
          <AlertCircle className="w-12 h-12 text-red-500 mb-4" />
          <p className="text-lg font-medium text-[var(--color-text-primary)] mb-2">Failed to load logs</p>
          <p className="text-[var(--color-text-secondary)] mb-4">{error.message}</p>
          <button
            onClick={refreshLogs}
            className="flex items-center gap-2 px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-lg transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            Retry
          </button>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card padding="none">
        <div className="p-4 border-b border-[var(--color-border)]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-[var(--color-text-primary)]">Daily History</h1>
              <div className="flex items-center gap-2 text-[var(--color-text-secondary)] mt-1">
                <Calendar className="w-4 h-4" />
                <span className="text-sm">Showing records from: {formatDateRange()}</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {/* Refresh Button */}
              <button
                onClick={refreshLogs}
                disabled={isLoading}
                className="p-2 hover:bg-[var(--color-surface-elevated)] rounded-lg transition-colors disabled:opacity-50"
                title="Refresh logs"
              >
                <RefreshCw className={`w-5 h-5 text-[var(--color-text-secondary)] ${isLoading ? 'animate-spin' : ''}`} />
              </button>

              {/* Share Button */}
              <button
                onClick={() => setIsShareModalOpen(true)}
                className="flex items-center gap-1.5 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white text-sm font-medium rounded-lg transition-colors"
                title="Share Log"
              >
                <Share2 className="w-4 h-4" />
                Share
              </button>

              {/* Date Navigator */}
              <div className="flex items-center gap-2 bg-[var(--color-surface)] rounded-lg p-1">
                <button
                  onClick={goToPreviousDay}
                  className="p-2 hover:bg-[var(--color-surface-elevated)] rounded transition-colors"
                >
                  <ChevronLeft className="w-5 h-5 text-[var(--color-text-secondary)]" />
                </button>
                <span className="text-sm font-medium text-[var(--color-text-primary)] min-w-[100px] text-center">
                  {timeRange.startTime.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </span>
                <button
                  onClick={goToNextDay}
                  className="p-2 hover:bg-[var(--color-surface-elevated)] rounded transition-colors"
                >
                  <ChevronRight className="w-5 h-5 text-[var(--color-text-secondary)]" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-4 divide-x divide-[var(--color-border)] bg-[var(--color-surface)]">
          <div className="p-4 text-center">
            <p className="text-2xl font-bold text-blue-500">{filteredLogs.filter(l => l.type === 'intake').length}</p>
            <p className="text-xs text-[var(--color-text-secondary)]">Intake</p>
          </div>
          <div className="p-4 text-center">
            <p className="text-2xl font-bold text-red-500">{filteredLogs.filter(l => l.type === 'output').length}</p>
            <p className="text-xs text-[var(--color-text-secondary)]">Output</p>
          </div>
          <div className="p-4 text-center">
            <p className="text-2xl font-bold text-green-500">{filteredLogs.filter(l => l.type === 'vitals').length}</p>
            <p className="text-xs text-[var(--color-text-secondary)]">Vitals</p>
          </div>
          <div className="p-4 text-center">
            <p className="text-2xl font-bold text-purple-500">{filteredLogs.filter(l => l.type === 'medication').length}</p>
            <p className="text-xs text-[var(--color-text-secondary)]">Meds</p>
          </div>
        </div>
      </Card>

      {/* Log Content */}
      {isLoading ? (
        <Card className="flex flex-col items-center justify-center py-16">
          <Loader2 className="w-8 h-8 text-orange-500 animate-spin mb-4" />
          <p className="text-[var(--color-text-secondary)]">Loading logs...</p>
        </Card>
      ) : filteredLogs.length > 0 ? (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-semibold uppercase text-orange-500 flex items-center gap-2">
              <span>ALL RECORDS</span>
              <span className="bg-orange-500 text-white text-xs px-2 py-0.5 rounded-full">
                {filteredLogs.length}
              </span>
            </h4>
          </div>
          {filteredLogs.map(renderLogItem)}
        </div>
      ) : (
        <Card className="py-16 text-center">
          <div className="w-20 h-20 rounded-full bg-[var(--color-surface)] flex items-center justify-center mx-auto mb-4">
            <Droplets className="w-10 h-10 text-[var(--color-text-secondary)]" />
          </div>
          <p className="text-lg font-medium text-[var(--color-text-primary)]">No logs recorded</p>
          <p className="text-[var(--color-text-secondary)] mt-1">
            No entries found for the selected date range.
          </p>
        </Card>
      )}

      {/* Share Modal */}
      <ShareLogModal
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
      />
    </div>
  );
}
