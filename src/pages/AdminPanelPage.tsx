import { useCallback, useEffect, useState } from 'react';
import * as XLSX from 'xlsx';
import {
  ArrowLeft,
  BarChart3,
  Download,
  FileSpreadsheet,
  Pencil,
  Plus,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import { MathText, QuestionDiagram } from '../components/MathText';
import { useLanguage } from '../i18n/LanguageContext';
import { translateSubjectName } from '../i18n/translations';
import {
  bulkImportQuestions,
  createExam,
  deleteExam,
  fetchAdminAnalytics,
  fetchAdminExamDetail,
  fetchAdminExams,
  updateExam,
} from '../lib/api';
import type {
  AdminAnalyticsData,
  AdminExamSummary,
  AdminQuestion,
  GradeLevel,
  SafeUser,
  Subject,
} from '../shared/examLogic';
import {
  normalizeQuestionRecords,
  parseQuestionsFromCsv,
  parseQuestionsFromJson,
  type BulkImportParseResult,
} from '../shared/importParser';
import { hasMathDelimiters, isSafeImageUrl } from '../shared/mathContent';

type AdminTab = 'manage' | 'create' | 'import' | 'analytics';

interface AdminPanelPageProps {
  user: SafeUser;
  subjects: Subject[];
  onDataChanged: () => void;
  onBackToProfile: () => void;
}

const SAMPLE_ROWS = [
  {
    question: 'Which river originates from Lake Tana in northwestern Ethiopia?',
    optionA: 'Awash River',
    optionB: 'Blue Nile (Abay)',
    optionC: 'Omo River',
    optionD: 'Wabe Shebelle',
    correct: 'B',
    explanation: 'The Blue Nile (Abay) flows out of Lake Tana before joining the White Nile.',
  },
  {
    question: 'What is the SI unit of electric current?',
    optionA: 'Volt',
    optionB: 'Ohm',
    optionC: 'Ampere',
    optionD: 'Watt',
    correct: 'C',
    explanation: 'Electric current is measured in amperes (A).',
  },
];

function emptyDraftQuestion(): AdminQuestion {
  return {
    order: 1,
    text: '',
    imageUrl: '',
    choices: ['', '', '', ''],
    correctIndex: 0,
    explanation: '',
  };
}

function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function AdminPanelPage({
  user,
  subjects,
  onDataChanged,
  onBackToProfile,
}: AdminPanelPageProps) {
  const { lang, t } = useLanguage();
  const [tab, setTab] = useState<AdminTab>('manage');
  const [exams, setExams] = useState<AdminExamSummary[]>([]);
  const [analytics, setAnalytics] = useState<AdminAnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [globalErr, setGlobalErr] = useState('');
  const [globalMsg, setGlobalMsg] = useState('');

  // Manage filters
  const [searchTerm, setSearchTerm] = useState('');
  const [filterGrade, setFilterGrade] = useState<GradeLevel | 'all'>('all');
  const [filterYear, setFilterYear] = useState<number | 'all'>('all');

  // Edit Exam modal state
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editLoading, setEditLoading] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editSubjectId, setEditSubjectId] = useState<number>(subjects[0]?.id ?? 1);
  const [editGrade, setEditGrade] = useState<GradeLevel>(12);
  const [editYear, setEditYear] = useState<number>(2017);
  const [editDuration, setEditDuration] = useState<number>(18);
  const [editQuestions, setEditQuestions] = useState<AdminQuestion[]>([]);
  const [editErr, setEditErr] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

  // Delete confirmation dialog state
  const [deleteTarget, setDeleteTarget] = useState<AdminExamSummary | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Create Exam state
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newSubjectId, setNewSubjectId] = useState<number>(subjects[0]?.id ?? 1);
  const [newGrade, setNewGrade] = useState<GradeLevel>(12);
  const [newYear, setNewYear] = useState<number>(2017);
  const [newDuration, setNewDuration] = useState<number>(18);
  const [newQuestions, setNewQuestions] = useState<AdminQuestion[]>([emptyDraftQuestion()]);
  const [creating, setCreating] = useState(false);
  const [createErr, setCreateErr] = useState('');

  // Bulk Import state
  const [importTarget, setImportTarget] = useState<'existing' | 'new'>('existing');
  const [importExamId, setImportExamId] = useState<number>(0);
  const [importNewTitle, setImportNewTitle] = useState('');
  const [importNewDesc, setImportNewDesc] = useState('');
  const [importNewSubjectId, setImportNewSubjectId] = useState<number>(subjects[0]?.id ?? 1);
  const [importNewGrade, setImportNewGrade] = useState<GradeLevel>(12);
  const [importNewYear, setImportNewYear] = useState<number>(2017);
  const [importNewDuration, setImportNewDuration] = useState<number>(18);
  const [pasteText, setPasteText] = useState('');
  const [parseResult, setParseResult] = useState<BulkImportParseResult | null>(null);
  const [importErr, setImportErr] = useState('');
  const [importing, setImporting] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setGlobalErr('');
    try {
      const [examList, analyticsData] = await Promise.all([
        fetchAdminExams(),
        fetchAdminAnalytics(),
      ]);
      setExams(examList);
      setAnalytics(analyticsData);
      if (examList.length > 0 && importExamId === 0) {
        setImportExamId(examList[0].id);
      }
    } catch (err) {
      setGlobalErr(err instanceof Error ? err.message : 'Unable to load admin data.');
    } finally {
      setLoading(false);
    }
  }, [importExamId]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  useEffect(() => {
    if (subjects.length > 0) {
      setNewSubjectId((prev) => (subjects.some((s) => s.id === prev) ? prev : subjects[0].id));
      setImportNewSubjectId((prev) =>
        subjects.some((s) => s.id === prev) ? prev : subjects[0].id,
      );
    }
  }, [subjects]);

  const openEdit = async (examId: number) => {
    setEditingId(examId);
    setEditLoading(true);
    setEditErr('');
    setGlobalMsg('');
    try {
      const detail = await fetchAdminExamDetail(examId);
      setEditTitle(detail.title);
      setEditDesc(detail.description);
      setEditSubjectId(detail.subjectId);
      setEditGrade(detail.grade);
      setEditYear(detail.year);
      setEditDuration(detail.durationMinutes);
      setEditQuestions(
        detail.questions.map((q) => ({
          ...q,
          choices: [...q.choices],
        })),
      );
    } catch (err) {
      setEditErr(err instanceof Error ? err.message : 'Could not load exam details.');
    } finally {
      setEditLoading(false);
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId === null) return;
    setSavingEdit(true);
    setEditErr('');
    setGlobalMsg('');
    try {
      await updateExam(editingId, {
        title: editTitle.trim(),
        description: editDesc.trim(),
        subjectId: editSubjectId,
        grade: editGrade,
        year: editYear,
        durationMinutes: editDuration,
        questions: editQuestions.map((q, idx) => ({
          ...q,
          order: idx + 1,
          imageUrl: q.imageUrl?.trim() ? q.imageUrl.trim() : null,
        })),
      });
      setEditingId(null);
      setGlobalMsg(t.admin.savedExamMsg);
      onDataChanged();
      await loadAll();
    } catch (err) {
      setEditErr(err instanceof Error ? err.message : 'Could not update exam.');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setGlobalErr('');
    setGlobalMsg('');
    try {
      await deleteExam(deleteTarget.id);
      const removedId = deleteTarget.id;
      setDeleteTarget(null);
      if (importExamId === removedId) {
        setImportExamId(0);
      }
      setGlobalMsg(t.admin.deletedMsg);
      onDataChanged();
      await loadAll();
    } catch (err) {
      setGlobalErr(err instanceof Error ? err.message : 'Could not delete exam.');
    } finally {
      setDeleting(false);
    }
  };

  const handleCreateExam = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateErr('');
    setGlobalMsg('');
    setCreating(true);
    try {
      await createExam({
        title: newTitle.trim(),
        description: newDesc.trim(),
        subjectId: newSubjectId,
        grade: newGrade,
        year: newYear,
        durationMinutes: newDuration,
        questions: newQuestions.map((q) => ({
          text: q.text,
          explanation: q.explanation,
          imageUrl: q.imageUrl?.trim() ? q.imageUrl.trim() : null,
          choices: q.choices,
          correctIndex: q.correctIndex,
        })),
      });
      setNewTitle('');
      setNewDesc('');
      setNewQuestions([emptyDraftQuestion()]);
      setGlobalMsg(t.profile.publishedMsg);
      onDataChanged();
      await loadAll();
      setTab('manage');
    } catch (err) {
      setCreateErr(err instanceof Error ? err.message : 'Could not create exam.');
    } finally {
      setCreating(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportErr('');
    setGlobalMsg('');
    const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
    try {
      if (ext === 'json') {
        const text = await file.text();
        setPasteText(text);
        setParseResult(parseQuestionsFromJson(text));
      } else if (ext === 'csv') {
        const text = await file.text();
        setPasteText(text);
        setParseResult(parseQuestionsFromCsv(text));
      } else if (ext === 'xlsx' || ext === 'xls') {
        const buf = await file.arrayBuffer();
        const wb = XLSX.read(buf, { type: 'array' });
        const firstSheet = wb.SheetNames[0];
        if (!firstSheet) {
          setImportErr('The uploaded spreadsheet has no sheets.');
          return;
        }
        const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(wb.Sheets[firstSheet], {
          defval: '',
        });
        setParseResult(normalizeQuestionRecords(rows));
      } else {
        setImportErr('Unsupported file type. Please upload .xlsx, .xls, .csv, or .json.');
      }
    } catch (err) {
      setImportErr(err instanceof Error ? err.message : 'Could not parse uploaded file.');
    } finally {
      e.target.value = '';
    }
  };

  const handleParsePaste = () => {
    setImportErr('');
    setGlobalMsg('');
    const trimmed = pasteText.trim();
    if (!trimmed) {
      setImportErr('Please upload a file or paste CSV / JSON rows first.');
      return;
    }
    if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
      setParseResult(parseQuestionsFromJson(trimmed));
    } else {
      setParseResult(parseQuestionsFromCsv(trimmed));
    }
  };

  const handleCommitImport = async () => {
    if (!parseResult || parseResult.questions.length === 0) return;
    setImporting(true);
    setImportErr('');
    setGlobalMsg('');
    try {
      if (importTarget === 'existing') {
        const targetExam = exams.find((ex) => ex.id === importExamId);
        if (!targetExam) {
          setImportErr('Please select an existing exam.');
          setImporting(false);
          return;
        }
        await bulkImportQuestions(targetExam.id, parseResult.questions);
        setGlobalMsg(t.admin.importSuccessExisting(parseResult.questions.length, targetExam.title));
      } else {
        const res = await createExam({
          title: importNewTitle.trim(),
          description: importNewDesc.trim(),
          subjectId: importNewSubjectId,
          grade: importNewGrade,
          year: importNewYear,
          durationMinutes: importNewDuration,
          questions: parseResult.questions,
        });
        setGlobalMsg(t.admin.importSuccessNew(parseResult.questions.length, res.exam.title));
        setImportNewTitle('');
        setImportNewDesc('');
      }
      setParseResult(null);
      setPasteText('');
      onDataChanged();
      await loadAll();
    } catch (err) {
      setImportErr(err instanceof Error ? err.message : 'Bulk import failed.');
    } finally {
      setImporting(false);
    }
  };

  const downloadCsvSample = () => {
    const header = 'question,optionA,optionB,optionC,optionD,correct,explanation';
    const lines = SAMPLE_ROWS.map((r) =>
      [r.question, r.optionA, r.optionB, r.optionC, r.optionD, r.correct, r.explanation]
        .map((v) => `"${v.replace(/"/g, '""')}"`)
        .join(','),
    );
    downloadBlob(
      new Blob([[header, ...lines].join('\n')], { type: 'text/csv;charset=utf-8' }),
      'ethioexam_questions_sample.csv',
    );
  };

  const downloadJsonSample = () => {
    downloadBlob(
      new Blob([JSON.stringify(SAMPLE_ROWS, null, 2)], { type: 'application/json' }),
      'ethioexam_questions_sample.json',
    );
  };

  const downloadXlsxSample = () => {
    const ws = XLSX.utils.json_to_sheet(SAMPLE_ROWS);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Questions');
    XLSX.writeFile(wb, 'ethioexam_questions_sample.xlsx');
  };

  const filteredExams = exams.filter((ex) => {
    if (filterGrade !== 'all' && ex.grade !== filterGrade) return false;
    if (filterYear !== 'all' && ex.year !== filterYear) return false;
    if (searchTerm.trim()) {
      const q = searchTerm.trim().toLowerCase();
      return (
        ex.title.toLowerCase().includes(q) ||
        ex.subjectName.toLowerCase().includes(q) ||
        String(ex.year).includes(q)
      );
    }
    return true;
  });

  const uniqueYears = Array.from(new Set(exams.map((ex) => ex.year))).sort((a, b) => b - a);

  const renderQuestionEditorList = (
    questions: AdminQuestion[],
    setQuestions: React.Dispatch<React.SetStateAction<AdminQuestion[]>>,
  ) => (
    <div className="space-y-4">
      {questions.map((dq, qIdx) => (
        <div key={dq.id ?? `draft-${qIdx}`} className="p-4 bg-[#f7f8f5] border border-[#dde2d9] rounded-lg space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#16201a] font-mono tabular-nums">
              {t.profile.questionWord} {qIdx + 1}
            </span>
            {questions.length > 1 && (
              <button
                type="button"
                onClick={() => setQuestions((prev) => prev.filter((_, i) => i !== qIdx))}
                className="text-xs text-[#b42318] inline-flex items-center gap-1 hover:underline cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                {t.profile.remove}
              </button>
            )}
          </div>
          <textarea
            rows={2}
            value={dq.text}
            placeholder={`${t.profile.questionWord} ${qIdx + 1}...`}
            onChange={(e) =>
              setQuestions((prev) =>
                prev.map((item, i) => (i === qIdx ? { ...item, text: e.target.value } : item)),
              )
            }
            className="w-full px-3 py-2 text-sm bg-white border border-[#cfd6cc] rounded-md focus:border-[#15623a] focus:outline-none"
          />
          <p className="text-[11px] text-[#66736b] -mt-1.5">{t.study.adminMathHint}</p>
          {hasMathDelimiters(dq.text) && (
            <div className="p-2.5 bg-white border border-[#dde2d9] rounded-md">
              <p className="text-[11px] font-semibold text-[#15623a] mb-1">
                {t.study.adminMathPreview}
              </p>
              <div className="text-sm text-[#16201a]">
                <MathText text={dq.text} />
              </div>
            </div>
          )}
          <div>
            <label className="block text-[11px] font-medium text-[#4b5850] mb-1">
              {t.study.adminDiagramLabel}
            </label>
            <input
              type="text"
              value={dq.imageUrl ?? ''}
              placeholder={t.study.adminDiagramPlaceholder}
              onChange={(e) =>
                setQuestions((prev) =>
                  prev.map((item, i) =>
                    i === qIdx ? { ...item, imageUrl: e.target.value } : item,
                  ),
                )
              }
              className="w-full px-3 py-1.5 text-xs font-mono bg-white border border-[#cfd6cc] rounded-md focus:border-[#15623a] focus:outline-none"
            />
            {dq.imageUrl?.trim() && isSafeImageUrl(dq.imageUrl.trim()) && (
              <QuestionDiagram
                src={dq.imageUrl.trim()}
                alt={`Preview diagram ${qIdx + 1}`}
                zoomHint={t.study.diagramZoomHint}
                closeLabel={t.study.closeDiagram}
                compact
              />
            )}
          </div>
          <div className="grid sm:grid-cols-2 gap-2.5">
            {dq.choices.map((ch, cIdx) => (
              <div key={cIdx} className="flex items-center gap-2">
                <input
                  type="radio"
                  name={`q-correct-${dq.id ?? qIdx}-${tab}`}
                  checked={dq.correctIndex === cIdx}
                  aria-label={`Mark option ${String.fromCharCode(65 + cIdx)} correct for question ${qIdx + 1}`}
                  onChange={() =>
                    setQuestions((prev) =>
                      prev.map((item, i) =>
                        i === qIdx ? { ...item, correctIndex: cIdx } : item,
                      ),
                    )
                  }
                />
                <input
                  type="text"
                  value={ch}
                  placeholder={String.fromCharCode(65 + cIdx)}
                  onChange={(e) =>
                    setQuestions((prev) =>
                      prev.map((item, i) => {
                        if (i !== qIdx) return item;
                        const nextChoices = [...item.choices];
                        nextChoices[cIdx] = e.target.value;
                        return { ...item, choices: nextChoices };
                      }),
                    )
                  }
                  className="flex-1 px-3 py-1.5 text-sm bg-white border border-[#cfd6cc] rounded-md focus:border-[#15623a] focus:outline-none"
                />
              </div>
            ))}
          </div>
          <input
            type="text"
            value={dq.explanation}
            placeholder={t.result.explanation}
            onChange={(e) =>
              setQuestions((prev) =>
                prev.map((item, i) =>
                  i === qIdx ? { ...item, explanation: e.target.value } : item,
                ),
              )
            }
            className="w-full px-3 py-2 text-sm bg-white border border-[#cfd6cc] rounded-md focus:border-[#15623a] focus:outline-none"
          />
        </div>
      ))}
      <button
        type="button"
        onClick={() =>
          setQuestions((prev) => [
            ...prev,
            { ...emptyDraftQuestion(), order: prev.length + 1 },
          ])
        }
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#15623a] hover:underline cursor-pointer"
      >
        <Plus className="w-4 h-4" />
        {t.profile.addQuestionBtn}
      </button>
    </div>
  );

  return (
    <main className="max-w-7xl mx-auto px-6 py-10 lg:py-14 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#dde2d9] pb-6">
        <div>
          <p className="text-sm font-medium text-[#15623a] mb-1">
            {t.admin.eyebrow} · @{user.username}
          </p>
          <h1 className="font-display text-3xl md:text-4xl font-bold text-[#16201a]">
            {t.admin.title}
          </h1>
          <p className="text-sm text-[#4b5850] mt-2 max-w-2xl">{t.admin.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={onBackToProfile}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-[#16201a] bg-white border border-[#cfd6cc] rounded-md hover:border-[#15623a] whitespace-nowrap shrink-0 self-start md:self-auto cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          {t.admin.backToProfile}
        </button>
      </div>

      {/* Tabs */}
      <div
        role="tablist"
        aria-label="Admin sections"
        className="inline-flex flex-wrap gap-1 p-1 bg-[#eff2ec] rounded-lg"
      >
        {(
          [
            { id: 'manage', label: t.admin.tabManage, icon: Pencil },
            { id: 'create', label: t.admin.tabCreate, icon: Plus },
            { id: 'import', label: t.admin.tabImport, icon: FileSpreadsheet },
            { id: 'analytics', label: t.admin.tabAnalytics, icon: BarChart3 },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setTab(item.id);
                setGlobalErr('');
                setGlobalMsg('');
              }}
              className={`inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-white text-[#16201a] shadow-xs'
                  : 'text-[#4b5850] hover:text-[#16201a]'
              }`}
            >
              <Icon className="w-4 h-4" aria-hidden="true" />
              {item.label}
            </button>
          );
        })}
      </div>

      {globalErr && (
        <div
          role="alert"
          className="p-4 bg-[#fdeceb] border border-[#f5c2bf] text-[#b42318] rounded-md text-sm"
        >
          {globalErr}
        </div>
      )}
      {globalMsg && (
        <div className="p-4 bg-[#e8f2ec] border border-[#c3dccd] text-[#15623a] rounded-md text-sm font-medium">
          {globalMsg}
        </div>
      )}

      {loading ? (
        <div className="py-16 text-center text-sm text-[#4b5850]">{t.admin.loadingAdmin}</div>
      ) : tab === 'manage' ? (
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#66736b] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={t.admin.searchExams}
                className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-[#cfd6cc] rounded-md focus:border-[#15623a] focus:outline-none"
              />
            </div>
            <select
              value={filterGrade}
              onChange={(e) =>
                setFilterGrade(e.target.value === 'all' ? 'all' : (Number(e.target.value) as GradeLevel))
              }
              aria-label="Filter exams by grade"
              className="px-3 py-2 text-sm bg-white border border-[#cfd6cc] rounded-md focus:border-[#15623a] focus:outline-none"
            >
              <option value="all">{t.exams.allGrades}</option>
              <option value={6}>{t.gradeWord(6)}</option>
              <option value={8}>{t.gradeWord(8)}</option>
              <option value={12}>{t.gradeWord(12)}</option>
            </select>
            <select
              value={filterYear}
              onChange={(e) =>
                setFilterYear(e.target.value === 'all' ? 'all' : Number(e.target.value))
              }
              aria-label="Filter exams by year"
              className="px-3 py-2 text-sm font-mono tabular-nums bg-white border border-[#cfd6cc] rounded-md focus:border-[#15623a] focus:outline-none"
            >
              <option value="all">{t.exams.allYears}</option>
              {uniqueYears.map((y) => (
                <option key={y} value={y}>
                  {y} {t.exams.yearSuffix}
                </option>
              ))}
            </select>
          </div>

          <div className="bg-white border border-[#dde2d9] rounded-xl overflow-x-auto">
            <table className="w-full text-left text-sm min-w-[780px]">
              <thead className="bg-[#f7f8f5] border-b border-[#dde2d9] text-xs font-semibold text-[#4b5850]">
                <tr>
                  <th className="py-3 px-4">{t.admin.colExam}</th>
                  <th className="py-3 px-4">{t.admin.colSubject}</th>
                  <th className="py-3 px-4">{t.admin.colYear}</th>
                  <th className="py-3 px-4 text-right">{t.admin.colQuestions}</th>
                  <th className="py-3 px-4 text-right">{t.admin.colAttempts}</th>
                  <th className="py-3 px-4 text-right">{t.admin.colAvgScore}</th>
                  <th className="py-3 px-4 text-right">{t.admin.colActions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eff2ec]">
                {filteredExams.map((ex) => (
                  <tr key={ex.id} className="hover:bg-[#fafbf9]">
                    <td className="py-3.5 px-4 font-medium text-[#16201a]">
                      <div>{ex.title}</div>
                      <div className="text-xs text-[#66736b] mt-0.5 tabular-nums">
                        {t.gradeWord(ex.grade)} · {ex.durationMinutes} {t.exams.minutesUnit}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-[#4b5850]">
                      {translateSubjectName(ex.subjectName, lang)}
                    </td>
                    <td className="py-3.5 px-4 font-mono tabular-nums text-[#4b5850] whitespace-nowrap">
                      {ex.year} {t.exams.yearSuffix}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#16201a]">
                      {ex.questionCount}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#4b5850]">
                      {ex.submittedCount}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#16201a]">
                      {ex.submittedCount > 0 ? `${ex.averageScore}%` : '—'}
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => void openEdit(ex.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-[#15623a] border border-[#c3dccd] rounded-md hover:bg-[#e8f2ec] cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          {t.admin.editBtn}
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(ex)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-[#b42318] border border-[#f5c2bf] rounded-md hover:bg-[#fdeceb] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          {t.admin.deleteBtn}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : tab === 'create' ? (
        <section className="bg-white border border-[#dde2d9] rounded-xl p-6 sm:p-8">
          <h2 className="font-display text-2xl font-bold text-[#16201a]">
            {t.profile.publishTitle}
          </h2>
          <p className="text-sm text-[#4b5850] mt-1">{t.profile.publishDesc}</p>

          <form onSubmit={handleCreateExam} className="mt-6 space-y-5">
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="sm:col-span-2 lg:col-span-4">
                <label htmlFor="create-title" className="block text-sm font-medium text-[#16201a] mb-1.5">
                  {t.profile.examTitleLabel}
                </label>
                <input
                  id="create-title"
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#cfd6cc] rounded-md focus:border-[#15623a] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="create-subject" className="block text-sm font-medium text-[#16201a] mb-1.5">
                  {t.profile.subjectLabel}
                </label>
                <select
                  id="create-subject"
                  value={newSubjectId}
                  onChange={(e) => setNewSubjectId(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#cfd6cc] rounded-md focus:border-[#15623a] focus:outline-none"
                >
                  {subjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {translateSubjectName(s.name, lang)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="create-grade" className="block text-sm font-medium text-[#16201a] mb-1.5">
                  {t.profile.gradeLabel}
                </label>
                <select
                  id="create-grade"
                  value={newGrade}
                  onChange={(e) => setNewGrade(Number(e.target.value) as GradeLevel)}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#cfd6cc] rounded-md focus:border-[#15623a] focus:outline-none"
                >
                  <option value={6}>{t.gradeWord(6)}</option>
                  <option value={8}>{t.gradeWord(8)}</option>
                  <option value={12}>{t.gradeWord(12)}</option>
                </select>
              </div>
              <div>
                <label htmlFor="create-year" className="block text-sm font-medium text-[#16201a] mb-1.5">
                  {t.admin.yearFieldLabel}
                </label>
                <input
                  id="create-year"
                  type="number"
                  min={2000}
                  max={2100}
                  value={newYear}
                  onChange={(e) => setNewYear(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums border border-[#cfd6cc] rounded-md focus:border-[#15623a] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="create-duration" className="block text-sm font-medium text-[#16201a] mb-1.5">
                  {t.profile.minutesLabel}
                </label>
                <input
                  id="create-duration"
                  type="number"
                  min={5}
                  max={240}
                  value={newDuration}
                  onChange={(e) => setNewDuration(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums border border-[#cfd6cc] rounded-md focus:border-[#15623a] focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2 lg:col-span-4">
                <label htmlFor="create-desc" className="block text-sm font-medium text-[#16201a] mb-1.5">
                  {t.profile.shortDescLabel}
                </label>
                <input
                  id="create-desc"
                  type="text"
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#cfd6cc] rounded-md focus:border-[#15623a] focus:outline-none"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-[#eff2ec]">
              {renderQuestionEditorList(newQuestions, setNewQuestions)}
            </div>

            {createErr && (
              <p role="alert" className="text-sm text-[#b42318]">
                {createErr}
              </p>
            )}

            <button
              type="submit"
              disabled={creating}
              className="px-6 py-2.5 text-sm font-semibold text-white bg-[#15623a] rounded-md hover:bg-[#0f4b2c] disabled:opacity-60 cursor-pointer"
            >
              {creating ? t.profile.publishing : t.profile.publishBtn}
            </button>
          </form>
        </section>
      ) : tab === 'import' ? (
        <section className="bg-white border border-[#dde2d9] rounded-xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
            <div className="max-w-2xl">
              <h2 className="font-display text-2xl font-bold text-[#16201a]">
                {t.admin.importTitle}
              </h2>
              <p className="text-sm text-[#4b5850] mt-1">{t.admin.importDesc}</p>
            </div>
            <div className="flex flex-wrap gap-2 shrink-0">
              <button
                type="button"
                onClick={downloadXlsxSample}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#16201a] bg-[#eff2ec] border border-[#cfd6cc] rounded-md hover:border-[#15623a] cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                {t.admin.downloadXlsxTemplate}
              </button>
              <button
                type="button"
                onClick={downloadCsvSample}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#16201a] bg-[#eff2ec] border border-[#cfd6cc] rounded-md hover:border-[#15623a] cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                {t.admin.downloadCsvTemplate}
              </button>
              <button
                type="button"
                onClick={downloadJsonSample}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#16201a] bg-[#eff2ec] border border-[#cfd6cc] rounded-md hover:border-[#15623a] cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                {t.admin.downloadJsonTemplate}
              </button>
            </div>
          </div>

          {/* Destination selection */}
          <div className="p-4 bg-[#f7f8f5] border border-[#dde2d9] rounded-lg space-y-4">
            <div className="flex flex-wrap items-center gap-4">
              <span className="text-xs font-semibold text-[#4b5850]">
                {t.admin.importTargetLabel}:
              </span>
              <label className="inline-flex items-center gap-2 text-sm text-[#16201a] cursor-pointer">
                <input
                  type="radio"
                  name="import-target"
                  checked={importTarget === 'existing'}
                  onChange={() => setImportTarget('existing')}
                />
                {t.admin.importTargetExisting}
              </label>
              <label className="inline-flex items-center gap-2 text-sm text-[#16201a] cursor-pointer">
                <input
                  type="radio"
                  name="import-target"
                  checked={importTarget === 'new'}
                  onChange={() => setImportTarget('new')}
                />
                {t.admin.importTargetNew}
              </label>
            </div>

            {importTarget === 'existing' ? (
              <div className="max-w-lg">
                <label htmlFor="import-exam-select" className="block text-sm font-medium text-[#16201a] mb-1.5">
                  {t.admin.selectExamLabel}
                </label>
                <select
                  id="import-exam-select"
                  value={importExamId}
                  onChange={(e) => setImportExamId(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#cfd6cc] rounded-md focus:border-[#15623a] focus:outline-none"
                >
                  {exams.map((ex) => (
                    <option key={ex.id} value={ex.id}>
                      {ex.title} ({ex.questionCount} {t.exams.questionsUnit})
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="sm:col-span-2 lg:col-span-4">
                  <input
                    type="text"
                    placeholder={t.profile.examTitleLabel}
                    value={importNewTitle}
                    onChange={(e) => setImportNewTitle(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm bg-white border border-[#cfd6cc] rounded-md focus:border-[#15623a] focus:outline-none"
                  />
                </div>
                <select
                  value={importNewSubjectId}
                  onChange={(e) => setImportNewSubjectId(Number(e.target.value))}
                  className="px-3 py-2 text-sm bg-white border border-[#cfd6cc] rounded-md focus:border-[#15623a] focus:outline-none"
                >
                  {subjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {translateSubjectName(s.name, lang)}
                    </option>
                  ))}
                </select>
                <select
                  value={importNewGrade}
                  onChange={(e) => setImportNewGrade(Number(e.target.value) as GradeLevel)}
                  className="px-3 py-2 text-sm bg-white border border-[#cfd6cc] rounded-md focus:border-[#15623a] focus:outline-none"
                >
                  <option value={6}>{t.gradeWord(6)}</option>
                  <option value={8}>{t.gradeWord(8)}</option>
                  <option value={12}>{t.gradeWord(12)}</option>
                </select>
                <input
                  type="number"
                  min={2000}
                  max={2100}
                  value={importNewYear}
                  onChange={(e) => setImportNewYear(Number(e.target.value))}
                  placeholder={t.admin.yearFieldLabel}
                  className="px-3 py-2 text-sm font-mono tabular-nums bg-white border border-[#cfd6cc] rounded-md focus:border-[#15623a] focus:outline-none"
                />
                <input
                  type="number"
                  min={5}
                  max={240}
                  value={importNewDuration}
                  onChange={(e) => setImportNewDuration(Number(e.target.value))}
                  placeholder={t.profile.minutesLabel}
                  className="px-3 py-2 text-sm font-mono tabular-nums bg-white border border-[#cfd6cc] rounded-md focus:border-[#15623a] focus:outline-none"
                />
                <div className="sm:col-span-2 lg:col-span-4">
                  <input
                    type="text"
                    placeholder={t.profile.shortDescLabel}
                    value={importNewDesc}
                    onChange={(e) => setImportNewDesc(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm bg-white border border-[#cfd6cc] rounded-md focus:border-[#15623a] focus:outline-none"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Upload box */}
          <div className="grid lg:grid-cols-2 gap-6">
            <div className="border-2 border-dashed border-[#cfd6cc] rounded-xl p-6 flex flex-col items-center justify-center text-center bg-[#fafbf9]">
              <Upload className="w-7 h-7 text-[#15623a] mb-3" />
              <label
                htmlFor="bulk-file-input"
                className="px-4 py-2 text-sm font-semibold text-white bg-[#15623a] rounded-md hover:bg-[#0f4b2c] cursor-pointer"
              >
                {t.admin.uploadFileLabel}
              </label>
              <input
                id="bulk-file-input"
                type="file"
                accept=".xlsx,.xls,.csv,.json"
                onChange={handleFileUpload}
                className="sr-only"
              />
              <p className="text-xs text-[#66736b] mt-3 max-w-sm leading-relaxed">
                {t.admin.uploadHint}
              </p>
            </div>

            <div className="space-y-2.5">
              <label htmlFor="bulk-paste-area" className="block text-sm font-medium text-[#16201a]">
                {t.admin.pasteLabel}
              </label>
              <textarea
                id="bulk-paste-area"
                rows={5}
                value={pasteText}
                onChange={(e) => setPasteText(e.target.value)}
                placeholder={t.admin.pastePlaceholder}
                className="w-full px-3 py-2 text-xs font-mono bg-white border border-[#cfd6cc] rounded-md focus:border-[#15623a] focus:outline-none"
              />
              <button
                type="button"
                onClick={handleParsePaste}
                className="px-4 py-2 text-sm font-semibold text-[#16201a] bg-[#eff2ec] border border-[#cfd6cc] rounded-md hover:border-[#15623a] cursor-pointer"
              >
                {t.admin.parsePasteBtn}
              </button>
            </div>
          </div>

          {importErr && (
            <div
              role="alert"
              className="p-4 bg-[#fdeceb] border border-[#f5c2bf] text-[#b42318] rounded-md text-sm"
            >
              {importErr}
            </div>
          )}

          {/* Validation preview */}
          {parseResult && (
            <div className="space-y-5 pt-4 border-t border-[#dde2d9]">
              {parseResult.errors.length > 0 && (
                <div className="p-4 bg-[#fdf5e4] border border-[#edd59c] rounded-lg space-y-1.5">
                  <p className="text-sm font-semibold text-[#a66906]">
                    {t.admin.errorsTitle(parseResult.errors.length)}
                  </p>
                  <ul className="text-xs text-[#6e4604] space-y-1 list-disc list-inside">
                    {parseResult.errors.slice(0, 10).map((err, i) => (
                      <li key={i}>
                        {t.admin.rowLabel} {err.row}: {err.message}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {parseResult.questions.length > 0 && (
                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <h3 className="font-display text-xl font-bold text-[#16201a]">
                      {t.admin.previewTitle(parseResult.questions.length)}
                    </h3>
                    <button
                      type="button"
                      disabled={importing}
                      onClick={() => void handleCommitImport()}
                      className="px-5 py-2.5 text-sm font-semibold text-white bg-[#15623a] rounded-md hover:bg-[#0f4b2c] disabled:opacity-60 whitespace-nowrap cursor-pointer"
                    >
                      {importing
                        ? t.admin.importingBtn
                        : t.admin.importSubmitBtn(parseResult.questions.length)}
                    </button>
                  </div>

                  <div className="border border-[#dde2d9] rounded-lg overflow-x-auto">
                    <table className="w-full text-left text-xs min-w-[600px]">
                      <thead className="bg-[#f7f8f5] border-b border-[#dde2d9] text-[#4b5850]">
                        <tr>
                          <th className="py-2.5 px-3">#</th>
                          <th className="py-2.5 px-3">{t.profile.questionWord}</th>
                          <th className="py-2.5 px-3">{t.admin.choiceCountLabel}</th>
                          <th className="py-2.5 px-3">{t.admin.correctAnswerLabel}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#eff2ec]">
                        {parseResult.questions.slice(0, 15).map((q, idx) => (
                          <tr key={idx}>
                            <td className="py-2.5 px-3 font-mono tabular-nums text-[#66736b]">
                              {idx + 1}
                            </td>
                            <td className="py-2.5 px-3 text-[#16201a]">{q.text}</td>
                            <td className="py-2.5 px-3 font-mono tabular-nums text-[#4b5850]">
                              {q.choices.length}
                            </td>
                            <td className="py-2.5 px-3 text-[#15623a] font-medium">
                              {String.fromCharCode(65 + q.correctIndex)} · {q.choices[q.correctIndex]}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      ) : (
        /* Student Performance Analytics Tab */
        <section className="space-y-10">
          {analytics && (
            <>
              <div className="grid grid-cols-2 lg:grid-cols-4 border-t border-b border-[#dde2d9] bg-white rounded-xl overflow-hidden border">
                <div className="p-5 border-r border-b lg:border-b-0 border-[#dde2d9]">
                  <p className="font-mono tabular-nums text-2xl font-semibold text-[#16201a]">
                    {analytics.totalStudents}
                  </p>
                  <p className="text-xs sm:text-sm text-[#4b5850] mt-1">{t.admin.kpiStudents}</p>
                </div>
                <div className="p-5 border-b lg:border-b-0 lg:border-r border-[#dde2d9]">
                  <p className="font-mono tabular-nums text-2xl font-semibold text-[#16201a]">
                    {analytics.totalSubmissions}
                  </p>
                  <p className="text-xs sm:text-sm text-[#4b5850] mt-1">
                    {t.admin.kpiSubmissions}
                  </p>
                </div>
                <div className="p-5 border-r border-[#dde2d9]">
                  <p className="font-mono tabular-nums text-2xl font-semibold text-[#16201a]">
                    {analytics.totalSubmissions > 0 ? `${analytics.platformAverageScore}%` : '—'}
                  </p>
                  <p className="text-xs sm:text-sm text-[#4b5850] mt-1">{t.admin.kpiAvgScore}</p>
                </div>
                <div className="p-5">
                  <p className="font-mono tabular-nums text-2xl font-semibold text-[#16201a]">
                    {analytics.totalSubmissions > 0 ? `${analytics.passRate}%` : '—'}
                  </p>
                  <p className="text-xs sm:text-sm text-[#4b5850] mt-1">{t.admin.kpiPassRate}</p>
                </div>
              </div>

              {/* Student Performance Table */}
              <div className="bg-white border border-[#dde2d9] rounded-xl overflow-hidden">
                <div className="px-6 py-4 border-b border-[#eff2ec]">
                  <h2 className="font-display text-xl font-bold text-[#16201a]">
                    {t.admin.studentPerfTitle}
                  </h2>
                </div>
                {analytics.studentPerformance.length === 0 ? (
                  <p className="p-6 text-sm text-[#4b5850]">{t.admin.noStudentsYet}</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm min-w-[700px]">
                      <thead className="bg-[#f7f8f5] border-b border-[#dde2d9] text-xs font-semibold text-[#4b5850]">
                        <tr>
                          <th className="py-3 px-4">{t.admin.colStudent}</th>
                          <th className="py-3 px-4">{t.admin.colGrade}</th>
                          <th className="py-3 px-4 text-right">{t.admin.colAttempts}</th>
                          <th className="py-3 px-4 text-right">{t.admin.colAvgScore}</th>
                          <th className="py-3 px-4 text-right">{t.admin.colBestScore}</th>
                          <th className="py-3 px-4">{t.admin.colWeakSubjects}</th>
                          <th className="py-3 px-4">{t.admin.colLastActivity}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#eff2ec]">
                        {analytics.studentPerformance.map((st) => (
                          <tr key={st.studentId}>
                            <td className="py-3 px-4 font-medium text-[#16201a]">
                              <div>{st.fullName}</div>
                              <div className="text-xs text-[#66736b]">@{st.username}</div>
                            </td>
                            <td className="py-3 px-4 text-[#4b5850]">{t.gradeWord(st.grade)}</td>
                            <td className="py-3 px-4 text-right font-mono tabular-nums">
                              {st.submittedCount}
                            </td>
                            <td className="py-3 px-4 text-right font-mono tabular-nums font-medium">
                              {st.submittedCount > 0 ? `${st.averageScore}%` : '—'}
                            </td>
                            <td className="py-3 px-4 text-right font-mono tabular-nums">
                              {st.submittedCount > 0 ? `${st.bestScore}%` : '—'}
                            </td>
                            <td className="py-3 px-4 text-xs text-[#a66906]">
                              {st.weakSubjects.length > 0
                                ? st.weakSubjects
                                    .map((name) => translateSubjectName(name, lang))
                                    .join(', ')
                                : t.admin.noneLabel}
                            </td>
                            <td className="py-3 px-4 text-xs text-[#66736b] tabular-nums">
                              {st.lastActivityAt
                                ? new Date(st.lastActivityAt).toLocaleDateString()
                                : '—'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Exam Performance Table */}
              <div className="bg-white border border-[#dde2d9] rounded-xl overflow-hidden">
                <div className="px-6 py-4 border-b border-[#eff2ec]">
                  <h2 className="font-display text-xl font-bold text-[#16201a]">
                    {t.admin.examPerfTitle}
                  </h2>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm min-w-[700px]">
                    <thead className="bg-[#f7f8f5] border-b border-[#dde2d9] text-xs font-semibold text-[#4b5850]">
                      <tr>
                        <th className="py-3 px-4">{t.admin.colExam}</th>
                        <th className="py-3 px-4">{t.admin.colSubject}</th>
                        <th className="py-3 px-4">{t.admin.colYear}</th>
                        <th className="py-3 px-4 text-right">{t.admin.colAttempts}</th>
                        <th className="py-3 px-4 text-right">{t.admin.colAvgScore}</th>
                        <th className="py-3 px-4 text-right">{t.admin.colPassRate}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#eff2ec]">
                      {analytics.examPerformance.map((ep) => (
                        <tr key={ep.examId}>
                          <td className="py-3 px-4 font-medium text-[#16201a]">{ep.title}</td>
                          <td className="py-3 px-4 text-[#4b5850]">
                            {translateSubjectName(ep.subjectName, lang)}
                          </td>
                          <td className="py-3 px-4 font-mono tabular-nums text-[#4b5850]">
                            {ep.year} {t.exams.yearSuffix}
                          </td>
                          <td className="py-3 px-4 text-right font-mono tabular-nums">
                            {ep.submittedCount}
                          </td>
                          <td className="py-3 px-4 text-right font-mono tabular-nums">
                            {ep.submittedCount > 0 ? `${ep.averageScore}%` : '—'}
                          </td>
                          <td className="py-3 px-4 text-right font-mono tabular-nums">
                            {ep.submittedCount > 0 ? `${ep.passRate}%` : '—'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Recent Submissions */}
              <div className="bg-white border border-[#dde2d9] rounded-xl overflow-hidden">
                <div className="px-6 py-4 border-b border-[#eff2ec]">
                  <h2 className="font-display text-xl font-bold text-[#16201a]">
                    {t.admin.recentSubTitle}
                  </h2>
                </div>
                {analytics.recentSubmissions.length === 0 ? (
                  <p className="p-6 text-sm text-[#4b5850]">{t.admin.noSubmissionsYet}</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm min-w-[640px]">
                      <thead className="bg-[#f7f8f5] border-b border-[#dde2d9] text-xs font-semibold text-[#4b5850]">
                        <tr>
                          <th className="py-3 px-4">{t.admin.colStudent}</th>
                          <th className="py-3 px-4">{t.admin.colExam}</th>
                          <th className="py-3 px-4">{t.admin.colStatus}</th>
                          <th className="py-3 px-4 text-right">{t.admin.colScore}</th>
                          <th className="py-3 px-4">{t.admin.colLastActivity}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#eff2ec]">
                        {analytics.recentSubmissions.map((rs) => (
                          <tr key={rs.attemptId}>
                            <td className="py-3 px-4 font-medium text-[#16201a]">
                              {rs.studentName}{' '}
                              <span className="text-xs text-[#66736b]">@{rs.username}</span>
                            </td>
                            <td className="py-3 px-4 text-[#4b5850]">{rs.examTitle}</td>
                            <td className="py-3 px-4 text-xs font-medium text-[#4b5850]">
                              {rs.status === 'expired'
                                ? t.dashboard.statusExpired
                                : t.dashboard.statusSubmitted}
                            </td>
                            <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-[#16201a]">
                              {rs.score}%
                            </td>
                            <td className="py-3 px-4 text-xs text-[#66736b] tabular-nums">
                              {rs.submittedAt
                                ? new Date(rs.submittedAt).toLocaleString()
                                : '—'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}
        </section>
      )}

      {/* Edit Exam Modal */}
      {editingId !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-exam-heading"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
        >
          <div className="bg-white border border-[#dde2d9] rounded-xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden">
            <div className="px-6 py-4 border-b border-[#dde2d9] flex items-center justify-between">
              <h2 id="edit-exam-heading" className="font-display text-xl font-bold text-[#16201a]">
                {t.admin.editExamTitle}
              </h2>
              <button
                type="button"
                onClick={() => setEditingId(null)}
                className="text-sm font-medium text-[#4b5850] hover:text-[#16201a] cursor-pointer"
              >
                {t.admin.cancelBtn}
              </button>
            </div>

            {editLoading ? (
              <div className="p-8 text-center text-sm text-[#4b5850]">{t.admin.loadingAdmin}</div>
            ) : (
              <form onSubmit={handleSaveEdit} className="flex flex-col flex-1 overflow-hidden">
                <div className="p-6 overflow-y-auto space-y-5 flex-1">
                  <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="sm:col-span-2 lg:col-span-4">
                      <label htmlFor="edit-title" className="block text-xs font-semibold text-[#16201a] mb-1">
                        {t.profile.examTitleLabel}
                      </label>
                      <input
                        id="edit-title"
                        type="text"
                        required
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        className="w-full px-3 py-2 text-sm border border-[#cfd6cc] rounded-md focus:border-[#15623a] focus:outline-none"
                      />
                    </div>
                    <select
                      value={editSubjectId}
                      onChange={(e) => setEditSubjectId(Number(e.target.value))}
                      className="px-3 py-2 text-sm border border-[#cfd6cc] rounded-md focus:border-[#15623a] focus:outline-none"
                    >
                      {subjects.map((s) => (
                        <option key={s.id} value={s.id}>
                          {translateSubjectName(s.name, lang)}
                        </option>
                      ))}
                    </select>
                    <select
                      value={editGrade}
                      onChange={(e) => setEditGrade(Number(e.target.value) as GradeLevel)}
                      className="px-3 py-2 text-sm border border-[#cfd6cc] rounded-md focus:border-[#15623a] focus:outline-none"
                    >
                      <option value={6}>{t.gradeWord(6)}</option>
                      <option value={8}>{t.gradeWord(8)}</option>
                      <option value={12}>{t.gradeWord(12)}</option>
                    </select>
                    <input
                      type="number"
                      min={2000}
                      max={2100}
                      value={editYear}
                      onChange={(e) => setEditYear(Number(e.target.value))}
                      className="px-3 py-2 text-sm font-mono tabular-nums border border-[#cfd6cc] rounded-md focus:border-[#15623a] focus:outline-none"
                    />
                    <input
                      type="number"
                      min={5}
                      max={240}
                      value={editDuration}
                      onChange={(e) => setEditDuration(Number(e.target.value))}
                      className="px-3 py-2 text-sm font-mono tabular-nums border border-[#cfd6cc] rounded-md focus:border-[#15623a] focus:outline-none"
                    />
                    <div className="sm:col-span-2 lg:col-span-4">
                      <input
                        type="text"
                        value={editDesc}
                        onChange={(e) => setEditDesc(e.target.value)}
                        placeholder={t.profile.shortDescLabel}
                        className="w-full px-3 py-2 text-sm border border-[#cfd6cc] rounded-md focus:border-[#15623a] focus:outline-none"
                      />
                    </div>
                  </div>

                  {renderQuestionEditorList(editQuestions, setEditQuestions)}

                  {editErr && (
                    <p role="alert" className="text-sm text-[#b42318]">
                      {editErr}
                    </p>
                  )}
                </div>

                <div className="px-6 py-4 border-t border-[#dde2d9] flex items-center justify-end gap-3 bg-[#f7f8f5]">
                  <button
                    type="button"
                    onClick={() => setEditingId(null)}
                    className="px-4 py-2 text-sm font-semibold text-[#4b5850] hover:text-[#16201a] cursor-pointer"
                  >
                    {t.admin.cancelBtn}
                  </button>
                  <button
                    type="submit"
                    disabled={savingEdit}
                    className="px-5 py-2 text-sm font-semibold text-white bg-[#15623a] rounded-md hover:bg-[#0f4b2c] disabled:opacity-60 cursor-pointer"
                  >
                    {savingEdit ? t.admin.savingExamBtn : t.admin.saveExamBtn}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-exam-heading"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
        >
          <div className="bg-white border border-[#dde2d9] rounded-xl max-w-md w-full p-6 space-y-4">
            <h2 id="delete-exam-heading" className="font-display text-xl font-bold text-[#16201a]">
              {t.admin.confirmDeleteTitle}
            </h2>
            <p className="text-sm text-[#4b5850] leading-relaxed">
              {t.admin.confirmDeleteBody(deleteTarget.title)}
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 text-sm font-semibold text-[#4b5850] hover:text-[#16201a] cursor-pointer"
              >
                {t.admin.cancelBtn}
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={() => void handleConfirmDelete()}
                className="px-4 py-2 text-sm font-semibold text-white bg-[#b42318] rounded-md hover:bg-[#911c14] disabled:opacity-60 cursor-pointer"
              >
                {deleting ? t.admin.deletingBtn : t.admin.confirmDeleteBtn}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
