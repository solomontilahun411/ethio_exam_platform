import React, { useMemo, useState } from 'react';
import katex from 'katex';
import { Maximize2, X } from 'lucide-react';
import { isSafeImageUrl, parseMathSegments } from '../shared/mathContent';

interface MathTextProps {
  text: string;
  className?: string;
}

/**
 * Safely renders mixed plain text and LaTeX math ($...$ inline, $$...$$ display).
 * Plain text is always rendered as React text nodes (never raw HTML).
 */
export const MathText: React.FC<MathTextProps> = ({ text, className = '' }) => {
  const segments = useMemo(() => parseMathSegments(text ?? ''), [text]);

  return (
    <span className={className}>
      {segments.map((segment, index) => {
        if (segment.type === 'text') {
          return <React.Fragment key={index}>{segment.value}</React.Fragment>;
        }
        const isDisplay = segment.type === 'display';
        let html = '';
        try {
          html = katex.renderToString(segment.value, {
            displayMode: isDisplay,
            throwOnError: false,
            trust: false,
            strict: 'ignore',
          });
        } catch {
          return (
            <code
              key={index}
              className="rounded bg-[#f0ede3] px-1 py-0.5 text-[0.9em] font-mono text-[#173f35]"
            >
              {segment.value}
            </code>
          );
        }

        if (isDisplay) {
          return (
            <span
              key={index}
              className="my-2.5 block overflow-x-auto py-1 text-center"
              dangerouslySetInnerHTML={{ __html: html }}
            />
          );
        }

        return (
          <span
            key={index}
            className="inline align-baseline"
            dangerouslySetInnerHTML={{ __html: html }}
          />
        );
      })}
    </span>
  );
};

interface QuestionDiagramProps {
  src?: string | null;
  alt: string;
  zoomHint?: string;
  closeLabel?: string;
  compact?: boolean;
}

/**
 * Renders a validated question diagram or image with click-to-zoom preview on screen.
 */
export const QuestionDiagram: React.FC<QuestionDiagramProps> = ({
  src,
  alt,
  zoomHint = 'Click to enlarge',
  closeLabel = 'Close',
  compact = false,
}) => {
  const [zoomed, setZoomed] = useState(false);

  if (!src || !isSafeImageUrl(src)) {
    return null;
  }

  return (
    <>
      <figure className={`print-avoid-break ${compact ? 'my-2.5' : 'my-4'}`}>
        <div
          className={`group relative block w-full overflow-hidden rounded-xl border border-[#e3dfd2] bg-white p-3 ${
            compact ? 'max-w-[300px] print:max-w-[240px]' : 'max-w-[440px]'
          }`}
        >
          <img
            src={src}
            alt={alt}
            onClick={() => setZoomed(true)}
            className={`mx-auto block w-full h-auto cursor-zoom-in rounded-lg object-contain ${
              compact ? 'max-h-48 print:max-h-36' : 'max-h-72'
            }`}
          />
          <button
            type="button"
            onClick={() => setZoomed(true)}
            aria-label={zoomHint}
            className="print:hidden mt-2 inline-flex items-center gap-1.5 text-[11px] font-medium text-[#5c655f] transition-colors hover:text-[#173f35]"
          >
            <Maximize2 className="h-3.5 w-3.5" />
            <span>{zoomHint}</span>
          </button>
        </div>
      </figure>

      {zoomed && (
        <div
          className="print:hidden fixed inset-0 z-50 flex items-center justify-center bg-[#14201c]/75 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          onClick={() => setZoomed(false)}
        >
          <div
            className="relative max-h-[90vh] max-w-3xl overflow-auto rounded-2xl border border-[#e3dfd2] bg-white p-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setZoomed(false)}
              aria-label={closeLabel}
              className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#e3dfd2] bg-[#fcfbf7] text-[#173f35] hover:bg-[#f0ede3]"
            >
              <X className="h-4 w-4" />
            </button>
            <img src={src} alt={alt} className="mx-auto max-h-[78vh] w-auto object-contain" />
            <p className="mt-2 text-center text-xs text-[#5c655f]">{alt}</p>
          </div>
        </div>
      )}
    </>
  );
};
