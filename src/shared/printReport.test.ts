import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildReportFilename,
  formatReportTimestamp,
  getChoiceLetter,
  summarizeAnswersForReport,
} from './printReport';
import type { AttemptResult } from './examLogic';

test('buildReportFilename produces clean filenames for English and Amharic titles', () => {
  assert.equal(
    buildReportFilename('Grade 12 Physics (2017 E.C.)', 2017, 83.4),
    'EthioExam-Grade-12-Physics-2017-EC-2017-83pct',
  );
  const amharicName = buildReportFilename('የ12ኛ ክፍል ፊዚክስ', 2017, 90);
  assert.ok(amharicName.startsWith('EthioExam-'));
  assert.ok(amharicName.endsWith('-2017-90pct'));
  assert.ok(!amharicName.includes(' '));
});

test('getChoiceLetter maps zero-based indices cleanly', () => {
  assert.equal(getChoiceLetter(0), 'A');
  assert.equal(getChoiceLetter(1), 'B');
  assert.equal(getChoiceLetter(3), 'D');
  assert.equal(getChoiceLetter(-1), '');
});

test('formatReportTimestamp handles invalid and valid ISO dates', () => {
  assert.equal(formatReportTimestamp(null, 'en'), '—');
  assert.equal(formatReportTimestamp('not-a-date', 'en'), '—');
  const formatted = formatReportTimestamp('2026-05-10T14:30:00.000Z', 'en');
  assert.ok(formatted.includes('2026'));
});

test('summarizeAnswersForReport computes accurate counts', () => {
  const sample: AttemptResult = {
    attemptId: 1,
    examId: 2,
    examTitle: 'Sample',
    subjectName: 'Physics',
    grade: 12,
    year: 2017,
    status: 'submitted',
    startedAt: '2026-05-10T14:00:00.000Z',
    submittedAt: '2026-05-10T14:15:00.000Z',
    durationMinutes: 30,
    timeUsedSeconds: 900,
    totalQuestions: 3,
    correctAnswers: 1,
    incorrectAnswers: 1,
    unansweredQuestions: 1,
    score: 33.33,
    answers: [
      {
        questionId: 1,
        order: 1,
        question: 'Q1',
        choices: [{ id: 1, text: 'A' }, { id: 2, text: 'B' }],
        selectedChoiceId: 1,
        correctChoiceId: 1,
        yourAnswer: 'A',
        correctAnswer: 'A',
        isCorrect: true,
        isAnswered: true,
        explanation: 'E1',
      },
      {
        questionId: 2,
        order: 2,
        question: 'Q2',
        choices: [{ id: 3, text: 'A' }, { id: 4, text: 'B' }],
        selectedChoiceId: 3,
        correctChoiceId: 4,
        yourAnswer: 'A',
        correctAnswer: 'B',
        isCorrect: false,
        isAnswered: true,
        explanation: 'E2',
      },
      {
        questionId: 3,
        order: 3,
        question: 'Q3',
        choices: [{ id: 5, text: 'A' }, { id: 6, text: 'B' }],
        selectedChoiceId: null,
        correctChoiceId: 6,
        yourAnswer: null,
        correctAnswer: 'B',
        isCorrect: false,
        isAnswered: false,
        explanation: 'E3',
      },
    ],
  };

  assert.deepEqual(summarizeAnswersForReport(sample), {
    total: 3,
    correct: 1,
    incorrect: 1,
    unanswered: 1,
  });
});
