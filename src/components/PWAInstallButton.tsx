import { useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { useLanguage } from '../i18n/LanguageContext';

interface PWAInstallButtonProps {
  variant?: 'navbar' | 'drawer' | 'footer';
  showFallbackGuide?: boolean;
}

export function PWAInstallButton({
  variant = 'navbar',
  showFallbackGuide = false,
}: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const { t } = useLanguage();
  const [guideOpen, setGuideOpen] = useState(false);

  // Never display install controls once running in standalone/installed mode.
  if (isInstalled) {
    return null;
  }

  const handleAction = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setGuideOpen(true);
  };

  // In navbar/drawer only show automatically when installable, on iOS, or when fallback guide is explicitly requested.
  if (!isInstallable && !isIOS && !showFallbackGuide) {
    return null;
  }

  const label = isIOS && !isInstallable ? t.pwa.installIosBtn : t.pwa.installBtn;

  const buttonClass =
    variant === 'navbar'
      ? 'hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#15623a] bg-[#e8f2ec] border border-[#c3dccd] rounded-md hover:bg-[#d8ebdf] transition-colors whitespace-nowrap shrink-0 cursor-pointer'
      : variant === 'drawer'
        ? 'w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-semibold text-[#15623a] bg-[#e8f2ec] border border-[#c3dccd] rounded-md hover:bg-[#d8ebdf] transition-colors cursor-pointer'
        : 'inline-flex items-center gap-1.5 text-sm text-[#e8ece9] hover:text-white underline underline-offset-4 cursor-pointer';

  return (
    <>
      <button type="button" onClick={() => void handleAction()} className={buttonClass}>
        {isIOS && !isInstallable ? (
          <Smartphone className="w-3.5 h-3.5" aria-hidden="true" />
        ) : (
          <Download className="w-3.5 h-3.5" aria-hidden="true" />
        )}
        <span>{label}</span>
      </button>

      {guideOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-guide-title"
          className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4 print:hidden"
        >
          <div className="bg-white border border-[#dde2d9] rounded-xl max-w-md w-full p-6 text-[#16201a] shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <h2
                id="pwa-guide-title"
                className="font-display text-xl font-bold text-[#16201a]"
              >
                {isIOS ? t.pwa.iosModalTitle : t.pwa.guideModalTitle}
              </h2>
              <button
                type="button"
                onClick={() => setGuideOpen(false)}
                aria-label={t.pwa.closeBtn}
                className="p-1 text-[#66736b] hover:text-[#16201a] rounded-md cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-sm text-[#4b5850] mt-2 leading-relaxed">
              {t.pwa.installDesc}
            </p>

            {isIOS ? (
              <ol className="mt-4 space-y-2.5 text-sm text-[#16201a] list-decimal list-inside bg-[#f7f8f5] border border-[#dde2d9] rounded-lg p-4">
                <li>{t.pwa.iosStep1}</li>
                <li>{t.pwa.iosStep2}</li>
                <li>{t.pwa.iosStep3}</li>
              </ol>
            ) : (
              <ul className="mt-4 space-y-3 text-sm text-[#16201a] bg-[#f7f8f5] border border-[#dde2d9] rounded-lg p-4">
                <li>{t.pwa.guideAndroid}</li>
                <li>{t.pwa.guideIos}</li>
                <li>{t.pwa.guideDesktop}</li>
              </ul>
            )}

            <button
              type="button"
              onClick={() => setGuideOpen(false)}
              className="mt-5 w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#15623a] rounded-md hover:bg-[#0f4b2c] transition-colors cursor-pointer"
            >
              {t.pwa.closeBtn}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
