export type UserRole = 'student' | 'teacher' | 'admin';
export type GradeLevel = 6 | 8 | 12;
export type AttemptStatus = 'in_progress' | 'submitted' | 'expired';

export interface SafeUser {
  id: number;
  username: string;
  fullName: string;
  email: string;
  phone: string;
  grade: GradeLevel;
  role: UserRole;
  createdAt: string;
}

export interface Subject {
  id: number;
  name: string;
  description: string;
  isActive: boolean;
  examCount?: number;
  questionCount?: number;
  gradesAvailable?: GradeLevel[];
}

export interface PublicChoice {
  id: number;
  text: string;
}

export interface PublicQuestion {
  id: number;
  order: number;
  text: string;
  imageUrl?: string | null;
  choices: PublicChoice[];
}

export interface ExamSummary {
  id: number;
  title: string;
  subjectId: number;
  subjectName: string;
  grade: GradeLevel;
  year: number;
  durationMinutes: number;
  questionCount: number;
  isPremium: boolean;
  description: string;
}

export interface ExamDetail extends ExamSummary {
  questions: PublicQuestion[];
}

export interface AttemptAnswerInput {
  questionId: number;
  selectedChoiceId: number;
}

export interface AttemptSummary {
  id: number;
  examId: number;
  examTitle: string;
  subjectName: string;
  grade: GradeLevel;
  year: number;
  status: AttemptStatus;
  startedAt: string;
  submittedAt: string | null;
  durationMinutes: number;
  totalQuestions: number;
  correctAnswers: number;
  score: number;
}

export interface ActiveAttemptPayload {
  attempt: AttemptSummary;
  remainingSeconds: number;
  answers: AttemptAnswerInput[];
  exam: ExamDetail;
}

export interface ResultQuestionDetail {
  questionId: number;
  order: number;
  question: string;
  imageUrl?: string | null;
  choices: PublicChoice[];
  selectedChoiceId: number | null;
  correctChoiceId: number | null;
  yourAnswer: string | null;
  correctAnswer: string | null;
  isCorrect: boolean;
  isAnswered: boolean;
  explanation: string;
}

export interface AttemptResult {
  attemptId: number;
  examId: number;
  examTitle: string;
  subjectName: string;
  grade: GradeLevel;
  year: number;
  status: AttemptStatus;
  startedAt: string;
  submittedAt: string | null;
  durationMinutes: number;
  timeUsedSeconds: number;
  totalQuestions: number;
  correctAnswers: number;
  unansweredQuestions: number;
  incorrectAnswers: number;
  score: number;
  answers: ResultQuestionDetail[];
}

export interface SubjectProgress {
  subjectId: number;
  subjectName: string;
  attemptsCount: number;
  averageScore: number;
  bestScore: number;
  lastScore: number;
}

export interface DashboardData {
  totalAttempts: number;
  submittedCount: number;
  inProgressCount: number;
  averageScore: number;
  bestScore: number;
  totalQuestionsAnswered: number;
  subjectProgress: SubjectProgress[];
  focusSubjects: string[];
  recentAttempts: AttemptSummary[];
}

export interface AdminExamSummary extends ExamSummary {
  attemptsCount: number;
  submittedCount: number;
  averageScore: number;
  passRate: number;
}

export interface AdminQuestion {
  id?: number;
  order: number;
  text: string;
  explanation: string;
  imageUrl?: string | null;
  choices: string[];
  correctIndex: number;
}

export interface AdminExamDetail extends ExamSummary {
  questions: AdminQuestion[];
}

export interface AdminStudentPerformance {
  studentId: number;
  fullName: string;
  username: string;
  grade: GradeLevel;
  attemptsCount: number;
  submittedCount: number;
  averageScore: number;
  bestScore: number;
  weakSubjects: string[];
  lastActivityAt: string | null;
}

export interface AdminExamPerformance {
  examId: number;
  title: string;
  subjectName: string;
  grade: GradeLevel;
  year: number;
  questionCount: number;
  submittedCount: number;
  averageScore: number;
  highestScore: number;
  lowestScore: number;
  passRate: number;
}

export interface AdminRecentSubmission {
  attemptId: number;
  studentName: string;
  username: string;
  examTitle: string;
  subjectName: string;
  grade: GradeLevel;
  year: number;
  status: AttemptStatus;
  score: number;
  submittedAt: string | null;
}

