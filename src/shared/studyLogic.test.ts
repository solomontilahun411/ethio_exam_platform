import test from 'node:test';
import assert from 'node:assert/strict';
import { computeDailyGoalProgress, computeStudyStreak } from './studyLogic';

test('computeStudyStreak handles consecutive days ending today', () => {
  const result = computeStudyStreak(
    [
      '2026-12-26T08:00:00.000Z',
      '2026-12-27T09:00:00.000Z',
      '2026-12-28T10:00:00.000Z',
      '2026-12-28T15:00:00.000Z', // duplicate same day
    ],
    '2026-12-28T18:00:00.000Z',
  );
  assert.equal(result.currentStreak, 3);
  assert.equal(result.longestStreak, 3);
  assert.equal(result.studiedToday, true);
  assert.equal(result.activeDaysLast7.length, 7);
  assert.equal(result.activeDaysLast7[6].active, true);
});

test('computeStudyStreak preserves yesterday streak and tracks longer historical run', () => {
  const result = computeStudyStreak(
    [
      '2026-12-10T10:00:00.000Z',
      '2026-12-11T10:00:00.000Z',
      '2026-12-12T10:00:00.000Z',
      '2026-12-13T10:00:00.000Z',
      '2026-12-26T10:00:00.000Z',
      '2026-12-27T10:00:00.000Z',
    ],
    '2026-12-28T12:00:00.000Z',
  );
  assert.equal(result.currentStreak, 2);
  assert.equal(result.longestStreak, 4);
  assert.equal(result.studiedToday, false);
});

test('computeStudyStreak breaks after missed day', () => {
  const result = computeStudyStreak(
    ['2026-12-25T10:00:00.000Z'],
    '2026-12-28T12:00:00.000Z',
  );
  assert.equal(result.currentStreak, 0);
  assert.equal(result.longestStreak, 1);
  assert.equal(result.studiedToday, false);
});

test('computeDailyGoalProgress clamps percentage and detects goal completion', () => {
  assert.deepEqual(computeDailyGoalProgress(5, 10), {
    target: 10,
    completed: 5,
    percent: 50,
    goalMet: false,
  });
  assert.deepEqual(computeDailyGoalProgress(14, 10), {
    target: 10,
    completed: 14,
    percent: 100,
    goalMet: true,
  });
});
