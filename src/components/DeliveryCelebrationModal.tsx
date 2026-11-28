import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Check, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AnimatedCounter } from './AnimatedCounter';
import { ProgressRing } from './ProgressRing';

export const DeliveryCelebrationModal: React.FC = () => {
  const { celebration, dismissCelebration, setActiveTab } = useApp();

  if (!celebration) return null;

  const goalPct = Math.min(100, Math.round((celebration.newDailyTotal / celebration.dailyGoal) * 100));

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
        onClick={dismissCelebration}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 12 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-md overflow-hidden rounded-3xl bg-white dark:bg-[#16181F] p-7 border border-neutral-200/80 dark:border-neutral-800 shadow-2xl text-center"
        >
          {/* Animated check emblem */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 320, damping: 20, delay: 0.08 }}
            className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#20B879]/15 text-[#20B879]"
          >
            <Check className="h-8 w-8 stroke-[2.6]" />
          </motion.div>

          <p className="mt-4 text-xs font-semibold text-[#20B879] tracking-wide">
            {celebration.orderCode} · {celebration.pickupName} to {celebration.dropArea}
          </p>
          <h2 className="mt-1.5 font-display text-2xl font-bold text-[#171717] dark:text-white">
            Delivery completed!
          </h2>

          {/* Earned highlight */}
          <div className="mt-5 rounded-2xl bg-[#F7F8FA] dark:bg-[#0D0E12] py-4 px-5 border border-neutral-200/70 dark:border-neutral-800">
            <p className="text-xs text-[#777777] dark:text-neutral-400">Amount earned on this trip</p>
            <p className="mt-1 font-display text-4xl font-extrabold text-[#171717] dark:text-white tabular-nums">
              +₹<AnimatedCounter value={celebration.earned} durationMs={550} />
            </p>
            {celebration.bonus > 0 && (
              <p className="mt-1 text-xs font-medium text-[#20B879]">
                Includes ₹{celebration.bonus} peak surge bonus
              </p>
            )}
          </div>

          {/* Updated Daily Total & Goal Ring */}
          <div className="mt-4 flex items-center justify-between gap-4 rounded-2xl border border-neutral-200/70 dark:border-neutral-800 px-5 py-3.5 text-left">
            <div>
              <p className="text-xs text-[#777777] dark:text-neutral-400">Updated daily total</p>
              <p className="mt-0.5 font-display text-xl font-bold text-[#171717] dark:text-white tabular-nums">
                ₹<AnimatedCounter value={celebration.newDailyTotal} durationMs={650} />
              </p>
              <p className="text-xs text-[#777777] dark:text-neutral-400 mt-0.5">
                Goal: ₹{celebration.dailyGoal.toLocaleString('en-IN')}
              </p>
            </div>
            <ProgressRing progress={goalPct} size={68} strokeWidth={6} color="#20B879">
              <span className="text-xs font-bold text-[#171717] dark:text-white tabular-nums">
                {goalPct}%
              </span>
            </ProgressRing>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3">
            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={() => {
                dismissCelebration();
                setActiveTab('dashboard');
              }}
              className="min-h-[46px] rounded-2xl border border-neutral-200 dark:border-neutral-700 text-sm font-semibold text-[#171717] dark:text-white hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors"
            >
              Dashboard
            </motion.button>
            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={() => {
                dismissCelebration();
                setActiveTab('requests');
              }}
              className="min-h-[46px] rounded-2xl bg-[#FF6B35] text-sm font-semibold text-white hover:bg-[#eb5c28] transition-colors inline-flex items-center justify-center gap-1.5"
            >
              <span>Next Order</span>
              <ArrowRight className="h-4 w-4" />
            </motion.button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};
