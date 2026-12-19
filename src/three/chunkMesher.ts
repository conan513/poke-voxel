import * as THREE from 'three';
import type { BlockId } from '../game/types';
import { ATLAS_COLS, ATLAS_ROWS, TILE } from './proceduralTextures';
import {
  type BiomeId,
  CHUNK_SIZE,
  WATER_LEVEL,
  WORLD_HEIGHT,
  getBiomeAt,
  getTerrainHeight,
  hash2D,
  isTreeRootAt,
} from '../world/terrain';

function tileUv(tileIndex: number): [number, number, number, number] {
  const col = tileIndex % ATLAS_COLS;
  const row = Math.floor(tileIndex / ATLAS_COLS);
  const pad = 0.002;
  const u0 = col / ATLAS_COLS + pad;
  const u1 = (col + 1) / ATLAS_COLS - pad;
  const v1 = 1 - row / ATLAS_ROWS - pad;
  const v0 = 1 - (row + 1) / ATLAS_ROWS + pad;
  return [u0, v0, u1, v1];
}

function getBlockFaceTile(id: BlockId, face: 'top' | 'bottom' | 'side'): number {
  switch (id) {
    case 1:
      return face === 'top' ? TILE.GRASS_TOP : face === 'bottom' ? TILE.DIRT : TILE.GRASS_SIDE;
    case 2:
      return TILE.DIRT;
    case 3:
      return TILE.STONE;
    case 4:
      return TILE.SAND;
    case 5:
      return TILE.WATER;
    case 6:
      return face === 'top' || face === 'bottom' ? TILE.LOG_TOP : TILE.LOG_SIDE;
    case 7:
      return TILE.LEAVES;
    case 8:
      return TILE.COBBLE;
    case 9:
      return face === 'top' ? TILE.ALTAR_TOP : TILE.ALTAR_SIDE;
    case 10:
      return TILE.TALL_GRASS;
    case 11:
      return TILE.APRICORN_BLOSSOM;
    default:
      return TILE.STONE;
  }
}

export function isOpaqueForCulling(id: BlockId): boolean {
  return id !== 0 && id !== 5 && id !== 7 && id !== 10 && id !== 11;
}

const AO_CURVE = [0.5, 0.67, 0.84, 1.0] as const;

/**
 * Computes classic voxel per-vertex ambient occlusion level (0..3 -> 0.5..1.0)
 */
export function computeVertexAo(side1: boolean, side2: boolean, corner: boolean): number {
  const occ = side1 && side2 ? 3 : (side1 ? 1 : 0) + (side2 ? 1 : 0) + (corner ? 1 : 0);
  return AO_CURVE[3 - occ];
}

const BIOME_FOLIAGE_TINT: Record<BiomeId, [number, number, number]> = {
  plains: [0.13, 0.4, 0.06],
  meadow: [0.11, 0.43, 0.08],
  forest: [0.07, 0.28, 0.05],
  beach: [0.18, 0.44, 0.08],
  highlands: [0.13, 0.31, 0.07],
};

function blockMicroJitter(wx: number, wy: number, wz: number): number {
  const h = Math.sin(wx * 12.9898 + wy * 78.233 + wz * 37.719) * 43758.5453;
  const f = h - Math.floor(h);
  return 0.95 + f * 0.09; // 0.95..1.04 subtle organic block variation
}

const PAD = 1;
const GRID_DIM = CHUNK_SIZE + PAD * 2; // 18
const GRID_STRIDE_Z = WORLD_HEIGHT; // 48
const GRID_STRIDE_X = GRID_DIM * WORLD_HEIGHT; // 18 * 48
const COL_PAD = PAD + 2; // 1-block mesh pad + 2-block tree canopy overhang margin
const COL_DIM = CHUNK_SIZE + COL_PAD * 2; // 22

const BASE_VOXEL_CACHE_LIMIT = 256;
const baseVoxelCache = new Map<string, Uint8Array>();

export function clearBaseVoxelCache() {
  baseVoxelCache.clear();
}

function voxelIndex(px: number, wy: number, pz: number): number {
  return px * GRID_STRIDE_X + pz * GRID_STRIDE_Z + wy;
}

/**
 * O(1) cached voxel lookup using the 256-chunk LRU base voxel cache (avoids per-frame fbm noise recomputation).
 */
