import {
  calculateScore,
  type AttemptResult,
  type ExamSummary,
  type PublicChoice,
  type ResultQuestionDetail,
} from './examLogic';

export interface OfflineQuestion {
  id: number;
  order: number;
  text: string;
  imageUrl?: string | null;
  explanation: string;
  correctChoiceId: number;
  choices: PublicChoice[];
}

export interface OfflineExamPack extends ExamSummary {
  savedAt: string;
  questions: OfflineQuestion[];
}

export interface OfflineAttemptRecord {
  id: string;
  examId: number;
  result: AttemptResult;
}

/**
 * Validates that a parsed object conforms to OfflineExamPack shape before storing/running offline.
 */
export function isValidOfflinePack(value: unknown): value is OfflineExamPack {
  if (!value || typeof value !== 'object') return false;
  const pack = value as Partial<OfflineExamPack>;
  if (
    typeof pack.id !== 'number' ||
    typeof pack.title !== 'string' ||
    typeof pack.subjectName !== 'string' ||
    typeof pack.durationMinutes !== 'number' ||
    !Array.isArray(pack.questions) ||
    pack.questions.length === 0
  ) {
    return false;
  }
  return pack.questions.every(
    (q) =>
      q &&
      typeof q.id === 'number' &&
      typeof q.text === 'string' &&
      typeof q.correctChoiceId === 'number' &&
      Array.isArray(q.choices) &&
      q.choices.length >= 2,
  );
}

/**
 * Grades an offline practice attempt strictly client-side using the saved exam pack.
 */
export function gradeOfflineAttempt(params: {
  pack: OfflineExamPack;
  answersMap: Record<number, number>;
  startedAtIso: string;
  submittedAtIso?: string;
  expired?: boolean;
}): AttemptResult {
  const { pack, answersMap, startedAtIso, expired = false } = params;
  const submittedAt = params.submittedAtIso ?? new Date().toISOString();
  const sortedQuestions = [...pack.questions].sort((a, b) => a.order - b.order);

  let correctAnswers = 0;
  let unansweredQuestions = 0;

  const details: ResultQuestionDetail[] = sortedQuestions.map((q) => {
    const selectedChoiceId = answersMap[q.id] ?? null;
    const selectedChoice = q.choices.find((c) => c.id === selectedChoiceId) ?? null;
    const correctChoice = q.choices.find((c) => c.id === q.correctChoiceId) ?? null;
    const isAnswered = selectedChoice !== null;
    const isCorrect = isAnswered && selectedChoice.id === q.correctChoiceId;

    if (!isAnswered) unansweredQuestions += 1;
    if (isCorrect) correctAnswers += 1;

    return {
      questionId: q.id,
      order: q.order,
      question: q.text,
      imageUrl: q.imageUrl ?? null,
      choices: q.choices.map((c) => ({ id: c.id, text: c.text })),
      selectedChoiceId,
      correctChoiceId: correctChoice?.id ?? q.correctChoiceId,
      yourAnswer: selectedChoice?.text ?? null,
      correctAnswer: correctChoice?.text ?? null,
      isCorrect,
      isAnswered,
      explanation: q.explanation,
    };
  });

  const startMs = Date.parse(startedAtIso);
  const endMs = Date.parse(submittedAt);
  const timeUsedSeconds =
    Number.isFinite(startMs) && Number.isFinite(endMs)
      ? Math.max(0, Math.min(pack.durationMinutes * 60, Math.round((endMs - startMs) / 1000)))
      : 0;

  const totalQuestions = sortedQuestions.length;
  return {
    attemptId: -Date.now(),
    examId: pack.id,
    examTitle: pack.title,
    subjectName: pack.subjectName,
    grade: pack.grade,
    year: pack.year,
    status: expired ? 'expired' : 'submitted',
    startedAt: startedAtIso,
    submittedAt,
    durationMinutes: pack.durationMinutes,
    timeUsedSeconds,
    totalQuestions,
    correctAnswers,
    unansweredQuestions,
    incorrectAnswers: totalQuestions - correctAnswers - unansweredQuestions,
    score: calculateScore(correctAnswers, totalQuestions),
    answers: details,
  };
}
