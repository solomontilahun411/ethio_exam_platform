import assert from 'node:assert/strict';
import test from 'node:test';
import {
  computeFlashcardMastery,
  filterFormulas,
  FORMULA_DECK,
  isValidFormulaId,
  shuffleFormulaDeck,
} from './formulasLogic';

test('FORMULA_DECK contains unique valid ids across Math, Physics, and Chemistry', () => {
  const ids = new Set(FORMULA_DECK.map((c) => c.id));
  assert.equal(ids.size, FORMULA_DECK.length);
  assert.ok(FORMULA_DECK.length >= 24);
  assert.equal(FORMULA_DECK.filter((c) => c.subject === 'Mathematics').length, 8);
  assert.equal(FORMULA_DECK.filter((c) => c.subject === 'Physics').length, 8);
  assert.equal(FORMULA_DECK.filter((c) => c.subject === 'Chemistry').length, 8);
  assert.equal(isValidFormulaId('math-quadratic'), true);
  assert.equal(isValidFormulaId('nonexistent-id'), false);
});

test('filterFormulas filters by subject, grade, query (EN/AM), and bookmarks', () => {
  const phys12 = filterFormulas(FORMULA_DECK, { subject: 'Physics', grade: 12 });
  assert.ok(phys12.length > 0);
  assert.ok(phys12.every((c) => c.subject === 'Physics' && c.grade === 12));

  const queryHit = filterFormulas(FORMULA_DECK, { query: 'ሎጋሪዝም' });
  assert.equal(queryHit.length, 1);
  assert.equal(queryHit[0].id, 'math-log-rules');

  const bookmarked = filterFormulas(FORMULA_DECK, {
    onlyBookmarked: true,
    bookmarkedIds: ['chem-ideal-gas', 'math-det-2x2'],
  });
  assert.equal(bookmarked.length, 2);
});

test('shuffleFormulaDeck preserves all elements without mutating input', () => {
  const sample = FORMULA_DECK.slice(0, 5);
  const originalIds = sample.map((c) => c.id);
  const shuffled = shuffleFormulaDeck(sample, () => 0.1);
  assert.deepEqual(sample.map((c) => c.id), originalIds);
  assert.deepEqual(
    shuffled.map((c) => c.id).sort(),
    originalIds.slice().sort(),
  );
});

test('computeFlashcardMastery computes accurate counts and percentage', () => {
  const subset = FORMULA_DECK.slice(0, 4);
  const summary = computeFlashcardMastery(subset, {
    [subset[0].id]: 'known',
    [subset[1].id]: 'known',
    [subset[2].id]: 'review',
  });
  assert.deepEqual(summary, {
    total: 4,
    knownCount: 2,
    reviewCount: 1,
    unseenCount: 1,
    percent: 50,
  });
});
