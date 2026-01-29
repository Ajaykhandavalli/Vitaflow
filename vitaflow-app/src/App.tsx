import { useState, useEffect } from 'react';
import { ThemeProvider } from './context/ThemeContext';
import { FilterProvider } from './context/FilterContext';
import { PatientProvider } from './context/PatientContext';
import { NavigationProvider, useNavigation } from './context/NavigationContext';
import { MainLayout } from './components/layout/MainLayout';
import { Dashboard } from './components/dashboard/Dashboard';
import { BuddyAI } from './components/views/BuddyAI';
import { Trends } from './components/views/Trends';
import { Logs } from './components/views/Logs';
import { SharedReportView } from './components/views/SharedReportView';

// Check if current URL is a share link
function getShareToken(): string | null {
  const path = window.location.pathname;
  const match = path.match(/^\/share\/([a-zA-Z0-9]+)$/);
  return match ? match[1] : null;
}

function AppContent() {
  const { activeNav } = useNavigation();

  const renderView = () => {
    switch (activeNav) {
      case 'dashboard':
        return <Dashboard />;
      case 'buddy-ai':
        return <BuddyAI />;
      case 'trends':
        return <Trends />;
      case 'logs':
        return <Logs />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <MainLayout>
      {renderView()}
    </MainLayout>
  );
}

function App() {
  const [shareToken, setShareToken] = useState<string | null>(null);
  const [isChecked, setIsChecked] = useState(false);

  useEffect(() => {
    // Check for share token in URL
    const token = getShareToken();
    setShareToken(token);
    setIsChecked(true);

    // Listen for popstate events (browser back/forward)
    const handlePopState = () => {
      setShareToken(getShareToken());
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Handle navigation back from shared report
  const handleBackFromShare = () => {
    window.history.pushState(null, '', '/');
    setShareToken(null);
  };

  // Show loading until we've checked the URL
  if (!isChecked) {
    return null;
  }

  // If we have a share token, show the shared report view
  if (shareToken) {
    return (
      <ThemeProvider>
        <SharedReportView token={shareToken} onBack={handleBackFromShare} />
      </ThemeProvider>
    );
  }

  // Normal app flow
  return (
    <ThemeProvider>
      <NavigationProvider>
        <FilterProvider>
          <PatientProvider>
            <AppContent />
          </PatientProvider>
        </FilterProvider>
      </NavigationProvider>
    </ThemeProvider>
  );
}

export default App;
