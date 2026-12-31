import test from 'node:test';
import assert from 'node:assert/strict';
import { LocalClock } from '../src/systems/local-clock.js';
import { AdaptiveQuality } from '../src/systems/adaptive-quality.js';
import { QUALITY_PROFILES } from '../src/config/settings.js';
import { SceneManager } from '../src/core/scene-manager.js';

const createTextNode = () => ({ textContent: '', dateTime: '' });

test('LocalClock formats device-local time, date, and IANA time zone', () => {
  const time = createTextNode();
  const date = createTextNode();
  const zone = createTextNode();
  const clock = new LocalClock({ time, date, zone });

  clock.update();

  assert.match(time.textContent, /^\d{2}:\d{2}:\d{2}$/);
  assert.ok(date.textContent.length > 5);
  assert.equal(zone.textContent, Intl.DateTimeFormat().resolvedOptions().timeZone.toUpperCase());
  assert.match(time.dateTime, /^\d{4}-\d{2}-\d{2}T/);
});

test('AdaptiveQuality steps down on sustained slow frames and recovers on fast frames', () => {
  const changes = [];
  const initialTime = performance.now();
  const monitor = new AdaptiveQuality(QUALITY_PROFILES.HIGH, (profile) => changes.push(profile.name));

  for (let frame = 0; frame < 48; frame += 1) monitor.record(34, initialTime + 11000);
  assert.equal(monitor.profile.name, 'BALANCED');

  for (let frame = 0; frame < 48; frame += 1) monitor.record(35, initialTime + 22000);
  assert.equal(monitor.profile.name, 'PERFORMANCE');

  for (let frame = 0; frame < 120; frame += 1) monitor.record(12, initialTime + 34000 + frame * 60);
  assert.equal(monitor.profile.name, 'BALANCED');
  assert.deepEqual(changes, ['BALANCED', 'PERFORMANCE', 'BALANCED']);
});

test('SceneManager updates its active scene and disposes registered scenes', () => {
  const events = [];
  const scene = {
    update: (time, delta) => events.push(['update', time, delta]),
    dispose: () => events.push(['dispose']),
  };
  const manager = new SceneManager();
  manager.add('awakening', scene);
  manager.update(2, 0.016);
  manager.dispose();

  assert.deepEqual(events, [['update', 2, 0.016], ['dispose']]);
  assert.equal(manager.activeScene, null);
});
