import { useState } from 'react';
import { ArrowRight, TrendingDown, TrendingUp } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { translateSubjectName } from '../i18n/translations';
import {
  computeAttemptTrend,
  computeScoreDelta,
  computeYearlyAccuracy,
  identifyWeakSubjects,
} from '../shared/analyticsLogic';
import {
  getScoreBandLabel,
  type AttemptSummary,
  type GradeLevel,
  type SubjectProgress,
} from '../shared/examLogic';

interface ProgressAnalyticsChartsProps {
  attempts: AttemptSummary[];
  subjectProgress: SubjectProgress[];
  userGrade: GradeLevel;
  onPracticeSubject: (grade: GradeLevel, subjectId: number) => void;
}

const CHART_W = 540;
const CHART_H = 190;
const PAD_L = 40;
const PAD_R = 18;
const PAD_T = 18;
const PAD_B = 34;

export function ProgressAnalyticsCharts({
  attempts,
  subjectProgress,
  userGrade,
  onPracticeSubject,
}: ProgressAnalyticsChartsProps) {
  const { lang, t } = useLanguage();
  const [activeIdx, setActiveIdx] = useState<number | null>(null);

  const trend = computeAttemptTrend(attempts, 8);
  const delta = computeScoreDelta(trend);
  const yearly = computeYearlyAccuracy(attempts);
  const weakSubjects = identifyWeakSubjects(subjectProgress, 70);

  const innerW = CHART_W - PAD_L - PAD_R;
  const innerH = CHART_H - PAD_T - PAD_B;

  const getX = (idx: number) => {
    if (trend.length <= 1) return PAD_L + innerW / 2;
    return PAD_L + (idx / (trend.length - 1)) * innerW;
  };
  const getY = (score: number) => {
    const clamped = Math.max(0, Math.min(100, score));
    return PAD_T + innerH - (clamped / 100) * innerH;
  };

  const linePath = trend
    .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${getX(idx).toFixed(1)} ${getY(pt.score).toFixed(1)}`)
    .join(' ');

  const areaPath =
    trend.length >= 2
      ? `${linePath} L ${getX(trend.length - 1).toFixed(1)} ${(PAD_T + innerH).toFixed(1)} L ${getX(0).toFixed(1)} ${(PAD_T + innerH).toFixed(1)} Z`
      : '';

  const activePoint =
    activeIdx !== null && trend[activeIdx] ? trend[activeIdx] : trend[trend.length - 1] ?? null;

  return (
    <section className="mt-8 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#16201a]">
            {t.analytics.sectionTitle}
          </h2>
          <p className="text-xs text-[#66736b] mt-0.5">{t.analytics.sectionSubtitle}</p>
        </div>
        {delta !== null && (
          <p
            className={`inline-flex items-center gap-1.5 text-xs font-semibold tabular-nums ${
              delta > 0 ? 'text-[#15623a]' : delta < 0 ? 'text-[#b42318]' : 'text-[#4b5850]'
            }`}
          >
            {delta > 0 ? (
              <TrendingUp className="w-4 h-4" aria-hidden="true" />
            ) : delta < 0 ? (
              <TrendingDown className="w-4 h-4" aria-hidden="true" />
            ) : null}
            {delta > 0
              ? t.analytics.deltaUp(delta)
              : delta < 0
                ? t.analytics.deltaDown(delta)
                : t.analytics.deltaFlat}
          </p>
        )}
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-stretch">
        {/* Recent Score Trend SVG Chart */}
        <div className="lg:col-span-7 bg-white border border-[#dde2d9] rounded-xl p-6 flex flex-col justify-between">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="font-display text-lg font-bold text-[#16201a]">
                {t.analytics.trendTitle}
              </h3>
              <p className="text-xs text-[#66736b] mt-0.5">{t.analytics.trendSubtitle}</p>
            </div>
            {activePoint && trend.length >= 2 && (
              <div className="text-right">
                <p className="font-mono tabular-nums text-lg font-bold text-[#15623a]">
                  {activePoint.score.toFixed(1)}%
                </p>
                <p className="text-[11px] text-[#66736b] max-w-[190px] truncate">
                  {translateSubjectName(activePoint.subjectName, lang)} · {activePoint.shortDate}
                </p>
              </div>
            )}
          </div>

          {trend.length < 2 ? (
            <div className="mt-6 py-10 px-4 rounded-lg bg-[#f7f8f5] border border-[#eff2ec] text-center text-sm text-[#4b5850]">
              {t.analytics.trendNeedMore}
            </div>
          ) : (
            <div className="mt-4 w-full overflow-x-auto">
              <svg
                viewBox={`0 0 ${CHART_W} ${CHART_H}`}
                className="w-full h-auto max-h-[210px] overflow-visible"
                role="img"
                aria-label={t.analytics.trendTitle}
              >
                {[0, 50, 100].map((val) => {
                  const y = getY(val);
                  return (
                    <g key={val}>
                      <line
                        x1={PAD_L}
                        x2={CHART_W - PAD_R}
                        y1={y}
                        y2={y}
                        stroke={val === 50 ? '#cfd6cc' : '#eff2ec'}
                        strokeDasharray={val === 50 ? '4 4' : undefined}
                        strokeWidth={1}
                      />
                      <text
                        x={PAD_L - 8}
                        y={y + 4}
                        textAnchor="end"
                        fontSize={10}
                        fill="#66736b"
                        fontFamily="ui-monospace, monospace"
                      >
                        {val}%
                      </text>
                    </g>
                  );
                })}

                {areaPath && <path d={areaPath} fill="#15623a" fillOpacity={0.08} />}
                <path
                  d={linePath}
                  fill="none"
                  stroke="#15623a"
                  strokeWidth={2.25}
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />

                {trend.map((pt, idx) => {
                  const cx = getX(idx);
                  const cy = getY(pt.score);
                  const isFocused =
                    activeIdx === idx || (activeIdx === null && idx === trend.length - 1);
                  return (
                    <g key={pt.attemptId}>
                      <circle
                        cx={cx}
                        cy={cy}
                        r={isFocused ? 5.5 : 4}
                        fill={isFocused ? '#15623a' : '#ffffff'}
                        stroke="#15623a"
                        strokeWidth={2}
                        className="cursor-pointer transition-all"
                        tabIndex={0}
                        onMouseEnter={() => setActiveIdx(idx)}
                        onFocus={() => setActiveIdx(idx)}
                        aria-label={`${pt.examTitle}: ${pt.score.toFixed(1)}%`}
                      />
                      <text
                        x={cx}
                        y={CHART_H - 10}
                        textAnchor="middle"
                        fontSize={10}
                        fill={isFocused ? '#16201a' : '#66736b'}
                        fontWeight={isFocused ? 700 : 400}
                        fontFamily="ui-monospace, monospace"
                      >
                        {pt.shortDate || pt.label}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          )}
        </div>

        {/* Accuracy by Exam Year */}
        <div className="lg:col-span-5 bg-white border border-[#dde2d9] rounded-xl p-6 flex flex-col justify-between">
          <div>
            <h3 className="font-display text-lg font-bold text-[#16201a]">
              {t.analytics.yearTitle}
            </h3>
            <p className="text-xs text-[#66736b] mt-0.5">{t.analytics.yearSubtitle}</p>

            {yearly.length === 0 ? (
              <p className="mt-8 text-sm text-[#4b5850]">{t.analytics.yearEmpty}</p>
            ) : (
              <div className="mt-5 space-y-4">
                {yearly.map((row) => {
                  const bandKey = getScoreBandLabel(row.averageScore);
                  return (
                    <div key={row.year}>
                      <div className="flex items-baseline justify-between gap-2 text-xs">
                        <span className="font-mono tabular-nums font-semibold text-[#16201a]">
                          {row.year} {t.exams.yearSuffix}
                        </span>
                        <span className="font-mono tabular-nums text-[#4b5850]">
                          {row.averageScore.toFixed(1)}% · {t.analytics.yearAttempts(row.attemptsCount)}
                        </span>
                      </div>
                      <div className="mt-1.5 h-2.5 w-full bg-[#eff2ec] rounded-sm overflow-hidden">
                        <div
                          className={`h-full transition-all duration-300 ${
                            bandKey === 'Strong'
                              ? 'bg-[#15623a]'
                              : bandKey === 'Developing'
                                ? 'bg-[#a66906]'
                                : 'bg-[#b42318]'
                          }`}
                          style={{ width: `${Math.max(4, Math.min(100, row.averageScore))}%` }}
                        />
                      </div>
                      <p className="text-[11px] text-[#66736b] mt-1 tabular-nums">
                        {t.analytics.yearBest(row.bestScore.toFixed(1))}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Direct Weak-Spot Action Strip */}
          {weakSubjects.length > 0 && (
            <div className="mt-6 pt-4 border-t border-[#eff2ec]">
              <p className="text-xs font-semibold text-[#b42318] mb-2.5">
                {t.analytics.weakSpotBadge}
              </p>
              <div className="space-y-2">
                {weakSubjects.slice(0, 2).map((ws) => (
                  <div
                    key={ws.subjectId}
                    className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-lg bg-[#f7f8f5] border border-[#dde2d9]"
                  >
                    <div>
                      <p className="text-xs font-semibold text-[#16201a]">
                        {translateSubjectName(ws.subjectName, lang)}{' '}
                        <span className="font-mono tabular-nums text-[#b42318]">
                          {ws.averageScore.toFixed(1)}%
                        </span>
                      </p>
                      <p className="text-[11px] text-[#66736b] tabular-nums">
                        {t.analytics.weakGapLabel(ws.gapToTarget.toFixed(1))}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onPracticeSubject(userGrade, ws.subjectId)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#15623a] hover:underline whitespace-nowrap cursor-pointer"
                    >
                      {t.analytics.practiceWeakBtn}
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
