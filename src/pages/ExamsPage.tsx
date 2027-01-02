import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Check,
  Download,
  FileText,
  PlayCircle,
  Search,
  SlidersHorizontal,
  Trash2,
  WifiOff,
} from 'lucide-react';
import type { AppRoute } from '../components/Navbar';
import { useLanguage } from '../i18n/LanguageContext';
import { translateSubjectName } from '../i18n/translations';
import { fetchExams, fetchOfflinePack, startExamAttempt } from '../lib/api';
import {
  cacheCatalogExams,
  getCachedCatalogExams,
  getOfflineAttemptHistory,
  getSavedOfflinePacks,
  removeOfflinePack,
  saveOfflinePack,
} from '../lib/offlineStore';
import type {
  AttemptSummary,
  ExamSummary,
  GradeLevel,
  SafeUser,
  Subject,
} from '../shared/examLogic';
import type {
  OfflineAttemptRecord,
  OfflineExamPack,
} from '../shared/offlineLogic';

interface ExamsPageProps {
  subjects: Subject[];
  initialGrade?: GradeLevel | null;
  initialSubject?: string | null;
  user: SafeUser | null;
  inProgressAttempts: AttemptSummary[];
  onNavigate: (next: AppRoute) => void;
  onAttemptStarted: (attemptId: number) => void;
}

