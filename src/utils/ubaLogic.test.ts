import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildWhatsAppUrl,
  validateChatPost,
  validateJoinForm,
  computeDriftOffset,
  getAdjacentMemberIndex,
  computeChecklistProgress,
} from './ubaLogic';

test('buildWhatsAppUrl encodes message and keeps placeholder number', () => {
  const url = buildWhatsAppUrl('91XXXXXXXXXX', 'Alex', 'ECE', 'Need info about Saturday visit & bus?');
  assert.ok(url.startsWith('https://wa.me/91XXXXXXXXXX?text='));
  assert.ok(url.includes('Alex'));
  assert.ok(url.includes('Saturday%20visit%20%26%20bus%3F'));
});

test('buildWhatsAppUrl handles missing sender name and cleans plus/spaces', () => {
  const url = buildWhatsAppUrl('+91 XXXXX XXXXX', '', '', 'Hello team');
  assert.ok(url.startsWith('https://wa.me/91XXXXXXXXXX?text='));
  assert.ok(decodeURIComponent(url).includes('Hi UBA Secretary,'));
  assert.ok(decodeURIComponent(url).includes('Hello team'));
});

test('validateChatPost enforces required nickname and message length', () => {
  assert.equal(validateChatPost('', 'Hello').valid, false);
  assert.equal(validateChatPost('Nick', '   ').valid, false);
  assert.equal(validateChatPost('A'.repeat(40), 'Hello').valid, false);
  assert.equal(validateChatPost('Nick', 'B'.repeat(285)).valid, false);
  assert.equal(validateChatPost('Freshman', 'Excited to join!').valid, true);
});

test('validateJoinForm catches missing fields and passes valid input', () => {
  const invalid = validateJoinForm({
    name: '',
    department: '',
    year: '1st Year',
    track: 'Field & Survey',
    contact: '12',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.name);
  assert.ok(invalid.errors.department);
  assert.ok(invalid.errors.contact);

  const valid = validateJoinForm({
    name: 'XXXX',
    department: 'ECE',
    year: '1st Year',
    track: 'Field & Survey',
    contact: 'student@ritchennai.edu.in',
  });
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});
});

test('computeDriftOffset returns bounded smooth value for scroll', () => {
  assert.equal(computeDriftOffset(0, 900, 0.08), 0);
  assert.equal(computeDriftOffset(500, 900, 0.1), 50);
  assert.equal(computeDriftOffset(-40, 900, 0.1), 0);
});

test('getAdjacentMemberIndex wraps cleanly at boundaries', () => {
  assert.equal(getAdjacentMemberIndex(0, 30, -1), 29);
  assert.equal(getAdjacentMemberIndex(29, 30, 1), 0);
  assert.equal(getAdjacentMemberIndex(5, 30, 1), 6);
  assert.equal(getAdjacentMemberIndex(0, 0, 1), 0);
});

test('computeChecklistProgress handles duplicates and clamps properly', () => {
  assert.deepEqual(computeChecklistProgress([], 5), { count: 0, percent: 0 });
  assert.deepEqual(computeChecklistProgress(['a', 'a', 'b'], 5), { count: 2, percent: 40 });
  assert.deepEqual(computeChecklistProgress(['a', 'b', 'c'], 2), { count: 2, percent: 100 });
});
