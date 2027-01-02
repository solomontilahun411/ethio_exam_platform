import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getTranslatedScoreBand,
  toggleLanguage,
  TRANSLATIONS,
  translateSubjectName,
} from './translations';

test('toggleLanguage switches cleanly between English and Amharic', () => {
  assert.equal(toggleLanguage('en'), 'am');
  assert.equal(toggleLanguage('am'), 'en');
});

test('all core translation sections exist in both English and Amharic', () => {
  const enKeys = Object.keys(TRANSLATIONS.en).sort();
  const amKeys = Object.keys(TRANSLATIONS.am).sort();
  assert.deepEqual(enKeys, amKeys);

  assert.deepEqual(
    Object.keys(TRANSLATIONS.en.subjectNames).sort(),
    Object.keys(TRANSLATIONS.am.subjectNames).sort(),
  );
  assert.deepEqual(
    Object.keys(TRANSLATIONS.en.subjectDescriptions).sort(),
    Object.keys(TRANSLATIONS.am.subjectDescriptions).sort(),
  );
  assert.deepEqual(
    Object.keys(TRANSLATIONS.en.admin).sort(),
    Object.keys(TRANSLATIONS.am.admin).sort(),
  );
  assert.deepEqual(
    Object.keys(TRANSLATIONS.en.exams).sort(),
    Object.keys(TRANSLATIONS.am.exams).sort(),
  );
  assert.deepEqual(
    Object.keys(TRANSLATIONS.en.result).sort(),
    Object.keys(TRANSLATIONS.am.result).sort(),
  );
  assert.deepEqual(
    Object.keys(TRANSLATIONS.en.pwa).sort(),
    Object.keys(TRANSLATIONS.am.pwa).sort(),
  );
  assert.deepEqual(
    Object.keys(TRANSLATIONS.en.study).sort(),
    Object.keys(TRANSLATIONS.am.study).sort(),
  );
  assert.deepEqual(
    Object.keys(TRANSLATIONS.en.customQuiz).sort(),
    Object.keys(TRANSLATIONS.am.customQuiz).sort(),
  );
  assert.deepEqual(
    Object.keys(TRANSLATIONS.en.analytics).sort(),
    Object.keys(TRANSLATIONS.am.analytics).sort(),
  );
  assert.deepEqual(
    Object.keys(TRANSLATIONS.en.formulas).sort(),
    Object.keys(TRANSLATIONS.am.formulas).sort(),
  );
});

test('subject names and score bands translate accurately', () => {
  assert.equal(translateSubjectName('Mathematics', 'en'), 'Mathematics');
  assert.equal(translateSubjectName('Mathematics', 'am'), 'ሂሳብ');
  assert.equal(translateSubjectName('History', 'am'), 'ታሪክ');
  assert.equal(translateSubjectName('Geography', 'am'), 'ጂኦግራፊ');
  assert.equal(translateSubjectName('Economics', 'am'), 'ኢኮኖሚክስ');
  assert.equal(translateSubjectName('Civics', 'am'), 'ሥነ-ዜጋና ሥነ-ምግባር');
  assert.equal(translateSubjectName('Aptitude (SAT)', 'am'), 'የብቃት ፈተና (SAT)');
  assert.equal(translateSubjectName('Unknown', 'am'), 'Unknown');

  assert.equal(getTranslatedScoreBand(80, 'en'), 'Strong');
  assert.equal(getTranslatedScoreBand(80, 'am'), 'ጠንካራ');
  assert.equal(getTranslatedScoreBand(60, 'am'), 'በማደግ ላይ');
  assert.equal(getTranslatedScoreBand(30, 'am'), 'ክለሳ ያስፈልጋል');
});
