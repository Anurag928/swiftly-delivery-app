import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  Clock,
  Inbox,
  MapPin,
  Navigation,
  Package,
  Power,
  RefreshCw,
  ShoppingBag,
  Stethoscope,
  Utensils,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { OrderType } from '../types';

export const RequestsPage: React.FC = () => {
  const {
    isOnline,
    setOnline,
    requests,
    activeDelivery,
    acceptRequest,
    rejectRequest,
    resetRequestsQueue,
    setActiveTab,
  } = useApp();

  const [filterType, setFilterType] = useState<'All' | OrderType>('All');
  const [confirmingId, setConfirmingId] = useState<string | null>(null);

  const filteredRequests = useMemo(() => {
    if (filterType === 'All') return requests;
    return requests.filter((r) => r.orderType === filterType);
  }, [filterType, requests]);

  const handleAccept = (id: string) => {
    if (confirmingId) return;
    setConfirmingId(id);
    window.setTimeout(() => {
      acceptRequest(id);
      setConfirmingId(null);
    }, 420);
  };

  const getOrderIcon = (type: OrderType) => {
    switch (type) {
      case 'Food':
        return Utensils;
      case 'Grocery':
        return ShoppingBag;
      case 'Pharmacy':
        return Stethoscope;
      case 'Parcel':
      default:
        return Package;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#171717] dark:text-white">
            Delivery Requests
          </h1>
          <p className="mt-1 text-sm text-[#777777] dark:text-neutral-400">
            {isOnline
              ? `${filteredRequests.length} available dispatch ${filteredRequests.length === 1 ? 'request' : 'requests'} near Banjara & Jubilee Hills`
              : 'Go online to accept incoming nearby delivery requests'}
          </p>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-1 overflow-x-auto rounded-2xl bg-white dark:bg-[#16181F] p-1 border border-neutral-200/80 dark:border-neutral-800 self-start">
          {(['All', 'Food', 'Grocery', 'Parcel', 'Pharmacy'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilterType(tab)}
              className={`min-h-[36px] px-3.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                filterType === tab
                  ? 'bg-[#171717] dark:bg-white text-white dark:text-[#171717]'
                  : 'text-[#777777] dark:text-neutral-400 hover:text-[#171717] dark:hover:text-white'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Active Delivery Notice Banner */}
      {activeDelivery && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl bg-[#20B879]/10 border border-[#20B879]/30 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div>
            <p className="text-sm font-semibold text-[#171717] dark:text-white">
              Active delivery in progress · {activeDelivery.request.orderCode}
            </p>
            <p className="text-xs text-[#777777] dark:text-neutral-300">
              Complete {activeDelivery.request.pickupName} → {activeDelivery.request.dropArea} before accepting another order.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('active')}
            className="min-h-[40px] rounded-xl bg-[#20B879] px-4 text-xs font-semibold text-white hover:bg-[#1aa46b] transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <Navigation className="h-3.5 w-3.5" />
            Open Active Delivery
          </button>
        </motion.div>
      )}

      {/* Offline Gate */}
      {!isOnline ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="rounded-3xl bg-white dark:bg-[#16181F] p-10 border border-neutral-200/80 dark:border-neutral-800 text-center max-w-xl mx-auto"
        >
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-neutral-100 dark:bg-neutral-800 text-[#777777]">
            <Power className="h-6 w-6" />
          </div>
          <h2 className="mt-4 font-display text-xl font-bold text-[#171717] dark:text-white">
            You are currently Offline
          </h2>
          <p className="mt-2 text-sm text-[#777777] dark:text-neutral-400">
            Switch your partner status to Online to view and accept real-time food, grocery, and parcel requests.
          </p>
          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            onClick={() => setOnline(true)}
            className="mt-6 min-h-[48px] rounded-2xl bg-[#20B879] px-7 text-sm font-semibold text-white hover:bg-[#1aa46b] transition-colors inline-flex items-center gap-2"
          >
            <Power className="h-4 w-4" />
            Go Online Now
          </motion.button>
        </motion.div>
      ) : filteredRequests.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl bg-white dark:bg-[#16181F] p-10 border border-neutral-200/80 dark:border-neutral-800 text-center max-w-xl mx-auto"
        >
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F7F8FA] dark:bg-[#0D0E12] text-[#777777]">
            <Inbox className="h-6 w-6" />
          </div>
          <h2 className="mt-4 font-display text-xl font-bold text-[#171717] dark:text-white">
            No {filterType === 'All' ? '' : `${filterType} `}requests in queue
          </h2>
          <p className="mt-2 text-sm text-[#777777] dark:text-neutral-400">
            All nearby orders in this category have been handled. Refresh to load new sample dispatches.
          </p>
          <div className="mt-6 flex items-center justify-center gap-3">
            {filterType !== 'All' && (
              <button
                type="button"
                onClick={() => setFilterType('All')}
                className="min-h-[44px] rounded-2xl border border-neutral-200 dark:border-neutral-700 px-5 text-sm font-semibold text-[#171717] dark:text-white"
              >
                Show All Types
              </button>
            )}
            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={resetRequestsQueue}
              className="min-h-[44px] rounded-2xl bg-[#171717] dark:bg-white px-6 text-sm font-semibold text-white dark:text-[#171717] inline-flex items-center gap-2"
            >
              <RefreshCw className="h-4 w-4" />
              Load New Requests
            </motion.button>
          </div>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <AnimatePresence mode="popLayout">
            {filteredRequests.map((req, idx) => {
              const Icon = getOrderIcon(req.orderType);
              const isConfirming = confirmingId === req.id;

              return (
                <motion.article
                  key={req.id}
                  layout
                  initial={{ opacity: 0, y: 18, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, x: -48, scale: 0.96 }}
                  transition={{ duration: 0.28, delay: idx * 0.04, ease: [0.16, 1, 0.3, 1] }}
                  className="relative overflow-hidden rounded-3xl bg-white dark:bg-[#16181F] p-6 border border-neutral-200/80 dark:border-neutral-800 shadow-[0_6px_24px_rgba(0,0,0,0.03)] flex flex-col justify-between gap-5"
                >
                  {/* Animated Accept Overlay */}
                  <AnimatePresence>
                    {isConfirming && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#20B879] text-white p-6 text-center"
                      >
                        <motion.div
                          initial={{ scale: 0.5 }}
                          animate={{ scale: 1 }}
                          transition={{ type: 'spring', stiffness: 360, damping: 20 }}
                          className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-[#20B879]"
                        >
                          <Check className="h-7 w-7 stroke-[2.8]" />
                        </motion.div>
                        <p className="mt-3 font-display text-lg font-bold">Order Accepted!</p>
                        <p className="text-xs text-white/90 mt-1">Preparing navigation route…</p>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Top Row: Order Metadata + Earning */}
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#F7F8FA] dark:bg-[#0D0E12] text-[#FF6B35] border border-neutral-200/60 dark:border-neutral-800">
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-[#777777] dark:text-neutral-400">
                          {req.orderType} Delivery · {req.orderCode} · {req.itemsCount} {req.itemsCount === 1 ? 'item' : 'items'}
                        </p>
                        <h2 className="mt-0.5 font-display text-lg font-bold text-[#171717] dark:text-white truncate">
                          {req.pickupName}
                        </h2>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <p className="font-display text-2xl font-extrabold text-[#171717] dark:text-white tabular-nums">
                        ₹{req.earning}
                      </p>
                      {req.surgeBonus > 0 && (
                        <p className="text-[11px] font-semibold text-[#20B879] tabular-nums">
                          +₹{req.surgeBonus} surge
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Route Visualization */}
                  <div className="space-y-3 py-3 border-y border-neutral-100 dark:border-neutral-800/80">
                    <div className="flex items-start gap-3">
                      <div className="mt-1 flex flex-col items-center">
                        <span className="h-2.5 w-2.5 rounded-full bg-[#20B879]" />
                        <span className="my-1 h-6 w-px bg-neutral-300 dark:bg-neutral-700" />
                        <span className="h-2.5 w-2.5 rounded-full bg-[#FF6B35]" />
                      </div>
                      <div className="flex-1 space-y-3 min-w-0">
                        <div>
                          <p className="text-[11px] font-medium text-[#777777] dark:text-neutral-400">
                            Pickup · {req.pickupArea}
                          </p>
                          <p className="text-sm font-semibold text-[#171717] dark:text-white truncate">
                            {req.pickupAddress}
                          </p>
                        </div>
                        <div>
                          <p className="text-[11px] font-medium text-[#777777] dark:text-neutral-400">
                            Drop-off · {req.dropArea}
                          </p>
                          <p className="text-sm font-semibold text-[#171717] dark:text-white truncate">
                            {req.dropAddress}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Distance & ETA + Item Summary */}
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#777777] dark:text-neutral-400">
                    <div className="flex items-center gap-4">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-[#171717] dark:text-neutral-200 tabular-nums">
                        <MapPin className="h-3.5 w-3.5 text-[#FF6B35]" />
                        {req.distanceKm} km
                      </span>
                      <span className="inline-flex items-center gap-1.5 font-semibold text-[#171717] dark:text-neutral-200 tabular-nums">
                        <Clock className="h-3.5 w-3.5 text-[#777777]" />
                        {req.estimatedMinutes} min
                      </span>
                    </div>
                    <span className="truncate max-w-[210px]">{req.itemsSummary}</span>
                  </div>

                  {/* Action Buttons */}
                  <div className="grid grid-cols-5 gap-3 pt-1">
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.96 }}
                      onClick={() => rejectRequest(req.id)}
                      className="col-span-2 min-h-[46px] rounded-2xl border border-neutral-200 dark:border-neutral-700 text-sm font-semibold text-[#777777] dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 hover:text-[#171717] dark:hover:text-white transition-colors inline-flex items-center justify-center gap-1.5"
                    >
                      <X className="h-4 w-4" />
                      <span>Reject</span>
                    </motion.button>
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.96 }}
                      disabled={Boolean(activeDelivery) || Boolean(confirmingId)}
                      onClick={() => handleAccept(req.id)}
                      className={`col-span-3 min-h-[46px] rounded-2xl text-sm font-semibold text-white transition-colors inline-flex items-center justify-center gap-2 ${
                        activeDelivery
                          ? 'bg-neutral-300 dark:bg-neutral-800 text-neutral-500 cursor-not-allowed'
                          : 'bg-[#171717] dark:bg-[#FF6B35] hover:bg-neutral-800 dark:hover:bg-[#eb5c28]'
                      }`}
                    >
                      <Check className="h-4 w-4" />
                      <span>Accept · ₹{req.earning}</span>
                    </motion.button>
                  </div>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
};
