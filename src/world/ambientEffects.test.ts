import assert from 'node:assert/strict';
import test from 'node:test';
import { getAmbientEffectPoints } from './ambientEffects';
import { getBiomeAt, isTreeRootAt } from './terrain';

test('ambient effects stay at deterministic world-space locations and match their terrain', () => {
  const first = getAmbientEffectPoints(0.5, 0.5, 'autumn');
  const sameCell = getAmbientEffectPoints(1.5, 1.5, 'autumn');
  assert.deepEqual(sameCell, first);

  let foundFireflies = false;
  let foundBeachDust = false;
  let foundFallingLeaves = false;

  for (let x = -400; x <= 400 && !(foundFireflies && foundBeachDust && foundFallingLeaves); x += 40) {
    for (let z = -400; z <= 400 && !(foundFireflies && foundBeachDust && foundFallingLeaves); z += 40) {
      const points = getAmbientEffectPoints(x, z, 'autumn');
      for (const point of points.fireflies) {
        assert.equal(getBiomeAt(Math.floor(point.x), Math.floor(point.z)), 'meadow');
        foundFireflies = true;
      }
      for (const point of points.beachDust) {
        assert.equal(getBiomeAt(Math.floor(point.x), Math.floor(point.z)), 'beach');
        foundBeachDust = true;
      }
      for (const point of points.leaves) {
        assert.ok(isTreeRootAt(point.treeRootX, point.treeRootZ));
        foundFallingLeaves = true;
      }
    }
  }

  assert.ok(foundFireflies, 'expected fireflies in meadow cells');
  assert.ok(foundBeachDust, 'expected dust in beach cells');
  assert.ok(foundFallingLeaves, 'expected falling leaves near trees');
});
