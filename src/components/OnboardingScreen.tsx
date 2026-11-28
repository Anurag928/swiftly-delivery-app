import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, CheckCircle2, Clock, IndianRupee, MapPin } from 'lucide-react';
import { ONBOARDING_DELIVERIES_IMG, ONBOARDING_TRACKING_IMG } from '../data/mockData';
import { useApp } from '../context/AppContext';

interface SlideData {
  id: number;
  kicker: string;
  title: string;
  description: string;
  image?: string;
  imageAlt?: string;
}

const SLIDES: SlideData[] = [
  {
    id: 0,
    kicker: '01 · Precision Dispatch',
    title: 'Your deliveries. Your earnings.',
    description:
      'Accept food, grocery, and express parcel orders nearby with transparent payouts shown upfront before every ride.',
    image: ONBOARDING_DELIVERIES_IMG,
    imageAlt: 'Electric delivery scooter beside a prepared parcel box',
  },
  {
    id: 1,
    kicker: '02 · Clear Guidance',
    title: 'Every delivery moves you forward.',
    description:
      'Follow crisp step-by-step pickup and drop-off milestones with clean route clarity and instant customer notes.',
    image: ONBOARDING_TRACKING_IMG,
    imageAlt: 'Isometric urban route connecting pickup and destination markers',
  },
  {
    id: 2,
    kicker: '03 · Flexible Shifts',
    title: 'Start earning on your schedule.',
    description:
      'Set daily earnings targets, pick peak hours with Smart Shift Mode, and track every rupee in real time.',
  },
];

