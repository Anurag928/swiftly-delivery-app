import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  DEFAULT_PARTNER_PROFILE,
  INITIAL_DAILY_SERIES,
  INITIAL_DELIVERY_REQUESTS,
  INITIAL_MONTHLY_SERIES,
  INITIAL_NOTIFICATIONS,
  INITIAL_TRANSACTIONS,
  INITIAL_WEEKLY_SERIES,
} from '../data/mockData';
import {
  ActiveDelivery,
  AppNotification,
  AppTab,
  CelebrationData,
  ChartPoint,
  DeliveryRequest,
  DeliveryStage,
  EarningsTransaction,
  NotificationPrefs,
  PartnerProfile,
  ShiftOptionId,
  ToastMessage,
} from '../types';
import { syncNativeSystemBars } from '../lib/nativeBridge';

const STORAGE_KEY = 'swiftly_partner_state_v1';

interface PersistedState {
  hasCompletedOnboarding: boolean;
  isAuthenticated: boolean;
  rememberMe: boolean;
  activeTab: AppTab;
  isOnline: boolean;
  darkMode: boolean;
  profile: PartnerProfile;
  dailyGoal: number;
  shiftPreference: ShiftOptionId;
  streakDays: number;
  notificationPrefs: NotificationPrefs;
  earnings: {
    today: number;
    week: number;
    month: number;
    incentives: number;
    yesterdayEarnings: number;
  };
  stats: {
    completedDeliveries: number;
    todayDeliveries: number;
    totalDistanceKm: number;
    avgDeliveryMins: number;
    rating: number;
    acceptanceRate: number;
    completionRate: number;
  };
  requests: DeliveryRequest[];
  acceptedIds: string[];
  activeDelivery: ActiveDelivery | null;
  transactions: EarningsTransaction[];
  dailySeries: ChartPoint[];
  weeklySeries: ChartPoint[];
  monthlySeries: ChartPoint[];
  notifications: AppNotification[];
}

const getInitialPersistedState = (): PersistedState => ({
  hasCompletedOnboarding: false,
  isAuthenticated: false,
  rememberMe: true,
  activeTab: 'dashboard',
  isOnline: true,
  darkMode: false,
  profile: DEFAULT_PARTNER_PROFILE,
  dailyGoal: 2000,
  shiftPreference: 'peak_split',
  streakDays: 6,
  notificationPrefs: {
    orderAlerts: true,
    surgeZones: true,
    earningsMilestones: true,
    weeklySummary: false,
  },
  earnings: {
    today: 1240,
    week: 7850,
    month: 24500,
    incentives: 1450,
    yesterdayEarnings: 1050,
  },
  stats: {
    completedDeliveries: 142,
    todayDeliveries: 11,
    totalDistanceKm: 618.4,
    avgDeliveryMins: 21,
    rating: 4.92,
    acceptanceRate: 94,
    completionRate: 99,
  },
  requests: INITIAL_DELIVERY_REQUESTS,
  acceptedIds: [],
  activeDelivery: null,
  transactions: INITIAL_TRANSACTIONS,
  dailySeries: INITIAL_DAILY_SERIES,
  weeklySeries: INITIAL_WEEKLY_SERIES,
  monthlySeries: INITIAL_MONTHLY_SERIES,
  notifications: INITIAL_NOTIFICATIONS,
});

function backfillRequestCoords(req: DeliveryRequest): DeliveryRequest {
  if (req.pickupLatLng && req.dropLatLng) return req;
  const matched = INITIAL_DELIVERY_REQUESTS.find(
    (item) => item.orderCode === req.orderCode || item.id === req.id
  );
  return {
    ...req,
    pickupLatLng: req.pickupLatLng ?? matched?.pickupLatLng ?? { lat: 17.4126, lng: 78.4398 },
    dropLatLng: req.dropLatLng ?? matched?.dropLatLng ?? { lat: 17.4326, lng: 78.4071 },
  };
}