export function getFastBaseBlockAt(wx: number, wy: number, wz: number, seed: number): BlockId {
  if (wy < 0 || wy >= WORLD_HEIGHT) return 0;
  const cx = Math.floor(wx / CHUNK_SIZE);
  const cz = Math.floor(wz / CHUNK_SIZE);
  const vox = getCachedBaseVoxels(cx, cz, seed);
  const px = wx - cx * CHUNK_SIZE + PAD;
  const pz = wz - cz * CHUNK_SIZE + PAD;
  return vox[px * GRID_STRIDE_X + pz * GRID_STRIDE_Z + wy] as BlockId;
}

/**
 * Generates and caches a padded 18x48x18 chunk base voxel grid (100x faster than per-voxel noise lookups).
 */
export function getCachedBaseVoxels(cx: number, cz: number, seed: number): Uint8Array {
  const cacheKey = `${seed}:${cx},${cz}`;
  const cached = baseVoxelCache.get(cacheKey);
  if (cached) {
    // Refresh LRU order
    baseVoxelCache.delete(cacheKey);
    baseVoxelCache.set(cacheKey, cached);
    return cached;
  }

  const vox = new Uint8Array(GRID_DIM * GRID_DIM * WORLD_HEIGHT);
  const x0 = cx * CHUNK_SIZE;
  const z0 = cz * CHUNK_SIZE;

  const colHeights = new Int16Array(COL_DIM * COL_DIM);
  const colBiomes: BiomeId[] = new Array(COL_DIM * COL_DIM);
  const treeRoots: Array<{ wx: number; wz: number; th: number }> = [];

  for (let gx = 0; gx < COL_DIM; gx++) {
    const wx = x0 - COL_PAD + gx;
    for (let gz = 0; gz < COL_DIM; gz++) {
      const wz = z0 - COL_PAD + gz;
      const idx = gx * COL_DIM + gz;
      const h = getTerrainHeight(wx, wz, seed);
      const biome = getBiomeAt(wx, wz, seed);
      colHeights[idx] = h;
      colBiomes[idx] = biome;
      if (isTreeRootAt(wx, wz, seed)) {
        treeRoots.push({ wx, wz, th: h });
      }
    }
  }

  // 1. Fill terrain columns inside padded 18x18 region
  for (let px = 0; px < GRID_DIM; px++) {
    const wx = x0 - PAD + px;
    const gx = px + (COL_PAD - PAD);
    for (let pz = 0; pz < GRID_DIM; pz++) {
      const wz = z0 - PAD + pz;
      const gz = pz + (COL_PAD - PAD);
      const cIdx = gx * COL_DIM + gz;
      const h = colHeights[cIdx];
      const biome = colBiomes[cIdx];
      const baseOffset = px * GRID_STRIDE_X + pz * GRID_STRIDE_Z;

      vox[baseOffset] = 3; // y=0 bedrock
      const stoneTop = biome === 'highlands' ? h : Math.max(1, h - 3);
      for (let wy = 1; wy < stoneTop; wy++) {
        vox[baseOffset + wy] = 3;
      }
      const subBlock: BlockId = h <= WATER_LEVEL + 1 || biome === 'beach' ? 4 : 2;
      for (let wy = Math.max(1, stoneTop); wy < h; wy++) {
        vox[baseOffset + wy] = subBlock;
      }

      if (h < WATER_LEVEL || h <= WATER_LEVEL + 1 || biome === 'beach') {
        vox[baseOffset + h] = 4;
      } else if (h >= 21) {
        vox[baseOffset + h] = 3;
      } else {
        vox[baseOffset + h] = 1;
      }

      for (let wy = h + 1; wy <= WATER_LEVEL; wy++) {
        vox[baseOffset + wy] = 5;
      }

      // Decor at h + 1
      if (h > WATER_LEVEL + 1 && h < 21 && h + 1 < WORLD_HEIGHT && Math.hypot(wx, wz) > 6) {
        const decorRoll = hash2D(wx, wz, seed + 444);
        if (biome === 'meadow' && decorRoll < 0.08) vox[baseOffset + h + 1] = 11;
        else if ((biome === 'plains' || biome === 'forest' || biome === 'meadow') && decorRoll > 0.86) {
          vox[baseOffset + h + 1] = 10;
        }
      }
    }
  }

  // 2. Stamp only the actual trees affecting this padded region (1-4 trees instead of 224k checks)
  for (const t of treeRoots) {
    for (let dx = -2; dx <= 2; dx++) {
      const wx = t.wx - dx;
      const px = wx - (x0 - PAD);
      if (px < 0 || px >= GRID_DIM) continue;
      for (let dz = -2; dz <= 2; dz++) {
        const wz = t.wz - dz;
        const pz = wz - (z0 - PAD);
        if (pz < 0 || pz >= GRID_DIM) continue;

        const baseOffset = px * GRID_STRIDE_X + pz * GRID_STRIDE_Z;
        const h = colHeights[(px + (COL_PAD - PAD)) * COL_DIM + (pz + (COL_PAD - PAD))];

        if (dx === 0 && dz === 0) {
          const yStart = Math.max(h + 1, WATER_LEVEL + 1);
          const yEnd = Math.min(WORLD_HEIGHT - 1, t.th + 5);
          for (let wy = yStart; wy <= yEnd; wy++) {
            const cur = vox[baseOffset + wy];
            if (cur === 0 || cur >= 10) vox[baseOffset + wy] = 6;
          }
        }

        for (let dy = -1; dy <= 2; dy++) {
          const wy = t.th + 5 + dy;
          if (wy <= h || wy <= WATER_LEVEL || wy >= WORLD_HEIGHT) continue;
          const rad = dy === 2 ? 1 : 2;
          if (
            Math.abs(dx) <= rad &&
            Math.abs(dz) <= rad &&
            !(Math.abs(dx) === rad && Math.abs(dz) === rad && dy >= 1) &&
            !(dx === 0 && dz === 0 && wy <= t.th + 5)
          ) {
            const cur = vox[baseOffset + wy];
            if (cur === 0 || cur >= 10) vox[baseOffset + wy] = 7;
          }
        }
      }
    }
  }

  // 3. Apply Starter Healing Altar Shrine if chunk overlaps (-2..2, -10..-6)
  if (x0 + GRID_DIM - 1 >= -2 && x0 - PAD <= 2 && z0 + GRID_DIM - 1 >= -10 && z0 - PAD <= -6) {
    for (let px = 0; px < GRID_DIM; px++) {
      const wx = x0 - PAD + px;
      if (Math.abs(wx) > 2) continue;
      for (let pz = 0; pz < GRID_DIM; pz++) {
        const wz = z0 - PAD + pz;
        if (Math.abs(wz + 8) > 2) continue;
        const baseOffset = px * GRID_STRIDE_X + pz * GRID_STRIDE_Z;
        vox[baseOffset + 12] = 8;
        for (let wy = 13; wy < WORLD_HEIGHT; wy++) {
          vox[baseOffset + wy] = 0;
        }
        if (wx === 0 && wz === -8) vox[baseOffset + 13] = 9;
        else if (Math.abs(wx) === 2 && Math.abs(wz + 8) === 2) vox[baseOffset + 13] = 8;
      }
    }
  }

  if (baseVoxelCache.size >= BASE_VOXEL_CACHE_LIMIT) {
    const oldestKey = baseVoxelCache.keys().next().value;
    if (oldestKey !== undefined) baseVoxelCache.delete(oldestKey);
  }
  baseVoxelCache.set(cacheKey, vox);
  return vox;
}

