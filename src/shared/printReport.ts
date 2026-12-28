import type { AttemptResult } from './examLogic';

/**
 * Generates a clean, filesystem-safe PDF report filename (used as document.title during window.print()).
 */
export function buildReportFilename(
  examTitle: string,
  year: number,
  scorePercent: number,
): string {
  const safeTitle = examTitle
    .trim()
    .replace(/[^\p{L}\p{N}\s-]+/gu, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 60);
  const roundedScore = Math.round(scorePercent);
  return `EthioExam-${safeTitle || 'Exam'}-${year}-${roundedScore}pct`;
}

/**
 * Formats an ISO timestamp cleanly for printable exam reports.
 */
export function formatReportTimestamp(iso: string | null, lang: 'en' | 'am'): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  const locale = lang === 'am' ? 'am-ET' : 'en-US';
  try {
    return new Intl.DateTimeFormat(locale, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  } catch {
    return date.toISOString().slice(0, 16).replace('T', ' ');
  }
}

/**
 * Returns the letter label (A, B, C, ...) for a zero-based choice index.
 */
export function getChoiceLetter(index: number): string {
  if (!Number.isInteger(index) || index < 0) return '';
  return String.fromCharCode(65 + (index % 26));
}

/**
 * Re-computes report breakdown counts to guarantee printed summary integrity.
 */
export function summarizeAnswersForReport(result: AttemptResult): {
  total: number;
  correct: number;
  incorrect: number;
  unanswered: number;
} {
  let correct = 0;
  let incorrect = 0;
  let unanswered = 0;
  for (const item of result.answers) {
    if (!item.isAnswered) {
      unanswered += 1;
    } else if (item.isCorrect) {
      correct += 1;
    } else {
      incorrect += 1;
    }
  }
  return {
    total: result.answers.length,
    correct,
    incorrect,
    unanswered,
  };
}
