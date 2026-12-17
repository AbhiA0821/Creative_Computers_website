import { AdminQuestion, QuestionOption } from '@/types/onlineTest';

export interface ParsedBulkRow {
  rowIndex: number;
  section: string;
  question: AdminQuestion | null;
  errors: string[];
  isDuplicateWarning: boolean;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'] as const;

export function sanitizeSpreadsheetText(raw: string): string {
  const cleaned = raw.replace(/<[^>]*>/g, '').trim();
  // Strip leading spreadsheet formula triggers (=, +, -, @) while keeping math expressions safe when non-numeric
  return cleaned.replace(/^[=+\-@]+(?=\s*[A-Za-z(])|^[=@]+/, '').trim();
}

/**
 * Parses tab-separated (or pipe-free TSV) spreadsheet rows:
 * section | question | optionA | optionB | optionC | optionD | correctLetters | marks | explanation
 * Accepts optional optionE/optionF if supplied or 4 standard columns (optionA..optionD).
 * Supports multi-answer correctLetters such as "A,D" or "B,D".
 */
export function parseBulkQuestionsTsv(
  rawText: string,
  existingQuestionTexts: string[] = []
): ParsedBulkRow[] {
  const lines = rawText
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split('\n')
    .map((line) => line.trimEnd())
    .filter((line) => line.trim().length > 0);

  if (lines.length === 0) return [];

  const seenNormalized = new Set(
    existingQuestionTexts.map((t) => t.toLowerCase().replace(/\s+/g, ' ').trim())
  );

  const results: ParsedBulkRow[] = [];

  lines.forEach((line, idx) => {
    const cols = line.split('\t').map((c) => c.trim());
    // Skip optional header row
    if (
      idx === 0 &&
      cols[0]?.toLowerCase() === 'section' &&
      cols[1]?.toLowerCase() === 'question'
    ) {
      return;
    }

    const rowErrors: string[] = [];
    if (cols.length < 7) {
      results.push({
        rowIndex: idx + 1,
        section: cols[0] || '',
        question: null,
        errors: [
          `Expected at least 7 tab-separated columns (section, question, A, B, C, D, correctLetters), got ${cols.length}.`,
        ],
        isDuplicateWarning: false,
      });
      return;
    }

    const section = sanitizeSpreadsheetText(cols[0] || '');
    const questionTextRaw = (cols[1] || '').replace(/\\n/g, '\n').trim();
    const questionText = sanitizeSpreadsheetText(questionTextRaw);

    if (!section) rowErrors.push('Section is required.');
    if (!questionText) rowErrors.push('Question text is required.');

    // Columns 2..5 = optionA..optionD (also support 2..7 before correctLetters if 11 cols, standard is 9 cols)
    const isExtendedSix = cols.length >= 11;
    const optCount = isExtendedSix ? 6 : 4;
    const rawOptions = cols.slice(2, 2 + optCount);
    const correctCol = (cols[2 + optCount] || '').toUpperCase();
    const marksCol = cols[3 + optCount] ?? '1';
    const explanationCol = sanitizeSpreadsheetText(cols[4 + optCount] || '');

    const options: QuestionOption[] = [];
    rawOptions.forEach((opt, i) => {
      const text = sanitizeSpreadsheetText(opt.replace(/\\n/g, '\n'));
      if (text) {
        options.push({ key: OPTION_LETTERS[i], label: text });
      }
    });

    if (options.length < 2) {
      rowErrors.push('At least 2 non-empty options are required.');
    }

    const validKeys = new Set(options.map((o) => o.key));
    const parsedLetters = Array.from(
      new Set(
        correctCol
          .split(/[\s,;]+/)
          .map((s) => s.trim().toUpperCase())
          .filter(Boolean)
      )
    );

    if (parsedLetters.length === 0) {
      rowErrors.push('At least one correct letter (e.g. B or A,D) is required.');
    } else {
      parsedLetters.forEach((letter) => {
        if (!validKeys.has(letter)) {
          rowErrors.push(`Correct letter "${letter}" does not match a non-empty option.`);
        }
      });
    }

    const marks = Number(marksCol || '1');
    if (!Number.isFinite(marks) || marks <= 0) {
      rowErrors.push('Marks must be a positive number.');
    }

    const normQ = questionText.toLowerCase().replace(/\s+/g, ' ').trim();
    const isDuplicateWarning = Boolean(normQ && seenNormalized.has(normQ));
    if (normQ) seenNormalized.add(normQ);

    const type = parsedLetters.length > 1 ? 'multi' : 'single';
    const question: AdminQuestion | null =
      rowErrors.length === 0
        ? {
            id: `q-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
            section,
            text: questionText,
            type,
            selectCount: type === 'multi' ? parsedLetters.length : undefined,
            options,
            correctLetters: parsedLetters,
            marks,
            explanation: explanationCol || undefined,
          }
        : null;

    results.push({
      rowIndex: idx + 1,
      section,
      question,
      errors: rowErrors,
      isDuplicateWarning,
    });
  });

  return results;
}
