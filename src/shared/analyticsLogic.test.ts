import assert from 'node:assert/strict';
import test from 'node:test';
import {
  computeAttemptTrend,
  computeScoreDelta,
  computeYearlyAccuracy,
  identifyWeakSubjects,
} from './analyticsLogic';
import type { AttemptSummary, SubjectProgress } from './examLogic';

function makeAttempt(overrides: Partial<AttemptSummary>): AttemptSummary {
  return {
    id: 1,
    examId: 10,
    examTitle: 'Sample Exam',
    subjectName: 'Mathematics',
    grade: 12,
    year: 2017,
    status: 'submitted',
    startedAt: '2026-01-01T10:00:00.000Z',
    submittedAt: '2026-01-01T10:20:00.000Z',
    durationMinutes: 60,
    totalQuestions: 10,
    correctAnswers: 7,
    score: 70,
    ...overrides,
  };
}

test('computeAttemptTrend ignores in-progress attempts, sorts chronologically, and trims to maxPoints', () => {
  const attempts = [
    makeAttempt({ id: 3, submittedAt: '2026-01-03T10:00:00.000Z', score: 85 }),
    makeAttempt({ id: 1, submittedAt: '2026-01-01T10:00:00.000Z', score: 50 }),
    makeAttempt({ id: 9, status: 'in_progress', submittedAt: null, score: 0 }),
    makeAttempt({ id: 2, submittedAt: '2026-01-02T10:00:00.000Z', score: 65, status: 'expired' }),
  ];

  const trend = computeAttemptTrend(attempts, 2);
  assert.equal(trend.length, 2);
  assert.equal(trend[0].attemptId, 2);
  assert.equal(trend[1].attemptId, 3);
  assert.equal(trend[0].score, 65);
  assert.equal(trend[1].score, 85);
});

test('computeScoreDelta returns null for fewer than 2 points and signed rounded delta otherwise', () => {
  assert.equal(computeScoreDelta([]), null);
  assert.equal(
    computeScoreDelta([
      {
        attemptId: 1,
        label: '#1',
        shortDate: 'Jan 1',
        examTitle: 'E1',
        subjectName: 'Math',
        year: 2017,
        score: 52.3,
      },
    ]),
    null,
  );
  assert.equal(
    computeScoreDelta([
      {
        attemptId: 1,
        label: '#1',
        shortDate: 'Jan 1',
        examTitle: 'E1',
        subjectName: 'Math',
        year: 2017,
        score: 52.3,
      },
      {
        attemptId: 2,
        label: '#2',
        shortDate: 'Jan 4',
        examTitle: 'E2',
        subjectName: 'Physics',
        year: 2016,
        score: 76.8,
      },
    ]),
    24.5,
  );
});

test('computeYearlyAccuracy groups finalized attempts by year ascending', () => {
  const attempts = [
    makeAttempt({ id: 1, year: 2017, score: 80 }),
    makeAttempt({ id: 2, year: 2015, score: 40 }),
    makeAttempt({ id: 3, year: 2017, score: 60 }),
    makeAttempt({ id: 4, year: 2015, score: 70 }),
    makeAttempt({ id: 5, year: 2016, status: 'in_progress', score: 0 }),
  ];

  const yearly = computeYearlyAccuracy(attempts);
  assert.deepEqual(yearly, [
    { year: 2015, attemptsCount: 2, averageScore: 55, bestScore: 70 },
    { year: 2017, attemptsCount: 2, averageScore: 70, bestScore: 80 },
  ]);
});

test('identifyWeakSubjects filters below threshold and sorts weakest first', () => {
  const progress: SubjectProgress[] = [
    { subjectId: 1, subjectName: 'Mathematics', attemptsCount: 2, averageScore: 82, bestScore: 90, lastScore: 85 },
    { subjectId: 2, subjectName: 'Physics', attemptsCount: 3, averageScore: 45.5, bestScore: 60, lastScore: 50 },
    { subjectId: 3, subjectName: 'Chemistry', attemptsCount: 1, averageScore: 62, bestScore: 62, lastScore: 62 },
  ];

  const weak = identifyWeakSubjects(progress, 70);
  assert.equal(weak.length, 2);
  assert.equal(weak[0].subjectName, 'Physics');
  assert.equal(weak[0].gapToTarget, 24.5);
  assert.equal(weak[1].subjectName, 'Chemistry');
  assert.equal(weak[1].gapToTarget, 8);
});
