// Cálculo do fator V1. Sem dependências e sem acesso ao DOM, para poder ser testado no Node.

function pow10(n) { return 10n ** BigInt(n); }

// Lê um número em formato brasileiro (ou com ponto decimal) sem perder dígitos.
function parseDec(str, dotIsDecimal) {
  if (str == null) return null;
  var s = String(str).trim().replace(/\s+/g, '').replace(/^R\$/i, '');
  if (!s || s[0] === '-' || s[0] === '+') return null;
  var ip, fp = '';
  if (s.indexOf(',') >= 0) {
    var i = s.lastIndexOf(',');
    ip = s.slice(0, i).replace(/\./g, '');
    fp = s.slice(i + 1);
  } else if (s.indexOf('.') >= 0) {
    var parts = s.split('.');
    if (dotIsDecimal) {
      if (parts.length !== 2) return null;
      ip = parts[0]; fp = parts[1];
    } else if (parts.length > 2) {
      ip = parts.join('');
    } else {
      var a = parts[0], b = parts[1];
      if (b.length === 3 && a.length >= 1 && a.length <= 3 && a !== '0') { ip = a + b; }
      else { ip = a; fp = b; }
    }
  } else {
    ip = s;
  }
  if (!/^\d*$/.test(ip) || !/^\d*$/.test(fp) || (ip + fp) === '') return null;
  return { n: BigInt(ip + fp), s: fp.length };
}

function toCents(x) {
  if (x.s <= 2) return x.n * pow10(2 - x.s);
  var d = pow10(x.s - 2), q = x.n / d;
  if ((x.n % d) * 2n >= d) q += 1n;
  return q;
}

function fmtCents(c) {
  var neg = c < 0n; if (neg) c = -c;
  var s = c.toString().padStart(3, '0');
  var ip = s.slice(0, -2).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return (neg ? '-' : '') + ip + ',' + s.slice(-2);
}

// V1 = valor da contabilidade x V1 atual / valor gerado, com 16 dígitos significativos.
function compute(gStr, dStr, cStr, sig) {
  sig = sig || 16;
  var G = parseDec(gStr), D = parseDec(dStr);
  var C = (cStr && String(cStr).trim()) ? parseDec(cStr, true) : { n: 1n, s: 0 };
  if (!G) return { ok: false, field: 'gerado', error: 'Não entendi o valor gerado pelo SPED. Use um formato como 19.630.017,68.' };
  if (!D) return { ok: false, field: 'contab', error: 'Não entendi o valor da contabilidade. Use um formato como 1.051.794,86.' };
  if (!C) return { ok: false, field: 'v1atual', error: 'O V1 atual deve ser um número, como 1 ou 0,6333.' };
  if (G.n === 0n) return { ok: false, field: 'gerado', error: 'O valor gerado pelo SPED não pode ser zero.' };
  if (C.n === 0n) return { ok: false, field: 'v1atual', error: 'O V1 atual não pode ser zero.' };

  var P = 60;
  var q = (D.n * C.n * pow10(G.s + P)) / (G.n * pow10(D.s + C.s));   // V1 x 10^P, truncado
  var qs = q.toString(), dec;
  if (q === 0n) dec = 0;
  else if (qs.length > P) dec = Math.max(sig - (qs.length - P), 0);
  else dec = (P - qs.length) + sig;
  if (dec > P) dec = P;

  var unit = pow10(P - dec), r = q / unit;
  if (unit > 1n && (q % unit) * 2n >= unit) r += 1n;
  var rs = r.toString().padStart(dec + 1, '0');
  var ip = rs.slice(0, rs.length - dec), fp = rs.slice(rs.length - dec).replace(/0+$/, '');
  var v1 = fp ? ip + ',' + fp : ip;

  var num2 = G.n * r * 100n * pow10(C.s), den2 = C.n * pow10(G.s + dec);
  var res = num2 / den2; if ((num2 % den2) * 2n >= den2) res += 1n;
  var target = toCents(D);
  return {
    ok: true, v1: v1, ratio: Number(v1.replace(',', '.')),
    genCents: toCents(G), resultCents: res, targetCents: target, diffCents: res - target
  };
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { parseDec, toCents, fmtCents, compute };
}
