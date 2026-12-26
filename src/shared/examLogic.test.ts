import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateScore,
  computeDashboardMetrics,
  computeRemainingSeconds,
  formatDuration,
  getScoreBandLabel,
  isAttemptExpired,
  validateExamSubmission,
  validateRegistrationInput,
  type AttemptSummary,
  type ExamSummary,
  type Subject,
} from './examLogic';

test('calculateScore computes rounded percentages and handles edge cases', () => {
  assert.equal(calculateScore(0, 0), 0);
  assert.equal(calculateScore(6, 8), 75);
  assert.equal(calculateScore(2, 3), 66.67);
  assert.equal(calculateScore(12, 10), 100);
  assert.equal(calculateScore(-3, 10), 0);
});

test('computeRemainingSeconds and isAttemptExpired respect duration deadlines', () => {
  const start = '2026-12-26T10:00:00.000Z';
  const startMs = Date.parse(start);

  assert.equal(computeRemainingSeconds(start, 20, startMs + 5 * 60 * 1000), 900);
  assert.equal(computeRemainingSeconds(start, 20, startMs + 25 * 60 * 1000), 0);
  assert.equal(isAttemptExpired(start, 20, startMs + 19 * 60 * 1000), false);
  assert.equal(isAttemptExpired(start, 20, startMs + 20 * 60 * 1000 + 1000), true);
  assert.equal(isAttemptExpired(start, 20, startMs + 20 * 60 * 1000 + 2000, 5), false);
});

test('formatDuration renders MM:SS and HH:MM:SS correctly', () => {
  assert.equal(formatDuration(0), '00:00');
  assert.equal(formatDuration(65), '01:05');
  assert.equal(formatDuration(3661), '01:01:01');
  assert.equal(formatDuration(-10), '00:00');
});

test('validateRegistrationInput catches invalid fields and accepts valid student', () => {
  const invalid = validateRegistrationInput({
    fullName: 'A',
    username: 'a!',
    email: 'not-an-email',
    phone: '12',
    password: 'short',
    confirmPassword: 'different',
    grade: 9,
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.fullName);
  assert.ok(invalid.errors.username);
  assert.ok(invalid.errors.email);
  assert.ok(invalid.errors.phone);
  assert.ok(invalid.errors.password);
  assert.ok(invalid.errors.confirmPassword);
  assert.ok(invalid.errors.grade);

  const valid = validateRegistrationInput({
    fullName: 'Abebe Tadesse',
    username: 'abebe_t',
    email: 'abebe@example.com',
    phone: '+251911000000',
    password: 'StrongPassword1',
    confirmPassword: 'StrongPassword1',
    grade: 12,
  });
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});
});

test('validateExamSubmission blocks duplicates and mismatched choices', () => {
  const map = new Map<number, Set<number>>([
    [1, new Set([10, 11, 12, 13])],
    [2, new Set([20, 21, 22, 23])],
  ]);

  assert.equal(
    validateExamSubmission(
      [
        { questionId: 1, selectedChoiceId: 11 },
        { questionId: 2, selectedChoiceId: 23 },
      ],
      map,
    ).valid,
    true,
  );

  const dup = validateExamSubmission(
    [
      { questionId: 1, selectedChoiceId: 10 },
      { questionId: 1, selectedChoiceId: 11 },
    ],
    map,
  );
  assert.equal(dup.valid, false);

  const wrongChoice = validateExamSubmission(
    [{ questionId: 1, selectedChoiceId: 20 }],
    map,
  );
  assert.equal(wrongChoice.valid, false);
});

test('computeDashboardMetrics aggregates averages, best score, and focus subjects', () => {
  const subjects = new Map<number, Subject>([
    [1, { id: 1, name: 'Mathematics', description: '', isActive: true }],
    [2, { id: 2, name: 'Physics', description: '', isActive: true }],
  ]);
  const exams = new Map<number, ExamSummary>([
    [
      10,
      {
        id: 10,
        title: 'Math 2024',
        subjectId: 1,
        subjectName: 'Mathematics',
        grade: 12,
        year: 2024,
        durationMinutes: 20,
        questionCount: 8,
        isPremium: false,
        description: '',
      },
    ],
    [
      20,
      {
        id: 20,
        title: 'Physics 2024',
        subjectId: 2,
        subjectName: 'Physics',
        grade: 12,
        year: 2024,
        durationMinutes: 20,
        questionCount: 8,
        isPremium: false,
        description: '',
      },
    ],
  ]);
  const attempts: AttemptSummary[] = [
    {
      id: 1,
      examId: 10,
      examTitle: 'Math 2024',
      subjectName: 'Mathematics',
      grade: 12,
      year: 2024,
      status: 'submitted',
      startedAt: '2026-12-25T09:00:00.000Z',
      submittedAt: '2026-12-25T09:10:00.000Z',
      durationMinutes: 20,
      totalQuestions: 8,
      correctAnswers: 7,
      score: 87.5,
    },
    {
      id: 2,
      examId: 20,
      examTitle: 'Physics 2024',
      subjectName: 'Physics',
      grade: 12,
      year: 2024,
      status: 'submitted',
      startedAt: '2026-12-26T09:00:00.000Z',
      submittedAt: '2026-12-26T09:12:00.000Z',
      durationMinutes: 20,
      totalQuestions: 8,
      correctAnswers: 4,
      score: 50,
    },
    {
      id: 3,
      examId: 10,
      examTitle: 'Math 2024',
      subjectName: 'Mathematics',
      grade: 12,
      year: 2024,
      status: 'in_progress',
      startedAt: '2026-12-26T10:00:00.000Z',
      submittedAt: null,
      durationMinutes: 20,
      totalQuestions: 8,
      correctAnswers: 0,
      score: 0,
    },
  ];

  const stats = computeDashboardMetrics(attempts, exams, subjects);
  assert.equal(stats.totalAttempts, 3);
  assert.equal(stats.submittedCount, 2);
  assert.equal(stats.inProgressCount, 1);
  assert.equal(stats.averageScore, 68.8);
  assert.equal(stats.bestScore, 87.5);
  assert.equal(stats.totalQuestionsAnswered, 16);
  assert.deepEqual(stats.focusSubjects, ['Physics']);
  assert.equal(getScoreBandLabel(87.5), 'Strong');
  assert.equal(getScoreBandLabel(50), 'Developing');
  assert.equal(getScoreBandLabel(35), 'Needs Review');
});