const EarningsIllustration: React.FC = () => {
  const bars = [
    { day: 'Mon', h: 48, amount: '₹960' },
    { day: 'Tue', h: 62, amount: '₹1,120' },
    { day: 'Wed', h: 44, amount: '₹890' },
    { day: 'Thu', h: 70, amount: '₹1,210' },
    { day: 'Fri', h: 86, amount: '₹1,380', highlight: true },
    { day: 'Sat', h: 66, amount: '₹1,050' },
    { day: 'Sun', h: 78, amount: '₹1,240' },
  ];

  return (
    <div className="relative flex h-full w-full flex-col justify-between bg-gradient-to-br from-[#FFFFFF] via-[#F7F8FA] to-[#EFF2F6] dark:from-[#16181F] dark:via-[#191C24] dark:to-[#1E222C] p-6 sm:p-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#777777] dark:text-neutral-400">Daily Target Progress</p>
          <p className="mt-1 font-display text-3xl font-bold tracking-tight text-[#171717] dark:text-white tabular-nums">
            ₹1,240
          </p>
          <p className="mt-1 text-xs font-medium text-[#20B879]">+18% higher than yesterday</p>
        </div>
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#20B879]/12 text-[#20B879]">
          <IndianRupee className="h-5 w-5" />
        </div>
      </div>

      {/* Animated minimalist bar chart */}
      <div className="my-5 flex items-end justify-between gap-2.5 h-36 px-1">
        {bars.map((bar, idx) => (
          <div key={bar.day} className="flex flex-1 flex-col items-center gap-2 h-full justify-end">
            <motion.div
              initial={{ scaleY: 0 }}
              animate={{ scaleY: 1 }}
              transition={{ duration: 0.5, delay: 0.1 + idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
              style={{ height: `${bar.h}%`, originY: 1 }}
              className={`w-full max-w-[34px] rounded-xl ${
                bar.highlight
                  ? 'bg-[#FF6B35]'
                  : 'bg-[#171717]/85 dark:bg-white/85'
              }`}
            />
            <span className="text-[11px] font-medium text-[#777777] dark:text-neutral-400">{bar.day}</span>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3 pt-3 border-t border-neutral-200/80 dark:border-neutral-800">
        <div className="flex items-center gap-2.5">
          <Clock className="h-4 w-4 text-[#FF6B35] shrink-0" />
          <div className="text-left">
            <p className="text-xs font-semibold text-[#171717] dark:text-white">Peak Lunch & Dinner</p>
            <p className="text-[11px] text-[#777777] dark:text-neutral-400">+15% surge hours</p>
          </div>
        </div>
        <div className="flex items-center gap-2.5">
          <CheckCircle2 className="h-4 w-4 text-[#20B879] shrink-0" />
          <div className="text-left">
            <p className="text-xs font-semibold text-[#171717] dark:text-white">Instant Payouts</p>
            <p className="text-[11px] text-[#777777] dark:text-neutral-400">HDFC ···· 6412</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export const OnboardingScreen: React.FC = () => {
  const { completeOnboarding } = useApp();
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState(1);
  const [imgErrors, setImgErrors] = useState<Record<number, boolean>>({});

  const current = SLIDES[step];

  const goTo = (nextIdx: number) => {
    setDirection(nextIdx > step ? 1 : -1);
    setStep(nextIdx);
  };

  const handleNext = () => {
    if (step < SLIDES.length - 1) {
      goTo(step + 1);
    } else {
      completeOnboarding();
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F8FA] dark:bg-[#0D0E12] flex flex-col justify-between px-5 py-6 sm:px-8 sm:py-10">
      {/* Top Bar */}
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between">
        <span className="font-display text-lg font-extrabold tracking-[0.08em] text-[#171717] dark:text-white">
          SWIFTLY
        </span>
        <button
          type="button"
          onClick={completeOnboarding}
          className="min-h-[44px] px-4 text-sm font-medium text-[#777777] hover:text-[#171717] dark:text-neutral-400 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
        >
          Skip
        </button>
      </header>

      {/* Main Content */}
      <main className="mx-auto my-auto w-full max-w-5xl py-6">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={current.id}
            custom={direction}
            initial={{ opacity: 0, x: direction * 36 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction * -36 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center"
          >
            {/* Visual Container */}
            <div className="lg:col-span-7 overflow-hidden rounded-3xl bg-white dark:bg-[#16181F] border border-neutral-200/80 dark:border-neutral-800 shadow-[0_8px_30px_rgba(0,0,0,0.04)] aspect-[4/3]">
              {current.image && !imgErrors[current.id] ? (
                <img
                  src={current.image}
                  alt={current.imageAlt}
                  referrerPolicy="no-referrer"
                  onError={() => setImgErrors((prev) => ({ ...prev, [current.id]: true }))}
                  className="h-full w-full object-cover"
                />
              ) : current.id === 2 ? (
                <EarningsIllustration />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#F7F8FA] to-[#ECEFF4] dark:from-[#16181F] dark:to-[#1E222B] p-8 text-center">
                  <MapPin className="h-12 w-12 text-[#FF6B35] mb-3" />
                  <p className="font-display text-lg font-semibold text-[#171717] dark:text-white">
                    {current.title}
                  </p>
                </div>
              )}
            </div>

            {/* Copy & Controls */}
            <div className="lg:col-span-5 flex flex-col items-start text-left">
              <p className="text-xs font-semibold text-[#FF6B35] tracking-wide">
                {current.kicker}
              </p>
              <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#171717] dark:text-white text-balance leading-[1.15]">
                {current.title}
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#777777] dark:text-neutral-400">
                {current.description}
              </p>

              {/* Pagination Indicators */}
              <div className="mt-8 flex items-center gap-2" role="tablist" aria-label="Onboarding slides">
                {SLIDES.map((s, idx) => {
                  const active = idx === step;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => goTo(idx)}
                      aria-label={`Go to slide ${idx + 1}`}
                      aria-selected={active}
                      className="flex h-10 items-center justify-center px-1"
                    >
                      <motion.span
                        animate={{
                          width: active ? 28 : 8,
                          backgroundColor: active ? '#FF6B35' : '#D4D4D8',
                        }}
                        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                        className="block h-2 rounded-full"
                      />
                    </button>
                  );
                })}
              </div>

              {/* Primary CTA */}
              <div className="mt-6 flex w-full sm:w-auto items-center gap-3">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  onClick={handleNext}
                  className="inline-flex w-full sm:w-auto min-h-[48px] items-center justify-center gap-2.5 rounded-2xl bg-[#171717] dark:bg-white px-7 py-3 text-sm font-semibold text-white dark:text-[#171717] hover:bg-neutral-800 dark:hover:bg-neutral-100 transition-colors shadow-sm"
                >
                  <span>{step === SLIDES.length - 1 ? 'Get Started' : 'Continue'}</span>
                  <ArrowRight className="h-4 w-4" />
                </motion.button>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Footer spacing */}
      <footer className="mx-auto w-full max-w-5xl text-xs text-[#777777] dark:text-neutral-500 flex items-center justify-between">
        <span>Step {step + 1} of {SLIDES.length}</span>
        <span>SWIFTLY Partner Network</span>
      </footer>
    </div>
  );
};
