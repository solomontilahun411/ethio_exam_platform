import { ImageWithFallback } from '../components/ImageWithFallback';
import type { AppRoute } from '../components/Navbar';

interface AboutPageProps {
  onNavigate: (next: AppRoute) => void;
}

export function AboutPage({ onNavigate }: AboutPageProps) {
  return (
    <main className="max-w-7xl mx-auto px-6 py-12 lg:py-16">
      <div className="max-w-3xl mb-10">
        <p className="text-sm font-medium text-[#15623a] mb-2">About EthioExam</p>
        <h1 className="font-display text-4xl font-bold text-[#16201a] text-balance">
          Focused preparation built for Ethiopian students.
        </h1>
        <p className="text-[#4b5850] text-lg mt-4 leading-relaxed">
          EthioExam brings Grade 6 primary leaving exams, Grade 8 regional assessments,
          and Grade 12 university entrance mock papers into one calm, dependable study
          workspace.
        </p>
      </div>

      <div className="aspect-[16/9] rounded-xl overflow-hidden border border-[#dde2d9] bg-[#eff2ec] mb-12">
        <ImageWithFallback
          src="/src/assets/images/about_library_hall_1798312506803.jpg"
          alt="Sunlit modern university library reading hall in Addis Ababa with timber bookshelves"
          className="w-full h-full object-cover"
          fallbackTitle="Modern Ethiopian university library reading hall"
        />
      </div>

      <div className="grid md:grid-cols-3 gap-10 border-t border-[#dde2d9] pt-10">
        <div>
          <h2 className="font-display text-xl font-bold text-[#16201a]">
            Grade 6 Primary Track
          </h2>
          <p className="text-sm text-[#4b5850] leading-relaxed mt-2">
            Clear arithmetic, grammar, and foundational science exercises designed to
            build confidence for students sitting their first national milestone.
          </p>
        </div>
        <div>
          <h2 className="font-display text-xl font-bold text-[#16201a]">
            Grade 8 Regional Track
          </h2>
          <p className="text-sm text-[#4b5850] leading-relaxed mt-2">
            Timed regional mock exams across Mathematics, General Science, English, and
            Social Studies covering Ethiopian geography and history.
          </p>
        </div>
        <div>
          <h2 className="font-display text-xl font-bold text-[#16201a]">
            Grade 12 Entrance Track
          </h2>
          <p className="text-sm text-[#4b5850] leading-relaxed mt-2">
            University entrance preparation papers with authoritative server-verified
            timers, answer keys kept hidden until submission, and full explanations.
          </p>
        </div>
      </div>

      <div className="mt-14 p-8 bg-white border border-[#dde2d9] rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#16201a]">
            Ready to sit a practice paper?
          </h2>
          <p className="text-sm text-[#4b5850] mt-1">
            Browse the mock exam catalog and start tracking your progress across subjects.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate({ page: 'exams' })}
          className="px-6 py-3 text-sm font-semibold text-white bg-[#15623a] rounded-md hover:bg-[#0f4b2c] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Browse Mock Exams
        </button>
      </div>
    </main>
  );
}
