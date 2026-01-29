import { useState, useEffect } from 'react';
import { ThemeProvider } from './context/ThemeContext';
import { FilterProvider } from './context/FilterContext';
import { PatientProvider } from './context/PatientContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { NavigationProvider, useNavigation } from './context/NavigationContext';
import { MainLayout } from './components/layout/MainLayout';
import { Dashboard } from './components/dashboard/Dashboard';
import { BuddyAI } from './components/views/BuddyAI';
import { Trends } from './components/views/Trends';
import { Logs } from './components/views/Logs';
import { SharedReportView } from './components/views/SharedReportView';
import { AuthPage } from './components/auth/AuthPage';
import { OnboardingWizard } from './components/onboarding/OnboardingWizard';
import { Loader2 } from 'lucide-react';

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

// Loading screen component
function LoadingScreen() {
  return (
    <div className="min-h-screen bg-[var(--color-bg)] flex items-center justify-center">
      <div className="text-center">
        <Loader2 className="w-8 h-8 animate-spin text-orange-500 mx-auto mb-4" />
        <p className="text-[var(--color-text-secondary)]">Loading...</p>
      </div>
    </div>
  );
}

// Main app flow with authentication
function AuthenticatedApp() {
  const { isAuthenticated, isLoading: authLoading, patient } = useAuth();
  const [needsOnboarding, setNeedsOnboarding] = useState(false);
  const [onboardingComplete, setOnboardingComplete] = useState(false);

  // Check if user needs onboarding (new user without completed settings)
  useEffect(() => {
    if (isAuthenticated && patient) {
      // If patient exists but settings might need setup, we can check here
      // For now, we'll rely on the flag passed from AuthPage
      setOnboardingComplete(true);
    }
  }, [isAuthenticated, patient]);

  const handleAuthSuccess = (needsSetup: boolean) => {
    setNeedsOnboarding(needsSetup);
    if (!needsSetup) {
      setOnboardingComplete(true);
    }
  };

  const handleOnboardingComplete = () => {
    setNeedsOnboarding(false);
    setOnboardingComplete(true);
  };

  // Show loading while checking auth state
  if (authLoading) {
    return <LoadingScreen />;
  }

  // Show auth page if not authenticated
  if (!isAuthenticated) {
    return <AuthPage onAuthSuccess={handleAuthSuccess} />;
  }

  // Show onboarding if needed
  if (needsOnboarding && !onboardingComplete) {
    return (
      <FilterProvider>
        <PatientProvider>
          <OnboardingWizard onComplete={handleOnboardingComplete} />
        </PatientProvider>
      </FilterProvider>
    );
  }

  // Show main app
  return (
    <NavigationProvider>
      <FilterProvider>
        <PatientProvider>
          <AppContent />
        </PatientProvider>
      </FilterProvider>
    </NavigationProvider>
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

  // If we have a share token, show the shared report view (no auth required)
  if (shareToken) {
    return (
      <ThemeProvider>
        <SharedReportView token={shareToken} onBack={handleBackFromShare} />
      </ThemeProvider>
    );
  }

  // Normal app flow with auth
  return (
    <ThemeProvider>
      <AuthProvider>
        <AuthenticatedApp />
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
