import { ArrowRight, BarChart3, Clock, FileCheck2 } from 'lucide-react';
import { ImageWithFallback } from '../components/ImageWithFallback';
import type { AppRoute } from '../components/Navbar';
import { useLanguage } from '../i18n/LanguageContext';
import {
  translateSubjectDescription,
  translateSubjectName,
} from '../i18n/translations';
import type { GradeLevel, SafeUser, Subject } from '../shared/examLogic';

interface HomePageProps {
  subjects: Subject[];
  totalExams: number;
  totalQuestions: number;
  user: SafeUser | null;
  onNavigate: (next: AppRoute) => void;
}

const GRADE_IMAGES: Array<{ grade: GradeLevel; image: string; alt: string }> = [
  {
    grade: 6,
    image: '/src/assets/images/grade_6_foundation_1798312504866.jpg',
    alt: 'Open geometry notebook, wooden ruler, compass, and green textbook on a sunlit desk',
  },
  {
    grade: 8,
    image: '/src/assets/images/grade_8_regional_1798312505657.jpg',
    alt: 'Classic optical microscope, glass prism, and biology sketchbook on a pale oak desk',
  },
  {
    grade: 12,
    image: '/src/assets/images/grade_12_entrance_1798312507380.jpg',
    alt: 'Stacked science and calculus textbooks beside a brass desk lamp and graph paper',
  },
];