function loadState(): PersistedState {
  const defaults = getInitialPersistedState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const hydratedRequests = Array.isArray(parsed.requests)
      ? parsed.requests.map(backfillRequestCoords)
      : defaults.requests;
    const hydratedActive = parsed.activeDelivery
      ? {
          ...parsed.activeDelivery,
          request: backfillRequestCoords(parsed.activeDelivery.request),
        }
      : defaults.activeDelivery;

    return {
      ...defaults,
      ...parsed,
      requests: hydratedRequests,
      activeDelivery: hydratedActive,
      profile: { ...defaults.profile, ...(parsed.profile ?? {}) },
      notificationPrefs: { ...defaults.notificationPrefs, ...(parsed.notificationPrefs ?? {}) },
      earnings: { ...defaults.earnings, ...(parsed.earnings ?? {}) },
      stats: { ...defaults.stats, ...(parsed.stats ?? {}) },
    };
  } catch {
    return defaults;
  }
}

interface AppContextValue extends PersistedState {
  showSplash: boolean;
  dismissSplash: () => void;
  completeOnboarding: () => void;
  login: (emailOrMobile: string, remember: boolean) => void;
  register: (payload: { name: string; mobile: string; email: string }) => void;
  demoLogin: () => void;
  logout: () => void;
  setActiveTab: (tab: AppTab) => void;
  goBackTab: () => boolean;
  toggleOnline: () => void;
  setOnline: (value: boolean) => void;
  toggleDarkMode: () => void;
  acceptRequest: (requestId: string) => boolean;
  rejectRequest: (requestId: string) => void;
  advanceDeliveryStage: () => void;
  resetRequestsQueue: () => void;
  updateProfile: (updates: Partial<PartnerProfile>) => void;
  updateDailyGoal: (goal: number) => void;
  updateShiftPreference: (shift: ShiftOptionId) => void;
  updateNotificationPrefs: (prefs: Partial<NotificationPrefs>) => void;
  markAllNotificationsRead: () => void;
  toasts: ToastMessage[];
  showToast: (title: string, subtitle?: string, tone?: ToastMessage['tone']) => void;
  dismissToast: (id: string) => void;
  celebration: CelebrationData | null;
  dismissCelebration: () => void;
  resetDemoData: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const STAGE_ORDER: DeliveryStage[] = [
  'accepted',
  'reached_pickup',
  'picked_up',
  'reached_customer',
  'completed',
];

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(() => loadState());
  const [showSplash, setShowSplash] = useState(true);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [celebration, setCelebration] = useState<CelebrationData | null>(null);
  const [tabHistory, setTabHistory] = useState<AppTab[]>([]);

  // Sync dark mode class on <html> and Android status/navigation bars
  useEffect(() => {
    const root = document.documentElement;
    if (state.darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    void syncNativeSystemBars(state.darkMode);
  }, [state.darkMode]);

  // Persist state to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [state]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (title: string, subtitle?: string, tone: ToastMessage['tone'] = 'default') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-2), { id, title, subtitle, tone }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    },
    []
  );

  const dismissSplash = useCallback(() => {
    setShowSplash(false);
  }, []);

  const completeOnboarding = useCallback(() => {
    setState((prev) => ({ ...prev, hasCompletedOnboarding: true }));
  }, []);

  const login = useCallback(
    (emailOrMobile: string, remember: boolean) => {
      setState((prev) => {
        const isEmail = emailOrMobile.includes('@');
        const nextProfile = {
          ...prev.profile,
          email: isEmail ? emailOrMobile : prev.profile.email,
          mobile: !isEmail && emailOrMobile.trim() ? emailOrMobile : prev.profile.mobile,
        };
        return {
          ...prev,
          hasCompletedOnboarding: true,
          isAuthenticated: true,
          rememberMe: remember,
          profile: nextProfile,
          activeTab: 'dashboard',
        };
      });
      showToast('Welcome back', 'Signed in to your SWIFTLY partner session.', 'success');
    },
    [showToast]
  );

