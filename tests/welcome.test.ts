import assert from 'node:assert/strict';
import { test } from 'node:test';
import { initialProfile, matchesWelcomeCode, welcomeNextStep } from '../core/welcome.ts';

test('welcome entry accepts only the designated demo code', () => {
  assert.equal(matchesWelcomeCode(' 2026214107 '), true);
  assert.equal(matchesWelcomeCode('2026214108'), false);
  assert.equal(matchesWelcomeCode(''), false);
});

test('late arrival changes the recommendation without modifying preparation progress', () => {
  const profile = { ...initialProfile, prepared: true, arrival: '可能晚到' as const };
  assert.match(welcomeNextStep(profile), /晚到安排/);
  assert.equal(profile.prepared, true);
  assert.match(welcomeNextStep({ ...profile, arrival: '按原计划到达' }), /现场办理时间与地点/);
});