export interface AdminAnalyticsData {
  totalStudents: number;
  totalExams: number;
  totalQuestions: number;
  totalSubmissions: number;
  platformAverageScore: number;
  highestScore: number;
  passRate: number;
  examPerformance: AdminExamPerformance[];
  studentPerformance: AdminStudentPerformance[];
  recentSubmissions: AdminRecentSubmission[];
}

export interface StudyQuestionItem {
  examId: number;
  examTitle: string;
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
  yourLastChoiceId?: number | null;
  isBookmarked: boolean;
  savedAt?: string;
}

export interface StudyOverviewData {
  currentStreak: number;
  longestStreak: number;
  studiedToday: boolean;
  questionsToday: number;
  dailyGoal: number;
  activeDaysLast7: Array<{ date: string; label: string; active: boolean }>;
  bookmarkedCount: number;
  wrongQuestionsCount: number;
  bookmarkedQuestionIds: number[];
}

export interface RegistrationInput {
  fullName: string;
  username: string;
  email: string;
  phone?: string;
  password: string;
  confirmPassword: string;
  grade: number;
}

export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

/**
 * Calculates a percentage score rounded to two decimal places.
 */
export function calculateScore(correctCount: number, totalQuestions: number): number {
  if (!Number.isFinite(totalQuestions) || totalQuestions <= 0) {
    return 0;
  }
  const safeCorrect = Math.max(0, Math.min(correctCount, totalQuestions));
  return Math.round((safeCorrect / totalQuestions) * 10000) / 100;
}

/**
 * Returns remaining whole seconds for a timed attempt.
 */
export function computeRemainingSeconds(
  startedAtIso: string,
  durationMinutes: number,
  nowMs: number = Date.now(),
): number {
  const startMs = Date.parse(startedAtIso);
  if (!Number.isFinite(startMs) || durationMinutes <= 0) {
    return 0;
  }
  const deadlineMs = startMs + durationMinutes * 60 * 1000;
  const remainingMs = deadlineMs - nowMs;
  if (remainingMs <= 0) {
    return 0;
  }
  return Math.floor(remainingMs / 1000);
}

/**
 * Returns true once the exam deadline has elapsed (with optional grace seconds for network latency).
 */
export function isAttemptExpired(
  startedAtIso: string,
  durationMinutes: number,
  nowMs: number = Date.now(),
  graceSeconds: number = 0,
): boolean {
  const startMs = Date.parse(startedAtIso);
  if (!Number.isFinite(startMs) || durationMinutes <= 0) {
    return true;
  }
  const deadlineMs = startMs + durationMinutes * 60 * 1000 + graceSeconds * 1000;
  return nowMs > deadlineMs;
}

/**
 * Formats seconds into MM:SS or HH:MM:SS for tabular countdown timers.
 */
export function formatDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  const mm = String(minutes).padStart(2, '0');
  const ss = String(seconds).padStart(2, '0');
  if (hours > 0) {
    return `${String(hours).padStart(2, '0')}:${mm}:${ss}`;
  }
  return `${mm}:${ss}`;
}

/**
 * Checks whether a value is one of the Ethiopian national exam grades (6, 8, 12).
 */
export function isValidGrade(value: number): value is GradeLevel {
  return value === 6 || value === 8 || value === 12;
}

/**
 * Validates student registration fields with explicit, human-readable error messages.
 */
