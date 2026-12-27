import test from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizeQuestionRecords,
  parseCsvRows,
  parseQuestionsFromCsv,
  parseQuestionsFromJson,
  resolveCorrectIndex,
} from './importParser';

test('parseCsvRows handles quoted commas, escaped quotes, and BOM', () => {
  const csv = `\uFEFFquestion,optionA,optionB,optionC,optionD,correct,explanation
"What is 2,000 + 500?","2,000","2,500","3,000","3,500",B,"Add ""hundreds"" properly."`;
  const rows = parseCsvRows(csv);
  assert.equal(rows.length, 2);
  assert.equal(rows[0][0], 'question');
  assert.equal(rows[1][0], 'What is 2,000 + 500?');
  assert.equal(rows[1][2], '2,500');
  assert.equal(rows[1][6], 'Add "hundreds" properly.');
});

test('resolveCorrectIndex maps letters, numbers, and exact text', () => {
  const choices = ['Addis Ababa', 'Hawassa', 'Bahir Dar', 'Mekelle'];
  assert.equal(resolveCorrectIndex('A', choices, true), 0);
  assert.equal(resolveCorrectIndex('c', choices, true), 2);
  assert.equal(resolveCorrectIndex('2', choices, true), 1);
  assert.equal(resolveCorrectIndex('Option D', choices, true), 3);
  assert.equal(resolveCorrectIndex('0', choices, false), 0);
  assert.equal(resolveCorrectIndex('bahir dar', choices, true), 2);
  assert.equal(resolveCorrectIndex('Z', choices, true), -1);
});

test('parseQuestionsFromCsv parses valid rows and reports invalid ones clearly', () => {
  const csv = `question,optionA,optionB,optionC,optionD,correct,explanation
Which river starts at Lake Tana?,Awash,Blue Nile,Omo,Baro,B,Abay starts at Lake Tana.
Too short,One,Two,,Z,
Bad?,Yes,No,Maybe,Never,X,Invalid letter`;
  const res = parseQuestionsFromCsv(csv);
  assert.equal(res.totalRows, 3);
  assert.equal(res.questions.length, 1);
  assert.equal(res.questions[0].correctIndex, 1);
  assert.equal(res.errors.length, 2);
  assert.equal(res.errors[0].row, 2);
  assert.equal(res.errors[1].row, 3);
});

test('parseQuestionsFromJson supports arrays and { questions } wrapper', () => {
  const wrapped = JSON.stringify({
    questions: [
      {
        text: 'What is the capital of Ethiopia?',
        choices: ['Adama', 'Addis Ababa', 'Jimma', 'Gondar'],
        correctIndex: 1,
        explanation: 'Addis Ababa is the federal capital.',
      },
    ],
  });
  const res = parseQuestionsFromJson(wrapped);
  assert.equal(res.errors.length, 0);
  assert.equal(res.questions.length, 1);
  assert.equal(res.questions[0].correctIndex, 1);

  const badJson = parseQuestionsFromJson('{not valid json');
  assert.equal(badJson.questions.length, 0);
  assert.equal(badJson.errors.length, 1);
});

test('normalizeQuestionRecords supports pipe-delimited choices and choice objects', () => {
  const res = normalizeQuestionRecords([
    {
      prompt: 'Pick the prime number:',
      choices: '4 | 6 | 7 | 9',
      answer: '7',
    },
    {
      question: 'Which is a gas at room temp?',
      options: [
        { text: 'Oxygen', isCorrect: true },
        { text: 'Iron', isCorrect: false },
        { text: 'Gold', isCorrect: false },
      ],
    },
  ]);
  assert.equal(res.errors.length, 0);
  assert.equal(res.questions.length, 2);
  assert.equal(res.questions[0].correctIndex, 2);
  assert.equal(res.questions[1].correctIndex, 0);
});