  const register = useCallback(
    (payload: { name: string; mobile: string; email: string }) => {
      setState((prev) => ({
        ...prev,
        hasCompletedOnboarding: true,
        isAuthenticated: true,
        rememberMe: true,
        activeTab: 'dashboard',
        profile: {
          ...prev.profile,
          name: payload.name.trim() || prev.profile.name,
          mobile: payload.mobile.trim() || prev.profile.mobile,
          email: payload.email.trim() || prev.profile.email,
        },
      }));
      showToast('Account created', `Welcome to SWIFTLY, ${payload.name.split(' ')[0]}!`, 'success');
    },
    [showToast]
  );

  const demoLogin = useCallback(() => {
    setState((prev) => ({
      ...prev,
      hasCompletedOnboarding: true,
      isAuthenticated: true,
      rememberMe: true,
      activeTab: 'dashboard',
    }));
    showToast('Demo session ready', 'Signed in as Alex Sharma (SWF-4829).', 'success');
  }, [showToast]);

  const logout = useCallback(() => {
    setState((prev) => ({
      ...prev,
      isAuthenticated: false,
      activeTab: 'dashboard',
    }));
    showToast('Signed out', 'Your delivery progress remains saved locally.');
  }, [showToast]);

  const setActiveTab = useCallback((tab: AppTab) => {
    setState((prev) => {
      if (prev.activeTab === tab) return prev;
      setTabHistory((hist) => [...hist.slice(-14), prev.activeTab]);
      return { ...prev, activeTab: tab };
    });
  }, []);

  const goBackTab = useCallback((): boolean => {
    if (tabHistory.length > 0) {
      const targetTab = tabHistory[tabHistory.length - 1];
      setTabHistory((hist) => hist.slice(0, -1));
      setState((prev) => ({ ...prev, activeTab: targetTab }));
      return true;
    }
    if (state.activeTab !== 'dashboard') {
      setState((prev) => ({ ...prev, activeTab: 'dashboard' }));
      return true;
    }
    return false;
  }, [tabHistory, state.activeTab]);

  const toggleOnline = useCallback(() => {
    setState((prev) => {
      const nextOnline = !prev.isOnline;
      showToast(
        nextOnline ? 'You are now Online' : 'You are now Offline',
        nextOnline
          ? 'Receiving incoming delivery requests nearby.'
          : 'New incoming requests are paused.',
        nextOnline ? 'success' : 'default'
      );
      return { ...prev, isOnline: nextOnline };
    });
  }, [showToast]);

  const setOnline = useCallback((value: boolean) => {
    setState((prev) => ({ ...prev, isOnline: value }));
  }, []);

  const toggleDarkMode = useCallback(() => {
    setState((prev) => ({ ...prev, darkMode: !prev.darkMode }));
  }, []);

  const acceptRequest = useCallback(
    (requestId: string): boolean => {
      let accepted = false;
      setState((prev) => {
        if (prev.activeDelivery && prev.activeDelivery.stage !== 'completed') {
          showToast(
            'Complete active delivery first',
            `${prev.activeDelivery.request.pickupName} is currently in progress.`,
            'warning'
          );
          return prev;
        }
        if (prev.acceptedIds.includes(requestId)) {
          showToast('Order already accepted', 'This request has already been claimed.', 'warning');
          return prev;
        }
        const target = prev.requests.find((r) => r.id === requestId);
        if (!target) return prev;

        accepted = true;
        const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        const newNotif: AppNotification = {
          id: `notif-${Date.now()}`,
          title: `Accepted ${target.orderCode}`,
          message: `Head to ${target.pickupName} (${target.pickupArea}) for pickup.`,
          time: 'Just now',
          read: false,
          category: 'order',
        };

        return {
          ...prev,
          isOnline: true,
          requests: prev.requests.filter((r) => r.id !== requestId),
          acceptedIds: [...prev.acceptedIds, requestId],
          activeDelivery: {
            request: target,
            stage: 'accepted',
            acceptedAt: nowTime,
            stageHistory: { accepted: nowTime },
          },
          activeTab: 'active',
          notifications: [newNotif, ...prev.notifications],
        };
      });

      if (accepted) {
        showToast('Delivery accepted', 'Route loaded in Active Delivery.', 'success');
      }
      return accepted;
    },
    [showToast]
  );

