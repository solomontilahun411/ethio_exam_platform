import { isSafeImageUrl } from './mathContent';

export interface NormalizedImportedQuestion {
  text: string;
  choices: string[];
  correctIndex: number;
  explanation: string;
  imageUrl?: string | null;
}

export interface RowImportError {
  row: number;
  message: string;
}

export interface BulkImportParseResult {
  questions: NormalizedImportedQuestion[];
  errors: RowImportError[];
  totalRows: number;
}

/**
 * Splits a CSV string into rows of string cells, handling BOM, CRLF/LF,
 * quoted fields containing commas/newlines, and doubled quote escapes ("").
 */
export function parseCsvRows(rawCsv: string): string[][] {
  const input = rawCsv.replace(/^\uFEFF/, '');
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    const next = input[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field.trim());
      field = '';
    } else if (ch === '\r' && next === '\n') {
      row.push(field.trim());
      if (row.some((c) => c.length > 0)) rows.push(row);
      row = [];
      field = '';
      i += 1;
    } else if (ch === '\n' || ch === '\r') {
      row.push(field.trim());
      if (row.some((c) => c.length > 0)) rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }

  row.push(field.trim());
  if (row.some((c) => c.length > 0)) rows.push(row);
  return rows;
}

function normalizeKey(key: string): string {
  return key.toLowerCase().replace(/[^a-z0-9]/g, '');
}

function getField(record: Record<string, unknown>, candidates: string[]): unknown {
  const normalizedMap = new Map<string, unknown>();
  for (const [k, v] of Object.entries(record)) {
    normalizedMap.set(normalizeKey(k), v);
  }
  for (const cand of candidates) {
    const val = normalizedMap.get(normalizeKey(cand));
    if (val !== undefined && val !== null && String(val).trim() !== '') {
      return val;
    }
  }
  return undefined;
}

/**
 * Resolves flexible correct-answer indicators into a zero-based index:
 * - Letters: "A".."F" (case-insensitive)
 * - 0-based number or numeric string when explicitly marked (e.g. `correctIndex`)
 * - 1-based number ("1".."6") when `preferOneBased` is true
 * - Exact case-insensitive match against one of the choices
 */
export function resolveCorrectIndex(
  rawValue: unknown,
  choices: string[],
  preferOneBased: boolean = false,
): number {
  if (rawValue === undefined || rawValue === null) return -1;
  const str = String(rawValue).trim();
  if (!str) return -1;

  // Single letter A-F
  if (/^[a-fA-F]$/.test(str)) {
    const idx = str.toUpperCase().charCodeAt(0) - 65;
    if (idx >= 0 && idx < choices.length) return idx;
  }

  // "Option A" / "Choice B"
  const optMatch = str.match(/^(?:option|choice)\s*([a-fA-F]|[1-6])$/i);
  if (optMatch) {
    const token = optMatch[1];
    if (/^[a-fA-F]$/.test(token)) {
      const idx = token.toUpperCase().charCodeAt(0) - 65;
      if (idx >= 0 && idx < choices.length) return idx;
    } else {
      const num = Number(token) - 1;
      if (num >= 0 && num < choices.length) return num;
    }
  }

  // Exact numeric value
  if (/^\d+$/.test(str)) {
    const num = Number(str);
    if (preferOneBased) {
      if (num >= 1 && num <= choices.length) return num - 1;
      if (num === 0 && choices.length > 0) return 0;
    } else {
      if (num >= 0 && num < choices.length) return num;
      if (num === choices.length && num >= 1) return num - 1;
    }
  }

  // Match choice text directly
  const lower = str.toLowerCase();
  const matchedIdx = choices.findIndex((c) => c.trim().toLowerCase() === lower);
  if (matchedIdx !== -1) return matchedIdx;

  return -1;
}

/**
 * Normalizes an array of plain objects (from CSV, Excel sheet_to_json, or JSON)
 * into validated multiple-choice questions.
 */