export function validateRegistrationInput(input: RegistrationInput): ValidationResult {
  const errors: Record<string, string> = {};
  const fullName = input.fullName.trim();
  const username = input.username.trim();
  const email = input.email.trim();
  const phone = (input.phone ?? '').trim();

  if (fullName.length < 2) {
    errors.fullName = 'Please enter your full name (at least 2 characters).';
  }
  if (!/^[a-zA-Z0-9_.-]{3,30}$/.test(username)) {
    errors.username = 'Username must be 3-30 characters using letters, numbers, _, ., or -.';
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = 'Please enter a valid email address.';
  }
  if (phone && !/^[+\d\s()-]{7,20}$/.test(phone)) {
    errors.phone = 'Please enter a valid phone number or leave it blank.';
  }
  if (input.password.length < 8) {
    errors.password = 'Password must be at least 8 characters long.';
  }
  if (input.password !== input.confirmPassword) {
    errors.confirmPassword = 'Passwords do not match.';
  }
  if (!isValidGrade(Number(input.grade))) {
    errors.grade = 'Please select Grade 6, Grade 8, or Grade 12.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Validates an answer submission list against the exam's real question-to-choice map.
 * Rejects duplicate question answers and choices that do not belong to the specified question.
 */
export function validateExamSubmission(
  answers: AttemptAnswerInput[],
  questionChoiceMap: Map<number, Set<number>>,
): { valid: boolean; error?: string } {
  if (!Array.isArray(answers)) {
    return { valid: false, error: 'Answers must be submitted as a list.' };
  }

  const seenQuestions = new Set<number>();
  for (const item of answers) {
    if (
      !item ||
      typeof item.questionId !== 'number' ||
      typeof item.selectedChoiceId !== 'number'
    ) {
      return { valid: false, error: 'Each answer must include valid question and choice IDs.' };
    }
    if (seenQuestions.has(item.questionId)) {
      return { valid: false, error: 'Duplicate answers for the same question are not allowed.' };
    }
    seenQuestions.add(item.questionId);

    const validChoices = questionChoiceMap.get(item.questionId);
    if (!validChoices) {
      return { valid: false, error: `Question ${item.questionId} does not belong to this exam.` };
    }
    if (!validChoices.has(item.selectedChoiceId)) {
      return {
        valid: false,
        error: `Choice ${item.selectedChoiceId} does not belong to question ${item.questionId}.`,
      };
    }
  }

  return { valid: true };
}

/**
 * Aggregates student attempt records into dashboard summary metrics.
 */
export function computeDashboardMetrics(
  attempts: AttemptSummary[],
  examsById: Map<number, ExamSummary>,
  subjectsById: Map<number, Subject>,
): DashboardData {
  const submitted = attempts.filter((a) => a.status === 'submitted');
  const inProgress = attempts.filter((a) => a.status === 'in_progress');

  const sortedRecent = [...attempts].sort(
    (a, b) => Date.parse(b.startedAt) - Date.parse(a.startedAt),
  );

  const avgScore =
    submitted.length > 0
      ? Math.round((submitted.reduce((acc, a) => acc + a.score, 0) / submitted.length) * 10) / 10
      : 0;
  const bestScore =
    submitted.length > 0 ? Math.max(...submitted.map((a) => a.score)) : 0;
  const totalQuestionsAnswered = submitted.reduce((acc, a) => acc + a.totalQuestions, 0);

  const subjectBuckets = new Map<
    number,
    { subjectName: string; scores: number[]; lastStarted: number; lastScore: number }
  >();

  for (const attempt of submitted) {
    const exam = examsById.get(attempt.examId);
    if (!exam) continue;
    const subject = subjectsById.get(exam.subjectId);
    const subjectName = subject?.name ?? attempt.subjectName;
    const startedMs = Date.parse(attempt.startedAt);
    const existing = subjectBuckets.get(exam.subjectId);
    if (!existing) {
      subjectBuckets.set(exam.subjectId, {
        subjectName,
        scores: [attempt.score],
        lastStarted: startedMs,
        lastScore: attempt.score,
      });
    } else {
      existing.scores.push(attempt.score);
      if (startedMs >= existing.lastStarted) {
        existing.lastStarted = startedMs;
        existing.lastScore = attempt.score;
      }
    }
  }

  const subjectProgress: SubjectProgress[] = Array.from(subjectBuckets.entries())
    .map(([subjectId, bucket]) => {
      const avg =
        Math.round((bucket.scores.reduce((sum, s) => sum + s, 0) / bucket.scores.length) * 10) /
        10;
      return {
        subjectId,
        subjectName: bucket.subjectName,
        attemptsCount: bucket.scores.length,
        averageScore: avg,
        bestScore: Math.max(...bucket.scores),
        lastScore: bucket.lastScore,
      };
    })
    .sort((a, b) => a.averageScore - b.averageScore);

  const focusSubjects = subjectProgress
    .filter((s) => s.averageScore < 70)
    .map((s) => s.subjectName);

  return {
    totalAttempts: attempts.length,
    submittedCount: submitted.length,
    inProgressCount: inProgress.length,
    averageScore: avgScore,
    bestScore,
    totalQuestionsAnswered,
    subjectProgress,
    focusSubjects,
    recentAttempts: sortedRecent,
  };
}

/**
 * Computes human-readable grade label.
 */
export function getGradeDescription(grade: GradeLevel): string {
  switch (grade) {
    case 6:
      return 'Primary School Leaving Preparation';
    case 8:
      return 'Regional Examination Preparation';
    case 12:
      return 'University Entrance Preparation';
  }
}

/**
 * Performance descriptor pairing text with score bands so state is never conveyed by color alone.
 */
export function getScoreBandLabel(score: number): 'Strong' | 'Developing' | 'Needs Review' {
  if (score >= 75) return 'Strong';
  if (score >= 50) return 'Developing';
  return 'Needs Review';
}
