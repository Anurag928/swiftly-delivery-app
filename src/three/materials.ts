import * as THREE from 'three';

export type ScooterFinishId = 'pearl' | 'obsidian' | 'coral' | 'emerald';

export const SCOOTER_FINISHES: Record<
  ScooterFinishId,
  { label: string; hex: string; swatch: string; metalness: number; roughness: number }
> = {
  pearl: {
    label: 'Pearl White',
    hex: '#F3F5F8',
    swatch: '#F3F5F8',
    metalness: 0.18,
    roughness: 0.24,
  },
  obsidian: {
    label: 'Obsidian Slate',
    hex: '#222630',
    swatch: '#222630',
    metalness: 0.45,
    roughness: 0.26,
  },
  coral: {
    label: 'Swiftly Coral',
    hex: '#FF6B35',
    swatch: '#FF6B35',
    metalness: 0.28,
    roughness: 0.24,
  },
  emerald: {
    label: 'Emerald EV',
    hex: '#20B879',
    swatch: '#20B879',
    metalness: 0.3,
    roughness: 0.25,
  },
};

export function createAsphaltTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#252932';
    ctx.fillRect(0, 0, 512, 512);

    // Subtle aggregate grain
    for (let i = 0; i < 6500; i += 1) {
      const x = (Math.sin(i * 12.9898) * 43758.5453) % 1;
      const y = (Math.sin(i * 78.233) * 29431.123) % 1;
      const px = Math.abs(x) * 512;
      const py = Math.abs(y) * 512;
      const shade = i % 2 === 0 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.09)';
      ctx.fillStyle = shade;
      ctx.fillRect(px, py, 2, 2);
    }

    // Crisp shoulder edge lines
    ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.fillRect(18, 0, 8, 512);
    ctx.fillRect(486, 0, 8, 512);

    // Dashed centerline
    ctx.fillStyle = '#FF6B35';
    for (let y = 24; y < 512; y += 128) {
      ctx.fillRect(251, y, 10, 68);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(1, 14);
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 16, 128, 128, 120);
    grad.addColorStop(0, 'rgba(10, 12, 18, 0.72)');
    grad.addColorStop(0.55, 'rgba(10, 12, 18, 0.34)');
    grad.addColorStop(1, 'rgba(10, 12, 18, 0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

export function createCockpitDisplayTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#0B0F17';
    ctx.fillRect(0, 0, 512, 256);

    ctx.strokeStyle = 'rgba(255,107,53,0.45)';
    ctx.lineWidth = 6;
    ctx.strokeRect(10, 10, 492, 236);

    ctx.fillStyle = '#20B879';
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText('EV READY · 88% SOC', 34, 62);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 92px sans-serif';
    ctx.fillText('42', 34, 178);

    ctx.fillStyle = '#9CA3AF';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText('km/h', 158, 176);

    ctx.fillStyle = '#FF6B35';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText('SWIFTLY NAV', 300, 176);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

export function createCargoBadgeTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#171921';
    ctx.fillRect(0, 0, 512, 256);

    // Subtle coral racing stripe
    ctx.fillStyle = '#FF6B35';
    ctx.fillRect(0, 198, 512, 24);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 72px sans-serif';
    ctx.fillText('SWIFTLY', 64, 126);

    ctx.fillStyle = '#20B879';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText('INSULATED EXPRESS POD', 66, 168);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}
