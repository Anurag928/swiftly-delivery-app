import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { ScooterFinishId } from '../three/materials';
import { buildSwiftlyScooter } from '../three/scooterModel';
import { buildDeliveryEnvironment } from '../three/environment';

export type CameraPresetId = 'hero' | 'cargo' | 'overview' | 'chase';

export interface Swiftly3DSceneProps {
  finish: ScooterFinishId;
  explodeAmount: number;
  dayMode: boolean;
  cameraPreset: CameraPresetId;
  presetTrigger: number;
  simulateRide: boolean;
  onWebGlContextLostChange?: (lost: boolean) => void;
}

const CAMERA_PRESETS: Record<
  CameraPresetId,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  hero: { pos: [3.2, 1.85, 3.1], target: [0, 0.72, -0.05] },
  cargo: { pos: [-2.1, 1.65, -2.15], target: [0, 1.0, -0.55] },
  overview: { pos: [9.5, 8.2, 12.0], target: [0, 0.6, 0] },
  chase: { pos: [0.3, 2.05, -4.4], target: [0, 0.9, 2.4] },
};

// Module-scope pre-allocated math objects (zero GC in render loop)
const _camGoalPos = new THREE.Vector3();
const _camGoalTarget = new THREE.Vector3();
const _routePos = new THREE.Vector3();
const _routeTan = new THREE.Vector3();
const _lookAhead = new THREE.Vector3();
const _chaseOffset = new THREE.Vector3();

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export const Swiftly3DScene: React.FC<Swiftly3DSceneProps> = ({
  finish,
  explodeAmount,
  dayMode,
  cameraPreset,
  presetTrigger,
  simulateRide,
  onWebGlContextLostChange,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);

  // Store reactive props in refs so WebGLRenderer mounts once and never tears down on HUD updates
  const finishRef = useRef(finish);
  const explodeTargetRef = useRef(explodeAmount);
  const dayModeRef = useRef(dayMode);
  const simulateRideRef = useRef(simulateRide);
  const contextLostCbRef = useRef(onWebGlContextLostChange);

  finishRef.current = finish;
  explodeTargetRef.current = explodeAmount;
  dayModeRef.current = dayMode;
  simulateRideRef.current = simulateRide;
  contextLostCbRef.current = onWebGlContextLostChange;

  const sceneActionsRef = useRef<{
    applyFinish: (f: ScooterFinishId) => void;
    applyDayMode: (d: boolean) => void;
    triggerPreset: (p: CameraPresetId) => void;
    wakeLoop: () => void;
  } | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 320);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const domElement = renderer.domElement;
    domElement.style.display = 'block';
    domElement.style.width = '100%';
    domElement.style.height = '100%';
    container.appendChild(domElement);

    const handleContextLost = (event: Event) => {
      event.preventDefault();
      contextLostCbRef.current?.(true);
    };
    const handleContextRestored = () => {
      contextLostCbRef.current?.(false);
      sceneActionsRef.current?.wakeLoop();
    };
    domElement.addEventListener('webglcontextlost', handleContextLost);
    domElement.addEventListener('webglcontextrestored', handleContextRestored);

    const scene = new THREE.Scene();
    const daySky = 0xe7ecf4;
    const nightSky = 0x0d111a;
    scene.background = new THREE.Color(dayModeRef.current ? daySky : nightSky);
    scene.fog = new THREE.FogExp2(dayModeRef.current ? daySky : nightSky, 0.016);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 160);
    const initialPreset = CAMERA_PRESETS.hero;
    camera.position.set(...initialPreset.pos);

    const controls = new OrbitControls(camera, domElement);
    controls.target.set(...initialPreset.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.minDistance = 1.8;
    controls.maxDistance = 26;
    controls.maxPolarAngle = Math.PI * 0.475;
    controls.update();

    // 3-Point Warm/Cool Studio + Outdoor Lighting Rig (<= 1 shadow caster)
    const hemiLight = new THREE.HemisphereLight(
      dayModeRef.current ? 0xdbeafe : 0x3b4e70,
      dayModeRef.current ? 0x6b7280 : 0x111827,
      dayModeRef.current ? 0.9 : 0.65
    );
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1dc, dayModeRef.current ? 2.4 : 1.5);
    keyLight.position.set(10, 14, 9);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 42;
    keyLight.shadow.camera.left = -14;
    keyLight.shadow.camera.right = 14;
    keyLight.shadow.camera.top = 14;
    keyLight.shadow.camera.bottom = -14;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x93c5fd, dayModeRef.current ? 0.7 : 1.1);
    rimLight.position.set(-9, 6, -10);
    scene.add(rimLight);

    let studioSoftbox: THREE.RectAreaLight | null = null;
    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      studioSoftbox = new THREE.RectAreaLight(0xffffff, 2.2, 6, 3);
      studioSoftbox.position.set(-4.5, 4.2, 4.5);
      studioSoftbox.lookAt(0, 0.8, 0);
      scene.add(studioSoftbox);
    }

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const env = buildDeliveryEnvironment(maxAniso);
    env.setDayMode(dayModeRef.current);
    scene.add(env.group);

    const scooter = buildSwiftlyScooter(isSoftwareGl, maxAniso);
    scooter.setFinish(finishRef.current);
    scooter.setExplodeAmount(explodeTargetRef.current);
    scene.add(scooter.group);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Animation & Paced Rendering State
    let disposed = false;
    let frameId = 0;
    let timeoutId = 0;
    let loopRunning = false;
    let renderBusy = false;
    let renderDirty = false;

    let explodeCurrent = explodeTargetRef.current;
    let cameraTransitionActive = false;
    let activePreset: CameraPresetId = 'hero';
    let rideProgress = 0.5;
    let lastTime = performance.now();

    const cancelUserTransition = () => {
      cameraTransitionActive = false;
    };
    controls.addEventListener('start', cancelUserTransition);

    const scheduleAfterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        timeoutId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const status = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (status === gl.UNSIGNALED) {
          timeoutId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          timeoutId = window.setTimeout(cb, 80);
        }
      };
      timeoutId = window.setTimeout(poll, 5);
    };

    const requestRender = () => {
      if (disposed || loopRunning) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;
        controls.update();
        renderer.render(scene, camera);
        const done = () => {
          renderBusy = false;
          if (renderDirty && !disposed) requestRender();
        };
        if (isSoftwareGl) scheduleAfterDraw(done);
        else done();
      });
    };

    const needsContinuousLoop = () => {
      const explodeDiff = Math.abs(explodeCurrent - explodeTargetRef.current) > 0.002;
      return simulateRideRef.current || cameraTransitionActive || explodeDiff;
    };

    const stepScene = (delta: number, elapsedSec: number) => {
      // Smoothly damp Exploded View separation
      if (Math.abs(explodeCurrent - explodeTargetRef.current) > 0.0005) {
        explodeCurrent = THREE.MathUtils.damp(
          explodeCurrent,
          explodeTargetRef.current,
          8,
          delta
        );
        scooter.setExplodeAmount(explodeCurrent);
      }

      // Ride simulation along S-curve corridor
      if (simulateRideRef.current) {
        rideProgress = (rideProgress + delta * 0.095) % 1;
        env.routeCurve.getPointAt(rideProgress, _routePos);
        env.routeCurve.getTangentAt(rideProgress, _routeTan).normalize();

        scooter.group.position.copy(_routePos);
        _lookAhead.copy(_routePos).add(_routeTan);
        scooter.group.lookAt(_lookAhead);

        // Subtle lean into road curve & wheel rotation
        const turnLean = _routeTan.x * 0.16;
        scooter.group.rotation.z = THREE.MathUtils.damp(
          scooter.group.rotation.z,
          -turnLean,
          6,
          delta
        );
        scooter.frontWheel.rotation.x += delta * 14;
        scooter.rearWheel.rotation.x += delta * 14;
        scooter.steeringGroup.rotation.y = THREE.MathUtils.damp(
          scooter.steeringGroup.rotation.y,
          _routeTan.x * 0.14,
          6,
          delta
        );

        // Keep radial contact shadow glued under scooter
        env.contactShadow.position.set(_routePos.x, 0.032, _routePos.z);
        env.contactShadow.rotation.y = Math.atan2(_routeTan.x, _routeTan.z);

        env.updateBeacons(elapsedSec);
      } else {
        // Gently return scooter toward neutral upright posture when stopped
        scooter.group.rotation.z = THREE.MathUtils.damp(scooter.group.rotation.z, 0, 6, delta);
        scooter.steeringGroup.rotation.y = THREE.MathUtils.damp(
          scooter.steeringGroup.rotation.y,
          0,
          6,
          delta
        );
      }

      // Smooth damped camera preset transitions
      if (cameraTransitionActive) {
        const presetCfg = CAMERA_PRESETS[activePreset];
        if (simulateRideRef.current && activePreset === 'chase') {
          _chaseOffset.set(0.4, 2.05, -4.3);
          _chaseOffset.applyQuaternion(scooter.group.quaternion);
          _camGoalPos.copy(scooter.group.position).add(_chaseOffset);
          _camGoalTarget.copy(scooter.group.position).add(new THREE.Vector3(0, 0.9, 0));
        } else {
          _camGoalPos.set(...presetCfg.pos);
          _camGoalTarget.set(...presetCfg.target);
          if (simulateRideRef.current) {
            _camGoalPos.add(scooter.group.position);
            _camGoalTarget.add(scooter.group.position);
          }
        }

        const factor = 1 - Math.exp(-5.5 * delta);
        camera.position.lerp(_camGoalPos, factor);
        controls.target.lerp(_camGoalTarget, factor);

        if (
          camera.position.distanceTo(_camGoalPos) < 0.03 &&
          controls.target.distanceTo(_camGoalTarget) < 0.03 &&
          !simulateRideRef.current
        ) {
          cameraTransitionActive = false;
        }
      } else if (simulateRideRef.current && activePreset === 'chase') {
        // Follow scooter smoothly in chase mode while riding
        _chaseOffset.set(0.35, 2.0, -4.2);
        _chaseOffset.applyQuaternion(scooter.group.quaternion);
        _camGoalPos.copy(scooter.group.position).add(_chaseOffset);
        _camGoalTarget.set(
          scooter.group.position.x,
          scooter.group.position.y + 0.9,
          scooter.group.position.z
        );
        const factor = 1 - Math.exp(-4.5 * delta);
        camera.position.lerp(_camGoalPos, factor);
        controls.target.lerp(_camGoalTarget, factor);
      }
    };

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const delta = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;

      stepScene(delta, now / 1000);
      controls.update();
      renderer.render(scene, camera);

      if (needsContinuousLoop()) {
        if (isSoftwareGl) scheduleAfterDraw(tick);
        else frameId = requestAnimationFrame(tick);
      } else {
        loopRunning = false;
      }
    };

    const ensureLoop = () => {
      if (disposed) return;
      if (needsContinuousLoop()) {
        if (!loopRunning) {
          loopRunning = true;
          lastTime = performance.now();
          if (isSoftwareGl) scheduleAfterDraw(tick);
          else frameId = requestAnimationFrame(tick);
        }
      } else {
        requestRender();
      }
    };

    const handleControlChange = () => {
      if (!loopRunning) requestRender();
    };
    controls.addEventListener('change', handleControlChange);

    // ResizeObserver keeps canvas 100% crisp without layout shift
    const resizeObserver = new ResizeObserver((entries) => {
      if (disposed) return;
      const entry = entries[0];
      if (!entry) return;
      const w = Math.max(Math.floor(entry.contentRect.width), 1);
      const h = Math.max(Math.floor(entry.contentRect.height), 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    });
    resizeObserver.observe(container);

    sceneActionsRef.current = {
      applyFinish: (f) => {
        scooter.setFinish(f);
        requestRender();
      },
      applyDayMode: (isDay) => {
        const bgHex = isDay ? daySky : nightSky;
        (scene.background as THREE.Color).setHex(bgHex);
        if (scene.fog instanceof THREE.FogExp2) {
          scene.fog.color.setHex(bgHex);
        }
        hemiLight.color.setHex(isDay ? 0xdbeafe : 0x3b4e70);
        hemiLight.groundColor.setHex(isDay ? 0x6b7280 : 0x111827);
        hemiLight.intensity = isDay ? 0.9 : 0.65;
        keyLight.intensity = isDay ? 2.4 : 1.5;
        rimLight.intensity = isDay ? 0.7 : 1.1;
        env.setDayMode(isDay);
        requestRender();
      },
      triggerPreset: (p) => {
        activePreset = p;
        cameraTransitionActive = true;
        ensureLoop();
      },
      wakeLoop: ensureLoop,
    };

    // Initial draw
    requestRender();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(timeoutId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', cancelUserTransition);
      controls.removeEventListener('change', handleControlChange);
      controls.dispose();
      domElement.removeEventListener('webglcontextlost', handleContextLost);
      domElement.removeEventListener('webglcontextrestored', handleContextRestored);
      scooter.dispose();
      env.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (domElement.parentNode === container) {
        container.removeChild(domElement);
      }
      sceneActionsRef.current = null;
    };
  }, []);

  // React prop synchronization without tearing down WebGL context
  useEffect(() => {
    sceneActionsRef.current?.applyFinish(finish);
  }, [finish]);

  useEffect(() => {
    sceneActionsRef.current?.applyDayMode(dayMode);
  }, [dayMode]);

  useEffect(() => {
    sceneActionsRef.current?.wakeLoop();
  }, [explodeAmount, simulateRide]);

  useEffect(() => {
    if (presetTrigger > 0) {
      sceneActionsRef.current?.triggerPreset(cameraPreset);
    }
  }, [cameraPreset, presetTrigger]);

  return <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />;
};
