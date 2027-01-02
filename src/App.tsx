import { useCallback, useEffect, useState } from 'react';
import { Footer } from './components/Footer';
import { Navbar, type AppRoute } from './components/Navbar';
import { OfflineIndicator } from './components/OfflineIndicator';
import {
  fetchDashboard,
  fetchStudyOverview,
  fetchSubjects,
  setAuthToken,
  startExamAttempt,
  updateDailyGoal,
} from './lib/api';
import { cacheCatalogSubjects, getCachedCatalogSubjects } from './lib/offlineStore';
import { AboutPage } from './pages/AboutPage';
import { AdminPanelPage } from './pages/AdminPanelPage';
import { AuthPage } from './pages/AuthPage';
import { CustomQuizPage } from './pages/CustomQuizPage';
import { DashboardPage } from './pages/DashboardPage';
import { ExamRunnerPage } from './pages/ExamRunnerPage';
import { ExamsPage } from './pages/ExamsPage';
import { FormulasPage } from './pages/FormulasPage';
import { HomePage } from './pages/HomePage';
import { OfflineRunnerPage } from './pages/OfflineRunnerPage';
import { ProfilePage } from './pages/ProfilePage';
import { ResultReviewPage } from './pages/ResultReviewPage';
import { StudyPracticePage } from './pages/StudyPracticePage';
import { SubjectsPage } from './pages/SubjectsPage';
import type {
  DashboardData,
  SafeUser,
  StudyOverviewData,
  Subject,
} from './shared/examLogic';