export function ExamsPage({
  subjects,
  initialGrade = null,
  initialSubject = null,
  user,
  inProgressAttempts,
  onNavigate,
  onAttemptStarted,
}: ExamsPageProps) {
  const { lang, t } = useLanguage();
  const [grade, setGrade] = useState<GradeLevel | null>(initialGrade);
  const [subject, setSubject] = useState<string>(initialSubject ?? '');
  const [year, setYear] = useState<number | null>(null);
  const [search, setSearch] = useState('');
  const [exams, setExams] = useState<ExamSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [startingId, setStartingId] = useState<number | null>(null);
  const [savingOfflineId, setSavingOfflineId] = useState<number | null>(null);
  const [offlinePacks, setOfflinePacks] = useState<OfflineExamPack[]>(() =>
    typeof window !== 'undefined' ? getSavedOfflinePacks() : [],
  );
  const [offlineHistory, setOfflineHistory] = useState<OfflineAttemptRecord[]>(() =>
    typeof window !== 'undefined' ? getOfflineAttemptHistory() : [],
  );

  const yearOptions = [2017, 2016, 2015, 2014];

  const gradeFilters: Array<{ label: string; value: GradeLevel | null }> = [
    { label: t.exams.allGrades, value: null },
    { label: t.gradeWord(6), value: 6 },
    { label: t.gradeWord(8), value: 8 },
    { label: t.gradeWord(12), value: 12 },
  ];

  useEffect(() => {
    setGrade(initialGrade ?? null);
  }, [initialGrade]);

  useEffect(() => {
    setSubject(initialSubject ?? '');
  }, [initialSubject]);

  useEffect(() => {
    setOfflinePacks(getSavedOfflinePacks());
    setOfflineHistory(getOfflineAttemptHistory());
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    fetchExams({
      grade,
      subject: subject || null,
      year,
      search,
    })
      .then((list) => {
        if (!active) return;
        setExams(list);
        if (!grade && !subject && !year && !search.trim()) {
          cacheCatalogExams(list);
        }
      })
      .catch((err) => {
        if (!active) return;
        const cached = getCachedCatalogExams();
        if (cached.length > 0) {
          const filtered = cached.filter((e) => {
            if (grade && e.grade !== grade) return false;
            if (subject && e.subjectName.toLowerCase() !== subject.toLowerCase()) return false;
            if (year && e.year !== year) return false;
            if (search.trim()) {
              const q = search.trim().toLowerCase();
              return (
                e.title.toLowerCase().includes(q) ||
                e.description.toLowerCase().includes(q) ||
                e.subjectName.toLowerCase().includes(q) ||
                String(e.year).includes(q)
              );
            }
            return true;
          });
          setExams(filtered);
        } else {
          setError(err instanceof Error ? err.message : 'Unable to load exams.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [grade, subject, year, search]);

  const savedPackIds = new Set(offlinePacks.map((p) => p.id));

  const handleSaveOffline = async (examId: number) => {
    setSavingOfflineId(examId);
    setError('');
    try {
      const pack = await fetchOfflinePack(examId);
      saveOfflinePack(pack);
      setOfflinePacks(getSavedOfflinePacks());
    } catch {
      setError(t.pwa.offlineSaveError);
    } finally {
      setSavingOfflineId(null);
    }
  };

  const handleRemoveOffline = (examId: number) => {
    removeOfflinePack(examId);
    setOfflinePacks(getSavedOfflinePacks());
  };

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
          <p className="text-sm font-medium text-[#15623a] mb-2">{t.exams.eyebrow}</p>
          <h1 className="font-display text-4xl font-bold text-[#16201a] text-balance">
            {t.exams.title}
          </h1>
          <p className="text-[#4b5850] mt-2">{t.exams.body}</p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate({ page: 'customQuiz' })}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#15623a] bg-[#e8f2ec] border border-[#c3dccd] rounded-md hover:bg-[#d8ebdf] transition-colors whitespace-nowrap shrink-0 self-start lg:self-auto cursor-pointer"
        >
          <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
          {t.customQuiz.openBtn}
        </button>
      </div>

      {/* Resume banner if student has active attempts */}
      {user && inProgressAttempts.length > 0 && (
        <div className="mb-8 p-5 bg-[#e8f2ec] border border-[#c3dccd] rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-[#16201a]">
              {t.exams.resumeTitle(inProgressAttempts[0].examTitle)}
            </p>
            <p className="text-xs text-[#4b5850] mt-0.5">
              {t.gradeWord(inProgressAttempts[0].grade)} ·{' '}
              {translateSubjectName(inProgressAttempts[0].subjectName, lang)} ·{' '}
              {inProgressAttempts[0].durationMinutes} {t.exams.minutesUnit}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate({ page: 'runner', attemptId: inProgressAttempts[0].id })}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#15623a] rounded-md hover:bg-[#0f4b2c] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <PlayCircle className="w-4 h-4" />
            {t.exams.resumeBtn}
          </button>
        </div>
      )}

      {/* Offline Study Library (when exams or offline results exist) */}
      {(offlinePacks.length > 0 || offlineHistory.length > 0) && (
        <section className="mb-8 bg-white border border-[#dde2d9] rounded-xl p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#eff2ec]">
            <div>
              <h2 className="font-display text-xl font-bold text-[#16201a] flex items-center gap-2">
                <WifiOff className="w-4 h-4 text-[#15623a]" aria-hidden="true" />
                {t.pwa.offlineSectionTitle}
              </h2>
              <p className="text-xs text-[#4b5850] mt-0.5">{t.pwa.offlineSectionBody}</p>
            </div>
            <span className="font-mono tabular-nums text-xs font-semibold text-[#15623a]">
              {t.pwa.offlineCount(offlinePacks.length)}
            </span>
          </div>

          {offlinePacks.length > 0 && (
            <div className="mt-4 grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {offlinePacks.map((pack) => (
                <div
                  key={pack.id}
                  className="p-3.5 rounded-lg bg-[#f7f8f5] border border-[#dde2d9] flex flex-col justify-between gap-3"
                >
                  <div>
                    <p className="text-[11px] text-[#66736b] tabular-nums">
                      {t.gradeWord(pack.grade)} · {translateSubjectName(pack.subjectName, lang)} ·{' '}
                      {pack.year} {t.exams.yearSuffix}
                    </p>
                    <p className="text-sm font-semibold text-[#16201a] mt-0.5 line-clamp-2">
                      {pack.title}
                    </p>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onNavigate({ page: 'offlineRunner', examId: pack.id })}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#15623a] rounded-md hover:bg-[#0f4b2c] cursor-pointer"
                    >
                      <PlayCircle className="w-3.5 h-3.5" />
                      {t.pwa.practiceOfflineBtn}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemoveOffline(pack.id)}
                      aria-label={`${t.pwa.removeOfflineBtn} ${pack.title}`}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#4b5850] hover:text-[#b42318] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      {t.pwa.removeOfflineBtn}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {offlineHistory.length > 0 && (
            <div className="mt-5 pt-4 border-t border-[#eff2ec]">
              <h3 className="font-sans text-xs font-semibold text-[#4b5850] mb-2.5">
                {t.pwa.offlineHistoryTitle}
              </h3>
              <ul className="divide-y divide-[#eff2ec]">
                {offlineHistory.slice(0, 5).map((rec) => (
                  <li
                    key={rec.id}
                    className="py-2 flex flex-wrap items-center justify-between gap-3 text-sm"
                  >
                    <div className="min-w-0">
                      <span className="font-medium text-[#16201a]">{rec.result.examTitle}</span>
                      <span className="ml-2 font-mono tabular-nums text-xs text-[#15623a] font-semibold">
                        {rec.result.score.toFixed(1)}%
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onNavigate({ page: 'offlineRunner', recordId: rec.id })
                      }
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15623a] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      {t.pwa.openOfflineResult}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}

      {/* Filter Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-[#dde2d9]">
        <div
          role="group"
          aria-label="Filter by grade level"
          className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#eff2ec] rounded-lg self-start"
        >
          {gradeFilters.map((item) => {
            const active = grade === item.value;
            return (
              <button
                key={item.value ?? 'all'}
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
          <div className="relative flex-1 sm:w-64">
            <label htmlFor="exam-search" className="sr-only">
              {t.exams.searchPlaceholder}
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
              placeholder={t.exams.searchPlaceholder}
              className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-[#cfd6cc] rounded-md text-[#16201a] placeholder:text-[#78857d] focus:border-[#15623a] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="subject-filter" className="sr-only">
              {t.exams.allSubjects}
            </label>
            <select
              id="subject-filter"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full sm:w-44 px-3 py-2 text-sm bg-white border border-[#cfd6cc] rounded-md text-[#16201a] focus:border-[#15623a] focus:outline-none"
            >
              <option value="">{t.exams.allSubjects}</option>
              {subjects.map((s) => (
                <option key={s.id} value={s.name}>
                  {translateSubjectName(s.name, lang)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="year-filter" className="sr-only">
              {t.exams.allYears}
            </label>
            <select
              id="year-filter"
              value={year ?? ''}
              onChange={(e) => setYear(e.target.value ? Number(e.target.value) : null)}
              className="w-full sm:w-36 px-3 py-2 text-sm font-mono tabular-nums bg-white border border-[#cfd6cc] rounded-md text-[#16201a] focus:border-[#15623a] focus:outline-none"
            >
              <option value="">{t.exams.allYears}</option>
              {yearOptions.map((y) => (
                <option key={y} value={y}>
                  {y} {t.exams.yearSuffix}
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
        <div className="py-16 text-center text-sm text-[#4b5850]">{t.exams.loading}</div>
      ) : exams.length === 0 ? (
        <div className="py-16 text-center bg-white border border-[#dde2d9] rounded-xl mt-8 px-6">
          <h2 className="font-display text-2xl font-bold text-[#16201a]">
            {t.exams.emptyTitle}
          </h2>
          <p className="text-sm text-[#4b5850] mt-2">{t.exams.emptyBody}</p>
          <button
            type="button"
            onClick={() => {
              setGrade(null);
              setSubject('');
              setYear(null);
              setSearch('');
            }}
            className="mt-5 px-4 py-2 text-sm font-semibold text-[#15623a] border border-[#15623a] rounded-md hover:bg-[#e8f2ec] cursor-pointer"
          >
            {t.exams.resetFilters}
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
                  {t.gradeWord(exam.grade)}
                  <span aria-hidden="true"> · </span>
                  {translateSubjectName(exam.subjectName, lang)}
                  <span aria-hidden="true"> · </span>
                  {exam.year} {t.exams.yearSuffix}
                  <span aria-hidden="true"> · </span>
                  {exam.durationMinutes} {t.exams.minutesUnit}
                  <span aria-hidden="true"> · </span>
                  {exam.questionCount} {t.exams.questionsUnit}
                </p>
                <h2 className="font-display text-xl font-bold text-[#16201a] mt-2">
                  {exam.title}
                </h2>
                <p className="text-sm text-[#4b5850] leading-relaxed mt-2">
                  {exam.description}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-[#eff2ec] flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  {savedPackIds.has(exam.id) ? (
                    <button
                      type="button"
                      onClick={() => onNavigate({ page: 'offlineRunner', examId: exam.id })}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#15623a] bg-[#e8f2ec] border border-[#c3dccd] rounded-md hover:bg-[#d8ebdf] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                      {t.pwa.practiceOfflineBtn}
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={savingOfflineId === exam.id}
                      onClick={() => void handleSaveOffline(exam.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#4b5850] bg-[#f7f8f5] border border-[#cfd6cc] rounded-md hover:border-[#15623a] hover:text-[#15623a] transition-colors disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      {savingOfflineId === exam.id
                        ? t.pwa.savingOffline
                        : t.pwa.saveOfflineBtn}
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  disabled={startingId === exam.id}
                  onClick={() => handleStart(exam.id)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-[#15623a] rounded-md hover:bg-[#0f4b2c] transition-colors disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {startingId === exam.id
                    ? t.exams.starting
                    : user
                      ? t.exams.startExam
                      : t.exams.signInToStart}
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
