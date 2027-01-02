import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Clock,
  Printer,
  RotateCcw,
  SlidersHorizontal,
  XCircle,
} from 'lucide-react';
import { MathText, QuestionDiagram } from '../components/MathText';
import type { AppRoute } from '../components/Navbar';
import { PrintableResultReport } from '../components/PrintableResultReport';
import { useLanguage } from '../i18n/LanguageContext';
import {
  getTranslatedScoreBand,
  translateSubjectName,
} from '../i18n/translations';
import {
  fetchCustomQuizMeta,
  generateCustomQuiz,
  recordCustomQuizCompletion,
  toggleBookmark,
  type CustomQuizMeta,
} from '../lib/api';
import {
  buildCustomQuizResult,
  computeCustomQuizDurationMinutes,
  type CustomQuizMode,
} from '../shared/customQuizLogic';
import {
  formatDuration,
  getScoreBandLabel,
  type AttemptResult,
  type GradeLevel,
  type SafeUser,
  type StudyQuestionItem,
} from '../shared/examLogic';
import { buildReportFilename } from '../shared/printReport';

interface CustomQuizPageProps {
  user: SafeUser | null;
  initialGrade?: GradeLevel;
  initialSubjectId?: number;
  onNavigate: (next: AppRoute) => void;
  onStudyChanged: () => void;
}

const CHOICE_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];
const QUESTION_COUNTS = [5, 10, 15, 20];

