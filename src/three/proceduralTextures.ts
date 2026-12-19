import * as THREE from 'three';

export const ATLAS_COLS = 4;
export const ATLAS_ROWS = 4;
const TILE_RES = 32;
const ATLAS_SIZE = ATLAS_COLS * TILE_RES; // 128x128

// Tile indices inside the 4x4 procedural 128x128 pixel-art atlas (32x32 per tile)
export const TILE = {
  GRASS_TOP: 0,
  GRASS_SIDE: 1,
  DIRT: 2,
  STONE: 3,
  SAND: 4,
  WATER: 5,
  LOG_SIDE: 6,
  LOG_TOP: 7,
  LEAVES: 8,
  COBBLE: 9,
  ALTAR_SIDE: 10,
  ALTAR_TOP: 11,
  TALL_GRASS: 12,
  APRICORN_BLOSSOM: 13,
} as const;

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function drawTilePixels(
  ctx: CanvasRenderingContext2D,
  rctx: CanvasRenderingContext2D,
  tileIndex: number,
  drawPixel: (x: number, y: number, rng: () => number) => string | null,
  roughnessVal: number | ((x: number, y: number) => number),
) {
  const tx = (tileIndex % ATLAS_COLS) * TILE_RES;
  const ty = Math.floor(tileIndex / ATLAS_COLS) * TILE_RES;
  const rng = mulberry32(tileIndex * 1307 + 29);
  for (let y = 0; y < TILE_RES; y++) {
    for (let x = 0; x < TILE_RES; x++) {
      const color = drawPixel(x, y, rng);
      if (color) {
        ctx.fillStyle = color;
        ctx.fillRect(tx + x, ty + y, 1, 1);
      }
      const r = Math.max(10, Math.min(250, Math.round((typeof roughnessVal === 'function' ? roughnessVal(x, y) : roughnessVal) * 255)));
      rctx.fillStyle = `rgb(${r},${r},${r})`;
      rctx.fillRect(tx + x, ty + y, 1, 1);
    }
  }
}

