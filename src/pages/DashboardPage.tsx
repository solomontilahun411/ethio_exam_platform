import { ArrowRight, PlayCircle } from 'lucide-react';
import type { AppRoute } from '../components/Navbar';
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
  if (!user) {
    return (
      <main className="max-w-3xl mx-auto px-6 py-20 text-center">
        <p className="text-sm font-medium text-[#15623a] mb-2">Student Progress</p>
        <h1 className="font-display text-4xl font-bold text-[#16201a] text-balance">
          Track every mock exam in one place.
        </h1>
        <p className="text-[#4b5850] mt-3 max-w-xl mx-auto leading-relaxed">
          Sign in or create a free student account to save timed exam attempts, monitor
          subject mastery, and review past explanations anytime.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <button
            type="button"
            onClick={() => onNavigate({ page: 'auth', mode: 'register' })}
            className="px-6 py-3 text-sm font-semibold text-white bg-[#15623a] rounded-md hover:bg-[#0f4b2c] cursor-pointer"
          >
            Create Student Account
          </button>
          <button
            type="button"
            onClick={() => onNavigate({ page: 'auth', mode: 'login' })}
            className="px-6 py-3 text-sm font-semibold text-[#16201a] bg-white border border-[#cfd6cc] rounded-md hover:border-[#15623a] cursor-pointer"
          >
            Sign In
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
            Grade {user.grade} · Progress Overview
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
          Start Grade {user.grade} Exam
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
        <div className="py-16 text-center text-sm text-[#4b5850]">
          Loading your progress metrics...
        </div>
      ) : (
        <>
          {/* Summary KPI Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 border border-[#dde2d9] bg-white rounded-xl overflow-hidden">
            <div className="p-6 border-r border-b lg:border-b-0 border-[#dde2d9]">
              <p className="text-xs text-[#66736b]">Completed Exams</p>
              <p className="font-mono tabular-nums text-3xl font-semibold text-[#16201a] mt-1">
                {dashboard.submittedCount}
              </p>
            </div>
            <div className="p-6 border-b lg:border-b-0 lg:border-r border-[#dde2d9]">
              <p className="text-xs text-[#66736b]">Average Score</p>
              <p className="font-mono tabular-nums text-3xl font-semibold text-[#16201a] mt-1">
                {dashboard.submittedCount > 0 ? `${dashboard.averageScore.toFixed(1)}%` : '—'}
              </p>
            </div>
            <div className="p-6 border-r border-[#dde2d9]">
              <p className="text-xs text-[#66736b]">Best Score</p>
              <p className="font-mono tabular-nums text-3xl font-semibold text-[#15623a] mt-1">
                {dashboard.submittedCount > 0 ? `${dashboard.bestScore.toFixed(1)}%` : '—'}
              </p>
            </div>
            <div className="p-6">
              <p className="text-xs text-[#66736b]">Questions Practiced</p>
              <p className="font-mono tabular-nums text-3xl font-semibold text-[#16201a] mt-1">
                {dashboard.totalQuestionsAnswered}
              </p>
            </div>
          </div>

          {dashboard.totalAttempts === 0 ? (
            <section className="mt-8 bg-white border border-[#dde2d9] rounded-xl p-10 text-center">
              <h2 className="font-display text-2xl font-bold text-[#16201a]">
                No exam attempts yet
              </h2>
              <p className="text-sm text-[#4b5850] mt-2 max-w-md mx-auto">
                Take your first Grade {user.grade} practice paper to unlock subject
                mastery scores and full answer review history.
              </p>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'exams', grade: user.grade })}
                className="mt-6 px-5 py-2.5 text-sm font-semibold text-white bg-[#15623a] rounded-md hover:bg-[#0f4b2c] cursor-pointer"
              >
                Browse Grade {user.grade} Exams
              </button>
            </section>
          ) : (
            <div className="mt-8 grid lg:grid-cols-12 gap-8 items-start">
              {/* Subject Mastery */}
              <section className="lg:col-span-5 bg-white border border-[#dde2d9] rounded-xl p-6">
                <h2 className="font-display text-xl font-bold text-[#16201a]">
                  Subject Mastery
                </h2>
                <p className="text-xs text-[#66736b] mt-1">
                  Average accuracy across submitted papers.
                </p>

                {dashboard.subjectProgress.length === 0 ? (
                  <p className="text-sm text-[#4b5850] mt-6">
                    Submit an in-progress exam to see your subject breakdown.
                  </p>
                ) : (
                  <div className="mt-6 space-y-5">
                    {dashboard.subjectProgress.map((sp) => {
                      const band = getScoreBandLabel(sp.averageScore);
                      return (
                        <div key={sp.subjectId}>
                          <div className="flex items-baseline justify-between gap-2 text-sm">
                            <span className="font-semibold text-[#16201a]">
                              {sp.subjectName}
                            </span>
                            <span className="font-mono tabular-nums text-xs text-[#4b5850]">
                              {sp.averageScore.toFixed(1)}% · {band}
                            </span>
                          </div>
                          <div className="mt-1.5 h-2 w-full bg-[#eff2ec] rounded-sm overflow-hidden">
                            <div
                              className={`h-full transition-all duration-300 ${
                                band === 'Strong'
                                  ? 'bg-[#15623a]'
                                  : band === 'Developing'
                                    ? 'bg-[#a66906]'
                                    : 'bg-[#b42318]'
                              }`}
                              style={{ width: `${Math.max(4, Math.min(100, sp.averageScore))}%` }}
                            />
                          </div>
                          <p className="text-xs text-[#66736b] mt-1 tabular-nums">
                            {sp.attemptsCount}{' '}
                            {sp.attemptsCount === 1 ? 'attempt' : 'attempts'} · Best{' '}
                            {sp.bestScore.toFixed(1)}%
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}

                {dashboard.focusSubjects.length > 0 && (
                  <div className="mt-6 pt-4 border-t border-[#eff2ec]">
                    <p className="text-xs font-semibold text-[#16201a]">
                      Recommended focus
                    </p>
                    <p className="text-sm text-[#4b5850] mt-1">
                      Spend extra revision time on{' '}
                      <strong>{dashboard.focusSubjects.join(', ')}</strong> to bring
                      averages above 70%.
                    </p>
                  </div>
                )}
              </section>

              {/* Attempt History Table */}
              <section className="lg:col-span-7 bg-white border border-[#dde2d9] rounded-xl p-6 overflow-hidden">
                <h2 className="font-display text-xl font-bold text-[#16201a]">
                  Recent Attempts
                </h2>
                <p className="text-xs text-[#66736b] mt-1">
                  Open any submitted paper to review explanations or resume active sessions.
                </p>

                <div className="mt-5 overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-[#dde2d9] text-xs font-medium text-[#66736b]">
                        <th className="py-2.5 pr-4">Exam</th>
                        <th className="py-2.5 px-3">Grade</th>
                        <th className="py-2.5 px-3">Status</th>
                        <th className="py-2.5 px-3 text-right">Score</th>
                        <th className="py-2.5 pl-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#eff2ec]">
                      {dashboard.recentAttempts.map((attempt) => (
                        <tr key={attempt.id}>
                          <td className="py-3.5 pr-4">
                            <p className="font-medium text-[#16201a]">{attempt.examTitle}</p>
                            <p className="text-xs text-[#66736b]">
                              {attempt.subjectName} ·{' '}
                              {new Date(attempt.startedAt).toLocaleDateString()}
                            </p>
                          </td>
                          <td className="py-3.5 px-3 tabular-nums text-[#4b5850]">
                            G{attempt.grade}
                          </td>
                          <td className="py-3.5 px-3 text-xs font-medium text-[#4b5850]">
                            {attempt.status === 'submitted'
                              ? 'Submitted'
                              : attempt.status === 'in_progress'
                                ? 'In progress'
                                : 'Expired'}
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
                                Resume
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() =>
                                  onNavigate({ page: 'result', attemptId: attempt.id })
                                }
                                className="text-xs font-semibold text-[#15623a] hover:underline cursor-pointer"
                              >
                                Review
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
