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
});

test('subject names and score bands translate accurately', () => {
  assert.equal(translateSubjectName('Mathematics', 'en'), 'Mathematics');
  assert.equal(translateSubjectName('Mathematics', 'am'), 'ሂሳብ');
  assert.equal(translateSubjectName('Unknown', 'am'), 'Unknown');

  assert.equal(getTranslatedScoreBand(80, 'en'), 'Strong');
  assert.equal(getTranslatedScoreBand(80, 'am'), 'ጠንካራ');
  assert.equal(getTranslatedScoreBand(60, 'am'), 'በማደግ ላይ');
  assert.equal(getTranslatedScoreBand(30, 'am'), 'ክለሳ ያስፈልጋል');
});
