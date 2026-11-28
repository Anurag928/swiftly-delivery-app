import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  APIProvider,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import { LocateFixed, Navigation, Store, TrafficCone, Zap } from 'lucide-react';
import { DeliveryRequest, DeliveryStage, GeoLatLng, RouteStep } from '../types';
import {
  GOOGLE_MAPS_ATTRIBUTION_IDS,
  GOOGLE_MAPS_DEMO_MAP_ID,
  getGoogleMapsApiKey,
} from '../lib/mapsConfig';
import { useApp } from '../context/AppContext';
import { InteractiveRouteMap } from './InteractiveRouteMap';

export interface LiveRouteSummary {
  distanceKm: number;
  durationMins: number;
  steps: RouteStep[];
}

interface GmpPolylineLike {
  setMap: (map: unknown) => void;
  setOptions: (opts: {
    strokeColor?: string;
    strokeOpacity?: number;
    strokeWeight?: number;
    zIndex?: number;
  }) => void;
}

interface GoogleDeliveryMapProps {
  request: DeliveryRequest;
  stage: DeliveryStage;
  partnerGpsPosition?: GeoLatLng | null;
  isOffline?: boolean;
  onRouteComputed?: (summary: LiveRouteSummary | null) => void;
}

interface NearbyHub {
  id: string;
  name: string;
  address: string;
  location: GeoLatLng;
  status?: string;
  mapsUri?: string;
}

function isQuotaError(err: unknown): boolean {
  const msg = String((err as { message?: string; status?: string })?.message ?? err ?? '');
  const status = String((err as { status?: string; code?: number })?.status ?? '');
  const code = Number((err as { code?: number; status?: number })?.code ?? 0);
  return (
    code === 429 ||
    msg.includes('429') ||
    msg.includes('RESOURCE_EXHAUSTED') ||
    msg.includes('OVER_QUERY_LIMIT') ||
    msg.includes('OverQuotaMapError') ||
    msg.includes('QuotaExceededError') ||
    status === 'RESOURCE_EXHAUSTED' ||
    status === 'OVER_QUERY_LIMIT'
  );
}

function getProgressFraction(stage: DeliveryStage): number {
  switch (stage) {
    case 'accepted':
      return 0.08;
    case 'reached_pickup':
      return 0.2;
    case 'picked_up':
      return 0.62;
    case 'reached_customer':
      return 0.94;
    case 'completed':
      return 1;
    default:
      return 0.1;
  }
}

interface RouteOverlayProps {
  origin: GeoLatLng;
  destination: GeoLatLng;
  darkMode: boolean;
  recenterTick: number;
  onPathReady: (points: GeoLatLng[]) => void;
  onRouteSummary: (summary: LiveRouteSummary | null) => void;
  onRouteError: (msg: string | null) => void;
}

