import assert from 'node:assert/strict';
import {nearestCityId, distanceKm} from '../../src/lib/location.js';
assert.equal(nearestCityId(30.05, 31.24), 'Cairo');
assert.equal(nearestCityId(31.26, 32.30), 'Port Said');
assert.equal(nearestCityId(31.20, 29.92), 'Alexandria');
assert.equal(nearestCityId(48.85, 2.35), null, 'Paris is not near any listed city');
assert(distanceKm(30.0444, 31.2357, 31.2001, 29.9187) > 170);
console.log('location unit ok');
