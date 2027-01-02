import type {
  ActiveAttemptPayload,
  AdminAnalyticsData,
  AdminExamDetail,
  AdminExamSummary,
  AdminQuestion,
  AttemptAnswerInput,
  AttemptResult,
  DashboardData,
  ExamDetail,
  ExamSummary,
  GradeLevel,
  SafeUser,
  StudyOverviewData,
  StudyQuestionItem,
  Subject,
} from '../shared/examLogic';
import type { OfflineExamPack } from '../shared/offlineLogic';

// Session token lives strictly in JS memory (never written to localStorage or sessionStorage).
let memoryToken: string | null = null;

export function setAuthToken(token: string | null): void {
  memoryToken = token;
}

export function getAuthToken(): string | null {
  return memoryToken;
}

export class ApiError extends Error {
  status: number;
  fieldErrors?: Record<string, string>;

  constructor(message: string, status: number, fieldErrors?: Record<string, string>) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }
  if (memoryToken) {
    headers.set('Authorization', `Bearer ${memoryToken}`);
  }

  const response = await fetch(path, { ...options, headers });
  const contentType = response.headers.get('content-type') ?? '';
  const data = contentType.includes('application/json') ? await response.json() : null;

  if (!response.ok) {
    throw new ApiError(
      data?.error ?? `Request failed (${response.status}).`,
      response.status,
      data?.errors,
    );
  }
  return data as T;
}

export async function registerStudent(payload: {
  fullName: string;
  username: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  grade: GradeLevel;
}): Promise<{ user: SafeUser; token: string }> {
  const result = await apiRequest<{ user: SafeUser; token: string }>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  setAuthToken(result.token);
  return result;
}

export async function loginStudent(payload: {
  identifier: string;
  password: string;
}): Promise<{ user: SafeUser; token: string }> {
  const result = await apiRequest<{ user: SafeUser; token: string }>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  setAuthToken(result.token);
  return result;
}