const RouteOverlay: React.FC<RouteOverlayProps> = ({
  origin,
  destination,
  darkMode,
  recenterTick,
  onPathReady,
  onRouteSummary,
  onRouteError,
}) => {
  const map = useMap();
  const routesLib = useMapsLibrary('routes');
  const polylinesRef = useRef<GmpPolylineLike[]>([]);
  const viewportRef = useRef<unknown>(null);

  useEffect(() => {
    if (!map || !recenterTick) return;
    if (viewportRef.current) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      map.fitBounds(viewportRef.current as any, { top: 56, right: 44, bottom: 56, left: 44 });
    }
  }, [map, recenterTick]);

  useEffect(() => {
    if (!map || !routesLib) return;
    let cancelled = false;

    polylinesRef.current.forEach((p) => p.setMap(null));
    polylinesRef.current = [];
    onRouteError(null);

    const computeWithMode = async (travelMode: 'TWO_WHEELER' | 'DRIVING') => {
      const routeRequest = {
        origin,
        destination,
        travelMode,
        fields: ['path', 'distanceMeters', 'durationMillis', 'viewport', 'legs'],
      };
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return (routesLib.Route as any).computeRoutes(routeRequest);
    };

    (async () => {
      try {
        let result;
        try {
          result = await computeWithMode('TWO_WHEELER');
        } catch (err) {
          if (isQuotaError(err)) throw err;
          result = await computeWithMode('DRIVING');
        }

        if (cancelled) return;
        const routes = result?.routes;
        if (!routes || routes.length === 0) {
          onRouteSummary(null);
          return;
        }

        const primaryRoute = routes[0];
        const casingPolylines: GmpPolylineLike[] = primaryRoute.createPolylines();
        const mainPolylines: GmpPolylineLike[] = primaryRoute.createPolylines();

        casingPolylines.forEach((p) => {
          p.setOptions({
            strokeColor: darkMode ? '#0D0E12' : '#FFFFFF',
            strokeOpacity: 0.85,
            strokeWeight: 9,
            zIndex: 1,
          });
          p.setMap(map);
        });

        mainPolylines.forEach((p) => {
          p.setOptions({
            strokeColor: '#FF6B35',
            strokeOpacity: 0.96,
            strokeWeight: 5,
            zIndex: 2,
          });
          p.setMap(map);
        });

        polylinesRef.current = [...casingPolylines, ...mainPolylines];

        if (primaryRoute.viewport) {
          viewportRef.current = primaryRoute.viewport;
          map.fitBounds(primaryRoute.viewport, { top: 56, right: 44, bottom: 56, left: 44 });
        }

        const pathPoints: GeoLatLng[] = [];
        if (Array.isArray(primaryRoute.path) && primaryRoute.path.length > 0) {
          for (const pt of primaryRoute.path) {
            const lat = typeof pt.lat === 'function' ? pt.lat() : pt.lat;
            const lng = typeof pt.lng === 'function' ? pt.lng() : pt.lng;
            if (typeof lat === 'number' && typeof lng === 'number') {
              pathPoints.push({ lat, lng });
            }
          }
        }
        onPathReady(pathPoints);

        const distanceMeters = Number(primaryRoute.distanceMeters ?? 0);
        const durationMillis = Number(primaryRoute.durationMillis ?? 0);
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const rawSteps = (primaryRoute.legs?.[0]?.steps ?? []) as any[];
        const parsedSteps: RouteStep[] = rawSteps
          .slice(0, 6)
          .map((s) => {
            const distM = Number(s?.distanceMeters ?? 0);
            const distText =
              distM >= 1000 ? `${(distM / 1000).toFixed(1)} km` : `${Math.max(50, Math.round(distM))} m`;
            return {
              instruction:
                s?.instructions ||
                s?.navigationInstruction?.instructions ||
                'Continue along recommended route',
              distance: distText,
              road: s?.roadName || 'City Corridor',
            };
          })
          .filter((s) => Boolean(s.instruction));

        if (distanceMeters > 0 || durationMillis > 0) {
          onRouteSummary({
            distanceKm: Number((distanceMeters / 1000).toFixed(1)),
            durationMins: Math.max(1, Math.round(durationMillis / 60000)),
            steps: parsedSteps,
          });
        }
      } catch (err) {
        if (cancelled) return;
        if (isQuotaError(err)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        onRouteError('Live route preview unavailable; showing straight corridor markers.');
        onPathReady([]);
        onRouteSummary(null);
      }
    })();

    return () => {
      cancelled = true;
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
    };
  }, [map, routesLib, origin.lat, origin.lng, destination.lat, destination.lng, darkMode, onPathReady, onRouteSummary, onRouteError]);

  return null;
};

const TrafficOverlay: React.FC<{ enabled: boolean }> = ({ enabled }) => {
  const map = useMap();
  const mapsLib = useMapsLibrary('maps');

  useEffect(() => {
    if (!map || !enabled || !mapsLib?.TrafficLayer) return;
    const trafficLayer = new mapsLib.TrafficLayer();
    trafficLayer.setMap(map);
    return () => {
      trafficLayer.setMap(null);
    };
  }, [map, enabled, mapsLib]);

  return null;
};

interface NearbyHubsOverlayProps {
  enabled: boolean;
  center: GeoLatLng;
  onStatusChange: (count: number | null) => void;
}

