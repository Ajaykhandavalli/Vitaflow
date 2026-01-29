import { useState } from 'react';
import { Mic, Sparkles } from 'lucide-react';
import { Button } from '../../ui/Button';

export function AIVoiceTab() {
  const [text, setText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const handleDictate = () => {
    // Future: Implement speech-to-text
    console.log('Dictate pressed');
  };

  const handleProcess = async () => {
    if (!text.trim()) return;

    setIsProcessing(true);
    // Future: Send to AI processing endpoint
    console.log('Processing:', text);

    // Simulate processing delay
    setTimeout(() => {
      setIsProcessing(false);
      setText('');
    }, 1000);
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-[var(--color-text-secondary)]">
        Describe your activity. The AI will categorize fluids, sodium, medications, and vitals automatically.
      </p>

      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="e.g. 'Ate a tuna sandwich, drank 300ml water. BP 120/80, weight 70.5kg.'"
        rows={4}
        className="w-full px-4 py-3 bg-[var(--color-input-bg)] border border-[var(--color-input-border)] rounded-lg text-[var(--color-text-primary)] placeholder:text-[var(--color-text-secondary)] focus:outline-none focus:ring-2 focus:ring-orange-500 resize-none"
      />

      <div className="flex gap-3">
        <Button
          variant="secondary"
          onClick={handleDictate}
          icon={<Mic className="w-4 h-4" />}
          className="flex-1"
        >
          Dictate
        </Button>
        <Button
          variant="primary"
          onClick={handleProcess}
          disabled={!text.trim() || isProcessing}
          icon={<Sparkles className="w-4 h-4" />}
          className="flex-1"
        >
          {isProcessing ? 'Processing...' : 'Process'}
        </Button>
      </div>
    </div>
  );
}
