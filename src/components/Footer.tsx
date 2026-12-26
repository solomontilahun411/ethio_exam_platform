import type { AppRoute } from './Navbar';

interface FooterProps {
  onNavigate: (next: AppRoute) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const go = (target: AppRoute) => (e: React.MouseEvent) => {
    e.preventDefault();
    onNavigate(target);
  };

  return (
    <footer className="bg-[#16201a] text-[#e8ece9] border-t border-[#24322a]">
      <div className="max-w-7xl mx-auto px-6 py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          <div>
            <p className="font-display text-2xl font-bold text-white mb-3">EthioExam</p>
            <p className="text-sm text-[#b2beb7] leading-relaxed max-w-xs">
              Structured preparation for Ethiopian Grade 6, Grade 8, and Grade 12
              national examinations with timed practice and clear explanations.
            </p>
          </div>

          <div>
            <h3 className="font-sans text-sm font-semibold text-white mb-4">Platform</h3>
            <ul className="space-y-2.5 text-sm text-[#b2beb7]">
              <li>
                <a href="#home" onClick={go({ page: 'home' })} className="hover:text-white transition-colors">
                  Home
                </a>
              </li>
              <li>
                <a href="#subjects" onClick={go({ page: 'subjects' })} className="hover:text-white transition-colors">
                  Subjects
                </a>
              </li>
              <li>
                <a href="#exams" onClick={go({ page: 'exams' })} className="hover:text-white transition-colors">
                  Mock Exams
                </a>
              </li>
              <li>
                <a href="#about" onClick={go({ page: 'about' })} className="hover:text-white transition-colors">
                  About Us
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-sans text-sm font-semibold text-white mb-4">Exam Grades</h3>
            <ul className="space-y-2.5 text-sm text-[#b2beb7]">
              <li>
                <a
                  href="#exams-6"
                  onClick={go({ page: 'exams', grade: 6 })}
                  className="hover:text-white transition-colors"
                >
                  Grade 6 Primary Leaving
                </a>
              </li>
              <li>
                <a
                  href="#exams-8"
                  onClick={go({ page: 'exams', grade: 8 })}
                  className="hover:text-white transition-colors"
                >
                  Grade 8 Regional Exam
                </a>
              </li>
              <li>
                <a
                  href="#exams-12"
                  onClick={go({ page: 'exams', grade: 12 })}
                  className="hover:text-white transition-colors"
                >
                  Grade 12 University Entrance
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-sans text-sm font-semibold text-white mb-4">Student Account</h3>
            <ul className="space-y-2.5 text-sm text-[#b2beb7]">
              <li>
                <a
                  href="#login"
                  onClick={go({ page: 'auth', mode: 'login' })}
                  className="hover:text-white transition-colors"
                >
                  Sign In
                </a>
              </li>
              <li>
                <a
                  href="#register"
                  onClick={go({ page: 'auth', mode: 'register' })}
                  className="hover:text-white transition-colors"
                >
                  Create Account
                </a>
              </li>
              <li>
                <a
                  href="#dashboard"
                  onClick={go({ page: 'dashboard' })}
                  className="hover:text-white transition-colors"
                >
                  Progress Dashboard
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-[#28382f] mt-12 pt-6 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-[#9aa8a0]">
          <p>© {new Date().getFullYear()} EthioExam. All rights reserved.</p>
          <p>Built for Ethiopian students preparing for national excellence.</p>
        </div>
      </div>
    </footer>
  );
}
