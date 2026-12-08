import assert from 'node:assert/strict';
import {
  APP_STATE_STORAGE_KEY,
  buildPersistedState,
  saveWorkingState,
  loadWorkingState,
  clearWorkingState
} from '../src/storage/localStorage.js';

class MemoryStorage {
  constructor() { this.map = new Map(); }
  setItem(key, value) { this.map.set(key, String(value)); }
  getItem(key) { return this.map.has(key) ? this.map.get(key) : null; }
  removeItem(key) { this.map.delete(key); }
}

const storage = new MemoryStorage();

const source = {
  profile: {
    name: 'Test',
    metadata: { muzzleVelocity: 800 },
    trajectory: [
      { range: 5, velocity: 790, tofCsv: 0.01, windage1: 0.01, windage2: 0.1 },
      { range: 100, velocity: 700, tofCsv: 0.13, windage1: 0.1, windage2: 1.0 }
    ]
  },
  targetDistance: 100,
  interpolation: 'linear',
  windPoints: [
    { id: 'a', locked: true, positionMode: 'percent', position: 0, speed: 1, clock: 3 },
    { id: 'b', locked: true, positionMode: 'percent', position: 100, speed: 2, clock: 9 }
  ],
  importWarnings: ['warning'],
  result: { ignored: true },
  error: 'ignored'
};

const built = buildPersistedState(source);
assert.equal(built.profile.trajectory.length, 2);
assert.equal('result' in built, false);
assert.equal('error' in built, false);

assert.equal(saveWorkingState(source, storage).ok, true);
assert.ok(storage.getItem(APP_STATE_STORAGE_KEY));

const restored = loadWorkingState(storage);
assert.equal(restored.profile.name, 'Test');
assert.equal(restored.profile.trajectory[1].range, 100);
assert.equal(restored.windPoints[1].clock, 9);

clearWorkingState(storage);
assert.equal(loadWorkingState(storage), null);

console.log('storage.test.mjs PASS');
