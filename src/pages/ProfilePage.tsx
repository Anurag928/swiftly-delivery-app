import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertTriangle,
  Bike,
  Building2,
  CheckCircle2,
  ChevronDown,
  FileCheck,
  HelpCircle,
  LogOut,
  Moon,
  RotateCcw,
  Save,
  Sun,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const ProfilePage: React.FC = () => {
  const {
    profile,
    updateProfile,
    darkMode,
    toggleDarkMode,
    notificationPrefs,
    updateNotificationPrefs,
    logout,
    resetDemoData,
    showToast,
  } = useApp();

  const [name, setName] = useState(profile.name);
  const [mobile, setMobile] = useState(profile.mobile);
  const [email, setEmail] = useState(profile.email);
  const [vehicleModel, setVehicleModel] = useState(profile.vehicleModel);
  const [vehiclePlate, setVehiclePlate] = useState(profile.vehiclePlate);
  const [formError, setFormError] = useState('');
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      setFormError('Full name must be at least 2 characters.');
      return;
    }
    if (mobile.replace(/\D/g, '').length < 10) {
      setFormError('Please enter a valid 10-digit mobile number.');
      return;
    }
    setFormError('');
    updateProfile({
      name: name.trim(),
      mobile: mobile.trim(),
      email: email.trim(),
      vehicleModel: vehicleModel.trim(),
      vehiclePlate: vehiclePlate.trim().toUpperCase(),
    });
  };

  const faqs = [
    {
      q: 'When are weekly payouts settled to my bank?',
      a: 'Standard weekly settlements clear every Tuesday morning directly to your linked HDFC Bank account with zero transfer fees.',
    },
    {
      q: 'How do Smart Shift peak multipliers work?',
      a: 'Delivering during your chosen Peak Lunch & Dinner windows prioritizes higher-fare surge orders in high-density neighborhoods.',
    },
    {
      q: 'What if a merchant delays preparation over 10 minutes?',
      a: 'Use the Support button on the Dashboard or call Partner Ops to log wait-time compensation automatically.',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#171717] dark:text-white">
            Profile &amp; Settings
          </h1>
          <p className="mt-1 text-sm text-[#777777] dark:text-neutral-400">
            Manage partner credentials, vehicle details, preferences, and payouts
          </p>
        </div>

        <button
          type="button"
          onClick={logout}
          className="min-h-[44px] rounded-2xl border border-red-200 dark:border-red-900/50 bg-red-50/70 dark:bg-red-950/30 px-5 text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-100/80 dark:hover:bg-red-950/50 transition-colors inline-flex items-center gap-2 self-start sm:self-auto whitespace-nowrap"
        >
          <LogOut className="h-4 w-4" />
          <span>Sign Out</span>
        </button>
      </div>

      {/* Partner Identity Banner */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-3xl bg-white dark:bg-[#16181F] p-6 border border-neutral-200/80 dark:border-neutral-800 flex flex-col sm:flex-row sm:items-center justify-between gap-5"
      >
        <div className="flex items-center gap-4">
          <img
            src={profile.avatar}
            alt={profile.name}
            referrerPolicy="no-referrer"
            className="h-16 w-16 rounded-full object-cover border border-neutral-200 dark:border-neutral-700 shrink-0"
          />
          <div>
            <h2 className="font-display text-xl font-bold text-[#171717] dark:text-white">
              {profile.name}
            </h2>
            <p className="text-sm text-[#777777] dark:text-neutral-400 font-mono-num">
              {profile.partnerId} · {profile.mobile}
            </p>
            <p className="mt-0.5 text-xs font-medium text-[#20B879]">
              Verified Active Partner · {profile.city}
            </p>
          </div>
        </div>

        {/* Theme Switcher */}
        <button
          type="button"
          onClick={toggleDarkMode}
          className="flex items-center justify-between gap-4 rounded-2xl bg-[#F7F8FA] dark:bg-[#0D0E12] px-4 py-3 border border-neutral-200/80 dark:border-neutral-800 min-h-[52px]"
        >
          <span className="flex items-center gap-2.5 text-sm font-semibold text-[#171717] dark:text-white">
            {darkMode ? <Moon className="h-4 w-4 text-[#FF6B35]" /> : <Sun className="h-4 w-4 text-[#FF6B35]" />}
            <span>{darkMode ? 'Dark Mode' : 'Light Mode'}</span>
          </span>
          <span
            className={`inline-flex h-6 w-11 items-center rounded-full p-0.5 transition-colors ${
              darkMode ? 'bg-[#FF6B35]' : 'bg-neutral-300'
            }`}
          >
            <motion.span
              layout
              transition={{ type: 'spring', stiffness: 500, damping: 32 }}
              className={`h-5 w-5 rounded-full bg-white shadow-sm ${darkMode ? 'ml-auto' : ''}`}
            />
          </span>
        </button>
      </motion.section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Editable Personal & Vehicle Form */}
        <motion.form
          onSubmit={handleSave}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.06 }}
          className="lg:col-span-7 rounded-3xl bg-white dark:bg-[#16181F] p-6 border border-neutral-200/80 dark:border-neutral-800 space-y-5"
        >
          <div>
            <h2 className="font-display text-base font-bold text-[#171717] dark:text-white">
              Personal &amp; Vehicle Details
            </h2>
            <p className="text-xs text-[#777777] dark:text-neutral-400">
              Changes save directly to your local partner profile
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="prof-name" className="block text-xs font-semibold text-[#171717] dark:text-neutral-200 mb-1.5">
                Full Name
              </label>
              <input
                id="prof-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-neutral-200 dark:border-neutral-700 bg-[#F7F8FA] dark:bg-[#0D0E12] px-3.5 text-sm text-[#171717] dark:text-white focus:border-[#FF6B35] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="prof-mobile" className="block text-xs font-semibold text-[#171717] dark:text-neutral-200 mb-1.5">
                Mobile Number
              </label>
              <input
                id="prof-mobile"
                type="tel"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-neutral-200 dark:border-neutral-700 bg-[#F7F8FA] dark:bg-[#0D0E12] px-3.5 text-sm text-[#171717] dark:text-white focus:border-[#FF6B35] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="prof-email" className="block text-xs font-semibold text-[#171717] dark:text-neutral-200 mb-1.5">
                Email Address
              </label>
              <input
                id="prof-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-neutral-200 dark:border-neutral-700 bg-[#F7F8FA] dark:bg-[#0D0E12] px-3.5 text-sm text-[#171717] dark:text-white focus:border-[#FF6B35] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="prof-vehicle" className="block text-xs font-semibold text-[#171717] dark:text-neutral-200 mb-1.5">
                Vehicle Model
              </label>
              <div className="relative">
                <Bike className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#777777]" />
                <input
                  id="prof-vehicle"
                  type="text"
                  value={vehicleModel}
                  onChange={(e) => setVehicleModel(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border border-neutral-200 dark:border-neutral-700 bg-[#F7F8FA] dark:bg-[#0D0E12] pl-10 pr-3.5 text-sm text-[#171717] dark:text-white focus:border-[#FF6B35] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="prof-plate" className="block text-xs font-semibold text-[#171717] dark:text-neutral-200 mb-1.5">
                Registration Plate
              </label>
              <input
                id="prof-plate"
                type="text"
                value={vehiclePlate}
                onChange={(e) => setVehiclePlate(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-neutral-200 dark:border-neutral-700 bg-[#F7F8FA] dark:bg-[#0D0E12] px-3.5 text-sm font-mono-num text-[#171717] dark:text-white focus:border-[#FF6B35] focus:outline-none"
              />
            </div>
          </div>

          {formError && <p className="text-xs text-red-600 dark:text-red-400">{formError}</p>}

          <div className="flex items-center justify-between pt-2">
            <span className="text-xs text-[#777777] dark:text-neutral-400 font-mono-num">
              Partner ID: {profile.partnerId}
            </span>
            <motion.button
              type="submit"
              whileTap={{ scale: 0.97 }}
              className="min-h-[44px] rounded-2xl bg-[#171717] dark:bg-white px-6 text-sm font-semibold text-white dark:text-[#171717] hover:bg-neutral-800 dark:hover:bg-neutral-100 transition-colors inline-flex items-center gap-2"
            >
              <Save className="h-4 w-4" />
              <span>Save Changes</span>
            </motion.button>
          </div>
        </motion.form>

        {/* Right Column: Bank & Documents */}
        <div className="lg:col-span-5 space-y-6">
          {/* Bank Details (Masked Demo Data) */}
          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="rounded-3xl bg-white dark:bg-[#16181F] p-6 border border-neutral-200/80 dark:border-neutral-800 space-y-4"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Building2 className="h-4 w-4 text-[#FF6B35]" />
                <h2 className="font-display text-base font-bold text-[#171717] dark:text-white">
                  Payout Bank Account
                </h2>
              </div>
              <span className="text-xs font-medium text-[#20B879]">Primary</span>
            </div>

            <div className="rounded-2xl bg-[#F7F8FA] dark:bg-[#0D0E12] p-4 space-y-2 border border-neutral-200/60 dark:border-neutral-800">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#777777] dark:text-neutral-400">Bank</span>
                <span className="font-semibold text-[#171717] dark:text-white">{profile.bankName}</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#777777] dark:text-neutral-400">Account</span>
                <span className="font-mono-num font-semibold text-[#171717] dark:text-white">
                  {profile.bankAccountMasked}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#777777] dark:text-neutral-400">IFSC Code</span>
                <span className="font-mono-num font-semibold text-[#171717] dark:text-white">
                  {profile.ifscCode}
                </span>
              </div>
            </div>
          </motion.section>

          {/* Documents Status */}
          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.14 }}
            className="rounded-3xl bg-white dark:bg-[#16181F] p-6 border border-neutral-200/80 dark:border-neutral-800 space-y-4"
          >
            <div className="flex items-center gap-2.5">
              <FileCheck className="h-4 w-4 text-[#20B879]" />
              <h2 className="font-display text-base font-bold text-[#171717] dark:text-white">
                Documents &amp; Compliance
              </h2>
            </div>

            <div className="divide-y divide-neutral-100 dark:divide-neutral-800">
              {profile.documents.map((doc) => (
                <div key={doc.id} className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-1">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#171717] dark:text-white truncate">
                      {doc.name}
                    </p>
                    <p className="text-xs font-mono-num text-[#777777] dark:text-neutral-400">
                      {doc.numberMasked} · {doc.verifiedDate}
                    </p>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 text-xs font-semibold shrink-0 ${
                      doc.status === 'Verified' ? 'text-[#20B879]' : 'text-[#FF6B35]'
                    }`}
                  >
                    {doc.status === 'Verified' ? (
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    ) : (
                      <AlertTriangle className="h-3.5 w-3.5" />
                    )}
                    {doc.status}
                  </span>
                </div>
              ))}
            </div>
          </motion.section>
        </div>
      </div>

      {/* Bottom Row: Notification Preferences & Help/Support */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Notification Preferences */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.18 }}
          className="lg:col-span-6 rounded-3xl bg-white dark:bg-[#16181F] p-6 border border-neutral-200/80 dark:border-neutral-800 space-y-4"
        >
          <div>
            <h2 className="font-display text-base font-bold text-[#171717] dark:text-white">
              Notification Preferences
            </h2>
            <p className="text-xs text-[#777777] dark:text-neutral-400">
              Choose which real-time alerts appear during your shifts
            </p>
          </div>

          <div className="divide-y divide-neutral-100 dark:divide-neutral-800">
            {[
              {
                key: 'orderAlerts' as const,
                title: 'New Delivery Requests',
                desc: 'Chime and banner alert for nearby order matches',
              },
              {
                key: 'surgeZones' as const,
                title: 'Peak Surge Zone Alerts',
                desc: 'Notify when neighborhoods offer +₹15 or higher bonus',
              },
              {
                key: 'earningsMilestones' as const,
                title: 'Goal & Streak Milestones',
                desc: 'Progress updates toward your daily ₹ target',
              },
              {
                key: 'weeklySummary' as const,
                title: 'Weekly Statement Digest',
                desc: 'Receive payout breakdowns every Monday morning',
              },
            ].map((item) => {
              const active = notificationPrefs[item.key];
              return (
                <div key={item.key} className="flex items-center justify-between gap-4 py-3.5 first:pt-1 last:pb-1">
                  <div>
                    <p className="text-sm font-semibold text-[#171717] dark:text-white">
                      {item.title}
                    </p>
                    <p className="text-xs text-[#777777] dark:text-neutral-400">{item.desc}</p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={active}
                    onClick={() => updateNotificationPrefs({ [item.key]: !active })}
                    className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
                      active ? 'bg-[#20B879]' : 'bg-neutral-300 dark:bg-neutral-700'
                    }`}
                  >
                    <motion.span
                      layout
                      transition={{ type: 'spring', stiffness: 500, damping: 32 }}
                      className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm ${
                        active ? 'left-[22px]' : 'left-0.5'
                      }`}
                    />
                  </button>
                </div>
              );
            })}
          </div>
        </motion.section>

        {/* Help & Support + Demo Reset */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.22 }}
          className="lg:col-span-6 rounded-3xl bg-white dark:bg-[#16181F] p-6 border border-neutral-200/80 dark:border-neutral-800 flex flex-col justify-between gap-5"
        >
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <HelpCircle className="h-4 w-4 text-[#FF6B35]" />
              <h2 className="font-display text-base font-bold text-[#171717] dark:text-white">
                Help &amp; Support
              </h2>
            </div>

            <div className="divide-y divide-neutral-100 dark:divide-neutral-800">
              {faqs.map((faq, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={faq.q} className="py-3 first:pt-1">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      className="w-full flex items-center justify-between gap-3 text-left min-h-[36px]"
                    >
                      <span className="text-sm font-semibold text-[#171717] dark:text-white">
                        {faq.q}
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 text-[#777777] shrink-0 transition-transform ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <p className="mt-2 text-xs text-[#777777] dark:text-neutral-400 leading-relaxed">
                        {faq.a}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-neutral-100 dark:border-neutral-800">
            <button
              type="button"
              onClick={() => showToast('Partner Ops contacted', 'Callback scheduled within 5 minutes.', 'success')}
              className="min-h-[42px] rounded-xl bg-[#F7F8FA] dark:bg-[#0D0E12] border border-neutral-200/80 dark:border-neutral-800 px-4 text-xs font-semibold text-[#171717] dark:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
            >
              Request Support Callback
            </button>

            <button
              type="button"
              onClick={resetDemoData}
              className="min-h-[42px] rounded-xl px-4 text-xs font-semibold text-[#777777] hover:text-[#171717] dark:text-neutral-400 dark:hover:text-white transition-colors inline-flex items-center gap-1.5"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Demo Data</span>
            </button>
          </div>
        </motion.section>
      </div>
    </div>
  );
};
