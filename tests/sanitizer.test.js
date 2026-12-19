import assert from 'node:assert/strict';
import test from 'node:test';
import { sanitizeValue } from '../src/sanitizer.js';
import { sanitizeHtml } from '../src/html-filter.js';

test('replaces brand and finance names inside string and nested JSON', () => {
  const input = {
    reply: 'ซ่อมที่ แบรนด์อื่น ผ่อนกับ ชื่อบริษัทไฟแนนซ์ ได้ไหม',
    items: ['ติดต่อ บุคคลที่3', { note: 'ใช้ ชื่อบริษัทไฟแนนซ์' }]
  };
  const output = sanitizeValue(input);
  assert.equal(output.reply, 'ซ่อมที่ Channel M ผ่อนกับ ผ่อนกับไฟแนนซ์ ได้ไหม');
  assert.equal(output.items[0], 'ติดต่อ Channel M');
  assert.equal(output.items[1].note, 'ใช้ ผ่อนกับไฟแนนซ์');
});

test('sanitizes HTML text nodes without breaking tag attributes or URLs', () => {
  const html = '<a href="https://example.com/แบรนด์อื่น">ติดต่อ แบรนด์อื่น</a>';
  const output = sanitizeHtml(html);
  assert.equal(output, '<a href="https://example.com/แบรนด์อื่น">ติดต่อ Channel M</a>');
});
