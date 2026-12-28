import test from 'node:test';
import assert from 'node:assert/strict';
import {
  gradeOfflineAttempt,
  isValidOfflinePack,
  type OfflineExamPack,
} from './offlineLogic';

const samplePack: OfflineExamPack = {
  id: 99,
  title: 'Grade 12 Physics Offline Set',
  subjectId: 2,
  subjectName: 'Physics',
  grade: 12,
  year: 2017,
  durationMinutes: 20,
  questionCount: 3,
  isPremium: false,
  description: 'Sample offline practice pack.',
  savedAt: '2026-12-28T00:00:00.000Z',
  questions: [
    {
      id: 1,
      order: 1,
      text: 'SI unit of force?',
      explanation: 'Force is measured in Newtons (N).',
      correctChoiceId: 12,
      choices: [
        { id: 11, text: 'Joule' },
        { id: 12, text: 'Newton' },
      ],
    },
    {
      id: 2,
      order: 2,
      text: 'Formula for kinetic energy?',
      explanation: 'KE = 1/2 mv^2.',
      correctChoiceId: 21,
      choices: [
        { id: 21, text: '1/2 mv^2' },
        { id: 22, text: 'mgh' },
      ],
    },
    {
      id: 3,
      order: 3,
      text: 'Speed of light in vacuum?',
      explanation: 'Approximately 3 x 10^8 m/s.',
      correctChoiceId: 32,
      choices: [
        { id: 31, text: '3 x 10^6 m/s' },
        { id: 32, text: '3 x 10^8 m/s' },
      ],
    },
  ],
};

test('isValidOfflinePack validates shape strictly', () => {
  assert.equal(isValidOfflinePack(samplePack), true);
  assert.equal(isValidOfflinePack(null), false);
  assert.equal(isValidOfflinePack({ ...samplePack, questions: [] }), false);
  assert.equal(
    isValidOfflinePack({
      ...samplePack,
      questions: [{ id: 1, order: 1, text: 'Q', explanation: '', correctChoiceId: 1, choices: [{ id: 1, text: 'Only one' }] }],
    }),
    false,
  );
});

test('gradeOfflineAttempt scores correct, incorrect, and unanswered questions accurately', () => {
  const result = gradeOfflineAttempt({
    pack: samplePack,
    answersMap: {
      1: 12, // correct
      2: 22, // incorrect
      // 3 unanswered
    },
    startedAtIso: '2026-12-28T01:00:00.000Z',
    submittedAtIso: '2026-12-28T01:05:00.000Z',
  });

  assert.equal(result.totalQuestions, 3);
  assert.equal(result.correctAnswers, 1);
  assert.equal(result.incorrectAnswers, 1);
  assert.equal(result.unansweredQuestions, 1);
  assert.equal(result.score, 33.33);
  assert.equal(result.timeUsedSeconds, 300);
  assert.equal(result.status, 'submitted');
  assert.equal(result.answers[0].isCorrect, true);
  assert.equal(result.answers[0].explanation, 'Force is measured in Newtons (N).');
  assert.equal(result.answers[1].isAnswered, true);
  assert.equal(result.answers[1].isCorrect, false);
  assert.equal(result.answers[2].isAnswered, false);
});

test('gradeOfflineAttempt clamps duration and marks expired status', () => {
  const result = gradeOfflineAttempt({
    pack: samplePack,
    answersMap: { 1: 12, 2: 21, 3: 32 },
    startedAtIso: '2026-12-28T01:00:00.000Z',
    submittedAtIso: '2026-12-28T02:00:00.000Z', // 60 min > 20 min limit
    expired: true,
  });

  assert.equal(result.score, 100);
  assert.equal(result.status, 'expired');
  assert.equal(result.timeUsedSeconds, 1200);
});