export function CustomQuizPage({
  user,
  initialGrade,
  initialSubjectId,
  onNavigate,
  onStudyChanged,
}: CustomQuizPageProps) {
  const { lang, t } = useLanguage();
  const [meta, setMeta] = useState<CustomQuizMeta | null>(null);
  const [grade, setGrade] = useState<GradeLevel>(initialGrade ?? user?.grade ?? 12);
  const [selectedSubjectIds, setSelectedSubjectIds] = useState<number[]>(
    initialSubjectId ? [initialSubjectId] : [],
  );
  const [selectedYears, setSelectedYears] = useState<number[]>([]);
  const [questionCount, setQuestionCount] = useState<number>(10);
  const [mode, setMode] = useState<CustomQuizMode>('practice');

  const [stage, setStage] = useState<'setup' | 'active' | 'result'>('setup');
  const [items, setItems] = useState<StudyQuestionItem[]>([]);
  const [durationMinutes, setDurationMinutes] = useState<number>(20);
  const [remainingSeconds, setRemainingSeconds] = useState<number>(0);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [selectedMap, setSelectedMap] = useState<Record<number, number>>({});
  const [checkedMap, setCheckedMap] = useState<Record<number, boolean>>({});
  const [result, setResult] = useState<AttemptResult | null>(null);

  const [loadingMeta, setLoadingMeta] = useState(true);
  const [building, setBuilding] = useState(false);
  const [error, setError] = useState('');
  const [activityMsg, setActivityMsg] = useState('');
  const [activityRecorded, setActivityRecorded] = useState(false);
  const [bookmarkBusyId, setBookmarkBusyId] = useState<number | null>(null);

  const startedAtRef = useRef<string>(new Date().toISOString());
  const selectedRef = useRef<Record<number, number>>({});
  const autoFinishedRef = useRef(false);

  useEffect(() => {
    selectedRef.current = selectedMap;
  }, [selectedMap]);

  useEffect(() => {
    let active = true;
    setLoadingMeta(true);
    fetchCustomQuizMeta()
      .then((data) => {
        if (active) setMeta(data);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Unable to load quiz options.');
      })
      .finally(() => {
        if (active) setLoadingMeta(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const availableSubjects = useMemo(
    () => meta?.subjectsByGrade[grade] ?? [],
    [meta, grade],
  );
  const availableYears = useMemo(
    () => meta?.yearsByGrade[grade] ?? [],
    [meta, grade],
  );

  const matchingEstimate = useMemo(() => {
    if (availableSubjects.length === 0) return 0;
    const pool =
      selectedSubjectIds.length === 0
        ? availableSubjects
        : availableSubjects.filter((s) => selectedSubjectIds.includes(s.subjectId));
    return pool.reduce((sum, s) => sum + s.questionCount, 0);
  }, [availableSubjects, selectedSubjectIds]);

  const finishTimedQuiz = useCallback(
    async (expired = false) => {
      const answeredCount = Object.keys(selectedRef.current).length;
      const subjectLabel =
        selectedSubjectIds.length === 1
          ? translateSubjectName(
              availableSubjects.find((s) => s.subjectId === selectedSubjectIds[0])
                ?.subjectName ?? t.customQuiz.mixedSubjectsLabel,
              lang,
            )
          : t.customQuiz.mixedSubjectsLabel;

      const built = buildCustomQuizResult({
        items: items.map((q) => ({
          ...q,
          subjectId: 0,
        })),
        answersMap: selectedRef.current,
        startedAtIso: startedAtRef.current,
        grade,
        title: t.customQuiz.customReportTitle(grade),
        subjectLabel,
        year: selectedYears[0] ?? availableYears[0] ?? 2017,
        durationMinutes,
        expired,
      });

      setResult(built);
      setStage('result');

      if (answeredCount > 0 && !activityRecorded) {
        try {
          await recordCustomQuizCompletion(answeredCount);
          setActivityRecorded(true);
          setActivityMsg(t.customQuiz.activitySavedMsg(answeredCount));
          onStudyChanged();
        } catch {
          // Non-blocking
        }
      }
    },
    [
      activityRecorded,
      availableSubjects,
      availableYears,
      durationMinutes,
      grade,
      items,
      lang,
      onStudyChanged,
      selectedSubjectIds,
      selectedYears,
      t.customQuiz,
    ],
  );

  // Countdown timer for timed mini-mock mode
  useEffect(() => {
    if (stage !== 'active' || mode !== 'timed') return;
    const timer = window.setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          if (!autoFinishedRef.current) {
            autoFinishedRef.current = true;
            void finishTimedQuiz(true);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [stage, mode, finishTimedQuiz]);

  const handleToggleSubject = (id: number) => {
    setSelectedSubjectIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleToggleYear = (year: number) => {
    setSelectedYears((prev) =>
      prev.includes(year) ? prev.filter((item) => item !== year) : [...prev, year],
    );
  };

  const handleStartQuiz = async () => {
    if (!user) {
      onNavigate({ page: 'auth', mode: 'login' });
      return;
    }
    setBuilding(true);
    setError('');
    setActivityMsg('');
    setActivityRecorded(false);
    try {
      const res = await generateCustomQuiz({
        grade,
        subjectIds: selectedSubjectIds,
        years: selectedYears,
        questionCount,
        mode,
      });
      setItems(res.items);
      setDurationMinutes(res.durationMinutes);
      setRemainingSeconds(res.durationMinutes * 60);
      setCurrentIndex(0);
      setSelectedMap({});
      setCheckedMap({});
      setResult(null);
      selectedRef.current = {};
      autoFinishedRef.current = false;
      startedAtRef.current = new Date().toISOString();
      setStage('active');
    } catch (err) {
      setError(err instanceof Error ? err.message : t.customQuiz.noMatchError);
    } finally {
      setBuilding(false);
    }
  };

  const handleToggleBookmark = async (item: StudyQuestionItem) => {
    if (bookmarkBusyId === item.questionId) return;
    setBookmarkBusyId(item.questionId);
    try {
      const res = await toggleBookmark(item.examId, item.questionId);
      setItems((prev) =>
        prev.map((q) =>
          q.questionId === item.questionId ? { ...q, isBookmarked: res.bookmarked } : q,
        ),
      );
      onStudyChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update bookmark.');
    } finally {
      setBookmarkBusyId(null);
    }
  };

  const handleSavePracticeActivity = async () => {
    const checkedCount = Object.keys(checkedMap).length;
    if (checkedCount === 0 || activityRecorded) return;
    try {
      await recordCustomQuizCompletion(checkedCount);
      setActivityRecorded(true);
      setActivityMsg(t.customQuiz.activitySavedMsg(checkedCount));
      onStudyChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not record progress.');
    }
  };

  const handlePrintPdf = () => {
    if (!result) return;
    const prevTitle = document.title;
    document.title = buildReportFilename(result.examTitle, result.year, result.score);
    window.print();
    window.setTimeout(() => {
      document.title = prevTitle;
    }, 800);
  };

  const resetToSetup = () => {
    setStage('setup');
    setResult(null);
    setError('');
    setActivityMsg('');
    setActivityRecorded(false);
  };

  // RESULT VIEW (Timed Mini-Mock)
  if (stage === 'result' && result) {
    const bandKey = getScoreBandLabel(result.score);
    const bandText = getTranslatedScoreBand(result.score, lang);
    return (
      <main className="max-w-5xl mx-auto px-6 py-10 lg:py-14 print:p-0 print:max-w-none">
        <PrintableResultReport result={result} studentName={user?.fullName} />
        <div className="print:hidden space-y-6">
          <button
            type="button"
            onClick={resetToSetup}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#4b5850] hover:text-[#16201a] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            {t.customQuiz.newQuizBtn}
          </button>

          {activityMsg && (
            <div className="p-4 bg-[#e8f2ec] border border-[#c3dccd] text-[#15623a] rounded-lg text-sm font-medium">
              {activityMsg}
            </div>
          )}

          <section className="bg-white border border-[#dde2d9] rounded-xl p-6 sm:p-8 space-y-5">
            <div>
              <p className="text-xs text-[#66736b]">
                {t.gradeWord(result.grade)} · {result.subjectName} · {t.customQuiz.timedHeader}
              </p>
              <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#16201a] mt-1">
                {result.examTitle}
              </h1>
              <p className="text-sm text-[#4b5850] mt-2">
                {t.result.standingLabel}{' '}
                <span
                  className={`font-semibold ${
                    bandKey === 'Strong'
                      ? 'text-[#15623a]'
                      : bandKey === 'Developing'
                        ? 'text-[#a66906]'
                        : 'text-[#b42318]'
                  }`}
                >
                  {bandText}
                </span>
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handlePrintPdf}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-[#15623a] rounded-md hover:bg-[#0f4b2c] cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                {t.result.printPdf}
              </button>
              <button
                type="button"
                onClick={resetToSetup}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-[#16201a] bg-white border border-[#cfd6cc] rounded-md hover:border-[#15623a] cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                {t.customQuiz.newQuizBtn}
              </button>
            </div>

            <div className="pt-5 border-t border-[#eff2ec] grid grid-cols-2 sm:grid-cols-4 gap-6">
              <div>
                <p className="text-xs text-[#66736b]">{t.result.finalScore}</p>
                <p className="font-mono tabular-nums text-3xl font-semibold text-[#16201a] mt-1">
                  {result.score.toFixed(1)}%
                </p>
              </div>
              <div>
                <p className="text-xs text-[#66736b]">{t.result.correct}</p>
                <p className="font-mono tabular-nums text-3xl font-semibold text-[#15623a] mt-1">
                  {result.correctAnswers}/{result.totalQuestions}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#66736b]">{t.result.unanswered}</p>
                <p className="font-mono tabular-nums text-3xl font-semibold text-[#16201a] mt-1">
                  {result.unansweredQuestions}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#66736b]">{t.result.timeUsed}</p>
                <p className="font-mono tabular-nums text-3xl font-semibold text-[#16201a] mt-1">
                  {formatDuration(result.timeUsedSeconds)}
                </p>
              </div>
            </div>
          </section>

          <div className="space-y-4">
            {result.answers.map((ans) => (
              <article
                key={ans.questionId}
                className="bg-white border border-[#dde2d9] rounded-xl p-6"
              >
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#eff2ec]">
                  <span className="font-mono tabular-nums text-xs font-semibold text-[#66736b]">
                    {t.result.questionLabel(ans.order)}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                      ans.isCorrect
                        ? 'text-[#15623a]'
                        : ans.isAnswered
                          ? 'text-[#b42318]'
                          : 'text-[#a66906]'
                    }`}
                  >
                    {ans.isCorrect
                      ? t.result.statusCorrect
                      : ans.isAnswered
                        ? t.result.statusIncorrect
                        : t.result.statusUnanswered}
                  </span>
                </div>
                <h3 className="font-sans text-base font-semibold text-[#16201a] mt-4 leading-relaxed">
                  <MathText text={ans.question} />
                </h3>
                <QuestionDiagram
                  src={ans.imageUrl}
                  alt={`${t.result.questionLabel(ans.order)} diagram`}
                  zoomHint={t.study.diagramZoomHint}
                  closeLabel={t.study.closeDiagram}
                  compact
                />
                <div className="mt-4 grid sm:grid-cols-2 gap-3 text-sm">
                  <div className="p-3 rounded-md bg-[#f7f8f5] border border-[#dde2d9]">
                    <p className="text-xs text-[#66736b] mb-1">{t.result.yourAnswer}</p>
                    <p
                      className={`font-medium ${
                        ans.isCorrect
                          ? 'text-[#15623a]'
                          : ans.isAnswered
                            ? 'text-[#b42318]'
                            : 'text-[#66736b]'
                      }`}
                    >
                      {ans.yourAnswer ? <MathText text={ans.yourAnswer} /> : t.result.noAnswerSelected}
                    </p>
                  </div>
                  <div className="p-3 rounded-md bg-[#e8f2ec] border border-[#c3dccd]">
                    <p className="text-xs text-[#3b5d49] mb-1">{t.result.correctAnswer}</p>
                    <p className="font-medium text-[#16201a]">
                      {ans.correctAnswer ? <MathText text={ans.correctAnswer} /> : '—'}
                    </p>
                  </div>
                </div>
                {ans.explanation && (
                  <p className="mt-4 pt-3 border-t border-[#eff2ec] text-sm text-[#4b5850] leading-relaxed">
                    <strong className="text-[#16201a]">{t.result.explanation}: </strong>
                    <MathText text={ans.explanation} />
                  </p>
                )}
              </article>
            ))}
          </div>
        </div>
      </main>
    );
  }

  // ACTIVE TIMED MINI-MOCK VIEW
  if (stage === 'active' && mode === 'timed' && items.length > 0) {
    const activeItem = items[currentIndex];
    const answeredCount = Object.keys(selectedMap).length;
    return (
      <main className="max-w-7xl mx-auto px-6 py-8 lg:py-10">
        <div className="bg-white border border-[#dde2d9] rounded-xl px-5 py-4 mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="text-xs text-[#66736b]">
              {t.gradeWord(grade)} · {translateSubjectName(activeItem.subjectName, lang)} ·{' '}
              {activeItem.year} {t.exams.yearSuffix}
            </p>
            <h1 className="font-display text-xl sm:text-2xl font-bold text-[#16201a] mt-0.5">
              {t.customQuiz.timedHeader}
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <span className="text-sm tabular-nums text-[#4b5850]">
              <strong className="text-[#16201a]">{answeredCount}</strong>/{items.length}{' '}
              {t.runner.answeredSuffix}
            </span>
            <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md bg-[#f7f8f5] border border-[#dde2d9] font-mono tabular-nums text-sm font-semibold text-[#16201a]">
              <Clock className="w-4 h-4 text-[#15623a]" />
              {formatDuration(remainingSeconds)}
            </span>
            <button
              type="button"
              onClick={() => void finishTimedQuiz(false)}
              className="px-4 py-2 text-sm font-semibold text-white bg-[#15623a] rounded-md hover:bg-[#0f4b2c] cursor-pointer"
            >
              {t.customQuiz.submitTimedBtn}
            </button>
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-6 items-start">
          <section className="lg:col-span-8 bg-white border border-[#dde2d9] rounded-xl p-6 sm:p-8">
            <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#eff2ec]">
              <p className="font-mono tabular-nums text-sm font-semibold text-[#16201a]">
                {t.runner.questionOf(currentIndex + 1, items.length)}
              </p>
              <button
                type="button"
                disabled={bookmarkBusyId === activeItem.questionId}
                onClick={() => void handleToggleBookmark(activeItem)}
                className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-md border cursor-pointer ${
                  activeItem.isBookmarked
                    ? 'bg-[#e8f2ec] border-[#15623a] text-[#15623a]'
                    : 'bg-white border-[#cfd6cc] text-[#4b5850]'
                }`}
              >
                <Bookmark
                  className={`w-3.5 h-3.5 ${activeItem.isBookmarked ? 'fill-current' : ''}`}
                />
                {activeItem.isBookmarked ? t.study.bookmarkedBtn : t.study.bookmarkBtn}
              </button>
            </div>

            <div className="mt-6 text-lg font-medium text-[#16201a] leading-relaxed">
              <MathText text={activeItem.text} />
            </div>
            <QuestionDiagram
              src={activeItem.imageUrl}
              alt={`Question ${currentIndex + 1} diagram`}
              zoomHint={t.study.diagramZoomHint}
              closeLabel={t.study.closeDiagram}
            />

            <div className="mt-6 space-y-3">
              {activeItem.choices.map((choice, cIdx) => {
                const selected = selectedMap[activeItem.questionId] === choice.id;
                return (
                  <button
                    key={choice.id}
                    type="button"
                    onClick={() =>
                      setSelectedMap((prev) => ({
                        ...prev,
                        [activeItem.questionId]: choice.id,
                      }))
                    }
                    className={`w-full flex items-start gap-3.5 p-4 text-left rounded-lg border transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[#e8f2ec] border-[#15623a] text-[#16201a]'
                        : 'bg-white border-[#dde2d9] text-[#16201a] hover:border-[#9eb1a5]'
                    }`}
                  >
                    <span
                      className={`w-7 h-7 rounded-md shrink-0 flex items-center justify-center font-mono text-xs font-semibold border ${
                        selected
                          ? 'bg-[#15623a] border-[#15623a] text-white'
                          : 'bg-[#f7f8f5] border-[#cfd6cc] text-[#4b5850]'
                      }`}
                    >
                      {CHOICE_LETTERS[cIdx] ?? cIdx + 1}
                    </span>
                    <span className="text-sm sm:text-base leading-snug pt-0.5">
                      <MathText text={choice.text} />
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-8 pt-5 border-t border-[#eff2ec] flex items-center justify-between gap-4">
              <button
                type="button"
                disabled={currentIndex === 0}
                onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold border border-[#cfd6cc] rounded-md disabled:opacity-40 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                {t.runner.previous}
              </button>
              {currentIndex < items.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setCurrentIndex((i) => Math.min(items.length - 1, i + 1))}
                  className="inline-flex items-center gap-1.5 px-5 py-2 text-sm font-semibold text-white bg-[#15623a] rounded-md hover:bg-[#0f4b2c] cursor-pointer"
                >
                  {t.runner.nextQuestion}
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => void finishTimedQuiz(false)}
                  className="inline-flex items-center gap-1.5 px-5 py-2 text-sm font-semibold text-white bg-[#15623a] rounded-md hover:bg-[#0f4b2c] cursor-pointer"
                >
                  {t.customQuiz.submitTimedBtn}
                </button>
              )}
            </div>
          </section>

          <aside className="lg:col-span-4 bg-white border border-[#dde2d9] rounded-xl p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-[#16201a]">
              {t.runner.navigatorTitle}
            </h2>
            <div className="grid grid-cols-5 gap-2">
              {items.map((q, idx) => {
                const isCurrent = idx === currentIndex;
                const isAnswered = selectedMap[q.questionId] !== undefined;
                return (
                  <button
                    key={q.questionId}
                    type="button"
                    onClick={() => setCurrentIndex(idx)}
                    className={`h-10 rounded-md border font-mono tabular-nums text-sm font-semibold cursor-pointer ${
                      isAnswered
                        ? 'bg-[#e8f2ec] border-[#15623a] text-[#15623a]'
                        : 'bg-white border-[#cfd6cc] text-[#4b5850]'
                    } ${isCurrent ? 'ring-2 ring-[#16201a] ring-offset-1' : ''}`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={resetToSetup}
              className="w-full py-2 text-xs font-semibold text-[#4b5850] border border-[#cfd6cc] rounded-md hover:text-[#16201a] cursor-pointer"
            >
              {t.customQuiz.newQuizBtn}
            </button>
          </aside>
        </div>
      </main>
    );
  }

  // ACTIVE INSTANT PRACTICE DRILL VIEW
  if (stage === 'active' && mode === 'practice') {
    const checkedCount = items.filter((item) => checkedMap[item.questionId]).length;
    const correctCount = items.filter(
      (item) =>
        checkedMap[item.questionId] &&
        selectedMap[item.questionId] === item.correctChoiceId,
    ).length;

    return (
      <main className="max-w-5xl mx-auto px-6 py-10 lg:py-14 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#dde2d9]">
          <div>
            <p className="text-xs font-semibold text-[#15623a]">
              {t.gradeWord(grade)} · {items.length} {t.customQuiz.questionsUnit}
            </p>
            <h1 className="font-display text-3xl font-bold text-[#16201a] mt-0.5">
              {t.customQuiz.practiceHeader}
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            {checkedCount > 0 && !activityRecorded && (
              <button
                type="button"
                onClick={() => void handleSavePracticeActivity()}
                className="px-4 py-2 text-sm font-semibold text-white bg-[#15623a] rounded-md hover:bg-[#0f4b2c] cursor-pointer"
              >
                {t.customQuiz.finishPracticeBtn}
              </button>
            )}
            <button
              type="button"
              onClick={resetToSetup}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-[#16201a] bg-white border border-[#cfd6cc] rounded-md hover:border-[#15623a] cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              {t.customQuiz.newQuizBtn}
            </button>
          </div>
        </div>

        {activityMsg && (
          <div className="p-4 bg-[#e8f2ec] border border-[#c3dccd] text-[#15623a] rounded-lg text-sm font-medium">
            {activityMsg}
          </div>
        )}

        {checkedCount > 0 && (
          <p className="text-sm font-semibold text-[#15623a] tabular-nums">
            {t.study.summaryCorrect(correctCount, checkedCount)}
          </p>
        )}

        <div className="space-y-6">
          {items.map((item, idx) => {
            const selectedChoiceId = selectedMap[item.questionId];
            const isChecked = Boolean(checkedMap[item.questionId]);
            const isCorrect = isChecked && selectedChoiceId === item.correctChoiceId;
            return (
              <article
                key={item.questionId}
                className="bg-white border border-[#dde2d9] rounded-xl p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#eff2ec]">
                  <p className="font-mono tabular-nums text-xs font-semibold text-[#15623a]">
                    {t.study.practiceCounter(idx + 1, items.length)} ·{' '}
                    {translateSubjectName(item.subjectName, lang)} · {item.year}
                  </p>
                  <button
                    type="button"
                    disabled={bookmarkBusyId === item.questionId}
                    onClick={() => void handleToggleBookmark(item)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-md border cursor-pointer ${
                      item.isBookmarked
                        ? 'bg-[#e8f2ec] border-[#15623a] text-[#15623a]'
                        : 'bg-white border-[#cfd6cc] text-[#4b5850]'
                    }`}
                  >
                    <Bookmark
                      className={`w-3.5 h-3.5 ${item.isBookmarked ? 'fill-current' : ''}`}
                    />
                    {item.isBookmarked ? t.study.bookmarkedBtn : t.study.bookmarkBtn}
                  </button>
                </div>

                <h2 className="font-sans text-base sm:text-lg font-semibold text-[#16201a] mt-4 leading-relaxed">
                  <MathText text={item.text} />
                </h2>
                <QuestionDiagram
                  src={item.imageUrl}
                  alt={`Question ${idx + 1} diagram`}
                  zoomHint={t.study.diagramZoomHint}
                  closeLabel={t.study.closeDiagram}
                  compact
                />

                <div className="mt-4 grid sm:grid-cols-2 gap-2.5">
                  {item.choices.map((choice, cIdx) => {
                    const isSelected = selectedChoiceId === choice.id;
                    const isChoiceCorrect = choice.id === item.correctChoiceId;
                    let cls =
                      'bg-white border-[#dde2d9] text-[#16201a] hover:border-[#9eb1a5]';
                    if (isChecked) {
                      if (isChoiceCorrect) cls = 'bg-[#e8f2ec] border-[#15623a] text-[#16201a]';
                      else if (isSelected) cls = 'bg-[#fdeceb] border-[#b42318] text-[#16201a]';
                      else cls = 'bg-[#fafbf9] border-[#eff2ec] text-[#66736b]';
                    } else if (isSelected) {
                      cls = 'bg-[#e8f2ec] border-[#15623a] text-[#16201a]';
                    }
                    return (
                      <button
                        key={choice.id}
                        type="button"
                        disabled={isChecked}
                        onClick={() =>
                          setSelectedMap((prev) => ({
                            ...prev,
                            [item.questionId]: choice.id,
                          }))
                        }
                        className={`flex items-start gap-3 p-3.5 text-left rounded-lg border cursor-pointer disabled:cursor-default ${cls}`}
                      >
                        <span
                          className={`w-6 h-6 rounded shrink-0 flex items-center justify-center font-mono text-xs font-semibold border ${
                            isChecked && isChoiceCorrect
                              ? 'bg-[#15623a] border-[#15623a] text-white'
                              : isChecked && isSelected && !isChoiceCorrect
                                ? 'bg-[#b42318] border-[#b42318] text-white'
                                : isSelected
                                  ? 'bg-[#15623a] border-[#15623a] text-white'
                                  : 'bg-[#f7f8f5] border-[#cfd6cc] text-[#4b5850]'
                          }`}
                        >
                          {CHOICE_LETTERS[cIdx] ?? cIdx + 1}
                        </span>
                        <span className="text-sm leading-snug pt-0.5">
                          <MathText text={choice.text} />
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-4">
                  {!isChecked ? (
                    <button
                      type="button"
                      disabled={selectedChoiceId === undefined}
                      onClick={() =>
                        setCheckedMap((prev) => ({ ...prev, [item.questionId]: true }))
                      }
                      className="px-4 py-2 text-sm font-semibold text-white bg-[#15623a] rounded-md hover:bg-[#0f4b2c] disabled:opacity-45 cursor-pointer"
                    >
                      {t.study.checkAnswerBtn}
                    </button>
                  ) : (
                    <span
                      className={`inline-flex items-center gap-1.5 text-sm font-semibold ${
                        isCorrect ? 'text-[#15623a]' : 'text-[#b42318]'
                      }`}
                    >
                      {isCorrect ? (
                        <>
                          <CheckCircle2 className="w-4 h-4" />
                          {t.study.correctFeedback}
                        </>
                      ) : (
                        <>
                          <XCircle className="w-4 h-4" />
                          {t.study.incorrectFeedback}
                        </>
                      )}
                    </span>
                  )}
                </div>

                {isChecked && item.explanation && (
                  <p className="mt-4 pt-3 border-t border-[#eff2ec] text-sm text-[#4b5850] leading-relaxed">
                    <strong className="text-[#16201a]">{t.study.explanationLabel}: </strong>
                    <MathText text={item.explanation} />
                  </p>
                )}
              </article>
            );
          })}
        </div>
      </main>
    );
  }

  // SETUP BUILDER VIEW
  const estMinutes = computeCustomQuizDurationMinutes(
    Math.min(questionCount, Math.max(1, matchingEstimate)),
    2,
  );

  return (
    <main className="max-w-5xl mx-auto px-6 py-10 lg:py-14">
      <div className="max-w-2xl mb-8">
        <p className="inline-flex items-center gap-1.5 text-sm font-medium text-[#15623a] mb-2">
          <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
          {t.customQuiz.eyebrow}
        </p>
        <h1 className="font-display text-4xl font-bold text-[#16201a]">
          {t.customQuiz.title}
        </h1>
        <p className="text-[#4b5850] mt-2 leading-relaxed">{t.customQuiz.subtitle}</p>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-6 p-4 bg-[#fdeceb] border border-[#f5c2bf] text-[#b42318] rounded-md text-sm"
        >
          {error}
        </div>
      )}

      {!user && (
        <div className="mb-6 p-4 bg-[#fdf5e4] border border-[#eccb87] text-[#7a4e05] rounded-lg text-sm flex flex-wrap items-center justify-between gap-3">
          <span>{t.customQuiz.signInNotice}</span>
          <button
            type="button"
            onClick={() => onNavigate({ page: 'auth', mode: 'login' })}
            className="px-4 py-1.5 text-xs font-semibold text-white bg-[#15623a] rounded-md hover:bg-[#0f4b2c] cursor-pointer"
          >
            {t.study.signInBtn}
          </button>
        </div>
      )}

      <section className="bg-white border border-[#dde2d9] rounded-xl p-6 sm:p-8 space-y-8">
        {/* Grade */}
        <div>
          <p className="text-sm font-semibold text-[#16201a] mb-3">{t.customQuiz.gradeLabel}</p>
          <div className="flex flex-wrap gap-2.5">
            {([6, 8, 12] as GradeLevel[]).map((g) => {
              const active = grade === g;
              return (
                <button
                  key={g}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setGrade(g);
                    setSelectedSubjectIds([]);
                    setSelectedYears([]);
                  }}
                  className={`px-5 py-2.5 text-sm font-semibold rounded-md border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#15623a] border-[#15623a] text-white'
                      : 'bg-white border-[#cfd6cc] text-[#16201a] hover:border-[#15623a]'
                  }`}
                >
                  {t.gradeWord(g)}
                </button>
              );
            })}
          </div>
        </div>

        {/* Subjects */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <p className="text-sm font-semibold text-[#16201a]">{t.customQuiz.subjectsLabel}</p>
            <div className="flex items-center gap-3 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setSelectedSubjectIds(availableSubjects.map((s) => s.subjectId))}
                className="text-[#15623a] hover:underline cursor-pointer"
              >
                {t.customQuiz.selectAll}
              </button>
              <button
                type="button"
                onClick={() => setSelectedSubjectIds([])}
                className="text-[#4b5850] hover:underline cursor-pointer"
              >
                {t.customQuiz.clearAll}
              </button>
            </div>
          </div>
          {loadingMeta ? (
            <p className="text-sm text-[#66736b]">{t.exams.loading}</p>
          ) : (
            <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-2.5">
              {availableSubjects.map((sub) => {
                const checked = selectedSubjectIds.includes(sub.subjectId);
                return (
                  <button
                    key={sub.subjectId}
                    type="button"
                    aria-pressed={checked}
                    onClick={() => handleToggleSubject(sub.subjectId)}
                    className={`flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-lg border text-left text-sm transition-colors cursor-pointer ${
                      checked
                        ? 'bg-[#e8f2ec] border-[#15623a] text-[#16201a] font-semibold'
                        : 'bg-[#fafbf9] border-[#dde2d9] text-[#4b5850] hover:border-[#9eb1a5]'
                    }`}
                  >
                    <span className="truncate">{translateSubjectName(sub.subjectName, lang)}</span>
                    <span className="font-mono tabular-nums text-xs text-[#66736b]">
                      {sub.questionCount}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
          <p className="text-xs text-[#66736b] mt-2">{t.customQuiz.allSubjectsHint}</p>
        </div>

        {/* Years */}
        <div>
          <p className="text-sm font-semibold text-[#16201a] mb-3">{t.customQuiz.yearsLabel}</p>
          <div className="flex flex-wrap gap-2">
            {availableYears.map((y) => {
              const active = selectedYears.includes(y);
              return (
                <button
                  key={y}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleToggleYear(y)}
                  className={`px-4 py-2 text-sm font-mono tabular-nums font-semibold rounded-md border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#e8f2ec] border-[#15623a] text-[#15623a]'
                      : 'bg-white border-[#cfd6cc] text-[#4b5850] hover:border-[#15623a]'
                  }`}
                >
                  {y} {t.exams.yearSuffix}
                </button>
              );
            })}
          </div>
          <p className="text-xs text-[#66736b] mt-2">{t.customQuiz.allYearsHint}</p>
        </div>

        {/* Count & Mode */}
        <div className="grid md:grid-cols-2 gap-6 pt-6 border-t border-[#eff2ec]">
          <div>
            <p className="text-sm font-semibold text-[#16201a] mb-3">{t.customQuiz.countLabel}</p>
            <div className="flex flex-wrap gap-2">
              {QUESTION_COUNTS.map((cnt) => (
                <button
                  key={cnt}
                  type="button"
                  aria-pressed={questionCount === cnt}
                  onClick={() => setQuestionCount(cnt)}
                  className={`px-4 py-2 font-mono tabular-nums text-sm font-semibold rounded-md border cursor-pointer ${
                    questionCount === cnt
                      ? 'bg-[#15623a] border-[#15623a] text-white'
                      : 'bg-white border-[#cfd6cc] text-[#16201a] hover:border-[#15623a]'
                  }`}
                >
                  {cnt}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-sm font-semibold text-[#16201a] mb-3">{t.customQuiz.modeLabel}</p>
            <div className="grid sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                aria-pressed={mode === 'practice'}
                onClick={() => setMode('practice')}
                className={`p-3 rounded-lg border text-left cursor-pointer ${
                  mode === 'practice'
                    ? 'bg-[#e8f2ec] border-[#15623a]'
                    : 'bg-white border-[#dde2d9] hover:border-[#9eb1a5]'
                }`}
              >
                <p className="text-sm font-semibold text-[#16201a]">
                  {t.customQuiz.modePracticeTitle}
                </p>
                <p className="text-xs text-[#4b5850] mt-1 leading-snug">
                  {t.customQuiz.modePracticeDesc}
                </p>
              </button>
              <button
                type="button"
                aria-pressed={mode === 'timed'}
                onClick={() => setMode('timed')}
                className={`p-3 rounded-lg border text-left cursor-pointer ${
                  mode === 'timed'
                    ? 'bg-[#e8f2ec] border-[#15623a]'
                    : 'bg-white border-[#dde2d9] hover:border-[#9eb1a5]'
                }`}
              >
                <p className="text-sm font-semibold text-[#16201a]">
                  {t.customQuiz.modeTimedTitle}
                </p>
                <p className="text-xs text-[#4b5850] mt-1 leading-snug">
                  {t.customQuiz.modeTimedDesc}
                </p>
              </button>
            </div>
          </div>
        </div>

        {/* Submit bar */}
        <div className="pt-6 border-t border-[#dde2d9] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="text-sm text-[#4b5850] tabular-nums">
            <strong className="text-[#16201a]">
              {t.customQuiz.availableCount(matchingEstimate)}
            </strong>
            {mode === 'timed' && matchingEstimate > 0 && (
              <span> · {t.customQuiz.minutesEst(estMinutes)}</span>
            )}
          </p>
          <button
            type="button"
            disabled={building || matchingEstimate === 0}
            onClick={() => void handleStartQuiz()}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#15623a] rounded-md hover:bg-[#0f4b2c] disabled:opacity-50 cursor-pointer"
          >
            {building ? t.customQuiz.buildingBtn : user ? t.customQuiz.startBtn : t.study.signInBtn}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>
    </main>
  );
}
