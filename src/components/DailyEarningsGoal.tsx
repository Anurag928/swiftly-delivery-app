import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Check, Target } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ProgressRing } from './ProgressRing';
import { AnimatedCounter } from './AnimatedCounter';

const GOAL_PRESETS = [1500, 2000, 2500, 3000];

export const DailyEarningsGoal: React.FC = () => {
  const { earnings, dailyGoal, updateDailyGoal } = useApp();
  const [inputValue, setInputValue] = useState(String(dailyGoal));
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    setInputValue(String(dailyGoal));
    setErrorMsg(null);
  }, [dailyGoal]);

  const safeGoal = Math.max(1, dailyGoal);
  const rawProgress = Math.round((earnings.today / safeGoal) * 100);
  const ringProgress = Math.min(100, Math.max(0, rawProgress));
  const remaining = Math.max(0, dailyGoal - earnings.today);
  const surplus = Math.max(0, earnings.today - dailyGoal);
  const goalReached = earnings.today >= dailyGoal;

  const parsedInput = Number(inputValue);
  const isDirty = Number.isFinite(parsedInput) && parsedInput !== dailyGoal;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(inputValue.trim());
    if (!Number.isFinite(numeric) || numeric < 500 || numeric > 20000) {
      setErrorMsg('Enter an amount between ₹500 and ₹20,000.');
      return;
    }
    setErrorMsg(null);
    updateDailyGoal(numeric);
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.14 }}
      aria-label="Daily Earnings Goal"
      className="lg:col-span-5 rounded-3xl bg-white dark:bg-[#16181F] p-6 border border-neutral-200/80 dark:border-neutral-800 flex flex-col justify-between gap-5"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-base font-bold text-[#171717] dark:text-white">
            Daily Earnings Goal
          </h2>
          <p className="mt-0.5 text-xs text-[#777777] dark:text-neutral-400 tabular-nums">
            {goalReached
              ? `Target reached · +₹${surplus.toLocaleString('en-IN')} above goal`
              : `₹${remaining.toLocaleString('en-IN')} away from your ₹${dailyGoal.toLocaleString('en-IN')} target`}
          </p>
        </div>
        <div
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
            goalReached
              ? 'bg-[#20B879]/12 text-[#20B879]'
              : 'bg-[#FF6B35]/12 text-[#FF6B35]'
          }`}
        >
          <Target className="h-4 w-4" />
        </div>
      </div>

      {/* Circular SVG + Framer Motion Progress Indicator */}
      <div className="flex items-center gap-6 py-1">
        <ProgressRing
          progress={ringProgress}
          size={116}
          strokeWidth={10}
          color={goalReached ? '#20B879' : '#FF6B35'}
        >
          <span className="font-display text-xl font-extrabold text-[#171717] dark:text-white tabular-nums">
            {rawProgress}%
          </span>
          <span className="text-[10px] font-medium text-[#777777] dark:text-neutral-400">
            of goal
          </span>
        </ProgressRing>

        <div className="space-y-3 flex-1 min-w-0">
          <div>
            <p className="text-xs text-[#777777] dark:text-neutral-400">Earned today</p>
            <p className="font-display text-2xl font-bold text-[#171717] dark:text-white tabular-nums">
              ₹<AnimatedCounter value={earnings.today} />
            </p>
          </div>
          <div className="h-px bg-neutral-100 dark:bg-neutral-800" />
          <div className="flex items-baseline justify-between gap-2">
            <div>
              <p className="text-xs text-[#777777] dark:text-neutral-400">Daily target</p>
              <p className="font-display text-base font-bold text-[#171717] dark:text-neutral-200 tabular-nums">
                ₹{dailyGoal.toLocaleString('en-IN')}
              </p>
            </div>
            <span
              className={`text-xs font-semibold tabular-nums ${
                goalReached ? 'text-[#20B879]' : 'text-[#FF6B35]'
              }`}
            >
              {goalReached ? 'Completed' : `${100 - ringProgress}% left`}
            </span>
          </div>
        </div>
      </div>

      {/* Editable Goal Input & Presets */}
      <form
        onSubmit={handleSubmit}
        className="pt-4 border-t border-neutral-200/80 dark:border-neutral-800 space-y-2.5"
      >
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor="daily-goal-input"
            className="text-xs font-semibold text-[#171717] dark:text-neutral-200"
          >
            Edit Daily Goal
          </label>
          <div className="flex items-center gap-1">
            {GOAL_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => {
                  setInputValue(String(preset));
                  setErrorMsg(null);
                  updateDailyGoal(preset);
                }}
                className={`min-h-[26px] rounded-lg px-2 text-[11px] font-semibold tabular-nums transition-colors ${
                  dailyGoal === preset
                    ? 'bg-[#171717] dark:bg-white text-white dark:text-[#171717]'
                    : 'bg-[#F7F8FA] dark:bg-[#0D0E12] text-[#777777] dark:text-neutral-400 hover:text-[#171717] dark:hover:text-white'
                }`}
              >
                ₹{preset.toLocaleString('en-IN')}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-[#777777] dark:text-neutral-400">
              ₹
            </span>
            <input
              id="daily-goal-input"
              type="number"
              inputMode="numeric"
              min={500}
              max={20000}
              step={50}
              value={inputValue}
              onChange={(e) => {
                setInputValue(e.target.value);
                if (errorMsg) setErrorMsg(null);
              }}
              aria-label="Daily earnings goal amount in rupees"
              className="w-full min-h-[42px] rounded-xl border border-neutral-200 dark:border-neutral-700 bg-[#F7F8FA] dark:bg-[#0D0E12] pl-8 pr-3 text-sm font-semibold text-[#171717] dark:text-white tabular-nums focus:outline-none focus:border-[#FF6B35] focus:ring-2 focus:ring-[#FF6B35]/20 transition-colors"
            />
          </div>
          <motion.button
            type="submit"
            whileTap={{ scale: 0.97 }}
            className={`min-h-[42px] rounded-xl px-4 text-xs font-semibold transition-colors inline-flex items-center gap-1.5 whitespace-nowrap ${
              isDirty
                ? 'bg-[#FF6B35] hover:bg-[#eb5c28] text-white'
                : 'bg-[#171717] dark:bg-white text-white dark:text-[#171717] hover:bg-neutral-800 dark:hover:bg-neutral-100'
            }`}
          >
            <Check className="h-3.5 w-3.5" />
            <span>Update</span>
          </motion.button>
        </div>

        {errorMsg && (
          <p className="text-[11px] font-medium text-red-600 dark:text-red-400">
            {errorMsg}
          </p>
        )}
      </form>
    </motion.section>
  );
};
