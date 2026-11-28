import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  Activity,
  Bell,
  Box,
  Compass,
  Home,
  IndianRupee,
  Inbox,
  Moon,
  Sun,
  User,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AppTab } from '../types';
import { NotificationDrawer } from './NotificationDrawer';

interface NavItem {
  id: AppTab;
  label: string;
  mobileLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', mobileLabel: 'Home', icon: Home },
  { id: 'requests', label: 'Requests', mobileLabel: 'Requests', icon: Inbox },
  { id: 'active', label: 'Active Delivery', mobileLabel: 'Active', icon: Compass },
  { id: 'earnings', label: 'Earnings', mobileLabel: 'Earnings', icon: IndianRupee },
  { id: 'performance', label: 'Performance', mobileLabel: 'Stats', icon: Activity },
  { id: 'profile', label: 'Profile', mobileLabel: 'Profile', icon: User },
];

export const NavigationShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    activeTab,
    setActiveTab,
    isOnline,
    toggleOnline,
    darkMode,
    toggleDarkMode,
    profile,
    requests,
    activeDelivery,
    notifications,
  } = useApp();

  const [notifOpen, setNotifOpen] = useState(false);
  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    if (!notifOpen) return;
    const onBackPress = (e: Event) => {
      e.preventDefault();
      setNotifOpen(false);
    };
    window.addEventListener('swiftly-back-press', onBackPress);
    return () => window.removeEventListener('swiftly-back-press', onBackPress);
  }, [notifOpen]);

  return (
    <div className="min-h-screen bg-[#F7F8FA] dark:bg-[#0D0E12] text-[#171717] dark:text-[#F5F5F7] flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:fixed lg:inset-y-0 lg:left-0 lg:w-64 lg:flex-col bg-white dark:bg-[#16181F] border-r border-neutral-200/80 dark:border-neutral-800 z-30">
        {/* Wordmark */}
        <div className="flex items-center justify-between px-6 h-16 border-b border-neutral-200/70 dark:border-neutral-800">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#171717] dark:bg-white">
              <svg width="18" height="18" viewBox="0 0 42 42" fill="none" aria-hidden="true">
                <path
                  d="M9 28C13.5 28 15 14 21 14C27 14 26 24 33 14"
                  stroke="#FF6B35"
                  strokeWidth="4.2"
                  strokeLinecap="round"
                />
              </svg>
            </div>
            <span className="font-display text-base font-extrabold tracking-[0.1em] text-[#171717] dark:text-white">
              SWIFTLY
            </span>
          </div>
          <button
            type="button"
            onClick={toggleDarkMode}
            aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            className="flex h-9 w-9 items-center justify-center rounded-xl text-[#777777] hover:bg-neutral-100 dark:hover:bg-neutral-800 hover:text-[#171717] dark:hover:text-white transition-colors"
          >
            {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>

        {/* Online / Offline Partner Control */}
        <div className="px-4 pt-5 pb-3">
          <button
            type="button"
            onClick={toggleOnline}
            className={`w-full flex items-center justify-between rounded-2xl px-4 py-3 border transition-colors ${
              isOnline
                ? 'bg-[#20B879]/10 border-[#20B879]/30 text-[#171717] dark:text-white'
                : 'bg-[#F7F8FA] dark:bg-[#0D0E12] border-neutral-200 dark:border-neutral-800 text-[#777777] dark:text-neutral-400'
            }`}
          >
            <div className="text-left">
              <p className="text-xs font-semibold text-[#171717] dark:text-white">
                {isOnline ? 'Online · Accepting' : 'Offline · Paused'}
              </p>
              <p className="text-[11px] text-[#777777] dark:text-neutral-400">
                {isOnline ? 'Nearby requests active' : 'Tap to go online'}
              </p>
            </div>
            <div
              className={`relative h-6 w-11 rounded-full transition-colors ${
                isOnline ? 'bg-[#20B879]' : 'bg-neutral-300 dark:bg-neutral-700'
              }`}
            >
              <motion.span
                layout
                transition={{ type: 'spring', stiffness: 500, damping: 32 }}
                className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm ${
                  isOnline ? 'left-[22px]' : 'left-0.5'
                }`}
              />
            </div>
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-3 py-2 space-y-1" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            const badgeCount =
              item.id === 'requests'
                ? requests.length
                : item.id === 'active' && activeDelivery
                ? 1
                : 0;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`relative w-full flex items-center justify-between px-3.5 min-h-[44px] rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'text-[#171717] dark:text-white font-semibold'
                    : 'text-[#777777] dark:text-neutral-400 hover:text-[#171717] dark:hover:text-white hover:bg-neutral-100/70 dark:hover:bg-neutral-800/50'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="desktop-nav-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="absolute inset-0 rounded-xl bg-[#F7F8FA] dark:bg-[#0D0E12] border border-neutral-200/80 dark:border-neutral-800"
                  />
                )}
                <span className="relative z-10 flex items-center gap-3">
                  <Icon className={`h-4 w-4 ${active ? 'text-[#FF6B35]' : ''}`} />
                  <span>{item.label}</span>
                </span>
                {badgeCount > 0 && (
                  <span
                    className={`relative z-10 text-xs font-mono-num font-semibold ${
                      item.id === 'active' ? 'text-[#20B879]' : 'text-[#FF6B35]'
                    }`}
                  >
                    {badgeCount}
                  </span>
                )}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setActiveTab('studio3d')}
            className="w-full flex items-center justify-between px-3.5 min-h-[44px] rounded-xl text-sm font-medium text-[#777777] dark:text-neutral-400 hover:text-[#171717] dark:hover:text-white hover:bg-neutral-100/70 dark:hover:bg-neutral-800/50 transition-colors whitespace-nowrap"
          >
            <span className="flex items-center gap-3">
              <Box className="h-4 w-4 text-[#FF6B35]" />
              <span>3D Fleet View</span>
            </span>
          </button>
        </nav>

        {/* Bottom Partner Profile Summary */}
        <div className="p-4 border-t border-neutral-200/70 dark:border-neutral-800 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('profile')}
            className="flex items-center gap-3 min-w-0 text-left hover:opacity-85 transition-opacity"
          >
            <img
              src={profile.avatar}
              alt={profile.name}
              referrerPolicy="no-referrer"
              className="h-9 w-9 rounded-full object-cover bg-neutral-200 dark:bg-neutral-800 shrink-0"
            />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#171717] dark:text-white truncate">
                {profile.name}
              </p>
              <p className="text-[11px] font-mono-num text-[#777777] dark:text-neutral-400 truncate">
                {profile.partnerId} · {profile.city}
              </p>
            </div>
          </button>
          <button
            type="button"
            onClick={() => setNotifOpen(true)}
            aria-label="Open notifications"
            className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[#777777] hover:bg-neutral-100 dark:hover:bg-neutral-800 hover:text-[#171717] dark:hover:text-white transition-colors"
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#FF6B35] px-1 text-[10px] font-bold text-white tabular-nums">
                {unreadCount}
              </span>
            )}
          </button>
        </div>
      </aside>

      {/* Mobile Compact Header (<= 52px) */}
      <header className="lg:hidden sticky top-0 z-30 h-[52px] bg-white/90 dark:bg-[#16181F]/90 backdrop-blur-md border-b border-neutral-200/80 dark:border-neutral-800 px-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 shrink-0">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#171717] dark:bg-white">
            <svg width="15" height="15" viewBox="0 0 42 42" fill="none" aria-hidden="true">
              <path
                d="M9 28C13.5 28 15 14 21 14C27 14 26 24 33 14"
                stroke="#FF6B35"
                strokeWidth="4.4"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <span className="font-display text-sm font-extrabold tracking-[0.1em] text-[#171717] dark:text-white whitespace-nowrap">
            SWIFTLY
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={toggleOnline}
            className={`min-h-[36px] px-3 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
              isOnline
                ? 'bg-[#20B879]/15 text-[#20B879]'
                : 'bg-neutral-100 dark:bg-neutral-800 text-[#777777] dark:text-neutral-400'
            }`}
          >
            {isOnline ? 'Online' : 'Offline'}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('studio3d')}
            aria-label="Open 3D Fleet View"
            className="flex h-9 w-9 items-center justify-center rounded-xl text-[#FF6B35] hover:bg-neutral-100 dark:hover:bg-neutral-800"
          >
            <Box className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={toggleDarkMode}
            aria-label="Toggle dark mode"
            className="flex h-9 w-9 items-center justify-center rounded-xl text-[#777777] hover:text-[#171717] dark:text-neutral-400 dark:hover:text-white"
          >
            {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={() => setNotifOpen(true)}
            aria-label="Open notifications"
            className="relative flex h-9 w-9 items-center justify-center rounded-xl text-[#777777] hover:text-[#171717] dark:text-neutral-400 dark:hover:text-white"
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#FF6B35] px-1 text-[10px] font-bold text-white tabular-nums">
                {unreadCount}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 lg:pl-64 pb-20 lg:pb-10">
        <div className="mx-auto w-full max-w-6xl px-4 py-5 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </div>
      </main>

      {/* Mobile Fixed Bottom Tab Bar (56px height + safe-area inset) */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-30 min-h-14 pb-[env(safe-area-inset-bottom)] bg-white/95 dark:bg-[#16181F]/95 backdrop-blur-md border-t border-neutral-200/80 dark:border-neutral-800 grid grid-cols-6 items-center px-1"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          const badgeCount =
            item.id === 'requests'
              ? requests.length
              : item.id === 'active' && activeDelivery
              ? 1
              : 0;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`relative flex flex-col items-center justify-center h-full gap-0.5 transition-colors ${
                active
                  ? 'text-[#FF6B35]'
                  : 'text-[#777777] dark:text-neutral-400'
              }`}
            >
              <div className="relative">
                <Icon className="h-[18px] w-[18px]" />
                {badgeCount > 0 && (
                  <span className="absolute -top-1.5 -right-2.5 flex h-3.5 min-w-[14px] items-center justify-center rounded-full bg-[#FF6B35] px-1 text-[9px] font-bold text-white tabular-nums">
                    {badgeCount}
                  </span>
                )}
              </div>
              <span className="text-[10px] font-medium tracking-tight leading-none">
                {item.mobileLabel}
              </span>
              {active && (
                <motion.span
                  layoutId="mobile-tab-bar"
                  className="absolute top-0 left-3 right-3 h-0.5 rounded-full bg-[#FF6B35]"
                />
              )}
            </button>
          );
        })}
      </nav>

      {/* Notification Slide-over */}
      <NotificationDrawer open={notifOpen} onClose={() => setNotifOpen(false)} />
    </div>
  );
};
