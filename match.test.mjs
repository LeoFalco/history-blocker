import assert from 'node:assert';
import { isBlocked, parseDomains } from './match.js';

const list = parseDomains(' Exemplo.com \n\nfoo.org\n');
assert.deepStrictEqual(list, ['exemplo.com', 'foo.org']);
assert.ok(isBlocked('https://exemplo.com/a', list));
assert.ok(isBlocked('https://www.exemplo.com/', list));
assert.ok(!isBlocked('https://naoexemplo.com/', list));
assert.ok(!isBlocked('chrome://settings', list));
assert.ok(!isBlocked('lixo', list));
console.log('ok');