  const rejectRequest = useCallback(
    (requestId: string) => {
      setState((prev) => {
        const target = prev.requests.find((r) => r.id === requestId);
        if (!target) return prev;
        const nextAcceptance = Math.max(75, prev.stats.acceptanceRate - 1);
        return {
          ...prev,
          requests: prev.requests.filter((r) => r.id !== requestId),
          stats: {
            ...prev.stats,
            acceptanceRate: nextAcceptance,
          },
        };
      });
      showToast('Request declined', 'Showing next available delivery nearby.');
    },
    [showToast]
  );

  const advanceDeliveryStage = useCallback(() => {
    setState((prev) => {
      if (!prev.activeDelivery) return prev;
      const currentIdx = STAGE_ORDER.indexOf(prev.activeDelivery.stage);
      if (currentIdx === -1 || currentIdx >= STAGE_ORDER.length - 1) return prev;

      const nextStage = STAGE_ORDER[currentIdx + 1];
      const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const req = prev.activeDelivery.request;

      if (nextStage !== 'completed') {
        const stageLabels: Record<DeliveryStage, string> = {
          accepted: 'Order accepted',
          reached_pickup: 'Arrived at pickup location',
          picked_up: 'Order picked up — en route to customer',
          reached_customer: 'Arrived at customer drop-off',
          completed: 'Delivery completed',
        };
        showToast(stageLabels[nextStage], req.orderCode, 'success');
        return {
          ...prev,
          activeDelivery: {
            ...prev.activeDelivery,
            stage: nextStage,
            stageHistory: {
              ...prev.activeDelivery.stageHistory,
              [nextStage]: nowTime,
            },
          },
        };
      }

      // Complete delivery! Update earnings, stats, charts, history, and trigger celebration
      const earned = req.earning;
      const newToday = prev.earnings.today + earned;
      const newWeek = prev.earnings.week + earned;
      const newMonth = prev.earnings.month + earned;
      const newIncentives = prev.earnings.incentives + req.surgeBonus;

      const newTxn: EarningsTransaction = {
        id: `txn-${Date.now()}`,
        orderCode: req.orderCode,
        pickupName: req.pickupName,
        dropArea: req.dropArea,
        orderType: req.orderType,
        distanceKm: req.distanceKm,
        durationMins: req.estimatedMinutes,
        basePay: req.basePay,
        bonus: req.surgeBonus,
        tip: 0,
        totalEarned: earned,
        timestamp: `Today · ${nowTime}`,
        dayGroup: 'Today',
        rating: 5.0,
      };

      const updatedDailySeries = prev.dailySeries.map((pt, idx) =>
        idx === prev.dailySeries.length - 1
          ? { ...pt, amount: pt.amount + earned, deliveries: pt.deliveries + 1 }
          : pt
      );

      const updatedWeeklySeries = prev.weeklySeries.map((pt, idx) =>
        idx === prev.weeklySeries.length - 1
          ? { ...pt, amount: pt.amount + earned, deliveries: pt.deliveries + 1 }
          : pt
      );

      const updatedMonthlySeries = prev.monthlySeries.map((pt, idx) =>
        idx === prev.monthlySeries.length - 1
          ? { ...pt, amount: pt.amount + earned, deliveries: pt.deliveries + 1 }
          : pt
      );

      const completionNotif: AppNotification = {
        id: `notif-${Date.now()}`,
        title: `Completed ${req.orderCode} · +₹${earned}`,
        message: `Delivered from ${req.pickupName} to ${req.dropArea}. Daily total: ₹${newToday.toLocaleString('en-IN')}.`,
        time: 'Just now',
        read: false,
        category: 'earnings',
      };

      setCelebration({
        orderCode: req.orderCode,
        pickupName: req.pickupName,
        dropArea: req.dropArea,
        earned,
        bonus: req.surgeBonus,
        newDailyTotal: newToday,
        dailyGoal: prev.dailyGoal,
      });

      return {
        ...prev,
        activeDelivery: null,
        earnings: {
          ...prev.earnings,
          today: newToday,
          week: newWeek,
          month: newMonth,
          incentives: newIncentives,
        },
        stats: {
          ...prev.stats,
          completedDeliveries: prev.stats.completedDeliveries + 1,
          todayDeliveries: prev.stats.todayDeliveries + 1,
          totalDistanceKm: Number((prev.stats.totalDistanceKm + req.distanceKm).toFixed(1)),
          completionRate: Math.min(100, prev.stats.completionRate),
        },
        transactions: [newTxn, ...prev.transactions],
        dailySeries: updatedDailySeries,
        weeklySeries: updatedWeeklySeries,
        monthlySeries: updatedMonthlySeries,
        notifications: [completionNotif, ...prev.notifications],
      };
    });
  }, [showToast]);

