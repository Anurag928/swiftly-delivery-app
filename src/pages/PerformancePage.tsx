import React from 'react';
import { motion } from 'motion/react';
import { Award, CheckCircle2, Clock, Package, Star, Zap } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useApp } from '../context/AppContext';
import { buildAchievements } from '../data/mockData';
import { ProgressRing } from '../components/ProgressRing';
import { AnimatedCounter } from '../components/AnimatedCounter';

export const PerformancePage: React.FC = () => {
  const { stats, weeklySeries, streakDays } = useApp();

  const achievements = buildAchievements(
    stats.completedDeliveries,
    stats.avgDeliveryMins,
    stats.rating
  );

  const getBadgeIcon = (key: 'package' | 'zap' | 'star' | 'award') => {
    switch (key) {
      case 'package':
        return Package;
      case 'zap':
        return Zap;
      case 'star':
        return Star;
      case 'award':
        return Award;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#171717] dark:text-white">
          Performance &amp; Milestones
        </h1>
        <p className="mt-1 text-sm text-[#777777] dark:text-neutral-400">
          Reliability metrics, speed benchmarks, and unlocked partner badges
        </p>
      </div>

      {/* Ring Metrics Row */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl bg-white dark:bg-[#16181F] p-6 border border-neutral-200/80 dark:border-neutral-800 flex items-center gap-5"
        >
          <ProgressRing progress={stats.acceptanceRate} size={86} strokeWidth={8} color="#FF6B35">
            <span className="font-display text-base font-bold text-[#171717] dark:text-white tabular-nums">
              {stats.acceptanceRate}%
            </span>
          </ProgressRing>
          <div>
            <p className="text-xs font-medium text-[#777777] dark:text-neutral-400">Acceptance Rate</p>
            <p className="mt-1 font-display text-lg font-bold text-[#171717] dark:text-white">
              Priority Eligible
            </p>
            <p className="mt-0.5 text-xs text-[#20B879]">Above 90% threshold</p>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="rounded-3xl bg-white dark:bg-[#16181F] p-6 border border-neutral-200/80 dark:border-neutral-800 flex items-center gap-5"
        >
          <ProgressRing progress={stats.completionRate} size={86} strokeWidth={8} color="#20B879">
            <span className="font-display text-base font-bold text-[#171717] dark:text-white tabular-nums">
              {stats.completionRate}%
            </span>
          </ProgressRing>
          <div>
            <p className="text-xs font-medium text-[#777777] dark:text-neutral-400">Completion Rate</p>
            <p className="mt-1 font-display text-lg font-bold text-[#171717] dark:text-white">
              Highly Reliable
            </p>
            <p className="mt-0.5 text-xs text-[#777777] dark:text-neutral-400">
              Zero cancellations this week
            </p>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="rounded-3xl bg-white dark:bg-[#16181F] p-6 border border-neutral-200/80 dark:border-neutral-800 flex items-center gap-5"
        >
          <ProgressRing
            progress={Math.round((stats.rating / 5) * 100)}
            size={86}
            strokeWidth={8}
            color="#171717"
            trackColorClass="text-neutral-200 dark:text-neutral-800"
          >
            <span className="font-display text-base font-bold text-[#171717] dark:text-white tabular-nums">
              {stats.rating.toFixed(2)}
            </span>
          </ProgressRing>
          <div>
            <p className="text-xs font-medium text-[#777777] dark:text-neutral-400">Customer Rating</p>
            <p className="mt-1 font-display text-lg font-bold text-[#171717] dark:text-white">
              Top Partner Tier
            </p>
            <p className="mt-0.5 text-xs text-[#20B879]">4.8+ bonus tier active</p>
          </div>
        </motion.div>
      </section>

      {/* Secondary Stat Strip + Weekly Performance Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Summary */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.14 }}
          className="lg:col-span-4 rounded-3xl bg-white dark:bg-[#16181F] p-6 border border-neutral-200/80 dark:border-neutral-800 flex flex-col justify-between gap-5"
        >
          <div>
            <h2 className="font-display text-base font-bold text-[#171717] dark:text-white">
              Core Benchmarks
            </h2>
            <p className="text-xs text-[#777777] dark:text-neutral-400 mt-0.5">
              Cumulative lifetime activity
            </p>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between py-3 border-b border-neutral-100 dark:border-neutral-800">
              <span className="flex items-center gap-2.5 text-sm text-[#777777] dark:text-neutral-400">
                <Package className="h-4 w-4 text-[#FF6B35]" />
                Total Deliveries
              </span>
              <span className="font-display text-lg font-bold text-[#171717] dark:text-white tabular-nums">
                <AnimatedCounter value={stats.completedDeliveries} />
              </span>
            </div>

            <div className="flex items-center justify-between py-3 border-b border-neutral-100 dark:border-neutral-800">
              <span className="flex items-center gap-2.5 text-sm text-[#777777] dark:text-neutral-400">
                <Clock className="h-4 w-4 text-[#20B879]" />
                Avg. Delivery Time
              </span>
              <span className="font-display text-lg font-bold text-[#171717] dark:text-white tabular-nums">
                {stats.avgDeliveryMins} min
              </span>
            </div>

            <div className="flex items-center justify-between py-3">
              <span className="flex items-center gap-2.5 text-sm text-[#777777] dark:text-neutral-400">
                <Zap className="h-4 w-4 text-[#FF6B35]" />
                Active Streak
              </span>
              <span className="font-display text-lg font-bold text-[#171717] dark:text-white tabular-nums">
                {streakDays} days
              </span>
            </div>
          </div>

          <div className="rounded-2xl bg-[#F7F8FA] dark:bg-[#0D0E12] p-4 text-xs text-[#777777] dark:text-neutral-300">
            <p className="font-semibold text-[#171717] dark:text-white">Insight</p>
            <p className="mt-1 leading-relaxed">
              Your average pickup-to-drop speed of {stats.avgDeliveryMins} minutes ranks in the top 8% of Hyderabad West riders.
            </p>
          </div>
        </motion.section>

        {/* Weekly Deliveries Chart */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.18 }}
          className="lg:col-span-8 rounded-3xl bg-white dark:bg-[#16181F] p-6 border border-neutral-200/80 dark:border-neutral-800"
        >
          <div className="mb-5">
            <h2 className="font-display text-base font-bold text-[#171717] dark:text-white">
              Weekly Delivery Volume
            </h2>
            <p className="text-xs text-[#777777] dark:text-neutral-400">
              Completed orders per day across the current week
            </p>
          </div>

          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklySeries} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(120,120,128,0.14)" />
                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12, fill: '#777777' }}
                  dy={8}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11, fill: '#777777' }}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(32,184,121,0.08)' }}
                  contentStyle={{
                    backgroundColor: '#171717',
                    border: 'none',
                    borderRadius: '12px',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                  formatter={(value) => [`${Number(value ?? 0)} orders`, 'Completed']}
                />
                <Bar dataKey="deliveries" fill="#20B879" radius={[8, 8, 2, 2]} maxBarSize={42} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.section>
      </div>

      {/* Achievement Badges */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.22 }}
        className="rounded-3xl bg-white dark:bg-[#16181F] p-6 border border-neutral-200/80 dark:border-neutral-800"
      >
        <div className="mb-5">
          <h2 className="font-display text-base font-bold text-[#171717] dark:text-white">
            Achievement Badges
          </h2>
          <p className="text-xs text-[#777777] dark:text-neutral-400">
            Unlock milestone rewards as you deliver consistently
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {achievements.map((badge) => {
            const Icon = getBadgeIcon(badge.iconKey);
            const pct = Math.min(100, Math.round((badge.current / badge.target) * 100));

            return (
              <div
                key={badge.id}
                className="rounded-2xl bg-[#F7F8FA] dark:bg-[#0D0E12] p-5 border border-neutral-200/70 dark:border-neutral-800 flex flex-col justify-between gap-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3.5">
                    <div
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${
                        badge.unlocked
                          ? 'bg-[#20B879]/15 text-[#20B879]'
                          : 'bg-neutral-200/70 dark:bg-neutral-800 text-[#777777]'
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-display text-sm font-bold text-[#171717] dark:text-white">
                        {badge.title}
                      </h3>
                      <p className="mt-0.5 text-xs text-[#777777] dark:text-neutral-400">
                        {badge.description}
                      </p>
                    </div>
                  </div>
                  {badge.unlocked && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#20B879] whitespace-nowrap shrink-0">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Unlocked
                    </span>
                  )}
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="text-[#777777] dark:text-neutral-400">Progress</span>
                    <span className="font-mono-num font-semibold text-[#171717] dark:text-white">
                      {badge.current} / {badge.target} {badge.unit}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-neutral-200/80 dark:bg-neutral-800">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                      className={`h-full rounded-full ${
                        badge.unlocked ? 'bg-[#20B879]' : 'bg-[#FF6B35]'
                      }`}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </motion.section>
    </div>
  );
};
