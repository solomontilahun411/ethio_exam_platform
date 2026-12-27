import { ArrowRight, PlayCircle } from 'lucide-react';
import type { AppRoute } from '../components/Navbar';
import { useLanguage } from '../i18n/LanguageContext';
import {
  getTranslatedScoreBand,
  translateSubjectName,
} from '../i18n/translations';
import {
  getScoreBandLabel,
  type DashboardData,
  type SafeUser,
} from '../shared/examLogic';

interface DashboardPageProps {
  user: SafeUser | null;
  dashboard: DashboardData | null;
  loading: boolean;
  error: string;
  onNavigate: (next: AppRoute) => void;
}

export function DashboardPage({
  user,
  dashboard,
  loading,
  error,
  onNavigate,
}: DashboardPageProps) {
  const { lang, t } = useLanguage();

  if (!user) {
    return (
      <main className="max-w-3xl mx-auto px-6 py-20 text-center">
        <p className="text-sm font-medium text-[#15623a] mb-2">{t.dashboard.guestEyebrow}</p>
        <h1 className="font-display text-4xl font-bold text-[#16201a] text-balance">
          {t.dashboard.guestTitle}
        </h1>
        <p className="text-[#4b5850] mt-3 max-w-xl mx-auto leading-relaxed">
          {t.dashboard.guestBody}
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <button
            type="button"
            onClick={() => onNavigate({ page: 'auth', mode: 'register' })}
            className="px-6 py-3 text-sm font-semibold text-white bg-[#15623a] rounded-md hover:bg-[#0f4b2c] cursor-pointer"
          >
            {t.home.closingGuest}
          </button>
          <button
            type="button"
            onClick={() => onNavigate({ page: 'auth', mode: 'login' })}
            className="px-6 py-3 text-sm font-semibold text-[#16201a] bg-white border border-[#cfd6cc] rounded-md hover:border-[#15623a] cursor-pointer"
          >
            {t.nav.signIn}
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-7xl mx-auto px-6 py-12 lg:py-16">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
        <div>
          <p className="text-sm font-medium text-[#15623a] mb-1">
            {t.gradeWord(user.grade)} · {t.dashboard.progressOverview}
          </p>
          <h1 className="font-display text-4xl font-bold text-[#16201a]">
            {user.fullName}
          </h1>
        </div>
        <button
          type="button"
          onClick={() => onNavigate({ page: 'exams', grade: user.grade })}
          className="inline-flex items-center gap-1.5 px-5 py-2.5 text-sm font-semibold text-white bg-[#15623a] rounded-md hover:bg-[#0f4b2c] whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto"
        >
          {t.dashboard.startGradeExam(user.grade)}
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-6 p-4 bg-[#fdeceb] border border-[#f5c2bf] text-[#b42318] rounded-md text-sm"
        >
          {error}
        </div>
      )}

      {loading || !dashboard ? (
        <div className="py-16 text-center text-sm text-[#4b5850]">{t.dashboard.loading}</div>
      ) : (
        <>
          {/* Summary KPI Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 border border-[#dde2d9] bg-white rounded-xl overflow-hidden">
            <div className="p-6 border-r border-b lg:border-b-0 border-[#dde2d9]">
              <p className="text-xs text-[#66736b]">{t.dashboard.completedExams}</p>
              <p className="font-mono tabular-nums text-3xl font-semibold text-[#16201a] mt-1">
                {dashboard.submittedCount}
              </p>
            </div>
            <div className="p-6 border-b lg:border-b-0 lg:border-r border-[#dde2d9]">
              <p className="text-xs text-[#66736b]">{t.dashboard.averageScore}</p>
              <p className="font-mono tabular-nums text-3xl font-semibold text-[#16201a] mt-1">
                {dashboard.submittedCount > 0 ? `${dashboard.averageScore.toFixed(1)}%` : '—'}
              </p>
            </div>
            <div className="p-6 border-r border-[#dde2d9]">
              <p className="text-xs text-[#66736b]">{t.dashboard.bestScore}</p>
              <p className="font-mono tabular-nums text-3xl font-semibold text-[#15623a] mt-1">
                {dashboard.submittedCount > 0 ? `${dashboard.bestScore.toFixed(1)}%` : '—'}
              </p>
            </div>
            <div className="p-6">
              <p className="text-xs text-[#66736b]">{t.dashboard.questionsPracticed}</p>
              <p className="font-mono tabular-nums text-3xl font-semibold text-[#16201a] mt-1">
                {dashboard.totalQuestionsAnswered}
              </p>
            </div>
          </div>

          {dashboard.totalAttempts === 0 ? (
            <section className="mt-8 bg-white border border-[#dde2d9] rounded-xl p-10 text-center">
              <h2 className="font-display text-2xl font-bold text-[#16201a]">
                {t.dashboard.emptyTitle}
              </h2>
              <p className="text-sm text-[#4b5850] mt-2 max-w-md mx-auto">
                {t.dashboard.emptyBody(user.grade)}
              </p>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'exams', grade: user.grade })}
                className="mt-6 px-5 py-2.5 text-sm font-semibold text-white bg-[#15623a] rounded-md hover:bg-[#0f4b2c] cursor-pointer"
              >
                {t.dashboard.browseGradeExams(user.grade)}
              </button>
            </section>
          ) : (
            <div className="mt-8 grid lg:grid-cols-12 gap-8 items-start">
              {/* Subject Mastery */}
              <section className="lg:col-span-5 bg-white border border-[#dde2d9] rounded-xl p-6">
                <h2 className="font-display text-xl font-bold text-[#16201a]">
                  {t.dashboard.masteryTitle}
                </h2>
                <p className="text-xs text-[#66736b] mt-1">{t.dashboard.masteryBody}</p>

                {dashboard.subjectProgress.length === 0 ? (
                  <p className="text-sm text-[#4b5850] mt-6">{t.dashboard.masteryEmpty}</p>
                ) : (
                  <div className="mt-6 space-y-5">
                    {dashboard.subjectProgress.map((sp) => {
                      const bandKey = getScoreBandLabel(sp.averageScore);
                      const bandText = getTranslatedScoreBand(sp.averageScore, lang);
                      return (
                        <div key={sp.subjectId}>
                          <div className="flex items-baseline justify-between gap-2 text-sm">
                            <span className="font-semibold text-[#16201a]">
                              {translateSubjectName(sp.subjectName, lang)}
                            </span>
                            <span className="font-mono tabular-nums text-xs text-[#4b5850]">
                              {sp.averageScore.toFixed(1)}% · {bandText}
                            </span>
                          </div>
                          <div className="mt-1.5 h-2 w-full bg-[#eff2ec] rounded-sm overflow-hidden">
                            <div
                              className={`h-full transition-all duration-300 ${
                                bandKey === 'Strong'
                                  ? 'bg-[#15623a]'
                                  : bandKey === 'Developing'
                                    ? 'bg-[#a66906]'
                                    : 'bg-[#b42318]'
                              }`}
                              style={{ width: `${Math.max(4, Math.min(100, sp.averageScore))}%` }}
                            />
                          </div>
                          <p className="text-xs text-[#66736b] mt-1 tabular-nums">
                            {sp.attemptsCount}{' '}
                            {sp.attemptsCount === 1
                              ? t.dashboard.attemptSingular
                              : t.dashboard.attemptPlural}{' '}
                            · {t.dashboard.bestLabel} {sp.bestScore.toFixed(1)}%
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}

                {dashboard.focusSubjects.length > 0 && (
                  <div className="mt-6 pt-4 border-t border-[#eff2ec]">
                    <p className="text-xs font-semibold text-[#16201a]">
                      {t.dashboard.focusTitle}
                    </p>
                    <p className="text-sm text-[#4b5850] mt-1">
                      {t.dashboard.focusBody(
                        dashboard.focusSubjects
                          .map((s) => translateSubjectName(s, lang))
                          .join(', '),
                      )}
                    </p>
                  </div>
                )}
              </section>

              {/* Attempt History Table */}
              <section className="lg:col-span-7 bg-white border border-[#dde2d9] rounded-xl p-6 overflow-hidden">
                <h2 className="font-display text-xl font-bold text-[#16201a]">
                  {t.dashboard.recentTitle}
                </h2>
                <p className="text-xs text-[#66736b] mt-1">{t.dashboard.recentBody}</p>

                <div className="mt-5 overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-[#dde2d9] text-xs font-medium text-[#66736b]">
                        <th className="py-2.5 pr-4">{t.dashboard.colExam}</th>
                        <th className="py-2.5 px-3">{t.dashboard.colGrade}</th>
                        <th className="py-2.5 px-3">{t.dashboard.colStatus}</th>
                        <th className="py-2.5 px-3 text-right">{t.dashboard.colScore}</th>
                        <th className="py-2.5 pl-3 text-right">{t.dashboard.colAction}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#eff2ec]">
                      {dashboard.recentAttempts.map((attempt) => (
                        <tr key={attempt.id}>
                          <td className="py-3.5 pr-4">
                            <p className="font-medium text-[#16201a]">{attempt.examTitle}</p>
                            <p className="text-xs text-[#66736b]">
                              {translateSubjectName(attempt.subjectName, lang)} ·{' '}
                              {new Date(attempt.startedAt).toLocaleDateString()}
                            </p>
                          </td>
                          <td className="py-3.5 px-3 tabular-nums text-[#4b5850]">
                            G{attempt.grade}
                          </td>
                          <td className="py-3.5 px-3 text-xs font-medium text-[#4b5850]">
                            {attempt.status === 'submitted'
                              ? t.dashboard.statusSubmitted
                              : attempt.status === 'in_progress'
                                ? t.dashboard.statusInProgress
                                : t.dashboard.statusExpired}
                          </td>
                          <td className="py-3.5 px-3 text-right font-mono tabular-nums font-medium text-[#16201a]">
                            {attempt.status === 'in_progress'
                              ? '—'
                              : `${attempt.score.toFixed(1)}%`}
                          </td>
                          <td className="py-3.5 pl-3 text-right whitespace-nowrap">
                            {attempt.status === 'in_progress' ? (
                              <button
                                type="button"
                                onClick={() =>
                                  onNavigate({ page: 'runner', attemptId: attempt.id })
                                }
                                className="inline-flex items-center gap-1 text-xs font-semibold text-[#15623a] hover:underline cursor-pointer"
                              >
                                <PlayCircle className="w-3.5 h-3.5" />
                                {t.dashboard.resume}
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() =>
                                  onNavigate({ page: 'result', attemptId: attempt.id })
                                }
                                className="text-xs font-semibold text-[#15623a] hover:underline cursor-pointer"
                              >
                                {t.dashboard.review}
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </div>
          )}
        </>
      )}
    </main>
  );
}