  const resetRequestsQueue = useCallback(() => {
    setState((prev) => {
      const activeId = prev.activeDelivery?.request.id;
      const fresh = INITIAL_DELIVERY_REQUESTS.filter((r) => r.id !== activeId).map((r, i) => ({
        ...r,
        id: `${r.id}-batch-${Date.now()}-${i}`,
      }));
      return {
        ...prev,
        requests: fresh,
      };
    });
    showToast('Requests refreshed', 'Loaded fresh nearby delivery opportunities.', 'success');
  }, [showToast]);

  const updateProfile = useCallback(
    (updates: Partial<PartnerProfile>) => {
      setState((prev) => ({
        ...prev,
        profile: { ...prev.profile, ...updates },
      }));
      showToast('Profile updated', 'Your partner details have been saved.', 'success');
    },
    [showToast]
  );

  const updateDailyGoal = useCallback(
    (goal: number) => {
      const clamped = Math.max(500, Math.min(20000, Math.round(goal)));
      setState((prev) => ({ ...prev, dailyGoal: clamped }));
      showToast('Daily goal updated', `Target set to ₹${clamped.toLocaleString('en-IN')}.`, 'success');
    },
    [showToast]
  );

  const updateShiftPreference = useCallback(
    (shift: ShiftOptionId) => {
      setState((prev) => ({ ...prev, shiftPreference: shift }));
      showToast('Smart Shift updated', 'Preferred delivery hours saved.', 'success');
    },
    [showToast]
  );

  const updateNotificationPrefs = useCallback((prefs: Partial<NotificationPrefs>) => {
    setState((prev) => ({
      ...prev,
      notificationPrefs: { ...prev.notificationPrefs, ...prefs },
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  }, []);

  const dismissCelebration = useCallback(() => {
    setCelebration(null);
  }, []);

  const resetDemoData = useCallback(() => {
    const fresh = getInitialPersistedState();
    fresh.hasCompletedOnboarding = true;
    fresh.isAuthenticated = true;
    fresh.darkMode = state.darkMode;
    setState(fresh);
    showToast('Demo data restored', 'Metrics and sample orders reset to baseline.', 'success');
  }, [state.darkMode, showToast]);

  return (
    <AppContext.Provider
      value={{
        ...state,
        showSplash,
        dismissSplash,
        completeOnboarding,
        login,
        register,
        demoLogin,
        logout,
        setActiveTab,
        goBackTab,
        toggleOnline,
        setOnline,
        toggleDarkMode,
        acceptRequest,
        rejectRequest,
        advanceDeliveryStage,
        resetRequestsQueue,
        updateProfile,
        updateDailyGoal,
        updateShiftPreference,
        updateNotificationPrefs,
        markAllNotificationsRead,
        toasts,
        showToast,
        dismissToast,
        celebration,
        dismissCelebration,
        resetDemoData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
