import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { WifiOff, RefreshCw } from 'lucide-react';
import { AppProvider, useApp } from './context/AppContext';
import { SplashScreen } from './components/SplashScreen';
import { OnboardingScreen } from './components/OnboardingScreen';
import { AuthScreen } from './components/AuthScreen';
import { NavigationShell } from './components/NavigationShell';
import { ToastContainer } from './components/ToastContainer';
import { DeliveryCelebrationModal } from './components/DeliveryCelebrationModal';
import { DashboardPage } from './pages/DashboardPage';
import { RequestsPage } from './pages/RequestsPage';
import { ActiveDeliveryPage } from './pages/ActiveDeliveryPage';
import { EarningsPage } from './pages/EarningsPage';
import { PerformancePage } from './pages/PerformancePage';
import { ProfilePage } from './pages/ProfilePage';
import { Studio3DPage } from './pages/Studio3DPage';
import {
  exitNativeApp,
  hideNativeSplash,
  subscribeNativeBackButton,
  subscribeNetworkStatus,
} from './lib/nativeBridge';

const SwiftlyRouter: React.FC = () => {
  const {
    showSplash,
    dismissSplash,
    hasCompletedOnboarding,
    isAuthenticated,
    activeTab,
    goBackTab,
    celebration,
    dismissCelebration,
    showToast,
  } = useApp();
  const lastBackPressRef = useRef<number>(0);

  useEffect(() => {
    void hideNativeSplash();
  }, []);

  useEffect(() => {
    return subscribeNativeBackButton(() => {
      const backEvent = new CustomEvent('swiftly-back-press', { cancelable: true });
      const notCancelled = window.dispatchEvent(backEvent);
      if (!notCancelled) {
        return;
      }

      if (celebration) {
        dismissCelebration();
        return;
      }

      if (showSplash) {
        dismissSplash();
        return;
      }

      if (hasCompletedOnboarding && isAuthenticated && goBackTab()) {
        return;
      }

      const now = Date.now();
      if (now - lastBackPressRef.current < 2000) {
        void exitNativeApp();
      } else {
        lastBackPressRef.current = now;
        showToast('Press back again to exit SWIFTLY');
      }
    });
  }, [
    celebration,
    dismissCelebration,
    showSplash,
    dismissSplash,
    hasCompletedOnboarding,
    isAuthenticated,
    goBackTab,
    showToast,
  ]);

  const renderPage = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardPage />;
      case 'requests':
        return <RequestsPage />;
      case 'active':
        return <ActiveDeliveryPage />;
      case 'earnings':
        return <EarningsPage />;
      case 'performance':
        return <PerformancePage />;
      case 'profile':
        return <ProfilePage />;
      default:
        return <DashboardPage />;
    }
  };

  return (
    <>
      <AnimatePresence mode="wait">
        {showSplash ? (
          <SplashScreen key="splash" />
        ) : !hasCompletedOnboarding ? (
          <motion.div
            key="onboarding"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <OnboardingScreen />
          </motion.div>
        ) : !isAuthenticated ? (
          <motion.div
            key="auth"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <AuthScreen />
          </motion.div>
        ) : activeTab === 'studio3d' ? (
          <motion.div
            key="studio3d"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24 }}
          >
            <Studio3DPage />
          </motion.div>
        ) : (
          <motion.div
            key="main-app"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.28 }}
          >
            <NavigationShell>
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                >
                  {renderPage()}
                </motion.div>
              </AnimatePresence>
            </NavigationShell>
          </motion.div>
        )}
      </AnimatePresence>

      <ToastContainer />
      <DeliveryCelebrationModal />
    </>
  );
};

export default function App() {
  const [quotaExceeded, setQuotaExceeded] = useState(false);
  const [isOffline, setIsOffline] = useState(() =>
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );
  const wasOfflineRef = useRef(false);

  useEffect(() => {
    const handler = () => setQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handler);
    return () => window.removeEventListener('gmp-quota-exceeded', handler);
  }, []);

  useEffect(() => {
    return subscribeNetworkStatus((connected) => {
      setIsOffline(!connected);
      if (!connected) {
        wasOfflineRef.current = true;
      } else if (wasOfflineRef.current) {
        wasOfflineRef.current = false;
        window.dispatchEvent(new CustomEvent('swiftly-network-restored'));
      }
    });
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <AppProvider>
        <NetworkConnectivityBridge />
        {isOffline && (
          <div
            role="status"
            className="bg-[#171717] dark:bg-[#1E222D] text-white px-4 py-2.5 text-xs md:text-sm sticky top-0 z-50 border-b border-white/10 shadow-sm flex items-center justify-center gap-3"
          >
            <WifiOff className="h-4 w-4 text-[#FF6B35] shrink-0" />
            <span className="font-medium">
              You&apos;re offline · Saved trips, earnings, and schematic routes remain available.
            </span>
            <button
              type="button"
              onClick={() => setIsOffline(!navigator.onLine)}
              className="inline-flex items-center gap-1 rounded-lg bg-white/10 hover:bg-white/20 px-2.5 py-1 text-[11px] font-semibold transition-colors shrink-0"
            >
              <RefreshCw className="h-3 w-3" />
              Retry
            </button>
          </div>
        )}
        {quotaExceeded && (
          <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
            <span>
              Google Maps Platform quota reached. If you are the app owner, visit{' '}
              <a
                href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
                target="_blank"
                rel="noopener noreferrer"
                className="underline font-semibold text-amber-950 hover:text-amber-800"
              >
                maps developer site
              </a>{' '}
              for instructions to update your account.
            </span>
          </div>
        )}
        <SwiftlyRouter />
      </AppProvider>
    </MotionConfig>
  );
}

const NetworkConnectivityBridge: React.FC = () => {
  const { showToast } = useApp();

  useEffect(() => {
    const onRestored = () => {
      showToast('Back online', 'Live Google Maps routing and sync restored.', 'success');
    };
    window.addEventListener('swiftly-network-restored', onRestored);
    return () => window.removeEventListener('swiftly-network-restored', onRestored);
  }, [showToast]);

  return null;
};
