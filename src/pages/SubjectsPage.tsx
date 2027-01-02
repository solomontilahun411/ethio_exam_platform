import { ArrowRight, BookOpen } from 'lucide-react';
import type { AppRoute } from '../components/Navbar';
import { useLanguage } from '../i18n/LanguageContext';
import {
  translateSubjectDescription,
  translateSubjectName,
} from '../i18n/translations';
import type { Subject } from '../shared/examLogic';

interface SubjectsPageProps {
  subjects: Subject[];
  onNavigate: (next: AppRoute) => void;
}

export function SubjectsPage({ subjects, onNavigate }: SubjectsPageProps) {
  const { lang, t } = useLanguage();

  return (
    <main className="max-w-7xl mx-auto px-6 py-12 lg:py-16">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-[#15623a] mb-2">{t.subjects.eyebrow}</p>
          <h1 className="font-display text-4xl font-bold text-[#16201a] text-balance">
            {t.subjects.title}
          </h1>
          <p className="text-[#4b5850] mt-3 leading-relaxed">{t.subjects.body}</p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate({ page: 'formulas' })}
          className="inline-flex items-center gap-2 self-start sm:self-auto px-4 py-2.5 text-sm font-semibold text-[#15623a] bg-[#e8f2ec] border border-[#c3dccd] rounded-md hover:bg-[#d8ebdf] whitespace-nowrap shrink-0 cursor-pointer"
        >
          <BookOpen className="w-4 h-4" aria-hidden="true" />
          {t.formulas.openBtn}
        </button>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {subjects.map((subject, index) => {
          const localizedName = translateSubjectName(subject.name, lang);
          return (
            <article
              key={subject.id}
              className="flex flex-col justify-between bg-white border border-[#dde2d9] rounded-xl p-6 hover:border-[#9eb1a5] transition-colors"
            >
              <div>
                <div className="flex items-center justify-between text-xs text-[#66736b] font-mono tabular-nums">
                  <span>{String(index + 1).padStart(2, '0')}</span>
                  <span>
                    {subject.examCount ?? 0}{' '}
                    {subject.examCount === 1 ? t.home.examSingular : t.home.examPlural}
                    {' · '}
                    {subject.questionCount ?? 0} {t.subjects.questionsLabel}
                  </span>
                </div>

                <h2 className="font-display text-2xl font-bold text-[#16201a] mt-3">
                  {localizedName}
                </h2>
                <p className="text-sm text-[#4b5850] leading-relaxed mt-2">
                  {translateSubjectDescription(subject.name, subject.description, lang)}
                </p>

                {subject.gradesAvailable && subject.gradesAvailable.length > 0 && (
                  <p className="mt-4 text-xs text-[#66736b]">
                    {t.subjects.gradesLabel}{' '}
                    <span className="font-medium text-[#16201a]">
                      {subject.gradesAvailable.map((g) => t.gradeWord(g)).join(' · ')}
                    </span>
                  </p>
                )}
              </div>

              <div className="mt-6 pt-4 border-t border-[#eff2ec] flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'exams', subject: subject.name })}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#15623a] hover:text-[#0f4b2c] cursor-pointer"
                >
                  {t.subjects.practiceBtn(localizedName)}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </main>
  );
}
