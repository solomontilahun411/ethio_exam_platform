import test from 'node:test';
import assert from 'node:assert/strict';
import {
  hasMathDelimiters,
  isSafeImageUrl,
  parseMathSegments,
} from './mathContent';

test('parseMathSegments splits inline and display LaTeX cleanly', () => {
  const segs = parseMathSegments(
    'Evaluate $x^2 + 1$ and $$\\int_0^1 x\\,dx$$ today.',
  );
  assert.deepEqual(segs, [
    { type: 'text', value: 'Evaluate ' },
    { type: 'inline', value: 'x^2 + 1' },
    { type: 'text', value: ' and ' },
    { type: 'display', value: '\\int_0^1 x\\,dx' },
    { type: 'text', value: ' today.' },
  ]);
});

test('parseMathSegments preserves escaped dollars and avoids currency false positives', () => {
  assert.deepEqual(parseMathSegments('Price is \\$50 today.'), [
    { type: 'text', value: 'Price is $50 today.' },
  ]);
  assert.deepEqual(parseMathSegments('Between $5 and $10 total.'), [
    { type: 'text', value: 'Between $5 and $10 total.' },
  ]);
  assert.equal(hasMathDelimiters('Plain text question'), false);
  assert.equal(hasMathDelimiters('Compute $\\frac{a}{b}$'), true);
});

test('isSafeImageUrl permits safe paths/https/raster data URIs and blocks XSS vectors', () => {
  assert.equal(isSafeImageUrl('/diagrams/parallel-resistors.svg'), true);
  assert.equal(isSafeImageUrl('https://example.com/diagram.png'), true);
  assert.equal(isSafeImageUrl('data:image/png;base64,iVBORw0KGgo='), true);

  assert.equal(isSafeImageUrl('javascript:alert(1)'), false);
  assert.equal(isSafeImageUrl('data:image/svg+xml;base64,PHN2Zz4='), false);
  assert.equal(isSafeImageUrl('//evil.example.com/x.png'), false);
  assert.equal(isSafeImageUrl(''), false);
});
