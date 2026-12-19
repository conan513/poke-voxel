import type { SeasonId } from '../game/types';
import {
  WORLD_SEED,
  WATER_LEVEL,
  getBiomeAt,
  getTerrainHeight,
  hash2D,
  isTreeRootAt,
} from './terrain';

export interface FireflyPoint {
  x: number;
  y: number;
  z: number;
  phase: number;
  scale: number;
}

export interface FallingLeafPoint {
  x: number;
  y: number;
  z: number;
  groundY: number;
  treeRootX: number;
  treeRootZ: number;
  phase: number;
  speed: number;
}

export interface BeachDustPoint {
  x: number;
  y: number;
  z: number;
  phase: number;
  scale: number;
}

export interface AmbientEffectPoints {
  fireflies: FireflyPoint[];
  leaves: FallingLeafPoint[];
  beachDust: BeachDustPoint[];
}

const CELL_SIZE = 4;
const CELL_RADIUS = 4;

export function getAmbientEffectPoints(
  centerX: number,
  centerZ: number,
  season: SeasonId,
  seed = WORLD_SEED,
): AmbientEffectPoints {
  const fireflies: FireflyPoint[] = [];
  const leaves: FallingLeafPoint[] = [];
  const beachDust: BeachDustPoint[] = [];
  const centerCellX = Math.floor(centerX / CELL_SIZE);
  const centerCellZ = Math.floor(centerZ / CELL_SIZE);

  for (let gx = centerCellX - CELL_RADIUS; gx <= centerCellX + CELL_RADIUS; gx++) {
    for (let gz = centerCellZ - CELL_RADIUS; gz <= centerCellZ + CELL_RADIUS; gz++) {
      const xRoll = hash2D(gx, gz, seed + 451);
      const zRoll = hash2D(gx, gz, seed + 452);
      const x = gx * CELL_SIZE + 0.25 + xRoll * (CELL_SIZE - 0.5);
      const z = gz * CELL_SIZE + 0.25 + zRoll * (CELL_SIZE - 0.5);
      const wx = Math.floor(x);
      const wz = Math.floor(z);
      const biome = getBiomeAt(wx, wz, seed);
      const groundY = getTerrainHeight(wx, wz, seed);

      if (biome === 'meadow' && hash2D(gx, gz, seed + 453) < 0.54) {
        fireflies.push({
          x,
          y: groundY + 0.35 + hash2D(gx, gz, seed + 454) * 1.6,
          z,
          phase: hash2D(gx, gz, seed + 455) * Math.PI * 2,
          scale: 0.75 + hash2D(gx, gz, seed + 456) * 0.55,
        });
      }

      if (biome === 'beach' && groundY > WATER_LEVEL + 1 && hash2D(gx, gz, seed + 457) < 0.42) {
        for (let puff = 0; puff < 2; puff++) {
          const dustX = gx * CELL_SIZE + 0.5 + hash2D(gx, gz + puff * 17, seed + 458) * (CELL_SIZE - 1);
          const dustZ = gz * CELL_SIZE + 0.5 + hash2D(gx + puff * 19, gz, seed + 459) * (CELL_SIZE - 1);
          const dustWx = Math.floor(dustX);
          const dustWz = Math.floor(dustZ);
          if (getBiomeAt(dustWx, dustWz, seed) !== 'beach') continue;
          const dustGroundY = getTerrainHeight(dustWx, dustWz, seed);
          if (dustGroundY <= WATER_LEVEL + 1) continue;
          beachDust.push({
            x: dustX,
            y: dustGroundY + 0.12,
            z: dustZ,
            phase: hash2D(gx, gz, seed + 460 + puff) * Math.PI * 2,
            scale: 0.65 + hash2D(gx, gz, seed + 462 + puff) * 0.65,
          });
        }
      }

      if (season !== 'autumn') continue;

      const rootX = gx * CELL_SIZE + Math.floor(hash2D(gx, gz, seed + 77) * 3);
      const rootZ = gz * CELL_SIZE + Math.floor(hash2D(gx, gz, seed + 88) * 3);
      if (!isTreeRootAt(rootX, rootZ, seed)) continue;
      const treeGroundY = getTerrainHeight(rootX, rootZ, seed);

      for (let leaf = 0; leaf < 3; leaf++) {
        const salt = 470 + leaf * 3;
        leaves.push({
          x: rootX + hash2D(gx, gz, seed + salt) * 2 - 1,
          y: treeGroundY + 5.2 + hash2D(gx, gz, seed + salt + 1) * 1.7,
          z: rootZ + hash2D(gx, gz, seed + salt + 2) * 2 - 1,
          groundY: treeGroundY,
          treeRootX: rootX,
          treeRootZ: rootZ,
          phase: hash2D(gx, gz, seed + salt + 3) * 6.2,
          speed: 0.55 + hash2D(gx, gz, seed + salt + 4) * 0.45,
        });
      }
    }
  }

  return { fireflies, leaves, beachDust };
}
