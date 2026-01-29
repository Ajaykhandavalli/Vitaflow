import { useState, useEffect, useCallback } from 'react';
import { Copy, FileText, Check, QrCode, Mail, RefreshCw, AlertCircle, Link2 } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { Modal } from '../ui/Modal';
import { usePatient } from '../../context/PatientContext';
import { useFilter } from '../../context/FilterContext';
import { downloadPDFReport, openEmailClient } from '../../utils/pdfGenerator';
import { createShareTokenDirect, getShareUrl } from '../../services/shareService';

interface ShareLogModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ShareLogModal({ isOpen, onClose }: ShareLogModalProps) {
  const { patient, settings, stats, logs } = usePatient();
  const { timeRange } = useFilter();
  const [copied, setCopied] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isCreatingLink, setIsCreatingLink] = useState(false);
  const [shareToken, setShareToken] = useState<string | null>(null);
  const [shareError, setShareError] = useState<string | null>(null);
  const [expiresAt, setExpiresAt] = useState<string | null>(null);

  // Generate the share URL from the token
  const shareUrl = shareToken ? getShareUrl(shareToken) : '';

  // Filter logs by time range
  const filteredLogs = logs.filter(log => {
    const logTime = new Date(log.loggedAt);
    return logTime >= timeRange.startTime && logTime <= timeRange.endTime;
  });

  // Create share link when modal opens or when user clicks generate
  const createShareLink = useCallback(async () => {
    // Don't create if patient ID is a mock/local ID
    if (!patient.id || patient.id === '1') {
      setShareError('Please sign in to create shareable links');
      return;
    }

    setIsCreatingLink(true);
    setShareError(null);

    try {
      const result = await createShareTokenDirect({
        patientId: patient.id,
        startTime: timeRange.startTime,
        endTime: timeRange.endTime,
        expiresHours: 168 // 7 days
      });

      if (result.success && result.token) {
        setShareToken(result.token);
        setExpiresAt(result.expiresAt || null);
      } else {
        setShareError(result.error || 'Failed to create share link');
      }
    } catch (err) {
      setShareError(err instanceof Error ? err.message : 'Failed to create share link');
    } finally {
      setIsCreatingLink(false);
    }
  }, [patient.id, timeRange.startTime, timeRange.endTime]);

  // Reset state when modal closes
  useEffect(() => {
    if (!isOpen) {
      setShareToken(null);
      setShareError(null);
      setExpiresAt(null);
      setCopied(false);
    }
  }, [isOpen]);

  const handleCopyUrl = async () => {
    if (!shareUrl) {
      // Generate link first if not available
      await createShareLink();
      return;
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const handleGeneratePDF = async () => {
    setIsGenerating(true);

    try {
      // Small delay for UI feedback
      await new Promise(resolve => setTimeout(resolve, 300));

      // Download the PDF
      downloadPDFReport({
        patient,
        settings,
        stats,
        logs: filteredLogs,
        startDate: timeRange.startTime,
        endDate: timeRange.endTime
      });

      // Open email client after PDF downloads
      setTimeout(() => {
        openEmailClient({
          patient,
          settings,
          stats,
          logs: filteredLogs,
          startDate: timeRange.startTime,
          endDate: timeRange.endTime
        });
      }, 500);
    } catch (err) {
      console.error('Failed to generate PDF:', err);
    } finally {
      setIsGenerating(false);
    }
  };

  const formatDateRange = () => {
    const start = timeRange.startTime.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit'
    });
    const end = timeRange.endTime.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit'
    });
    return `${start} - ${end}`;
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Share Log">
      <div className="space-y-6">
        {/* Subtitle */}
        <p className="text-sm text-[var(--color-text-secondary)]">
          Share your data for the selected shift or day.
        </p>

        {/* Main content - QR Code and Share Options */}
        <div className="flex flex-col sm:flex-row gap-6">
          {/* Left - QR Code */}
          <div className="flex-shrink-0">
            {shareUrl ? (
              <div className="w-32 h-32 bg-white rounded-lg p-2 flex items-center justify-center">
                <QRCodeSVG
                  value={shareUrl}
                  size={112}
                  level="M"
                  includeMargin={false}
                />
              </div>
            ) : (
              <div className="w-32 h-32 bg-[var(--color-input-bg)] border-2 border-dashed border-[var(--color-border)] rounded-lg flex flex-col items-center justify-center">
                <QrCode className="w-12 h-12 text-[var(--color-text-secondary)] mb-2" />
                <span className="text-xs text-[var(--color-text-secondary)] text-center px-2">
                  SCAN TO VIEW
                </span>
              </div>
            )}
          </div>

          {/* Right - Share Options */}
          <div className="flex-1 space-y-4">
            {/* URL with Copy / Generate Link */}
            <div>
              <label className="block text-xs font-medium text-[var(--color-text-secondary)] uppercase tracking-wide mb-1.5">
                Share Link
              </label>

              {/* Error state */}
              {shareError && (
                <div className="flex items-center gap-2 p-3 mb-2 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                  <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0" />
                  <span className="text-sm text-red-600 dark:text-red-400">{shareError}</span>
                </div>
              )}

              {/* Generate link button when no token exists */}
              {!shareToken && !isCreatingLink && (
                <button
                  onClick={createShareLink}
                  disabled={patient.id === '1'}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-[var(--color-input-bg)] border border-[var(--color-input-border)] hover:bg-[var(--color-border)] disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors"
                >
                  <Link2 className="w-4 h-4 text-[var(--color-text-secondary)]" />
                  <span className="text-sm font-medium text-[var(--color-text-primary)]">
                    {patient.id === '1' ? 'Sign in to create share link' : 'Generate Share Link'}
                  </span>
                </button>
              )}

              {/* Loading state */}
              {isCreatingLink && (
                <div className="flex items-center justify-center gap-2 px-4 py-3 bg-[var(--color-input-bg)] border border-[var(--color-input-border)] rounded-lg">
                  <RefreshCw className="w-4 h-4 text-[var(--color-text-secondary)] animate-spin" />
                  <span className="text-sm text-[var(--color-text-secondary)]">Creating share link...</span>
                </div>
              )}

              {/* Share URL input when token exists */}
              {shareToken && !isCreatingLink && (
                <>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      readOnly
                      value={shareUrl}
                      className="flex-1 px-3 py-2.5 bg-[var(--color-input-bg)] border border-[var(--color-input-border)] rounded-lg text-[var(--color-text-primary)] text-sm truncate"
                    />
                    <button
                      onClick={handleCopyUrl}
                      className="p-2.5 bg-[var(--color-input-bg)] border border-[var(--color-input-border)] hover:bg-[var(--color-border)] rounded-lg transition-colors"
                      title="Copy URL"
                    >
                      {copied ? (
                        <Check className="w-5 h-5 text-green-500" />
                      ) : (
                        <Copy className="w-5 h-5 text-[var(--color-text-secondary)]" />
                      )}
                    </button>
                    <button
                      onClick={createShareLink}
                      className="p-2.5 bg-[var(--color-input-bg)] border border-[var(--color-input-border)] hover:bg-[var(--color-border)] rounded-lg transition-colors"
                      title="Generate new link"
                    >
                      <RefreshCw className="w-5 h-5 text-[var(--color-text-secondary)]" />
                    </button>
                  </div>
                  {expiresAt && (
                    <p className="text-xs text-[var(--color-text-secondary)] mt-1">
                      Link expires: {new Date(expiresAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                        hour: 'numeric',
                        minute: '2-digit'
                      })}
                    </p>
                  )}
                </>
              )}
            </div>

            {/* Generate PDF & Email Button */}
            <button
              onClick={handleGeneratePDF}
              disabled={isGenerating}
              className="w-full flex items-center justify-center gap-3 px-4 py-4 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 disabled:from-blue-400 disabled:to-blue-500 text-white font-semibold rounded-lg transition-all shadow-lg hover:shadow-xl"
            >
              {isGenerating ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <FileText className="w-5 h-5" />
                  Generate PDF & Email
                  <Mail className="w-5 h-5" />
                </>
              )}
            </button>

            {/* Helper text */}
            <p className="text-xs text-[var(--color-text-secondary)] text-center">
              Includes log entries within selected time range.
            </p>
          </div>
        </div>

        {/* Current Range Info */}
        <div className="bg-[var(--color-input-bg)] border border-[var(--color-border)] rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-medium text-[var(--color-text-secondary)] uppercase tracking-wide">
                Selected Range
              </span>
              <p className="text-sm font-medium text-[var(--color-text-primary)] mt-1">
                {formatDateRange()}
              </p>
            </div>
            <div className="text-right">
              <span className="text-xs font-medium text-[var(--color-text-secondary)] uppercase tracking-wide">
                Entries
              </span>
              <p className="text-sm font-medium text-[var(--color-text-primary)] mt-1">
                {filteredLogs.length} log entries
              </p>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
}
