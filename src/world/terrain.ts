import type { BlockId } from '../game/types';

export const CHUNK_SIZE = 16;
export const WORLD_HEIGHT = 48;
export const WATER_LEVEL = 9;
export const WORLD_SEED = 42069;

export type BiomeId = 'plains' | 'forest' | 'beach' | 'highlands' | 'meadow';

export const BIOME_LABELS_HU: Record<BiomeId, string> = {
  plains: 'Napfényes Rét',
  forest: 'Tölgyes Erdő',
  beach: 'Kristálypart',
  highlands: 'Sziklás Hegyvidék',
  meadow: 'Virágzó Völgy',
};

export function hash2D(ix: number, iz: number, seed: number): number {
  let n = Math.imul(ix, 374761393) + Math.imul(iz, 668265263) + Math.imul(seed, 1442695041);
  n = (n ^ (n >>> 13)) * 1274126177;
  n = n ^ (n >>> 16);
  return (n >>> 0) / 4294967296;
}

function smoothstep(t: number): number {
  return t * t * (3 - 2 * t);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function valueNoise2D(x: number, z: number, seed: number): number {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = smoothstep(x - ix);
  const fz = smoothstep(z - iz);

  const v00 = hash2D(ix, iz, seed);
  const v10 = hash2D(ix + 1, iz, seed);
  const v01 = hash2D(ix, iz + 1, seed);
  const v11 = hash2D(ix + 1, iz + 1, seed);

  return lerp(lerp(v00, v10, fx), lerp(v01, v11, fx), fz);
}

export function fbm2D(x: number, z: number, seed: number, octaves = 4): number {
  let sum = 0;
  let amp = 0.5;
  let freq = 1;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    sum += valueNoise2D(x * freq, z * freq, seed + i * 101) * amp;
    norm += amp;
    amp *= 0.5;
    freq *= 2.02;
  }
  return sum / norm;
}

export function getBiomeAt(wx: number, wz: number, seed = WORLD_SEED): BiomeId {
  const distFromOrigin = Math.hypot(wx, wz);
  if (distFromOrigin < 16) return 'plains';

  const temp = fbm2D(wx * 0.012, wz * 0.012, seed + 500, 3);
  const moist = fbm2D(wx * 0.014, wz * 0.014, seed + 900, 3);
  const elev = fbm2D(wx * 0.02, wz * 0.02, seed + 1300, 3);

  if (elev < 0.34) return 'beach';
  if (elev > 0.68) return 'highlands';
  if (moist > 0.58) return 'forest';
  if (temp > 0.56) return 'meadow';
  return 'plains';
}

export function getTerrainHeight(wx: number, wz: number, seed = WORLD_SEED): number {
  const distFromOrigin = Math.hypot(wx, wz);
  const baseNoise = fbm2D(wx * 0.022, wz * 0.022, seed, 4);
  const detail = fbm2D(wx * 0.07, wz * 0.07, seed + 313, 2);

  let rawHeight = 7 + baseNoise * 14 + (detail - 0.5) * 3;
  const ridge = Math.max(0, baseNoise - 0.62) * 26;
  rawHeight += ridge;

  // Smooth flat clearing around starter plaza (radius 12)
  if (distFromOrigin < 15) {
    const blend = Math.max(0, Math.min(1, (distFromOrigin - 7) / 8));
    const smoothBlend = smoothstep(blend);
    rawHeight = lerp(12, rawHeight, smoothBlend);
  }

  return Math.max(3, Math.min(WORLD_HEIGHT - 8, Math.round(rawHeight)));
}

export function blockKey(x: number, y: number, z: number): string {
  return `${x},${y},${z}`;
}

export function isTreeRootAt(wx: number, wz: number, seed = WORLD_SEED): boolean {
  if (Math.hypot(wx, wz) < 11) return false;
  const biome = getBiomeAt(wx, wz, seed);
  const density = biome === 'forest' ? 0.028 : biome === 'meadow' ? 0.012 : biome === 'plains' ? 0.008 : 0.002;
  // Grid jitter check so trees never spawn right next to each other
  const gx = Math.floor(wx / 4);
  const gz = Math.floor(wz / 4);
  const tx = gx * 4 + Math.floor(hash2D(gx, gz, seed + 77) * 3);
  const tz = gz * 4 + Math.floor(hash2D(gx, gz, seed + 88) * 3);
  if (wx !== tx || wz !== tz) return false;
  const h = getTerrainHeight(wx, wz, seed);
  if (h <= WATER_LEVEL + 1) return false;
  return hash2D(wx, wz, seed + 99) < density * 16;
}

