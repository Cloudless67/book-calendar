import test from 'node:test';
import assert from 'node:assert/strict';
import { yearlyRecap } from '../src/lib/yearlyRecap.js';

test('December recap groups sessions by book and day within the selected year through today', () => {
  const reading = { bookTitle: '이방인', isbn: '1', date: '2026-12-01', status: 'completed', pagesRead: 20 };
  const records = [
    reading,
    { ...reading, date: '2026-01-01', startPage: 10, endPage: 40 },
    { ...reading, bookTitle: '페스트', isbn: '2', status: 'reading' },
    { ...reading, date: '2025-12-31' },
    { ...reading, date: '2026-12-03' },
    { ...reading, date: '2026-04-01', status: 'want-to-read' },
  ];
  assert.deepEqual(yearlyRecap(records, 2026, '2026-12-02'), {
    days: 2, pages: 70, completed: 1, highlight: { title: '이방인', pages: 50, completed: true },
  });
  assert.deepEqual(yearlyRecap(records, 2024, '2026-12-02'), {
    days: 0, pages: 0, completed: 0, highlight: null,
  });
});