interface MeshBuffers {
  pos: number[];
  norm: number[];
  uv: number[];
  col: number[];
  idx: number[];
}

function createBuffers(): MeshBuffers {
  return { pos: [], norm: [], uv: [], col: [], idx: [] };
}

function pushQuadTinted(
  buf: MeshBuffers,
  verts: [number, number, number][],
  normal: [number, number, number],
  tileIndex: number,
  shades: [number, number, number, number],
  tint: [number, number, number] = [1, 1, 1],
  aoLevels?: [number, number, number, number],
) {
  const base = buf.pos.length / 3;
  for (let i = 0; i < 4; i++) {
    const [x, y, z] = verts[i];
    const s = shades[i];
    buf.pos.push(x, y, z);
    buf.norm.push(normal[0], normal[1], normal[2]);
    buf.col.push(s * tint[0], s * tint[1], s * tint[2]);
  }
  const [u0, v0, u1, v1] = tileUv(tileIndex);
  buf.uv.push(u0, v0, u1, v0, u1, v1, u0, v1);

  // Flip quad diagonal to fix voxel AO interpolation anisotropy
  if (aoLevels && aoLevels[0] + aoLevels[2] < aoLevels[1] + aoLevels[3]) {
    buf.idx.push(base + 1, base + 2, base + 3, base + 1, base + 3, base);
  } else {
    buf.idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
  }
}

