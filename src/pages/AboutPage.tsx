import { ImageWithFallback } from '../components/ImageWithFallback';
import type { AppRoute } from '../components/Navbar';
import { useLanguage } from '../i18n/LanguageContext';

interface AboutPageProps {
  onNavigate: (next: AppRoute) => void;
}

export function AboutPage({ onNavigate }: AboutPageProps) {
  const { t } = useLanguage();

  return (
    <main className="max-w-7xl mx-auto px-6 py-12 lg:py-16">
      <div className="max-w-3xl mb-10">
        <p className="text-sm font-medium text-[#15623a] mb-2">{t.about.eyebrow}</p>
        <h1 className="font-display text-4xl font-bold text-[#16201a] text-balance">
          {t.about.title}
        </h1>
        <p className="text-[#4b5850] text-lg mt-4 leading-relaxed">{t.about.body}</p>
      </div>

      <div className="aspect-[16/9] rounded-xl overflow-hidden border border-[#dde2d9] bg-[#eff2ec] mb-12">
        <ImageWithFallback
          src="/src/assets/images/about_library_hall_1798312506803.jpg"
          alt="Sunlit modern university library reading hall in Addis Ababa with timber bookshelves"
          className="w-full h-full object-cover"
          fallbackTitle="EthioExam"
        />
      </div>

      <div className="grid md:grid-cols-3 gap-10 border-t border-[#dde2d9] pt-10">
        <div>
          <h2 className="font-display text-xl font-bold text-[#16201a]">
            {t.about.g6Title}
          </h2>
          <p className="text-sm text-[#4b5850] leading-relaxed mt-2">{t.about.g6Body}</p>
        </div>
        <div>
          <h2 className="font-display text-xl font-bold text-[#16201a]">
            {t.about.g8Title}
          </h2>
          <p className="text-sm text-[#4b5850] leading-relaxed mt-2">{t.about.g8Body}</p>
        </div>
        <div>
          <h2 className="font-display text-xl font-bold text-[#16201a]">
            {t.about.g12Title}
          </h2>
          <p className="text-sm text-[#4b5850] leading-relaxed mt-2">{t.about.g12Body}</p>
        </div>
      </div>

      <div className="mt-14 p-8 bg-white border border-[#dde2d9] rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#16201a]">
            {t.about.ctaTitle}
          </h2>
          <p className="text-sm text-[#4b5850] mt-1">{t.about.ctaBody}</p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate({ page: 'exams' })}
          className="px-6 py-3 text-sm font-semibold text-white bg-[#15623a] rounded-md hover:bg-[#0f4b2c] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {t.about.ctaBtn}
        </button>
      </div>
    </main>
  );
}
