import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Camera,
  ChevronDown,
  ChevronUp,
  Layers,
  Moon,
  Pause,
  Play,
  Sun,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CameraPresetId, Swiftly3DScene } from '../components/Swiftly3DScene';
import { SCOOTER_FINISHES, ScooterFinishId } from '../three/materials';

const CAMERA_OPTIONS: { id: CameraPresetId; label: string }[] = [
  { id: 'hero', label: 'Hero' },
  { id: 'cargo', label: 'Cargo Pod' },
  { id: 'overview', label: 'Route' },
  { id: 'chase', label: 'Chase' },
];

export const Studio3DPage: React.FC = () => {
  const { profile, activeDelivery, darkMode, setActiveTab } = useApp();

  const [finish, setFinish] = useState<ScooterFinishId>('pearl');
  const [explodeAmount, setExplodeAmount] = useState(0);
  const [dayMode, setDayMode] = useState(!darkMode);
  const [cameraPreset, setCameraPreset] = useState<CameraPresetId>('hero');
  const [presetTrigger, setPresetTrigger] = useState(0);
  const [simulateRide, setSimulateRide] = useState(false);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [contextLost, setContextLost] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'h' || e.key === 'H') {
        setDockCollapsed((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleSelectPreset = (id: CameraPresetId) => {
    setCameraPreset(id);
    setPresetTrigger((n) => n + 1);
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#E7ECF4] select-none">
      {/* Isolated WebGL Viewport */}
      <Swiftly3DScene
        finish={finish}
        explodeAmount={explodeAmount}
        dayMode={dayMode}
        cameraPreset={cameraPreset}
        presetTrigger={presetTrigger}
        simulateRide={simulateRide}
        onWebGlContextLostChange={setContextLost}
      />

      {/* Minimal Top-Left Navigation & Vehicle Context Badge (Zero backdrop-filter over WebGL) */}
      <div className="pointer-events-none absolute top-4 left-4 right-4 z-10 flex items-start justify-between">
        <div
          className="pointer-events-auto flex items-center gap-3 rounded-2xl px-3.5 py-2.5 shadow-lg border"
          style={{
            backgroundColor: dayMode ? 'rgba(255, 255, 255, 0.92)' : 'rgba(22, 24, 31, 0.92)',
            borderColor: dayMode ? 'rgba(23, 23, 23, 0.08)' : 'rgba(255, 255, 255, 0.12)',
            color: dayMode ? '#171717' : '#F5F5F7',
          }}
        >
          <button
            type="button"
            onClick={() => setActiveTab(activeDelivery ? 'active' : 'dashboard')}
            aria-label="Back to partner app"
            className="flex h-9 w-9 items-center justify-center rounded-xl transition-colors"
            style={{
              backgroundColor: dayMode ? '#F3F4F6' : '#262934',
              color: dayMode ? '#171717' : '#FFFFFF',
            }}
          >
            <ArrowLeft className="h-4 w-4" />
          </button>

          <div className="min-w-0 pr-1">
            <p className="font-display text-sm font-bold leading-tight truncate">
              SWIFTLY Fleet Studio · {profile.vehicleModel}
            </p>
            <p
              className="text-[11px] leading-tight mt-0.5 truncate"
              style={{ color: dayMode ? '#6B7280' : '#9CA3AF' }}
            >
              {activeDelivery
                ? `${activeDelivery.request.pickupName} → ${activeDelivery.request.dropArea}`
                : `${profile.vehiclePlate} · Drag to orbit · Scroll to zoom`}
            </p>
          </div>
        </div>
      </div>

      {/* WebGL Context Lost Notice */}
      {contextLost && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/75 p-6 text-center">
          <div className="max-w-sm rounded-3xl bg-[#16181F] p-6 text-white border border-neutral-800 space-y-3">
            <p className="font-display text-base font-bold">3D Graphics Context Paused</p>
            <p className="text-xs text-neutral-400">
              Your device temporarily paused WebGL acceleration. Return to the dashboard or reload to resume.
            </p>
            <button
              type="button"
              onClick={() => setActiveTab('dashboard')}
              className="min-h-[42px] w-full rounded-xl bg-[#FF6B35] text-xs font-semibold text-white"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      )}

      {/* Collapsible Bottom Control Dock (Zero backdrop-filter, <= 15% height footprint) */}
      <div
        className="absolute bottom-4 left-1/2 z-10 w-[min(920px,94vw)] -translate-x-1/2 flex flex-col items-center transition-transform duration-300"
        style={{
          transform: dockCollapsed
            ? 'translate(-50%, calc(100% - 34px))'
            : 'translate(-50%, 0)',
        }}
      >
        {/* Collapse / Expand Handle (H shortcut) */}
        <button
          type="button"
          onClick={() => setDockCollapsed((c) => !c)}
          aria-label={dockCollapsed ? 'Show 3D controls (H)' : 'Hide 3D controls (H)'}
          className="mb-1.5 inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-[11px] font-semibold shadow-md border transition-colors"
          style={{
            backgroundColor: dayMode ? 'rgba(255, 255, 255, 0.94)' : 'rgba(22, 24, 31, 0.94)',
            borderColor: dayMode ? 'rgba(23, 23, 23, 0.08)' : 'rgba(255, 255, 255, 0.12)',
            color: dayMode ? '#171717' : '#F5F5F7',
          }}
        >
          {dockCollapsed ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          <span>{dockCollapsed ? 'Show Controls (H)' : 'Hide Controls (H)'}</span>
        </button>

        {/* Single Horizontal Dock */}
        <div
          className="w-full rounded-2xl px-4 py-3 shadow-xl border flex flex-wrap items-center justify-between gap-x-5 gap-y-2.5"
          style={{
            backgroundColor: dayMode ? 'rgba(255, 255, 255, 0.95)' : 'rgba(22, 24, 31, 0.95)',
            borderColor: dayMode ? 'rgba(23, 23, 23, 0.08)' : 'rgba(255, 255, 255, 0.12)',
            color: dayMode ? '#171717' : '#F5F5F7',
          }}
        >
          {/* Camera Presets */}
          <div className="flex items-center gap-1.5">
            <Camera className="h-3.5 w-3.5 text-[#FF6B35] mr-0.5 shrink-0" />
            {CAMERA_OPTIONS.map((cam) => {
              const active = cameraPreset === cam.id;
              return (
                <button
                  key={cam.id}
                  type="button"
                  onClick={() => handleSelectPreset(cam.id)}
                  className="min-h-[30px] rounded-lg px-2.5 text-[11px] font-semibold transition-colors whitespace-nowrap"
                  style={{
                    backgroundColor: active
                      ? '#171717'
                      : dayMode
                      ? '#F3F4F6'
                      : '#262934',
                    color: active ? '#FFFFFF' : dayMode ? '#374151' : '#D1D5DB',
                  }}
                >
                  {cam.label}
                </button>
              );
            })}
          </div>

          {/* Exploded View Slider */}
          <div className="flex items-center gap-2 min-w-[165px] flex-1 max-w-[220px]">
            <Layers className="h-3.5 w-3.5 text-[#FF6B35] shrink-0" />
            <span className="text-[11px] font-semibold whitespace-nowrap">Explode</span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={explodeAmount}
              onChange={(e) => setExplodeAmount(Number(e.target.value))}
              aria-label="Exploded view separation"
              className="w-full accent-[#FF6B35] cursor-pointer"
            />
          </div>

          {/* Body Finish Swatches */}
          <div className="flex items-center gap-1.5" role="group" aria-label="Scooter finish">
            {(Object.keys(SCOOTER_FINISHES) as ScooterFinishId[]).map((id) => {
              const item = SCOOTER_FINISHES[id];
              const selected = finish === id;
              return (
                <button
                  key={id}
                  type="button"
                  title={item.label}
                  aria-label={item.label}
                  onClick={() => setFinish(id)}
                  className="h-6 w-6 rounded-full border-2 transition-transform"
                  style={{
                    backgroundColor: item.swatch,
                    borderColor: selected ? '#FF6B35' : 'rgba(120,120,130,0.35)',
                    transform: selected ? 'scale(1.14)' : 'scale(1)',
                  }}
                />
              );
            })}
          </div>

          {/* Lighting + Ride Controls */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setDayMode((d) => !d)}
              aria-label={dayMode ? 'Switch to night lighting' : 'Switch to daylight'}
              className="min-h-[32px] rounded-xl px-3 text-[11px] font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
              style={{
                backgroundColor: dayMode ? '#F3F4F6' : '#262934',
                color: dayMode ? '#171717' : '#FFFFFF',
              }}
            >
              {dayMode ? <Sun className="h-3.5 w-3.5 text-[#FF6B35]" /> : <Moon className="h-3.5 w-3.5 text-[#FF6B35]" />}
              <span>{dayMode ? 'Day' : 'Night'}</span>
            </button>

            <button
              type="button"
              onClick={() => setSimulateRide((r) => !r)}
              className="min-h-[32px] rounded-xl px-3.5 text-[11px] font-semibold text-white inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
              style={{
                backgroundColor: simulateRide ? '#20B879' : '#FF6B35',
              }}
            >
              {simulateRide ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              <span>{simulateRide ? 'Pause Ride' : 'Simulate Ride'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
