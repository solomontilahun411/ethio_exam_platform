import { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  RotateCcw,
  Trash2,
  XCircle,
} from 'lucide-react';
import { MathText, QuestionDiagram } from '../components/MathText';
import type { AppRoute } from '../components/Navbar';
import { useLanguage } from '../i18n/LanguageContext';
import { translateSubjectName } from '../i18n/translations';
import {
  fetchBookmarks,
  fetchWrongAnswers,
  removeBookmark,
  toggleBookmark,
} from '../lib/api';
import type { SafeUser, StudyQuestionItem } from '../shared/examLogic';

interface StudyPracticePageProps {
  mode: 'wrong' | 'bookmarks';
  user: SafeUser | null;
  onNavigate: (next: AppRoute) => void;
  onStudyChanged: () => void;
}

const CHOICE_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

export function StudyPracticePage({
  mode,
  user,
  onNavigate,
  onStudyChanged,
}: StudyPracticePageProps) {
  const { lang, t } = useLanguage();
  const [items, setItems] = useState<StudyQuestionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedMap, setSelectedMap] = useState<Record<number, number>>({});
  const [checkedMap, setCheckedMap] = useState<Record<number, boolean>>({});
  const [busyBookmarkId, setBusyBookmarkId] = useState<number | null>(null);

  const loadQueue = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError('');
    setSelectedMap({});
    setCheckedMap({});
    try {
      const list = mode === 'wrong' ? await fetchWrongAnswers() : await fetchBookmarks();
      setItems(list);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load revision items.');
    } finally {
      setLoading(false);
    }
  }, [mode, user]);

  useEffect(() => {
    void loadQueue();
  }, [loadQueue]);

  if (!user) {
    return (
      <main className="max-w-3xl mx-auto px-6 py-20 text-center">
        <p className="text-sm font-medium text-[#15623a] mb-2">{t.study.eyebrow}</p>
        <h1 className="font-display text-4xl font-bold text-[#16201a]">
          {t.study.guestTitle}
        </h1>
        <p className="text-[#4b5850] mt-3 max-w-xl mx-auto leading-relaxed">
          {t.study.guestBody}
        </p>
        <button
          type="button"
          onClick={() => onNavigate({ page: 'auth', mode: 'login' })}
          className="mt-8 px-6 py-3 text-sm font-semibold text-white bg-[#15623a] rounded-md hover:bg-[#0f4b2c] cursor-pointer"
        >
          {t.study.signInBtn}
        </button>
      </main>
    );
  }

  const handleToggleBookmark = async (item: StudyQuestionItem) => {
    if (busyBookmarkId === item.questionId) return;
    setBusyBookmarkId(item.questionId);
    setError('');
    try {
      if (mode === 'bookmarks') {
        await removeBookmark(item.questionId);
        setItems((prev) => prev.filter((q) => q.questionId !== item.questionId));
      } else {
        const res = await toggleBookmark(item.examId, item.questionId);
        setItems((prev) =>
          prev.map((q) =>
            q.questionId === item.questionId ? { ...q, isBookmarked: res.bookmarked } : q,
          ),
        );
      }
      onStudyChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update bookmark.');
    } finally {
      setBusyBookmarkId(null);
    }
  };

  const checkedCount = items.filter((item) => checkedMap[item.questionId]).length;
  const correctCount = items.filter(
    (item) =>
      checkedMap[item.questionId] &&
      selectedMap[item.questionId] === item.correctChoiceId,
  ).length;

  return (
    <main className="max-w-5xl mx-auto px-6 py-10 lg:py-14">
      <button
        type="button"
        onClick={() => onNavigate({ page: 'dashboard' })}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#4b5850] hover:text-[#16201a] mb-6 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        {t.study.backToDashboard}
      </button>

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 pb-6 border-b border-[#dde2d9]">
        <div>
          <p className="text-sm font-medium text-[#15623a] mb-1">{t.study.eyebrow}</p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#16201a]">
            {mode === 'wrong' ? t.study.pageTitleWrong : t.study.pageTitleBookmarks}
          </h1>
          <p className="text-sm text-[#4b5850] mt-2 max-w-2xl leading-relaxed">
            {mode === 'wrong' ? t.study.pageSubtitleWrong : t.study.pageSubtitleBookmarks}
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Revision mode"
          className="inline-flex gap-1 p-1 bg-[#eff2ec] rounded-lg self-start shrink-0"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'wrong'}
            onClick={() => onNavigate({ page: 'study', mode: 'wrong' })}
            className={`px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              mode === 'wrong'
                ? 'bg-white text-[#16201a] shadow-xs'
                : 'text-[#4b5850] hover:text-[#16201a]'
            }`}
          >
            {t.study.tabWrong}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'bookmarks'}
            onClick={() => onNavigate({ page: 'study', mode: 'bookmarks' })}
            className={`px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              mode === 'bookmarks'
                ? 'bg-white text-[#16201a] shadow-xs'
                : 'text-[#4b5850] hover:text-[#16201a]'
            }`}
          >
            {t.study.tabBookmarks}
          </button>
        </div>
      </div>

      {checkedCount > 0 && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-lg bg-[#e8f2ec] border border-[#c3dccd] text-sm">
          <span className="font-semibold text-[#15623a] tabular-nums">
            {t.study.summaryCorrect(correctCount, checkedCount)}
          </span>
          <button
            type="button"
            onClick={() => {
              setSelectedMap({});
              setCheckedMap({});
            }}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15623a] hover:underline cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {t.study.tryAgainBtn}
          </button>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mt-6 p-4 bg-[#fdeceb] border border-[#f5c2bf] text-[#b42318] rounded-md text-sm"
        >
          {error}
        </div>
      )}

      {loading ? (
        <div className="py-20 text-center text-sm text-[#4b5850]">{t.study.loading}</div>
      ) : items.length === 0 ? (
        <section className="mt-8 bg-white border border-[#dde2d9] rounded-xl p-10 text-center">
          <h2 className="font-display text-2xl font-bold text-[#16201a]">
            {mode === 'wrong' ? t.study.emptyWrongTitle : t.study.emptyBookmarksTitle}
          </h2>
          <p className="text-sm text-[#4b5850] mt-2 max-w-md mx-auto leading-relaxed">
            {mode === 'wrong' ? t.study.emptyWrongBody : t.study.emptyBookmarksBody}
          </p>
          <button
            type="button"
            onClick={() => onNavigate({ page: 'exams', grade: user.grade })}
            className="mt-6 px-5 py-2.5 text-sm font-semibold text-white bg-[#15623a] rounded-md hover:bg-[#0f4b2c] cursor-pointer"
          >
            {t.study.browseExamsBtn}
          </button>
        </section>
      ) : (
        <div className="mt-8 space-y-6">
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
                  <div>
                    <p className="font-mono tabular-nums text-xs font-semibold text-[#15623a]">
                      {t.study.practiceCounter(idx + 1, items.length)} ·{' '}
                      {t.gradeWord(item.grade)} · {translateSubjectName(item.subjectName, lang)}{' '}
                      · {item.year}
                    </p>
                    <p className="text-xs text-[#66736b] mt-0.5">{item.examTitle}</p>
                  </div>

                  <button
                    type="button"
                    disabled={busyBookmarkId === item.questionId}
                    onClick={() => void handleToggleBookmark(item)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md border transition-colors cursor-pointer disabled:opacity-60 ${
                      mode === 'bookmarks'
                        ? 'bg-white border-[#f5c2bf] text-[#b42318] hover:bg-[#fdeceb]'
                        : item.isBookmarked
                          ? 'bg-[#e8f2ec] border-[#15623a] text-[#15623a]'
                          : 'bg-white border-[#cfd6cc] text-[#4b5850] hover:border-[#16201a]'
                    }`}
                  >
                    {mode === 'bookmarks' ? (
                      <>
                        <Trash2 className="w-3.5 h-3.5" />
                        {t.study.removeBookmarkBtn}
                      </>
                    ) : (
                      <>
                        <Bookmark
                          className={`w-3.5 h-3.5 ${item.isBookmarked ? 'fill-current' : ''}`}
                        />
                        {item.isBookmarked ? t.study.bookmarkedBtn : t.study.bookmarkBtn}
                      </>
                    )}
                  </button>
                </div>

                <h2 className="font-sans text-base sm:text-lg font-semibold text-[#16201a] mt-4 leading-relaxed">
                  <MathText text={item.text} />
                </h2>

                <QuestionDiagram
                  src={item.imageUrl}
                  alt={`${item.examTitle} Q${item.order} diagram`}
                  zoomHint={t.study.diagramZoomHint}
                  closeLabel={t.study.closeDiagram}
                  compact
                />

                <div className="mt-4 grid sm:grid-cols-2 gap-2.5">
                  {item.choices.map((choice, cIdx) => {
                    const isSelected = selectedChoiceId === choice.id;
                    const isChoiceCorrect = choice.id === item.correctChoiceId;
                    const wasPrevWrong =
                      mode === 'wrong' &&
                      !isChecked &&
                      item.yourLastChoiceId === choice.id;

                    let cardClass =
                      'bg-white border-[#dde2d9] text-[#16201a] hover:border-[#9eb1a5]';
                    if (isChecked) {
                      if (isChoiceCorrect) {
                        cardClass = 'bg-[#e8f2ec] border-[#15623a] text-[#16201a]';
                      } else if (isSelected && !isChoiceCorrect) {
                        cardClass = 'bg-[#fdeceb] border-[#b42318] text-[#16201a]';
                      } else {
                        cardClass = 'bg-[#fafbf9] border-[#eff2ec] text-[#66736b]';
                      }
                    } else if (isSelected) {
                      cardClass = 'bg-[#e8f2ec] border-[#15623a] text-[#16201a]';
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
                        className={`flex items-start gap-3 p-3.5 text-left rounded-lg border transition-colors cursor-pointer disabled:cursor-default ${cardClass}`}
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
                        <span className="flex-1 text-sm leading-snug pt-0.5">
                          <MathText text={choice.text} />
                          {wasPrevWrong && (
                            <span className="block text-[11px] text-[#b42318] mt-1 font-medium">
                              {t.study.previousAttemptWrong}
                            </span>
                          )}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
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
                    <div className="flex flex-wrap items-center gap-3">
                      {isCorrect ? (
                        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#15623a]">
                          <CheckCircle2 className="w-4 h-4" />
                          {t.study.correctFeedback}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#b42318]">
                          <XCircle className="w-4 h-4" />
                          {t.study.incorrectFeedback}
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setCheckedMap((prev) => {
                            const next = { ...prev };
                            delete next[item.questionId];
                            return next;
                          });
                          setSelectedMap((prev) => {
                            const next = { ...prev };
                            delete next[item.questionId];
                            return next;
                          });
                        }}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#4b5850] hover:text-[#16201a] cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        {t.study.tryAgainBtn}
                      </button>
                    </div>
                  )}
                </div>

                {isChecked && item.explanation && (
                  <div className="mt-4 pt-3 border-t border-[#eff2ec]">
                    <p className="text-xs font-semibold text-[#16201a] mb-1">
                      {t.study.explanationLabel}
                    </p>
                    <p className="text-sm text-[#4b5850] leading-relaxed">
                      <MathText text={item.explanation} />
                    </p>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}