export function HomePage({
  subjects,
  totalExams,
  totalQuestions,
  user,
  onNavigate,
}: HomePageProps) {
  const { lang, t } = useLanguage();

  return (
    <main className="w-full">
      {/* 2-Column Editorial Hero Split */}
      <section className="max-w-7xl mx-auto px-6 pt-12 pb-10 lg:pt-16 lg:pb-12">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center py-4">
            <p className="text-sm font-medium text-[#15623a] mb-4">{t.home.eyebrow}</p>
            <h1 className="font-display text-[clamp(2.2rem,4.2vw,3.75rem)] leading-[1.14] font-bold tracking-tight text-[#16201a] text-balance">
              {t.home.heroTitle}
            </h1>
            <p className="mt-6 text-base lg:text-lg text-[#4b5850] leading-relaxed max-w-xl">
              {t.home.heroBody}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() =>
                  user
                    ? onNavigate({ page: 'exams', grade: user.grade })
                    : onNavigate({ page: 'auth', mode: 'register' })
                }
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#15623a] rounded-md hover:bg-[#0f4b2c] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {user ? t.home.ctaPrimaryUser(user.grade) : t.home.ctaPrimaryGuest}
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'exams' })}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-[#16201a] bg-white border border-[#cfd6cc] rounded-md hover:border-[#15623a] hover:text-[#15623a] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t.home.ctaSecondary}
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative h-full min-h-[320px] lg:min-h-[440px] rounded-xl overflow-hidden bg-[#e8f2ec] border border-[#dde2d9]">
              <ImageWithFallback
                src="/src/assets/images/hero_ethio_students_1798312504803.jpg"
                alt="Ethiopian high school students studying mathematics and science together at a sunlit wooden library table"
                className="w-full h-full object-cover"
                fallbackTitle="EthioExam"
              />
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Quiet KPI Strip Below Split */}
        <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 border-t border-b border-[#dde2d9]">
          <div className="py-5 pr-5 border-r border-b lg:border-b-0 border-[#dde2d9] lg:pr-6">
            <p className="font-mono tabular-nums text-2xl font-semibold text-[#16201a]">3</p>
            <p className="text-sm text-[#4b5850] mt-0.5">{t.home.kpiTracks}</p>
          </div>
          <div className="py-5 pl-5 border-b lg:border-b-0 lg:border-r border-[#dde2d9] lg:px-6">
            <p className="font-mono tabular-nums text-2xl font-semibold text-[#16201a]">
              {totalExams}
            </p>
            <p className="text-sm text-[#4b5850] mt-0.5">{t.home.kpiExams}</p>
          </div>
          <div className="py-5 pr-5 border-r border-[#dde2d9] lg:px-6">
            <p className="font-mono tabular-nums text-2xl font-semibold text-[#16201a]">
              {totalQuestions}
            </p>
            <p className="text-sm text-[#4b5850] mt-0.5">{t.home.kpiQuestions}</p>
          </div>
          <div className="py-5 pl-5 lg:px-6">
            <p className="font-mono tabular-nums text-2xl font-semibold text-[#16201a]">
              {subjects.length}
            </p>
            <p className="text-sm text-[#4b5850] mt-0.5">{t.home.kpiSubjects}</p>
          </div>
        </div>
      </section>

      {/* Choose Your Grade */}
      <section id="grades" className="max-w-7xl mx-auto px-6 py-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <h2 className="font-display text-3xl font-bold text-[#16201a] text-balance">
              {t.home.chooseTrackTitle}
            </h2>
            <p className="text-[#4b5850] mt-2 max-w-2xl">{t.home.chooseTrackBody}</p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate({ page: 'exams' })}
            className="text-sm font-semibold text-[#15623a] hover:underline whitespace-nowrap shrink-0 self-start md:self-auto cursor-pointer"
          >
            {t.home.viewCatalog}
          </button>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {GRADE_IMAGES.map((item) => {
            const track = t.home.tracks[item.grade];
            return (
              <article
                key={item.grade}
                className="flex flex-col bg-white border border-[#dde2d9] rounded-xl overflow-hidden transition-colors hover:border-[#9eb1a5]"
              >
                <div className="aspect-[4/3] overflow-hidden bg-[#eff2ec]">
                  <ImageWithFallback
                    src={item.image}
                    alt={item.alt}
                    className="w-full h-full object-cover"
                    fallbackTitle={track.title}
                  />
                </div>
                <div className="p-6 flex flex-col flex-1">
                  <p className="text-xs font-medium text-[#66736b]">{track.subtitle}</p>
                  <h3 className="font-display text-2xl font-bold text-[#16201a] mt-1">
                    {track.title}
                  </h3>
                  <p className="text-sm text-[#4b5850] leading-relaxed mt-3 flex-1">
                    {track.summary}
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigate({ page: 'exams', grade: item.grade })}
                    className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#15623a] hover:text-[#0f4b2c] cursor-pointer self-start"
                  >
                    {t.home.openGradeExams(item.grade)}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Subjects Index */}
      <section className="bg-white border-t border-b border-[#dde2d9] py-16">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="font-display text-3xl font-bold text-[#16201a] text-balance">
                {t.home.exploreSubjectsTitle}
              </h2>
              <p className="text-[#4b5850] mt-2">{t.home.exploreSubjectsBody}</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate({ page: 'subjects' })}
              className="text-sm font-semibold text-[#15623a] hover:underline whitespace-nowrap shrink-0 self-start md:self-auto cursor-pointer"
            >
              {t.home.seeAllSubjects}
            </button>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {subjects.map((subject, idx) => (
              <button
                key={subject.id}
                type="button"
                onClick={() => onNavigate({ page: 'exams', subject: subject.name })}
                className="text-left p-5 bg-[#f7f8f5] border border-[#dde2d9] rounded-lg hover:border-[#15623a] hover:bg-white transition-colors cursor-pointer flex flex-col justify-between"
              >
                <div>
                  <p className="text-xs text-[#66736b] font-mono tabular-nums">
                    {String(idx + 1).padStart(2, '0')}
                    {' · '}
                    {subject.examCount ?? 0}{' '}
                    {subject.examCount === 1 ? t.home.examSingular : t.home.examPlural}
                  </p>
                  <h3 className="font-display text-xl font-bold text-[#16201a] mt-2">
                    {translateSubjectName(subject.name, lang)}
                  </h3>
                  <p className="text-sm text-[#4b5850] mt-2 line-clamp-2 leading-relaxed">
                    {translateSubjectDescription(subject.name, subject.description, lang)}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#15623a]">
                  {t.home.browseExams} <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="max-w-7xl mx-auto px-6 py-16">
        <div className="max-w-2xl mb-10">
          <h2 className="font-display text-3xl font-bold text-[#16201a] text-balance">
            {t.home.howTitle}
          </h2>
          <p className="text-[#4b5850] mt-2">{t.home.howBody}</p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          <div className="border-t border-[#16201a] pt-5">
            <Clock className="w-5 h-5 text-[#15623a] mb-3" strokeWidth={1.75} />
            <h3 className="font-display text-xl font-bold text-[#16201a]">
              {t.home.how1Title}
            </h3>
            <p className="text-sm text-[#4b5850] leading-relaxed mt-2">{t.home.how1Body}</p>
          </div>
          <div className="border-t border-[#16201a] pt-5">
            <FileCheck2 className="w-5 h-5 text-[#15623a] mb-3" strokeWidth={1.75} />
            <h3 className="font-display text-xl font-bold text-[#16201a]">
              {t.home.how2Title}
            </h3>
            <p className="text-sm text-[#4b5850] leading-relaxed mt-2">{t.home.how2Body}</p>
          </div>
          <div className="border-t border-[#16201a] pt-5">
            <BarChart3 className="w-5 h-5 text-[#15623a] mb-3" strokeWidth={1.75} />
            <h3 className="font-display text-xl font-bold text-[#16201a]">
              {t.home.how3Title}
            </h3>
            <p className="text-sm text-[#4b5850] leading-relaxed mt-2">{t.home.how3Body}</p>
          </div>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="bg-[#15623a] text-white py-16 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="font-display text-3xl md:text-4xl font-bold text-balance">
            {t.home.closingTitle}
          </h2>
          <p className="text-[#d7ebe0] mt-4 text-base md:text-lg max-w-xl mx-auto">
            {t.home.closingBody}
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <button
              type="button"
              onClick={() =>
                onNavigate(user ? { page: 'dashboard' } : { page: 'auth', mode: 'register' })
              }
              className="px-7 py-3 text-sm font-semibold bg-white text-[#15623a] rounded-md hover:bg-[#eff2ec] transition-colors cursor-pointer"
            >
              {user ? t.home.closingUser : t.home.closingGuest}
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