export function createVoxelAtlasTexture(maxAnisotropy = 4): {
  colorTexture: THREE.CanvasTexture;
  bumpTexture: THREE.CanvasTexture;
  roughnessTexture: THREE.CanvasTexture;
} {
  const canvas = document.createElement('canvas');
  canvas.width = ATLAS_SIZE;
  canvas.height = ATLAS_SIZE;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, ATLAS_SIZE, ATLAS_SIZE);

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = ATLAS_SIZE;
  roughCanvas.height = ATLAS_SIZE;
  const rctx = roughCanvas.getContext('2d')!;
  rctx.fillStyle = 'rgb(220,220,220)';
  rctx.fillRect(0, 0, ATLAS_SIZE, ATLAS_SIZE);

  // 0: Grass Top (crisp botanical detail for rich biome tinting without pale wash-out)
  drawTilePixels(
    ctx,
    rctx,
    TILE.GRASS_TOP,
    (x, y, rng) => {
      const blade = ((x * 3 + y * 5) % 13 === 0) || ((x * 7 - y * 2) % 17 === 0);
      const r = rng();
      if (blade && r < 0.7) return '#e4f0d8';
      if (r < 0.22) return '#acc99b';
      if (r < 0.58) return '#c2dbb2';
      if (r < 0.86) return '#cfe4c1';
      return '#9ebe8b';
    },
    0.88,
  );

  // 1: Grass Side (crisp grass overhang + 2px drop shadow + rich layered soil)
  drawTilePixels(
    ctx,
    rctx,
    TILE.GRASS_SIDE,
    (x, y, rng) => {
      const overhang = 5 + Math.round(Math.sin(x * 0.55) * 1.8 + ((x * 5 + 3) % 3));
      if (y < overhang) {
        if (y === 0) return '#67ad47';
        return rng() < 0.45 ? '#509435' : '#407c2a';
      }
      if (y === overhang) return '#3d2818'; // ambient shadow under turf lip
      const r = rng();
      if ((x * 11 + y * 7) % 29 === 0) return '#8d6949'; // tiny stone fleck
      if (r < 0.28) return '#5f3f26';
      if (r < 0.68) return '#704b2f';
      return '#52341f';
    },
    (x, y) => (y < 6 + ((x * 5) % 3) ? 0.86 : 0.94),
  );

  // 2: Dirt (rich layered soil with mineral pebbles)
  drawTilePixels(
    ctx,
    rctx,
    TILE.DIRT,
    (x, y, rng) => {
      if ((x * 13 + y * 19) % 37 === 0) return '#8d6949';
      if ((x * 7 + y * 11) % 31 === 0) return '#482d1a';
      const r = rng();
      if (r < 0.25) return '#5d3e26';
      if (r < 0.65) return '#6e4a2f';
      if (r < 0.9) return '#644229';
      return '#7d5638';
    },
    0.94,
  );

  // 3: Stone (natural chiseled slate strata with subtle fissures)
  drawTilePixels(
    ctx,
    rctx,
    TILE.STONE,
    (x, y, rng) => {
      const strata = Math.sin(y * 0.42 + Math.sin(x * 0.25) * 1.4);
      const borderShade = x === 0 || y === 0 ? -1 : 0;
      const r = rng();
      if (borderShade < 0 && r < 0.35) return '#565e68';
      if (strata > 0.55 && r < 0.5) return '#8e97a3';
      if (strata < -0.55 && r < 0.5) return '#5f6773';
      if (r < 0.25) return '#676f7b';
      if (r < 0.7) return '#777f8b';
      return '#838b97';
    },
    0.76,
  );

  // 4: Sand (wind-rippled warm golden beach sand)
  drawTilePixels(
    ctx,
    rctx,
    TILE.SAND,
    (x, y, rng) => {
      const ripple = Math.sin(y * 0.45 + x * 0.18);
      const r = rng();
      if (ripple > 0.45) return r < 0.5 ? '#eedba8' : '#e6ce92';
      if (ripple < -0.45) return r < 0.5 ? '#ccb271' : '#d5bc7e';
      return r < 0.5 ? '#e1ca8f' : '#dac183';
    },
    0.84,
  );

  // 5: Water (subtle translucent turquoise caustic lattice; shader adds Fresnel + waves)
  drawTilePixels(
    ctx,
    rctx,
    TILE.WATER,
    (x, y, rng) => {
      const caustic = Math.sin(x * 0.42 + y * 0.35) * Math.cos(x * 0.28 - y * 0.45);
      if (caustic > 0.62) return 'rgba(186, 236, 255, 0.88)';
      if (caustic > 0.3) return 'rgba(98, 194, 246, 0.84)';
      return rng() < 0.5 ? 'rgba(42, 145, 224, 0.80)' : 'rgba(54, 158, 236, 0.80)';
    },
    0.12,
  );

  // 6: Oak Log Side (sculpted bark grooves)
  drawTilePixels(
    ctx,
    rctx,
    TILE.LOG_SIDE,
    (x, y, rng) => {
      const groove = (x % 6 === 0) || ((x + (y >> 3)) % 8 === 0);
      if (groove) return '#422c1b';
      if (x % 6 === 1) return '#7c5838';
      return rng() < 0.5 ? '#66462b' : '#583b24';
    },
    0.9,
  );

  // 7: Oak Log Top (organic growth rings + crisp bark rim)
  drawTilePixels(
    ctx,
    rctx,
    TILE.LOG_TOP,
    (x, y, rng) => {
      const dist = Math.max(Math.abs(x - 15.5), Math.abs(y - 15.5));
      if (dist > 13.5) return '#4b331e';
      if (dist > 12) return '#66462b';
      const ring = Math.hypot((x - 15.5) * 0.96, (y - 15.5) * 1.04);
      if (Math.floor(ring) % 3 === 0) return '#9c7344';
      return rng() < 0.45 ? '#c69e6a' : '#b78d59';
    },
    0.85,
  );

  // 8: Oak Leaves (lush botanical clusters with subtle airy gaps)
  drawTilePixels(
    ctx,
    rctx,
    TILE.LEAVES,
    (x, y, rng) => {
      const cluster = ((x >> 1) * 7 + (y >> 1) * 11) % 19;
      if (cluster === 0 || (cluster === 9 && rng() < 0.45)) return null;
      const r = rng();
      if (cluster < 6) return r < 0.5 ? '#b3d6a3' : '#9fc98e';
      if (cluster > 13) return r < 0.5 ? '#e4f3da' : '#d2e9c4';
      return r < 0.5 ? '#c7e3b7' : '#b9dba7';
    },
    0.8,
  );

  // 9: Cobblestone (rounded beveled stone blocks with dark mortar seams)
  drawTilePixels(
    ctx,
    rctx,
    TILE.COBBLE,
    (x, y, rng) => {
      const row = Math.floor(y / 8);
      const offsetX = (x + (row % 2) * 8) % 16;
      const offsetY = y % 8;
      if (offsetX === 0 || offsetY === 0) return '#4b525c';
      if (offsetX === 1 || offsetY === 1) return '#a4acb8'; // top/left bevel highlight
      if (offsetX === 15 || offsetY === 7) return '#666d78'; // bottom/right bevel shadow
      const stoneSeed = ((x + (row % 2) * 8) >> 4) + row * 7;
      if (stoneSeed % 3 === 0) return rng() < 0.5 ? '#8f97a3' : '#858d99';
      return rng() < 0.5 ? '#7c8490' : '#97a0ac';
    },
    0.72,
  );

  // 10: Healing Altar Side (polished quartz monolith with glowing cyan trim & Poké-emblem)
  drawTilePixels(
    ctx,
    rctx,
    TILE.ALTAR_SIDE,
    (x, y) => {
      if (x === 0 || x === 31 || y === 0 || y === 31) return '#334155';
      if (x === 1 || x === 30 || y === 1 || y === 30) return '#94a3b8';
      // Glowing cyan rune corners
      if ((y === 5 || y === 6) && (x === 5 || x === 6 || x === 25 || x === 26)) return '#38bdf8';
      // Central modern emblem
      if (y >= 12 && y <= 19 && x >= 9 && x <= 22) {
        if (y === 15 || y === 16) return '#0f172a';
        return y < 15 ? '#f43f5e' : '#f8fafc';
      }
      return (x + y) % 8 === 0 ? '#e2e8f0' : '#f1f5f9';
    },
    (x, y) => ((y === 5 || y === 6) && (x <= 6 || x >= 25) ? 0.15 : 0.28),
  );

  // 11: Healing Altar Top (6 illuminated healing pods on brushed silver plate)
  drawTilePixels(
    ctx,
    rctx,
    TILE.ALTAR_TOP,
    (x, y) => {
      if (x === 0 || x === 31 || y === 0 || y === 31) return '#1e293b';
      if (x === 2 || x === 29 || y === 2 || y === 29) return '#38bdf8';
      const slots = [
        [9, 8], [22, 8],
        [9, 16], [22, 16],
        [9, 24], [22, 24],
      ];
      for (const [sx, sy] of slots) {
        const d = Math.hypot(x - sx, y - sy);
        if (d <= 2.6) {
          if (Math.abs(y - sy) < 0.6) return '#0f172a';
          return y < sy ? '#ef4444' : '#f8fafc';
        }
        if (d <= 3.4) return '#38bdf8';
      }
      return '#cbd5e1';
    },
    0.25,
  );

  // 12: Tall Grass (lush tapered blades with sunlit tips)
  drawTilePixels(
    ctx,
    rctx,
    TILE.TALL_GRASS,
    (x, y, rng) => {
      const blades = [
        { cx: 5, h: 12, lean: -1 },
        { cx: 10, h: 7, lean: 0 },
        { cx: 15, h: 10, lean: 1 },
        { cx: 21, h: 6, lean: -1 },
        { cx: 26, h: 13, lean: 1 },
      ];
      for (const b of blades) {
        if (y < b.h) continue;
        const progress = (31 - y) / (31 - b.h);
        const bx = b.cx + Math.round(b.lean * progress * 2);
        const halfW = progress > 0.72 ? 0 : 1;
        if (Math.abs(x - bx) <= halfW) {
          if (progress > 0.75) return '#eef7e1';
          if (progress > 0.4) return rng() < 0.5 ? '#d4e8c4' : '#c4deb1';
          return '#95b982';
        }
      }
      return null;
    },
    0.85,
  );

  // 13: Apricorn Blossom (botanical stem + glowing coral/amber berries)
  drawTilePixels(
    ctx,
    rctx,
    TILE.APRICORN_BLOSSOM,
    (x, y) => {
      if ((x === 15 || x === 16) && y >= 13) return '#4d8c32';
      if ((x === 9 || x === 22) && y >= 19) return '#5da63f';
      if (Math.hypot(x - 15.5, y - 9.5) <= 4.6) {
        if (y < 8) return '#fb7185';
        return Math.hypot(x - 14.5, y - 8.5) < 2 ? '#fef08a' : '#f43f5e';
      }
      if (Math.hypot(x - 8.5, y - 16) <= 3.1) return y < 15.5 ? '#fde047' : '#f59e0b';
      if (Math.hypot(x - 22.5, y - 15.5) <= 3.1) return y < 15 ? '#fda4af' : '#e11d48';
      return null;
    },
    0.65,
  );

  const colorTexture = new THREE.CanvasTexture(canvas);
  colorTexture.colorSpace = THREE.SRGBColorSpace;
  colorTexture.magFilter = THREE.NearestFilter;
  colorTexture.minFilter = THREE.NearestFilter;
  colorTexture.generateMipmaps = false;
  colorTexture.anisotropy = maxAnisotropy;
  colorTexture.needsUpdate = true;

  // Grayscale micro-relief bump texture
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = ATLAS_SIZE;
  bumpCanvas.height = ATLAS_SIZE;
  const bctx = bumpCanvas.getContext('2d')!;
  bctx.drawImage(canvas, 0, 0);
  const imgData = bctx.getImageData(0, 0, ATLAS_SIZE, ATLAS_SIZE);
  for (let i = 0; i < imgData.data.length; i += 4) {
    const lum = Math.round(
      imgData.data[i] * 0.299 + imgData.data[i + 1] * 0.587 + imgData.data[i + 2] * 0.114,
    );
    imgData.data[i] = lum;
    imgData.data[i + 1] = lum;
    imgData.data[i + 2] = lum;
  }
  bctx.putImageData(imgData, 0, 0);
  const bumpTexture = new THREE.CanvasTexture(bumpCanvas);
  bumpTexture.magFilter = THREE.NearestFilter;
  bumpTexture.minFilter = THREE.NearestFilter;
  bumpTexture.generateMipmaps = false;
  bumpTexture.anisotropy = maxAnisotropy;
  bumpTexture.needsUpdate = true;

  const roughnessTexture = new THREE.CanvasTexture(roughCanvas);
  roughnessTexture.magFilter = THREE.NearestFilter;
  roughnessTexture.minFilter = THREE.NearestFilter;
  roughnessTexture.generateMipmaps = false;
  roughnessTexture.anisotropy = maxAnisotropy;
  roughnessTexture.needsUpdate = true;

  return { colorTexture, bumpTexture, roughnessTexture };
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(32, 32, 4, 32, 32, 30);
  grad.addColorStop(0, 'rgba(15, 23, 42, 0.58)');
  grad.addColorStop(0.58, 'rgba(15, 23, 42, 0.24)');
  grad.addColorStop(1, 'rgba(15, 23, 42, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

const pokeballSphereCache = new Map<string, THREE.CanvasTexture>();

export function getPokeballSphereTexture(
  ballType: 'poke_ball' | 'great_ball' | 'ultra_ball' | 'master_ball' | 'heal_ball',
): THREE.CanvasTexture {
  const cached = pokeballSphereCache.get(ballType);
  if (cached) return cached;

  const w = 64;
  const h = 32;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const palette: Record<typeof ballType, { top: string; topShade: string; accent: string }> = {
    poke_ball: { top: '#ef4444', topShade: '#dc2626', accent: '#ffffff' },
    great_ball: { top: '#2563eb', topShade: '#1d4ed8', accent: '#ef4444' },
    ultra_ball: { top: '#1e293b', topShade: '#0f172a', accent: '#facc15' },
    master_ball: { top: '#7e22ce', topShade: '#6b21a8', accent: '#f472b6' },
    heal_ball: { top: '#f472b6', topShade: '#ec4899', accent: '#fef08a' },
  };
  const pal = palette[ballType];

  ctx.fillStyle = pal.top;
  ctx.fillRect(0, 0, w, 14);
  ctx.fillStyle = pal.topShade;
  ctx.fillRect(0, 11, w, 3);

  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.fillRect(8, 3, 18, 4);

  if (ballType === 'great_ball') {
    ctx.fillStyle = pal.accent;
    ctx.fillRect(6, 5, 6, 6);
    ctx.fillRect(22, 5, 6, 6);
  } else if (ballType === 'ultra_ball') {
    ctx.fillStyle = pal.accent;
    ctx.fillRect(0, 5, w, 3);
    ctx.fillRect(10, 5, 4, 8);
    ctx.fillRect(20, 5, 4, 8);
  } else if (ballType === 'master_ball') {
    ctx.fillStyle = pal.accent;
    ctx.fillRect(5, 5, 5, 5);
    ctx.fillRect(24, 5, 5, 5);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(13, 6, 1, 5);
    ctx.fillRect(14, 7, 1, 2);
    ctx.fillRect(15, 8, 2, 2);
    ctx.fillRect(17, 7, 1, 2);
    ctx.fillRect(18, 6, 1, 5);
  } else if (ballType === 'heal_ball') {
    ctx.fillStyle = pal.accent;
    ctx.fillRect(6, 6, 5, 4);
    ctx.fillRect(23, 6, 5, 4);
    ctx.fillStyle = '#bae6fd';
    ctx.fillRect(0, 18, w, 3);
  }

  ctx.fillStyle = '#111827';
  ctx.fillRect(0, 14, w, 4);

  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 18, w, 10);
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(0, 28, w, 4);

  ctx.fillStyle = '#111827';
  ctx.beginPath();
  ctx.arc(16, 16, 5.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.arc(16, 16, 3.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = ballType === 'master_ball' ? '#f472b6' : '#e2e8f0';
  ctx.beginPath();
  ctx.arc(16, 16, 1.5, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  pokeballSphereCache.set(ballType, tex);
  return tex;
}
