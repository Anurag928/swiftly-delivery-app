import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Calendar, Download, IndianRupee, TrendingUp } from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useApp } from '../context/AppContext';
import { AnimatedCounter } from '../components/AnimatedCounter';
import { OrderType } from '../types';

type ChartMode = 'daily' | 'weekly' | 'monthly';
type DayFilter = 'All' | 'Today' | 'Yesterday' | 'Earlier this week';

export const EarningsPage: React.FC = () => {
  const { earnings, transactions, dailySeries, weeklySeries, monthlySeries, showToast } = useApp();

  const [chartMode, setChartMode] = useState<ChartMode>('weekly');
  const [dayFilter, setDayFilter] = useState<DayFilter>('All');
  const [typeFilter, setTypeFilter] = useState<'All' | OrderType>('All');

  const filteredTransactions = useMemo(() => {
    return transactions.filter((txn) => {
      const matchDay = dayFilter === 'All' || txn.dayGroup === dayFilter;
      const matchType = typeFilter === 'All' || txn.orderType === typeFilter;
      return matchDay && matchType;
    });
  }, [dayFilter, transactions, typeFilter]);

  const activeChartData =
    chartMode === 'daily'
      ? dailySeries
      : chartMode === 'weekly'
      ? weeklySeries
      : monthlySeries;

  const handleExportCsv = () => {
    const header = 'OrderCode,Pickup,DropArea,Type,DistanceKm,BasePay,Bonus,Tip,TotalINR,Time';
    const rows = filteredTransactions.map(
      (t) =>
        `${t.orderCode},"${t.pickupName}","${t.dropArea}",${t.orderType},${t.distanceKm},${t.basePay},${t.bonus},${t.tip},${t.totalEarned},"${t.timestamp}"`
    );
    const csv = [header, ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'swiftly-earnings-statement.csv';
    link.click();
    URL.revokeObjectURL(url);
    showToast('Statement exported', 'Downloaded earnings statement CSV.', 'success');
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#171717] dark:text-white">
            Earnings &amp; Payouts
          </h1>
          <p className="mt-1 text-sm text-[#777777] dark:text-neutral-400">
            Transparent trip-by-trip breakdowns, incentives, and payout trends
          </p>
        </div>

        <motion.button
          type="button"
          whileTap={{ scale: 0.97 }}
          onClick={handleExportCsv}
          className="min-h-[44px] rounded-2xl bg-white dark:bg-[#16181F] border border-neutral-200 dark:border-neutral-800 px-4 text-xs font-semibold text-[#171717] dark:text-white hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors inline-flex items-center gap-2 self-start sm:self-auto whitespace-nowrap"
        >
          <Download className="h-4 w-4 text-[#FF6B35]" />
          <span>Export Statement</span>
        </motion.button>
      </div>

      {/* 4 Summary Metrics */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl bg-white dark:bg-[#16181F] p-5 border border-neutral-200/80 dark:border-neutral-800"
        >
          <p className="text-xs font-medium text-[#777777] dark:text-neutral-400">Today&apos;s Earnings</p>
          <p className="mt-2 font-display text-2xl sm:text-3xl font-extrabold text-[#171717] dark:text-white tabular-nums">
            ₹<AnimatedCounter value={earnings.today} />
          </p>
          <p className="mt-1 text-xs text-[#20B879] font-medium inline-flex items-center gap-1">
            <TrendingUp className="h-3.5 w-3.5" /> On track for goal
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.04 }}
          className="rounded-2xl bg-white dark:bg-[#16181F] p-5 border border-neutral-200/80 dark:border-neutral-800"
        >
          <p className="text-xs font-medium text-[#777777] dark:text-neutral-400">This Week</p>
          <p className="mt-2 font-display text-2xl sm:text-3xl font-extrabold text-[#171717] dark:text-white tabular-nums">
            ₹<AnimatedCounter value={earnings.week} />
          </p>
          <p className="mt-1 text-xs text-[#777777] dark:text-neutral-400">
            Mon – Sun cycle
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08 }}
          className="rounded-2xl bg-white dark:bg-[#16181F] p-5 border border-neutral-200/80 dark:border-neutral-800"
        >
          <p className="text-xs font-medium text-[#777777] dark:text-neutral-400">This Month</p>
          <p className="mt-2 font-display text-2xl sm:text-3xl font-extrabold text-[#171717] dark:text-white tabular-nums">
            ₹<AnimatedCounter value={earnings.month} />
          </p>
          <p className="mt-1 text-xs text-[#777777] dark:text-neutral-400">
            Settled weekly to HDFC
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.12 }}
          className="rounded-2xl bg-white dark:bg-[#16181F] p-5 border border-neutral-200/80 dark:border-neutral-800"
        >
          <p className="text-xs font-medium text-[#777777] dark:text-neutral-400">Total Incentives</p>
          <p className="mt-2 font-display text-2xl sm:text-3xl font-extrabold text-[#20B879] tabular-nums">
            ₹<AnimatedCounter value={earnings.incentives} />
          </p>
          <p className="mt-1 text-xs text-[#777777] dark:text-neutral-400">
            Surge &amp; streak bonuses
          </p>
        </motion.div>
      </section>

      {/* Interactive Analytics Chart */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="rounded-3xl bg-white dark:bg-[#16181F] p-6 border border-neutral-200/80 dark:border-neutral-800"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="font-display text-base font-bold text-[#171717] dark:text-white">
              {chartMode === 'daily'
                ? 'Daily Earnings Curve'
                : chartMode === 'weekly'
                ? 'Weekly Day-by-Day Comparison'
                : 'Monthly Trend'}
            </h2>
            <p className="text-xs text-[#777777] dark:text-neutral-400">
              {chartMode === 'daily'
                ? 'Hourly earnings accumulated today'
                : chartMode === 'weekly'
                ? 'Comparison across the last 7 days'
                : '4-week payout progression'}
            </p>
          </div>

          <div className="inline-flex items-center gap-1 rounded-xl bg-[#F7F8FA] dark:bg-[#0D0E12] p-1 border border-neutral-200/60 dark:border-neutral-800 self-start">
            {([
              { id: 'daily', label: 'Daily' },
              { id: 'weekly', label: 'Weekly' },
              { id: 'monthly', label: 'Monthly' },
            ] as const).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setChartMode(tab.id)}
                className={`min-h-[36px] rounded-lg px-3.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  chartMode === tab.id
                    ? 'bg-white dark:bg-[#1E212B] text-[#171717] dark:text-white shadow-sm'
                    : 'text-[#777777] dark:text-neutral-400 hover:text-[#171717] dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="h-[270px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            {chartMode === 'weekly' ? (
              <BarChart data={activeChartData} margin={{ top: 8, right: 8, left: -14, bottom: 0 }}>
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
                  tickFormatter={(v) => `₹${v}`}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(255,107,53,0.08)' }}
                  contentStyle={{
                    backgroundColor: '#171717',
                    border: 'none',
                    borderRadius: '12px',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                  formatter={(value) => [`₹${Number(value ?? 0).toLocaleString('en-IN')}`, 'Earnings']}
                />
                <Bar dataKey="amount" fill="#FF6B35" radius={[8, 8, 2, 2]} maxBarSize={44} />
              </BarChart>
            ) : (
              <AreaChart data={activeChartData} margin={{ top: 8, right: 8, left: -14, bottom: 0 }}>
                <defs>
                  <linearGradient id="earningsArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#20B879" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#20B879" stopOpacity={0.01} />
                  </linearGradient>
                </defs>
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
                  stroke="#20B879"
                  strokeWidth={2.5}
                  fill="url(#earningsArea)"
                />
              </AreaChart>
            )}
          </ResponsiveContainer>
        </div>
      </motion.section>

      {/* Delivery-wise Earnings History with Date & Type Filters */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="rounded-3xl bg-white dark:bg-[#16181F] p-6 border border-neutral-200/80 dark:border-neutral-800"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-neutral-100 dark:border-neutral-800">
          <div>
            <h2 className="font-display text-base font-bold text-[#171717] dark:text-white">
              Delivery-wise Earnings History
            </h2>
            <p className="text-xs text-[#777777] dark:text-neutral-400">
              Showing {filteredTransactions.length} completed {filteredTransactions.length === 1 ? 'trip' : 'trips'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Date Filter */}
            <div className="inline-flex items-center gap-1 rounded-xl bg-[#F7F8FA] dark:bg-[#0D0E12] p-1 border border-neutral-200/60 dark:border-neutral-800">
              <Calendar className="h-3.5 w-3.5 text-[#777777] ml-2 mr-1" />
              {(['All', 'Today', 'Yesterday', 'Earlier this week'] as const).map((day) => (
                <button
                  key={day}
                  type="button"
                  onClick={() => setDayFilter(day)}
                  className={`min-h-[32px] rounded-lg px-2.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    dayFilter === day
                      ? 'bg-white dark:bg-[#1E212B] text-[#171717] dark:text-white shadow-sm font-semibold'
                      : 'text-[#777777] dark:text-neutral-400'
                  }`}
                >
                  {day}
                </button>
              ))}
            </div>

            {/* Category Filter */}
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as 'All' | OrderType)}
              aria-label="Filter by order type"
              className="min-h-[38px] rounded-xl bg-[#F7F8FA] dark:bg-[#0D0E12] border border-neutral-200/80 dark:border-neutral-800 px-3 text-xs font-semibold text-[#171717] dark:text-white focus:outline-none focus:border-[#FF6B35]"
            >
              <option value="All">All Categories</option>
              <option value="Food">Food</option>
              <option value="Grocery">Grocery</option>
              <option value="Parcel">Parcel</option>
              <option value="Pharmacy">Pharmacy</option>
            </select>
          </div>
        </div>

        {filteredTransactions.length === 0 ? (
          <div className="py-12 text-center">
            <IndianRupee className="h-8 w-8 text-neutral-300 dark:text-neutral-700 mx-auto mb-2" />
            <p className="text-sm font-semibold text-[#171717] dark:text-white">No trips match this filter</p>
            <button
              type="button"
              onClick={() => {
                setDayFilter('All');
                setTypeFilter('All');
              }}
              className="mt-3 text-xs font-semibold text-[#FF6B35] hover:underline"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="divide-y divide-neutral-100 dark:divide-neutral-800/80">
            {filteredTransactions.map((txn) => (
              <div
                key={txn.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-4"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono-num text-xs font-semibold text-[#FF6B35]">
                      {txn.orderCode}
                    </span>
                    <span className="text-xs text-[#777777] dark:text-neutral-500">·</span>
                    <span className="text-xs text-[#777777] dark:text-neutral-400">
                      {txn.timestamp}
                    </span>
                  </div>
                  <p className="mt-0.5 text-sm font-bold text-[#171717] dark:text-white truncate">
                    {txn.pickupName} → {txn.dropArea}
                  </p>
                  <p className="mt-0.5 text-xs text-[#777777] dark:text-neutral-400 tabular-nums">
                    {txn.orderType} · {txn.distanceKm} km · {txn.durationMins} min · Base ₹{txn.basePay} · Bonus ₹{txn.bonus}
                    {txn.tip > 0 ? ` · Tip ₹${txn.tip}` : ''}
                  </p>
                </div>

                <div className="sm:text-right flex sm:block items-center justify-between shrink-0">
                  <p className="font-display text-lg font-extrabold text-[#171717] dark:text-white tabular-nums">
                    +₹{txn.totalEarned}
                  </p>
                  <p className="text-xs font-medium text-[#20B879] tabular-nums">
                    {txn.rating.toFixed(1)} ★ rated
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </motion.section>
    </div>
  );
};
