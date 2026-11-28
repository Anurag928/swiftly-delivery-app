import * as THREE from 'three';
import {
  SCOOTER_FINISHES,
  ScooterFinishId,
  createCargoBadgeTexture,
  createCockpitDisplayTexture,
} from './materials';

export interface ExplodablePart {
  object: THREE.Object3D;
  restPos: THREE.Vector3;
  explodeOffset: THREE.Vector3;
}

export interface ScooterModelHandle {
  group: THREE.Group;
  frontWheel: THREE.Group;
  rearWheel: THREE.Group;
  steeringGroup: THREE.Group;
  bodyMaterial: THREE.MeshPhysicalMaterial;
  explodableParts: ExplodablePart[];
  setFinish: (finish: ScooterFinishId) => void;
  setExplodeAmount: (amount: number) => void;
  dispose: () => void;
}

export function buildSwiftlyScooter(
  isSoftwareGl: boolean,
  maxAnisotropy: number
): ScooterModelHandle {
  const group = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  // Distinct PBR materials with >= 0.25 roughness/metalness contrast
  const bodyMaterial = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(SCOOTER_FINISHES.pearl.hex),
      roughness: SCOOTER_FINISHES.pearl.roughness,
      metalness: SCOOTER_FINISHES.pearl.metalness,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    })
  );

  const matteTrimMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#1C1F26',
      roughness: 0.84,
      metalness: 0.04,
    })
  );

  const brushedAlloyMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: '#C7CDD8',
      metalness: 0.92,
      roughness: 0.22,
      anisotropy: 0.75,
    })
  );

  const rubberMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#121418',
      roughness: 0.9,
      metalness: 0.02,
    })
  );

  const leatherSeatMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#262932',
      roughness: 0.66,
      metalness: 0.04,
    })
  );

  const accentCoralMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#FF6B35',
      roughness: 0.36,
      metalness: 0.12,
      emissive: '#FF6B35',
      emissiveIntensity: 0.22,
    })
  );

  const headlampGlassMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: '#FFFFFF',
      metalness: 0.0,
      roughness: 0.06,
      transmission: isSoftwareGl ? 0 : 0.92,
      transparent: true,
      opacity: isSoftwareGl ? 0.38 : 1.0,
      ior: 1.52,
      thickness: 0.15,
      clearcoat: 1.0,
    })
  );

  const ledWarmMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#FFF4E0',
      emissive: '#FFE8BA',
      emissiveIntensity: 1.8,
      roughness: 0.2,
    })
  );

  const tailLedMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#FF3B30',
      emissive: '#FF3B30',
      emissiveIntensity: 1.6,
      roughness: 0.25,
    })
  );

  const cockpitTex = createCockpitDisplayTexture(maxAnisotropy);
  textures.push(cockpitTex);
  const cockpitMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: cockpitTex,
      emissiveMap: cockpitTex,
      emissive: '#FFFFFF',
      emissiveIntensity: 0.75,
      roughness: 0.18,
      metalness: 0.1,
    })
  );

  const badgeTex = createCargoBadgeTexture(maxAnisotropy);
  textures.push(badgeTex);
  const badgeMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: badgeTex,
      roughness: 0.38,
      metalness: 0.14,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );

  const explodableParts: ExplodablePart[] = [];
  const registerExplodable = (object: THREE.Object3D, explodeOffset: THREE.Vector3) => {
    explodableParts.push({
      object,
      restPos: object.position.clone(),
      explodeOffset,
    });
  };

  // --- 1. Lower Battery Floorboard Chassis (ExtrudeGeometry) ---
  const chassisShape = new THREE.Shape();
  chassisShape.moveTo(-0.56, 0.22);
  chassisShape.lineTo(0.42, 0.22);
  chassisShape.lineTo(0.58, 0.42);
  chassisShape.lineTo(0.46, 0.56);
  chassisShape.lineTo(0.32, 0.36);
  chassisShape.lineTo(-0.42, 0.36);
  chassisShape.lineTo(-0.62, 0.64);
  chassisShape.lineTo(-0.72, 0.52);
  chassisShape.closePath();

  const chassisGeo = trackGeo(
    new THREE.ExtrudeGeometry(chassisShape, {
      depth: 0.34,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.03,
      bevelSegments: 4,
    })
  );
  chassisGeo.translate(0, 0, -0.17);
  chassisGeo.rotateY(Math.PI / 2); // Align forward along +Z
  chassisGeo.computeTangents();
  const lowerDeckMesh = new THREE.Mesh(chassisGeo, matteTrimMat);
  lowerDeckMesh.castShadow = true;
  lowerDeckMesh.receiveShadow = true;
  group.add(lowerDeckMesh);

  // --- 2. Main Sculpted Body Fairing (ExtrudeGeometry) ---
  const fairingGroup = new THREE.Group();
  const fairingShape = new THREE.Shape();
  fairingShape.moveTo(-0.66, 0.54);
  fairingShape.lineTo(-0.18, 0.42);
  fairingShape.lineTo(0.28, 0.42);
  fairingShape.lineTo(0.48, 0.88);
  fairingShape.lineTo(0.64, 0.98);
  fairingShape.lineTo(0.58, 0.52);
  fairingShape.lineTo(0.32, 0.36);
  fairingShape.lineTo(-0.34, 0.36);
  fairingShape.lineTo(-0.74, 0.72);
  fairingShape.closePath();

  const fairingGeo = trackGeo(
    new THREE.ExtrudeGeometry(fairingShape, {
      depth: 0.42,
      bevelEnabled: true,
      bevelThickness: 0.055,
      bevelSize: 0.04,
      bevelSegments: 5,
    })
  );
  fairingGeo.translate(0, 0, -0.21);
  fairingGeo.rotateY(Math.PI / 2);
  fairingGeo.computeTangents();
  const fairingMesh = new THREE.Mesh(fairingGeo, bodyMaterial);
  fairingMesh.castShadow = true;
  fairingMesh.receiveShadow = true;
  fairingGroup.add(fairingMesh);

  // Side accent trim strips
  const trimStripGeo = trackGeo(new THREE.BoxGeometry(0.46, 0.03, 0.62));
  const trimStrip = new THREE.Mesh(trimStripGeo, accentCoralMat);
  trimStrip.position.set(0, 0.52, -0.16);
  fairingGroup.add(trimStrip);

  // Rear taillight bar
  const tailGeo = trackGeo(new THREE.BoxGeometry(0.28, 0.045, 0.06));
  const tailMesh = new THREE.Mesh(tailGeo, tailLedMat);
  tailMesh.position.set(0, 0.72, -0.75);
  fairingGroup.add(tailMesh);

  group.add(fairingGroup);
  registerExplodable(fairingGroup, new THREE.Vector3(0, 0.35, 0));

  // --- 3 & 4. Wheel Builder (Rubber Tire + Alloy Rim + Brake Disc) ---
  const wheelRadius = 0.28;
  const createWheel = (isFront: boolean): THREE.Group => {
    const wheel = new THREE.Group();

    const tireGeo = trackGeo(new THREE.TorusGeometry(0.21, 0.072, 18, 32));
    tireGeo.rotateY(Math.PI / 2);
    const tire = new THREE.Mesh(tireGeo, rubberMat);
    tire.castShadow = true;
    tire.receiveShadow = true;
    wheel.add(tire);

    const rimGeo = trackGeo(new THREE.CylinderGeometry(0.155, 0.155, 0.09, 24));
    rimGeo.rotateZ(Math.PI / 2);
    const rim = new THREE.Mesh(rimGeo, brushedAlloyMat);
    rim.castShadow = true;
    wheel.add(rim);

    // 5 Spokes
    const spokeGeo = trackGeo(new THREE.BoxGeometry(0.095, 0.26, 0.028));
    for (let i = 0; i < 5; i += 1) {
      const spoke = new THREE.Mesh(spokeGeo, matteTrimMat);
      spoke.rotation.x = (i * Math.PI) / 5;
      wheel.add(spoke);
    }

    // Brake disc rotor
    const discGeo = trackGeo(new THREE.CylinderGeometry(0.11, 0.11, 0.014, 24));
    discGeo.rotateZ(Math.PI / 2);
    const disc = new THREE.Mesh(discGeo, brushedAlloyMat);
    disc.position.x = isFront ? 0.065 : -0.065;
    wheel.add(disc);

    return wheel;
  };

  // --- 5. Front Wheel & Brushed Aluminum Fork ---
  const frontAssembly = new THREE.Group();
  const frontWheel = createWheel(true);
  frontWheel.position.set(0, wheelRadius, 0.64);
  frontAssembly.add(frontWheel);

  const forkLegGeo = trackGeo(new THREE.CylinderGeometry(0.026, 0.022, 0.56, 16));
  const leftFork = new THREE.Mesh(forkLegGeo, brushedAlloyMat);
  leftFork.position.set(-0.095, 0.52, 0.58);
  leftFork.rotation.x = -0.26;
  leftFork.castShadow = true;
  frontAssembly.add(leftFork);

  const rightFork = new THREE.Mesh(forkLegGeo, brushedAlloyMat);
  rightFork.position.set(0.095, 0.52, 0.58);
  rightFork.rotation.x = -0.26;
  rightFork.castShadow = true;
  frontAssembly.add(rightFork);

  const mudguardGeo = trackGeo(
    new THREE.CylinderGeometry(0.31, 0.31, 0.17, 20, 1, true, -Math.PI * 0.35, Math.PI * 0.7)
  );
  mudguardGeo.rotateZ(Math.PI / 2);
  const mudguard = new THREE.Mesh(mudguardGeo, bodyMaterial);
  mudguard.position.set(0, 0.3, 0.64);
  mudguard.castShadow = true;
  frontAssembly.add(mudguard);

  group.add(frontAssembly);
  registerExplodable(frontAssembly, new THREE.Vector3(0, 0, 0.52));

  // --- 6. Rear Wheel & Swingarm ---
  const rearAssembly = new THREE.Group();
  const rearWheel = createWheel(false);
  rearWheel.position.set(0, wheelRadius, -0.58);
  rearAssembly.add(rearWheel);

  const swingarmGeo = trackGeo(new THREE.BoxGeometry(0.045, 0.075, 0.42));
  const leftSwing = new THREE.Mesh(swingarmGeo, brushedAlloyMat);
  leftSwing.position.set(-0.1, 0.31, -0.38);
  rearAssembly.add(leftSwing);

  const rightSwing = new THREE.Mesh(swingarmGeo, brushedAlloyMat);
  rightSwing.position.set(0.1, 0.31, -0.38);
  rearAssembly.add(rightSwing);

  const shockGeo = trackGeo(new THREE.CylinderGeometry(0.028, 0.028, 0.28, 12));
  const shock = new THREE.Mesh(shockGeo, accentCoralMat);
  shock.position.set(0.09, 0.46, -0.45);
  shock.rotation.x = 0.42;
  rearAssembly.add(shock);

  group.add(rearAssembly);
  registerExplodable(rearAssembly, new THREE.Vector3(0, 0, -0.48));

  // --- 7. Contoured Ergonomic Rider Seat ---
  const seatShape = new THREE.Shape();
  seatShape.moveTo(-0.42, 0);
  seatShape.lineTo(0.18, 0);
  seatShape.lineTo(0.22, 0.11);
  seatShape.lineTo(-0.08, 0.14);
  seatShape.lineTo(-0.36, 0.16);
  seatShape.lineTo(-0.44, 0.06);
  seatShape.closePath();

  const seatGeo = trackGeo(
    new THREE.ExtrudeGeometry(seatShape, {
      depth: 0.3,
      bevelEnabled: true,
      bevelThickness: 0.035,
      bevelSize: 0.03,
      bevelSegments: 4,
    })
  );
  seatGeo.translate(0, 0, -0.15);
  seatGeo.rotateY(Math.PI / 2);
  const seatMesh = new THREE.Mesh(seatGeo, leatherSeatMat);
  seatMesh.position.set(0, 0.72, -0.05);
  seatMesh.castShadow = true;
  group.add(seatMesh);
  registerExplodable(seatMesh, new THREE.Vector3(0, 0.62, 0));

  // --- 8 & 9 & 10. Steering Assembly, Handlebars, Cockpit & LED Headlamp ---
  const steeringGroup = new THREE.Group();
  steeringGroup.position.set(0, 0.94, 0.42);

  const stemGeo = trackGeo(new THREE.CylinderGeometry(0.042, 0.048, 0.24, 16));
  const stem = new THREE.Mesh(stemGeo, matteTrimMat);
  stem.position.set(0, 0.04, 0);
  stem.rotation.x = -0.25;
  steeringGroup.add(stem);

  const barGeo = trackGeo(new THREE.CylinderGeometry(0.02, 0.02, 0.72, 16));
  barGeo.rotateZ(Math.PI / 2);
  const handlebar = new THREE.Mesh(barGeo, brushedAlloyMat);
  handlebar.position.set(0, 0.14, -0.02);
  handlebar.castShadow = true;
  steeringGroup.add(handlebar);

  const gripGeo = trackGeo(new THREE.CylinderGeometry(0.027, 0.027, 0.14, 14));
  gripGeo.rotateZ(Math.PI / 2);
  const leftGrip = new THREE.Mesh(gripGeo, rubberMat);
  leftGrip.position.set(-0.32, 0.14, -0.02);
  steeringGroup.add(leftGrip);

  const rightGrip = new THREE.Mesh(gripGeo, rubberMat);
  rightGrip.position.set(0.32, 0.14, -0.02);
  steeringGroup.add(rightGrip);

  // Twin side mirrors
  const stalkGeo = trackGeo(new THREE.CylinderGeometry(0.009, 0.009, 0.16, 10));
  const mirrorHeadGeo = trackGeo(new THREE.BoxGeometry(0.11, 0.065, 0.025));
  [-1, 1].forEach((side) => {
    const stalk = new THREE.Mesh(stalkGeo, brushedAlloyMat);
    stalk.position.set(side * 0.25, 0.21, 0.0);
    stalk.rotation.z = side * -0.35;
    steeringGroup.add(stalk);

    const mirrorHead = new THREE.Mesh(mirrorHeadGeo, matteTrimMat);
    mirrorHead.position.set(side * 0.29, 0.28, -0.01);
    mirrorHead.rotation.y = side * 0.25;
    steeringGroup.add(mirrorHead);
  });

  // Digital Cockpit Housing + Screen
  const cowlGeo = trackGeo(new THREE.BoxGeometry(0.24, 0.13, 0.08));
  const cowl = new THREE.Mesh(cowlGeo, matteTrimMat);
  cowl.position.set(0, 0.18, 0.04);
  cowl.rotation.x = -0.55;
  steeringGroup.add(cowl);

  const screenGeo = trackGeo(new THREE.PlaneGeometry(0.2, 0.1));
  const screen = new THREE.Mesh(screenGeo, cockpitMat);
  screen.position.set(0, 0.185, 0.0);
  screen.rotation.x = -0.55;
  screen.rotation.y = Math.PI;
  steeringGroup.add(screen);

  // Sculpted LED Headlamp + Optical Lens
  const lampHousingGeo = trackGeo(new THREE.BoxGeometry(0.24, 0.11, 0.12));
  const lampHousing = new THREE.Mesh(lampHousingGeo, matteTrimMat);
  lampHousing.position.set(0, -0.08, 0.18);
  steeringGroup.add(lampHousing);

  const ledCoreGeo = trackGeo(new THREE.BoxGeometry(0.19, 0.055, 0.04));
  const ledCore = new THREE.Mesh(ledCoreGeo, ledWarmMat);
  ledCore.position.set(0, -0.08, 0.225);
  steeringGroup.add(ledCore);

  const lensGeo = trackGeo(new THREE.BoxGeometry(0.21, 0.08, 0.03));
  const lens = new THREE.Mesh(lensGeo, headlampGlassMat);
  lens.position.set(0, -0.08, 0.248);
  lens.renderOrder = 3;
  steeringGroup.add(lens);

  group.add(steeringGroup);
  registerExplodable(steeringGroup, new THREE.Vector3(0, 0.48, 0.24));

  // --- 11 & 12. Rear Rack + Multi-Part SWIFTLY Thermal Cargo Pod ---
  const cargoPodGroup = new THREE.Group();
  cargoPodGroup.position.set(0, 0.84, -0.56);

  // Brushed rack mount
  const rackGeo = trackGeo(new THREE.BoxGeometry(0.4, 0.035, 0.42));
  const rack = new THREE.Mesh(rackGeo, brushedAlloyMat);
  rack.position.set(0, -0.04, 0);
  rack.castShadow = true;
  cargoPodGroup.add(rack);

  // Beveled insulated cargo shell
  const podShape = new THREE.Shape();
  podShape.moveTo(-0.23, 0);
  podShape.lineTo(0.23, 0);
  podShape.lineTo(0.25, 0.38);
  podShape.lineTo(-0.25, 0.38);
  podShape.closePath();

  const podBodyGeo = trackGeo(
    new THREE.ExtrudeGeometry(podShape, {
      depth: 0.44,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.03,
      bevelSegments: 4,
    })
  );
  podBodyGeo.translate(0, 0, -0.22);
  const podBody = new THREE.Mesh(podBodyGeo, matteTrimMat);
  podBody.castShadow = true;
  podBody.receiveShadow = true;
  cargoPodGroup.add(podBody);

  // Hinged thermal top lid (with separate finish & clearcoat)
  const lidGeo = trackGeo(new THREE.BoxGeometry(0.54, 0.075, 0.52));
  const lid = new THREE.Mesh(lidGeo, bodyMaterial);
  lid.position.set(0, 0.42, 0);
  lid.castShadow = true;
  cargoPodGroup.add(lid);

  // Anodized latch + coral accent bar
  const latchGeo = trackGeo(new THREE.BoxGeometry(0.11, 0.06, 0.04));
  const latch = new THREE.Mesh(latchGeo, brushedAlloyMat);
  latch.position.set(0, 0.36, -0.26);
  cargoPodGroup.add(latch);

  const statusBarGeo = trackGeo(new THREE.BoxGeometry(0.36, 0.028, 0.03));
  const statusBar = new THREE.Mesh(statusBarGeo, accentCoralMat);
  statusBar.position.set(0, 0.42, -0.265);
  cargoPodGroup.add(statusBar);

  // Side SWIFTLY decals
  const decalGeo = trackGeo(new THREE.PlaneGeometry(0.4, 0.2));
  const leftDecal = new THREE.Mesh(decalGeo, badgeMat);
  leftDecal.position.set(-0.282, 0.2, 0);
  leftDecal.rotation.y = -Math.PI / 2;
  cargoPodGroup.add(leftDecal);

  const rightDecal = new THREE.Mesh(decalGeo, badgeMat);
  rightDecal.position.set(0.282, 0.2, 0);
  rightDecal.rotation.y = Math.PI / 2;
  cargoPodGroup.add(rightDecal);

  group.add(cargoPodGroup);
  registerExplodable(cargoPodGroup, new THREE.Vector3(0, 0.72, -0.45));

  return {
    group,
    frontWheel,
    rearWheel,
    steeringGroup,
    bodyMaterial,
    explodableParts,
    setFinish: (finish: ScooterFinishId) => {
      const cfg = SCOOTER_FINISHES[finish];
      bodyMaterial.color.set(cfg.hex);
      bodyMaterial.roughness = cfg.roughness;
      bodyMaterial.metalness = cfg.metalness;
      bodyMaterial.needsUpdate = true;
    },
    setExplodeAmount: (amount: number) => {
      for (const item of explodableParts) {
        item.object.position
          .copy(item.restPos)
          .addScaledVector(item.explodeOffset, amount);
      }
    },
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
  };
}