export function getBaseBlockAt(wx: number, wy: number, wz: number, seed = WORLD_SEED): BlockId {
  if (wy < 0 || wy >= WORLD_HEIGHT) return 0;
  if (wy === 0) return 3; // bedrock-level stone

  // Starter Healing Altar Shrine at (0, 13..14, -8) with cobblestone platform
  if (Math.abs(wx) <= 2 && Math.abs(wz + 8) <= 2) {
    if (wy === 12) return 8; // cobblestone base
    if (wx === 0 && wz === -8 && wy === 13) return 9; // Healing Altar block
    if (Math.abs(wx) === 2 && Math.abs(wz + 8) === 2 && wy === 13) return 8; // corner pillars
    if (wy > 12) return 0;
  }

  const h = getTerrainHeight(wx, wz, seed);
  const biome = getBiomeAt(wx, wz, seed);

  if (wy < h) {
    if (wy < h - 3 || biome === 'highlands') return 3; // stone
    if (h <= WATER_LEVEL + 1 || biome === 'beach') return 4; // sand
    return 2; // dirt
  }

  if (wy === h) {
    if (h < WATER_LEVEL) return 4; // underwater sand
    if (h <= WATER_LEVEL + 1 || biome === 'beach') return 4; // beach sand
    if (h >= 21) return 3; // stone peak
    return 1; // grass
  }

  if (wy <= WATER_LEVEL) {
    return 5; // water
  }

  // Trees (check neighboring columns in 2-block radius)
  for (let dx = -2; dx <= 2; dx++) {
    for (let dz = -2; dz <= 2; dz++) {
      const tx = wx + dx;
      const tz = wz + dz;
      if (isTreeRootAt(tx, tz, seed)) {
        const th = getTerrainHeight(tx, tz, seed);
        if (dx === 0 && dz === 0 && wy >= th + 1 && wy <= th + 5) {
          return 6; // oak log
        }
        const dy = wy - (th + 5);
        if (dy >= -1 && dy <= 2) {
          const rad = dy === 2 ? 1 : 2;
          if (Math.abs(dx) <= rad && Math.abs(dz) <= rad && !(Math.abs(dx) === rad && Math.abs(dz) === rad && dy >= 1)) {
            if (!(dx === 0 && dz === 0 && wy <= th + 5)) {
              return 7; // oak leaves
            }
          }
        }
      }
    }
  }

  // Tall grass and Apricorn blossoms on surface
  if (wy === h + 1 && h > WATER_LEVEL + 1 && h < 21 && Math.hypot(wx, wz) > 6) {
    const decorRoll = hash2D(wx, wz, seed + 444);
    if (biome === 'meadow' && decorRoll < 0.08) return 11;
    if ((biome === 'plains' || biome === 'forest' || biome === 'meadow') && decorRoll > 0.86) return 10;
  }

  return 0;
}

export function getBlockAt(
  wx: number,
  wy: number,
  wz: number,
  overrides: Map<string, BlockId>,
  seed = WORLD_SEED,
): BlockId {
  const key = blockKey(wx, wy, wz);
  const ov = overrides.get(key);
  if (ov !== undefined) return ov;
  return getBaseBlockAt(wx, wy, wz, seed);
}

export function isSolidBlock(id: BlockId): boolean {
  return id !== 0 && id !== 5 && id !== 10 && id !== 11;
}

export function getSpawnPoint(seed = WORLD_SEED): { x: number; y: number; z: number } {
  const x = 0;
  const z = 2;
  const h = getTerrainHeight(x, z, seed);
  return { x: x + 0.5, y: h + 1.01, z: z + 0.5 };
}

export function getWildPoolForBiome(biome: BiomeId): Array<{ slug: string; minLv: number; maxLv: number; weight: number }> {
  switch (biome) {
    case 'beach':
      return [
        { slug: 'squirtle', minLv: 4, maxLv: 8, weight: 2 },
        { slug: 'psyduck', minLv: 4, maxLv: 9, weight: 4 },
        { slug: 'magikarp', minLv: 3, maxLv: 7, weight: 5 },
      ];
    case 'highlands':
      return [
        { slug: 'charmander', minLv: 5, maxLv: 9, weight: 2 },
        { slug: 'geodude', minLv: 5, maxLv: 10, weight: 5 },
        { slug: 'growlithe', minLv: 6, maxLv: 11, weight: 3 },
        { slug: 'gastly', minLv: 6, maxLv: 10, weight: 3 },
        { slug: 'snorlax', minLv: 12, maxLv: 16, weight: 1 },
      ];
    case 'forest':
      return [
        { slug: 'bulbasaur', minLv: 4, maxLv: 8, weight: 2 },
        { slug: 'caterpie', minLv: 2, maxLv: 6, weight: 5 },
        { slug: 'oddish', minLv: 4, maxLv: 8, weight: 4 },
        { slug: 'pikachu', minLv: 5, maxLv: 9, weight: 3 },
        { slug: 'pidgey', minLv: 3, maxLv: 7, weight: 4 },
      ];
    case 'meadow':
      return [
        { slug: 'jigglypuff', minLv: 4, maxLv: 8, weight: 4 },
        { slug: 'eevee', minLv: 5, maxLv: 9, weight: 3 },
        { slug: 'pikachu', minLv: 5, maxLv: 9, weight: 4 },
        { slug: 'oddish', minLv: 3, maxLv: 7, weight: 3 },
      ];
    case 'plains':
    default:
      return [
        { slug: 'pidgey', minLv: 2, maxLv: 6, weight: 5 },
        { slug: 'rattata', minLv: 2, maxLv: 6, weight: 5 },
        { slug: 'eevee', minLv: 4, maxLv: 8, weight: 2 },
        { slug: 'pikachu', minLv: 4, maxLv: 7, weight: 2 },
        { slug: 'bulbasaur', minLv: 4, maxLv: 7, weight: 1 },
      ];
  }
}