export default function App() {
  const [route, setRoute] = useState<AppRoute>({ page: 'home' });
  const [user, setUser] = useState<SafeUser | null>(null);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [studyOverview, setStudyOverview] = useState<StudyOverviewData | null>(null);
  const [dashLoading, setDashLoading] = useState(false);
  const [dashError, setDashError] = useState('');

  const loadSubjects = useCallback(async () => {
    try {
      const list = await fetchSubjects();
      setSubjects(list);
      cacheCatalogSubjects(list);
    } catch {
      const cached = getCachedCatalogSubjects();
      if (cached.length > 0) {
        setSubjects(cached);
      }
    }
  }, []);

  const loadDashboard = useCallback(async () => {
    setDashLoading(true);
    setDashError('');
    try {
      const [data, study] = await Promise.all([
        fetchDashboard(),
        fetchStudyOverview().catch(() => null),
      ]);
      setDashboard(data);
      if (study) setStudyOverview(study);
    } catch (err) {
      setDashError(err instanceof Error ? err.message : 'Unable to load dashboard.');
    } finally {
      setDashLoading(false);
    }
  }, []);

  const handleUpdateDailyGoal = useCallback(async (goal: number) => {
    try {
      const res = await updateDailyGoal(goal);
      setStudyOverview((prev) => (prev ? { ...prev, dailyGoal: res.dailyGoal } : prev));
    } catch (err) {
      setDashError(err instanceof Error ? err.message : 'Unable to update daily goal.');
    }
  }, []);

  useEffect(() => {
    void loadSubjects();
  }, [loadSubjects]);

  useEffect(() => {
    if (user) {
      void loadDashboard();
    } else {
      setDashboard(null);
      setStudyOverview(null);
    }
  }, [user, loadDashboard]);

  const navigate = useCallback((next: AppRoute) => {
    setRoute(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleAuthSuccess = async (signedInUser: SafeUser, returnToExamId?: number) => {
    setUser(signedInUser);
    if (returnToExamId) {
      try {
        const started = await startExamAttempt(returnToExamId);
        navigate({ page: 'runner', attemptId: started.attempt.id });
        return;
      } catch {
        navigate({ page: 'exams', grade: signedInUser.grade });
        return;
      }
    }
    navigate({ page: 'dashboard' });
  };

  const handleSignOut = () => {
    setAuthToken(null);
    setUser(null);
    setDashboard(null);
    setStudyOverview(null);
    navigate({ page: 'home' });
  };

  const handleAttemptFinished = (attemptId: number) => {
    void loadDashboard();
    navigate({ page: 'result', attemptId });
  };

  const totalExams = subjects.reduce((sum, s) => sum + (s.examCount ?? 0), 0);
  const totalQuestions = subjects.reduce((sum, s) => sum + (s.questionCount ?? 0), 0);
  const inProgressAttempts = (dashboard?.recentAttempts ?? []).filter(
    (a) => a.status === 'in_progress',
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#f7f8f5] text-[#16201a]">
      <Navbar route={route} user={user} onNavigate={navigate} />

      <div className="flex-1">
        {route.page === 'home' && (
          <HomePage
            subjects={subjects}
            totalExams={totalExams}
            totalQuestions={totalQuestions}
            user={user}
            onNavigate={navigate}
          />
        )}

        {route.page === 'subjects' && (
          <SubjectsPage subjects={subjects} onNavigate={navigate} />
        )}

        {route.page === 'exams' && (
          <ExamsPage
            subjects={subjects}
            initialGrade={route.grade ?? null}
            initialSubject={route.subject ?? null}
            user={user}
            inProgressAttempts={inProgressAttempts}
            onNavigate={navigate}
            onAttemptStarted={(attemptId) => {
              void loadDashboard();
              navigate({ page: 'runner', attemptId });
            }}
          />
        )}

        {route.page === 'dashboard' && (
          <DashboardPage
            user={user}
            dashboard={dashboard}
            studyOverview={studyOverview}
            loading={dashLoading}
            error={dashError}
            onNavigate={navigate}
            onUpdateDailyGoal={handleUpdateDailyGoal}
          />
        )}

        {route.page === 'study' && (
          <StudyPracticePage
            mode={route.mode}
            user={user}
            onNavigate={navigate}
            onStudyChanged={() => {
              void fetchStudyOverview()
                .then((study) => setStudyOverview(study))
                .catch(() => {});
            }}
          />
        )}

        {route.page === 'customQuiz' && (
          <CustomQuizPage
            key={`cq-${route.grade ?? 'default'}-${route.subjectId ?? 'all'}`}
            user={user}
            initialGrade={route.grade}
            initialSubjectId={route.subjectId}
            onNavigate={navigate}
            onStudyChanged={() => {
              void fetchStudyOverview()
                .then((study) => setStudyOverview(study))
                .catch(() => {});
            }}
          />
        )}

        {route.page === 'formulas' && <FormulasPage user={user} />}

        {route.page === 'about' && <AboutPage onNavigate={navigate} />}

        {route.page === 'auth' && (
          <AuthPage
            initialMode={route.mode ?? 'login'}
            returnToExamId={route.returnToExamId}
            onSuccess={handleAuthSuccess}
          />
        )}

        {route.page === 'profile' && user ? (
          <ProfilePage
            user={user}
            onUserUpdated={setUser}
            onOpenAdminPanel={() => navigate({ page: 'admin' })}
            onSignOut={handleSignOut}
          />
        ) : route.page === 'profile' ? (
          <AuthPage initialMode="login" onSuccess={handleAuthSuccess} />
        ) : null}

        {route.page === 'admin' &&
        user &&
        (user.role === 'admin' || user.role === 'teacher') ? (
          <AdminPanelPage
            user={user}
            subjects={subjects}
            onDataChanged={() => {
              void loadSubjects();
              void loadDashboard();
            }}
            onBackToProfile={() => navigate({ page: 'profile' })}
          />
        ) : route.page === 'admin' ? (
          <AuthPage initialMode="login" onSuccess={handleAuthSuccess} />
        ) : null}

        {route.page === 'runner' && user && (
          <ExamRunnerPage
            attemptId={route.attemptId}
            onFinished={handleAttemptFinished}
            onExit={() => {
              void loadDashboard();
              navigate({ page: 'exams' });
            }}
          />
        )}

        {route.page === 'offlineRunner' && (
          <OfflineRunnerPage
            examId={route.examId}
            recordId={route.recordId}
            user={user}
            onExit={() => navigate({ page: 'exams' })}
          />
        )}

        {route.page === 'result' && user && (
          <ResultReviewPage
            attemptId={route.attemptId}
            studentName={user.fullName}
            onNavigate={navigate}
            onRetakeStarted={(newAttemptId) => {
              void loadDashboard();
              navigate({ page: 'runner', attemptId: newAttemptId });
            }}
          />
        )}
      </div>

      {route.page !== 'runner' && route.page !== 'offlineRunner' && (
        <Footer onNavigate={navigate} />
      )}
      <OfflineIndicator />
    </div>
  );
}
