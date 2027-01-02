import {
  calculateScore,
  type AttemptResult,
  type GradeLevel,
  type PublicChoice,
} from './examLogic';

export type CustomQuizMode = 'practice' | 'timed';

export interface CustomQuizConfig {
  grade: GradeLevel;
  subjectIds: number[];
  years: number[];
  questionCount: number;
  mode: CustomQuizMode;
}

export interface CustomQuizCandidate {
  examId: number;
  examTitle: string;
  subjectId: number;
  subjectName: string;
  grade: GradeLevel;
  year: number;
  questionId: number;
  order: number;
  text: string;
  imageUrl?: string | null;
  explanation: string;
  choices: PublicChoice[];
  correctChoiceId: number;
}

/**
 * Computes realistic timed mini-mock duration in minutes from question count.
 */
export function computeCustomQuizDurationMinutes(
  questionCount: number,
  minutesPerQuestion: number = 2,
): number {
  const safeCount = Math.max(1, Math.floor(questionCount || 1));
  const safeRate = Math.max(0.5, minutesPerQuestion);
  const raw = Math.ceil(safeCount * safeRate);
  return Math.max(5, Math.min(90, raw));
}

/**
 * Filters, deduplicates, shuffles, and caps a pool of exam questions
 * according to the student's custom quiz configuration.
 */
export function selectCustomQuizItems<T extends CustomQuizCandidate>(
  pool: T[],
  config: CustomQuizConfig,
  rng: () => number = Math.random,
): { items: T[]; totalAvailable: number } {
  const subjectFilter =
    config.subjectIds.length > 0 ? new Set(config.subjectIds) : null;
  const yearFilter = config.years.length > 0 ? new Set(config.years) : null;

  const seenQuestionIds = new Set<number>();
  const eligible: T[] = [];

  for (const item of pool) {
    if (item.grade !== config.grade) continue;
    if (subjectFilter && !subjectFilter.has(item.subjectId)) continue;
    if (yearFilter && !yearFilter.has(item.year)) continue;
    if (seenQuestionIds.has(item.questionId)) continue;
    seenQuestionIds.add(item.questionId);
    eligible.push(item);
  }

  const totalAvailable = eligible.length;
  const shuffled = [...eligible];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = shuffled[i];
    shuffled[i] = shuffled[j];
    shuffled[j] = tmp;
  }

  const clampedCount = Math.max(1, Math.min(30, Math.floor(config.questionCount || 10)));
  return {
    items: shuffled.slice(0, clampedCount),
    totalAvailable,
  };
}

/**
 * Builds an AttemptResult compatible with PrintableResultReport for a finished timed custom quiz.
 */
export function buildCustomQuizResult(params: {
  items: CustomQuizCandidate[];
  answersMap: Record<number, number>;
  startedAtIso: string;
  nowIso?: string;
  grade: GradeLevel;
  title: string;
  subjectLabel: string;
  year: number;
  durationMinutes: number;
  expired?: boolean;
}): AttemptResult {
  const nowIso = params.nowIso ?? new Date().toISOString();
  const startedMs = Date.parse(params.startedAtIso);
  const finishedMs = Date.parse(nowIso);
  const rawUsedSeconds =
    Number.isFinite(startedMs) && Number.isFinite(finishedMs)
      ? Math.max(0, Math.floor((finishedMs - startedMs) / 1000))
      : 0;
  const maxSeconds = Math.max(60, params.durationMinutes * 60);
  const timeUsedSeconds = Math.min(rawUsedSeconds, maxSeconds);

  let correctAnswers = 0;
  let incorrectAnswers = 0;
  let unansweredQuestions = 0;

  const answers = params.items.map((item, idx) => {
    const selectedChoiceId = params.answersMap[item.questionId] ?? null;
    const isAnswered = selectedChoiceId !== null;
    const selectedChoice = isAnswered
      ? item.choices.find((c) => c.id === selectedChoiceId) ?? null
      : null;
    const correctChoice =
      item.choices.find((c) => c.id === item.correctChoiceId) ?? null;
    const isCorrect = Boolean(isAnswered && selectedChoiceId === item.correctChoiceId);

    if (!isAnswered) {
      unansweredQuestions += 1;
    } else if (isCorrect) {
      correctAnswers += 1;
    } else {
      incorrectAnswers += 1;
    }

    return {
      questionId: item.questionId,
      order: idx + 1,
      question: item.text,
      imageUrl: item.imageUrl ?? null,
      choices: item.choices,
      selectedChoiceId,
      correctChoiceId: item.correctChoiceId,
      yourAnswer: selectedChoice?.text ?? null,
      correctAnswer: correctChoice?.text ?? null,
      isCorrect,
      isAnswered,
      explanation: item.explanation,
    };
  });

  return {
    attemptId: 0,
    examId: 0,
    examTitle: params.title,
    subjectName: params.subjectLabel,
    grade: params.grade,
    year: params.year,
    status: params.expired ? 'expired' : 'submitted',
    startedAt: params.startedAtIso,
    submittedAt: nowIso,
    durationMinutes: params.durationMinutes,
    timeUsedSeconds,
    totalQuestions: params.items.length,
    correctAnswers,
    unansweredQuestions,
    incorrectAnswers,
    score: calculateScore(correctAnswers, params.items.length),
    answers,
  };
}
