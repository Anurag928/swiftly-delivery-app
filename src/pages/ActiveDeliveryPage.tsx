import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Box,
  Check,
  Clock,
  Compass,
  CornerUpRight,
  Inbox,
  Layers,
  LocateFixed,
  MapPin,
  MessageSquare,
  Navigation,
  PackageCheck,
  Phone,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DeliveryStage, GeoLatLng } from '../types';
import { InteractiveRouteMap } from '../components/InteractiveRouteMap';
import { GoogleDeliveryMap, LiveRouteSummary } from '../components/GoogleDeliveryMap';
import { getGoogleMapsApiKey } from '../lib/mapsConfig';
import { requestDeliveryGpsLocation, subscribeNetworkStatus } from '../lib/nativeBridge';

interface StageConfig {
  id: DeliveryStage;
  label: string;
  subtitle: string;
  actionLabel?: string;
}

const STAGES: StageConfig[] = [
  {
    id: 'accepted',
    label: 'Order accepted',
    subtitle: 'Proceed to merchant pickup point',
    actionLabel: 'Reached pickup',
  },
  {
    id: 'reached_pickup',
    label: 'Reached pickup location',
    subtitle: 'Verify order items & collect package',
    actionLabel: 'Picked up',
  },
  {
    id: 'picked_up',
    label: 'Order picked up',
    subtitle: 'En route to customer drop-off',
    actionLabel: 'Reached customer',
  },
  {
    id: 'reached_customer',
    label: 'Reached customer',
    subtitle: 'Hand over order & complete trip',
    actionLabel: 'Complete delivery',
  },
  {
    id: 'completed',
    label: 'Delivery completed',
    subtitle: 'Earnings credited to your daily total',
  },
];

