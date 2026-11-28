import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Eye, EyeOff, Lock, Mail, Phone, ShieldCheck, User } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const AuthScreen: React.FC = () => {
  const { login, register, demoLogin } = useApp();
  const [mode, setMode] = useState<'login' | 'register'>('login');

  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = (): boolean => {
    const nextErrors: Record<string, string> = {};

    if (mode === 'register' && fullName.trim().length < 2) {
      nextErrors.fullName = 'Please enter your full name.';
    }

    if (mode === 'register') {
      const digits = mobile.replace(/\D/g, '');
      if (digits.length < 10) {
        nextErrors.mobile = 'Enter a valid 10-digit mobile number.';
      }
    }

    if (!email.trim()) {
      nextErrors.email = mode === 'login' ? 'Enter your email or mobile number.' : 'Enter your email address.';
    } else if (mode === 'register' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }

    if (password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    if (mode === 'login') {
      login(email.trim(), rememberMe);
    } else {
      register({
        name: fullName.trim(),
        mobile: mobile.trim(),
        email: email.trim(),
      });
    }
  };

  const switchMode = (nextMode: 'login' | 'register') => {
    setMode(nextMode);
    setErrors({});
  };

  return (
    <div className="min-h-screen bg-[#F7F8FA] dark:bg-[#0D0E12] flex flex-col justify-center px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        {/* Left Editorial Column */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-6 space-y-6"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#171717] dark:bg-white">
              <svg width="22" height="22" viewBox="0 0 42 42" fill="none" aria-hidden="true">
                <path
                  d="M9 28C13.5 28 15 14 21 14C27 14 26 24 33 14"
                  stroke="#FF6B35"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
              </svg>
            </div>
            <span className="font-display text-xl font-extrabold tracking-[0.1em] text-[#171717] dark:text-white">
              SWIFTLY
            </span>
          </div>

          <div className="space-y-3">
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#171717] dark:text-white text-balance leading-[1.15]">
              {mode === 'login' ? 'Welcome back to the road.' : 'Join the SWIFTLY partner fleet.'}
            </h1>
            <p className="text-base text-[#777777] dark:text-neutral-400 max-w-md leading-relaxed">
              Manage food, grocery, and parcel dispatches with upfront earnings transparency and crisp navigation.
            </p>
          </div>

          <div className="hidden lg:grid grid-cols-2 gap-4 pt-4 max-w-md">
            <div className="rounded-2xl bg-white dark:bg-[#16181F] p-4 border border-neutral-200/80 dark:border-neutral-800">
              <p className="font-display text-xl font-bold text-[#171717] dark:text-white tabular-nums">₹7,850+</p>
              <p className="mt-1 text-xs text-[#777777] dark:text-neutral-400">Avg. active weekly payout</p>
            </div>
            <div className="rounded-2xl bg-white dark:bg-[#16181F] p-4 border border-neutral-200/80 dark:border-neutral-800">
              <p className="font-display text-xl font-bold text-[#20B879] tabular-nums">Zero Fee</p>
              <p className="mt-1 text-xs text-[#777777] dark:text-neutral-400">Direct bank settlement</p>
            </div>
          </div>
        </motion.div>

        {/* Right Form Card */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-6"
        >
          <div className="rounded-3xl bg-white dark:bg-[#16181F] p-6 sm:p-8 border border-neutral-200/80 dark:border-neutral-800 shadow-[0_12px_40px_rgba(0,0,0,0.04)]">
            {/* Segmented Switcher */}
            <div className="grid grid-cols-2 gap-1 rounded-2xl bg-[#F7F8FA] dark:bg-[#0D0E12] p-1 border border-neutral-200/60 dark:border-neutral-800">
              <button
                type="button"
                onClick={() => switchMode('login')}
                className={`min-h-[42px] rounded-xl text-sm font-semibold transition-all ${
                  mode === 'login'
                    ? 'bg-white dark:bg-[#1E212B] text-[#171717] dark:text-white shadow-sm'
                    : 'text-[#777777] hover:text-[#171717] dark:text-neutral-400 dark:hover:text-white'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => switchMode('register')}
                className={`min-h-[42px] rounded-xl text-sm font-semibold transition-all ${
                  mode === 'register'
                    ? 'bg-white dark:bg-[#1E212B] text-[#171717] dark:text-white shadow-sm'
                    : 'text-[#777777] hover:text-[#171717] dark:text-neutral-400 dark:hover:text-white'
                }`}
              >
                Create Account
              </button>
            </div>

            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
              <AnimatePresence initial={false}>
                {mode === 'register' && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.25 }}
                    className="space-y-4 overflow-hidden"
                  >
                    <div>
                      <label htmlFor="auth-fullname" className="block text-xs font-semibold text-[#171717] dark:text-neutral-200 mb-1.5">
                        Full Name
                      </label>
                      <div className="relative">
                        <User className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#777777]" />
                        <input
                          id="auth-fullname"
                          type="text"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="Alex Sharma"
                          className="w-full min-h-[46px] rounded-xl border border-neutral-200 dark:border-neutral-700 bg-[#F7F8FA] dark:bg-[#0D0E12] pl-10 pr-4 text-sm text-[#171717] dark:text-white placeholder:text-neutral-400 focus:border-[#FF6B35] focus:outline-none focus:ring-2 focus:ring-[#FF6B35]/15"
                        />
                      </div>
                      {errors.fullName && <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.fullName}</p>}
                    </div>

                    <div>
                      <label htmlFor="auth-mobile" className="block text-xs font-semibold text-[#171717] dark:text-neutral-200 mb-1.5">
                        Mobile Number
                      </label>
                      <div className="relative">
                        <Phone className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#777777]" />
                        <input
                          id="auth-mobile"
                          type="tel"
                          value={mobile}
                          onChange={(e) => setMobile(e.target.value)}
                          placeholder="+91 98490 24108"
                          className="w-full min-h-[46px] rounded-xl border border-neutral-200 dark:border-neutral-700 bg-[#F7F8FA] dark:bg-[#0D0E12] pl-10 pr-4 text-sm text-[#171717] dark:text-white placeholder:text-neutral-400 focus:border-[#FF6B35] focus:outline-none focus:ring-2 focus:ring-[#FF6B35]/15"
                        />
                      </div>
                      {errors.mobile && <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.mobile}</p>}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div>
                <label htmlFor="auth-email" className="block text-xs font-semibold text-[#171717] dark:text-neutral-200 mb-1.5">
                  {mode === 'login' ? 'Email or Mobile Number' : 'Email Address'}
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#777777]" />
                  <input
                    id="auth-email"
                    type={mode === 'login' ? 'text' : 'email'}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={mode === 'login' ? 'alex.sharma@swiftly.in or +91...' : 'alex.sharma@swiftly.in'}
                    className="w-full min-h-[46px] rounded-xl border border-neutral-200 dark:border-neutral-700 bg-[#F7F8FA] dark:bg-[#0D0E12] pl-10 pr-4 text-sm text-[#171717] dark:text-white placeholder:text-neutral-400 focus:border-[#FF6B35] focus:outline-none focus:ring-2 focus:ring-[#FF6B35]/15"
                  />
                </div>
                {errors.email && <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.email}</p>}
              </div>

              <div>
                <label htmlFor="auth-password" className="block text-xs font-semibold text-[#171717] dark:text-neutral-200 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#777777]" />
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full min-h-[46px] rounded-xl border border-neutral-200 dark:border-neutral-700 bg-[#F7F8FA] dark:bg-[#0D0E12] pl-10 pr-12 text-sm text-[#171717] dark:text-white placeholder:text-neutral-400 focus:border-[#FF6B35] focus:outline-none focus:ring-2 focus:ring-[#FF6B35]/15"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-lg text-[#777777] hover:text-[#171717] dark:text-neutral-400 dark:hover:text-white"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {errors.password && <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.password}</p>}
              </div>

              <div className="flex items-center justify-between pt-1">
                <label className="inline-flex items-center gap-2.5 cursor-pointer select-none min-h-[40px]">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-4 w-4 rounded border-neutral-300 text-[#FF6B35] focus:ring-[#FF6B35]"
                  />
                  <span className="text-xs font-medium text-[#777777] dark:text-neutral-400">
                    Remember me on this device
                  </span>
                </label>
              </div>

              <motion.button
                type="submit"
                whileTap={{ scale: 0.98 }}
                className="w-full min-h-[48px] rounded-2xl bg-[#171717] dark:bg-white text-white dark:text-[#171717] text-sm font-semibold flex items-center justify-center gap-2 hover:bg-neutral-800 dark:hover:bg-neutral-100 transition-colors"
              >
                <span>{mode === 'login' ? 'Sign In to Dashboard' : 'Create Partner Account'}</span>
                <ArrowRight className="h-4 w-4" />
              </motion.button>
            </form>

            {/* Divider & Demo Login */}
            <div className="my-5 flex items-center gap-3">
              <div className="h-px flex-1 bg-neutral-200 dark:bg-neutral-800" />
              <span className="text-xs text-[#777777] dark:text-neutral-500">or</span>
              <div className="h-px flex-1 bg-neutral-200 dark:bg-neutral-800" />
            </div>

            <motion.button
              type="button"
              whileTap={{ scale: 0.98 }}
              onClick={demoLogin}
              className="w-full min-h-[46px] rounded-2xl border border-neutral-200 dark:border-neutral-700 bg-[#F7F8FA] dark:bg-[#0D0E12] text-sm font-semibold text-[#171717] dark:text-white hover:border-[#FF6B35]/60 hover:bg-[#FF6B35]/5 transition-colors flex items-center justify-center gap-2"
            >
              <span>Continue with Demo Partner (Alex Sharma)</span>
            </motion.button>

            <div className="mt-5 flex items-center justify-center gap-2 text-xs text-[#777777] dark:text-neutral-500">
              <ShieldCheck className="h-3.5 w-3.5 text-[#20B879] shrink-0" />
              <span>Local prototype session · Progress persists in browser storage</span>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};
