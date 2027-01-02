import type { AttemptSummary, SubjectProgress } from './examLogic';

export interface AttemptTrendPoint {
  attemptId: number;
  label: string;
  shortDate: string;
  examTitle: string;
  subjectName: string;
  year: number;
  score: number;
}

export interface YearAccuracyPoint {
  year: number;
  attemptsCount: number;
  averageScore: number;
  bestScore: number;
}

export interface WeakSubjectAction {
  subjectId: number;
  subjectName: string;
  averageScore: number;
  bestScore: number;
  attemptsCount: number;
  gapToTarget: number;
}

function formatShortDate(iso: string): string {
  const parsed = Date.parse(iso);
  if (!Number.isFinite(parsed)) return '';
  const d = new Date(parsed);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function computeAttemptTrend(
  attempts: AttemptSummary[],
  maxPoints = 8,
): AttemptTrendPoint[] {
  const finalized = attempts
    .filter((a) => a.status === 'submitted' || a.status === 'expired')
    .slice()
    .sort((a, b) => {
      const aTime = Date.parse(a.submittedAt ?? a.startedAt) || 0;
      const bTime = Date.parse(b.submittedAt ?? b.startedAt) || 0;
      return aTime - bTime;
    });

  const limit = Math.max(1, Math.floor(maxPoints));
  const sliced = finalized.length > limit ? finalized.slice(finalized.length - limit) : finalized;

  return sliced.map((a, idx) => ({
    attemptId: a.id,
    label: `#${idx + 1}`,
    shortDate: formatShortDate(a.submittedAt ?? a.startedAt),
    examTitle: a.examTitle,
    subjectName: a.subjectName,
    year: a.year,
    score: Math.round(a.score * 10) / 10,
  }));
}

export function computeScoreDelta(trend: AttemptTrendPoint[]): number | null {
  if (trend.length < 2) return null;
  const first = trend[0].score;
  const last = trend[trend.length - 1].score;
  return Math.round((last - first) * 10) / 10;
}

export function computeYearlyAccuracy(attempts: AttemptSummary[]): YearAccuracyPoint[] {
  const finalized = attempts.filter((a) => a.status === 'submitted' || a.status === 'expired');
  const map = new Map<number, { scores: number[] }>();

  for (const attempt of finalized) {
    const bucket = map.get(attempt.year) ?? { scores: [] };
    bucket.scores.push(attempt.score);
    map.set(attempt.year, bucket);
  }

  return Array.from(map.entries())
    .sort(([a], [b]) => a - b)
    .map(([year, bucket]) => {
      const total = bucket.scores.reduce((sum, s) => sum + s, 0);
      return {
        year,
        attemptsCount: bucket.scores.length,
        averageScore: Math.round((total / bucket.scores.length) * 10) / 10,
        bestScore: Math.round(Math.max(...bucket.scores) * 10) / 10,
      };
    });
}

export function identifyWeakSubjects(
  subjectProgress: SubjectProgress[],
  threshold = 70,
): WeakSubjectAction[] {
  return subjectProgress
    .filter((sp) => sp.averageScore < threshold)
    .map((sp) => ({
      subjectId: sp.subjectId,
      subjectName: sp.subjectName,
      averageScore: sp.averageScore,
      bestScore: sp.bestScore,
      attemptsCount: sp.attemptsCount,
      gapToTarget: Math.round((threshold - sp.averageScore) * 10) / 10,
    }))
    .sort((a, b) => a.averageScore - b.averageScore);
}
