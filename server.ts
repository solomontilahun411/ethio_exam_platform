import 'dotenv/config';
import express, { type Request, type Response, type NextFunction } from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { createServer as createViteServer } from 'vite';
import {
  createSeedData,
  type StoredExam,
  type StoredSubject,
} from './server/seedData';
import {
  calculateScore,
  computeDashboardMetrics,
  computeRemainingSeconds,
  isAttemptExpired,
  isValidGrade,
  validateExamSubmission,
  validateRegistrationInput,
  type AdminAnalyticsData,
  type AdminExamDetail,
  type AdminExamPerformance,
  type AdminExamSummary,
  type AdminRecentSubmission,
  type AdminStudentPerformance,
  type AttemptAnswerInput,
  type AttemptResult,
  type AttemptStatus,
  type AttemptSummary,
  type ExamDetail,
  type ExamSummary,
  type GradeLevel,
  type ResultQuestionDetail,
  type SafeUser,
  type StudyOverviewData,
  type StudyQuestionItem,
  type Subject,
  type UserRole,
} from './src/shared/examLogic';
import {
  computeCustomQuizDurationMinutes,
  selectCustomQuizItems,
  type CustomQuizCandidate,
} from './src/shared/customQuizLogic';
import { isValidFormulaId, type FormulaMasteryStatus } from './src/shared/formulasLogic';
import { isSafeImageUrl } from './src/shared/mathContent';
import { computeStudyStreak } from './src/shared/studyLogic';

interface StoredUser {
  id: number;
  username: string;
  fullName: string;
  email: string;
  phone: string;
  grade: GradeLevel;
  role: UserRole;
  passwordHash: string;
  createdAt: string;
}

interface StoredAttemptAnswer {
  questionId: number;
  selectedChoiceId: number;
  selectedAt: string;
}

interface StoredAttempt {
  id: number;
  studentId: number;
  examId: number;
  startedAt: string;
  submittedAt: string | null;
  score: number;
  status: AttemptStatus;
  answers: StoredAttemptAnswer[];
}

interface StoredBookmark {
  userId: number;
  examId: number;
  questionId: number;
  createdAt: string;
}

interface DatabaseState {
  seedVersion?: number;
  nextUserId: number;
  nextExamId: number;
  nextQuestionId: number;
  nextChoiceId: number;
  nextAttemptId: number;
  adminClaimed: boolean;
  adminPasscodeHash: string | null;
  users: StoredUser[];
  subjects: StoredSubject[];
  exams: StoredExam[];
  attempts: StoredAttempt[];
  bookmarks?: StoredBookmark[];
  dailyGoals?: Record<number, number>;
  studyActivity?: Array<{
    userId: number;
    date: string;
    questionCount: number;
    timestamp: string;
  }>;
  formulaBookmarks?: Record<number, string[]>;
  formulaMastery?: Record<number, Record<string, FormulaMasteryStatus>>;
}

const CURRENT_SEED_VERSION = 3;

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_PATH = path.resolve(DATA_DIR, 'db.json');
const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim().length >= 16
    ? process.env.SESSION_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');
const TOKEN_TTL_MS = 1000 * 60 * 60 * 24; // 24 hours

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  const expected = Buffer.from(keyHex, 'hex');
  const actual = crypto.scryptSync(password, salt, expected.length);
  if (actual.length !== expected.length) return false;
  return crypto.timingSafeEqual(actual, expected);
}

