import { useState } from 'react';
import { Globe, Menu, X } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import type { SafeUser } from '../shared/examLogic';
import { PWAInstallButton } from './PWAInstallButton';

export type AppRoute =
  | { page: 'home' }
  | { page: 'subjects' }
  | { page: 'exams'; grade?: 6 | 8 | 12 | null; subject?: string | null }
  | { page: 'dashboard' }
  | { page: 'about' }
  | { page: 'auth'; mode?: 'login' | 'register'; returnToExamId?: number }
  | { page: 'profile' }
  | { page: 'admin' }
  | { page: 'runner'; attemptId: number }
  | { page: 'offlineRunner'; examId?: number; recordId?: string }
  | { page: 'study'; mode: 'wrong' | 'bookmarks' }
  | { page: 'customQuiz'; grade?: 6 | 8 | 12; subjectId?: number }
  | { page: 'formulas' }
  | { page: 'result'; attemptId: number };

interface NavbarProps {
  route: AppRoute;
  user: SafeUser | null;
  onNavigate: (next: AppRoute) => void;
}

export function Navbar({ route, user, onNavigate }: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { lang, t, toggleLang } = useLanguage();

  const navItems: Array<{ label: string; target: AppRoute }> = [
    { label: t.nav.home, target: { page: 'home' } },
    { label: t.nav.subjects, target: { page: 'subjects' } },
    { label: t.nav.exams, target: { page: 'exams' } },
    { label: t.nav.dashboard, target: { page: 'dashboard' } },
    { label: t.nav.about, target: { page: 'about' } },
  ];

  const handleGo = (target: AppRoute) => {
    setMenuOpen(false);
    onNavigate(target);
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-[#f7f8f5]/95 backdrop-blur-sm border-b border-[#dde2d9] print:hidden">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element brand wordmark */}
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            handleGo({ page: 'home' });
          }}
          className="font-display text-2xl font-bold tracking-tight text-[#15623a] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4"
        >
          EthioExam
        </a>

        {/* Zone 2: 5 concise single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#4b5850]"
        >
          {navItems.map((item) => {
            const active = route.page === item.target.page;
            return (
              <a
                key={item.target.page}
                href={`#${item.target.page}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleGo(item.target);
                }}
                aria-current={active ? 'page' : undefined}
                className={`py-1 whitespace-nowrap shrink-0 border-b transition-colors ${
                  active
                    ? 'text-[#16201a] border-[#15623a]'
                    : 'border-transparent hover:text-[#16201a] hover:border-[#b9c4bd]'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Language switcher + single primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={toggleLang}
            aria-label={lang === 'en' ? 'Switch language to Amharic' : 'ቋንቋ ወደ እንግሊዝኛ ቀይር'}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-[#4b5850] hover:text-[#15623a] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Globe className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.nav.switchToLabel}</span>
          </button>

          <PWAInstallButton variant="navbar" />

          {user ? (
            <button
              type="button"
              onClick={() => handleGo({ page: 'profile' })}
              title={user.fullName || user.username}
              className="hidden md:inline-flex items-center px-4 py-2 text-sm font-semibold text-white bg-[#15623a] rounded-md hover:bg-[#0f4b2c] transition-colors whitespace-nowrap shrink-0 max-w-[160px] truncate cursor-pointer"
            >
              <span className="truncate">{user.fullName.split(' ')[0] || user.username}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => handleGo({ page: 'auth', mode: 'login' })}
              className="hidden md:inline-flex items-center px-4 py-2 text-sm font-semibold text-white bg-[#15623a] rounded-md hover:bg-[#0f4b2c] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.nav.signIn}
            </button>
          )}

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-md text-[#16201a] hover:bg-[#eff2ec] cursor-pointer"
            aria-label={menuOpen ? t.nav.closeMenu : t.nav.openMenu}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {menuOpen && (
        <div className="md:hidden border-t border-[#dde2d9] bg-white px-6 py-4 space-y-2">
          {navItems.map((item) => {
            const active = route.page === item.target.page;
            return (
              <a
                key={item.target.page}
                href={`#${item.target.page}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleGo(item.target);
                }}
                className={`block py-2.5 text-base font-medium border-b border-[#eff2ec] ${
                  active ? 'text-[#15623a]' : 'text-[#16201a]'
                }`}
              >
                {item.label}
              </a>
            );
          })}
          <div className="pt-3 space-y-2.5">
            <PWAInstallButton variant="drawer" showFallbackGuide />
            {user ? (
              <button
                type="button"
                onClick={() => handleGo({ page: 'profile' })}
                className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#15623a] rounded-md hover:bg-[#0f4b2c] cursor-pointer"
              >
                {t.nav.account} ({user.fullName.split(' ')[0] || user.username})
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleGo({ page: 'auth', mode: 'login' })}
                className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#15623a] rounded-md hover:bg-[#0f4b2c] cursor-pointer"
              >
                {t.nav.signIn}
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
