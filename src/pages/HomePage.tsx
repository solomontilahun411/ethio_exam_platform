import { ArrowRight, BarChart3, Clock, FileCheck2 } from 'lucide-react';
import { ImageWithFallback } from '../components/ImageWithFallback';
import type { AppRoute } from '../components/Navbar';
import type { GradeLevel, SafeUser, Subject } from '../shared/examLogic';

interface HomePageProps {
  subjects: Subject[];
  totalExams: number;
  totalQuestions: number;
  user: SafeUser | null;
  onNavigate: (next: AppRoute) => void;
}

const GRADE_TRACKS: Array<{
  grade: GradeLevel;
  title: string;
  subtitle: string;
  summary: string;
  image: string;
  alt: string;
}> = [
  {
    grade: 6,
    title: 'Grade 6',
    subtitle: 'Primary Leaving Preparation',
    summary:
      'Strengthen core skills in Mathematics, English, and General Science with guided question explanations.',
    image: '/src/assets/images/grade_6_foundation_1798312504866.jpg',
    alt: 'Open geometry notebook, wooden ruler, compass, and green textbook on a sunlit desk',
  },
  {
    grade: 8,
    title: 'Grade 8',
    subtitle: 'Regional Examination Preparation',
    summary:
      'Practice Mathematics, General Science, English, and Social Studies under realistic regional timing.',
    image: '/src/assets/images/grade_8_regional_1798312505657.jpg',
    alt: 'Classic optical microscope, glass prism, and biology sketchbook on a pale oak desk',
  },
  {
    grade: 12,
    title: 'Grade 12',
    subtitle: 'University Entrance Preparation',
    summary:
      'Master ESSLCE-style mock exams across Mathematics, Physics, Chemistry, Biology, and English.',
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
  return (
    <main className="w-full">
      {/* 2-Column Editorial Hero Split */}
      <section className="max-w-7xl mx-auto px-6 pt-12 pb-10 lg:pt-16 lg:pb-12">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center py-4">
            <p className="text-sm font-medium text-[#15623a] mb-4">
              Ethiopian National Examination Preparation
            </p>
            <h1 className="font-display text-[clamp(2.4rem,4.4vw,3.85rem)] leading-[1.08] font-bold tracking-tight text-[#16201a] text-balance">
              Prepare with clarity for Grade 6, 8, and 12 exams.
            </h1>
            <p className="mt-6 text-base lg:text-lg text-[#4b5850] leading-relaxed max-w-xl">
              Practice full timed mock papers, save every answer automatically, review
              step-by-step explanations immediately after submission, and track which
              subjects need your attention most.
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
                {user ? `Explore Grade ${user.grade} Exams` : 'Create Free Account'}
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'exams' })}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-[#16201a] bg-white border border-[#cfd6cc] rounded-md hover:border-[#15623a] hover:text-[#15623a] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Browse All Mock Exams
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative h-full min-h-[320px] lg:min-h-[440px] rounded-xl overflow-hidden bg-[#e8f2ec] border border-[#dde2d9]">
              <ImageWithFallback
                src="/src/assets/images/hero_ethio_students_1798312504803.jpg"
                alt="Ethiopian high school students studying mathematics and science together at a sunlit wooden library table"
                className="w-full h-full object-cover"
                fallbackTitle="Focused Ethiopian students preparing together"
              />
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Quiet KPI Strip Below Split */}
        <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 border-t border-b border-[#dde2d9]">
          <div className="py-5 pr-5 border-r border-b lg:border-b-0 border-[#dde2d9] lg:pr-6">
            <p className="font-mono tabular-nums text-2xl font-semibold text-[#16201a]">3</p>
            <p className="text-sm text-[#4b5850] mt-0.5">National grade tracks</p>
          </div>
          <div className="py-5 pl-5 border-b lg:border-b-0 lg:border-r border-[#dde2d9] lg:px-6">
            <p className="font-mono tabular-nums text-2xl font-semibold text-[#16201a]">
              {totalExams}
            </p>
            <p className="text-sm text-[#4b5850] mt-0.5">Timed mock exams</p>
          </div>
          <div className="py-5 pr-5 border-r border-[#dde2d9] lg:px-6">
            <p className="font-mono tabular-nums text-2xl font-semibold text-[#16201a]">
              {totalQuestions}
            </p>
            <p className="text-sm text-[#4b5850] mt-0.5">Explained questions</p>
          </div>
          <div className="py-5 pl-5 lg:px-6">
            <p className="font-mono tabular-nums text-2xl font-semibold text-[#16201a]">
              {subjects.length}
            </p>
            <p className="text-sm text-[#4b5850] mt-0.5">Core academic subjects</p>
          </div>
        </div>
      </section>

      {/* Choose Your Grade */}
      <section id="grades" className="max-w-7xl mx-auto px-6 py-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <h2 className="font-display text-3xl font-bold text-[#16201a] text-balance">
              Choose your examination track
            </h2>
            <p className="text-[#4b5850] mt-2 max-w-2xl">
              Select your grade level to open tailored mock exams aligned with Ethiopian
              national blueprints.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate({ page: 'exams' })}
            className="text-sm font-semibold text-[#15623a] hover:underline whitespace-nowrap shrink-0 self-start md:self-auto cursor-pointer"
          >
            View complete catalog
          </button>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {GRADE_TRACKS.map((track) => (
            <article
              key={track.grade}
              className="flex flex-col bg-white border border-[#dde2d9] rounded-xl overflow-hidden transition-colors hover:border-[#9eb1a5]"
            >
              <div className="aspect-[4/3] overflow-hidden bg-[#eff2ec]">
                <ImageWithFallback
                  src={track.image}
                  alt={track.alt}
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
                  onClick={() => onNavigate({ page: 'exams', grade: track.grade })}
                  className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#15623a] hover:text-[#0f4b2c] cursor-pointer self-start"
                >
                  Open {track.title} exams
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Subjects Index */}
      <section className="bg-white border-t border-b border-[#dde2d9] py-16">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="font-display text-3xl font-bold text-[#16201a] text-balance">
                Explore core subjects
              </h2>
              <p className="text-[#4b5850] mt-2">
                Drill down by subject to strengthen weak topics before exam day.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate({ page: 'subjects' })}
              className="text-sm font-semibold text-[#15623a] hover:underline whitespace-nowrap shrink-0 self-start md:self-auto cursor-pointer"
            >
              See all subjects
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
                    {subject.examCount ?? 0} {subject.examCount === 1 ? 'exam' : 'exams'}
                  </p>
                  <h3 className="font-display text-xl font-bold text-[#16201a] mt-2">
                    {subject.name}
                  </h3>
                  <p className="text-sm text-[#4b5850] mt-2 line-clamp-2 leading-relaxed">
                    {subject.description}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#15623a]">
                  Browse exams <ArrowRight className="w-3.5 h-3.5" />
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
            Built around real exam discipline
          </h2>
          <p className="text-[#4b5850] mt-2">
            Every workflow keeps students focused on steady practice and honest feedback.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          <div className="border-t border-[#16201a] pt-5">
            <Clock className="w-5 h-5 text-[#15623a] mb-3" strokeWidth={1.75} />
            <h3 className="font-display text-xl font-bold text-[#16201a]">
              Timed practice & autosave
            </h3>
            <p className="text-sm text-[#4b5850] leading-relaxed mt-2">
              Sit each paper with an authoritative countdown clock, question palette,
              review flags, and automatic answer saving as you move between questions.
            </p>
          </div>
          <div className="border-t border-[#16201a] pt-5">
            <FileCheck2 className="w-5 h-5 text-[#15623a] mb-3" strokeWidth={1.75} />
            <h3 className="font-display text-xl font-bold text-[#16201a]">
              Instant grading & explanations
            </h3>
            <p className="text-sm text-[#4b5850] leading-relaxed mt-2">
              Submit once to see your exact score, unanswered count, and a step-by-step
              explanation comparing your choice against the correct answer.
            </p>
          </div>
          <div className="border-t border-[#16201a] pt-5">
            <BarChart3 className="w-5 h-5 text-[#15623a] mb-3" strokeWidth={1.75} />
            <h3 className="font-display text-xl font-bold text-[#16201a]">
              Subject mastery tracking
            </h3>
            <p className="text-sm text-[#4b5850] leading-relaxed mt-2">
              Your dashboard aggregates every submitted attempt into average accuracy per
              subject so you know where to focus next.
            </p>
          </div>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="bg-[#15623a] text-white py-16 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="font-display text-3xl md:text-4xl font-bold text-balance">
            Start your exam preparation today.
          </h2>
          <p className="text-[#d7ebe0] mt-4 text-base md:text-lg max-w-xl mx-auto">
            Create a student account to track timed mock exams across Grade 6, Grade 8,
            and Grade 12.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <button
              type="button"
              onClick={() =>
                onNavigate(user ? { page: 'dashboard' } : { page: 'auth', mode: 'register' })
              }
              className="px-7 py-3 text-sm font-semibold bg-white text-[#15623a] rounded-md hover:bg-[#eff2ec] transition-colors cursor-pointer"
            >
              {user ? 'Open My Dashboard' : 'Create Student Account'}
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
