import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowUpRight,
  Bell,
  Box,
  ChevronRight,
  Clock,
  Flame,
  HelpCircle,
  Inbox,
  IndianRupee,
  MapPin,
  Navigation,
  Power,
  Star,
  TrendingUp,
  X,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useApp } from '../context/AppContext';
import { SHIFT_OPTIONS } from '../data/mockData';
import { AnimatedCounter } from '../components/AnimatedCounter';
import { DailyEarningsGoal } from '../components/DailyEarningsGoal';
import { NotificationDrawer } from '../components/NotificationDrawer';

function getTimeGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export const DashboardPage: React.FC = () => {
  const {
    profile,
    isOnline,
    toggleOnline,
    setOnline,
    earnings,
    stats,
    shiftPreference,
    updateShiftPreference,
    streakDays,
    dailySeries,
    weeklySeries,
    transactions,
    requests,
    activeDelivery,
    notifications,
    setActiveTab,
    showToast,
  } = useApp();

  const [graphRange, setGraphRange] = useState<'today' | 'week'>('today');
  const [notifOpen, setNotifOpen] = useState(false);
  const [supportOpen, setSupportOpen] = useState(false);
  const [isChartLoading, setIsChartLoading] = useState(false);

  const firstName = profile.name.split(' ')[0] || 'Alex';
  const greeting = getTimeGreeting();
  const unreadCount = notifications.filter((n) => !n.read).length;

  const yesterdayDiffPct = useMemo(() => {
    if (earnings.yesterdayEarnings <= 0) return 18;
    return Math.round(((earnings.today - earnings.yesterdayEarnings) / earnings.yesterdayEarnings) * 100);
  }, [earnings.today, earnings.yesterdayEarnings]);

  const chartData = graphRange === 'today' ? dailySeries : weeklySeries;

  const handleRangeSwitch = (next: 'today' | 'week') => {
    if (next === graphRange) return;
    setIsChartLoading(true);
    setGraphRange(next);
    window.setTimeout(() => setIsChartLoading(false), 180);
  };

  const handleStartDelivering = () => {
    if (!isOnline) {
      setOnline(true);
    }
    if (activeDelivery) {
      setActiveTab('active');
      return;
    }
    setActiveTab('requests');
  };

  return (
    <div className="space-y-6">
      {/* Top Dashboard Header */}
      <motion.header
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div className="flex items-center gap-3.5">
          <button
            type="button"
            onClick={() => setActiveTab('profile')}
            aria-label="Open partner profile"
            className="relative shrink-0 rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B35]"
          >
            <img
              src={profile.avatar}
              alt={profile.name}
              referrerPolicy="no-referrer"
              className="h-12 w-12 rounded-full object-cover border border-neutral-200 dark:border-neutral-700 bg-neutral-200"
            />
          </button>
          <div>
            <h1 className="font-display text-2xl sm:text-[26px] font-bold tracking-tight text-[#171717] dark:text-white leading-tight">
              {greeting}, {firstName}
            </h1>
            <p className="mt-0.5 text-xs text-[#777777] dark:text-neutral-400">
              {profile.city} · Partner {profile.partnerId} · {isOnline ? 'Accepting nearby orders' : 'Currently offline'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          {/* Online / Offline Switch */}
          <button
            type="button"
            onClick={toggleOnline}
            className={`inline-flex min-h-[44px] items-center gap-2.5 rounded-2xl px-4 py-2 border text-xs font-semibold transition-all whitespace-nowrap ${
              isOnline
                ? 'bg-[#20B879]/12 border-[#20B879]/30 text-[#158052] dark:text-[#20B879]'
                : 'bg-white dark:bg-[#16181F] border-neutral-200 dark:border-neutral-800 text-[#777777] dark:text-neutral-400'
            }`}
          >
            <Power className="h-3.5 w-3.5" />
            <span>{isOnline ? 'Online' : 'Offline'}</span>
            <span
              className={`inline-flex h-4 w-7 items-center rounded-full p-0.5 transition-colors ${
                isOnline ? 'bg-[#20B879]' : 'bg-neutral-300 dark:bg-neutral-700'
              }`}
            >
              <motion.span
                layout
                transition={{ type: 'spring', stiffness: 500, damping: 32 }}
                className={`h-3 w-3 rounded-full bg-white ${isOnline ? 'ml-auto' : ''}`}
              />
            </span>
          </button>

          {/* Notification Bell */}
          <button
            type="button"
            onClick={() => setNotifOpen(true)}
            aria-label="View notifications"
            className="relative flex h-11 w-11 items-center justify-center rounded-2xl bg-white dark:bg-[#16181F] border border-neutral-200/80 dark:border-neutral-800 text-[#171717] dark:text-white hover:border-neutral-300 dark:hover:border-neutral-700 transition-colors"
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute top-2 right-2 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#FF6B35] px-1 text-[10px] font-bold text-white tabular-nums"
              >
                {unreadCount}
              </motion.span>
            )}
          </button>
        </div>
      </motion.header>

      {/* Main Hero Earnings Card (Single Focal Anchor) */}
      <motion.section
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
        className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#171717] via-[#1F222A] to-[#282C37] dark:from-[#181B24] dark:via-[#1E222E] dark:to-[#242938] text-white p-6 sm:p-8 shadow-[0_16px_44px_rgba(23,23,23,0.14)]"
      >
        <div className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-[#FF6B35]/16 blur-3xl" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <div className="flex flex-wrap items-center gap-3 text-xs text-neutral-300">
              <span>Today&apos;s Earnings</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 font-semibold text-[#20B879]">
                <TrendingUp className="h-3.5 w-3.5" />
                {yesterdayDiffPct >= 0 ? `+${yesterdayDiffPct}%` : `${yesterdayDiffPct}%`} vs yesterday
              </span>
            </div>

            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight tabular-nums">
                ₹<AnimatedCounter value={earnings.today} />
              </span>
              <span className="text-sm text-neutral-400 tabular-nums">
                across {stats.todayDeliveries} trips
              </span>
            </div>

            {/* Weekly & Monthly inline breakdown */}
            <div className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-3 pt-5 border-t border-white/10">
              <div>
                <p className="text-xs text-neutral-400">This Week</p>
                <p className="mt-0.5 font-display text-xl font-bold tabular-nums">
                  ₹<AnimatedCounter value={earnings.week} />
                </p>
              </div>
              <div>
                <p className="text-xs text-neutral-400">This Month</p>
                <p className="mt-0.5 font-display text-xl font-bold tabular-nums">
                  ₹<AnimatedCounter value={earnings.month} />
                </p>
              </div>
              <div>
                <p className="text-xs text-neutral-400">Incentives</p>
                <p className="mt-0.5 font-display text-xl font-bold text-[#20B879] tabular-nums">
                  ₹<AnimatedCounter value={earnings.incentives} />
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-3 shrink-0">
            <motion.button
              type="button"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.97 }}
              onClick={handleStartDelivering}
              className="min-h-[52px] rounded-2xl bg-[#FF6B35] hover:bg-[#f0602b] px-7 py-3.5 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(255,107,53,0.32)] transition-colors inline-flex items-center justify-center gap-2.5 whitespace-nowrap"
            >
              <Navigation className="h-4 w-4" />
              <span>
                {activeDelivery
                  ? 'Resume Active Delivery'
                  : requests.length > 0
                  ? `Start Delivering (${requests.length})`
                  : 'Start Delivering'}
              </span>
            </motion.button>
            <p className="text-xs text-neutral-400 text-center lg:text-right">
              {activeDelivery
                ? `In progress: ${activeDelivery.request.pickupName}`
                : `${requests.length} nearby requests ready`}
            </p>
          </div>
        </div>
      </motion.section>

      {/* Delivery Statistics 4-Column Strip */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
        aria-label="Delivery summary metrics"
        className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4"
      >
        <div className="rounded-2xl bg-white dark:bg-[#16181F] p-4 sm:p-5 border border-neutral-200/80 dark:border-neutral-800">
          <p className="text-xs font-medium text-[#777777] dark:text-neutral-400">Completed Deliveries</p>
          <p className="mt-2 font-display text-2xl sm:text-[26px] font-bold text-[#171717] dark:text-white tabular-nums">
            <AnimatedCounter value={stats.completedDeliveries} />
          </p>
          <p className="mt-1 text-xs text-[#20B879] font-medium">
            {stats.todayDeliveries} completed today
          </p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#16181F] p-4 sm:p-5 border border-neutral-200/80 dark:border-neutral-800">
          <p className="text-xs font-medium text-[#777777] dark:text-neutral-400">Total Distance</p>
          <p className="mt-2 font-display text-2xl sm:text-[26px] font-bold text-[#171717] dark:text-white tabular-nums">
            <AnimatedCounter value={stats.totalDistanceKm} decimals={1} suffix=" km" />
          </p>
          <p className="mt-1 text-xs text-[#777777] dark:text-neutral-400">
            Zero detours flagged
          </p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#16181F] p-4 sm:p-5 border border-neutral-200/80 dark:border-neutral-800">
          <p className="text-xs font-medium text-[#777777] dark:text-neutral-400">Avg. Delivery Time</p>
          <p className="mt-2 font-display text-2xl sm:text-[26px] font-bold text-[#171717] dark:text-white tabular-nums">
            {stats.avgDeliveryMins} min
          </p>
          <p className="mt-1 text-xs text-[#20B879] font-medium">
            3 min faster than zone avg
          </p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#16181F] p-4 sm:p-5 border border-neutral-200/80 dark:border-neutral-800">
          <p className="text-xs font-medium text-[#777777] dark:text-neutral-400">Customer Rating</p>
          <div className="mt-2 flex items-center gap-1.5">
            <p className="font-display text-2xl sm:text-[26px] font-bold text-[#171717] dark:text-white tabular-nums">
              {stats.rating.toFixed(2)}
            </p>
            <Star className="h-4 w-4 fill-[#FF6B35] text-[#FF6B35]" />
          </div>
          <p className="mt-1 text-xs text-[#777777] dark:text-neutral-400">
            Top 5% in {profile.city}
          </p>
        </div>
      </motion.section>

      {/* Middle Row: Earnings Goal + Smart Insights + Streak & Smart Shift */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Daily Earnings Goal Ring Card */}
        <DailyEarningsGoal />

        {/* Delivery Streak + Smart Shift Mode */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.18 }}
          className="lg:col-span-7 rounded-3xl bg-white dark:bg-[#16181F] p-6 border border-neutral-200/80 dark:border-neutral-800 flex flex-col justify-between gap-5"
        >
          {/* Delivery Streak */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FF6B35]/12 text-[#FF6B35] shrink-0">
                <Flame className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-display text-base font-bold text-[#171717] dark:text-white">
                  {streakDays}-Day Delivery Streak
                </h2>
                <p className="text-xs text-[#777777] dark:text-neutral-400">
                  1 more active day unlocks your ₹500 weekly consistency milestone
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => {
                const active = i < streakDays;
                return (
                  <div
                    key={`${d}-${i}`}
                    className={`flex h-8 w-8 items-center justify-center rounded-xl text-xs font-semibold ${
                      active
                        ? 'bg-[#20B879] text-white'
                        : 'bg-[#F7F8FA] dark:bg-[#0D0E12] text-[#777777] dark:text-neutral-500 border border-neutral-200/80 dark:border-neutral-800'
                    }`}
                  >
                    {d}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="h-px bg-neutral-200/70 dark:bg-neutral-800" />

          {/* Smart Shift Mode */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="font-display text-sm font-bold text-[#171717] dark:text-white">
                  Smart Shift Mode
                </h3>
                <p className="text-xs text-[#777777] dark:text-neutral-400">
                  Select your preferred operating window for higher-match requests
                </p>
              </div>
              <Clock className="h-4 w-4 text-[#777777] shrink-0" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {SHIFT_OPTIONS.map((shift) => {
                const selected = shiftPreference === shift.id;
                return (
                  <button
                    key={shift.id}
                    type="button"
                    onClick={() => updateShiftPreference(shift.id)}
                    className={`text-left rounded-2xl p-3.5 border transition-all ${
                      selected
                        ? 'border-[#FF6B35] bg-[#FF6B35]/[0.06] dark:bg-[#FF6B35]/10'
                        : 'border-neutral-200/80 dark:border-neutral-800 bg-[#F7F8FA]/70 dark:bg-[#0D0E12]/60 hover:border-neutral-300 dark:hover:border-neutral-700'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#171717] dark:text-white">
                        {shift.label}
                      </span>
                      <span className="text-[11px] font-mono-num text-[#777777] dark:text-neutral-400">
                        {shift.hours}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-[#777777] dark:text-neutral-400">
                      {shift.bonusHint}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </motion.section>
      </div>

      {/* Earnings Graph + Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Earnings Chart */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.22 }}
          className="lg:col-span-8 rounded-3xl bg-white dark:bg-[#16181F] p-6 border border-neutral-200/80 dark:border-neutral-800"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
            <div>
              <h2 className="font-display text-base font-bold text-[#171717] dark:text-white">
                Earnings Trajectory
              </h2>
              <p className="text-xs text-[#777777] dark:text-neutral-400">
                {graphRange === 'today' ? 'Cumulative earnings progression today' : 'Daily payout comparison this week'}
              </p>
            </div>
            <div className="inline-flex items-center gap-1 rounded-xl bg-[#F7F8FA] dark:bg-[#0D0E12] p-1 border border-neutral-200/60 dark:border-neutral-800 self-start">
              <button
                type="button"
                onClick={() => handleRangeSwitch('today')}
                className={`min-h-[34px] rounded-lg px-3.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  graphRange === 'today'
                    ? 'bg-white dark:bg-[#1E212B] text-[#171717] dark:text-white shadow-sm'
                    : 'text-[#777777] dark:text-neutral-400'
                }`}
              >
                Today
              </button>
              <button
                type="button"
                onClick={() => handleRangeSwitch('week')}
                className={`min-h-[34px] rounded-lg px-3.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  graphRange === 'week'
                    ? 'bg-white dark:bg-[#1E212B] text-[#171717] dark:text-white shadow-sm'
                    : 'text-[#777777] dark:text-neutral-400'
                }`}
              >
                This Week
              </button>
            </div>
          </div>

          {isChartLoading ? (
            <div className="h-[230px] w-full animate-pulse rounded-2xl bg-neutral-100 dark:bg-neutral-800/60" />
          ) : (
            <div className="h-[230px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                  <defs>
                    <linearGradient id="swiftlyAreaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#FF6B35" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="#FF6B35" stopOpacity={0.01} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(120,120,128,0.14)" />
                  <XAxis
                    dataKey="label"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 11, fill: '#777777' }}
                    dy={8}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 11, fill: '#777777' }}
                    tickFormatter={(v) => `₹${v}`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#171717',
                      border: 'none',
                      borderRadius: '12px',
                      color: '#fff',
                      fontSize: '12px',
                    }}
                    formatter={(value) => [`₹${Number(value ?? 0).toLocaleString('en-IN')}`, 'Earnings']}
                  />
                  <Area
                    type="monotone"
                    dataKey="amount"
                    stroke="#FF6B35"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#swiftlyAreaGrad)"
                    animationDuration={700}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </motion.section>

        {/* Quick Actions */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.25 }}
          className="lg:col-span-4 rounded-3xl bg-white dark:bg-[#16181F] p-6 border border-neutral-200/80 dark:border-neutral-800 flex flex-col justify-between"
        >
          <div>
            <h2 className="font-display text-base font-bold text-[#171717] dark:text-white">
              Quick Actions
            </h2>
            <p className="mt-0.5 text-xs text-[#777777] dark:text-neutral-400">
              Jump directly to partner workflows
            </p>

            <div className="mt-4 space-y-2.5">
              <button
                type="button"
                onClick={toggleOnline}
                className="w-full flex items-center justify-between rounded-2xl bg-[#F7F8FA] dark:bg-[#0D0E12] px-4 min-h-[50px] hover:bg-neutral-100 dark:hover:bg-neutral-800/70 transition-colors"
              >
                <span className="flex items-center gap-3 text-sm font-semibold text-[#171717] dark:text-white">
                  <Power className={`h-4 w-4 ${isOnline ? 'text-[#20B879]' : 'text-[#777777]'}`} />
                  {isOnline ? 'Go Offline' : 'Go Online'}
                </span>
                <span className="text-xs font-medium text-[#777777] dark:text-neutral-400">
                  {isOnline ? 'Active' : 'Paused'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('requests')}
                className="w-full flex items-center justify-between rounded-2xl bg-[#F7F8FA] dark:bg-[#0D0E12] px-4 min-h-[50px] hover:bg-neutral-100 dark:hover:bg-neutral-800/70 transition-colors"
              >
                <span className="flex items-center gap-3 text-sm font-semibold text-[#171717] dark:text-white">
                  <Inbox className="h-4 w-4 text-[#FF6B35]" />
                  View Requests
                </span>
                <span className="text-xs font-mono-num font-semibold text-[#FF6B35]">
                  {requests.length} open
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('earnings')}
                className="w-full flex items-center justify-between rounded-2xl bg-[#F7F8FA] dark:bg-[#0D0E12] px-4 min-h-[50px] hover:bg-neutral-100 dark:hover:bg-neutral-800/70 transition-colors"
              >
                <span className="flex items-center gap-3 text-sm font-semibold text-[#171717] dark:text-white">
                  <IndianRupee className="h-4 w-4 text-[#20B879]" />
                  Earnings Breakdown
                </span>
                <ChevronRight className="h-4 w-4 text-[#777777]" />
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('studio3d')}
                className="w-full flex items-center justify-between rounded-2xl bg-[#F7F8FA] dark:bg-[#0D0E12] px-4 min-h-[50px] hover:bg-neutral-100 dark:hover:bg-neutral-800/70 transition-colors"
              >
                <span className="flex items-center gap-3 text-sm font-semibold text-[#171717] dark:text-white">
                  <Box className="h-4 w-4 text-[#FF6B35]" />
                  3D Fleet &amp; Route View
                </span>
                <ChevronRight className="h-4 w-4 text-[#777777]" />
              </button>

              <button
                type="button"
                onClick={() => setSupportOpen(true)}
                className="w-full flex items-center justify-between rounded-2xl bg-[#F7F8FA] dark:bg-[#0D0E12] px-4 min-h-[50px] hover:bg-neutral-100 dark:hover:bg-neutral-800/70 transition-colors"
              >
                <span className="flex items-center gap-3 text-sm font-semibold text-[#171717] dark:text-white">
                  <HelpCircle className="h-4 w-4 text-[#777777]" />
                  Partner Support
                </span>
                <ChevronRight className="h-4 w-4 text-[#777777]" />
              </button>
            </div>
          </div>
        </motion.section>
      </div>

      {/* Recent Delivery Activity */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.28 }}
        className="rounded-3xl bg-white dark:bg-[#16181F] p-6 border border-neutral-200/80 dark:border-neutral-800"
      >
        <div className="flex items-center justify-between gap-4 mb-4">
          <div>
            <h2 className="font-display text-base font-bold text-[#171717] dark:text-white">
              Recent Delivery Activity
            </h2>
            <p className="text-xs text-[#777777] dark:text-neutral-400">
              Your latest completed drops and customer tips
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('earnings')}
            className="inline-flex min-h-[38px] items-center gap-1 text-xs font-semibold text-[#FF6B35] hover:underline whitespace-nowrap"
          >
            Full history <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="divide-y divide-neutral-100 dark:divide-neutral-800/80">
          {transactions.slice(0, 4).map((txn) => (
            <div
              key={txn.id}
              className="flex items-center justify-between gap-4 py-3.5 first:pt-1 last:pb-1"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#F7F8FA] dark:bg-[#0D0E12] text-[#171717] dark:text-white border border-neutral-200/60 dark:border-neutral-800">
                  <MapPin className="h-4 w-4 text-[#FF6B35]" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#171717] dark:text-white truncate">
                    {txn.pickupName} → {txn.dropArea}
                  </p>
                  <p className="text-xs text-[#777777] dark:text-neutral-400 truncate">
                    {txn.orderType} · {txn.distanceKm} km · {txn.durationMins} min · {txn.timestamp}
                  </p>
                </div>
              </div>
              <div className="text-right shrink-0">
                <p className="font-display text-sm font-bold text-[#171717] dark:text-white tabular-nums">
                  +₹{txn.totalEarned}
                </p>
                {txn.tip > 0 && (
                  <p className="text-[11px] font-medium text-[#20B879] tabular-nums">
                    incl. ₹{txn.tip} tip
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </motion.section>

      {/* Support Modal */}
      {supportOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
          onClick={() => setSupportOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl bg-white dark:bg-[#16181F] p-6 border border-neutral-200 dark:border-neutral-800 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#171717] dark:text-white">
                Partner Support Desk
              </h3>
              <button
                type="button"
                onClick={() => setSupportOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-xl text-[#777777] hover:bg-neutral-100 dark:hover:bg-neutral-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="text-sm text-[#777777] dark:text-neutral-400">
              Need help with an order handoff, payout adjustment, or vehicle update? Select an issue to log a priority callback.
            </p>
            <div className="space-y-2">
              {[
                'Report restaurant delay or closed store',
                'Customer unreachable at drop-off',
                'Payout or surge bonus inquiry',
                'Emergency roadside assistance',
              ].map((topic) => (
                <button
                  key={topic}
                  type="button"
                  onClick={() => {
                    setSupportOpen(false);
                    showToast('Support ticket logged', `Partner Ops notified regarding: ${topic}`, 'success');
                  }}
                  className="w-full flex items-center justify-between rounded-2xl bg-[#F7F8FA] dark:bg-[#0D0E12] px-4 py-3 text-left text-sm font-medium text-[#171717] dark:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                >
                  <span>{topic}</span>
                  <ChevronRight className="h-4 w-4 text-[#777777] shrink-0" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <NotificationDrawer open={notifOpen} onClose={() => setNotifOpen(false)} />
    </div>
  );
};