export async function updateProfile(payload: {
  fullName: string;
  phone: string;
  grade: GradeLevel;
}): Promise<{ user: SafeUser }> {
  return apiRequest<{ user: SafeUser }>('/api/auth/profile', {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export async function fetchAdminSetupStatus(): Promise<{
  configured: boolean;
  needsClaim: boolean;
}> {
  return apiRequest('/api/admin/setup-status');
}

export async function claimInstructorAccess(passcode: string): Promise<{
  message: string;
  user: SafeUser;
  token: string;
}> {
  const result = await apiRequest<{ message: string; user: SafeUser; token: string }>(
    '/api/admin/claim',
    {
      method: 'POST',
      body: JSON.stringify({ passcode }),
    },
  );
  setAuthToken(result.token);
  return result;
}

export async function fetchSubjects(): Promise<Subject[]> {
  const data = await apiRequest<{ subjects: Subject[] }>('/api/subjects');
  return data.subjects;
}

export async function fetchExams(filters?: {
  grade?: GradeLevel | null;
  subject?: string | null;
  year?: number | null;
  search?: string;
}): Promise<ExamSummary[]> {
  const params = new URLSearchParams();
  if (filters?.grade) params.set('grade', String(filters.grade));
  if (filters?.subject) params.set('subject', filters.subject);
  if (filters?.year) params.set('year', String(filters.year));
  if (filters?.search?.trim()) params.set('search', filters.search.trim());
  const qs = params.toString();
  const data = await apiRequest<{ exams: ExamSummary[] }>(`/api/exams${qs ? `?${qs}` : ''}`);
  return data.exams;
}

export async function fetchExamDetail(examId: number): Promise<ExamDetail> {
  const data = await apiRequest<{ exam: ExamDetail }>(`/api/exams/${examId}`);
  return data.exam;
}

export async function fetchOfflinePack(examId: number): Promise<OfflineExamPack> {
  const data = await apiRequest<{ pack: OfflineExamPack }>(`/api/exams/${examId}/offline-pack`);
  return data.pack;
}

export async function startExamAttempt(examId: number): Promise<ActiveAttemptPayload> {
  return apiRequest<ActiveAttemptPayload>(`/api/attempts/exams/${examId}/start`, {
    method: 'POST',
  });
}

export async function fetchAttempt(attemptId: number): Promise<ActiveAttemptPayload> {
  return apiRequest<ActiveAttemptPayload>(`/api/attempts/${attemptId}`);
}

export async function saveAttemptAnswer(
  attemptId: number,
  answer: AttemptAnswerInput,
): Promise<{ remainingSeconds: number }> {
  return apiRequest(`/api/attempts/${attemptId}/answers`, {
    method: 'POST',
    body: JSON.stringify(answer),
  });
}

export async function submitAttempt(
  attemptId: number,
  answers: AttemptAnswerInput[],
): Promise<{ message: string; result: AttemptResult }> {
  return apiRequest(`/api/attempts/${attemptId}/submit`, {
    method: 'POST',
    body: JSON.stringify({ answers }),
  });
}

export async function fetchAttemptResult(attemptId: number): Promise<AttemptResult> {
  const data = await apiRequest<{ result: AttemptResult }>(
    `/api/attempts/${attemptId}/result`,
  );
  return data.result;
}

export async function fetchDashboard(): Promise<DashboardData> {
  const data = await apiRequest<{ dashboard: DashboardData }>('/api/dashboard');
  return data.dashboard;
}

export async function createExam(payload: {
  title: string;
  subjectId: number;
  grade: GradeLevel;
  year: number;
  durationMinutes: number;
  description: string;
  questions: Array<{
    text: string;
    explanation: string;
    imageUrl?: string | null;
    choices: string[];
    correctIndex: number;
  }>;
}): Promise<{ exam: ExamSummary }> {
  return apiRequest('/api/admin/exams', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function fetchAdminExams(): Promise<AdminExamSummary[]> {
  const data = await apiRequest<{ exams: AdminExamSummary[] }>('/api/admin/exams');
  return data.exams;
}

export async function fetchAdminExamDetail(examId: number): Promise<AdminExamDetail> {
  const data = await apiRequest<{ exam: AdminExamDetail }>(`/api/admin/exams/${examId}`);
  return data.exam;
}

export async function updateExam(
  examId: number,
  payload: {
    title: string;
    subjectId: number;
    grade: GradeLevel;
    year: number;
    durationMinutes: number;
    description: string;
    questions: AdminQuestion[];
  },
): Promise<{ exam: ExamSummary }> {
  return apiRequest(`/api/admin/exams/${examId}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export async function deleteExam(examId: number): Promise<{ deletedId: number }> {
  return apiRequest(`/api/admin/exams/${examId}`, {
    method: 'DELETE',
  });
}

export async function bulkImportQuestions(
  examId: number,
  questions: Array<{
    text: string;
    explanation: string;
    imageUrl?: string | null;
    choices: string[];
    correctIndex: number;
  }>,
): Promise<{ message: string; addedCount: number; exam: ExamSummary }> {
  return apiRequest(`/api/admin/exams/${examId}/questions/bulk`, {
    method: 'POST',
    body: JSON.stringify({ questions }),
  });
}

export async function fetchAdminAnalytics(): Promise<AdminAnalyticsData> {
  const data = await apiRequest<{ analytics: AdminAnalyticsData }>('/api/admin/analytics');
  return data.analytics;
}

export async function fetchStudyOverview(): Promise<StudyOverviewData> {
  const data = await apiRequest<{ overview: StudyOverviewData }>('/api/study/overview');
  return data.overview;
}

export async function updateDailyGoal(dailyGoal: number): Promise<{ dailyGoal: number }> {
  return apiRequest<{ dailyGoal: number }>('/api/study/daily-goal', {
    method: 'PUT',
    body: JSON.stringify({ dailyGoal }),
  });
}

export async function fetchBookmarks(): Promise<StudyQuestionItem[]> {
  const data = await apiRequest<{ items: StudyQuestionItem[] }>('/api/study/bookmarks');
  return data.items;
}

export async function toggleBookmark(
  examId: number,
  questionId: number,
): Promise<{ bookmarked: boolean; bookmarkedCount: number; questionId: number }> {
  return apiRequest('/api/study/bookmarks', {
    method: 'POST',
    body: JSON.stringify({ examId, questionId }),
  });
}

export async function removeBookmark(
  questionId: number,
): Promise<{ bookmarked: boolean; bookmarkedCount: number; questionId: number }> {
  return apiRequest(`/api/study/bookmarks/${questionId}`, {
    method: 'DELETE',
  });
}

export async function fetchWrongAnswers(): Promise<StudyQuestionItem[]> {
  const data = await apiRequest<{ items: StudyQuestionItem[] }>('/api/study/wrong-answers');
  return data.items;
}

export interface CustomQuizMeta {
  grades: GradeLevel[];
  subjectsByGrade: Record<
    GradeLevel,
    Array<{ subjectId: number; subjectName: string; questionCount: number }>
  >;
  yearsByGrade: Record<GradeLevel, number[]>;
}

export async function fetchCustomQuizMeta(): Promise<CustomQuizMeta> {
  return apiRequest<CustomQuizMeta>('/api/study/custom-quiz/meta');
}

export async function generateCustomQuiz(payload: {
  grade: GradeLevel;
  subjectIds: number[];
  years: number[];
  questionCount: number;
  mode: 'practice' | 'timed';
}): Promise<{
  items: StudyQuestionItem[];
  durationMinutes: number;
  totalAvailable: number;
  mode: 'practice' | 'timed';
}> {
  return apiRequest('/api/study/custom-quiz', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function recordCustomQuizCompletion(
  answeredCount: number,
): Promise<{ recorded: boolean; questionCount: number }> {
  return apiRequest('/api/study/custom-quiz/complete', {
    method: 'POST',
    body: JSON.stringify({ answeredCount }),
  });
}

export interface FormulaStatePayload {
  bookmarkedIds: string[];
  mastery: Record<string, 'unseen' | 'review' | 'known'>;
}

export async function fetchFormulaState(): Promise<FormulaStatePayload> {
  return apiRequest<FormulaStatePayload>('/api/study/formulas/state');
}

export async function toggleFormulaBookmark(
  formulaId: string,
): Promise<{ formulaId: string; bookmarked: boolean; bookmarkedIds: string[] }> {
  return apiRequest('/api/study/formulas/bookmark', {
    method: 'POST',
    body: JSON.stringify({ formulaId }),
  });
}

export async function updateFormulaMastery(
  formulaId: string,
  status: 'unseen' | 'review' | 'known',
): Promise<{
  formulaId: string;
  status: 'unseen' | 'review' | 'known';
  mastery: Record<string, 'unseen' | 'review' | 'known'>;
}> {
  return apiRequest('/api/study/formulas/mastery', {
    method: 'POST',
    body: JSON.stringify({ formulaId, status }),
  });
}
