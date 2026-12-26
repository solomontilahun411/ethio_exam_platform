import { useEffect, useState } from 'react';
import { ArrowRight, PlayCircle, Search } from 'lucide-react';
import type { AppRoute } from '../components/Navbar';
import { fetchExams, startExamAttempt } from '../lib/api';
import type {
  AttemptSummary,
  ExamSummary,
  GradeLevel,
  SafeUser,
  Subject,
} from '../shared/examLogic';

interface ExamsPageProps {
  subjects: Subject[];
  initialGrade?: GradeLevel | null;
  initialSubject?: string | null;
  user: SafeUser | null;
  inProgressAttempts: AttemptSummary[];
  onNavigate: (next: AppRoute) => void;
  onAttemptStarted: (attemptId: number) => void;
}

const GRADE_FILTERS: Array<{ label: string; value: GradeLevel | null }> = [
  { label: 'All Grades', value: null },
  { label: 'Grade 6', value: 6 },
  { label: 'Grade 8', value: 8 },
  { label: 'Grade 12', value: 12 },
];

export function ExamsPage({
  subjects,
  initialGrade = null,
  initialSubject = null,
  user,
  inProgressAttempts,
  onNavigate,
  onAttemptStarted,
}: ExamsPageProps) {
  const [grade, setGrade] = useState<GradeLevel | null>(initialGrade);
  const [subject, setSubject] = useState<string>(initialSubject ?? '');
  const [search, setSearch] = useState('');
  const [exams, setExams] = useState<ExamSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [startingId, setStartingId] = useState<number | null>(null);

  useEffect(() => {
    setGrade(initialGrade ?? null);
  }, [initialGrade]);

  useEffect(() => {
    setSubject(initialSubject ?? '');
  }, [initialSubject]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    fetchExams({
      grade,
      subject: subject || null,
      search,
    })
      .then((list) => {
        if (active) setExams(list);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Unable to load exams.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [grade, subject, search]);

  const handleStart = async (examId: number) => {
    if (!user) {
      onNavigate({ page: 'auth', mode: 'login', returnToExamId: examId });
      return;
    }
    setStartingId(examId);
    setError('');
    try {
      const started = await startExamAttempt(examId);
      onAttemptStarted(started.attempt.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not start exam.');
    } finally {
      setStartingId(null);
    }
  };

  return (
    <main className="max-w-7xl mx-auto px-6 py-12 lg:py-16">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-[#15623a] mb-2">Mock Examination Catalog</p>
          <h1 className="font-display text-4xl font-bold text-[#16201a] text-balance">
            Practice exams by grade and subject
          </h1>
          <p className="text-[#4b5850] mt-2">
            Every paper uses a countdown timer, autosaves your answers, and unlocks
            detailed explanations after submission.
          </p>
        </div>
      </div>

      {/* Resume banner if student has active attempts */}
      {user && inProgressAttempts.length > 0 && (
        <div className="mb-8 p-5 bg-[#e8f2ec] border border-[#c3dccd] rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-[#16201a]">
              You have an exam in progress: {inProgressAttempts[0].examTitle}
            </p>
            <p className="text-xs text-[#4b5850] mt-0.5">
              Grade {inProgressAttempts[0].grade} · {inProgressAttempts[0].subjectName} ·{' '}
              {inProgressAttempts[0].durationMinutes} min paper
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate({ page: 'runner', attemptId: inProgressAttempts[0].id })}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#15623a] rounded-md hover:bg-[#0f4b2c] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <PlayCircle className="w-4 h-4" />
            Resume Attempt
          </button>
        </div>
      )}

      {/* Filter Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-[#dde2d9]">
        <div
          role="group"
          aria-label="Filter by grade level"
          className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#eff2ec] rounded-lg self-start"
        >
          {GRADE_FILTERS.map((item) => {
            const active = grade === item.value;
            return (
              <button
                key={item.label}
                type="button"
                aria-pressed={active}
                onClick={() => setGrade(item.value)}
                className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white text-[#16201a] shadow-xs'
                    : 'text-[#4b5850] hover:text-[#16201a]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
          <div className="relative flex-1 sm:w-56">
            <label htmlFor="exam-search" className="sr-only">
              Search exams
            </label>
            <Search
              className="w-4 h-4 text-[#66736b] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="exam-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title or topic..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-[#cfd6cc] rounded-md text-[#16201a] placeholder:text-[#78857d] focus:border-[#15623a] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="subject-filter" className="sr-only">
              Filter by subject
            </label>
            <select
              id="subject-filter"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full sm:w-48 px-3 py-2 text-sm bg-white border border-[#cfd6cc] rounded-md text-[#16201a] focus:border-[#15623a] focus:outline-none"
            >
              <option value="">All Subjects</option>
              {subjects.map((s) => (
                <option key={s.id} value={s.name}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-6 p-4 bg-[#fdeceb] border border-[#f5c2bf] text-[#b42318] rounded-md text-sm"
        >
          {error}
        </div>
      )}

      {/* Results */}
      {loading ? (
        <div className="py-16 text-center text-sm text-[#4b5850]">Loading mock exams...</div>
      ) : exams.length === 0 ? (
        <div className="py-16 text-center bg-white border border-[#dde2d9] rounded-xl mt-8 px-6">
          <h2 className="font-display text-2xl font-bold text-[#16201a]">
            No matching exams found
          </h2>
          <p className="text-sm text-[#4b5850] mt-2">
            Try clearing your search query or choosing a different grade or subject.
          </p>
          <button
            type="button"
            onClick={() => {
              setGrade(null);
              setSubject('');
              setSearch('');
            }}
            className="mt-5 px-4 py-2 text-sm font-semibold text-[#15623a] border border-[#15623a] rounded-md hover:bg-[#e8f2ec] cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="mt-8 grid md:grid-cols-2 gap-6">
          {exams.map((exam) => (
            <article
              key={exam.id}
              className="flex flex-col justify-between bg-white border border-[#dde2d9] rounded-xl p-6 hover:border-[#9eb1a5] transition-colors"
            >
              <div>
                <p className="text-xs text-[#66736b] tabular-nums">
                  Grade {exam.grade}
                  <span aria-hidden="true"> · </span>
                  {exam.subjectName}
                  <span aria-hidden="true"> · </span>
                  {exam.year}
                  <span aria-hidden="true"> · </span>
                  {exam.durationMinutes} min
                  <span aria-hidden="true"> · </span>
                  {exam.questionCount} questions
                </p>
                <h2 className="font-display text-xl font-bold text-[#16201a] mt-2">
                  {exam.title}
                </h2>
                <p className="text-sm text-[#4b5850] leading-relaxed mt-2">
                  {exam.description}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-[#eff2ec] flex items-center justify-between gap-4">
                <span className="text-xs text-[#66736b]">
                  {user ? 'Ready to start' : 'Free student account required'}
                </span>
                <button
                  type="button"
                  disabled={startingId === exam.id}
                  onClick={() => handleStart(exam.id)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-[#15623a] rounded-md hover:bg-[#0f4b2c] transition-colors disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {startingId === exam.id
                    ? 'Starting...'
                    : user
                      ? 'Start Exam'
                      : 'Sign In to Start'}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
