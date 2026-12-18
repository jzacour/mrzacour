/* =====================================================================
 * mathUtils.js — shared math engine for the worksheet generator.
 * Loaded as a classic script (works from file://) and exposes window.MU.
 * Also loadable in Node via tests/loadAll.cjs (vm context).
 * ===================================================================== */
(function (global) {
  'use strict';
  const MU = {};

  /* ---------------- Random numbers (seedable) ---------------- */
  let _rand = Math.random;
  /** Seed the RNG (mulberry32). Pass null to go back to Math.random. */
  MU.setSeed = function (seed) {
    if (seed == null) { _rand = Math.random; return; }
    let a = seed >>> 0;
    _rand = function () {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  MU.random = () => _rand();
  MU.randInt = (min, max) => Math.floor(_rand() * (max - min + 1)) + min;
  MU.randIntNonZero = (min, max) => {
    if (min === 0 && max === 0) throw new Error('randIntNonZero: empty range');
    let n; do { n = MU.randInt(min, max); } while (n === 0); return n;
  };
  /** Random int in [min,max] not in the excluded list. */
  MU.randIntExcept = (min, max, excl) => {
    const ex = new Set([].concat(excl));
    let n, guard = 0;
    do { n = MU.randInt(min, max); } while (ex.has(n) && ++guard < 1000);
    return n;
  };
  /** Random nonzero int with magnitude in [lo,hi] and random sign. */
  MU.randSigned = (lo, hi) => MU.randInt(lo, hi) * MU.randSign();
  MU.randSign = () => (_rand() < 0.5 ? -1 : 1);
  MU.chance = (p) => _rand() < p;
  MU.pick = (arr) => arr[Math.floor(_rand() * arr.length)];
  MU.pickN = (arr, n) => MU.shuffle(arr.slice()).slice(0, n);
  MU.shuffle = (arr) => {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(_rand() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  };
  /** Pick by difficulty: byDiff(d, easyVal, medVal, hardVal). d = 1|2|3 */
  MU.byDiff = (d, e, m, h) => (d <= 1 ? e : d === 2 ? m : h);

  /* ---------------- Number theory ---------------- */
  MU.gcd = (a, b) => {
    a = Math.abs(a); b = Math.abs(b);
    while (b) { [a, b] = [b, a % b]; }
    return a;
  };
  MU.gcdList = (arr) => arr.reduce((g, x) => MU.gcd(g, x), 0);
  MU.lcm = (a, b) => (a === 0 || b === 0 ? 0 : Math.abs(a * b) / MU.gcd(a, b));
  MU.isPrime = (n) => {
    if (n < 2 || !Number.isInteger(n)) return false;
    for (let i = 2; i * i <= n; i++) if (n % i === 0) return false;
    return true;
  };
  MU.primeFactors = (n) => {
    const out = []; let p = 2;
    while (n > 1 && p * p <= n) { while (n % p === 0) { out.push(p); n /= p; } p++; }
    if (n > 1) out.push(n);
    return out;
  };
  MU.divisors = (n) => {
    n = Math.abs(n); const out = [];
    for (let i = 1; i <= n; i++) if (n % i === 0) out.push(i);
    return out;
  };
  MU.isPerfectSquare = (n) => n >= 0 && Number.isInteger(Math.sqrt(n));

  /** Reduce n/d. Returns {n, d} with d > 0. Throws on d = 0. */
  MU.simplifyFraction = (n, d) => {
    if (d === 0) throw new Error('simplifyFraction: division by zero');
    if (n === 0) return { n: 0, d: 1 };
    const g = MU.gcd(n, d);
    n /= g; d /= g;
    if (d < 0) { n = -n; d = -d; }
    return { n, d };
  };

  /* ---------------- Fraction class (exact arithmetic) ---------------- */
  class Frac {
    constructor(n, d = 1) {
      if (n instanceof Frac) { d = n.d; n = n.n; }
      if (!Number.isInteger(n) || !Number.isInteger(d)) throw new Error('Frac needs integers: ' + n + '/' + d);
      const s = MU.simplifyFraction(n, d);
      this.n = s.n === 0 ? 0 : s.n; this.d = s.d; // avoid -0
    }
    static of(x) { return x instanceof Frac ? x : new Frac(x, 1); }
    add(o) { o = Frac.of(o); return new Frac(this.n * o.d + o.n * this.d, this.d * o.d); }
    sub(o) { o = Frac.of(o); return new Frac(this.n * o.d - o.n * this.d, this.d * o.d); }
    mul(o) { o = Frac.of(o); return new Frac(this.n * o.n, this.d * o.d); }
    div(o) { o = Frac.of(o); if (o.n === 0) throw new Error('Frac: division by zero'); return new Frac(this.n * o.d, this.d * o.n); }
    neg() { return new Frac(-this.n, this.d); }
    abs() { return new Frac(Math.abs(this.n), this.d); }
    inv() { return new Frac(this.d, this.n); }
    pow(k) { return new Frac(Math.pow(this.n, k), Math.pow(this.d, k)); }
    eq(o) { o = Frac.of(o); return this.n === o.n && this.d === o.d; }
    isInt() { return this.d === 1; }
    isZero() { return this.n === 0; }
    sign() { return Math.sign(this.n); }
    valueOf() { return this.n / this.d; }
    toString() { return this.d === 1 ? String(this.n) : this.n + '/' + this.d; }
    /** LaTeX. opts.mixed => mixed number for improper fractions. */
    tex(opts) { return MU.formatFractionLaTeX(this.n, this.d, opts); }
  }
  MU.Frac = Frac;
  MU.F = (n, d) => new Frac(n, d === undefined ? 1 : d);

  /** Format n/d as LaTeX (auto-reduced). opts: {mixed:bool, dfrac:bool} */
  MU.formatFractionLaTeX = (n, d = 1, opts = {}) => {
    const s = MU.simplifyFraction(n, d);
    if (s.d === 1) return String(s.n);
    const sign = s.n < 0 ? '-' : '';
    const an = Math.abs(s.n);
    const cmd = opts.dfrac ? '\\dfrac' : '\\frac';
    if (opts.mixed && an > s.d) {
      const whole = Math.floor(an / s.d), rem = an % s.d;
      return `${sign}${whole}${cmd}{${rem}}{${s.d}}`;
    }
    return `${sign}${cmd}{${an}}{${s.d}}`;
  };
  /** Unreduced fraction display (for questions). */
  MU.rawFracTex = (n, d) => (n < 0 ? '-' : '') + `\\frac{${Math.abs(n)}}{${Math.abs(d)}}`;

  /* ---------------- Sign / expression formatting ---------------- */
  /** Clean doubled signs in an expression string: "x + -3" -> "x - 3". */
  MU.cleanSign = (s) => String(s)
    .replace(/\+\s*-\s*/g, '- ')
    .replace(/-\s*-\s*/g, '+ ')
    .replace(/-\s*\+\s*/g, '- ')
    .replace(/\+\s*\+\s*/g, '+ ')
    .replace(/^\s*\+\s*/, '')
    .replace(/\s{2,}/g, ' ')
    .trim();

  /** Number to LaTeX: ints, Fracs, decimals (trimmed). */
  MU.numTex = (x, opts) => {
    if (x instanceof Frac) return x.tex(opts);
    if (typeof x === 'number') {
      if (Number.isInteger(x)) return String(x);
      return MU.fmtDec(x, 6);
    }
    return String(x);
  };
  /** Wrap negatives in parentheses: (-3). */
  MU.paren = (x, opts) => {
    const t = MU.numTex(x, opts);
    return Number(x) < 0 ? `\\left(${t}\\right)` : t;
  };
  /** Wrap negatives in plain parens (-3) – lighter look for arithmetic drills. */
  MU.p = (x, opts) => {
    const t = MU.numTex(x, opts);
    return Number(x) < 0 ? `(${t})` : t;
  };
  /** Round to `places` decimals as a Number. */
  MU.round = (x, places = 0) => {
    const f = Math.pow(10, places);
    return Math.round((x + Number.EPSILON * Math.sign(x)) * f) / f;
  };
  /** Format a decimal: round to places then strip trailing zeros. */
  MU.fmtDec = (x, places = 2) => {
    let r = MU.round(x, places);
    if (Object.is(r, -0)) r = 0;
    let s = r.toFixed(places);
    if (s.indexOf('.') >= 0) s = s.replace(/0+$/, '').replace(/\.$/, '');
    return s === '-0' ? '0' : s;
  };
  /** Fixed decimal places (keeps zeros) – for money etc. */
  MU.fixed = (x, places = 2) => {
    let s = MU.round(x, places).toFixed(places);
    return s.replace(/^-0(\.0+)?$/, '0$1');
  };
  MU.money = (x) => '\\$' + MU.commas(MU.fixed(x, 2));
  MU.moneyText = (x) => '$' + MU.commas(MU.fixed(x, 2));
  MU.commas = (s) => {
    s = String(s);
    const [i, f] = s.split('.');
    const ii = i.replace(/\B(?=(\d{3})+(?!\d))/g, '{,}');
    return f !== undefined ? ii + '.' + f : ii;
  };
  MU.commasText = (s) => MU.commas(s).replace(/\{,\}/g, ',');

  /** Coefficient + variable as LaTeX (no leading +). coefTex(-1,'x') -> "-x" */
  MU.coefTex = (c, v = '') => MU.termsTex([[c, v]]);

  /**
   * Join terms into a LaTeX expression with clean signs.
   * terms: array of [coef, varTex] or {c, v}. Zero terms are skipped.
   * Coefs may be integers, Fracs, or decimal numbers.
   */
  MU.termsTex = (terms, opts = {}) => {
    let out = '';
    for (const t of terms) {
      let c = Array.isArray(t) ? t[0] : t.c;
      const v = Array.isArray(t) ? t[1] : t.v;
      const isDec = typeof c === 'number' && !Number.isInteger(c);
      const val = isDec ? c : Number(Frac.of(c));
      if (val === 0 && !opts.keepZero) continue;
      const neg = val < 0;
      let body;
      if (isDec) {
        const a = MU.fmtDec(Math.abs(c), 6);
        body = v ? (a === '1' ? v : a + v) : a;
      } else {
        const a = Frac.of(c).abs();
        body = v ? (a.eq(1) ? v : a.tex() + v) : a.tex();
      }
      if (out === '') out = (neg ? '-' : '') + body;
      else out += (neg ? ' - ' : ' + ') + body;
    }
    return out === '' ? '0' : out;
  };
  /** Polynomial from coefficient list (highest degree first). */
  MU.polyTex = (coefs, v = 'x') => {
    const n = coefs.length - 1;
    return MU.termsTex(coefs.map((c, i) => {
      const p = n - i;
      return [c, p === 0 ? '' : p === 1 ? v : `${v}^{${p}}`];
    }));
  };
  /** ax + b */
  MU.linTex = (a, b, v = 'x') => MU.termsTex([[a, v], [b, '']]);
  /** " + 3" / " - 3" suffix for appending a signed constant/term. */
  MU.signTerm = (c, v = '') => {
    const val = Number(Frac.of(c));
    if (val === 0) return '';
    const a = Frac.of(c).abs();
    const body = v ? (a.eq(1) ? v : a.tex() + v) : a.tex();
    return (val < 0 ? ' - ' : ' + ') + body;
  };

  /* ---------------- Polynomial arithmetic (coef arrays, high->low) ------- */
  MU.polyMul = (a, b) => {
    const out = new Array(a.length + b.length - 1).fill(0);
    a.forEach((x, i) => b.forEach((y, j) => { out[i + j] += x * y; }));
    return out;
  };
  MU.polyAdd = (a, b) => {
    const n = Math.max(a.length, b.length);
    const A = Array(n - a.length).fill(0).concat(a), B = Array(n - b.length).fill(0).concat(b);
    return A.map((x, i) => x + B[i]);
  };
  MU.polyEval = (c, x) => c.reduce((acc, k) => acc * x + k, 0);

  /* ---------------- Radicals ---------------- */
  /** sqrt(n) = out * sqrt(inn) */
  MU.simplifyRadical = (n) => {
    let out = 1, inn = n;
    for (let f = 2; f * f <= inn; f++) {
      while (inn % (f * f) === 0) { inn /= f * f; out *= f; }
    }
    return { out, inn };
  };
  /** LaTeX for coef*sqrt(rad) */
  MU.radicalTex = (coef, rad) => {
    if (rad === 1) return String(coef);
    if (coef === 0) return '0';
    const c = coef === 1 ? '' : coef === -1 ? '-' : String(coef);
    return `${c}\\sqrt{${rad}}`;
  };
  MU.sqrtTex = (n) => { const s = MU.simplifyRadical(n); return MU.radicalTex(s.out, s.inn); };

  /* ---------------- Misc helpers ---------------- */
  MU.range = (a, b) => { const r = []; for (let i = a; i <= b; i++) r.push(i); return r; };
  MU.sum = (arr) => arr.reduce((s, x) => s + x, 0);
  MU.toRad = (deg) => (deg * Math.PI) / 180;
  MU.toDeg = (rad) => (rad * 180) / Math.PI;
  MU.letters = 'abcdefghjkmnpqrstuvwxyz'.split('');
  MU.varPick = () => MU.pick(['x', 'x', 'x', 'n', 'a', 'b', 'k', 'm', 'p', 'r', 'v']);
  MU.ordinal = (n) => n + (['th', 'st', 'nd', 'rd'][(n % 100 - 20) % 10] || ['th', 'st', 'nd', 'rd'][n % 100] || 'th');
  MU.text = (s) => `\\text{${s}}`;
  /** Point (x, y) as LaTeX with Fracs/ints. */
  MU.ptTex = (x, y) => `(${MU.numTex(x)}, ${MU.numTex(y)})`;

  /**
   * Build 3 unique numeric distractors near an answer.
   * ans: number. extra: candidate list (numbers) tried first. fmt: number->tex.
   */
  MU.numDistractors = (ans, extra = [], fmt = MU.numTex, count = 3) => {
    const out = [], seen = new Set([fmt(ans)]);
    const tryAdd = (v) => {
      if (v === undefined || v === null || Number.isNaN(Number(v)) || !isFinite(Number(v))) return;
      const t = fmt(v);
      if (!seen.has(t) && out.length < count) { seen.add(t); out.push(t); }
    };
    extra.forEach(tryAdd);
    const a = Number(ans);
    const isInt = Number.isInteger(a);
    const cands = isInt
      ? [-a, a + 1, a - 1, a + 2, a - 2, a * 2, a + 10, a - 10, a + 3, a - 5]
      : [-a, a * 2, a / 2, a + 1, a - 1, a + 0.5, a * 10, a / 10];
    MU.shuffle(cands).forEach(tryAdd);
    let k = 4;
    while (out.length < count) tryAdd(a + (k++) * MU.randSign());
    return out;
  };

  global.MU = MU;
})(typeof window !== 'undefined' ? window : globalThis);