export const ActiveDeliveryPage: React.FC = () => {
  const { activeDelivery, advanceDeliveryStage, setActiveTab, showToast } = useApp();
  const [navSheetOpen, setNavSheetOpen] = useState(false);
  const hasGoogleKey = Boolean(getGoogleMapsApiKey());
  const [mapMode, setMapMode] = useState<'google' | 'schematic'>(hasGoogleKey ? 'google' : 'schematic');
  const [liveRoute, setLiveRoute] = useState<LiveRouteSummary | null>(null);
  const [isOffline, setIsOffline] = useState(() =>
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );
  const [partnerGps, setPartnerGps] = useState<GeoLatLng | null>(null);
  const [locatingGps, setLocatingGps] = useState(false);

  useEffect(() => {
    return subscribeNetworkStatus((connected) => {
      setIsOffline(!connected);
    });
  }, []);

  useEffect(() => {
    if (!navSheetOpen) return;
    const onBackPress = (e: Event) => {
      e.preventDefault();
      setNavSheetOpen(false);
    };
    window.addEventListener('swiftly-back-press', onBackPress);
    return () => window.removeEventListener('swiftly-back-press', onBackPress);
  }, [navSheetOpen]);

  const handleRequestGps = async () => {
    if (locatingGps) return;
    setLocatingGps(true);
    try {
      const pos = await requestDeliveryGpsLocation();
      setPartnerGps({ lat: pos.lat, lng: pos.lng });
      showToast(
        'Live GPS connected',
        pos.accuracy ? `Accuracy ±${Math.round(pos.accuracy)} m` : 'Scooter position updated.',
        'success'
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to access GPS location.';
      showToast('Location unavailable', msg, 'warning');
    } finally {
      setLocatingGps(false);
    }
  };

  const stageIndex = useMemo(() => {
    if (!activeDelivery) return 0;
    return STAGES.findIndex((s) => s.id === activeDelivery.stage);
  }, [activeDelivery]);

  const remainingMetrics = useMemo(() => {
    if (!activeDelivery) return { distance: 0, eta: 0 };
    const distanceKm = liveRoute?.distanceKm || activeDelivery.request.distanceKm;
    const estimatedMinutes = liveRoute?.durationMins || activeDelivery.request.estimatedMinutes;
    switch (activeDelivery.stage) {
      case 'accepted':
        return { distance: distanceKm, eta: estimatedMinutes };
      case 'reached_pickup':
        return { distance: Number((distanceKm * 0.88).toFixed(1)), eta: Math.max(4, estimatedMinutes - 3) };
      case 'picked_up':
        return { distance: Number((distanceKm * 0.42).toFixed(1)), eta: Math.max(2, Math.round(estimatedMinutes * 0.4)) };
      case 'reached_customer':
        return { distance: 0.1, eta: 1 };
      default:
        return { distance: 0, eta: 0 };
    }
  }, [activeDelivery, liveRoute]);

  if (!activeDelivery) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-3xl bg-white dark:bg-[#16181F] p-10 sm:p-14 border border-neutral-200/80 dark:border-neutral-800 text-center max-w-2xl mx-auto my-6"
      >
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F7F8FA] dark:bg-[#0D0E12] text-[#FF6B35]">
          <Compass className="h-7 w-7" />
        </div>
        <h1 className="mt-5 font-display text-2xl font-bold text-[#171717] dark:text-white">
          No active delivery right now
        </h1>
        <p className="mt-2 text-sm text-[#777777] dark:text-neutral-400 max-w-md mx-auto leading-relaxed">
          Accept an incoming order from the Delivery Requests queue to start route guidance and stage tracking.
        </p>
        <motion.button
          type="button"
          whileTap={{ scale: 0.97 }}
          onClick={() => setActiveTab('requests')}
          className="mt-6 min-h-[48px] rounded-2xl bg-[#171717] dark:bg-white px-7 text-sm font-semibold text-white dark:text-[#171717] hover:bg-neutral-800 dark:hover:bg-neutral-100 transition-colors inline-flex items-center gap-2"
        >
          <Inbox className="h-4 w-4" />
          <span>Browse Delivery Requests</span>
        </motion.button>
      </motion.div>
    );
  }

  const { request, stage, stageHistory } = activeDelivery;
  const currentStageObj = STAGES[stageIndex] ?? STAGES[0];
  const progressPct = Math.round((stageIndex / (STAGES.length - 1)) * 100);
  const isPickupPhase = stage === 'accepted' || stage === 'reached_pickup';

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#FF6B35]">
            Active Delivery · {request.orderCode} · {request.orderType}
          </p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#171717] dark:text-white">
            {isPickupPhase ? `Pickup at ${request.pickupName}` : `Drop-off to ${request.customerName}`}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
          <div className="rounded-2xl bg-white dark:bg-[#16181F] px-4 py-2.5 border border-neutral-200/80 dark:border-neutral-800 text-right">
            <p className="text-[11px] text-[#777777] dark:text-neutral-400">Trip Payout</p>
            <p className="font-display text-lg font-extrabold text-[#20B879] tabular-nums">
              ₹{request.earning}
            </p>
          </div>
          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={() => setActiveTab('studio3d')}
            className="min-h-[48px] rounded-2xl bg-white dark:bg-[#16181F] border border-neutral-200/80 dark:border-neutral-800 px-4 text-sm font-semibold text-[#171717] dark:text-white hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors inline-flex items-center gap-2 whitespace-nowrap"
          >
            <Box className="h-4 w-4 text-[#FF6B35]" />
            <span>3D View</span>
          </motion.button>
          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={() => setNavSheetOpen(true)}
            className="min-h-[48px] rounded-2xl bg-[#171717] dark:bg-white px-5 text-sm font-semibold text-white dark:text-[#171717] hover:bg-neutral-800 dark:hover:bg-neutral-100 transition-colors inline-flex items-center gap-2 whitespace-nowrap"
          >
            <Navigation className="h-4 w-4 text-[#FF6B35]" />
            <span>Navigate</span>
          </motion.button>
        </div>
      </div>

      {/* Main Split Layout: Map Left, Controls Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Interactive Route Map + Trip Telemetry Strip */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            {hasGoogleKey ? (
              <div className="inline-flex items-center gap-1 rounded-xl bg-white dark:bg-[#16181F] p-1 border border-neutral-200/80 dark:border-neutral-800">
                <button
                  type="button"
                  onClick={() => setMapMode('google')}
                  className={`min-h-[32px] px-3 rounded-lg text-xs font-semibold transition-colors inline-flex items-center gap-1.5 whitespace-nowrap ${
                    mapMode === 'google'
                      ? 'bg-[#171717] dark:bg-white text-white dark:text-[#171717]'
                      : 'text-[#777777] dark:text-neutral-400'
                  }`}
                >
                  <MapPin className="h-3.5 w-3.5 text-[#FF6B35]" />
                  <span>Google Maps</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMapMode('schematic')}
                  className={`min-h-[32px] px-3 rounded-lg text-xs font-semibold transition-colors inline-flex items-center gap-1.5 whitespace-nowrap ${
                    mapMode === 'schematic'
                      ? 'bg-[#171717] dark:bg-white text-white dark:text-[#171717]'
                      : 'text-[#777777] dark:text-neutral-400'
                  }`}
                >
                  <Layers className="h-3.5 w-3.5" />
                  <span>Schematic</span>
                </button>
              </div>
            ) : (
              <div />
            )}

            <div className="flex items-center gap-2">
              {liveRoute && !isOffline && (
                <span className="text-[11px] font-mono-num text-[#20B879] font-semibold">
                  Live Route · {liveRoute.distanceKm} km · {liveRoute.durationMins} min
                </span>
              )}
              <button
                type="button"
                onClick={handleRequestGps}
                disabled={locatingGps}
                className={`min-h-[34px] px-3 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 border transition-colors whitespace-nowrap ${
                  partnerGps
                    ? 'bg-[#20B879]/12 border-[#20B879]/35 text-[#20B879]'
                    : 'bg-white dark:bg-[#16181F] border-neutral-200/80 dark:border-neutral-800 text-[#171717] dark:text-neutral-200 hover:bg-neutral-50 dark:hover:bg-neutral-800'
                }`}
              >
                <LocateFixed className={`h-3.5 w-3.5 ${locatingGps ? 'animate-spin' : ''}`} />
                <span>{locatingGps ? 'Locating…' : partnerGps ? 'GPS Active' : 'Use My GPS'}</span>
              </button>
            </div>
          </div>

          {mapMode === 'google' && hasGoogleKey && !isOffline ? (
            <GoogleDeliveryMap
              request={request}
              stage={stage}
              partnerGpsPosition={partnerGps}
              isOffline={isOffline}
              onRouteComputed={setLiveRoute}
            />
          ) : (
            <InteractiveRouteMap request={request} stage={stage} />
          )}

          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-2xl bg-white dark:bg-[#16181F] p-4 border border-neutral-200/80 dark:border-neutral-800">
              <p className="text-[11px] text-[#777777] dark:text-neutral-400">Est. Arrival</p>
              <p className="mt-1 font-display text-xl font-bold text-[#171717] dark:text-white tabular-nums">
                {remainingMetrics.eta} min
              </p>
            </div>
            <div className="rounded-2xl bg-white dark:bg-[#16181F] p-4 border border-neutral-200/80 dark:border-neutral-800">
              <p className="text-[11px] text-[#777777] dark:text-neutral-400">Distance Left</p>
              <p className="mt-1 font-display text-xl font-bold text-[#171717] dark:text-white tabular-nums">
                {remainingMetrics.distance} km
              </p>
            </div>
            <div className="rounded-2xl bg-white dark:bg-[#16181F] p-4 border border-neutral-200/80 dark:border-neutral-800">
              <p className="text-[11px] text-[#777777] dark:text-neutral-400">Stage Progress</p>
              <p className="mt-1 font-display text-xl font-bold text-[#FF6B35] tabular-nums">
                {stageIndex + 1} / 5
              </p>
            </div>
          </div>
        </div>

        {/* Right: 5-Stage Tracker, Order Details & Primary Action */}
        <div className="lg:col-span-5 space-y-4">
          {/* Delivery Stage Stepper Card */}
          <section className="rounded-3xl bg-white dark:bg-[#16181F] p-6 border border-neutral-200/80 dark:border-neutral-800">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-display text-base font-bold text-[#171717] dark:text-white">
                Delivery Progress
              </h2>
              <span className="text-xs font-mono-num font-semibold text-[#777777] dark:text-neutral-400">
                {progressPct}%
              </span>
            </div>

            {/* Animated Progress Bar */}
            <div className="h-2 w-full overflow-hidden rounded-full bg-neutral-100 dark:bg-neutral-800 mb-6">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${Math.max(12, progressPct)}%` }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                className="h-full rounded-full bg-gradient-to-r from-[#FF6B35] to-[#20B879]"
              />
            </div>

            {/* 5 Stages */}
            <div className="space-y-4">
              {STAGES.map((item, idx) => {
                const isDone = idx < stageIndex;
                const isCurrent = idx === stageIndex;
                const timestamp = stageHistory[item.id];

                return (
                  <div key={item.id} className="flex items-start gap-3.5">
                    <div className="relative flex flex-col items-center">
                      <motion.div
                        animate={{
                          scale: isCurrent ? 1.08 : 1,
                        }}
                        className={`flex h-7 w-7 items-center justify-center rounded-full border text-xs font-bold transition-colors ${
                          isDone
                            ? 'bg-[#20B879] border-[#20B879] text-white'
                            : isCurrent
                            ? 'bg-[#FF6B35] border-[#FF6B35] text-white'
                            : 'bg-[#F7F8FA] dark:bg-[#0D0E12] border-neutral-200 dark:border-neutral-700 text-[#777777]'
                        }`}
                      >
                        {isDone ? <Check className="h-3.5 w-3.5 stroke-[2.6]" /> : idx + 1}
                      </motion.div>
                      {idx < STAGES.length - 1 && (
                        <div
                          className={`mt-1 h-5 w-0.5 rounded-full ${
                            isDone ? 'bg-[#20B879]' : 'bg-neutral-200 dark:bg-neutral-800'
                          }`}
                        />
                      )}
                    </div>

                    <div className="flex-1 min-w-0 pt-0.5">
                      <div className="flex items-center justify-between gap-2">
                        <p
                          className={`text-sm font-semibold ${
                            isCurrent
                              ? 'text-[#171717] dark:text-white'
                              : isDone
                              ? 'text-[#20B879]'
                              : 'text-[#777777] dark:text-neutral-500'
                          }`}
                        >
                          {item.label}
                        </p>
                        {timestamp && (
                          <span className="text-[11px] font-mono-num text-[#777777] dark:text-neutral-400">
                            {timestamp}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#777777] dark:text-neutral-400 mt-0.5">
                        {item.subtitle}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Primary Stage Action Button */}
            {currentStageObj.actionLabel && (
              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={advanceDeliveryStage}
                className={`mt-6 w-full min-h-[52px] rounded-2xl text-sm font-semibold text-white shadow-sm transition-colors inline-flex items-center justify-center gap-2 ${
                  stage === 'reached_customer'
                    ? 'bg-[#20B879] hover:bg-[#1aa46b]'
                    : 'bg-[#FF6B35] hover:bg-[#eb5c28]'
                }`}
              >
                <PackageCheck className="h-4 w-4" />
                <span>{currentStageObj.actionLabel}</span>
              </motion.button>
            )}
          </section>

          {/* Address & Customer Card */}
          <section className="rounded-3xl bg-white dark:bg-[#16181F] p-6 border border-neutral-200/80 dark:border-neutral-800 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-3 min-w-0">
                <div>
                  <p className="text-[11px] font-semibold text-[#20B879]">Pickup Location</p>
                  <p className="text-sm font-bold text-[#171717] dark:text-white">
                    {request.pickupName}
                  </p>
                  <p className="text-xs text-[#777777] dark:text-neutral-400">
                    {request.pickupAddress}
                  </p>
                </div>

                <div className="h-px bg-neutral-100 dark:bg-neutral-800" />

                <div>
                  <p className="text-[11px] font-semibold text-[#FF6B35]">Customer Destination</p>
                  <p className="text-sm font-bold text-[#171717] dark:text-white">
                    {request.customerName} · {request.dropArea}
                  </p>
                  <p className="text-xs text-[#777777] dark:text-neutral-400">
                    {request.dropAddress}
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl bg-[#F7F8FA] dark:bg-[#0D0E12] p-3.5 text-xs text-[#777777] dark:text-neutral-300 space-y-1">
              <p className="font-semibold text-[#171717] dark:text-white">
                Order Items ({request.itemsCount})
              </p>
              <p>{request.itemsSummary}</p>
              <p className="pt-1 text-[#777777] dark:text-neutral-400">
                Note: {request.instructions}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() =>
                  showToast('Calling customer', `Connecting masked call to ${request.customerName} (${request.customerPhone})`)
                }
                className="min-h-[44px] rounded-2xl border border-neutral-200 dark:border-neutral-700 text-xs font-semibold text-[#171717] dark:text-white hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors inline-flex items-center justify-center gap-2"
              >
                <Phone className="h-3.5 w-3.5 text-[#20B879]" />
                Call Customer
              </button>
              <button
                type="button"
                onClick={() =>
                  showToast('Quick message sent', `"I'm on the way with your order ${request.orderCode}" sent to ${request.customerName}.`, 'success')
                }
                className="min-h-[44px] rounded-2xl border border-neutral-200 dark:border-neutral-700 text-xs font-semibold text-[#171717] dark:text-white hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors inline-flex items-center justify-center gap-2"
              >
                <MessageSquare className="h-3.5 w-3.5 text-[#FF6B35]" />
                Send ETA Note
              </button>
            </div>
          </section>
        </div>
      </div>

      {/* Turn-by-Turn Navigation Sheet */}
      <AnimatePresence>
        {navSheetOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setNavSheetOpen(false)}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-0 sm:p-4"
          >
            <motion.div
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 40, opacity: 0 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl bg-white dark:bg-[#16181F] p-6 border border-neutral-200 dark:border-neutral-800 shadow-2xl space-y-5"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-[#FF6B35]">Turn-by-Turn Guidance</p>
                  <h3 className="font-display text-lg font-bold text-[#171717] dark:text-white">
                    {request.pickupArea} → {request.dropArea}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setNavSheetOpen(false)}
                  aria-label="Close directions"
                  className="flex h-9 w-9 items-center justify-center rounded-xl text-[#777777] hover:bg-neutral-100 dark:hover:bg-neutral-800"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-3 max-h-[52vh] overflow-y-auto pr-1">
                {(liveRoute && liveRoute.steps.length > 0 ? liveRoute.steps : request.directions).map(
                  (step, i, arr) => (
                    <div
                      key={`${step.road}-${i}`}
                      className="flex items-start gap-3.5 rounded-2xl bg-[#F7F8FA] dark:bg-[#0D0E12] p-3.5"
                    >
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#171717] dark:bg-white text-white dark:text-[#171717]">
                        {i === arr.length - 1 ? (
                          <MapPin className="h-4 w-4 text-[#FF6B35]" />
                        ) : (
                          <CornerUpRight className="h-4 w-4" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-[#171717] dark:text-white leading-snug">
                          {step.instruction}
                        </p>
                        <p className="mt-1 text-xs text-[#777777] dark:text-neutral-400 tabular-nums">
                          {step.road} · {step.distance}
                        </p>
                      </div>
                    </div>
                  )
                )}
              </div>

              <div className="flex items-center justify-between gap-3 pt-1">
                <span className="inline-flex items-center gap-1.5 text-xs text-[#777777] dark:text-neutral-400 tabular-nums">
                  <Clock className="h-3.5 w-3.5" />
                  Total {liveRoute?.distanceKm ?? request.distanceKm} km · ~
                  {liveRoute?.durationMins ?? request.estimatedMinutes} min
                </span>
                <button
                  type="button"
                  onClick={() => setNavSheetOpen(false)}
                  className="min-h-[42px] rounded-xl bg-[#FF6B35] px-5 text-xs font-semibold text-white hover:bg-[#eb5c28] transition-colors"
                >
                  Done
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
