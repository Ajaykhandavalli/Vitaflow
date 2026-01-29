import { useState, useEffect } from 'react';
import { Clock, Check } from 'lucide-react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { useFilter } from '../../context/FilterContext';
import { usePatient } from '../../context/PatientContext';
import { formatDateTimeLocal, parseDateTimeLocal } from '../../utils/dateUtils';

interface TimeRangeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function TimeRangeModal({ isOpen, onClose }: TimeRangeModalProps) {
  const { timeRange, setTimeRange, resetToToday } = useFilter();
  const { settings } = usePatient();

  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');

  useEffect(() => {
    if (isOpen) {
      setStartTime(formatDateTimeLocal(timeRange.startTime));
      setEndTime(formatDateTimeLocal(timeRange.endTime));
    }
  }, [isOpen, timeRange]);

  const handleApply = () => {
    setTimeRange({
      startTime: parseDateTimeLocal(startTime),
      endTime: parseDateTimeLocal(endTime)
    });
    onClose();
  };

  const handleReset = () => {
    resetToToday(settings.dayStartHour);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Time Range"
      icon={<Clock className="w-5 h-5" />}
    >
      <div className="space-y-4">
        <Input
          label="Start Time"
          type="datetime-local"
          value={startTime}
          onChange={(e) => setStartTime(e.target.value)}
        />

        <Input
          label="End Time"
          type="datetime-local"
          value={endTime}
          onChange={(e) => setEndTime(e.target.value)}
        />

        <div className="pt-4 space-y-3">
          <Button
            variant="primary"
            fullWidth
            onClick={handleApply}
            icon={<Check className="w-4 h-4" />}
          >
            Apply Filter
          </Button>

          <button
            onClick={handleReset}
            className="w-full text-center text-sm text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors"
          >
            Reset to Today
          </button>
        </div>
      </div>
    </Modal>
  );
}
