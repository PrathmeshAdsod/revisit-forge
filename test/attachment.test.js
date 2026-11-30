import test from 'node:test';
import assert from 'node:assert/strict';
import { blocksFromText, maxTextBytes, supportedFile, tourRef } from '../src/domain/attachment.js';

test('UTF-8 attachment intake retains the exact passage and its independent Jira source ID', () => {
  const text = '# Visit · 2026-11-24 · UTC\r\n\r\nWren Metals — Passed\r\nOur truck arrives Friday at 10 am.';
  const blocks = blocksFromText(new TextEncoder().encode(text));
  assert.equal(blocks[0].kind, 'heading');
  assert.equal(blocks.at(-1).text, 'Our truck arrives Friday at 10 am.');
  assert.equal(tourRef('file-123'), 'file-123');
  assert.notEqual(tourRef('123'), tourRef('file-123'));
  assert.throws(() => tourRef('file-../123'));
});

test('Attachment intake refuses unsupported files, truncated encodings, binary data and overlong notes', () => {
  assert.equal(supportedFile({ filename: 'Tour.TXT', size: maxTextBytes }), true);
  assert.equal(supportedFile({ filename: 'Tour.txt', size: maxTextBytes + 1 }), false);
  assert.equal(supportedFile({ filename: 'Scan.pdf', size: 100 }), false);
  for (const bytes of [Uint8Array.of(255), Uint8Array.of(0), new Uint8Array(maxTextBytes + 1),
    new TextEncoder().encode('A'.repeat(1601))]) assert.throws(() => blocksFromText(bytes));
});
