import React, { useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { LocateFixed, Minus, Plus } from 'lucide-react';
import { DeliveryRequest, DeliveryStage } from '../types';

interface InteractiveRouteMapProps {
  request: DeliveryRequest;
  stage: DeliveryStage;
}

function interpolateAlongPolyline(points: [number, number][], t: number): [number, number] {
  if (points.length === 0) return [500, 320];
  if (points.length === 1 || t <= 0) return points[0];
  if (t >= 1) return points[points.length - 1];

  const segments: { start: [number, number]; end: [number, number]; len: number }[] = [];
  let totalLen = 0;
  for (let i = 0; i < points.length - 1; i++) {
    const [x1, y1] = points[i];
    const [x2, y2] = points[i + 1];
    const len = Math.hypot(x2 - x1, y2 - y1);
    segments.push({ start: points[i], end: points[i + 1], len });
    totalLen += len;
  }

  let targetDist = t * totalLen;
  for (const seg of segments) {
    if (targetDist <= seg.len || seg === segments[segments.length - 1]) {
      const ratio = seg.len === 0 ? 0 : targetDist / seg.len;
      return [
        seg.start[0] + (seg.end[0] - seg.start[0]) * ratio,
        seg.start[1] + (seg.end[1] - seg.start[1]) * ratio,
      ];
    }
    targetDist -= seg.len;
  }
  return points[points.length - 1];
}

export const InteractiveRouteMap: React.FC<InteractiveRouteMapProps> = ({ request, stage }) => {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const dragRef = useRef<{ active: boolean; startX: number; startY: number; origX: number; origY: number }>({
    active: false,
    startX: 0,
    startY: 0,
    origX: 0,
    origY: 0,
  });

  const routeProgress = useMemo(() => {
    switch (stage) {
      case 'accepted':
        return 0;
      case 'reached_pickup':
        return 0.04;
      case 'picked_up':
        return 0.56;
      case 'reached_customer':
      case 'completed':
        return 1;
      default:
        return 0;
    }
  }, [stage]);

  const polylineStr = useMemo(
    () => request.routePoints.map(([x, y]) => `${x},${y}`).join(' '),
    [request.routePoints]
  );

  const riderPos = useMemo(() => {
    if (stage === 'accepted') {
      // Slightly before pickup to illustrate approach
      const [px, py] = request.pickupCoords ? [request.pickupCoords.x, request.pickupCoords.y] : [260, 410];
      return [Math.max(80, px - 58), Math.min(560, py + 42)] as [number, number];
    }
    return interpolateAlongPolyline(request.routePoints, routeProgress);
  }, [request.pickupCoords, request.routePoints, routeProgress, stage]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      origX: pan.x,
      origY: pan.y,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    setPan({
      x: Math.max(-180, Math.min(180, dragRef.current.origX + dx)),
      y: Math.max(-130, Math.min(130, dragRef.current.origY + dy)),
    });
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    dragRef.current.active = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const resetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  return (
    <div className="relative h-[320px] sm:h-[390px] lg:h-[460px] w-full overflow-hidden rounded-3xl bg-[#EEF1F5] dark:bg-[#12151C] border border-neutral-200/80 dark:border-neutral-800 select-none">
      {/* Interactive Pan/Zoom Canvas */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        className="h-full w-full cursor-grab active:cursor-grabbing touch-none"
      >
        <div
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            transformOrigin: 'center center',
          }}
          className="h-full w-full transition-transform duration-150 ease-out"
        >
          <svg
            viewBox="0 0 1000 640"
            preserveAspectRatio="xMidYMid slice"
            className="h-full w-full"
            role="img"
            aria-label={`Demo delivery route map from ${request.pickupName} to ${request.dropArea}`}
          >
            {/* Base Urban Blocks */}
            <rect width="1000" height="640" className="fill-[#EEF1F5] dark:fill-[#12151C]" />

            {/* KBR Park & Durgam Cheruvu Water Feature */}
            <path
              d="M420 95 C475 70, 560 90, 585 150 C600 190, 540 225, 480 215 C430 205, 395 145, 420 95 Z"
              className="fill-[#DCEFE4] dark:fill-[#172B23]"
            />
            <path
              d="M110 470 C175 450, 235 495, 225 555 C215 600, 140 610, 95 575 C60 545, 70 485, 110 470 Z"
              className="fill-[#DCE9F5] dark:fill-[#162333]"
            />

            {/* Secondary Street Grid */}
            <g className="stroke-white/90 dark:stroke-[#1E232F]" strokeWidth="7" fill="none" strokeLinecap="round">
              <path d="M0 140 L1000 185" />
              <path d="M0 285 L1000 265" />
              <path d="M0 430 L1000 390" />
              <path d="M0 545 L1000 515" />
              <path d="M160 0 L210 640" />
              <path d="M350 0 L385 640" />
              <path d="M540 0 L515 640" />
              <path d="M720 0 L765 640" />
              <path d="M880 0 L850 640" />
            </g>

            {/* Primary Arterial Corridors */}
            <g className="stroke-white dark:stroke-[#262C3B]" strokeWidth="14" fill="none" strokeLinecap="round">
              <path d="M40 360 Q280 340 500 295 T960 220" />
              <path d="M235 40 Q320 260 440 390 T690 610" />
              <path d="M675 30 Q655 240 635 410 T610 620" />
            </g>

            {/* District Labels */}
            <g className="fill-[#777777]/75 dark:fill-neutral-500 font-sans text-[13px] font-semibold tracking-wider">
              <text x="155" y="130">MADHAPUR</text>
              <text x="455" y="158">KBR PARK</text>
              <text x="685" y="138">JUBILEE HILLS</text>
              <text x="215" y="495">BANJARA HILLS</text>
              <text x="645" y="495">FILM NAGAR</text>
              <text x="115" y="545">DURGAM CHERUVU</text>
            </g>

            {/* Approach Line (before pickup) */}
            {stage === 'accepted' && (
              <line
                x1={riderPos[0]}
                y1={riderPos[1]}
                x2={request.pickupCoords.x}
                y2={request.pickupCoords.y}
                stroke="#171717"
                strokeOpacity="0.45"
                strokeWidth="4"
                strokeDasharray="6 6"
                strokeLinecap="round"
              />
            )}

            {/* Route Shadow */}
            <polyline
              points={polylineStr}
              fill="none"
              stroke="#FF6B35"
              strokeOpacity="0.18"
              strokeWidth="12"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Main Active Route Path */}
            <motion.polyline
              points={polylineStr}
              fill="none"
              stroke="#FF6B35"
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
            />

            {/* Pickup Marker */}
            <g transform={`translate(${request.pickupCoords.x}, ${request.pickupCoords.y})`}>
              <circle r="18" fill="#20B879" fillOpacity="0.18" />
              <circle r="10" fill="#20B879" stroke="#FFFFFF" strokeWidth="3" />
              <g transform="translate(0, -26)">
                <rect x="-72" y="-22" width="144" height="24" rx="8" className="fill-[#171717] dark:fill-white" />
                <text
                  textAnchor="middle"
                  y="-6"
                  className="fill-white dark:fill-[#171717] text-[11px] font-semibold"
                >
                  Pickup · {request.pickupName.slice(0, 16)}
                </text>
              </g>
            </g>

            {/* Destination Marker */}
            <g transform={`translate(${request.dropCoords.x}, ${request.dropCoords.y})`}>
              <circle r="18" fill="#FF6B35" fillOpacity="0.2" />
              <circle r="10" fill="#FF6B35" stroke="#FFFFFF" strokeWidth="3" />
              <g transform="translate(0, -26)">
                <rect x="-66" y="-22" width="132" height="24" rx="8" className="fill-[#FF6B35]" />
                <text textAnchor="middle" y="-6" className="fill-white text-[11px] font-semibold">
                  Drop · {request.dropArea}
                </text>
              </g>
            </g>

            {/* Courier Marker */}
            <motion.g
              animate={{ x: riderPos[0], y: riderPos[1] }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            >
              <circle r="15" className="fill-[#171717]/15 dark:fill-white/15" />
              <circle r="9" className="fill-[#171717] dark:fill-white" stroke="#FF6B35" strokeWidth="3" />
            </motion.g>
          </svg>
        </div>
      </div>

      {/* Top Left Demo Disclaimer */}
      <div className="pointer-events-none absolute top-3.5 left-3.5 rounded-xl bg-white/90 dark:bg-[#16181F]/90 backdrop-blur-md px-3 py-1.5 border border-neutral-200/80 dark:border-neutral-800 shadow-sm">
        <p className="text-[11px] font-medium text-[#171717] dark:text-neutral-200">
          Demo Route Preview · Drag to pan
        </p>
      </div>

      {/* Map Zoom Controls */}
      <div className="absolute bottom-3.5 right-3.5 flex flex-col gap-1.5">
        <button
          type="button"
          onClick={() => setZoom((z) => Math.min(1.85, Number((z + 0.2).toFixed(2))))}
          aria-label="Zoom in map"
          className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/95 dark:bg-[#16181F]/95 border border-neutral-200/80 dark:border-neutral-800 text-[#171717] dark:text-white shadow-sm hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors"
        >
          <Plus className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => setZoom((z) => Math.max(0.85, Number((z - 0.2).toFixed(2))))}
          aria-label="Zoom out map"
          className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/95 dark:bg-[#16181F]/95 border border-neutral-200/80 dark:border-neutral-800 text-[#171717] dark:text-white shadow-sm hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors"
        >
          <Minus className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={resetView}
          aria-label="Center route on map"
          className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/95 dark:bg-[#16181F]/95 border border-neutral-200/80 dark:border-neutral-800 text-[#171717] dark:text-white shadow-sm hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors"
        >
          <LocateFixed className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