function signToken(user: SafeUser): string {
  const payload = {
    sub: user.id,
    role: user.role,
    exp: Date.now() + TOKEN_TTL_MS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyToken(token: string): { sub: number; role: UserRole; exp: number } | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, providedSig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  const a = Buffer.from(providedSig, 'utf8');
  const b = Buffer.from(expectedSig, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    if (
      typeof parsed?.sub !== 'number' ||
      typeof parsed?.exp !== 'number' ||
      parsed.exp < Date.now()
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function createInitialDb(): DatabaseState {
  const seed = createSeedData();
  let maxQ = 100;
  let maxC = 1000;
  for (const exam of seed.exams) {
    for (const q of exam.questions) {
      if (q.id >= maxQ) maxQ = q.id + 1;
      for (const c of q.choices) {
        if (c.id >= maxC) maxC = c.id + 1;
      }
    }
  }
  return {
    seedVersion: CURRENT_SEED_VERSION,
    nextUserId: 1,
    nextExamId: seed.exams.length + 1,
    nextQuestionId: maxQ + 1,
    nextChoiceId: maxC + 1,
    nextAttemptId: 1,
    adminClaimed: false,
    adminPasscodeHash: null,
    users: [],
    subjects: seed.subjects,
    exams: seed.exams,
    attempts: [],
    bookmarks: [],
    dailyGoals: {},
  };
}

function migrateSeedIfNeeded(state: DatabaseState): boolean {
  if ((state.seedVersion ?? 1) >= CURRENT_SEED_VERSION) {
    return false;
  }
  const seed = createSeedData();
  let changed = false;

  // Add missing subjects without duplicating existing ones
  for (const s of seed.subjects) {
    if (
      !state.subjects.some(
        (existing) =>
          existing.id === s.id || existing.name.toLowerCase() === s.name.toLowerCase(),
      )
    ) {
      state.subjects.push(s);
      changed = true;
    }
  }

  // Update original 12 seeded exams' years/titles to Ethiopian Calendar if untouched,
  // and append any new seed exams matching by title so sequential IDs never collide.
  for (const seedExam of seed.exams) {
    const existingByTitle = state.exams.find(
      (e) => e.title.toLowerCase() === seedExam.title.toLowerCase(),
    );
    if (existingByTitle) {
      continue;
    }
    const existingOriginal =
      seedExam.id <= 12
        ? state.exams.find(
            (e) =>
              e.id === seedExam.id &&
              e.year === 2024 &&
              e.subjectId === seedExam.subjectId,
          )
        : undefined;
    if (existingOriginal) {
      existingOriginal.year = seedExam.year;
      if (!existingOriginal.title.includes('E.C.')) {
        existingOriginal.title = seedExam.title;
      }
      changed = true;
      continue;
    }
    const clonedQuestions = seedExam.questions.map((q) => ({
      id: state.nextQuestionId++,
      order: q.order,
      text: q.text,
      explanation: q.explanation,
      choices: q.choices.map((c) => ({
        id: state.nextChoiceId++,
        text: c.text,
        isCorrect: c.isCorrect,
      })),
    }));
    const newId = state.nextExamId++;
    state.exams.push({
      ...seedExam,
      id: newId,
      questions: clonedQuestions,
    });
    changed = true;
  }

  // Seed v3: Upgrade original Grade 12 Math/Physics/Chemistry questions with LaTeX & diagrams
  for (const seedExam of seed.exams) {
    if (seedExam.id > 3) continue;
    const target = state.exams.find(
      (e) =>
        e.id === seedExam.id ||
        e.title.toLowerCase() === seedExam.title.toLowerCase(),
    );
    if (!target) continue;
    for (const seedQ of seedExam.questions) {
      const targetQ = target.questions.find((q) => q.order === seedQ.order);
      if (!targetQ) continue;
      if (targetQ.text !== seedQ.text || targetQ.imageUrl !== seedQ.imageUrl) {
        targetQ.text = seedQ.text;
        targetQ.explanation = seedQ.explanation;
        targetQ.imageUrl = seedQ.imageUrl ?? null;
        if (targetQ.choices.length === seedQ.choices.length) {
          seedQ.choices.forEach((sc, idx) => {
            targetQ.choices[idx].text = sc.text;
          });
        }
        changed = true;
      }
    }
  }

  if (!Array.isArray(state.bookmarks)) {
    state.bookmarks = [];
    changed = true;
  }
  if (!state.dailyGoals || typeof state.dailyGoals !== 'object') {
    state.dailyGoals = {};
    changed = true;
  }

  state.seedVersion = CURRENT_SEED_VERSION;
  return changed || true;
}

function loadDb(): DatabaseState {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    const initial = createInitialDb();
    saveDb(initial);
    return initial;
  }
  try {
    const raw = fs.readFileSync(DB_PATH, 'utf8');
    const parsed = JSON.parse(raw) as DatabaseState;
    if (!Array.isArray(parsed.exams) || !Array.isArray(parsed.subjects)) {
      const initial = createInitialDb();
      saveDb(initial);
      return initial;
    }
    if (migrateSeedIfNeeded(parsed)) {
      saveDb(parsed);
    }
    return parsed;
  } catch {
    const initial = createInitialDb();
    saveDb(initial);
    return initial;
  }
}

function saveDb(state: DatabaseState): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpPath = `${DB_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(state, null, 2), 'utf8');
  fs.renameSync(tmpPath, DB_PATH);
}

const db = loadDb();

function toSafeUser(user: StoredUser): SafeUser {
  return {
    id: user.id,
    username: user.username,
    fullName: user.fullName,
    email: user.email,
    phone: user.phone,
    grade: user.grade,
    role: user.role,
    createdAt: user.createdAt,
  };
}

function getSubjectName(subjectId: number): string {
  return db.subjects.find((s) => s.id === subjectId)?.name ?? 'General';
}

function toExamSummary(exam: StoredExam): ExamSummary {
  return {
    id: exam.id,
    title: exam.title,
    subjectId: exam.subjectId,
    subjectName: getSubjectName(exam.subjectId),
    grade: exam.grade,
    year: exam.year,
    durationMinutes: exam.durationMinutes,
    questionCount: exam.questions.length,
    isPremium: exam.isPremium,
    description: exam.description,
  };
}

function toExamDetail(exam: StoredExam): ExamDetail {
  return {
    ...toExamSummary(exam),
    questions: [...exam.questions]
      .sort((a, b) => a.order - b.order)
      .map((q) => ({
        id: q.id,
        order: q.order,
        text: q.text,
        imageUrl: q.imageUrl ?? null,
        // Never leak isCorrect or explanation before exam submission.
        choices: q.choices.map((c) => ({ id: c.id, text: c.text })),
      })),
  };
}

function computeCorrectCount(attempt: StoredAttempt, exam: StoredExam): number {
  let correct = 0;
  for (const ans of attempt.answers) {
    const question = exam.questions.find((q) => q.id === ans.questionId);
    const choice = question?.choices.find((c) => c.id === ans.selectedChoiceId);
    if (choice?.isCorrect) {
      correct += 1;
    }
  }
  return correct;
}

function toAttemptSummary(attempt: StoredAttempt): AttemptSummary | null {
  const exam = db.exams.find((e) => e.id === attempt.examId);
  if (!exam) return null;
  const correctAnswers =
    attempt.status === 'submitted' ? computeCorrectCount(attempt, exam) : 0;
  return {
    id: attempt.id,
    examId: exam.id,
    examTitle: exam.title,
    subjectName: getSubjectName(exam.subjectId),
    grade: exam.grade,
    year: exam.year,
    status: attempt.status,
    startedAt: attempt.startedAt,
    submittedAt: attempt.submittedAt,
    durationMinutes: exam.durationMinutes,
    totalQuestions: exam.questions.length,
    correctAnswers,
    score: attempt.score,
  };
}

function buildQuestionChoiceMap(exam: StoredExam): Map<number, Set<number>> {
  const map = new Map<number, Set<number>>();
  for (const q of exam.questions) {
    map.set(q.id, new Set(q.choices.map((c) => c.id)));
  }
  return map;
}

function finalizeAttemptIfExpired(attempt: StoredAttempt, exam: StoredExam): boolean {
  if (
    attempt.status === 'in_progress' &&
    isAttemptExpired(attempt.startedAt, exam.durationMinutes, Date.now(), 5)
  ) {
    const correct = computeCorrectCount(attempt, exam);
    attempt.score = calculateScore(correct, exam.questions.length);
    attempt.status = 'expired';
    attempt.submittedAt = new Date().toISOString();
    saveDb(db);
    return true;
  }
  return false;
}

interface AuthedRequest extends Request {
  authUser?: StoredUser;
}

function requireAuth(req: AuthedRequest, res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required. Please sign in.' });
    return;
  }
  const token = header.slice('Bearer '.length).trim();
  const payload = verifyToken(token);
  if (!payload) {
    res.status(401).json({ error: 'Your session has expired. Please sign in again.' });
    return;
  }
  const user = db.users.find((u) => u.id === payload.sub);
  if (!user) {
    res.status(401).json({ error: 'Account not found. Please sign in again.' });
    return;
  }
  req.authUser = user;
  next();
}

function requireTeacherOrAdmin(req: AuthedRequest, res: Response, next: NextFunction): void {
  requireAuth(req, res, () => {
    const role = req.authUser?.role;
    if (role !== 'teacher' && role !== 'admin') {
      res.status(403).json({ error: 'Teacher or administrator access required.' });
      return;
    }
    next();
  });
}

function getEnvAdminPasscode(): string | null {
  const raw = process.env.ADMIN_PASSCODE;
  return raw && raw.trim().length > 0 ? raw.trim() : null;
}

function verifyAdminPasscode(input: string): boolean {
  const envPasscode = getEnvAdminPasscode();
  if (envPasscode !== null) {
    const a = Buffer.from(input, 'utf8');
    const b = Buffer.from(envPasscode, 'utf8');
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  }
  if (db.adminPasscodeHash) {
    return verifyPassword(input, db.adminPasscodeHash);
  }
  return false;
}

function buildResultPayload(attempt: StoredAttempt, exam: StoredExam): AttemptResult {
  const answerMap = new Map<number, number>();
  for (const a of attempt.answers) {
    answerMap.set(a.questionId, a.selectedChoiceId);
  }

  let correctAnswers = 0;
  let unansweredQuestions = 0;

  const details: ResultQuestionDetail[] = [...exam.questions]
    .sort((a, b) => a.order - b.order)
    .map((q) => {
      const selectedChoiceId = answerMap.get(q.id) ?? null;
      const selectedChoice = q.choices.find((c) => c.id === selectedChoiceId) ?? null;
      const correctChoice = q.choices.find((c) => c.isCorrect) ?? null;
      const isAnswered = selectedChoice !== null;
      const isCorrect = selectedChoice !== null && selectedChoice.isCorrect;

      if (!isAnswered) unansweredQuestions += 1;
      if (isCorrect) correctAnswers += 1;

      return {
        questionId: q.id,
        order: q.order,
        question: q.text,
        imageUrl: q.imageUrl ?? null,
        choices: q.choices.map((c) => ({ id: c.id, text: c.text })),
        selectedChoiceId,
        correctChoiceId: correctChoice?.id ?? null,
        yourAnswer: selectedChoice?.text ?? null,
        correctAnswer: correctChoice?.text ?? null,
        isCorrect,
        isAnswered,
        explanation: q.explanation,
      };
    });

  const startedMs = Date.parse(attempt.startedAt);
  const endMs = attempt.submittedAt ? Date.parse(attempt.submittedAt) : Date.now();
  const timeUsedSeconds = Math.max(
    0,
    Math.min(exam.durationMinutes * 60, Math.round((endMs - startedMs) / 1000)),
  );

  return {
    attemptId: attempt.id,
    examId: exam.id,
    examTitle: exam.title,
    subjectName: getSubjectName(exam.subjectId),
    grade: exam.grade,
    year: exam.year,
    status: attempt.status,
    startedAt: attempt.startedAt,
    submittedAt: attempt.submittedAt,
    durationMinutes: exam.durationMinutes,
    timeUsedSeconds,
    totalQuestions: exam.questions.length,
    correctAnswers,
    unansweredQuestions,
    incorrectAnswers: exam.questions.length - correctAnswers - unansweredQuestions,
    score: attempt.score,
    answers: details,
  };
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '1mb' }));

  // Basic security headers appropriate for AI Studio iframe preview.
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Health check
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  // ---------- AUTH ROUTES ----------
  app.post('/api/auth/register', (req: Request, res: Response) => {
    const body = req.body ?? {};
    const input = {
      fullName: String(body.fullName ?? ''),
      username: String(body.username ?? ''),
      email: String(body.email ?? ''),
      phone: String(body.phone ?? ''),
      password: String(body.password ?? ''),
      confirmPassword: String(body.confirmPassword ?? body.password ?? ''),
      grade: Number(body.grade ?? 12),
    };

    const validation = validateRegistrationInput(input);
    if (!validation.valid) {
      res.status(400).json({ error: 'Please correct the highlighted fields.', errors: validation.errors });
      return;
    }

    const usernameLower = input.username.trim().toLowerCase();
    const emailLower = input.email.trim().toLowerCase();

    if (db.users.some((u) => u.username.toLowerCase() === usernameLower)) {
      res.status(409).json({
        error: 'That username is already registered.',
        errors: { username: 'That username is already registered.' },
      });
      return;
    }
    if (db.users.some((u) => u.email.toLowerCase() === emailLower)) {
      res.status(409).json({
        error: 'An account with this email already exists.',
        errors: { email: 'An account with this email already exists.' },
      });
      return;
    }

    const newUser: StoredUser = {
      id: db.nextUserId++,
      username: input.username.trim(),
      fullName: input.fullName.trim(),
      email: input.email.trim().toLowerCase(),
      phone: input.phone.trim(),
      grade: input.grade as GradeLevel,
      role: 'student',
      passwordHash: hashPassword(input.password),
      createdAt: new Date().toISOString(),
    };

    db.users.push(newUser);
    saveDb(db);

    const safeUser = toSafeUser(newUser);
    const token = signToken(safeUser);
    res.status(201).json({ user: safeUser, token });
  });

  app.post('/api/auth/login', (req: Request, res: Response) => {
    const body = req.body ?? {};
    const identifier = String(body.identifier ?? body.username ?? body.email ?? '').trim();
    const password = String(body.password ?? '');

    if (!identifier || !password) {
      res.status(400).json({ error: 'Please enter both your username or email and password.' });
      return;
    }

    const lookup = identifier.toLowerCase();
    const user = db.users.find(
      (u) => u.username.toLowerCase() === lookup || u.email.toLowerCase() === lookup,
    );

    if (!user || !verifyPassword(password, user.passwordHash)) {
      res.status(401).json({ error: 'Invalid username/email or password.' });
      return;
    }

    const safeUser = toSafeUser(user);
    const token = signToken(safeUser);
    res.json({ user: safeUser, token });
  });

  app.get('/api/auth/me', requireAuth, (req: AuthedRequest, res: Response) => {
    res.json({ user: toSafeUser(req.authUser!) });
  });

  app.patch('/api/auth/profile', requireAuth, (req: AuthedRequest, res: Response) => {
    const user = req.authUser!;
    const body = req.body ?? {};
    const fullName =
      body.fullName !== undefined ? String(body.fullName).trim() : user.fullName;
    const phone = body.phone !== undefined ? String(body.phone).trim() : user.phone;
    const grade = body.grade !== undefined ? Number(body.grade) : user.grade;

    if (fullName.length < 2) {
      res.status(400).json({ error: 'Full name must be at least 2 characters.' });
      return;
    }
    if (phone && !/^[+\d\s()-]{7,20}$/.test(phone)) {
      res.status(400).json({ error: 'Please enter a valid phone number or leave it blank.' });
      return;
    }
    if (!isValidGrade(grade)) {
      res.status(400).json({ error: 'Grade must be 6, 8, or 12.' });
      return;
    }

    user.fullName = fullName;
    user.phone = phone;
    user.grade = grade;
    saveDb(db);
    res.json({ user: toSafeUser(user) });
  });

  // Teacher / Admin setup & passcode elevation
  app.get('/api/admin/setup-status', (_req, res) => {
    const envConfigured = getEnvAdminPasscode() !== null;
    res.json({
      configured: envConfigured || db.adminClaimed,
      needsClaim: !envConfigured && !db.adminClaimed,
    });
  });

  app.post('/api/admin/claim', requireAuth, (req: AuthedRequest, res: Response) => {
    const envConfigured = getEnvAdminPasscode() !== null;
    const passcode = String(req.body?.passcode ?? '');
    if (passcode.length < 8) {
      res.status(400).json({ error: 'Passcode must be at least 8 characters.' });
      return;
    }

    const user = req.authUser!;
    if (!envConfigured && !db.adminClaimed) {
      db.adminPasscodeHash = hashPassword(passcode);
      db.adminClaimed = true;
      user.role = 'admin';
      saveDb(db);
      const safeUser = toSafeUser(user);
      res.json({
        message: 'Instructor access enabled and passcode saved.',
        user: safeUser,
        token: signToken(safeUser),
      });
      return;
    }

    if (!verifyAdminPasscode(passcode)) {
      res.status(403).json({ error: 'Invalid instructor passcode.' });
      return;
    }

    user.role = 'admin';
    saveDb(db);
    const safeUser = toSafeUser(user);
    res.json({
      message: 'Instructor access unlocked.',
      user: safeUser,
      token: signToken(safeUser),
    });
  });

  // ---------- SUBJECTS & EXAMS ----------
  app.get('/api/subjects', (_req, res) => {
    const items: Subject[] = db.subjects
      .filter((s) => s.isActive)
      .map((s) => {
        const subjectExams = db.exams.filter((e) => e.isActive && e.subjectId === s.id);
        const gradesSet = new Set<GradeLevel>();
        let questionCount = 0;
        for (const e of subjectExams) {
          gradesSet.add(e.grade);
          questionCount += e.questions.length;
        }
        return {
          id: s.id,
          name: s.name,
          description: s.description,
          isActive: s.isActive,
          examCount: subjectExams.length,
          questionCount,
          gradesAvailable: Array.from(gradesSet).sort((a, b) => a - b),
        };
      });
    res.json({ subjects: items });
  });

  app.get('/api/exams', (req, res) => {
    let list = db.exams.filter((e) => e.isActive);
    const gradeParam = req.query.grade;
    const subjectParam = req.query.subject;
    const yearParam = req.query.year;
    const searchParam = req.query.search;

    if (typeof gradeParam === 'string' && gradeParam.trim() !== '') {
      const g = Number(gradeParam);
      if (isValidGrade(g)) {
        list = list.filter((e) => e.grade === g);
      }
    }
    if (typeof subjectParam === 'string' && subjectParam.trim() !== '') {
      const sLower = subjectParam.trim().toLowerCase();
      list = list.filter((e) => getSubjectName(e.subjectId).toLowerCase() === sLower);
    }
    if (typeof yearParam === 'string' && yearParam.trim() !== '') {
      const y = Number(yearParam);
      if (Number.isInteger(y) && y > 1900 && y < 3000) {
        list = list.filter((e) => e.year === y);
      }
    }
    if (typeof searchParam === 'string' && searchParam.trim() !== '') {
      const qLower = searchParam.trim().toLowerCase();
      list = list.filter(
        (e) =>
          e.title.toLowerCase().includes(qLower) ||
          e.description.toLowerCase().includes(qLower) ||
          String(e.year).includes(qLower) ||
          getSubjectName(e.subjectId).toLowerCase().includes(qLower),
      );
    }

    res.json({
      exams: list
        .sort((a, b) => b.year - a.year || b.grade - a.grade || a.title.localeCompare(b.title))
        .map(toExamSummary),
    });
  });

  app.get('/api/exams/:id', (req, res) => {
    const id = Number(req.params.id);
    const exam = db.exams.find((e) => e.id === id && e.isActive);
    if (!exam) {
      res.status(404).json({ error: 'Exam not found.' });
      return;
    }
    res.json({ exam: toExamDetail(exam) });
  });

  // Explicit offline self-study pack (kept separate from server-graded online attempts)
  app.get('/api/exams/:id/offline-pack', (req, res) => {
    const id = Number(req.params.id);
    const exam = db.exams.find((e) => e.id === id && e.isActive);
    if (!exam) {
      res.status(404).json({ error: 'Exam not found.' });
      return;
    }
    const pack = {
      ...toExamSummary(exam),
      savedAt: new Date().toISOString(),
      questions: [...exam.questions]
        .sort((a, b) => a.order - b.order)
        .map((q) => {
          const correctChoice = q.choices.find((c) => c.isCorrect);
          return {
            id: q.id,
            order: q.order,
            text: q.text,
            imageUrl: q.imageUrl ?? null,
            explanation: q.explanation,
            correctChoiceId: correctChoice?.id ?? q.choices[0]?.id ?? 0,
            choices: q.choices.map((c) => ({ id: c.id, text: c.text })),
          };
        }),
    };
    res.json({ pack });
  });

  // Instructor exam creation
  app.post('/api/admin/exams', requireTeacherOrAdmin, (req: AuthedRequest, res: Response) => {
    const body = req.body ?? {};
    const title = String(body.title ?? '').trim();
    const description = String(body.description ?? '').trim();
    const subjectId = Number(body.subjectId);
    const grade = Number(body.grade);
    const year = Number(body.year ?? new Date().getFullYear());
    const durationMinutes = Number(body.durationMinutes ?? 15);
    const questionsRaw = Array.isArray(body.questions) ? body.questions : [];

    if (title.length < 4) {
      res.status(400).json({ error: 'Exam title must be at least 4 characters.' });
      return;
    }
    if (!db.subjects.some((s) => s.id === subjectId)) {
      res.status(400).json({ error: 'Please select a valid subject.' });
      return;
    }
    if (!isValidGrade(grade)) {
      res.status(400).json({ error: 'Grade must be 6, 8, or 12.' });
      return;
    }
    if (!Number.isFinite(durationMinutes) || durationMinutes < 5 || durationMinutes > 240) {
      res.status(400).json({ error: 'Duration must be between 5 and 240 minutes.' });
      return;
    }
    if (questionsRaw.length < 1) {
      res.status(400).json({ error: 'Add at least one question to publish this exam.' });
      return;
    }

    const storedQuestions = [];
    for (let i = 0; i < questionsRaw.length; i++) {
      const qRaw = questionsRaw[i] ?? {};
      const qText = String(qRaw.text ?? '').trim();
      const explanation = String(qRaw.explanation ?? '').trim();
      const choicesRaw = Array.isArray(qRaw.choices) ? qRaw.choices : [];
      const correctIndex = Number(qRaw.correctIndex);

      if (qText.length < 5) {
        res.status(400).json({ error: `Question ${i + 1} text is too short.` });
        return;
      }
      if (choicesRaw.length < 2 || choicesRaw.length > 6) {
        res.status(400).json({ error: `Question ${i + 1} must have 2 to 6 choices.` });
        return;
      }
      if (
        !Number.isInteger(correctIndex) ||
        correctIndex < 0 ||
        correctIndex >= choicesRaw.length
      ) {
        res.status(400).json({ error: `Question ${i + 1} must specify a valid correct choice.` });
        return;
      }

      const choices: Array<{ id: number; text: string; isCorrect: boolean }> = choicesRaw.map(
        (choiceText: unknown, cIdx: number) => ({
          id: db.nextChoiceId++,
          text: String(choiceText ?? '').trim(),
          isCorrect: cIdx === correctIndex,
        }),
      );
      if (choices.some((c) => c.text.length === 0)) {
        res.status(400).json({ error: `All choices for question ${i + 1} must be filled in.` });
        return;
      }

      const rawImage = typeof qRaw.imageUrl === 'string' ? qRaw.imageUrl.trim() : '';
      const imageUrl = rawImage && isSafeImageUrl(rawImage) ? rawImage : null;

      storedQuestions.push({
        id: db.nextQuestionId++,
        order: i + 1,
        text: qText,
        explanation,
        imageUrl,
        choices,
      });
    }

    const newExam: StoredExam = {
      id: db.nextExamId++,
      title,
      subjectId,
      grade,
      year: Number.isFinite(year) && year > 1900 && year < 3000 ? Math.floor(year) : 2017,
      durationMinutes,
      isPremium: false,
      isActive: true,
      description: description || `${getSubjectName(subjectId)} mock examination for Grade ${grade}.`,
      createdAt: new Date().toISOString(),
      questions: storedQuestions,
    };

    db.exams.push(newExam);
    saveDb(db);
    res.status(201).json({ exam: toExamSummary(newExam) });
  });

  // Admin: list all exams with attempt/score statistics
  app.get('/api/admin/exams', requireTeacherOrAdmin, (_req: AuthedRequest, res: Response) => {
    const items: AdminExamSummary[] = [...db.exams]
      .sort((a, b) => b.year - a.year || b.grade - a.grade || a.title.localeCompare(b.title))
      .map((exam) => {
        const examAttempts = db.attempts.filter((a) => a.examId === exam.id);
        const finalized = examAttempts.filter((a) => a.status === 'submitted' || a.status === 'expired');
        const averageScore =
          finalized.length > 0
            ? Math.round((finalized.reduce((sum, a) => sum + a.score, 0) / finalized.length) * 10) / 10
            : 0;
        const passRate =
          finalized.length > 0
            ? Math.round((finalized.filter((a) => a.score >= 50).length / finalized.length) * 100)
            : 0;
        return {
          ...toExamSummary(exam),
          attemptsCount: examAttempts.length,
          submittedCount: finalized.length,
          averageScore,
          passRate,
        };
      });
    res.json({ exams: items });
  });

  // Admin: get single exam with full questions, correct answers, and explanations
  app.get('/api/admin/exams/:id', requireTeacherOrAdmin, (req: AuthedRequest, res: Response) => {
    const id = Number(req.params.id);
    const exam = db.exams.find((e) => e.id === id);
    if (!exam) {
      res.status(404).json({ error: 'Exam not found.' });
      return;
    }
    const detail: AdminExamDetail = {
      ...toExamSummary(exam),
      questions: [...exam.questions]
        .sort((a, b) => a.order - b.order)
        .map((q) => {
          const correctIdx = Math.max(0, q.choices.findIndex((c) => c.isCorrect));
          return {
            id: q.id,
            order: q.order,
            text: q.text,
            explanation: q.explanation,
            imageUrl: q.imageUrl ?? null,
            choices: q.choices.map((c) => c.text),
            correctIndex: correctIdx,
          };
        }),
    };
    res.json({ exam: detail });
  });

  // Admin: update exam metadata and full question list
  app.put('/api/admin/exams/:id', requireTeacherOrAdmin, (req: AuthedRequest, res: Response) => {
    const id = Number(req.params.id);
    const exam = db.exams.find((e) => e.id === id);
    if (!exam) {
      res.status(404).json({ error: 'Exam not found.' });
      return;
    }

    const body = req.body ?? {};
    const title = String(body.title ?? exam.title).trim();
    const description = String(body.description ?? exam.description).trim();
    const subjectId = body.subjectId !== undefined ? Number(body.subjectId) : exam.subjectId;
    const grade = body.grade !== undefined ? Number(body.grade) : exam.grade;
    const year = body.year !== undefined ? Number(body.year) : exam.year;
    const durationMinutes =
      body.durationMinutes !== undefined ? Number(body.durationMinutes) : exam.durationMinutes;
    const questionsRaw = Array.isArray(body.questions) ? body.questions : null;

    if (title.length < 4) {
      res.status(400).json({ error: 'Exam title must be at least 4 characters.' });
      return;
    }
    if (!db.subjects.some((s) => s.id === subjectId)) {
      res.status(400).json({ error: 'Please select a valid subject.' });
      return;
    }
    if (!isValidGrade(grade)) {
      res.status(400).json({ error: 'Grade must be 6, 8, or 12.' });
      return;
    }
    if (!Number.isFinite(year) || year < 1900 || year > 3000) {
      res.status(400).json({ error: 'Please provide a valid exam year.' });
      return;
    }
    if (!Number.isFinite(durationMinutes) || durationMinutes < 5 || durationMinutes > 240) {
      res.status(400).json({ error: 'Duration must be between 5 and 240 minutes.' });
      return;
    }

    if (questionsRaw !== null) {
      if (questionsRaw.length < 1) {
        res.status(400).json({ error: 'An exam must contain at least one question.' });
        return;
      }

      const existingMap = new Map(exam.questions.map((q) => [q.id, q]));
      const nextQuestions = [];

      for (let i = 0; i < questionsRaw.length; i++) {
        const qRaw = questionsRaw[i] ?? {};
        const qText = String(qRaw.text ?? '').trim();
        const explanation = String(qRaw.explanation ?? '').trim();
        const choicesRaw = Array.isArray(qRaw.choices) ? qRaw.choices : [];
        const correctIndex = Number(qRaw.correctIndex);

        if (qText.length < 5) {
          res.status(400).json({ error: `Question ${i + 1} text is too short.` });
          return;
        }
        if (choicesRaw.length < 2 || choicesRaw.length > 6) {
          res.status(400).json({ error: `Question ${i + 1} must have 2 to 6 choices.` });
          return;
        }
        if (
          !Number.isInteger(correctIndex) ||
          correctIndex < 0 ||
          correctIndex >= choicesRaw.length
        ) {
          res.status(400).json({ error: `Question ${i + 1} must specify a valid correct choice.` });
          return;
        }

        const existingQ =
          typeof qRaw.id === 'number' ? existingMap.get(qRaw.id) : undefined;
        const choices: Array<{ id: number; text: string; isCorrect: boolean }> = choicesRaw.map(
          (choiceText: unknown, cIdx: number) => ({
            id: existingQ?.choices[cIdx]?.id ?? db.nextChoiceId++,
            text: String(choiceText ?? '').trim(),
            isCorrect: cIdx === correctIndex,
          }),
        );
        if (choices.some((c) => c.text.length === 0)) {
          res.status(400).json({ error: `All choices for question ${i + 1} must be filled in.` });
          return;
        }

        const rawImage = typeof qRaw.imageUrl === 'string' ? qRaw.imageUrl.trim() : '';
        const imageUrl =
          qRaw.imageUrl === undefined
            ? existingQ?.imageUrl ?? null
            : rawImage && isSafeImageUrl(rawImage)
              ? rawImage
              : null;

        nextQuestions.push({
          id: existingQ?.id ?? db.nextQuestionId++,
          order: i + 1,
          text: qText,
          explanation,
          imageUrl,
          choices,
        });
      }
      exam.questions = nextQuestions;
    }

    exam.title = title;
    exam.description =
      description || `${getSubjectName(subjectId)} mock examination for Grade ${grade}.`;
    exam.subjectId = subjectId;
    exam.grade = grade;
    exam.year = Math.floor(year);
    exam.durationMinutes = durationMinutes;

    saveDb(db);
    res.json({ exam: toExamSummary(exam) });
  });

  // Admin: delete exam and prune orphaned attempts
  app.delete('/api/admin/exams/:id', requireTeacherOrAdmin, (req: AuthedRequest, res: Response) => {
    const id = Number(req.params.id);
    const idx = db.exams.findIndex((e) => e.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Exam not found.' });
      return;
    }
    const [removed] = db.exams.splice(idx, 1);
    db.attempts = db.attempts.filter((a) => a.examId !== id);
    saveDb(db);
    res.json({ message: 'Exam deleted.', deletedId: removed.id });
  });

  // Admin: append bulk imported questions to an existing exam
  app.post(
    '/api/admin/exams/:id/questions/bulk',
    requireTeacherOrAdmin,
    (req: AuthedRequest, res: Response) => {
      const id = Number(req.params.id);
      const exam = db.exams.find((e) => e.id === id);
      if (!exam) {
        res.status(404).json({ error: 'Exam not found.' });
        return;
      }

      const questionsRaw = Array.isArray(req.body?.questions) ? req.body.questions : [];
      if (questionsRaw.length === 0) {
        res.status(400).json({ error: 'Provide at least one question to import.' });
        return;
      }
      if (questionsRaw.length > 200) {
        res.status(400).json({ error: 'Maximum 200 questions per bulk import batch.' });
        return;
      }

      const nextOrderStart = exam.questions.reduce((max, q) => Math.max(max, q.order), 0) + 1;
      const toAppend = [];

      for (let i = 0; i < questionsRaw.length; i++) {
        const qRaw = questionsRaw[i] ?? {};
        const qText = String(qRaw.text ?? '').trim();
        const explanation = String(qRaw.explanation ?? '').trim();
        const choicesRaw = Array.isArray(qRaw.choices) ? qRaw.choices : [];
        const correctIndex = Number(qRaw.correctIndex);

        if (qText.length < 5) {
          res.status(400).json({ error: `Imported row ${i + 1}: question text is too short.` });
          return;
        }
        if (choicesRaw.length < 2 || choicesRaw.length > 6) {
          res.status(400).json({ error: `Imported row ${i + 1}: must have 2 to 6 choices.` });
          return;
        }
        if (
          !Number.isInteger(correctIndex) ||
          correctIndex < 0 ||
          correctIndex >= choicesRaw.length
        ) {
          res.status(400).json({ error: `Imported row ${i + 1}: invalid correct choice index.` });
          return;
        }

        const choices: Array<{ id: number; text: string; isCorrect: boolean }> = choicesRaw.map(
          (choiceText: unknown, cIdx: number) => ({
            id: db.nextChoiceId++,
            text: String(choiceText ?? '').trim(),
            isCorrect: cIdx === correctIndex,
          }),
        );
        if (choices.some((c) => c.text.length === 0)) {
          res.status(400).json({ error: `Imported row ${i + 1}: empty choice text.` });
          return;
        }

        const rawImage = typeof qRaw.imageUrl === 'string' ? qRaw.imageUrl.trim() : '';
        const imageUrl = rawImage && isSafeImageUrl(rawImage) ? rawImage : null;

        toAppend.push({
          id: db.nextQuestionId++,
          order: nextOrderStart + i,
          text: qText,
          explanation,
          imageUrl,
          choices,
        });
      }

      exam.questions.push(...toAppend);
      saveDb(db);
      res.status(201).json({
        message: `Imported ${toAppend.length} questions.`,
        addedCount: toAppend.length,
        exam: toExamSummary(exam),
      });
    },
  );

  // Admin: student & exam performance analytics (strictly safe user fields)
  app.get('/api/admin/analytics', requireTeacherOrAdmin, (_req: AuthedRequest, res: Response) => {
    const finalizedAll = db.attempts.filter(
      (a) => a.status === 'submitted' || a.status === 'expired',
    );
    const totalQuestions = db.exams.reduce((sum, e) => sum + e.questions.length, 0);
    const platformAverageScore =
      finalizedAll.length > 0
        ? Math.round(
            (finalizedAll.reduce((sum, a) => sum + a.score, 0) / finalizedAll.length) * 10,
          ) / 10
        : 0;
    const highestScore =
      finalizedAll.length > 0 ? Math.max(...finalizedAll.map((a) => a.score)) : 0;
    const passRate =
      finalizedAll.length > 0
        ? Math.round((finalizedAll.filter((a) => a.score >= 50).length / finalizedAll.length) * 100)
        : 0;

    const examPerformance: AdminExamPerformance[] = [...db.exams]
      .map((exam) => {
        const finalized = finalizedAll.filter((a) => a.examId === exam.id);
        const scores = finalized.map((a) => a.score);
        const avg =
          scores.length > 0
            ? Math.round((scores.reduce((s, v) => s + v, 0) / scores.length) * 10) / 10
            : 0;
        const pass =
          scores.length > 0
            ? Math.round((scores.filter((s) => s >= 50).length / scores.length) * 100)
            : 0;
        return {
          examId: exam.id,
          title: exam.title,
          subjectName: getSubjectName(exam.subjectId),
          grade: exam.grade,
          year: exam.year,
          questionCount: exam.questions.length,
          submittedCount: scores.length,
          averageScore: avg,
          highestScore: scores.length > 0 ? Math.max(...scores) : 0,
          lowestScore: scores.length > 0 ? Math.min(...scores) : 0,
          passRate: pass,
        };
      })
      .sort((a, b) => b.submittedCount - a.submittedCount || b.year - a.year || a.title.localeCompare(b.title));

    const students = db.users.filter((u) => u.role === 'student' || db.attempts.some((a) => a.studentId === u.id));
    const studentPerformance: AdminStudentPerformance[] = students
      .map((u) => {
        const uAttempts = db.attempts.filter((a) => a.studentId === u.id);
        const uFinal = uAttempts.filter((a) => a.status === 'submitted' || a.status === 'expired');
        const scores = uFinal.map((a) => a.score);
        const avg =
          scores.length > 0
            ? Math.round((scores.reduce((s, v) => s + v, 0) / scores.length) * 10) / 10
            : 0;
        const subjectMap = new Map<string, number[]>();
        for (const a of uFinal) {
          const exam = db.exams.find((e) => e.id === a.examId);
          if (!exam) continue;
          const sName = getSubjectName(exam.subjectId);
          const arr = subjectMap.get(sName) ?? [];
          arr.push(a.score);
          subjectMap.set(sName, arr);
        }
        const weakSubjects = Array.from(subjectMap.entries())
          .filter(([, arr]) => arr.reduce((s, v) => s + v, 0) / arr.length < 70)
          .map(([name]) => name);
        const lastAttempt = [...uAttempts].sort(
          (a, b) =>
            Date.parse(b.submittedAt ?? b.startedAt) - Date.parse(a.submittedAt ?? a.startedAt),
        )[0];

        return {
          studentId: u.id,
          fullName: u.fullName,
          username: u.username,
          grade: u.grade,
          attemptsCount: uAttempts.length,
          submittedCount: uFinal.length,
          averageScore: avg,
          bestScore: scores.length > 0 ? Math.max(...scores) : 0,
          weakSubjects,
          lastActivityAt: lastAttempt ? lastAttempt.submittedAt ?? lastAttempt.startedAt : null,
        };
      })
      .sort((a, b) => b.submittedCount - a.submittedCount || b.averageScore - a.averageScore);

    const recentSubmissions: AdminRecentSubmission[] = [...finalizedAll]
      .sort(
        (a, b) =>
          Date.parse(b.submittedAt ?? b.startedAt) - Date.parse(a.submittedAt ?? a.startedAt),
      )
      .slice(0, 20)
      .map((a) => {
        const student = db.users.find((u) => u.id === a.studentId);
        const exam = db.exams.find((e) => e.id === a.examId);
        return {
          attemptId: a.id,
          studentName: student?.fullName ?? 'Student',
          username: student?.username ?? 'unknown',
          examTitle: exam?.title ?? 'Exam',
          subjectName: exam ? getSubjectName(exam.subjectId) : 'General',
          grade: exam?.grade ?? 12,
          year: exam?.year ?? 2017,
          status: a.status,
          score: a.score,
          submittedAt: a.submittedAt,
        };
      });

    const payload: AdminAnalyticsData = {
      totalStudents: db.users.filter((u) => u.role === 'student').length,
      totalExams: db.exams.length,
      totalQuestions,
      totalSubmissions: finalizedAll.length,
      platformAverageScore,
      highestScore,
      passRate,
      examPerformance,
      studentPerformance,
      recentSubmissions,
    };

    res.json({ analytics: payload });
  });

  // ---------- ATTEMPTS ----------
  app.post(
    '/api/attempts/exams/:examId/start',
    requireAuth,
    (req: AuthedRequest, res: Response) => {
      const examId = Number(req.params.examId);
      const exam = db.exams.find((e) => e.id === examId && e.isActive);
      if (!exam) {
        res.status(404).json({ error: 'Exam not found.' });
        return;
      }

      const attempt: StoredAttempt = {
        id: db.nextAttemptId++,
        studentId: req.authUser!.id,
        examId: exam.id,
        startedAt: new Date().toISOString(),
        submittedAt: null,
        score: 0,
        status: 'in_progress',
        answers: [],
      };
      db.attempts.push(attempt);
      saveDb(db);

      const summary = toAttemptSummary(attempt)!;
      res.status(201).json({
        attempt: summary,
        remainingSeconds: computeRemainingSeconds(attempt.startedAt, exam.durationMinutes),
        answers: [],
        exam: toExamDetail(exam),
      });
    },
  );

  app.get('/api/attempts/:attemptId', requireAuth, (req: AuthedRequest, res: Response) => {
    const attemptId = Number(req.params.attemptId);
    const attempt = db.attempts.find(
      (a) => a.id === attemptId && a.studentId === req.authUser!.id,
    );
    if (!attempt) {
      res.status(404).json({ error: 'Attempt not found.' });
      return;
    }
    const exam = db.exams.find((e) => e.id === attempt.examId);
    if (!exam) {
      res.status(404).json({ error: 'Associated exam not found.' });
      return;
    }

    finalizeAttemptIfExpired(attempt, exam);

    res.json({
      attempt: toAttemptSummary(attempt)!,
      remainingSeconds:
        attempt.status === 'in_progress'
          ? computeRemainingSeconds(attempt.startedAt, exam.durationMinutes)
          : 0,
      answers: attempt.answers.map((a) => ({
        questionId: a.questionId,
        selectedChoiceId: a.selectedChoiceId,
      })),
      exam: toExamDetail(exam),
    });
  });

  app.post(
    '/api/attempts/:attemptId/answers',
    requireAuth,
    (req: AuthedRequest, res: Response) => {
      const attemptId = Number(req.params.attemptId);
      const attempt = db.attempts.find(
        (a) => a.id === attemptId && a.studentId === req.authUser!.id,
      );
      if (!attempt) {
        res.status(404).json({ error: 'Attempt not found.' });
        return;
      }
      const exam = db.exams.find((e) => e.id === attempt.examId);
      if (!exam) {
        res.status(404).json({ error: 'Exam not found.' });
        return;
      }
      if (attempt.status !== 'in_progress') {
        res.status(400).json({ error: 'This exam attempt is no longer in progress.' });
        return;
      }
      if (finalizeAttemptIfExpired(attempt, exam)) {
        res.status(400).json({ error: 'Exam time has expired.' });
        return;
      }

      const questionId = Number(req.body?.questionId ?? req.body?.question);
      const selectedChoiceId = Number(req.body?.selectedChoiceId ?? req.body?.selected_choice);
      const validation = validateExamSubmission(
        [{ questionId, selectedChoiceId }],
        buildQuestionChoiceMap(exam),
      );
      if (!validation.valid) {
        res.status(400).json({ error: validation.error });
        return;
      }

      const existing = attempt.answers.find((a) => a.questionId === questionId);
      const nowIso = new Date().toISOString();
      if (existing) {
        existing.selectedChoiceId = selectedChoiceId;
        existing.selectedAt = nowIso;
      } else {
        attempt.answers.push({ questionId, selectedChoiceId, selectedAt: nowIso });
      }
      saveDb(db);

      res.status(existing ? 200 : 201).json({
        message: 'Answer saved.',
        answer: { questionId, selectedChoiceId },
        remainingSeconds: computeRemainingSeconds(attempt.startedAt, exam.durationMinutes),
      });
    },
  );

  app.post(
    '/api/attempts/:attemptId/submit',
    requireAuth,
    (req: AuthedRequest, res: Response) => {
      const attemptId = Number(req.params.attemptId);
      const attempt = db.attempts.find(
        (a) => a.id === attemptId && a.studentId === req.authUser!.id,
      );
      if (!attempt) {
        res.status(404).json({ error: 'Attempt not found.' });
        return;
      }
      const exam = db.exams.find((e) => e.id === attempt.examId);
      if (!exam) {
        res.status(404).json({ error: 'Exam not found.' });
        return;
      }
      if (attempt.status !== 'in_progress') {
        res.status(400).json({ error: 'This attempt has already been finalized.' });
        return;
      }

      const expired = isAttemptExpired(attempt.startedAt, exam.durationMinutes, Date.now(), 5);
      const incomingRaw = req.body?.answers;
      if (Array.isArray(incomingRaw) && incomingRaw.length > 0 && !expired) {
        const normalized: AttemptAnswerInput[] = incomingRaw.map(
          (item: Record<string, unknown>) => ({
            questionId: Number(item?.questionId ?? item?.question),
            selectedChoiceId: Number(item?.selectedChoiceId ?? item?.selected_choice),
          }),
        );
        const validation = validateExamSubmission(normalized, buildQuestionChoiceMap(exam));
        if (!validation.valid) {
          res.status(400).json({ error: validation.error });
          return;
        }
        const nowIso = new Date().toISOString();
        for (const item of normalized) {
          const existing = attempt.answers.find((a) => a.questionId === item.questionId);
          if (existing) {
            existing.selectedChoiceId = item.selectedChoiceId;
            existing.selectedAt = nowIso;
          } else {
            attempt.answers.push({
              questionId: item.questionId,
              selectedChoiceId: item.selectedChoiceId,
              selectedAt: nowIso,
            });
          }
        }
      }

      const correctAnswers = computeCorrectCount(attempt, exam);
      attempt.score = calculateScore(correctAnswers, exam.questions.length);
      attempt.status = expired ? 'expired' : 'submitted';
      attempt.submittedAt = new Date().toISOString();
      saveDb(db);

      res.json({
        message: expired
          ? 'Time expired. Your saved answers were graded automatically.'
          : 'Exam submitted successfully.',
        result: buildResultPayload(attempt, exam),
      });
    },
  );

  app.get(
    '/api/attempts/:attemptId/result',
    requireAuth,
    (req: AuthedRequest, res: Response) => {
      const attemptId = Number(req.params.attemptId);
      const attempt = db.attempts.find(
        (a) => a.id === attemptId && a.studentId === req.authUser!.id,
      );
      if (!attempt) {
        res.status(404).json({ error: 'Attempt not found.' });
        return;
      }
      if (attempt.status === 'in_progress') {
        res.status(400).json({ error: 'Submit the exam before viewing detailed results.' });
        return;
      }
      const exam = db.exams.find((e) => e.id === attempt.examId);
      if (!exam) {
        res.status(404).json({ error: 'Exam not found.' });
        return;
      }

      res.json({ result: buildResultPayload(attempt, exam) });
    },
  );

  // ---------- DASHBOARD ----------
  app.get('/api/dashboard', requireAuth, (req: AuthedRequest, res: Response) => {
    const userAttempts = db.attempts.filter((a) => a.studentId === req.authUser!.id);
    for (const attempt of userAttempts) {
      const exam = db.exams.find((e) => e.id === attempt.examId);
      if (exam) {
        finalizeAttemptIfExpired(attempt, exam);
      }
    }

    const summaries = userAttempts
      .map(toAttemptSummary)
      .filter((item): item is AttemptSummary => item !== null);
    const examsById = new Map<number, ExamSummary>(
      db.exams.map((e) => [e.id, toExamSummary(e)]),
    );
    const subjectsById = new Map<number, Subject>(
      db.subjects.map((s) => [s.id, s]),
    );

    res.json({
      dashboard: computeDashboardMetrics(summaries, examsById, subjectsById),
    });
  });

  // ---------- STUDY STREAK, DAILY GOAL, BOOKMARKS & WRONG-ANSWER RETRY ----------
  function findQuestionWithExam(questionId: number): { exam: StoredExam; question: StoredExam['questions'][number] } | null {
    for (const exam of db.exams) {
      const question = exam.questions.find((q) => q.id === questionId);
      if (question) {
        return { exam, question };
      }
    }
    return null;
  }

  function getUserBookmarks(userId: number): StoredBookmark[] {
    return (db.bookmarks ?? []).filter((b) => b.userId === userId);
  }

  function getUserWrongQuestionEntries(userId: number): Array<{
    exam: StoredExam;
    question: StoredExam['questions'][number];
    selectedChoiceId: number;
    submittedAt: string;
  }> {
    const finalizedAttempts = db.attempts
      .filter((a) => a.studentId === userId && a.status !== 'in_progress')
      .sort((a, b) => {
        const aTime = Date.parse(a.submittedAt ?? a.startedAt) || 0;
        const bTime = Date.parse(b.submittedAt ?? b.startedAt) || 0;
        return bTime - aTime;
      });

    const latestByQuestion = new Map<
      number,
      {
        exam: StoredExam;
        question: StoredExam['questions'][number];
        selectedChoiceId: number;
        isCorrect: boolean;
        submittedAt: string;
      }
    >();

    for (const attempt of finalizedAttempts) {
      const exam = db.exams.find((e) => e.id === attempt.examId);
      if (!exam) continue;
      for (const ans of attempt.answers) {
        if (latestByQuestion.has(ans.questionId)) continue;
        const question = exam.questions.find((q) => q.id === ans.questionId);
        if (!question) continue;
        const chosen = question.choices.find((c) => c.id === ans.selectedChoiceId);
        latestByQuestion.set(ans.questionId, {
          exam,
          question,
          selectedChoiceId: ans.selectedChoiceId,
          isCorrect: Boolean(chosen?.isCorrect),
          submittedAt: attempt.submittedAt ?? attempt.startedAt,
        });
      }
    }

    return Array.from(latestByQuestion.values())
      .filter((entry) => !entry.isCorrect)
      .map(({ exam, question, selectedChoiceId, submittedAt }) => ({
        exam,
        question,
        selectedChoiceId,
        submittedAt,
      }));
  }

  function toStudyQuestionItem(
    exam: StoredExam,
    question: StoredExam['questions'][number],
    bookmarkedIds: Set<number>,
    extra?: { yourLastChoiceId?: number | null; savedAt?: string },
  ): StudyQuestionItem | null {
    const correctChoice = question.choices.find((c) => c.isCorrect);
    if (!correctChoice) return null;
    const subject = db.subjects.find((s) => s.id === exam.subjectId);
    return {
      examId: exam.id,
      examTitle: exam.title,
      subjectName: subject?.name ?? 'General',
      grade: exam.grade,
      year: exam.year,
      questionId: question.id,
      order: question.order,
      text: question.text,
      imageUrl: question.imageUrl && isSafeImageUrl(question.imageUrl) ? question.imageUrl : null,
      explanation: question.explanation,
      choices: question.choices.map((c) => ({ id: c.id, text: c.text })),
      correctChoiceId: correctChoice.id,
      yourLastChoiceId: extra?.yourLastChoiceId ?? null,
      isBookmarked: bookmarkedIds.has(question.id),
      savedAt: extra?.savedAt,
    };
  }

  app.get('/api/study/overview', requireAuth, (req: AuthedRequest, res: Response) => {
    const userId = req.authUser!.id;
    const userAttempts = db.attempts.filter((a) => a.studentId === userId);
    for (const attempt of userAttempts) {
      const exam = db.exams.find((e) => e.id === attempt.examId);
      if (exam) {
        finalizeAttemptIfExpired(attempt, exam);
      }
    }

    const nowIso = new Date().toISOString();
    const todayKey = nowIso.slice(0, 10);
    const activityTimestamps: string[] = [];
    const todayQuestionIds = new Set<number>();

    for (const attempt of userAttempts) {
      const ts = attempt.submittedAt ?? attempt.startedAt;
      if (ts && attempt.answers.length > 0) {
        activityTimestamps.push(ts);
      }
      for (const ans of attempt.answers) {
        const ansDate = (ans.selectedAt ?? ts ?? '').slice(0, 10);
        if (ansDate === todayKey) {
          todayQuestionIds.add(ans.questionId);
        }
      }
    }

    const todayCustomCount = (db.studyActivity ?? [])
      .filter((entry) => entry.userId === userId)
      .reduce((sum, entry) => {
        if (entry.timestamp) {
          activityTimestamps.push(entry.timestamp);
        }
        return entry.date === todayKey ? sum + Math.max(0, entry.questionCount) : sum;
      }, 0);

    const streak = computeStudyStreak(activityTimestamps, nowIso);
    const userBookmarks = getUserBookmarks(userId).filter((b) =>
      findQuestionWithExam(b.questionId) !== null,
    );
    const wrongEntries = getUserWrongQuestionEntries(userId);
    const dailyGoal = Math.max(5, Math.min(100, db.dailyGoals?.[userId] ?? 10));

    const overview: StudyOverviewData = {
      currentStreak: streak.currentStreak,
      longestStreak: streak.longestStreak,
      studiedToday: streak.studiedToday,
      questionsToday: todayQuestionIds.size + todayCustomCount,
      dailyGoal,
      activeDaysLast7: streak.activeDaysLast7,
      bookmarkedCount: userBookmarks.length,
      wrongQuestionsCount: wrongEntries.length,
      bookmarkedQuestionIds: userBookmarks.map((b) => b.questionId),
    };

    res.json({ overview });
  });

  app.put('/api/study/daily-goal', requireAuth, (req: AuthedRequest, res: Response) => {
    const rawGoal = Number(req.body?.dailyGoal);
    if (!Number.isInteger(rawGoal) || rawGoal < 5 || rawGoal > 100) {
      res.status(400).json({ error: 'Daily goal must be a whole number between 5 and 100.' });
      return;
    }
    if (!db.dailyGoals) {
      db.dailyGoals = {};
    }
    db.dailyGoals[req.authUser!.id] = rawGoal;
    saveDb(db);
    res.json({ dailyGoal: rawGoal });
  });

  app.get('/api/study/bookmarks', requireAuth, (req: AuthedRequest, res: Response) => {
    const userId = req.authUser!.id;
    const bookmarks = getUserBookmarks(userId).sort(
      (a, b) => (Date.parse(b.createdAt) || 0) - (Date.parse(a.createdAt) || 0),
    );
    const bookmarkedIds = new Set(bookmarks.map((b) => b.questionId));
    const items: StudyQuestionItem[] = [];

    for (const bookmark of bookmarks) {
      const found = findQuestionWithExam(bookmark.questionId);
      if (!found) continue;
      const item = toStudyQuestionItem(found.exam, found.question, bookmarkedIds, {
        savedAt: bookmark.createdAt,
      });
      if (item) items.push(item);
    }

    res.json({ items });
  });

  app.post('/api/study/bookmarks', requireAuth, (req: AuthedRequest, res: Response) => {
    const userId = req.authUser!.id;
    const examId = Number(req.body?.examId);
    const questionId = Number(req.body?.questionId);

    const exam = db.exams.find((e) => e.id === examId);
    const question = exam?.questions.find((q) => q.id === questionId);
    if (!exam || !question) {
      res.status(404).json({ error: 'Question not found.' });
      return;
    }

    if (!db.bookmarks) {
      db.bookmarks = [];
    }
    const existingIdx = db.bookmarks.findIndex(
      (b) => b.userId === userId && b.questionId === questionId,
    );
    let bookmarked = false;
    if (existingIdx >= 0) {
      db.bookmarks.splice(existingIdx, 1);
      bookmarked = false;
    } else {
      db.bookmarks.push({
        userId,
        examId: exam.id,
        questionId: question.id,
        createdAt: new Date().toISOString(),
      });
      bookmarked = true;
    }
    saveDb(db);

    const bookmarkedCount = getUserBookmarks(userId).filter(
      (b) => findQuestionWithExam(b.questionId) !== null,
    ).length;

    res.json({ bookmarked, bookmarkedCount, questionId });
  });

  app.delete('/api/study/bookmarks/:questionId', requireAuth, (req: AuthedRequest, res: Response) => {
    const userId = req.authUser!.id;
    const questionId = Number(req.params.questionId);
    if (!db.bookmarks) {
      db.bookmarks = [];
    }
    db.bookmarks = db.bookmarks.filter(
      (b) => !(b.userId === userId && b.questionId === questionId),
    );
    saveDb(db);
    const bookmarkedCount = getUserBookmarks(userId).filter(
      (b) => findQuestionWithExam(b.questionId) !== null,
    ).length;
    res.json({ bookmarked: false, bookmarkedCount, questionId });
  });

  app.get('/api/study/wrong-answers', requireAuth, (req: AuthedRequest, res: Response) => {
    const userId = req.authUser!.id;
    const bookmarkedIds = new Set(getUserBookmarks(userId).map((b) => b.questionId));
    const wrongEntries = getUserWrongQuestionEntries(userId);
    const items: StudyQuestionItem[] = [];

    for (const entry of wrongEntries) {
      const item = toStudyQuestionItem(entry.exam, entry.question, bookmarkedIds, {
        yourLastChoiceId: entry.selectedChoiceId,
        savedAt: entry.submittedAt,
      });
      if (item) items.push(item);
    }

    res.json({ items });
  });

  app.get('/api/study/custom-quiz/meta', (_req: Request, res: Response) => {
    const grades: GradeLevel[] = [6, 8, 12];
    const subjectsByGrade: Record<
      GradeLevel,
      Array<{ subjectId: number; subjectName: string; questionCount: number }>
    > = { 6: [], 8: [], 12: [] };
    const yearsByGrade: Record<GradeLevel, number[]> = { 6: [], 8: [], 12: [] };

    for (const grade of grades) {
      const gradeExams = db.exams.filter((e) => e.grade === grade);
      const subjectMap = new Map<number, { subjectId: number; subjectName: string; questionCount: number }>();
      const yearSet = new Set<number>();

      for (const exam of gradeExams) {
        yearSet.add(exam.year);
        const subject = db.subjects.find((s) => s.id === exam.subjectId);
        const subjectName = subject?.name ?? 'General';
        const existing = subjectMap.get(exam.subjectId);
        if (existing) {
          existing.questionCount += exam.questions.length;
        } else {
          subjectMap.set(exam.subjectId, {
            subjectId: exam.subjectId,
            subjectName,
            questionCount: exam.questions.length,
          });
        }
      }

      subjectsByGrade[grade] = Array.from(subjectMap.values()).sort((a, b) =>
        a.subjectName.localeCompare(b.subjectName),
      );
      yearsByGrade[grade] = Array.from(yearSet).sort((a, b) => b - a);
    }

    res.json({ grades, subjectsByGrade, yearsByGrade });
  });

  app.post('/api/study/custom-quiz', requireAuth, (req: AuthedRequest, res: Response) => {
    const gradeRaw = Number(req.body?.grade);
    if (!isValidGrade(gradeRaw)) {
      res.status(400).json({ error: 'Please select Grade 6, Grade 8, or Grade 12.' });
      return;
    }
    const rawSubjects = Array.isArray(req.body?.subjectIds) ? req.body.subjectIds : [];
    const subjectIds = rawSubjects
      .map((id: unknown) => Number(id))
      .filter((id: number) => Number.isInteger(id) && id > 0);
    const rawYears = Array.isArray(req.body?.years) ? req.body.years : [];
    const years = rawYears
      .map((y: unknown) => Number(y))
      .filter((y: number) => Number.isInteger(y) && y >= 2000 && y <= 2100);
    const questionCountRaw = Number(req.body?.questionCount ?? 10);
    const questionCount = Number.isFinite(questionCountRaw)
      ? Math.max(1, Math.min(30, Math.floor(questionCountRaw)))
      : 10;
    const mode = req.body?.mode === 'timed' ? 'timed' : 'practice';

    const userId = req.authUser!.id;
    const bookmarkedIds = new Set(getUserBookmarks(userId).map((b) => b.questionId));
    const pool: Array<CustomQuizCandidate & { isBookmarked: boolean }> = [];

    for (const exam of db.exams) {
      const subject = db.subjects.find((s) => s.id === exam.subjectId);
      const subjectName = subject?.name ?? 'General';
      for (const question of exam.questions) {
        const correctChoice = question.choices.find((c) => c.isCorrect);
        if (!correctChoice) continue;
        pool.push({
          examId: exam.id,
          examTitle: exam.title,
          subjectId: exam.subjectId,
          subjectName,
          grade: exam.grade,
          year: exam.year,
          questionId: question.id,
          order: question.order,
          text: question.text,
          imageUrl:
            question.imageUrl && isSafeImageUrl(question.imageUrl)
              ? question.imageUrl
              : null,
          explanation: question.explanation,
          choices: question.choices.map((c) => ({ id: c.id, text: c.text })),
          correctChoiceId: correctChoice.id,
          isBookmarked: bookmarkedIds.has(question.id),
        });
      }
    }

    const { items, totalAvailable } = selectCustomQuizItems(pool, {
      grade: gradeRaw,
      subjectIds,
      years,
      questionCount,
      mode,
    });

    if (items.length === 0) {
      res.status(404).json({
        error: 'No questions match your selected grade, subjects, and years.',
      });
      return;
    }

    const durationMinutes = computeCustomQuizDurationMinutes(items.length, 2);
    const responseItems: StudyQuestionItem[] = items.map((item, idx) => ({
      examId: item.examId,
      examTitle: item.examTitle,
      subjectName: item.subjectName,
      grade: item.grade,
      year: item.year,
      questionId: item.questionId,
      order: idx + 1,
      text: item.text,
      imageUrl: item.imageUrl ?? null,
      explanation: item.explanation,
      choices: item.choices,
      correctChoiceId: item.correctChoiceId,
      isBookmarked: item.isBookmarked,
    }));

    res.json({
      items: responseItems,
      durationMinutes,
      totalAvailable,
      mode,
    });
  });

  app.post('/api/study/custom-quiz/complete', requireAuth, (req: AuthedRequest, res: Response) => {
    const rawCount = Number(req.body?.answeredCount);
    if (!Number.isInteger(rawCount) || rawCount < 1 || rawCount > 50) {
      res.status(400).json({ error: 'answeredCount must be an integer between 1 and 50.' });
      return;
    }
    const nowIso = new Date().toISOString();
    if (!db.studyActivity) {
      db.studyActivity = [];
    }
    db.studyActivity.push({
      userId: req.authUser!.id,
      date: nowIso.slice(0, 10),
      questionCount: rawCount,
      timestamp: nowIso,
    });
    saveDb(db);
    res.json({ recorded: true, questionCount: rawCount });
  });

  // ---------- FORMULA SHEET & FLASHCARDS STATE ----------
  app.get('/api/study/formulas/state', requireAuth, (req: AuthedRequest, res: Response) => {
    const userId = req.authUser!.id;
    const bookmarkedIds = db.formulaBookmarks?.[userId] ?? [];
    const mastery = db.formulaMastery?.[userId] ?? {};
    res.json({ bookmarkedIds, mastery });
  });

  app.post('/api/study/formulas/bookmark', requireAuth, (req: AuthedRequest, res: Response) => {
    const formulaId = String(req.body?.formulaId ?? '').trim();
    if (!isValidFormulaId(formulaId)) {
      res.status(400).json({ error: 'Invalid formulaId.' });
      return;
    }
    const userId = req.authUser!.id;
    if (!db.formulaBookmarks) db.formulaBookmarks = {};
    const current = new Set(db.formulaBookmarks[userId] ?? []);
    let bookmarked = false;
    if (current.has(formulaId)) {
      current.delete(formulaId);
      bookmarked = false;
    } else {
      current.add(formulaId);
      bookmarked = true;
    }
    db.formulaBookmarks[userId] = Array.from(current);
    saveDb(db);
    res.json({ formulaId, bookmarked, bookmarkedIds: db.formulaBookmarks[userId] });
  });

  app.post('/api/study/formulas/mastery', requireAuth, (req: AuthedRequest, res: Response) => {
    const formulaId = String(req.body?.formulaId ?? '').trim();
    const status = String(req.body?.status ?? '').trim() as FormulaMasteryStatus;
    if (!isValidFormulaId(formulaId)) {
      res.status(400).json({ error: 'Invalid formulaId.' });
      return;
    }
    if (status !== 'unseen' && status !== 'review' && status !== 'known') {
      res.status(400).json({ error: 'status must be unseen, review, or known.' });
      return;
    }
    const userId = req.authUser!.id;
    if (!db.formulaMastery) db.formulaMastery = {};
    if (!db.formulaMastery[userId]) db.formulaMastery[userId] = {};
    if (status === 'unseen') {
      delete db.formulaMastery[userId][formulaId];
    } else {
      db.formulaMastery[userId][formulaId] = status;
    }
    saveDb(db);
    res.json({ formulaId, status, mastery: db.formulaMastery[userId] });
  });

  // Unknown API routes return clean JSON 404
  app.use('/api/*', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  // Vite dev middleware vs production static assets
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(
      express.static(distDir, {
        setHeaders(res, filePath) {
          if (filePath.endsWith('sw.js') || filePath.endsWith('registerSW.js')) {
            res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
          }
        },
      }),
    );
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  // Error handler
  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    console.error('Server error:', err.message);
    if (!res.headersSent) {
      res.status(500).json({ error: 'An unexpected server error occurred.' });
    }
  });

  const port = Number(process.env.PORT ?? 3000);
  app.listen(port, '0.0.0.0', () => {
    console.log(`EthioExam server listening on http://localhost:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start EthioExam server:', err);
  process.exit(1);
});
