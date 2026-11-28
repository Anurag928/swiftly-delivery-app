import React, { useEffect } from 'react';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const SplashScreen: React.FC = () => {
  const { dismissSplash } = useApp();

  useEffect(() => {
    const timer = window.setTimeout(() => {
      dismissSplash();
    }, 1850);
    return () => window.clearTimeout(timer);
  }, [dismissSplash]);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.02 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      onClick={dismissSplash}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#FFFFFF] via-[#F7F8FA] to-[#EFF1F5] dark:from-[#0D0E12] dark:via-[#12141B] dark:to-[#181B24] cursor-pointer select-none px-6"
    >
      {/* Subtle ambient glow */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 0.55, scale: 1 }}
        transition={{ duration: 1.1, ease: 'easeOut' }}
        className="pointer-events-none absolute h-[420px] w-[420px] rounded-full bg-gradient-to-tr from-[#FF6B35]/12 via-[#FF6B35]/4 to-[#20B879]/10 blur-3xl"
      />

      <div className="relative z-10 flex flex-col items-center text-center">
        {/* Brand emblem + route trace */}
        <motion.div
          initial={{ scale: 0.84, opacity: 0, y: 10 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="mb-7 flex h-20 w-20 items-center justify-center rounded-[24px] bg-[#171717] dark:bg-white shadow-[0_14px_34px_rgba(23,23,23,0.16)] dark:shadow-[0_14px_34px_rgba(0,0,0,0.45)]"
        >
          <svg width="42" height="42" viewBox="0 0 42 42" fill="none" aria-hidden="true">
            <motion.path
              d="M9 28C13.5 28 15 14 21 14C27 14 26 24 33 14"
              stroke="#FF6B35"
              strokeWidth="3.2"
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.9, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
            />
            <motion.circle
              cx="9"
              cy="28"
              r="3"
              fill="#20B879"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.15, duration: 0.3 }}
            />
            <motion.circle
              cx="33"
              cy="14"
              r="3.2"
              className="fill-white dark:fill-[#171717]"
              stroke="#FF6B35"
              strokeWidth="2"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.75, duration: 0.3 }}
            />
          </svg>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 8, letterSpacing: '0.18em' }}
          animate={{ opacity: 1, y: 0, letterSpacing: '0.12em' }}
          transition={{ duration: 0.55, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
          className="font-display text-3xl sm:text-4xl font-extrabold text-[#171717] dark:text-white tracking-[0.12em]"
        >
          SWIFTLY
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.32 }}
          className="mt-2.5 text-sm font-medium text-[#777777] dark:text-neutral-400"
        >
          Delivery Partner Platform
        </motion.p>

        {/* Subtle progress trace */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.45 }}
          className="mt-8 h-1 w-32 overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-800"
        >
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: '0%' }}
            transition={{ duration: 1.25, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="h-full w-full rounded-full bg-gradient-to-r from-[#FF6B35] to-[#20B879]"
          />
        </motion.div>

        <motion.button
          type="button"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7 }}
          onClick={dismissSplash}
          className="mt-6 inline-flex items-center gap-1.5 text-xs font-medium text-[#777777] hover:text-[#171717] dark:text-neutral-400 dark:hover:text-white transition-colors min-h-[44px] px-4"
        >
          Continue <ArrowRight className="h-3.5 w-3.5" />
        </motion.button>
      </div>
    </motion.div>
  );
};
