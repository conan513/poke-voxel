import assert from 'node:assert/strict';
import test from 'node:test';
import { CHUNK_SIZE, WORLD_HEIGHT, WORLD_SEED, getBaseBlockAt } from '../world/terrain';
import {
  buildChunkGeometry,
  computeVertexAo,
  getCachedBaseVoxels,
  getFastBaseBlockAt,
  isOpaqueForCulling,
} from './chunkMesher';

test('computeVertexAo darkens concave voxel corners progressively', () => {
  const open = computeVertexAo(false, false, false);
  const oneCorner = computeVertexAo(false, false, true);
  const twoSides = computeVertexAo(true, true, false);
  assert.equal(open, 1.0);
  assert.ok(oneCorner < open);
  assert.ok(twoSides < oneCorner);
  assert.equal(twoSides, 0.5);
});

test('buildChunkGeometry generates valid vertex-colored smooth-lit chunk buffers', () => {
  const res = buildChunkGeometry(0, 0, new Map(), WORLD_SEED);
  assert.ok(res.opaqueGeo !== null);
  const posAttr = res.opaqueGeo!.getAttribute('position');
  const colAttr = res.opaqueGeo!.getAttribute('color');
  assert.ok(posAttr.count > 100);
  assert.equal(colAttr.count, posAttr.count);
  assert.equal(isOpaqueForCulling(1), true);
  assert.equal(isOpaqueForCulling(5), false);
});

test('fast cached chunk voxel grid and O(1) lookup match getBaseBlockAt across altar, trees, and biomes', () => {
  const gridDim = CHUNK_SIZE + 2;
  const strideX = gridDim * WORLD_HEIGHT;
  for (const [cx, cz] of [
    [0, 0],
    [0, -1],
    [2, 1],
    [-2, -2],
  ]) {
    const vox = getCachedBaseVoxels(cx, cz, WORLD_SEED);
    const x0 = cx * CHUNK_SIZE - 1;
    const z0 = cz * CHUNK_SIZE - 1;
    for (let px = 0; px < gridDim; px++) {
      for (let pz = 0; pz < gridDim; pz++) {
        for (let wy = 0; wy < WORLD_HEIGHT; wy++) {
          const fast = vox[px * strideX + pz * WORLD_HEIGHT + wy];
          const ref = getBaseBlockAt(x0 + px, wy, z0 + pz, WORLD_SEED);
          assert.equal(fast, ref, `mismatch at (${x0 + px}, ${wy}, ${z0 + pz})`);
        }
      }
    }
  }

  for (const [wx, wy, wz] of [
    [0, 13, -8],
    [-16, 12, -1],
    [35, 14, 17],
    [-25, 15, -31],
  ]) {
    assert.equal(
      getFastBaseBlockAt(wx, wy, wz, WORLD_SEED),
      getBaseBlockAt(wx, wy, wz, WORLD_SEED),
    );
  }
});
