import assert from 'node:assert';
import { isBlocked, normalizeDomain, groupRecent } from './match.js';

const list = ['exemplo.com', 'foo.org'];
assert.ok(isBlocked('https://exemplo.com/a', list));
assert.ok(isBlocked('https://www.exemplo.com/', list));
assert.ok(!isBlocked('https://naoexemplo.com/', list));
assert.ok(!isBlocked('chrome://settings', list));
assert.ok(!isBlocked('lixo', list));

assert.strictEqual(normalizeDomain(' YouTube.com '), 'youtube.com');
assert.strictEqual(normalizeDomain('https://www.youtube.com/watch?v=1'), 'youtube.com');
assert.strictEqual(normalizeDomain('m.youtube.com/x'), 'm.youtube.com');
assert.strictEqual(normalizeDomain('nada'), null);
assert.strictEqual(normalizeDomain(''), null);

const g = groupRecent([
  { url: 'https://www.a.com/1', visitCount: 2, lastVisitTime: 10 },
  { url: 'https://a.com/2', visitCount: 1, lastVisitTime: 30 },
  { url: 'https://b.com/', visitCount: 5, lastVisitTime: 20 },
  { url: 'https://exemplo.com/', lastVisitTime: 99 },
  { url: 'chrome://history', lastVisitTime: 99 },
], list);
assert.deepStrictEqual(g, [
  { host: 'a.com', visits: 3, last: 30 },
  { host: 'b.com', visits: 5, last: 20 },
]);
console.log('ok');