const NearbyHubMarker: React.FC<{
  hub: NearbyHub;
  isSelected: boolean;
  onSelect: () => void;
  onClose: () => void;
}> = ({ hub, isSelected, onSelect, onClose }) => {
  const [markerRef, marker] = useAdvancedMarkerRef();

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={hub.location}
        title={hub.name}
        onClick={onSelect}
      >
        <Pin background="#0284C7" borderColor="#0369A1" glyphColor="#FFFFFF" scale={0.9}>
          <Zap className="h-3.5 w-3.5" />
        </Pin>
      </AdvancedMarker>
      {isSelected && marker && (
        <InfoWindow anchor={marker} maxWidth={240} onCloseClick={onClose}>
          <div className="p-1 text-neutral-900 space-y-1">
            <p className="text-xs font-bold leading-snug">{hub.name}</p>
            {hub.address && <p className="text-[11px] text-neutral-600">{hub.address}</p>}
            {hub.mapsUri && (
              <a
                href={hub.mapsUri}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block text-[11px] font-semibold text-[#FF6B35] underline"
              >
                View on Google Maps
              </a>
            )}
          </div>
        </InfoWindow>
      )}
    </>
  );
};

const NearbyHubsOverlay: React.FC<NearbyHubsOverlayProps> = ({
  enabled,
  center,
  onStatusChange,
}) => {
  const placesLib = useMapsLibrary('places');
  const [hubs, setHubs] = useState<NearbyHub[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    if (!enabled) {
      setHubs([]);
      setSelectedId(null);
      onStatusChange(null);
      return;
    }
    if (!placesLib) return;
    let cancelled = false;

    (async () => {
      try {
        const request = {
          fields: ['displayName', 'location', 'formattedAddress', 'businessStatus', 'googleMapsURI'],
          locationRestriction: {
            center,
            radius: 3500,
          },
          includedPrimaryTypes: ['electric_vehicle_charging_station', 'gas_station'],
          maxResultCount: 6,
          language: 'en',
          region: 'IN',
          internalUsageAttributionIds: GOOGLE_MAPS_ATTRIBUTION_IDS,
        };
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const { places } = await (placesLib.Place as any).searchNearby(request);
        if (cancelled) return;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const mapped: NearbyHub[] = (places ?? [])
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          .map((place: any, idx: number) => {
            const loc = place.location;
            const lat = typeof loc?.lat === 'function' ? loc.lat() : loc?.lat;
            const lng = typeof loc?.lng === 'function' ? loc.lng() : loc?.lng;
            if (typeof lat !== 'number' || typeof lng !== 'number') return null;
            return {
              id: place.id || `hub-${idx}`,
              name: place.displayName || 'Partner Support Station',
              address: place.formattedAddress || '',
              location: { lat, lng },
              status: place.businessStatus,
              mapsUri: place.googleMapsURI,
            };
          })
          .filter(Boolean);
        setHubs(mapped);
        onStatusChange(mapped.length);
      } catch (err) {
        if (cancelled) return;
        if (isQuotaError(err)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        setHubs([]);
        onStatusChange(0);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [enabled, placesLib, center.lat, center.lng, onStatusChange]);

  if (!enabled) return null;

  return (
    <>
      {hubs.map((hub) => (
        <NearbyHubMarker
          key={hub.id}
          hub={hub}
          isSelected={selectedId === hub.id}
          onSelect={() => setSelectedId(hub.id)}
          onClose={() => setSelectedId(null)}
        />
      ))}
    </>
  );
};

export const GoogleDeliveryMap: React.FC<GoogleDeliveryMapProps> = ({
  request,
  stage,
  partnerGpsPosition,
  isOffline = false,
  onRouteComputed,
}) => {
  const { darkMode } = useApp();
  const apiKey = getGoogleMapsApiKey();
  const [showTraffic, setShowTraffic] = useState(false);
  const [showHubs, setShowHubs] = useState(false);
  const [hubCount, setHubCount] = useState<number | null>(null);
  const [recenterTick, setRecenterTick] = useState(0);
  const [pathPoints, setPathPoints] = useState<GeoLatLng[]>([]);
  const [routeError, setRouteError] = useState<string | null>(null);
  const [openInfo, setOpenInfo] = useState<'pickup' | 'drop' | 'partner' | null>(null);

  const [pickupMarkerRef, pickupMarker] = useAdvancedMarkerRef();
  const [dropMarkerRef, dropMarker] = useAdvancedMarkerRef();
  const [partnerMarkerRef, partnerMarker] = useAdvancedMarkerRef();

  const origin = request.pickupLatLng ?? { lat: 17.4126, lng: 78.4398 };
  const destination = request.dropLatLng ?? { lat: 17.4326, lng: 78.4071 };

  const midpoint = useMemo<GeoLatLng>(
    () => ({
      lat: (origin.lat + destination.lat) / 2,
      lng: (origin.lng + destination.lng) / 2,
    }),
    [origin.lat, origin.lng, destination.lat, destination.lng]
  );

  const partnerPosition = useMemo<GeoLatLng>(() => {
    if (partnerGpsPosition) {
      return partnerGpsPosition;
    }
    const t = getProgressFraction(stage);
    if (pathPoints.length >= 2) {
      const idx = Math.min(pathPoints.length - 1, Math.max(0, Math.round(t * (pathPoints.length - 1))));
      return pathPoints[idx];
    }
    return {
      lat: origin.lat + (destination.lat - origin.lat) * t,
      lng: origin.lng + (destination.lng - origin.lng) * t,
    };
  }, [partnerGpsPosition, pathPoints, stage, origin.lat, origin.lng, destination.lat, destination.lng]);

  const handleRouteSummary = useCallback(
    (summary: LiveRouteSummary | null) => {
      onRouteComputed?.(summary);
    },
    [onRouteComputed]
  );

  if (!apiKey || isOffline) {
    return <InteractiveRouteMap request={request} stage={stage} />;
  }

  return (
    <div className="relative overflow-hidden rounded-3xl border border-neutral-200/80 dark:border-neutral-800 bg-[#ECEFF4] dark:bg-[#11151E]">
      {/* Top Overlay Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 bg-white/95 dark:bg-[#16181F]/95 border-b border-neutral-200/80 dark:border-neutral-800">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-xs font-bold text-[#171717] dark:text-white truncate">
            Google Maps Live Corridor
          </span>
          <span className="text-[11px] font-medium text-[#777777] dark:text-neutral-400 truncate hidden sm:inline">
            · {request.pickupArea} → {request.dropArea}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowTraffic((v) => !v)}
            className={`min-h-[32px] px-2.5 rounded-xl text-[11px] font-semibold inline-flex items-center gap-1.5 border transition-colors whitespace-nowrap ${
              showTraffic
                ? 'bg-[#FF6B35] text-white border-[#FF6B35]'
                : 'bg-[#F7F8FA] dark:bg-[#0D0E12] text-[#171717] dark:text-neutral-200 border-neutral-200/80 dark:border-neutral-700'
            }`}
          >
            <TrafficCone className="h-3.5 w-3.5" />
            <span>Traffic</span>
          </button>

          <button
            type="button"
            onClick={() => setShowHubs((v) => !v)}
            className={`min-h-[32px] px-2.5 rounded-xl text-[11px] font-semibold inline-flex items-center gap-1.5 border transition-colors whitespace-nowrap ${
              showHubs
                ? 'bg-[#0284C7] text-white border-[#0284C7]'
                : 'bg-[#F7F8FA] dark:bg-[#0D0E12] text-[#171717] dark:text-neutral-200 border-neutral-200/80 dark:border-neutral-700'
            }`}
          >
            <Zap className="h-3.5 w-3.5" />
            <span>EV / Fuel</span>
          </button>

          <button
            type="button"
            onClick={() => setRecenterTick((c) => c + 1)}
            aria-label="Recenter map route"
            className="min-h-[32px] px-2.5 rounded-xl bg-[#F7F8FA] dark:bg-[#0D0E12] text-[#171717] dark:text-neutral-200 border border-neutral-200/80 dark:border-neutral-700 text-[11px] font-semibold inline-flex items-center gap-1 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
          >
            <LocateFixed className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Fit</span>
          </button>
        </div>
      </div>

      {/* Explicit sized map container (CF2) */}
      <div className="relative w-full h-[350px] sm:h-[410px] lg:h-[460px]">
        <APIProvider apiKey={apiKey} language="en" region="IN" libraries={['routes', 'places', 'marker']}>
          <GoogleMap
            mapId={GOOGLE_MAPS_DEMO_MAP_ID}
            defaultCenter={midpoint}
            defaultZoom={13}
            colorScheme={darkMode ? 'DARK' : 'LIGHT'}
            gestureHandling="greedy"
            streetViewControl={false}
            mapTypeControl={false}
            fullscreenControl={false}
            internalUsageAttributionIds={GOOGLE_MAPS_ATTRIBUTION_IDS}
            className="w-full h-full"
          >
            <RouteOverlay
              origin={origin}
              destination={destination}
              darkMode={darkMode}
              recenterTick={recenterTick}
              onPathReady={setPathPoints}
              onRouteSummary={handleRouteSummary}
              onRouteError={setRouteError}
            />

            <TrafficOverlay enabled={showTraffic} />

            <NearbyHubsOverlay
              enabled={showHubs}
              center={midpoint}
              onStatusChange={setHubCount}
            />

            {/* Pickup Pin */}
            <AdvancedMarker
              ref={pickupMarkerRef}
              position={origin}
              title={`Pickup: ${request.pickupName}`}
              onClick={() => setOpenInfo('pickup')}
            >
              <Pin background="#20B879" borderColor="#158052" glyphColor="#FFFFFF" scale={1.08}>
                <Store className="h-3.5 w-3.5" />
              </Pin>
            </AdvancedMarker>
            {openInfo === 'pickup' && pickupMarker && (
              <InfoWindow anchor={pickupMarker} maxWidth={230} onCloseClick={() => setOpenInfo(null)}>
                <div className="p-1 text-neutral-900">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#158052]">Pickup</p>
                  <p className="text-xs font-bold">{request.pickupName}</p>
                  <p className="text-[11px] text-neutral-600 mt-0.5">{request.pickupAddress}</p>
                </div>
              </InfoWindow>
            )}

            {/* Drop-off Pin */}
            <AdvancedMarker
              ref={dropMarkerRef}
              position={destination}
              title={`Drop-off: ${request.customerName}`}
              onClick={() => setOpenInfo('drop')}
            >
              <Pin background="#FF6B35" borderColor="#C2410C" glyphColor="#FFFFFF" scale={1.08} />
            </AdvancedMarker>
            {openInfo === 'drop' && dropMarker && (
              <InfoWindow anchor={dropMarker} maxWidth={230} onCloseClick={() => setOpenInfo(null)}>
                <div className="p-1 text-neutral-900">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#C2410C]">
                    Customer Drop-off
                  </p>
                  <p className="text-xs font-bold">{request.customerName}</p>
                  <p className="text-[11px] text-neutral-600 mt-0.5">{request.dropAddress}</p>
                </div>
              </InfoWindow>
            )}

            {/* Partner Scooter Position Marker */}
            <AdvancedMarker
              ref={partnerMarkerRef}
              position={partnerPosition}
              title="Your Scooter Position"
              zIndex={40}
              onClick={() => setOpenInfo('partner')}
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#171717] text-white border-2 border-white shadow-lg">
                <Navigation className="h-4 w-4 text-[#FF6B35]" />
              </div>
            </AdvancedMarker>
            {openInfo === 'partner' && partnerMarker && (
              <InfoWindow anchor={partnerMarker} maxWidth={210} onCloseClick={() => setOpenInfo(null)}>
                <div className="p-1 text-neutral-900">
                  <p className="text-xs font-bold">Partner En Route</p>
                  <p className="text-[11px] text-neutral-600">
                    Stage: {stage.replace('_', ' ')}
                  </p>
                </div>
              </InfoWindow>
            )}
          </GoogleMap>
        </APIProvider>

        {/* Bottom Status Footer Strip */}
        {(showHubs || routeError) && (
          <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2">
            {showHubs && hubCount !== null && (
              <div className="pointer-events-auto rounded-xl bg-white/95 dark:bg-[#16181F]/95 px-3 py-1.5 text-[11px] font-medium text-[#171717] dark:text-neutral-200 border border-neutral-200/80 dark:border-neutral-700 shadow-sm">
                {hubCount > 0
                  ? `${hubCount} EV / Fuel hubs found nearby`
                  : 'No EV / Fuel stations found within 3.5 km'}
              </div>
            )}
            {routeError && (
              <div className="pointer-events-auto rounded-xl bg-amber-50 px-3 py-1.5 text-[11px] font-medium text-amber-900 border border-amber-200 shadow-sm">
                {routeError}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
