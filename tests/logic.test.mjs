import { test } from 'node:test';
import assert from 'node:assert/strict';
import { heatIndexC, dewPointC, co2Estimate, estimateACH, hydrationMlPerHour, assess, PRESETS } from '../logic.mjs';

test('heat index: hot humid air feels hotter than air temperature', () => {
  const hi = heatIndexC(33, 78);
  assert.ok(hi > 40 && hi < 48, `expected 40–48, got ${hi}`);
});

test('heat index: mild dry air stays near air temperature', () => {
  const hi = heatIndexC(24, 40);
  assert.ok(Math.abs(hi - 24) < 2.5, `got ${hi}`);
});

test('dew point is below temperature and rises with humidity', () => {
  assert.ok(dewPointC(30, 50) < 30);
  assert.ok(dewPointC(30, 90) > dewPointC(30, 50));
});

test('more ventilation lowers estimated CO2', () => {
  const sealed = co2Estimate({ occupants: 36, volumeM3: 168, ach: estimateACH({ windows: 0, fans: 0 }) });
  const breezy = co2Estimate({ occupants: 36, volumeM3: 168, ach: estimateACH({ windows: 6, fans: 3, doorOpen: true }) });
  assert.ok(sealed > 2000, `sealed=${sealed}`);
  assert.ok(breezy < 1000, `breezy=${breezy}`);
});

test('hydration suggestion is capped and rises with heat', () => {
  assert.ok(hydrationMlPerHour({ hiC: 38 }) > hydrationMlPerHour({ hiC: 25 }));
  assert.ok(hydrationMlPerHour({ hiC: 55, weightKg: 120, activity: 'active' }) <= 1000);
});

test('Jakarta classroom preset scores high/severe with concrete actions', () => {
  const r = assess(PRESETS.jakartaClassroom);
  assert.ok(r.score >= 50, `score=${r.score}`);
  assert.ok(r.actions.includes('drink-water'));
  assert.ok(r.focusMin <= 25);
});

test('library preset scores lower than the hot classroom', () => {
  assert.ok(assess(PRESETS.library).score < assess(PRESETS.jakartaClassroom).score);
});

test('score is always within 0–100 even for extreme inputs', () => {
  const r = assess({ tempC: 45, rh: 100, occupants: 200, volumeM3: 20, windows: 0, fans: 0, activity: 'active' });
  assert.ok(r.score >= 0 && r.score <= 100);
  assert.equal(r.level, 'severe');
});
