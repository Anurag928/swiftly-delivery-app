import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Award, Bell, CheckCheck, IndianRupee, Package, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface NotificationDrawerProps {
  open: boolean;
  onClose: () => void;
}

export const NotificationDrawer: React.FC<NotificationDrawerProps> = ({ open, onClose }) => {
  const { notifications, markAllNotificationsRead } = useApp();
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-black/30 backdrop-blur-[2px]"
          />
          <motion.aside
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 24 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="fixed top-0 right-0 bottom-0 z-50 w-full max-w-sm bg-white dark:bg-[#16181F] border-l border-neutral-200 dark:border-neutral-800 shadow-2xl flex flex-col"
            aria-label="Notifications"
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-neutral-200/80 dark:border-neutral-800">
              <div>
                <h2 className="font-display text-base font-bold text-[#171717] dark:text-white">
                  Notifications
                </h2>
                <p className="text-xs text-[#777777] dark:text-neutral-400">
                  {unreadCount > 0 ? `${unreadCount} unread updates` : 'All caught up'}
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={markAllNotificationsRead}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3 text-xs font-semibold text-[#FF6B35] hover:bg-[#FF6B35]/10 transition-colors whitespace-nowrap"
                  >
                    <CheckCheck className="h-3.5 w-3.5" />
                    Mark read
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close notifications"
                  className="flex h-10 w-10 items-center justify-center rounded-xl text-[#777777] hover:bg-neutral-100 dark:hover:bg-neutral-800 hover:text-[#171717] dark:hover:text-white transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-neutral-100 dark:divide-neutral-800/70">
              {notifications.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
                  <Bell className="h-8 w-8 text-neutral-300 dark:text-neutral-700 mb-3" />
                  <p className="text-sm font-semibold text-[#171717] dark:text-white">No notifications yet</p>
                  <p className="mt-1 text-xs text-[#777777] dark:text-neutral-400">
                    Order alerts, surge notices, and tips will appear here.
                  </p>
                </div>
              ) : (
                notifications.map((item) => {
                  const Icon =
                    item.category === 'earnings'
                      ? IndianRupee
                      : item.category === 'milestone'
                      ? Award
                      : Package;
                  return (
                    <div
                      key={item.id}
                      className={`flex items-start gap-3.5 px-5 py-4 transition-colors ${
                        !item.read ? 'bg-[#FF6B35]/[0.04] dark:bg-[#FF6B35]/[0.06]' : ''
                      }`}
                    >
                      <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                          item.category === 'earnings'
                            ? 'bg-[#20B879]/12 text-[#20B879]'
                            : item.category === 'milestone'
                            ? 'bg-[#FF6B35]/12 text-[#FF6B35]'
                            : 'bg-neutral-100 dark:bg-neutral-800 text-[#171717] dark:text-white'
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-sm font-semibold text-[#171717] dark:text-white truncate">
                            {item.title}
                          </p>
                          <span className="text-[11px] text-[#777777] dark:text-neutral-500 whitespace-nowrap shrink-0">
                            {item.time}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-[#777777] dark:text-neutral-400 leading-relaxed">
                          {item.message}
                        </p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};
