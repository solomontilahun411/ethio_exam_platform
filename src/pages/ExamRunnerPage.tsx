import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  Clock,
  Flag,
} from 'lucide-react';
import { MathText, QuestionDiagram } from '../components/MathText';
import { useLanguage } from '../i18n/LanguageContext';
import { translateSubjectName } from '../i18n/translations';
import {
  fetchAttempt,
  fetchStudyOverview,
  saveAttemptAnswer,
  submitAttempt,
  toggleBookmark,
} from '../lib/api';
import {
  formatDuration,
  type ActiveAttemptPayload,
  type AttemptAnswerInput,
} from '../shared/examLogic';

interface ExamRunnerPageProps {
  attemptId: number;
  onFinished: (attemptId: number) => void;
  onExit: () => void;
}

const CHOICE_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

export function ExamRunnerPage({
  attemptId,
  onFinished,
  onExit,
}: ExamRunnerPageProps) {
  const { lang, t } = useLanguage();
  const [data, setData] = useState<ActiveAttemptPayload | null>(null);
  const [answersMap, setAnswersMap] = useState<Record<number, number>>({});
  const [flagged, setFlagged] = useState<Record<number, boolean>>({});
  const [bookmarkedIds, setBookmarkedIds] = useState<Set<number>>(new Set());
  const [bookmarkBusyId, setBookmarkBusyId] = useState<number | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [remainingSeconds, setRemainingSeconds] = useState<number>(0);
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const answersRef = useRef<Record<number, number>>({});
  const autoSubmittedRef = useRef(false);

  useEffect(() => {
    answersRef.current = answersMap;
  }, [answersMap]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    fetchAttempt(attemptId)
      .then((payload) => {
        if (!active) return;
        if (payload.attempt.status !== 'in_progress') {
          onFinished(attemptId);
          return;
        }
        const initialMap: Record<number, number> = {};
        for (const a of payload.answers) {
          initialMap[a.questionId] = a.selectedChoiceId;
        }
        setData(payload);
        setAnswersMap(initialMap);
        answersRef.current = initialMap;
        setRemainingSeconds(payload.remainingSeconds);
        void fetchStudyOverview()
          .then((overview) => {
            if (active) setBookmarkedIds(new Set(overview.bookmarkedQuestionIds));
          })
          .catch(() => {
            // Non-blocking: bookmarks still work on toggle.
          });
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Unable to load exam attempt.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [attemptId, onFinished]);

  const handleFinalSubmit = useCallback(async () => {
    if (submitting) return;
    setSubmitting(true);
    setError('');
    try {
      const answersList: AttemptAnswerInput[] = Object.entries(answersRef.current).map(
        ([qId, cId]) => ({
          questionId: Number(qId),
          selectedChoiceId: Number(cId),
        }),
      );
      await submitAttempt(attemptId, answersList);
      setConfirmOpen(false);
      onFinished(attemptId);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not submit exam.');
      setSubmitting(false);
    }
  }, [attemptId, onFinished, submitting]);

  // Countdown timer ticking every second
  useEffect(() => {
    if (!data || loading) return;
    const timer = window.setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          if (!autoSubmittedRef.current) {
            autoSubmittedRef.current = true;
            void handleFinalSubmit();
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [data, loading, handleFinalSubmit]);

  const handleSelectChoice = async (questionId: number, choiceId: number) => {
    setAnswersMap((prev) => ({ ...prev, [questionId]: choiceId }));
    setSaveState('saving');
    try {
      const res = await saveAttemptAnswer(attemptId, {
        questionId,
        selectedChoiceId: choiceId,
      });
      setRemainingSeconds(res.remainingSeconds);
      setSaveState('saved');
    } catch (err) {
      setSaveState('error');
      setError(err instanceof Error ? err.message : 'Failed to autosave answer.');
    }
  };

  const toggleFlag = (questionId: number) => {
    setFlagged((prev) => ({ ...prev, [questionId]: !prev[questionId] }));
  };

  const handleToggleBookmark = async (questionId: number) => {
    if (!data || bookmarkBusyId === questionId) return;
    setBookmarkBusyId(questionId);
    try {
      const res = await toggleBookmark(data.exam.id, questionId);
      setBookmarkedIds((prev) => {
        const next = new Set(prev);
        if (res.bookmarked) next.add(questionId);
        else next.delete(questionId);
        return next;
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update bookmark.');
    } finally {
      setBookmarkBusyId(null);
    }
  };

  if (loading) {
    return (
      <main className="max-w-5xl mx-auto px-6 py-20 text-center text-sm text-[#4b5850]">
        {t.runner.loading}
      </main>
    );
  }

  if (!data) {
    return (
      <main className="max-w-xl mx-auto px-6 py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-[#16201a]">
          {t.runner.unavailableTitle}
        </h1>
        <p className="text-sm text-[#4b5850] mt-2">{error || t.runner.unavailableTitle}</p>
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

  const questions = data.exam.questions;
  const activeQuestion = questions[currentIndex];
  const answeredCount = Object.keys(answersMap).length;
  const unansweredCount = questions.length - answeredCount;
  const flaggedCount = Object.values(flagged).filter(Boolean).length;
  const isTimeLow = remainingSeconds <= 120;

  return (
    <main className="max-w-7xl mx-auto px-6 py-8 lg:py-10">
      {/* Exam Header Strip */}
      <div className="bg-white border border-[#dde2d9] rounded-xl px-5 py-4 mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="text-xs text-[#66736b]">
            {t.gradeWord(data.exam.grade)} ·{' '}
            {translateSubjectName(data.exam.subjectName, lang)} · {data.exam.year}
          </p>
          <h1 className="font-display text-xl md:text-2xl font-bold text-[#16201a] mt-0.5">
            {data.exam.title}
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
            disabled={submitting}
            className="px-4 py-2 text-sm font-semibold text-white bg-[#15623a] rounded-md hover:bg-[#0f4b2c] transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
          >
            {t.runner.submitExam}
          </button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-5 p-3.5 bg-[#fdeceb] border border-[#f5c2bf] text-[#b42318] rounded-md text-sm"
        >
          {error}
        </div>
      )}

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Left: Active Question */}
        <section
          aria-label={`Question ${currentIndex + 1} of ${questions.length}`}
          className="lg:col-span-8 bg-white border border-[#dde2d9] rounded-xl p-6 sm:p-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#eff2ec]">
            <p className="text-sm font-semibold text-[#16201a] font-mono tabular-nums">
              {t.runner.questionOf(currentIndex + 1, questions.length)}
            </p>
            <div className="flex items-center gap-4">
              {saveState === 'saving' && (
                <span className="text-xs text-[#66736b]">{t.runner.saving}</span>
              )}
              {saveState === 'saved' && (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-[#15623a]">
                  <Check className="w-3.5 h-3.5" /> {t.runner.saved}
                </span>
              )}
              <button
                type="button"
                aria-pressed={bookmarkedIds.has(activeQuestion.id)}
                disabled={bookmarkBusyId === activeQuestion.id}
                onClick={() => handleToggleBookmark(activeQuestion.id)}
                className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-md border transition-colors cursor-pointer disabled:opacity-60 ${
                  bookmarkedIds.has(activeQuestion.id)
                    ? 'bg-[#e8f2ec] border-[#15623a] text-[#15623a]'
                    : 'bg-white border-[#cfd6cc] text-[#4b5850] hover:border-[#16201a]'
                }`}
              >
                <Bookmark
                  className={`w-3.5 h-3.5 ${bookmarkedIds.has(activeQuestion.id) ? 'fill-current' : ''}`}
                />
                {bookmarkedIds.has(activeQuestion.id)
                  ? t.study.bookmarkedBtn
                  : t.study.bookmarkBtn}
              </button>
              <button
                type="button"
                aria-pressed={Boolean(flagged[activeQuestion.id])}
                onClick={() => toggleFlag(activeQuestion.id)}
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
            <legend className="sr-only">Choose one answer for question {currentIndex + 1}</legend>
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
                    name={`question-${activeQuestion.id}`}
                    checked={selected}
                    onChange={() => handleSelectChoice(activeQuestion.id, choice.id)}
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

          {/* Navigation Controls */}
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
                onClick={() => setCurrentIndex((i) => Math.min(questions.length - 1, i + 1))}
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

        {/* Right: Question Palette */}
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

              let btnClass = 'bg-white border-[#cfd6cc] text-[#4b5850] hover:border-[#16201a]';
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
                  aria-label={`Go to question ${idx + 1}${isAnswered ? ', answered' : ', unanswered'}${isFlagged ? ', flagged' : ''}`}
                  className={`relative h-11 rounded-md border font-mono tabular-nums text-sm font-semibold transition-colors cursor-pointer ${btnClass}`}
                >
                  {idx + 1}
                  {isFlagged && (
                    <Flag
                      className="w-2.5 h-2.5 absolute top-1 right-1 text-[#a66906]"
                      aria-hidden="true"
                    />
                  )}
                  {isFlagged && isAnswered && (
                    <Check
                      className="w-2.5 h-2.5 absolute bottom-1 left-1 text-[#15623a]"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>

          <div className="mt-5 pt-4 border-t border-[#eff2ec] grid grid-cols-2 gap-y-2 text-xs text-[#4b5850]">
            <span className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-xs bg-[#e8f2ec] border border-[#15623a]" />
              {t.runner.answeredWord}
            </span>
            <span className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-xs bg-white border border-[#cfd6cc]" />
              {t.runner.unansweredWord}
            </span>
            <span className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-xs bg-[#fdf5e4] border border-[#d9a238]" />
              {t.runner.flaggedWord}
            </span>
            <span className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-xs bg-white border border-[#16201a] ring-1 ring-[#16201a]" />
              {t.runner.currentWord}
            </span>
          </div>

          <button
            type="button"
            onClick={onExit}
            className="mt-6 w-full py-2 text-xs font-semibold text-[#4b5850] border border-[#cfd6cc] rounded-md hover:border-[#16201a] hover:text-[#16201a] cursor-pointer"
          >
            {t.runner.saveReturnLater}
          </button>
        </aside>
      </div>

      {/* Confirmation Dialog */}
      {confirmOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="submit-dialog-title"
          className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
        >
          <div className="bg-white border border-[#dde2d9] rounded-xl max-w-md w-full p-6">
            <h2
              id="submit-dialog-title"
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
                disabled={submitting}
                onClick={handleFinalSubmit}
                className="px-5 py-2 text-sm font-semibold text-white bg-[#15623a] rounded-md hover:bg-[#0f4b2c] disabled:opacity-60 cursor-pointer"
              >
                {submitting ? t.runner.submitting : t.runner.dialogConfirm}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
