import { useLanguage } from '../i18n/LanguageContext';
import type { AppRoute } from './Navbar';
import { PWAInstallButton } from './PWAInstallButton';

interface FooterProps {
  onNavigate: (next: AppRoute) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const { t } = useLanguage();

  const go = (target: AppRoute) => (e: React.MouseEvent) => {
    e.preventDefault();
    onNavigate(target);
  };

  return (
    <footer className="bg-[#16201a] text-[#e8ece9] border-t border-[#24322a] print:hidden">
      <div className="max-w-7xl mx-auto px-6 py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          <div>
            <p className="font-display text-2xl font-bold text-white mb-3">EthioExam</p>
            <p className="text-sm text-[#b2beb7] leading-relaxed max-w-xs">
              {t.footer.tagline}
            </p>
          </div>

          <div>
            <h3 className="font-sans text-sm font-semibold text-white mb-4">
              {t.footer.platform}
            </h3>
            <ul className="space-y-2.5 text-sm text-[#b2beb7]">
              <li>
                <a href="#home" onClick={go({ page: 'home' })} className="hover:text-white transition-colors">
                  {t.nav.home}
                </a>
              </li>
              <li>
                <a href="#subjects" onClick={go({ page: 'subjects' })} className="hover:text-white transition-colors">
                  {t.nav.subjects}
                </a>
              </li>
              <li>
                <a href="#exams" onClick={go({ page: 'exams' })} className="hover:text-white transition-colors">
                  {t.footer.mockExams}
                </a>
              </li>
              <li>
                <a href="#about" onClick={go({ page: 'about' })} className="hover:text-white transition-colors">
                  {t.footer.aboutUs}
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-sans text-sm font-semibold text-white mb-4">
              {t.footer.examGrades}
            </h3>
            <ul className="space-y-2.5 text-sm text-[#b2beb7]">
              <li>
                <a href="#exams-6" onClick={go({ page: 'exams', grade: 6 })} className="hover:text-white transition-colors">
                  {t.footer.grade6Label}
                </a>
              </li>
              <li>
                <a href="#exams-8" onClick={go({ page: 'exams', grade: 8 })} className="hover:text-white transition-colors">
                  {t.footer.grade8Label}
                </a>
              </li>
              <li>
                <a href="#exams-12" onClick={go({ page: 'exams', grade: 12 })} className="hover:text-white transition-colors">
                  {t.footer.grade12Label}
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-sans text-sm font-semibold text-white mb-4">
              {t.footer.studentAccount}
            </h3>
            <ul className="space-y-2.5 text-sm text-[#b2beb7]">
              <li>
                <a href="#login" onClick={go({ page: 'auth', mode: 'login' })} className="hover:text-white transition-colors">
                  {t.nav.signIn}
                </a>
              </li>
              <li>
                <a href="#register" onClick={go({ page: 'auth', mode: 'register' })} className="hover:text-white transition-colors">
                  {t.footer.createAccount}
                </a>
              </li>
              <li>
                <a href="#dashboard" onClick={go({ page: 'dashboard' })} className="hover:text-white transition-colors">
                  {t.footer.progressDashboard}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-[#28382f] mt-12 pt-6 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-[#9aa8a0]">
          <p>© {new Date().getFullYear()} EthioExam. {t.footer.rights}</p>
          <div className="flex flex-wrap items-center gap-5">
            <PWAInstallButton variant="footer" showFallbackGuide />
            <p>{t.footer.madeFor}</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
