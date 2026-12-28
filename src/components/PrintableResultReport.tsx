import { MathText, QuestionDiagram } from './MathText';
import { useLanguage } from '../i18n/LanguageContext';
import {
  getTranslatedScoreBand,
  translateSubjectName,
} from '../i18n/translations';
import {
  formatDuration,
  getScoreBandLabel,
  type AttemptResult,
} from '../shared/examLogic';
import {
  formatReportTimestamp,
  getChoiceLetter,
  summarizeAnswersForReport,
} from '../shared/printReport';

interface PrintableResultReportProps {
  result: AttemptResult;
  studentName?: string;
  isOffline?: boolean;
}

export function PrintableResultReport({
  result,
  studentName,
  isOffline = false,
}: PrintableResultReportProps) {
  const { lang, t } = useLanguage();
  const counts = summarizeAnswersForReport(result);
  const bandKey = getScoreBandLabel(result.score);
  const bandText = getTranslatedScoreBand(result.score, lang);
  const displayStudent = studentName?.trim() || t.result.pdfGuestStudent;

  return (
    <article
      aria-hidden="true"
      className="hidden print:block text-[#16201a] bg-white px-3 py-2"
    >
      {/* Official Report Header */}
      <header className="border-b-2 border-[#15623a] pb-4 mb-5 flex items-start justify-between gap-6">
        <div>
          <p className="font-display text-2xl font-bold text-[#15623a] leading-none">
            EthioExam
          </p>
          <h1 className="font-display text-xl font-bold text-[#16201a] mt-2">
            {t.result.pdfReportTitle}
          </h1>
          <p className="text-xs text-[#4b5850] mt-0.5">
            {t.result.pdfReportSubtitle}
          </p>
        </div>
        <div className="text-right text-xs text-[#4b5850] space-y-1 shrink-0">
          <p>
            <strong className="text-[#16201a]">{t.result.pdfStudentLabel}:</strong>{' '}
            {displayStudent}
          </p>
          <p>
            <strong className="text-[#16201a]">{t.result.pdfDateLabel}:</strong>{' '}
            {formatReportTimestamp(result.submittedAt, lang)}
          </p>
          {isOffline && (
            <p className="font-semibold text-[#15623a]">{t.result.offlineBadge}</p>
          )}
        </div>
      </header>

      {/* Exam Meta & KPI Summary */}
      <section className="border border-[#cfd6cc] rounded-lg p-4 mb-6 print-avoid-break bg-[#f7f8f5]">
        <p className="text-xs text-[#4b5850]">
          {t.gradeWord(result.grade)} · {translateSubjectName(result.subjectName, lang)} ·{' '}
          {result.year} {t.exams.yearSuffix}
        </p>
        <h2 className="font-display text-lg font-bold text-[#16201a] mt-0.5">
          {result.examTitle}
        </h2>
        <p className="text-xs text-[#4b5850] mt-1">
          {t.result.standingLabel}{' '}
          <strong
            className={
              bandKey === 'Strong'
                ? 'text-[#15623a]'
                : bandKey === 'Developing'
                  ? 'text-[#a66906]'
                  : 'text-[#b42318]'
            }
          >
            {bandText}
          </strong>
        </p>

        <div className="grid grid-cols-5 gap-3 mt-4 pt-3 border-t border-[#dde2d9] text-center">
          <div>
            <p className="text-[11px] text-[#66736b]">{t.result.finalScore}</p>
            <p className="font-mono tabular-nums text-lg font-bold text-[#16201a]">
              {result.score.toFixed(1)}%
            </p>
          </div>
          <div>
            <p className="text-[11px] text-[#66736b]">{t.result.correct}</p>
            <p className="font-mono tabular-nums text-lg font-bold text-[#15623a]">
              {counts.correct}/{counts.total}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-[#66736b]">{t.result.pdfIncorrectLabel}</p>
            <p className="font-mono tabular-nums text-lg font-bold text-[#b42318]">
              {counts.incorrect}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-[#66736b]">{t.result.unanswered}</p>
            <p className="font-mono tabular-nums text-lg font-bold text-[#a66906]">
              {counts.unanswered}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-[#66736b]">{t.result.timeUsed}</p>
            <p className="font-mono tabular-nums text-lg font-bold text-[#16201a]">
              {formatDuration(result.timeUsedSeconds)}
            </p>
          </div>
        </div>
      </section>

      {/* Full Question-by-Question Review with Explanations */}
      <h3 className="font-display text-base font-bold text-[#16201a] mb-3">
        {t.result.reviewTitle}
      </h3>

      <div className="space-y-3.5">
        {result.answers.map((item) => {
          const statusLabel = item.isCorrect
            ? t.result.statusCorrect
            : item.isAnswered
              ? t.result.statusIncorrect
              : t.result.statusUnanswered;
          const statusColor = item.isCorrect
            ? 'text-[#15623a]'
            : item.isAnswered
              ? 'text-[#b42318]'
              : 'text-[#a66906]';

          return (
            <section
              key={item.questionId}
              className="border border-[#cfd6cc] rounded-lg p-3.5 print-avoid-break bg-white"
            >
              <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-[#eff2ec] text-xs">
                <span className="font-mono tabular-nums font-semibold text-[#4b5850]">
                  {t.result.questionLabel(item.order)}
                </span>
                <span className={`font-semibold ${statusColor}`}>{statusLabel}</span>
              </div>

              <p className="text-sm font-semibold text-[#16201a] mt-2 leading-snug">
                <MathText text={item.question} />
              </p>

              <QuestionDiagram
                src={item.imageUrl}
                alt={`${t.result.questionLabel(item.order)} diagram`}
                compact
              />

              <ul className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-xs text-[#4b5850]">
                {item.choices.map((c, idx) => {
                  const isCorrectChoice = c.id === item.correctChoiceId;
                  const isStudentChoice = c.id === item.selectedChoiceId;
                  return (
                    <li
                      key={c.id}
                      className={
                        isCorrectChoice
                          ? 'font-semibold text-[#15623a]'
                          : isStudentChoice && !item.isCorrect
                            ? 'font-semibold text-[#b42318] underline decoration-[#b42318]/60 underline-offset-2'
                            : ''
                      }
                    >
                      {getChoiceLetter(idx)}. <MathText text={c.text} />
                    </li>
                  );
                })}
              </ul>

              <div className="mt-2.5 pt-2 border-t border-[#eff2ec] grid grid-cols-2 gap-3 text-xs">
                <p>
                  <span className="text-[#66736b]">{t.result.yourAnswer}: </span>
                  <strong
                    className={
                      item.isCorrect
                        ? 'text-[#15623a]'
                        : item.isAnswered
                          ? 'text-[#b42318]'
                          : 'text-[#66736b]'
                    }
                  >
                    {item.yourAnswer ? (
                      <MathText text={item.yourAnswer} />
                    ) : (
                      t.result.noAnswerSelected
                    )}
                  </strong>
                </p>
                <p>
                  <span className="text-[#66736b]">{t.result.correctAnswer}: </span>
                  <strong className="text-[#15623a]">
                    {item.correctAnswer ? <MathText text={item.correctAnswer} /> : '—'}
                  </strong>
                </p>
              </div>

              {item.explanation && (
                <p className="mt-2 text-xs text-[#313e36] leading-relaxed bg-[#f7f8f5] border border-[#dde2d9] rounded px-2.5 py-2">
                  <strong className="text-[#16201a]">{t.result.explanation}: </strong>
                  <MathText text={item.explanation} />
                </p>
              )}
            </section>
          );
        })}
      </div>

      <footer className="mt-6 pt-3 border-t border-[#dde2d9] text-[10px] text-[#66736b] text-center">
        {t.result.pdfFooterNote}
      </footer>
    </article>
  );
}