export function normalizeQuestionRecords(records: unknown[]): BulkImportParseResult {
  const questions: NormalizedImportedQuestion[] = [];
  const errors: RowImportError[] = [];

  for (let i = 0; i < records.length; i++) {
    const rowNum = i + 1;
    const raw = records[i];
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
      errors.push({ row: rowNum, message: 'Row must be an object with question fields.' });
      continue;
    }

    const rec = raw as Record<string, unknown>;
    const textRaw = getField(rec, ['question', 'text', 'prompt', 'questionText']);
    const text = textRaw !== undefined ? String(textRaw).trim() : '';

    if (text.length < 5) {
      errors.push({ row: rowNum, message: 'Question text must be at least 5 characters.' });
      continue;
    }

    let choices: string[] = [];
    const choicesArrayRaw = getField(rec, ['choices', 'options']);
    if (Array.isArray(choicesArrayRaw)) {
      choices = choicesArrayRaw.map((c) => {
        if (c && typeof c === 'object' && 'text' in (c as Record<string, unknown>)) {
          return String((c as Record<string, unknown>).text ?? '').trim();
        }
        return String(c ?? '').trim();
      });
    } else if (typeof choicesArrayRaw === 'string' && choicesArrayRaw.includes('|')) {
      choices = choicesArrayRaw.split('|').map((s) => s.trim());
    } else {
      const a = getField(rec, ['optionA', 'choiceA', 'a', 'option1', 'choice1']);
      const b = getField(rec, ['optionB', 'choiceB', 'b', 'option2', 'choice2']);
      const c = getField(rec, ['optionC', 'choiceC', 'c', 'option3', 'choice3']);
      const d = getField(rec, ['optionD', 'choiceD', 'd', 'option4', 'choice4']);
      const e = getField(rec, ['optionE', 'choiceE', 'e', 'option5', 'choice5']);
      choices = [a, b, c, d, e]
        .filter((v) => v !== undefined && String(v).trim() !== '')
        .map((v) => String(v).trim());
    }

    choices = choices.filter((ch) => ch.length > 0);
    if (choices.length < 2 || choices.length > 6) {
      errors.push({
        row: rowNum,
        message: 'Each question must have between 2 and 6 non-empty answer choices.',
      });
      continue;
    }

    // Check explicit 0-based correctIndex first, otherwise flexible answer/correct fields
    const explicitZeroBased = getField(rec, ['correctIndex', 'answerIndex']);
    const flexibleCorrect = getField(rec, ['correct', 'answer', 'correctAnswer', 'correctOption']);
    let correctIndex = -1;

    if (explicitZeroBased !== undefined) {
      correctIndex = resolveCorrectIndex(explicitZeroBased, choices, false);
    } else if (flexibleCorrect !== undefined) {
      correctIndex = resolveCorrectIndex(flexibleCorrect, choices, true);
    } else if (Array.isArray(choicesArrayRaw)) {
      const objIdx = choicesArrayRaw.findIndex(
        (c) =>
          c &&
          typeof c === 'object' &&
          Boolean((c as Record<string, unknown>).isCorrect),
      );
      correctIndex = objIdx;
    }

    if (correctIndex < 0 || correctIndex >= choices.length) {
      errors.push({
        row: rowNum,
        message: 'Could not determine a valid correct answer (use A/B/C/D, 1–4, or exact choice text).',
      });
      continue;
    }

    const explanationRaw = getField(rec, ['explanation', 'rationale', 'note', 'reason']);
    const explanation = explanationRaw !== undefined ? String(explanationRaw).trim() : '';

    const imageRaw = getField(rec, ['imageUrl', 'image_url', 'diagram', 'image', 'diagramUrl']);
    const candidateImage = imageRaw !== undefined ? String(imageRaw).trim() : '';
    const imageUrl = candidateImage && isSafeImageUrl(candidateImage) ? candidateImage : null;

    questions.push({
      text,
      choices,
      correctIndex,
      explanation,
      imageUrl,
    });
  }

  return {
    questions,
    errors,
    totalRows: records.length,
  };
}

/**
 * Parses CSV text with a header row into normalized question records.
 */
export function parseQuestionsFromCsv(rawCsv: string): BulkImportParseResult {
  const rows = parseCsvRows(rawCsv);
  if (rows.length < 2) {
    return {
      questions: [],
      errors: [{ row: 1, message: 'CSV must include a header row and at least one question row.' }],
      totalRows: 0,
    };
  }

  const headers = rows[0];
  const records: Record<string, unknown>[] = [];
  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    const obj: Record<string, unknown> = {};
    for (let c = 0; c < headers.length; c++) {
      obj[headers[c]] = r[c] ?? '';
    }
    records.push(obj);
  }

  return normalizeQuestionRecords(records);
}

/**
 * Parses JSON text (either an array of questions or `{ questions: [...] }`).
 */
export function parseQuestionsFromJson(rawJson: string): BulkImportParseResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson.replace(/^\uFEFF/, ''));
  } catch {
    return {
      questions: [],
      errors: [{ row: 1, message: 'Invalid JSON syntax. Please check commas and quotes.' }],
      totalRows: 0,
    };
  }

  const records = Array.isArray(parsed)
    ? parsed
    : parsed &&
        typeof parsed === 'object' &&
        Array.isArray((parsed as Record<string, unknown>).questions)
      ? ((parsed as Record<string, unknown>).questions as unknown[])
      : null;

  if (!records) {
    return {
      questions: [],
      errors: [
        {
          row: 1,
          message: 'JSON must be an array of question objects or an object with a "questions" array.',
        },
      ],
      totalRows: 0,
    };
  }

  if (records.length === 0) {
    return {
      questions: [],
      errors: [{ row: 1, message: 'No questions found in JSON input.' }],
      totalRows: 0,
    };
  }

  return normalizeQuestionRecords(records);
}
