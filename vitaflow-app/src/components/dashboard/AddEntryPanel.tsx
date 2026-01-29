import { useState } from 'react';
import { Mic, Utensils, Droplet, Activity, Pill, Moon } from 'lucide-react';
import { Card } from '../ui/Card';
import type { EntryTab } from '../../types';
import { AIVoiceTab } from './tabs/AIVoiceTab';
import { IntakeTab } from './tabs/IntakeTab';
import { OutputTab } from './tabs/OutputTab';
import { VitalsTab } from './tabs/VitalsTab';
import { MedsTab } from './tabs/MedsTab';
import { SleepTab } from './tabs/SleepTab';

const tabs: { id: EntryTab; label: string; icon: React.ReactNode }[] = [
  { id: 'ai-voice', label: 'AI VOICE', icon: <Mic className="w-4 h-4" /> },
  { id: 'intake', label: 'INTAKE', icon: <Utensils className="w-4 h-4" /> },
  { id: 'output', label: 'OUTPUT', icon: <Droplet className="w-4 h-4" /> },
  { id: 'vitals', label: 'VITALS', icon: <Activity className="w-4 h-4" /> },
  { id: 'meds', label: 'MEDS', icon: <Pill className="w-4 h-4" /> },
  { id: 'sleep', label: 'SLEEP', icon: <Moon className="w-4 h-4" /> },
];

export function AddEntryPanel() {
  const [activeTab, setActiveTab] = useState<EntryTab>('ai-voice');

  const renderTabContent = () => {
    switch (activeTab) {
      case 'ai-voice':
        return <AIVoiceTab />;
      case 'intake':
        return <IntakeTab />;
      case 'output':
        return <OutputTab />;
      case 'vitals':
        return <VitalsTab />;
      case 'meds':
        return <MedsTab />;
      case 'sleep':
        return <SleepTab />;
      default:
        return null;
    }
  };

  return (
    <Card padding="none" className="h-full">
      <div className="p-4 border-b border-[var(--color-border)]">
        <h3 className="font-semibold text-[var(--color-text-primary)]">Add New Entry</h3>
      </div>

      {/* Tab Navigation */}
      <div className="flex border-b border-[var(--color-border)] overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`
              flex flex-col items-center gap-1 px-4 py-3 min-w-[70px] text-xs font-medium transition-all
              ${activeTab === tab.id
                ? 'text-blue-500 border-b-2 border-blue-500 bg-blue-500/5'
                : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-surface)]'
              }
            `}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="p-4">
        {renderTabContent()}
      </div>
    </Card>
  );
}
