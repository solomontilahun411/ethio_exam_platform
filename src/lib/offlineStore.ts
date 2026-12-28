import type { AttemptResult, ExamSummary, Subject } from '../shared/examLogic';
import {
  isValidOfflinePack,
  type OfflineAttemptRecord,
  type OfflineExamPack,
} from '../shared/offlineLogic';

const PACKS_KEY = 'ethioexam_offline_packs_v1';
const HISTORY_KEY = 'ethioexam_offline_history_v1';
const CATALOG_EXAMS_KEY = 'ethioexam_cached_exams_v1';
const CATALOG_SUBJECTS_KEY = 'ethioexam_cached_subjects_v1';

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage quota or private mode fallback
  }
}

export function getSavedOfflinePacks(): OfflineExamPack[] {
  const list = readJson<unknown[]>(PACKS_KEY, []);
  if (!Array.isArray(list)) return [];
  return list.filter(isValidOfflinePack);
}

export function getSavedOfflinePack(examId: number): OfflineExamPack | null {
  return getSavedOfflinePacks().find((p) => p.id === examId) ?? null;
}

export function saveOfflinePack(pack: OfflineExamPack): void {
  const current = getSavedOfflinePacks().filter((p) => p.id !== pack.id);
  current.unshift(pack);
  writeJson(PACKS_KEY, current);
}

export function removeOfflinePack(examId: number): void {
  const current = getSavedOfflinePacks().filter((p) => p.id !== examId);
  writeJson(PACKS_KEY, current);
}

export function getOfflineAttemptHistory(): OfflineAttemptRecord[] {
  const list = readJson<OfflineAttemptRecord[]>(HISTORY_KEY, []);
  return Array.isArray(list) ? list : [];
}

export function saveOfflineAttemptResult(result: AttemptResult): OfflineAttemptRecord {
  const record: OfflineAttemptRecord = {
    id: `offline-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    examId: result.examId,
    result,
  };
  const next = [record, ...getOfflineAttemptHistory()].slice(0, 30);
  writeJson(HISTORY_KEY, next);
  return record;
}

export function getOfflineAttemptById(recordId: string): OfflineAttemptRecord | null {
  return getOfflineAttemptHistory().find((r) => r.id === recordId) ?? null;
}

export function cacheCatalogExams(exams: ExamSummary[]): void {
  writeJson(CATALOG_EXAMS_KEY, exams);
}

export function getCachedCatalogExams(): ExamSummary[] {
  const list = readJson<ExamSummary[]>(CATALOG_EXAMS_KEY, []);
  return Array.isArray(list) ? list : [];
}

export function cacheCatalogSubjects(subjects: Subject[]): void {
  writeJson(CATALOG_SUBJECTS_KEY, subjects);
}

export function getCachedCatalogSubjects(): Subject[] {
  const list = readJson<Subject[]>(CATALOG_SUBJECTS_KEY, []);
  return Array.isArray(list) ? list : [];
}
