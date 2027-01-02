import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildCustomQuizResult,
  computeCustomQuizDurationMinutes,
  selectCustomQuizItems,
  type CustomQuizCandidate,
} from './customQuizLogic';

function makeCandidate(
  questionId: number,
  grade: 6 | 8 | 12,
  subjectId: number,
  year: number,
): CustomQuizCandidate {
  return {
    examId: subjectId * 10,
    examTitle: `Exam ${subjectId} (${year})`,
    subjectId,
    subjectName: `Subject ${subjectId}`,
    grade,
    year,
    questionId,
    order: questionId,
    text: `Question ${questionId}?`,
    explanation: `Because ${questionId}.`,
    choices: [
      { id: questionId * 10 + 1, text: 'Option A' },
      { id: questionId * 10 + 2, text: 'Option B' },
    ],
    correctChoiceId: questionId * 10 + 2,
  };
}

test('selectCustomQuizItems filters by grade, subjects, and years and deduplicates', () => {
  const pool = [
    makeCandidate(1, 12, 1, 2017),
    makeCandidate(1, 12, 1, 2017), // duplicate
    makeCandidate(2, 12, 2, 2016),
    makeCandidate(3, 12, 3, 2017),
    makeCandidate(4, 8, 1, 2017), // wrong grade
    makeCandidate(5, 12, 1, 2014), // excluded year
  ];

  const { items, totalAvailable } = selectCustomQuizItems(
    pool,
    {
      grade: 12,
      subjectIds: [1, 2],
      years: [2016, 2017],
      questionCount: 10,
      mode: 'practice',
    },
    () => 0.4,
  );

  assert.equal(totalAvailable, 2);
  assert.equal(items.length, 2);
  assert.deepEqual(
    items.map((i) => i.questionId).sort((a, b) => a - b),
    [1, 2],
  );
});

test('selectCustomQuizItems clamps question count and respects deterministic rng shuffle', () => {
  const pool = Array.from({ length: 12 }, (_, idx) => makeCandidate(idx + 1, 12, 1, 2017));

  let seed = 0.25;
  const rng = () => {
    seed = (seed * 1.37) % 1;
    return seed;
  };

  const { items, totalAvailable } = selectCustomQuizItems(
    pool,
    {
      grade: 12,
      subjectIds: [],
      years: [],
      questionCount: 5,
      mode: 'timed',
    },
    rng,
  );

  assert.equal(totalAvailable, 12);
  assert.equal(items.length, 5);
  assert.equal(new Set(items.map((i) => i.questionId)).size, 5);

  const clamped = selectCustomQuizItems(
    Array.from({ length: 40 }, (_, idx) => makeCandidate(idx + 1, 12, 1, 2017)),
    {
      grade: 12,
      subjectIds: [],
      years: [],
      questionCount: 99,
      mode: 'practice',
    },
    () => 0.1,
  );
  assert.equal(clamped.items.length, 30);
});

test('computeCustomQuizDurationMinutes clamps between 5 and 90 minutes', () => {
  assert.equal(computeCustomQuizDurationMinutes(2), 5);
  assert.equal(computeCustomQuizDurationMinutes(10), 20);
  assert.equal(computeCustomQuizDurationMinutes(60), 90);
});

test('buildCustomQuizResult scores correct, incorrect, unanswered and clamps time used', () => {
  const items = [
    makeCandidate(1, 12, 1, 2017),
    makeCandidate(2, 12, 2, 2016),
    makeCandidate(3, 12, 1, 2017),
  ];

  const result = buildCustomQuizResult({
    items,
    answersMap: {
      1: items[0].correctChoiceId,
      2: items[1].choices[0].id, // wrong
    },
    startedAtIso: '2027-01-01T10:00:00.000Z',
    nowIso: '2027-01-01T10:04:30.000Z',
    grade: 12,
    title: 'Custom Mixed Quiz',
    subjectLabel: 'Mixed Subjects',
    year: 2017,
    durationMinutes: 6,
  });

  assert.equal(result.totalQuestions, 3);
  assert.equal(result.correctAnswers, 1);
  assert.equal(result.incorrectAnswers, 1);
  assert.equal(result.unansweredQuestions, 1);
  assert.equal(result.score, 33.33);
  assert.equal(result.timeUsedSeconds, 270);
  assert.equal(result.answers[0].isCorrect, true);
  assert.equal(result.answers[1].isCorrect, false);
  assert.equal(result.answers[2].isAnswered, false);
});
