const test = require('node:test');
const assert = require('node:assert/strict');
const { parseDec, compute, fmtCents } = require('../core.js');

test('exemplo do manual do Ecosped: 950.000 / 1.500.000', () => {
  const r = compute('1.500.000,00', '950.000,00');
  assert.equal(r.ok, true);
  assert.equal(r.v1, '0,6333333333333333');
  assert.equal(r.diffCents, 0n);
});

test('caso real: inventário 19.630.017,68 para 1.051.794,86', () => {
  const r = compute('19.630.017,68', '1.051.794,86');
  assert.equal(r.v1, '0,0535809430814532');
  assert.equal(fmtCents(r.resultCents), '1.051.794,86');
  assert.equal(r.diffCents, 0n);
});

test('considera o V1 que já estava no INI ao gerar', () => {
  // base de 1.500.000 gerada com V1=0,5 resulta em 750.000
  const r = compute('750.000,00', '950.000,00', '0,5');
  assert.equal(r.v1, '0,6333333333333333');
  assert.equal(r.diffCents, 0n);
});

test('V1 igual a 1 quando os valores já coincidem', () => {
  assert.equal(compute('1.000,00', '1.000,00').v1, '1');
});

test('aceita formato brasileiro e ponto decimal', () => {
  assert.equal(compute('19630017.68', '1051794.86').v1, '0,0535809430814532');
  assert.equal(compute('19630017,68', '1051794,86').v1, '0,0535809430814532');
});

test('parseDec separa milhar de decimal', () => {
  assert.deepEqual(parseDec('1.234'), { n: 1234n, s: 0 });
  assert.deepEqual(parseDec('1.234,5'), { n: 12345n, s: 1 });
  assert.deepEqual(parseDec('0.535'), { n: 535n, s: 3 });
  assert.deepEqual(parseDec('1.234', true), { n: 1234n, s: 3 });
});

test('rejeita entradas inválidas', () => {
  assert.equal(compute('abc', '10').ok, false);
  assert.equal(compute('10', '').ok, false);
  assert.equal(compute('0', '10').ok, false);
  assert.equal(compute('-5', '10').ok, false);
  assert.equal(compute('10', '10', '0').ok, false);
});

test('fmtCents formata com milhar e vírgula', () => {
  assert.equal(fmtCents(105179486n), '1.051.794,86');
  assert.equal(fmtCents(5n), '0,05');
  assert.equal(fmtCents(-1n), '-0,01');
});
