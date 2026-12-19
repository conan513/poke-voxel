import test from 'node:test';
import assert from 'node:assert/strict';
import {
  blockKey,
  getBaseBlockAt,
  getBiomeAt,
  getBlockAt,
  getSpawnPoint,
  getTerrainHeight,
  getWildPoolForBiome,
  isSolidBlock,
} from './terrain';
import type { BlockId } from '../game/types';

test('spawn point sits on open flat meadow with Healing Altar visible ahead', () => {
  const spawn = getSpawnPoint();
  const h = getTerrainHeight(0, 2);
  assert.equal(Math.floor(spawn.y), h + 1);
  // Verify at least 4x4 open space around spawn
  for (let dx = -2; dx <= 2; dx++) {
    for (let dz = -2; dz <= 2; dz++) {
      const above = getBaseBlockAt(dx, h + 1, 2 + dz);
      const head = getBaseBlockAt(dx, h + 2, 2 + dz);
      assert.equal(isSolidBlock(above), false);
      assert.equal(isSolidBlock(head), false);
    }
  }
  // Healing Altar exists at (0, 13, -8)
  assert.equal(getBaseBlockAt(0, 13, -8), 9);
});

test('terrain is deterministic across distant infinite coordinates and produces diverse biomes', () => {
  const biomes = new Set<string>();
  for (let x = -400; x <= 400; x += 40) {
    for (let z = -400; z <= 400; z += 40) {
      biomes.add(getBiomeAt(x, z));
      assert.equal(getTerrainHeight(x, z), getTerrainHeight(x, z));
    }
  }
  assert.ok(biomes.size >= 4);
});

test('block overrides modify world state cleanly without mutating base generator', () => {
  const overrides = new Map<string, BlockId>();
  const base = getBaseBlockAt(10, 12, 10);
  overrides.set(blockKey(10, 12, 10), 8);
  assert.equal(getBlockAt(10, 12, 10, overrides), 8);
  assert.equal(getBaseBlockAt(10, 12, 10), base);
});

test('every biome has a valid wild Cobblemon spawn pool', () => {
  for (const b of ['plains', 'forest', 'beach', 'highlands', 'meadow'] as const) {
    const pool = getWildPoolForBiome(b);
    assert.ok(pool.length >= 3);
  }
});
