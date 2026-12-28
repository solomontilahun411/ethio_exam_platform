import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  CircleSlash,
  Clock,
  Flag,
  Printer,
  RotateCcw,
  WifiOff,
  XCircle,
} from 'lucide-react';
import { MathText, QuestionDiagram } from '../components/MathText';
import { PrintableResultReport } from '../components/PrintableResultReport';
import { useLanguage } from '../i18n/LanguageContext';
import {
  getTranslatedScoreBand,
  translateSubjectName,
} from '../i18n/translations';
import {
  getOfflineAttemptById,
  getSavedOfflinePack,
  saveOfflineAttemptResult,
} from '../lib/offlineStore';
import {
  formatDuration,
  getScoreBandLabel,
  type AttemptResult,
  type SafeUser,
} from '../shared/examLogic';
import { gradeOfflineAttempt, type OfflineExamPack } from '../shared/offlineLogic';
import { buildReportFilename } from '../shared/printReport';

interface OfflineRunnerPageProps {
  examId?: number;
  recordId?: string;
  user: SafeUser | null;
  onExit: () => void;
}

const CHOICE_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

type ReviewFilter = 'all' | 'correct' | 'incorrect' | 'unanswered';

export function OfflineRunnerPage({
  examId,
  recordId,
  user,
  onExit,
}: OfflineRunnerPageProps) {
  const { lang, t } = useLanguage();
  const [pack, setPack] = useState<OfflineExamPack | null>(null);
  const [answersMap, setAnswersMap] = useState<Record<number, number>>({});
  const [flagged, setFlagged] = useState<Record<number, boolean>>({});
  const [currentIndex, setCurrentIndex] = useState(0);
  const [remainingSeconds, setRemainingSeconds] = useState(0);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [result, setResult] = useState<AttemptResult | null>(null);
  const [filter, setFilter] = useState<ReviewFilter>('all');
  const [missing, setMissing] = useState(false);

  const startedAtRef = useRef<string>(new Date().toISOString());
  const answersRef = useRef<Record<number, number>>({});
  const autoSubmittedRef = useRef(false);

  useEffect(() => {
    answersRef.current = answersMap;
  }, [answersMap]);

  useEffect(() => {
    setResult(null);
    setFilter('all');
    setMissing(false);
    setAnswersMap({});
    setFlagged({});
    setCurrentIndex(0);
    autoSubmittedRef.current = false;

    if (recordId) {
      const record = getOfflineAttemptById(recordId);
      if (!record) {
        setMissing(true);
        return;
      }
      setResult(record.result);
      const savedPack = getSavedOfflinePack(record.examId);
      setPack(savedPack);
      return;
    }

    if (examId !== undefined) {
      const savedPack = getSavedOfflinePack(examId);
      if (!savedPack) {
        setMissing(true);
        return;
      }
      setPack(savedPack);
      setRemainingSeconds(savedPack.durationMinutes * 60);
      startedAtRef.current = new Date().toISOString();
      return;
    }

    setMissing(true);
  }, [examId, recordId]);

  const finishOffline = useCallback(
    (expired = false) => {
      if (!pack) return;
      const graded = gradeOfflineAttempt({
        pack,
        answersMap: answersRef.current,
        startedAtIso: startedAtRef.current,
        expired,
      });
      saveOfflineAttemptResult(graded);
      setConfirmOpen(false);
      setResult(graded);
    },
    [pack],
  );

  useEffect(() => {
    if (!pack || result || missing) return;
    const timer = window.setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          if (!autoSubmittedRef.current) {
            autoSubmittedRef.current = true;
            finishOffline(true);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [pack, result, missing, finishOffline]);

  const handlePrintPdf = () => {
    if (!result) return;
    const prevTitle = document.title;
    document.title = buildReportFilename(result.examTitle, result.year, result.score);
    window.print();
    window.setTimeout(() => {
      document.title = prevTitle;
    }, 800);
  };

  const handleRetake = () => {
    if (!pack) return;
    setAnswersMap({});
    answersRef.current = {};
    setFlagged({});
    setCurrentIndex(0);
    setFilter('all');
    setResult(null);
    autoSubmittedRef.current = false;
    startedAtRef.current = new Date().toISOString();
    setRemainingSeconds(pack.durationMinutes * 60);
  };

  if (missing) {
    return (
      <main className="max-w-xl mx-auto px-6 py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-[#16201a]">
          {t.runner.unavailableTitle}
        </h1>
        <button
          type="button"
          onClick={onExit}
          className="mt-6 px-5 py-2.5 text-sm font-semibold text-white bg-[#15623a] rounded-md cursor-pointer"
        >
          {t.runner.backToExams}
        </button>
      </main>
    );
  }

  // Result view with PDF printing
  if (result) {
    const bandKey = getScoreBandLabel(result.score);
    const bandText = getTranslatedScoreBand(result.score, lang);
    const filteredAnswers = result.answers.filter((a) => {
      if (filter === 'correct') return a.isCorrect;
      if (filter === 'incorrect') return a.isAnswered && !a.isCorrect;
      if (filter === 'unanswered') return !a.isAnswered;
      return true;
    });

    return (
      <main className="max-w-5xl mx-auto px-6 py-10 lg:py-14 print:p-0 print:max-w-none">
        <PrintableResultReport
          result={result}
          studentName={user?.fullName}
          isOffline
        />

        <div className="print:hidden">
          <button
            type="button"
            onClick={onExit}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#4b5850] hover:text-[#16201a] mb-6 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            {t.runner.backToExams}
          </button>

          <section className="bg-white border border-[#dde2d9] rounded-xl p-6 sm:p-8">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
              <div>
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15623a] mb-1">
                  <WifiOff className="w-3.5 h-3.5" aria-hidden="true" />
                  {t.result.offlineBadge}
                </p>
                <p className="text-xs text-[#66736b]">
                  {t.gradeWord(result.grade)} ·{' '}
                  {translateSubjectName(result.subjectName, lang)} · {result.year}{' '}
                  {t.exams.yearSuffix}
                </p>
                <h1 className="font-display text-3xl font-bold text-[#16201a] mt-1">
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

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={handlePrintPdf}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-[#15623a] rounded-md hover:bg-[#0f4b2c] cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  {t.result.printPdf}
                </button>
                {pack && (
                  <button
                    type="button"
                    onClick={handleRetake}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-[#16201a] bg-white border border-[#cfd6cc] rounded-md hover:border-[#15623a] hover:text-[#15623a] cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    {t.result.retakeExam}
                  </button>
                )}
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-[#eff2ec] grid grid-cols-2 sm:grid-cols-4 gap-6">
              <div>
                <p className="text-xs text-[#66736b]">{t.result.finalScore}</p>
                <p className="font-mono tabular-nums text-3xl font-semibold text-[#16201a] mt-1">
                  {result.score.toFixed(1)}%
                </p>
              </div>
              <div>
                <p className="text-xs text-[#66736b]">{t.result.correct}</p>
                <p className="font-mono tabular-nums text-3xl font-semibold text-[#15623a] mt-1">
                  {result.correctAnswers}
                  <span className="text-base text-[#66736b] font-normal">
                    /{result.totalQuestions}
                  </span>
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

          <div className="mt-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <h2 className="font-display text-2xl font-bold text-[#16201a]">
              {t.result.reviewTitle}
            </h2>
            <div
              role="group"
              aria-label="Filter reviewed questions"
              className="inline-flex flex-wrap gap-1 p-1 bg-[#eff2ec] rounded-lg self-start"
            >
              {(
                [
                  { key: 'all', label: `${t.result.filterAll} (${result.totalQuestions})` },
                  { key: 'correct', label: `${t.result.filterCorrect} (${result.correctAnswers})` },
                  {
                    key: 'incorrect',
                    label: `${t.result.filterIncorrect} (${result.incorrectAnswers})`,
                  },
                  {
                    key: 'unanswered',
                    label: `${t.result.filterUnanswered} (${result.unansweredQuestions})`,
                  },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  aria-pressed={filter === tab.key}
                  onClick={() => setFilter(tab.key)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    filter === tab.key
                      ? 'bg-white text-[#16201a] shadow-xs'
                      : 'text-[#4b5850] hover:text-[#16201a]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-5">
            {filteredAnswers.length === 0 ? (
              <div className="p-8 bg-white border border-[#dde2d9] rounded-xl text-center text-sm text-[#4b5850]">
                {t.result.noFilterMatch}
              </div>
            ) : (
              filteredAnswers.map((item) => (
                <article
                  key={item.questionId}
                  className="bg-white border border-[#dde2d9] rounded-xl p-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#eff2ec]">
                    <span className="font-mono tabular-nums text-xs font-semibold text-[#66736b]">
                      {t.result.questionLabel(item.order)}
                    </span>
                    {item.isCorrect ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15623a]">
                        <CheckCircle2 className="w-4 h-4" />
                        {t.result.statusCorrect}
                      </span>
                    ) : item.isAnswered ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#b42318]">
                        <XCircle className="w-4 h-4" />
                        {t.result.statusIncorrect}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#a66906]">
                        <CircleSlash className="w-4 h-4" />
                        {t.result.statusUnanswered}
                      </span>
                    )}
                  </div>

                  <h3 className="font-sans text-base font-semibold text-[#16201a] mt-4 leading-relaxed">
                    <MathText text={item.question} />
                  </h3>

                  <QuestionDiagram
                    src={item.imageUrl}
                    alt={`${t.result.questionLabel(item.order)} diagram`}
                    zoomHint={t.study.diagramZoomHint}
                    closeLabel={t.study.closeDiagram}
                    compact
                  />

                  <div className="mt-4 grid sm:grid-cols-2 gap-3 text-sm">
                    <div className="p-3 rounded-md bg-[#f7f8f5] border border-[#dde2d9]">
                      <p className="text-xs text-[#66736b] mb-1">{t.result.yourAnswer}</p>
                      <p
                        className={`font-medium ${
                          item.isCorrect
                            ? 'text-[#15623a]'
                            : item.isAnswered
                              ? 'text-[#b42318]'
                              : 'text-[#66736b]'
                        }`}
                      >
                        {item.yourAnswer ? (
                          <MathText text={item.yourAnswer} />
                        ) : (
                          t.result.noAnswerSelected
                        )}
                      </p>
                    </div>
                    <div className="p-3 rounded-md bg-[#e8f2ec] border border-[#c3dccd]">
                      <p className="text-xs text-[#3b5d49] mb-1">{t.result.correctAnswer}</p>
                      <p className="font-medium text-[#16201a]">
                        {item.correctAnswer ? <MathText text={item.correctAnswer} /> : '—'}
                      </p>
                    </div>
                  </div>

                  {item.explanation && (
                    <div className="mt-4 pt-3 border-t border-[#eff2ec]">
                      <p className="text-xs font-semibold text-[#16201a] mb-1">
                        {t.result.explanation}
                      </p>
                      <p className="text-sm text-[#4b5850] leading-relaxed">
                        <MathText text={item.explanation} />
                      </p>
                    </div>
                  )}
                </article>
              ))
            )}
          </div>
        </div>
      </main>
    );
  }

  if (!pack) {
    return (
      <main className="max-w-5xl mx-auto px-6 py-20 text-center text-sm text-[#4b5850]">
        {t.runner.loading}
      </main>
    );
  }

  const questions = pack.questions;
  const activeQuestion = questions[currentIndex];
  const answeredCount = Object.keys(answersMap).length;
  const unansweredCount = questions.length - answeredCount;
  const flaggedCount = Object.values(flagged).filter(Boolean).length;
  const isTimeLow = remainingSeconds <= 120;

  return (
    <main className="max-w-7xl mx-auto px-6 py-8 lg:py-10">
      <div className="mb-4 px-4 py-2.5 rounded-lg bg-[#e8f2ec] border border-[#c3dccd] text-xs font-semibold text-[#15623a] flex items-center gap-2">
        <WifiOff className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>{t.pwa.offlineRunnerBanner}</span>
      </div>

      {/* Exam Header Strip */}
      <div className="bg-white border border-[#dde2d9] rounded-xl px-5 py-4 mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="text-xs text-[#66736b]">
            {t.gradeWord(pack.grade)} · {translateSubjectName(pack.subjectName, lang)} ·{' '}
            {pack.year} {t.exams.yearSuffix}
          </p>
          <h1 className="font-display text-xl md:text-2xl font-bold text-[#16201a] mt-0.5">
            {pack.title}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-5">
          <div className="text-sm tabular-nums text-[#4b5850]">
            <span className="font-semibold text-[#16201a]">{answeredCount}</span> /{' '}
            {questions.length} {t.runner.answeredSuffix}
          </div>

          <div
            aria-live="polite"
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-md font-mono tabular-nums text-sm font-semibold border ${
              isTimeLow
                ? 'bg-[#fdf5e4] border-[#eccb87] text-[#a66906]'
                : 'bg-[#f7f8f5] border-[#dde2d9] text-[#16201a]'
            }`}
          >
            {isTimeLow ? (
              <AlertTriangle className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Clock className="w-4 h-4 text-[#15623a]" aria-hidden="true" />
            )}
            <span>{formatDuration(remainingSeconds)}</span>
            {isTimeLow && <span className="font-sans text-xs">{t.runner.timeLow}</span>}
          </div>

          <button
            type="button"
            onClick={() => setConfirmOpen(true)}
            className="px-4 py-2 text-sm font-semibold text-white bg-[#15623a] rounded-md hover:bg-[#0f4b2c] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.runner.submitExam}
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <section
          aria-label={`Question ${currentIndex + 1} of ${questions.length}`}
          className="lg:col-span-8 bg-white border border-[#dde2d9] rounded-xl p-6 sm:p-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#eff2ec]">
            <p className="text-sm font-semibold text-[#16201a] font-mono tabular-nums">
              {t.runner.questionOf(currentIndex + 1, questions.length)}
            </p>
            <button
              type="button"
              aria-pressed={Boolean(flagged[activeQuestion.id])}
              onClick={() =>
                setFlagged((prev) => ({
                  ...prev,
                  [activeQuestion.id]: !prev[activeQuestion.id],
                }))
              }
              className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-md border transition-colors cursor-pointer ${
                flagged[activeQuestion.id]
                  ? 'bg-[#fdf5e4] border-[#eccb87] text-[#a66906]'
                  : 'bg-white border-[#cfd6cc] text-[#4b5850] hover:border-[#16201a]'
              }`}
            >
              <Flag className="w-3.5 h-3.5" />
              {flagged[activeQuestion.id] ? t.runner.flagged : t.runner.flagForReview}
            </button>
          </div>

          <div className="mt-6 text-lg font-medium text-[#16201a] leading-relaxed">
            <MathText text={activeQuestion.text} />
          </div>

          <QuestionDiagram
            src={activeQuestion.imageUrl}
            alt={`Question ${currentIndex + 1} diagram`}
            zoomHint={t.study.diagramZoomHint}
            closeLabel={t.study.closeDiagram}
          />

          <fieldset className="mt-6 space-y-3">
            <legend className="sr-only">
              Choose one answer for question {currentIndex + 1}
            </legend>
            {activeQuestion.choices.map((choice, cIdx) => {
              const selected = answersMap[activeQuestion.id] === choice.id;
              return (
                <label
                  key={choice.id}
                  className={`flex items-start gap-3.5 p-4 rounded-lg border cursor-pointer transition-colors ${
                    selected
                      ? 'bg-[#e8f2ec] border-[#15623a] text-[#16201a]'
                      : 'bg-white border-[#dde2d9] text-[#16201a] hover:border-[#9eb1a5] hover:bg-[#f7f8f5]'
                  }`}
                >
                  <input
                    type="radio"
                    name={`offline-question-${activeQuestion.id}`}
                    checked={selected}
                    onChange={() =>
                      setAnswersMap((prev) => ({
                        ...prev,
                        [activeQuestion.id]: choice.id,
                      }))
                    }
                    className="sr-only"
                  />
                  <span
                    aria-hidden="true"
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
                </label>
              );
            })}
          </fieldset>

          <div className="mt-8 pt-5 border-t border-[#eff2ec] flex items-center justify-between gap-4">
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-[#16201a] bg-white border border-[#cfd6cc] rounded-md hover:border-[#16201a] disabled:opacity-40 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              {t.runner.previous}
            </button>

            {currentIndex < questions.length - 1 ? (
              <button
                type="button"
                onClick={() =>
                  setCurrentIndex((i) => Math.min(questions.length - 1, i + 1))
                }
                className="inline-flex items-center gap-1.5 px-5 py-2 text-sm font-semibold text-white bg-[#15623a] rounded-md hover:bg-[#0f4b2c] cursor-pointer"
              >
                {t.runner.nextQuestion}
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmOpen(true)}
                className="inline-flex items-center gap-1.5 px-5 py-2 text-sm font-semibold text-white bg-[#15623a] rounded-md hover:bg-[#0f4b2c] cursor-pointer"
              >
                {t.runner.reviewAndSubmit}
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </section>

        <aside className="lg:col-span-4 bg-white border border-[#dde2d9] rounded-xl p-6">
          <h2 className="font-display text-lg font-bold text-[#16201a]">
            {t.runner.navigatorTitle}
          </h2>
          <p className="text-xs text-[#66736b] mt-1 tabular-nums">
            {answeredCount} {t.runner.answeredWord} · {unansweredCount}{' '}
            {t.runner.unansweredWord}
            {flaggedCount > 0 ? ` · ${flaggedCount} ${t.runner.flaggedWord}` : ''}
          </p>

          <div className="mt-4 grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-4 gap-2">
            {questions.map((q, idx) => {
              const isCurrent = idx === currentIndex;
              const isAnswered = answersMap[q.id] !== undefined;
              const isFlagged = Boolean(flagged[q.id]);

              let btnClass =
                'bg-white border-[#cfd6cc] text-[#4b5850] hover:border-[#16201a]';
              if (isFlagged && isAnswered) {
                btnClass = 'bg-[#fdf5e4] border-[#15623a] text-[#16201a]';
              } else if (isFlagged) {
                btnClass = 'bg-[#fdf5e4] border-[#d9a238] text-[#a66906]';
              } else if (isAnswered) {
                btnClass = 'bg-[#e8f2ec] border-[#15623a] text-[#15623a]';
              }
              if (isCurrent) {
                btnClass += ' ring-2 ring-[#16201a] ring-offset-1';
              }

              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setCurrentIndex(idx)}
                  aria-current={isCurrent ? 'step' : undefined}
                  aria-label={`Go to question ${idx + 1}`}
                  className={`relative h-11 rounded-md border font-mono tabular-nums text-sm font-semibold transition-colors cursor-pointer ${btnClass}`}
                >
                  {idx + 1}
                  {isFlagged && (
                    <Flag
                      className="w-2.5 h-2.5 absolute top-1 right-1 text-[#a66906]"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onExit}
            className="mt-6 w-full py-2 text-xs font-semibold text-[#4b5850] border border-[#cfd6cc] rounded-md hover:border-[#16201a] hover:text-[#16201a] cursor-pointer"
          >
            {t.runner.backToExams}
          </button>
        </aside>
      </div>

      {confirmOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="offline-submit-title"
          className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
        >
          <div className="bg-white border border-[#dde2d9] rounded-xl max-w-md w-full p-6">
            <h2
              id="offline-submit-title"
              className="font-display text-2xl font-bold text-[#16201a]"
            >
              {t.runner.dialogTitle}
            </h2>
            <p className="text-sm text-[#4b5850] mt-2 leading-relaxed tabular-nums">
              {answeredCount} / {questions.length} {t.runner.answeredSuffix}.{' '}
              {unansweredCount > 0 ? `${unansweredCount} ${t.runner.unansweredWord}.` : ''}
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="px-4 py-2 text-sm font-semibold text-[#16201a] border border-[#cfd6cc] rounded-md hover:bg-[#f7f8f5] cursor-pointer"
              >
                {t.runner.dialogContinue}
              </button>
              <button
                type="button"
                onClick={() => finishOffline(false)}
                className="px-5 py-2 text-sm font-semibold text-white bg-[#15623a] rounded-md hover:bg-[#0f4b2c] cursor-pointer"
              >
                {t.runner.dialogConfirm}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
