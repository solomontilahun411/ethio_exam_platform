import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Printer,
  RotateCcw,
  Search,
  Shuffle,
} from 'lucide-react';
import { MathText } from '../components/MathText';
import { useLanguage } from '../i18n/LanguageContext';
import { translateSubjectName } from '../i18n/translations';
import {
  fetchFormulaState,
  toggleFormulaBookmark,
  updateFormulaMastery,
} from '../lib/api';
import type { SafeUser } from '../shared/examLogic';
import {
  computeFlashcardMastery,
  filterFormulas,
  FORMULA_DECK,
  shuffleFormulaDeck,
  type FormulaCard,
  type FormulaGrade,
  type FormulaMasteryStatus,
  type FormulaSubject,
} from '../shared/formulasLogic';

interface FormulasPageProps {
  user: SafeUser | null;
}

const GUEST_BOOKMARKS_KEY = 'ethioexam_formula_bookmarks_v1';
const GUEST_MASTERY_KEY = 'ethioexam_formula_mastery_v1';

const SUBJECT_OPTIONS: Array<'All' | FormulaSubject> = [
  'All',
  'Mathematics',
  'Physics',
  'Chemistry',
];

const GRADE_OPTIONS: Array<'All' | FormulaGrade> = ['All', 8, 12];

function readGuestBookmarks(): string[] {
  try {
    const raw = localStorage.getItem(GUEST_BOOKMARKS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string') : [];
  } catch {
    return [];
  }
}

function readGuestMastery(): Record<string, FormulaMasteryStatus> {
  try {
    const raw = localStorage.getItem(GUEST_MASTERY_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function FormulasPage({ user }: FormulasPageProps) {
  const { lang, t } = useLanguage();
  const [tab, setTab] = useState<'sheet' | 'flashcards'>('sheet');
  const [subject, setSubject] = useState<'All' | FormulaSubject>('All');
  const [grade, setGrade] = useState<'All' | FormulaGrade>('All');
  const [query, setQuery] = useState('');
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);

  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>(() =>
    user ? [] : readGuestBookmarks(),
  );
  const [mastery, setMastery] = useState<Record<string, FormulaMasteryStatus>>(() =>
    user ? {} : readGuestMastery(),
  );

  // Flashcard state
  const [deckOrder, setDeckOrder] = useState<FormulaCard[]>(() => FORMULA_DECK);
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    if (user) {
      fetchFormulaState()
        .then((res) => {
          if (!active) return;
          setBookmarkedIds(res.bookmarkedIds);
          setMastery(res.mastery);
        })
        .catch(() => {});
    } else {
      setBookmarkedIds(readGuestBookmarks());
      setMastery(readGuestMastery());
    }
    return () => {
      active = false;
    };
  }, [user]);

  const filteredSheet = useMemo(
    () =>
      filterFormulas(FORMULA_DECK, {
        subject,
        grade,
        query,
        onlyBookmarked,
        bookmarkedIds,
      }),
    [subject, grade, query, onlyBookmarked, bookmarkedIds],
  );

  const filteredDeck = useMemo(
    () =>
      filterFormulas(deckOrder, {
        subject,
        grade,
        query,
        onlyBookmarked,
        bookmarkedIds,
      }),
    [deckOrder, subject, grade, query, onlyBookmarked, bookmarkedIds],
  );

  useEffect(() => {
    setCardIndex(0);
    setFlipped(false);
  }, [subject, grade, query, onlyBookmarked]);

  const safeIndex =
    filteredDeck.length > 0 ? Math.min(cardIndex, filteredDeck.length - 1) : 0;
  const activeCard = filteredDeck[safeIndex] ?? null;

  const masterySummary = useMemo(
    () => computeFlashcardMastery(FORMULA_DECK, mastery),
    [mastery],
  );

  const handleToggleBookmark = useCallback(
    async (formulaId: string) => {
      setBusyId(formulaId);
      if (user) {
        try {
          const res = await toggleFormulaBookmark(formulaId);
          setBookmarkedIds(res.bookmarkedIds);
        } catch {
          // ignore transient errors
        } finally {
          setBusyId(null);
        }
      } else {
        setBookmarkedIds((prev) => {
          const next = prev.includes(formulaId)
            ? prev.filter((id) => id !== formulaId)
            : [...prev, formulaId];
          try {
            localStorage.setItem(GUEST_BOOKMARKS_KEY, JSON.stringify(next));
          } catch {
            // ignore storage quota
          }
          return next;
        });
        setBusyId(null);
      }
    },
    [user],
  );

  const handleSetMastery = useCallback(
    async (formulaId: string, status: FormulaMasteryStatus) => {
      setBusyId(formulaId);
      if (user) {
        try {
          const res = await updateFormulaMastery(formulaId, status);
          setMastery(res.mastery);
        } catch {
          // ignore transient errors
        } finally {
          setBusyId(null);
        }
      } else {
        setMastery((prev) => {
          const next = { ...prev };
          if (status === 'unseen') delete next[formulaId];
          else next[formulaId] = status;
          try {
            localStorage.setItem(GUEST_MASTERY_KEY, JSON.stringify(next));
          } catch {
            // ignore storage quota
          }
          return next;
        });
        setBusyId(null);
      }

      if (tab === 'flashcards' && filteredDeck.length > 1) {
        setFlipped(false);
        setCardIndex((prev) => (prev + 1) % filteredDeck.length);
      }
    },
    [user, tab, filteredDeck.length],
  );

  const handleShuffle = () => {
    setDeckOrder(shuffleFormulaDeck(FORMULA_DECK));
    setCardIndex(0);
    setFlipped(false);
  };

  const handlePrev = useCallback(() => {
    if (filteredDeck.length === 0) return;
    setFlipped(false);
    setCardIndex((prev) => (prev - 1 + filteredDeck.length) % filteredDeck.length);
  }, [filteredDeck.length]);

  const handleNext = useCallback(() => {
    if (filteredDeck.length === 0) return;
    setFlipped(false);
    setCardIndex((prev) => (prev + 1) % filteredDeck.length);
  }, [filteredDeck.length]);

  useEffect(() => {
    if (tab !== 'flashcards' || !activeCard) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      if (e.code === 'Space') {
        e.preventDefault();
        setFlipped((prev) => !prev);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrev();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [tab, activeCard, handleNext, handlePrev]);

  const resetFilters = () => {
    setSubject('All');
    setGrade('All');
    setQuery('');
    setOnlyBookmarked(false);
  };

  return (
    <main className="max-w-7xl mx-auto px-6 py-10 lg:py-14 space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-6 border-b border-[#dde2d9] print:border-b-2 print:border-[#16201a]">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-[#15623a] mb-1.5">{t.formulas.eyebrow}</p>
          <h1 className="font-display text-4xl font-bold text-[#16201a] text-balance">
            {t.formulas.title}
          </h1>
          <p className="text-sm text-[#4b5850] mt-2 leading-relaxed">{t.formulas.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 print:hidden">
          <div className="inline-flex rounded-lg border border-[#cfd6cc] bg-white p-1">
            <button
              type="button"
              onClick={() => setTab('sheet')}
              className={`px-4 py-1.5 text-sm font-semibold rounded-md transition-colors cursor-pointer ${
                tab === 'sheet'
                  ? 'bg-[#15623a] text-white'
                  : 'text-[#4b5850] hover:text-[#16201a]'
              }`}
            >
              {t.formulas.tabSheet}
            </button>
            <button
              type="button"
              onClick={() => setTab('flashcards')}
              className={`px-4 py-1.5 text-sm font-semibold rounded-md transition-colors cursor-pointer ${
                tab === 'flashcards'
                  ? 'bg-[#15623a] text-white'
                  : 'text-[#4b5850] hover:text-[#16201a]'
              }`}
            >
              {t.formulas.tabFlashcards}
            </button>
          </div>
          {tab === 'sheet' && (
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-[#16201a] bg-white border border-[#cfd6cc] rounded-md hover:border-[#15623a] cursor-pointer"
            >
              <Printer className="w-4 h-4" aria-hidden="true" />
              {t.formulas.printSheetBtn}
            </button>
          )}
        </div>
      </div>

      {/* Mastery Summary Bar */}
      <div className="bg-white border border-[#dde2d9] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
            <span className="font-semibold text-[#16201a] tabular-nums">
              {t.formulas.masteryLabel(masterySummary.knownCount, masterySummary.total)}
            </span>
            <span className="text-[#a66906] font-medium tabular-nums">
              {t.formulas.reviewCountLabel(masterySummary.reviewCount)}
            </span>
          </div>
          <div className="mt-2 h-2 w-full bg-[#eff2ec] rounded-sm overflow-hidden">
            <div
              className="h-full bg-[#15623a] transition-all duration-300"
              style={{ width: `${masterySummary.percent}%` }}
            />
          </div>
        </div>
        {!user && (
          <p className="text-xs text-[#66736b] sm:max-w-[260px] leading-snug">
            {t.formulas.guestSyncNote}
          </p>
        )}
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 print:hidden">
        <div className="flex flex-wrap items-center gap-2">
          {SUBJECT_OPTIONS.map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => setSubject(opt)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md border transition-colors cursor-pointer ${
                subject === opt
                  ? 'bg-[#15623a] border-[#15623a] text-white'
                  : 'bg-white border-[#cfd6cc] text-[#4b5850] hover:border-[#15623a]'
              }`}
            >
              {opt === 'All' ? t.formulas.allSubjects : translateSubjectName(opt, lang)}
            </button>
          ))}

          <span className="mx-1 h-5 w-px bg-[#dde2d9] hidden sm:inline-block" aria-hidden="true" />

          {GRADE_OPTIONS.map((opt) => (
            <button
              key={String(opt)}
              type="button"
              onClick={() => setGrade(opt)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md border transition-colors cursor-pointer ${
                grade === opt
                  ? 'bg-[#16201a] border-[#16201a] text-white'
                  : 'bg-white border-[#cfd6cc] text-[#4b5850] hover:border-[#16201a]'
              }`}
            >
              {opt === 'All' ? t.formulas.allGrades : t.gradeWord(opt)}
            </button>
          ))}

          <button
            type="button"
            onClick={() => setOnlyBookmarked((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md border transition-colors cursor-pointer ${
              onlyBookmarked
                ? 'bg-[#e8f2ec] border-[#15623a] text-[#15623a]'
                : 'bg-white border-[#cfd6cc] text-[#4b5850] hover:border-[#15623a]'
            }`}
          >
            <Bookmark className={`w-3.5 h-3.5 ${onlyBookmarked ? 'fill-current' : ''}`} />
            {t.formulas.bookmarkedOnly} ({bookmarkedIds.length})
          </button>
        </div>

        <div className="relative w-full lg:w-72">
          <Search
            className="w-4 h-4 text-[#66736b] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.formulas.searchPlaceholder}
            className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-[#cfd6cc] rounded-md text-[#16201a] placeholder:text-[#86928a] focus:border-[#15623a] focus:outline-none"
          />
        </div>
      </div>

      {/* Empty State */}
      {(tab === 'sheet' ? filteredSheet.length === 0 : filteredDeck.length === 0) ? (
        <section className="bg-white border border-[#dde2d9] rounded-xl p-12 text-center">
          <h2 className="font-display text-2xl font-bold text-[#16201a]">
            {t.formulas.emptyTitle}
          </h2>
          <p className="text-sm text-[#4b5850] mt-2">{t.formulas.emptyBody}</p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 px-5 py-2 text-sm font-semibold text-white bg-[#15623a] rounded-md hover:bg-[#0f4b2c] cursor-pointer"
          >
            {t.formulas.resetFiltersBtn}
          </button>
        </section>
      ) : tab === 'sheet' ? (
        /* FORMULA SHEET GRID */
        <div className="grid md:grid-cols-2 gap-5 print:grid-cols-2 print:gap-3">
          {filteredSheet.map((card) => {
            const isBookmarked = bookmarkedIds.includes(card.id);
            const st = mastery[card.id] ?? 'unseen';
            return (
              <article
                key={card.id}
                className="bg-white border border-[#dde2d9] rounded-xl p-6 flex flex-col justify-between gap-4 break-inside-avoid print:p-4 print:border-[#9eb1a5]"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold text-[#15623a]">
                        {translateSubjectName(card.subject, lang)} ·{' '}
                        {lang === 'am' ? card.topicAm : card.topicEn} · {t.gradeWord(card.grade)}
                      </p>
                      <h2 className="font-display text-lg font-bold text-[#16201a] mt-1">
                        <MathText text={lang === 'am' ? card.titleAm : card.titleEn} />
                      </h2>
                    </div>
                    <button
                      type="button"
                      disabled={busyId === card.id}
                      onClick={() => void handleToggleBookmark(card.id)}
                      className={`print:hidden inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-md border shrink-0 cursor-pointer ${
                        isBookmarked
                          ? 'bg-[#e8f2ec] border-[#15623a] text-[#15623a]'
                          : 'bg-white border-[#cfd6cc] text-[#4b5850] hover:border-[#15623a]'
                      }`}
                    >
                      <Bookmark
                        className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-current' : ''}`}
                      />
                      {isBookmarked ? t.formulas.bookmarkedBtn : t.formulas.bookmarkBtn}
                    </button>
                  </div>

                  <div className="mt-4 py-4 px-3 rounded-lg bg-[#f7f8f5] border border-[#eff2ec] text-center text-base overflow-x-auto">
                    <MathText text={card.latex} />
                  </div>

                  <p className="mt-3 text-xs text-[#4b5850] leading-relaxed">
                    <MathText text={lang === 'am' ? card.variablesAm : card.variablesEn} />
                  </p>
                </div>

                <div className="pt-3 border-t border-[#eff2ec] flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs text-[#66736b] leading-snug flex-1 min-w-[200px]">
                    <strong className="text-[#16201a]">{t.formulas.examTipLabel}: </strong>
                    <MathText text={lang === 'am' ? card.tipAm : card.tipEn} />
                  </p>
                  {st !== 'unseen' && (
                    <span
                      className={`print:hidden text-[11px] font-semibold shrink-0 ${
                        st === 'known' ? 'text-[#15623a]' : 'text-[#a66906]'
                      }`}
                    >
                      {st === 'known' ? t.formulas.knownBadge : t.formulas.reviewBadge}
                    </span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        /* INTERACTIVE FLASHCARDS */
        activeCard && (
          <section className="max-w-3xl mx-auto space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#4b5850]">
              <span className="font-mono tabular-nums font-semibold text-[#16201a]">
                {t.formulas.cardCounter(safeIndex + 1, filteredDeck.length)}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleShuffle}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 font-semibold text-[#16201a] bg-white border border-[#cfd6cc] rounded-md hover:border-[#15623a] cursor-pointer"
                >
                  <Shuffle className="w-3.5 h-3.5" aria-hidden="true" />
                  {t.formulas.shuffleBtn}
                </button>
                <button
                  type="button"
                  disabled={busyId === activeCard.id}
                  onClick={() => void handleToggleBookmark(activeCard.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 font-semibold rounded-md border cursor-pointer ${
                    bookmarkedIds.includes(activeCard.id)
                      ? 'bg-[#e8f2ec] border-[#15623a] text-[#15623a]'
                      : 'bg-white border-[#cfd6cc] text-[#4b5850] hover:border-[#15623a]'
                  }`}
                >
                  <Bookmark
                    className={`w-3.5 h-3.5 ${
                      bookmarkedIds.includes(activeCard.id) ? 'fill-current' : ''
                    }`}
                  />
                  {bookmarkedIds.includes(activeCard.id)
                    ? t.formulas.bookmarkedBtn
                    : t.formulas.bookmarkBtn}
                </button>
              </div>
            </div>

            {/* Flip Card Surface */}
            <button
              type="button"
              onClick={() => setFlipped((prev) => !prev)}
              aria-pressed={flipped}
              className="w-full min-h-[340px] text-left bg-white border-2 border-[#dde2d9] hover:border-[#15623a] rounded-2xl p-8 sm:p-10 flex flex-col justify-between transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs font-semibold text-[#15623a]">
                  {translateSubjectName(activeCard.subject, lang)} ·{' '}
                  {lang === 'am' ? activeCard.topicAm : activeCard.topicEn} ·{' '}
                  {t.gradeWord(activeCard.grade)}
                </p>
                <span className="text-xs font-semibold text-[#66736b]">
                  {flipped ? t.formulas.backLabel : t.formulas.frontLabel}
                </span>
              </div>

              {!flipped ? (
                <div className="my-auto py-8 text-center space-y-4">
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#16201a]">
                    <MathText text={lang === 'am' ? activeCard.titleAm : activeCard.titleEn} />
                  </h2>
                  <p className="text-base text-[#4b5850] max-w-xl mx-auto leading-relaxed">
                    <MathText text={lang === 'am' ? activeCard.promptAm : activeCard.promptEn} />
                  </p>
                </div>
              ) : (
                <div className="my-auto py-6 space-y-5">
                  <div className="py-5 px-4 rounded-xl bg-[#f7f8f5] border border-[#dde2d9] text-center text-lg sm:text-xl overflow-x-auto">
                    <MathText text={activeCard.latex} />
                  </div>
                  <div className="grid sm:grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-xs font-semibold text-[#16201a] mb-1">
                        {t.formulas.variablesLabel}
                      </p>
                      <p className="text-[#4b5850] leading-relaxed">
                        <MathText
                          text={lang === 'am' ? activeCard.variablesAm : activeCard.variablesEn}
                        />
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-[#15623a] mb-1">
                        {t.formulas.examTipLabel}
                      </p>
                      <p className="text-[#4b5850] leading-relaxed">
                        <MathText text={lang === 'am' ? activeCard.tipAm : activeCard.tipEn} />
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between gap-2 text-xs text-[#66736b] pt-4 border-t border-[#eff2ec]">
                <span>{flipped ? t.formulas.tapToHide : t.formulas.tapToReveal}</span>
                {mastery[activeCard.id] && (
                  <span
                    className={`font-semibold ${
                      mastery[activeCard.id] === 'known' ? 'text-[#15623a]' : 'text-[#a66906]'
                    }`}
                  >
                    {mastery[activeCard.id] === 'known'
                      ? t.formulas.knownBadge
                      : t.formulas.reviewBadge}
                  </span>
                )}
              </div>
            </button>

            {/* Navigation & Self-Rating Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrev}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-[#16201a] bg-white border border-[#cfd6cc] rounded-md hover:border-[#15623a] cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  {t.formulas.prevBtn}
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-[#16201a] bg-white border border-[#cfd6cc] rounded-md hover:border-[#15623a] cursor-pointer"
                >
                  {t.formulas.nextBtn}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={busyId === activeCard.id}
                  onClick={() => void handleSetMastery(activeCard.id, 'review')}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-[#a66906] bg-[#fef7e6] border border-[#f2d08b] rounded-md hover:bg-[#fcecc5] cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  {t.formulas.reviewAgainBtn}
                </button>
                <button
                  type="button"
                  disabled={busyId === activeCard.id}
                  onClick={() => void handleSetMastery(activeCard.id, 'known')}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-white bg-[#15623a] rounded-md hover:bg-[#0f4b2c] cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  {t.formulas.knowItBtn}
                </button>
              </div>
            </div>

            <p className="text-center text-xs text-[#66736b]">{t.formulas.keyboardHint}</p>
          </section>
        )
      )}
    </main>
  );
}