function toGeometry(buf: MeshBuffers): THREE.BufferGeometry | null {
  if (buf.pos.length === 0) return null;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(buf.pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(buf.norm, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(buf.uv, 2));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(buf.col, 3));
  geo.setIndex(buf.idx);
  geo.computeBoundingSphere();
  return geo;
}

export interface ChunkMeshResult {
  opaqueGeo: THREE.BufferGeometry | null;
  cutoutGeo: THREE.BufferGeometry | null;
  waterGeo: THREE.BufferGeometry | null;
}

export function buildChunkGeometry(
  cx: number,
  cz: number,
  overrides: Map<string, BlockId>,
  seed: number,
): ChunkMeshResult {
  const opaque = createBuffers();
  const cutout = createBuffers();
  const water = createBuffers();

  const x0 = cx * CHUNK_SIZE;
  const z0 = cz * CHUNK_SIZE;

  const baseVoxels = getCachedBaseVoxels(cx, cz, seed);
  let vox = baseVoxels;

  // Apply only overrides that fall inside this padded 18x48x18 chunk region
  if (overrides.size > 0) {
    let copied = false;
    const minX = x0 - PAD;
    const maxX = x0 + CHUNK_SIZE;
    const minZ = z0 - PAD;
    const maxZ = z0 + CHUNK_SIZE;
    for (const [key, block] of overrides.entries()) {
      const c1 = key.indexOf(',');
      const c2 = key.indexOf(',', c1 + 1);
      const ox = Number(key.slice(0, c1));
      if (ox < minX || ox > maxX) continue;
      const oz = Number(key.slice(c2 + 1));
      if (oz < minZ || oz > maxZ) continue;
      const oy = Number(key.slice(c1 + 1, c2));
      if (oy < 0 || oy >= WORLD_HEIGHT) continue;
      if (!copied) {
        vox = new Uint8Array(baseVoxels);
        copied = true;
      }
      vox[voxelIndex(ox - minX, oy, oz - minZ)] = block;
    }
  }

  const getLocal = (px: number, wy: number, pz: number): BlockId => {
    if (wy < 0 || wy >= WORLD_HEIGHT) return 0;
    return vox[voxelIndex(px, wy, pz)] as BlockId;
  };

  const isOcc = (px: number, wy: number, pz: number): boolean => isOpaqueForCulling(getLocal(px, wy, pz));

  for (let lx = 0; lx < CHUNK_SIZE; lx++) {
    const px = lx + PAD;
    const wx = x0 + lx;
    for (let lz = 0; lz < CHUNK_SIZE; lz++) {
      const pz = lz + PAD;
      const wz = z0 + lz;
      const biome = getBiomeAt(wx, wz, seed);
      const foliageTint = BIOME_FOLIAGE_TINT[biome];
      const colBase = px * GRID_STRIDE_X + pz * GRID_STRIDE_Z;

      for (let wy = 1; wy < WORLD_HEIGHT; wy++) {
        const id = vox[colBase + wy] as BlockId;
        if (id === 0) continue;

        const jitter = blockMicroJitter(wx, wy, wz);

        // Crossed plant quads for tall grass & Apricorn blossoms (with vertical self-shadowing)
        if (id === 10 || id === 11) {
          const tile = getBlockFaceTile(id, 'side');
          const tint: [number, number, number] =
            id === 10
              ? [foliageTint[0] * jitter, foliageTint[1] * jitter, foliageTint[2] * jitter]
              : [jitter, jitter, jitter];
          pushQuadTinted(
            cutout,
            [
              [wx + 0.14, wy, wz + 0.14],
              [wx + 0.86, wy, wz + 0.86],
              [wx + 0.86, wy + 0.92, wz + 0.86],
              [wx + 0.14, wy + 0.92, wz + 0.14],
            ],
            [0.7, 0.25, -0.7],
            tile,
            [0.74, 0.74, 1.05, 1.05],
            tint,
          );
          pushQuadTinted(
            cutout,
            [
              [wx + 0.86, wy, wz + 0.14],
              [wx + 0.14, wy, wz + 0.86],
              [wx + 0.14, wy + 0.92, wz + 0.86],
              [wx + 0.86, wy + 0.92, wz + 0.14],
            ],
            [-0.7, 0.25, -0.7],
            tile,
            [0.72, 0.72, 1.02, 1.02],
            tint,
          );
          continue;
        }

        const targetBuf = id === 5 ? water : id === 7 ? cutout : opaque;
        const topY = id === 5 ? wy + 0.88 : wy + 1;
        const neutralTint: [number, number, number] = [jitter, jitter, jitter];
        const grassTopTint: [number, number, number] =
          id === 1 || id === 7
            ? [foliageTint[0] * jitter, foliageTint[1] * jitter, foliageTint[2] * jitter]
            : neutralTint;
        const leafSideTint: [number, number, number] = id === 7 ? grassTopTint : neutralTint;

        const shouldDrawFace = (npx: number, ny: number, npz: number): boolean => {
          const nb = getLocal(npx, ny, npz);
          if (id === 5) return nb === 0;
          if (id === 7) return nb !== 7 && !isOpaqueForCulling(nb);
          return !isOpaqueForCulling(nb);
        };

        // +Y Top
        if (shouldDrawFace(px, wy + 1, pz)) {
          const ao: [number, number, number, number] =
            id === 5
              ? [1, 1, 1, 1]
              : [
                  computeVertexAo(isOcc(px - 1, wy + 1, pz), isOcc(px, wy + 1, pz + 1), isOcc(px - 1, wy + 1, pz + 1)),
                  computeVertexAo(isOcc(px + 1, wy + 1, pz), isOcc(px, wy + 1, pz + 1), isOcc(px + 1, wy + 1, pz + 1)),
                  computeVertexAo(isOcc(px + 1, wy + 1, pz), isOcc(px, wy + 1, pz - 1), isOcc(px + 1, wy + 1, pz - 1)),
                  computeVertexAo(isOcc(px - 1, wy + 1, pz), isOcc(px, wy + 1, pz - 1), isOcc(px - 1, wy + 1, pz - 1)),
                ];
          pushQuadTinted(
            targetBuf,
            [
              [wx, topY, wz + 1],
              [wx + 1, topY, wz + 1],
              [wx + 1, topY, wz],
              [wx, topY, wz],
            ],
            [0, 1, 0],
            getBlockFaceTile(id, 'top'),
            ao,
            grassTopTint,
            ao,
          );
        }

        // -Y Bottom
        if (wy > 1 && shouldDrawFace(px, wy - 1, pz)) {
          pushQuadTinted(
            targetBuf,
            [
              [wx, wy, wz],
              [wx + 1, wy, wz],
              [wx + 1, wy, wz + 1],
              [wx, wy, wz + 1],
            ],
            [0, -1, 0],
            getBlockFaceTile(id, 'bottom'),
            [0.56, 0.56, 0.56, 0.56],
            leafSideTint,
          );
        }

        // +Z South
        if (shouldDrawFace(px, wy, pz + 1)) {
          const ao: [number, number, number, number] =
            id === 5
              ? [0.9, 0.9, 0.9, 0.9]
              : [
                  computeVertexAo(isOcc(px - 1, wy, pz + 1), isOcc(px, wy - 1, pz + 1), isOcc(px - 1, wy - 1, pz + 1)),
                  computeVertexAo(isOcc(px + 1, wy, pz + 1), isOcc(px, wy - 1, pz + 1), isOcc(px + 1, wy - 1, pz + 1)),
                  computeVertexAo(isOcc(px + 1, wy, pz + 1), isOcc(px, wy + 1, pz + 1), isOcc(px + 1, wy + 1, pz + 1)),
                  computeVertexAo(isOcc(px - 1, wy, pz + 1), isOcc(px, wy + 1, pz + 1), isOcc(px - 1, wy + 1, pz + 1)),
                ];
          pushQuadTinted(
            targetBuf,
            [
              [wx, wy, wz + 1],
              [wx + 1, wy, wz + 1],
              [wx + 1, topY, wz + 1],
              [wx, topY, wz + 1],
            ],
            [0, 0, 1],
            getBlockFaceTile(id, 'side'),
            [ao[0] * 0.92, ao[1] * 0.92, ao[2] * 0.92, ao[3] * 0.92],
            leafSideTint,
            ao,
          );
        }

        // -Z North
        if (shouldDrawFace(px, wy, pz - 1)) {
          const ao: [number, number, number, number] =
            id === 5
              ? [0.88, 0.88, 0.88, 0.88]
              : [
                  computeVertexAo(isOcc(px + 1, wy, pz - 1), isOcc(px, wy - 1, pz - 1), isOcc(px + 1, wy - 1, pz - 1)),
                  computeVertexAo(isOcc(px - 1, wy, pz - 1), isOcc(px, wy - 1, pz - 1), isOcc(px - 1, wy - 1, pz - 1)),
                  computeVertexAo(isOcc(px - 1, wy, pz - 1), isOcc(px, wy + 1, pz - 1), isOcc(px - 1, wy + 1, pz - 1)),
                  computeVertexAo(isOcc(px + 1, wy, pz - 1), isOcc(px, wy + 1, pz - 1), isOcc(px + 1, wy + 1, pz - 1)),
                ];
          pushQuadTinted(
            targetBuf,
            [
              [wx + 1, wy, wz],
              [wx, wy, wz],
              [wx, topY, wz],
              [wx + 1, topY, wz],
            ],
            [0, 0, -1],
            getBlockFaceTile(id, 'side'),
            [ao[0] * 0.84, ao[1] * 0.84, ao[2] * 0.84, ao[3] * 0.84],
            leafSideTint,
            ao,
          );
        }

        // +X East
        if (shouldDrawFace(px + 1, wy, pz)) {
          const ao: [number, number, number, number] =
            id === 5
              ? [0.84, 0.84, 0.84, 0.84]
              : [
                  computeVertexAo(isOcc(px + 1, wy, pz + 1), isOcc(px + 1, wy - 1, pz), isOcc(px + 1, wy - 1, pz + 1)),
                  computeVertexAo(isOcc(px + 1, wy, pz - 1), isOcc(px + 1, wy - 1, pz), isOcc(px + 1, wy - 1, pz - 1)),
                  computeVertexAo(isOcc(px + 1, wy, pz - 1), isOcc(px + 1, wy + 1, pz), isOcc(px + 1, wy + 1, pz - 1)),
                  computeVertexAo(isOcc(px + 1, wy, pz + 1), isOcc(px + 1, wy + 1, pz), isOcc(px + 1, wy + 1, pz + 1)),
                ];
          pushQuadTinted(
            targetBuf,
            [
              [wx + 1, wy, wz + 1],
              [wx + 1, wy, wz],
              [wx + 1, topY, wz],
              [wx + 1, topY, wz + 1],
            ],
            [1, 0, 0],
            getBlockFaceTile(id, 'side'),
            [ao[0] * 0.78, ao[1] * 0.78, ao[2] * 0.78, ao[3] * 0.78],
            leafSideTint,
            ao,
          );
        }

        // -X West
        if (shouldDrawFace(px - 1, wy, pz)) {
          const ao: [number, number, number, number] =
            id === 5
              ? [0.82, 0.82, 0.82, 0.82]
              : [
                  computeVertexAo(isOcc(px - 1, wy, pz - 1), isOcc(px - 1, wy - 1, pz), isOcc(px - 1, wy - 1, pz - 1)),
                  computeVertexAo(isOcc(px - 1, wy, pz + 1), isOcc(px - 1, wy - 1, pz), isOcc(px - 1, wy - 1, pz + 1)),
                  computeVertexAo(isOcc(px - 1, wy, pz + 1), isOcc(px - 1, wy + 1, pz), isOcc(px - 1, wy + 1, pz + 1)),
                  computeVertexAo(isOcc(px - 1, wy, pz - 1), isOcc(px - 1, wy + 1, pz), isOcc(px - 1, wy + 1, pz - 1)),
                ];
          pushQuadTinted(
            targetBuf,
            [
              [wx, wy, wz],
              [wx, wy, wz + 1],
              [wx, topY, wz + 1],
              [wx, topY, wz],
            ],
            [-1, 0, 0],
            getBlockFaceTile(id, 'side'),
            [ao[0] * 0.7, ao[1] * 0.7, ao[2] * 0.7, ao[3] * 0.7],
            leafSideTint,
            ao,
          );
        }
      }
    }
  }

  return {
    opaqueGeo: toGeometry(opaque),
    cutoutGeo: toGeometry(cutout),
    waterGeo: toGeometry(water),
  };
}
