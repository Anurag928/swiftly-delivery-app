import * as THREE from 'three';
import { createAsphaltTexture, createContactShadowTexture } from './materials';

export interface EnvironmentHandle {
  group: THREE.Group;
  routeCurve: THREE.CatmullRomCurve3;
  contactShadow: THREE.Mesh;
  pickupBeacon: THREE.Group;
  dropBeacon: THREE.Group;
  setDayMode: (isDay: boolean) => void;
  updateBeacons: (elapsed: number) => void;
  dispose: () => void;
}

const _mat4 = new THREE.Matrix4();
const _quat = new THREE.Quaternion();
const _pos = new THREE.Vector3();
const _scale = new THREE.Vector3();
const _color = new THREE.Color();

export function buildDeliveryEnvironment(maxAnisotropy: number): EnvironmentHandle {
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

  // --- 1. Expansive Ground Terrain extending into Horizon Fog ---
  const groundGeo = trackGeo(new THREE.PlaneGeometry(240, 240));
  groundGeo.rotateX(-Math.PI / 2);
  const groundMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#D5DAE2',
      roughness: 0.92,
      metalness: 0.02,
    })
  );
  const ground = new THREE.Mesh(groundGeo, groundMat);
  ground.position.y = 0;
  ground.receiveShadow = true;
  group.add(ground);

  // --- 2. Road Corridor Curve + Textured Asphalt Surface (offset +0.02 Y) ---
  const routeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, -28),
    new THREE.Vector3(-1.4, 0, -14),
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(1.4, 0, 14),
    new THREE.Vector3(0, 0, 28),
  ]);

  const asphaltTex = createAsphaltTexture(maxAnisotropy);
  textures.push(asphaltTex);
  const roadMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: asphaltTex,
      roughness: 0.85,
      metalness: 0.05,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );

  // Build swept road ribbon cleanly along routeCurve
  const segments = 80;
  const halfWidth = 2.6;
  const roadPositions: number[] = [];
  const roadNormals: number[] = [];
  const roadUvs: number[] = [];
  const roadIndices: number[] = [];

  const tangent = new THREE.Vector3();
  const side = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0);

  for (let i = 0; i <= segments; i += 1) {
    const t = i / segments;
    const pt = routeCurve.getPointAt(t);
    routeCurve.getTangentAt(t, tangent).normalize();
    side.crossVectors(up, tangent).normalize();

    const lx = pt.x - side.x * halfWidth;
    const lz = pt.z - side.z * halfWidth;
    const rx = pt.x + side.x * halfWidth;
    const rz = pt.z + side.z * halfWidth;

    roadPositions.push(lx, 0.02, lz, rx, 0.02, rz);
    roadNormals.push(0, 1, 0, 0, 1, 0);
    roadUvs.push(0, t, 1, t);

    if (i < segments) {
      const a = i * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      roadIndices.push(a, b, c, b, d, c);
    }
  }

  const roadGeo = trackGeo(new THREE.BufferGeometry());
  roadGeo.setAttribute('position', new THREE.Float32BufferAttribute(roadPositions, 3));
  roadGeo.setAttribute('normal', new THREE.Float32BufferAttribute(roadNormals, 3));
  roadGeo.setAttribute('uv', new THREE.Float32BufferAttribute(roadUvs, 2));
  roadGeo.setIndex(roadIndices);

  const roadMesh = new THREE.Mesh(roadGeo, roadMat);
  roadMesh.receiveShadow = true;
  group.add(roadMesh);

  // --- 3. Soft Radial Contact Shadow under Hero Scooter ---
  const shadowTex = createContactShadowTexture();
  textures.push(shadowTex);
  const contactShadowMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.48,
    })
  );
  const contactShadowGeo = trackGeo(new THREE.PlaneGeometry(1.8, 2.5));
  contactShadowGeo.rotateX(-Math.PI / 2);
  const contactShadow = new THREE.Mesh(contactShadowGeo, contactShadowMat);
  contactShadow.position.set(0, 0.032, 0);
  group.add(contactShadow);

  // --- 4. Elevated 3D Route Ribbon (TubeGeometry along routeCurve) ---
  const elevatedPts = routeCurve
    .getPoints(48)
    .map((p, idx) => new THREE.Vector3(p.x + 1.85, 0.38 + Math.sin((idx / 48) * Math.PI) * 0.55, p.z));
  const elevatedCurve = new THREE.CatmullRomCurve3(elevatedPts);
  const tubeGeo = trackGeo(new THREE.TubeGeometry(elevatedCurve, 64, 0.055, 10, false));
  const tubeMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#FF6B35',
      emissive: '#FF6B35',
      emissiveIntensity: 0.55,
      roughness: 0.3,
      metalness: 0.2,
    })
  );
  const routeRibbon = new THREE.Mesh(tubeGeo, tubeMat);
  group.add(routeRibbon);

  // --- 5. Multi-Part 3D Waypoint Totem Beacons (Pickup & Drop-off) ---
  const buildWaypointBeacon = (colorHex: string, position: THREE.Vector3): THREE.Group => {
    const beacon = new THREE.Group();
    beacon.position.copy(position);

    const baseMat = trackMat(
      new THREE.MeshStandardMaterial({ color: '#1E222B', roughness: 0.72, metalness: 0.2 })
    );
    const glowMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: colorHex,
        emissive: colorHex,
        emissiveIntensity: 0.85,
        roughness: 0.25,
        metalness: 0.15,
      })
    );

    const pedestalGeo = trackGeo(new THREE.CylinderGeometry(0.45, 0.56, 0.16, 20));
    const pedestal = new THREE.Mesh(pedestalGeo, baseMat);
    pedestal.position.y = 0.08;
    pedestal.castShadow = true;
    pedestal.receiveShadow = true;
    beacon.add(pedestal);

    const ringGeo = trackGeo(new THREE.TorusGeometry(0.42, 0.035, 12, 24));
    ringGeo.rotateX(Math.PI / 2);
    const ring = new THREE.Mesh(ringGeo, glowMat);
    ring.position.y = 0.17;
    beacon.add(ring);

    const prismGeo = trackGeo(new THREE.OctahedronGeometry(0.32, 0));
    const prism = new THREE.Mesh(prismGeo, glowMat);
    prism.position.y = 1.25;
    prism.castShadow = true;
    beacon.add(prism);

    return beacon;
  };

  const pickupBeacon = buildWaypointBeacon('#20B879', new THREE.Vector3(2.2, 0, -14));
  const dropBeacon = buildWaypointBeacon('#FF6B35', new THREE.Vector3(3.1, 0, 15));
  group.add(pickupBeacon);
  group.add(dropBeacon);

  // --- 6. Instanced Urban Architectural Skyline Blocks ---
  const buildingCount = 44;
  const buildingGeo = trackGeo(new THREE.BoxGeometry(1, 1, 1));
  buildingGeo.translate(0, 0.5, 0); // Bottom-center pivot
  const buildingMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#FFFFFF',
      roughness: 0.62,
      metalness: 0.14,
    })
  );
  const buildings = new THREE.InstancedMesh(buildingGeo, buildingMat, buildingCount);
  buildings.castShadow = true;
  buildings.receiveShadow = true;

  const dayPalette = ['#DCE2EC', '#CFD7E3', '#E4E8F0', '#C5CEDD'];
  for (let i = 0; i < buildingCount; i += 1) {
    const sideSign = i % 2 === 0 ? -1 : 1;
    const row = Math.floor(i / 2);
    const z = -42 + row * 4.2 + ((i * 7) % 3) * 0.4;
    const xOffset = 7.5 + ((i * 13) % 5) * 2.8;
    const x = sideSign * xOffset;
    const width = 2.6 + ((i * 5) % 4) * 0.7;
    const depth = 2.6 + ((i * 3) % 4) * 0.65;
    const height = 3.5 + ((i * 11) % 7) * 2.4;

    _pos.set(x, 0, z);
    _quat.identity();
    _scale.set(width, height, depth);
    _mat4.compose(_pos, _quat, _scale);
    buildings.setMatrixAt(i, _mat4);
    _color.set(dayPalette[i % dayPalette.length]);
    buildings.setColorAt(i, _color);
  }
  buildings.instanceMatrix.needsUpdate = true;
  if (buildings.instanceColor) buildings.instanceColor.needsUpdate = true;
  buildings.computeBoundingSphere();
  group.add(buildings);

  // --- 7. Instanced Boulevard Trees (Trunks + Foliage Crowns with scale & color variation) ---
  const treeCount = 28;
  const trunkGeo = trackGeo(new THREE.CylinderGeometry(0.11, 0.16, 1.4, 10));
  trunkGeo.translate(0, 0.7, 0);
  const trunkMat = trackMat(
    new THREE.MeshStandardMaterial({ color: '#5A4A3F', roughness: 0.88, metalness: 0.02 })
  );
  const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, treeCount);
  trunks.castShadow = true;

  const crownGeo = trackGeo(new THREE.DodecahedronGeometry(0.75, 1));
  crownGeo.translate(0, 1.85, 0);
  const crownMat = trackMat(
    new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.78, metalness: 0.02 })
  );
  const crowns = new THREE.InstancedMesh(crownGeo, crownMat, treeCount);
  crowns.castShadow = true;
  crowns.receiveShadow = true;

  const foliageColors = ['#3B8E66', '#469C72', '#2E7D57', '#53A87C'];
  for (let i = 0; i < treeCount; i += 1) {
    const sideSign = i % 2 === 0 ? -1 : 1;
    const z = -26 + Math.floor(i / 2) * 4.1;
    const x = sideSign * (4.1 + (i % 3) * 0.45);
    const s = 0.85 + ((i * 17) % 10) * 0.03; // ±15% natural scale variation

    _pos.set(x, 0, z);
    _quat.setFromAxisAngle(up, (i * 1.1) % (Math.PI * 2));
    _scale.set(s, s, s);
    _mat4.compose(_pos, _quat, _scale);
    trunks.setMatrixAt(i, _mat4);
    crowns.setMatrixAt(i, _mat4);

    _color.set(foliageColors[i % foliageColors.length]);
    crowns.setColorAt(i, _color);
  }
  trunks.instanceMatrix.needsUpdate = true;
  crowns.instanceMatrix.needsUpdate = true;
  if (crowns.instanceColor) crowns.instanceColor.needsUpdate = true;
  trunks.computeBoundingSphere();
  crowns.computeBoundingSphere();
  group.add(trunks);
  group.add(crowns);

  const nightPalette = ['#1C2230', '#161B26', '#212838', '#1A1F2B'];

  return {
    group,
    routeCurve,
    contactShadow,
    pickupBeacon,
    dropBeacon,
    setDayMode: (isDay: boolean) => {
      groundMat.color.set(isDay ? '#D5DAE2' : '#11151E');
      const pal = isDay ? dayPalette : nightPalette;
      for (let i = 0; i < buildingCount; i += 1) {
        _color.set(pal[i % pal.length]);
        buildings.setColorAt(i, _color);
      }
      if (buildings.instanceColor) buildings.instanceColor.needsUpdate = true;
    },
    updateBeacons: (elapsed: number) => {
      const pPrism = pickupBeacon.children[2];
      const dPrism = dropBeacon.children[2];
      if (pPrism) {
        pPrism.rotation.y = elapsed * 1.4;
        pPrism.position.y = 1.25 + Math.sin(elapsed * 2.2) * 0.1;
      }
      if (dPrism) {
        dPrism.rotation.y = -elapsed * 1.4;
        dPrism.position.y = 1.25 + Math.cos(elapsed * 2.2) * 0.1;
      }
    },
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
  };
}
