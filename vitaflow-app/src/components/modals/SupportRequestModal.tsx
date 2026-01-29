import { useState } from 'react';
import { HelpCircle, Send, Loader2, AlertCircle, CheckCircle2, Bug, Lightbulb, MessageSquare, ShieldAlert } from 'lucide-react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { useAuth } from '../../context/AuthContext';

interface SupportRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const categories = [
  { id: 'bug', label: 'Bug Report', icon: Bug, color: 'text-red-500 bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800' },
  { id: 'feature', label: 'Feature Request', icon: Lightbulb, color: 'text-amber-500 bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800' },
  { id: 'question', label: 'General Question', icon: MessageSquare, color: 'text-blue-500 bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800' },
  { id: 'account', label: 'Account Issue', icon: ShieldAlert, color: 'text-purple-500 bg-purple-50 dark:bg-purple-900/20 border-purple-200 dark:border-purple-800' },
];

export function SupportRequestModal({ isOpen, onClose }: SupportRequestModalProps) {
  const { user, patient } = useAuth();

  const [category, setCategory] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const resetForm = () => {
    setCategory(null);
    setTitle('');
    setDescription('');
    setError(null);
    setSent(false);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleSubmit = async () => {
    if (!category) {
      setError('Please select a category');
      return;
    }
    if (!title.trim()) {
      setError('Please enter a title');
      return;
    }
    if (!description.trim()) {
      setError('Please enter a description');
      return;
    }

    setIsSending(true);
    setError(null);

    const categoryLabel = categories.find(c => c.id === category)?.label || category;
    const userName = patient?.name || 'Unknown User';
    const userEmail = user?.email || 'Unknown Email';

    const subject = encodeURIComponent(`VITAFLOW APP - Support Request - ${categoryLabel}: ${title}`);
    const body = encodeURIComponent(
      `Category: ${categoryLabel}\n` +
      `Title: ${title}\n\n` +
      `Description:\n${description}\n\n` +
      `---\n` +
      `User: ${userName}\n` +
      `Email: ${userEmail}\n` +
      `Date: ${new Date().toLocaleString()}`
    );

    // Open mailto link
    window.location.href = `mailto:team@5dwebstudio.com?subject=${subject}&body=${body}`;

    // Show success after a brief delay
    setTimeout(() => {
      setIsSending(false);
      setSent(true);
    }, 500);
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Request Support" icon={<HelpCircle className="w-5 h-5" />}>
      {sent ? (
        <div className="text-center py-6">
          <div className="w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-8 h-8 text-green-600 dark:text-green-400" />
          </div>
          <h3 className="text-lg font-semibold text-[var(--color-text-primary)] mb-2">
            Request Submitted!
          </h3>
          <p className="text-sm text-[var(--color-text-secondary)] mb-6">
            Your email client should have opened with the support request. If it didn't, please email team@5dwebstudio.com directly.
          </p>
          <Button variant="primary" className="w-full" onClick={handleClose}>
            Done
          </Button>
        </div>
      ) : (
        <div className="space-y-5 max-h-[70vh] overflow-y-auto">
          {/* Category Selection - Dropdown on mobile, grid on desktop */}
          <div>
            <label className="block text-xs font-medium text-[var(--color-text-secondary)] uppercase tracking-wide mb-2">
              What can we help with?
            </label>
            {/* Mobile: Dropdown */}
            <div className="md:hidden">
              <select
                value={category || ''}
                onChange={(e) => { setCategory(e.target.value || null); setError(null); }}
                className="w-full px-3 py-2.5 bg-[var(--color-input-bg)] border border-[var(--color-input-border)] rounded-lg text-[var(--color-text-primary)] focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm"
              >
                <option value="">Select a category...</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>{cat.label}</option>
                ))}
              </select>
            </div>
            {/* Desktop: Grid buttons */}
            <div className="hidden md:grid grid-cols-2 gap-2">
              {categories.map((cat) => {
                const Icon = cat.icon;
                const isSelected = category === cat.id;
                return (
                  <button
                    key={cat.id}
                    onClick={() => { setCategory(cat.id); setError(null); }}
                    className={`flex items-center gap-2 p-3 rounded-lg border text-sm font-medium transition-all ${
                      isSelected
                        ? cat.color + ' border-current ring-2 ring-current/20'
                        : 'border-[var(--color-border)] text-[var(--color-text-secondary)] hover:bg-[var(--color-surface)]'
                    }`}
                  >
                    <Icon className="w-4 h-4 flex-shrink-0" />
                    <span className="truncate">{cat.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Title */}
          <Input
            label="Title"
            type="text"
            value={title}
            onChange={(e) => { setTitle(e.target.value); setError(null); }}
            placeholder="Brief summary of your issue"
          />

          {/* Description */}
          <div>
            <label className="block text-xs font-medium text-[var(--color-text-secondary)] uppercase tracking-wide mb-1.5">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => { setDescription(e.target.value); setError(null); }}
              placeholder="Please describe your issue in detail. Include steps to reproduce if reporting a bug."
              rows={4}
              className="w-full px-3 py-2.5 bg-[var(--color-input-bg)] border border-[var(--color-input-border)] rounded-lg text-[var(--color-text-primary)] placeholder:text-[var(--color-text-secondary)] focus:outline-none focus:ring-2 focus:ring-orange-500 resize-none text-sm"
            />
          </div>

          {/* Error */}
          {error && (
            <div className="flex items-center gap-2 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-red-700 dark:text-red-400 text-sm">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Submit */}
          <Button
            variant="primary"
            className="w-full"
            onClick={handleSubmit}
            disabled={isSending}
            icon={isSending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          >
            {isSending ? 'Sending...' : 'Submit Request'}
          </Button>

          <p className="text-xs text-[var(--color-text-secondary)] text-center">
            Your request will be sent to our support team at team@5dwebstudio.com
          </p>
        </div>
      )}
    </Modal>
  );
}
