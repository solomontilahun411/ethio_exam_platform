import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  CircleSlash,
  Printer,
  RotateCcw,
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
  fetchAttemptResult,
  fetchStudyOverview,
  startExamAttempt,
  toggleBookmark,
} from '../lib/api';
import {
  formatDuration,
  getScoreBandLabel,
  type AttemptResult,
} from '../shared/examLogic';
import { buildReportFilename } from '../shared/printReport';

interface ResultReviewPageProps {
  attemptId: number;
  studentName?: string;
  onNavigate: (next: AppRoute) => void;
  onRetakeStarted: (newAttemptId: number) => void;
}

type ReviewFilter = 'all' | 'correct' | 'incorrect' | 'unanswered';

export function ResultReviewPage({
  attemptId,
  studentName,
  onNavigate,
  onRetakeStarted,
}: ResultReviewPageProps) {
  const { lang, t } = useLanguage();
  const [result, setResult] = useState<AttemptResult | null>(null);
  const [filter, setFilter] = useState<ReviewFilter>('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retaking, setRetaking] = useState(false);
  const [bookmarkedIds, setBookmarkedIds] = useState<Set<number>>(new Set());
  const [bookmarkBusyId, setBookmarkBusyId] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    fetchAttemptResult(attemptId)
      .then((res) => {
        if (!active) return;
        setResult(res);
        void fetchStudyOverview()
          .then((overview) => {
            if (active) setBookmarkedIds(new Set(overview.bookmarkedQuestionIds));
          })
          .catch(() => {
            // Non-blocking
          });
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Unable to load results.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [attemptId]);

  const handleToggleBookmark = async (questionId: number) => {
    if (!result || bookmarkBusyId === questionId) return;
    setBookmarkBusyId(questionId);
    try {
      const res = await toggleBookmark(result.examId, questionId);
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

  const handleRetake = async () => {
    if (!result) return;
    setRetaking(true);
    try {
      const started = await startExamAttempt(result.examId);
      onRetakeStarted(started.attempt.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not restart exam.');
      setRetaking(false);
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

  if (loading) {
    return (
      <main className="max-w-5xl mx-auto px-6 py-20 text-center text-sm text-[#4b5850]">
        {t.result.loading}
      </main>
    );
  }

  if (!result) {
    return (
      <main className="max-w-xl mx-auto px-6 py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-[#16201a]">
          {t.result.unavailableTitle}
        </h1>
        <p className="text-sm text-[#4b5850] mt-2">{error || t.result.unavailableTitle}</p>
        <button
          type="button"
          onClick={() => onNavigate({ page: 'dashboard' })}
          className="mt-6 px-5 py-2.5 text-sm font-semibold text-white bg-[#15623a] rounded-md cursor-pointer"
        >
          {t.result.goDashboard}
        </button>
      </main>
    );
  }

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
      <PrintableResultReport result={result} studentName={studentName} />

      <div className="print:hidden">
      <button
        type="button"
        onClick={() => onNavigate({ page: 'dashboard' })}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#4b5850] hover:text-[#16201a] mb-6 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        {t.result.backDashboard}
      </button>

      {/* Summary Banner */}
      <section className="bg-white border border-[#dde2d9] rounded-xl p-6 sm:p-8">
        <div className="space-y-5">
          <div>
            <p className="text-xs text-[#66736b]">
              {t.gradeWord(result.grade)} ·{' '}
              {translateSubjectName(result.subjectName, lang)} · {result.year} ·{' '}
              {result.status === 'expired' ? t.result.expiredAuto : t.result.submitted}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#16201a] mt-1 leading-tight">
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

          <div className="flex flex-wrap items-center gap-2.5">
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
              disabled={retaking}
              onClick={handleRetake}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-[#16201a] bg-white border border-[#cfd6cc] rounded-md hover:border-[#15623a] hover:text-[#15623a] cursor-pointer disabled:opacity-60"
            >
              <RotateCcw className="w-4 h-4" />
              {retaking ? t.result.starting : t.result.retakeExam}
            </button>
            <button
              type="button"
              onClick={() => onNavigate({ page: 'exams', grade: result.grade })}
              className="px-4 py-2 text-sm font-semibold text-[#15623a] bg-[#e8f2ec] border border-[#c3dccd] rounded-md hover:bg-[#d8ebdf] cursor-pointer"
            >
              {t.result.moreGradeExams(result.grade)}
            </button>
            {result.incorrectAnswers > 0 && (
              <button
                type="button"
                onClick={() => onNavigate({ page: 'study', mode: 'wrong' })}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-[#a66906] bg-[#fdf5e4] border border-[#eccb87] rounded-md hover:bg-[#faebc9] cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                {t.study.retryWrongTitle}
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

      {/* Answer Review Header & Filter */}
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

      {/* Question Breakdown List */}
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
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    aria-pressed={bookmarkedIds.has(item.questionId)}
                    disabled={bookmarkBusyId === item.questionId}
                    onClick={() => handleToggleBookmark(item.questionId)}
                    className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-md border transition-colors cursor-pointer disabled:opacity-60 ${
                      bookmarkedIds.has(item.questionId)
                        ? 'bg-[#e8f2ec] border-[#15623a] text-[#15623a]'
                        : 'bg-white border-[#cfd6cc] text-[#4b5850] hover:border-[#16201a]'
                    }`}
                  >
                    <Bookmark
                      className={`w-3.5 h-3.5 ${bookmarkedIds.has(item.questionId) ? 'fill-current' : ''}`}
                    />
                    {bookmarkedIds.has(item.questionId)
                      ? t.study.bookmarkedBtn
                      : t.study.bookmarkBtn}
                  </button>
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
