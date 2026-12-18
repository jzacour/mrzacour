/* =====================================================================
 * expressions.js — order of operations, distributive property &
 * like terms, evaluating expressions, exponent laws, translating words.
 * ===================================================================== */
(function () {
  'use strict';
  const T = WS.topic, m = WS.m, F = MU.F, Frac = MU.Frac;
  const nd = (ans, extra) => MU.numDistractors(ans, extra);

  /* ---------------- monomial helpers (shared via WS.mono) ---------------- */
  /** vars: {x:2, y:-1}. Returns LaTeX with positive exponents (fraction if needed). */
  function monoTex(c, vars, opts = {}) {
    c = Frac.of(c);
    if (c.isZero()) return '0';
    const keys = Object.keys(vars).filter((k) => vars[k] !== 0).sort();
    const pw = (k, e) => (e === 1 ? k : `${k}^{${e}}`);
    const top = keys.filter((k) => vars[k] > 0).map((k) => pw(k, vars[k])).join('');
    const bot = keys.filter((k) => vars[k] < 0).map((k) => pw(k, -vars[k])).join('');
    const sign = c.n < 0 ? '-' : '';
    const n = Math.abs(c.n), d = c.d;
    if (!bot && d === 1) return sign + (n === 1 && top ? '' : n) + top;
    const num = (n === 1 && top ? '' : String(n)) + top;
    const den = (d === 1 ? '' : String(d)) + bot;
    if (opts.inlineFrac && !bot) return `${sign}\\frac{${n}}{${d}}${top}`;
    return `${sign}\\frac{${num || '1'}}{${den}}`;
  }
  WS.monoTex = monoTex;

  /* ---------------- Order of operations ---------------- */
  // Random expression trees, evaluated exactly; rejected unless every step is an integer.
  const PREC = { '+': 1, '-': 1, '*': 2, '/': 2, '^': 3, n: 4 };
  function leaf(v) { return { t: 'n', v }; }
  function evalT(e) {
    if (e.t === 'n') return e.v;
    const a = evalT(e.l), b = e.t === '^' ? e.e : evalT(e.r);
    if (a === null || b === null) return null;
    let v;
    switch (e.t) {
      case '+': v = a + b; break;
      case '-': v = a - b; break;
      case '*': v = a * b; break;
      case '/': if (b === 0 || a % b !== 0) return null; v = a / b; break;
      case '^': v = Math.pow(a, b); break;
    }
    if (Math.abs(v) > 400) return null;
    return v;
  }
  function texT(e, parentPrec = 0, isRight = false, depth = { d: 0 }) {
    if (e.t === 'n') return e.v < 0 && (parentPrec > 0) ? `(${e.v})` : String(e.v);
    const p = PREC[e.t];
    let s;
    if (e.t === '^') {
      const base = e.l.t === 'n' ? (e.l.v < 0 ? `(${e.l.v})` : String(e.l.v)) : `(${texT(e.l, 0)})`;
      s = `${base}^{${e.e}}`;
    } else {
      const L = texT(e.l, p, false), R = texT(e.r, p, true);
      const op = { '+': ' + ', '-': ' - ', '*': ' \\times ', '/': ' \\div ' }[e.t];
      // juxtaposition for number times parenthesised group: 3(4 + 2)
      const rParen = R.startsWith('(') && e.r.t !== 'n';
      if (e.t === '*' && e.l.t === 'n' && e.l.v > 0 && rParen && e.jux) s = L + R;
      else s = L + op + R;
    }
    const need = p < parentPrec || (isRight && p === parentPrec && (parentPrec === 1 || parentPrec === 2) && e.t !== '^') || e.forceParen;
    if (need) return `(${s})`;
    return s;
  }
  function randTree(k, cfg) {
    if (k === 1) {
      const v = MU.randInt(1, cfg.max) * (cfg.neg && MU.chance(0.35) ? -1 : 1);
      if (cfg.pow && MU.chance(cfg.powP)) return { t: '^', l: leaf(MU.randInt(cfg.neg ? -5 : 2, 5) || 2), e: MU.pick([2, 2, 2, 3]) };
      return leaf(v);
    }
    const k1 = MU.randInt(1, k - 1);
    const t = MU.pick(cfg.ops);
    const node = { t, l: randTree(k1, cfg), r: randTree(k - k1, cfg), jux: MU.chance(0.5) };
    if (cfg.paren && MU.chance(0.25) && (t === '+' || t === '-')) node.forceParen = true;
    if (cfg.pow && k <= 3 && MU.chance(cfg.groupPowP)) return { t: '^', l: node, e: 2 };
    return node;
  }
  T({
    id: 'order-ops', title: 'Order of Operations', instr: 'Evaluate each expression.',
    space: 'sm', cols: 3,
    opts: [{ id: 'exp', label: 'Include exponents', type: 'check', def: true }, { id: 'neg', label: 'Include negatives', choices: [{ v: 'auto', l: 'By difficulty' }, { v: 'yes', l: 'Yes' }, { v: 'no', l: 'No' }] }],
    gen({ d, opts }) {
      const cfg = {
        max: MU.byDiff(d, 9, 10, 12),
        neg: opts.neg === 'yes' || (opts.neg === 'auto' && d === 3),
        ops: MU.byDiff(d, ['+', '-', '*', '/'], ['+', '-', '*', '/', '*'], ['+', '-', '*', '/', '-']),
        pow: opts.exp && d > 1, powP: d === 3 ? 0.25 : 0.18, groupPowP: d === 3 ? 0.2 : 0.1,
        paren: d > 1,
      };
      const k = MU.byDiff(d, 3, 4, 5);
      for (let tries = 0; tries < 500; tries++) {
        const tr = randTree(k, cfg);
        const v = evalT(tr);
        if (v === null) continue;
        const tex = texT(tr);
        if (d >= 2 && !/[()]|\^/.test(tex) && MU.chance(0.7)) continue; // want grouping/powers
        if (/\^\{3\}/.test(tex) && /\(-?\d+\)\^\{3\}|\b[6-9]\^\{3\}/.test(tex)) continue;
        // left-to-right misconception distractor
        return { qtex: tex.replace(/\(/g, '\\left(').replace(/\)/g, '\\right)'), atex: String(v), wrongTex: nd(v, [-v, v + MU.pick([2, 4, 6]), v * 2]) };
      }
      return { qtex: '3 + 4 \\times 2', atex: '11', wrongTex: ['14', '10', '9'] };
    },
  });

  /* ---------------- Distributive property & like terms ---------------- */
  T({
    id: 'distributive', title: 'Distributive Property & Like Terms', instr: 'Simplify each expression.',
    space: 'sm', cols: 3,
    subs: [{ id: 'expand', label: 'Distribute' }, { id: 'combine', label: 'Combine like terms' }, { id: 'both', label: 'Distribute & combine' }, { id: 'factor', label: 'Factor out the GCF' }],
    gen({ d, sub }) {
      const v = MU.pick(['x', 'x', 'n', 'a', 'k', 'm', 'p', 'r', 'v', 'b']);
      const R = MU.byDiff(d, 6, 9, 12);
      if (sub === 'expand') {
        const a = MU.randIntNonZero(-R, R), b = MU.randIntNonZero(-R, R), c = MU.randIntNonZero(-R, R);
        if (d === 1 && a < 0) return gen1(-a, b, c, v);
        const inner = MU.chance(0.5) ? MU.linTex(b, c, v) : MU.termsTex([[c, ''], [b, v]]);
        const out = MU.linTex(a * b, a * c, v);
        const lead = a === -1 ? '-' : a === 1 ? '' : String(a);
        if (d === 3 && MU.chance(0.5)) { // trinomial or two-variable
          const w = v === 'y' ? 'z' : 'y', e = MU.randIntNonZero(-R, R);
          return { qtex: `${lead}(${MU.termsTex([[b, v], [e, w], [c, '']])})`, atex: MU.termsTex([[a * b, v], [a * e, w], [a * c, '']]), wrongTex: [MU.termsTex([[a * b, v], [e, w], [c, '']]), MU.termsTex([[a * b, v], [-a * e, w], [-a * c, '']]), MU.termsTex([[b, v], [a * e, w], [a * c, '']])] };
        }
        return { qtex: `${lead}(${inner})`, atex: out, wrongTex: [MU.linTex(a * b, c, v), MU.linTex(a * b, -a * c, v), MU.linTex(a + b, a + c, v)] };
      }
      if (sub === 'combine') {
        const n = MU.byDiff(d, 3, 4, 5);
        const w = 'y';
        const terms = [];
        for (let i = 0; i < n; i++) {
          const kind = d === 3 ? MU.pick([v, v, '', w, `${v}^{2}`]) : MU.pick([v, v, '']);
          terms.push([MU.randIntNonZero(-R, R), kind]);
        }
        if (!terms.some((t) => t[1] === v)) terms[0][1] = v;
        if (terms.filter((t) => t[1] === v).length < 2) terms[1][1] = v;
        const sum = {};
        const order = [`${v}^{2}`, v, w, ''];
        terms.forEach(([c, k]) => { sum[k] = (sum[k] || 0) + c; });
        const ans = MU.termsTex(order.filter((k) => sum[k] !== undefined).map((k) => [sum[k], k]));
        const wrong1 = MU.termsTex(order.filter((k) => sum[k] !== undefined).map((k) => [k === v ? sum[k] + 2 : sum[k], k]));
        const allSum = terms.reduce((s, t) => s + t[0], 0);
        return { qtex: MU.termsTex(terms), atex: ans, wrongTex: [wrong1, MU.coefTex(allSum, v), MU.termsTex(order.filter((k) => sum[k] !== undefined).map((k) => [-sum[k], k]))] };
      }
      if (sub === 'both') {
        const a = MU.randIntNonZero(-R, R), b = MU.randIntNonZero(-R, R), c = MU.randIntNonZero(-R, R);
        const e = MU.randIntNonZero(-R, R);
        if (d === 1 || MU.chance(0.4)) { // a(bx + c) + ex   or  e + a(bx + c)
          const front = MU.chance(0.5);
          const lead = a === -1 ? '-' : a === 1 ? '' : String(Math.abs(a));
          const sign = a < 0 ? '-' : '+';
          const term = MU.chance(0.5) ? [e, v] : [e, ''];
          const q = front ? `${MU.coefTex(term[0], term[1])} ${sign} ${lead}(${MU.linTex(b, c, v)})` : `${a === -1 ? '-' : a === 1 ? '' : a}(${MU.linTex(b, c, v)})${MU.signTerm(term[0], term[1])}`;
          const X = a * b + (term[1] ? e : 0), C = a * c + (term[1] ? 0 : e);
          return { qtex: q.replace(/\s+/g, ' '), atex: MU.linTex(X, C, v), wrongTex: [MU.linTex(X, a * c, v), MU.linTex(a * b, C, v), MU.linTex(X, -C, v)] };
        }
        const f = MU.randIntNonZero(-R, R), g = MU.randIntNonZero(-R, R), h = MU.randIntNonZero(-R, R);
        const lead2 = g < 0 ? ` - ${g === -1 ? '' : -g}` : ` + ${g === 1 ? '' : g}`;
        const q = `${a === -1 ? '-' : a === 1 ? '' : a}(${MU.linTex(b, c, v)})${lead2}(${MU.linTex(f, h, v)})`;
        return { qtex: q, atex: MU.linTex(a * b + g * f, a * c + g * h, v), wrongTex: [MU.linTex(a * b + f, a * c + h, v), MU.linTex(a * b - g * f, a * c - g * h, v), MU.linTex(a * b + g * f, a * c + h, v)] };
      }
      // factor out GCF
      const g = MU.randInt(2, MU.byDiff(d, 6, 9, 12));
      let b = MU.randIntNonZero(-9, 9), c = MU.randIntNonZero(-9, 9);
      while (MU.gcd(b, c) !== 1) c = MU.randIntNonZero(-9, 9);
      if (b < 0) { b = -b; c = -c; }
      const neg = d > 1 && MU.chance(0.3);
      const G = neg ? -g : g;
      if (d === 3 && MU.chance(0.5)) {
        let e = MU.randIntNonZero(-9, 9);
        while (MU.gcdList([b, c, e]) !== 1) e = MU.randIntNonZero(-9, 9);
        return { qtex: MU.termsTex([[g * b, `${v}^{2}`], [g * c, v], [g * e, '']]), atex: `${g}(${MU.termsTex([[b, `${v}^{2}`], [c, v], [e, '']])})`, wrongTex: [`${g}(${MU.termsTex([[b, `${v}^{2}`], [c, v], [g * e, '']])})`, `${g * 2}(${MU.termsTex([[b, `${v}^{2}`], [c, v], [e, '']])})`, `${v}(${MU.termsTex([[g * b, v], [g * c, ''], [g * e, '']])})`] };
      }
      return { qtex: MU.linTex(G * b, G * c, v), atex: `${G}(${MU.linTex(b, c, v)})`, wrongTex: [`${G}(${MU.linTex(b, G * c, v)})`, `${-G}(${MU.linTex(b, c, v)})`, `${G * 2}(${MU.linTex(b, c, v)})`] };
    },
  });
  function gen1(a, b, c, v) {
    return { qtex: `${a === 1 ? '' : a}(${MU.linTex(b, c, v)})`, atex: MU.linTex(a * b, a * c, v), wrongTex: [MU.linTex(a * b, c, v), MU.linTex(a * b, -a * c, v), MU.linTex(a + b, a + c, v)] };
  }

  /* ---------------- Evaluating expressions (substitution) ---------------- */
  T({
    id: 'evaluate', title: 'Evaluating Expressions', instr: 'Evaluate each expression using the values given.',
    space: 'sm', cols: 2,
    gen({ d }) {
      const R = MU.byDiff(d, 6, 8, 10);
      const vals = { a: MU.randIntNonZero(d === 1 ? 1 : -R, R), b: MU.randIntNonZero(d === 1 ? 1 : -R, R), c: MU.randIntNonZero(d === 1 ? 1 : -R, R) };
      const P = MU.paren;
      const tpls = [
        () => [`${'a'} + ${'b'}`.replace(/a|b/g, (x) => x), (A, B) => A + B],
      ];
      void tpls;
      const k = MU.randInt(0, MU.byDiff(d, 3, 6, 8));
      const { a, b, c } = vals;
      const k1 = MU.randInt(2, 6), k2 = MU.randInt(2, 6);
      const forms = [
        [`a + ${k1}b`, a + k1 * b, ['a', 'b']],
        [`${k1}a - b`, k1 * a - b, ['a', 'b']],
        [`ab - c`, a * b - c, ['a', 'b', 'c']],
        [`\\frac{a + b}{${2}}`, null, ['a', 'b']],
        [`a^{2} + b`, a * a + b, ['a', 'b']],
        [`${k1}(a - b) + c`, k1 * (a - b) + c, ['a', 'b', 'c']],
        [`b^{2} - ${k2}ac`, b * b - k2 * a * c, ['a', 'b', 'c']],
        [`a^{2} - ${k1}ab + b^{2}`, a * a - k1 * a * b + b * b, ['a', 'b']],
        [`\\frac{a^{2} + c}{b}`, null, ['a', 'b', 'c']],
      ];
      let [expr, val, used] = forms[k];
      if (val === null) {
        if (k === 3) { // make a+b even
          if ((a + b) % 2 !== 0) vals.b = b + 1 === 0 ? b + 3 : b + 1;
          val = (vals.a + vals.b) / 2;
        } else {
          const num = a * a + c;
          const dv = MU.pick(MU.divisors(Math.abs(num) || 1)) * (MU.chance(0.5) ? -1 : 1);
          vals.b = dv; val = num / dv;
        }
      }
      const given = used.map((x) => `${x} = ${vals[x]}`).join(',\\ ');
      void P;
      return { q: `${m(expr)} &nbsp; use ${m(given)}`, atex: String(val), wrongTex: nd(val, [-val, val + 2, val - 4]) };
    },
  });

  /* ---------------- Exponent laws ---------------- */
  T({
    id: 'exponent-laws', title: 'Properties of Exponents', instr: 'Simplify. Your answer should contain only positive exponents.',
    space: 'sm', cols: 3,
    subs: [{ id: 'product', label: 'Product rule' }, { id: 'quotient', label: 'Quotient rule' }, { id: 'power', label: 'Power rule' }, { id: 'mixed', label: 'Mixed properties' }, { id: 'negative', label: 'Zero & negative exponents' }, { id: 'numeric', label: 'Numeric bases (e.g. 2^3 · 2^4)' }],
    gen({ d, sub }) {
      const vs = d === 1 ? ['x'] : MU.pick([['x'], ['x', 'y'], ['a', 'b'], ['m', 'n']]);
      const e = () => MU.randInt(1, MU.byDiff(d, 5, 7, 8));
      const co = () => (d === 1 ? 1 : MU.randIntNonZero(d === 3 ? -6 : 1, 6));
      const mono = () => { const o = {}; vs.forEach((v) => { o[v] = e(); }); return { c: co(), v: o }; };
      const T2 = (M) => monoTex(M.c, M.v);
      if (sub === 'numeric') {
        const b = MU.randInt(2, MU.byDiff(d, 5, 9, 12)), p = MU.randInt(2, 9), q = MU.randInt(2, 9);
        const k = MU.randInt(0, 2);
        if (k === 0) return { qtex: `${b}^{${p}} \\cdot ${b}^{${q}}`, atex: `${b}^{${p + q}}`, wrongTex: [`${b}^{${p * q}}`, `${b * b}^{${p + q}}`, `${b}^{${Math.abs(p - q) || 1}}`] };
        if (k === 1) { const [hi, lo] = p > q ? [p, q] : [q + p, p]; return { qtex: `\\frac{${b}^{${hi}}}{${b}^{${lo}}}`, atex: hi - lo === 1 ? String(b) : `${b}^{${hi - lo}}`, wrongTex: [`${b}^{${hi + lo}}`, `1^{${hi - lo}}`, `${b}^{${Math.round(hi / lo) + (hi % lo ? 0 : 1)}}`] }; }
        return { qtex: `(${b}^{${p}})^{${q}}`, atex: `${b}^{${p * q}}`, wrongTex: [`${b}^{${p + q}}`, `${b * q}^{${p}}`, `${b}^{${p * q + 1}}`] };
      }
      if (sub === 'product') {
        const A = mono(), B = mono();
        const v = {}; vs.forEach((x) => { v[x] = A.v[x] + B.v[x]; });
        const w = {}; vs.forEach((x) => { w[x] = A.v[x] * B.v[x]; });
        return { qtex: `${T2(A)} \\cdot ${T2(B)}`, atex: monoTex(A.c * B.c, v), wrongTex: [monoTex(A.c * B.c, w), monoTex(A.c + B.c, v), monoTex(A.c * B.c + 1, v)] };
      }
      if (sub === 'quotient') {
        const B = mono(), Q = mono();
        const A = { c: B.c * Q.c, v: {} }; vs.forEach((x) => { A.v[x] = B.v[x] + Q.v[x]; });
        if (d === 3) vs.forEach((x) => { if (MU.chance(0.4)) { A.v[x] = B.v[x] - MU.randInt(1, 3); } });
        const r = {}; vs.forEach((x) => { r[x] = A.v[x] - B.v[x]; });
        const wv = {}; vs.forEach((x) => { wv[x] = A.v[x] + B.v[x]; });
        return { qtex: `\\frac{${T2(A)}}{${T2(B)}}`, atex: monoTex(F(A.c, B.c), r), wrongTex: [monoTex(F(A.c, B.c), wv), monoTex(A.c - B.c || 2, r), monoTex(F(A.c, B.c).neg(), r)] };
      }
      if (sub === 'power') {
        const A = mono(); const p = MU.randInt(2, MU.byDiff(d, 3, 4, 4));
        if (Math.abs(A.c) > 4) A.c = MU.randIntNonZero(-3, 3);
        const v = {}; vs.forEach((x) => { v[x] = A.v[x] * p; });
        const w = {}; vs.forEach((x) => { w[x] = A.v[x] + p; });
        const base = `(${T2(A)})`;
        return { qtex: `${base}^{${p}}`, atex: monoTex(Math.pow(A.c, p), v), wrongTex: [monoTex(Math.pow(A.c, p), w), monoTex(A.c * p, v), monoTex(A.c, v)] };
      }
      if (sub === 'negative') {
        const A = { c: co(), v: {} }; vs.forEach((x) => { A.v[x] = MU.randIntNonZero(-6, 6); });
        if (vs.every((x) => A.v[x] > 0)) A.v[vs[0]] = -A.v[vs[0]];
        const raw = `${A.c === 1 ? '' : A.c === -1 ? '-' : A.c}${vs.map((x) => `${x}^{${A.v[x]}}`).join('')}`;
        if (d >= 2 && MU.chance(0.5)) { // (x^a y^b)^-p or with zero
          const p = MU.randInt(1, 3);
          const v = {}; vs.forEach((x) => { v[x] = -A.v[x] * p; });
          const c0 = Math.min(Math.abs(A.c), 4) * Math.sign(A.c);
          return { qtex: `(${c0 === 1 ? '' : c0 === -1 ? '-' : c0}${vs.map((x) => `${x}^{${A.v[x]}}`).join('')})^{-${p}}`, atex: monoTex(F(1, Math.pow(c0, p)), v), wrongTex: [monoTex(Math.pow(c0, p), v), monoTex(F(1, Math.pow(c0, p)), Object.fromEntries(vs.map((x) => [x, -v[x]]))), monoTex(-Math.pow(c0, p), v)] };
        }
        const flip = Object.fromEntries(vs.map((x) => [x, -A.v[x]]));
        return { qtex: raw + (MU.chance(0.3) ? ` \\cdot ${vs[0]}^{0}` : ''), atex: monoTex(A.c, A.v), wrongTex: [monoTex(A.c, flip), monoTex(F(1, A.c === 1 ? 2 : A.c), A.v), monoTex(-A.c, A.v)] };
      }
      // mixed: (A)^p * B  /  C
      const A = mono(); const p = 2; const B = mono();
      if (Math.abs(A.c) > 3) A.c = MU.randIntNonZero(-3, 3);
      const num = { c: Math.pow(A.c, p) * B.c, v: {} }; vs.forEach((x) => { num.v[x] = A.v[x] * p + B.v[x]; });
      const C = { c: MU.pick(MU.divisors(Math.abs(num.c))), v: {} }; vs.forEach((x) => { C.v[x] = MU.randInt(1, 9); });
      const r = {}; vs.forEach((x) => { r[x] = num.v[x] - C.v[x]; });
      const wr = {}; vs.forEach((x) => { wr[x] = num.v[x] + C.v[x]; });
      return { qtex: `\\frac{(${T2(A)})^{${p}} \\cdot ${T2(B)}}{${T2(C)}}`, atex: monoTex(F(num.c, C.c), r), wrongTex: [monoTex(F(num.c, C.c), wr), monoTex(F(A.c * B.c * p, C.c), r), monoTex(F(num.c, C.c).neg(), r)] };
    },
  });

  /* ---------------- Translating words <-> algebra ---------------- */
  const PHRASES = [
    [(n, v) => `the sum of a number and ${n}`, (n, v) => `${v} + ${n}`, (n, v) => [`${n}${v}`, `${v} - ${n}`, `${n} - ${v}`]],
    [(n, v) => `${n} less than a number`, (n, v) => `${v} - ${n}`, (n, v) => [`${n} - ${v}`, `${v} + ${n}`, `\\frac{${v}}{${n}}`]],
    [(n, v) => `${n} decreased by a number`, (n, v) => `${n} - ${v}`, (n, v) => [`${v} - ${n}`, `${n} + ${v}`, `${n}${v}`]],
    [(n, v) => `the product of ${n} and a number`, (n, v) => `${n}${v}`, (n, v) => [`${n} + ${v}`, `\\frac{${n}}{${v}}`, `${v} - ${n}`]],
    [(n, v) => `the quotient of a number and ${n}`, (n, v) => `\\frac{${v}}{${n}}`, (n, v) => [`\\frac{${n}}{${v}}`, `${n}${v}`, `${v} - ${n}`]],
    [(n, v) => `twice a number, increased by ${n}`, (n, v) => `2${v} + ${n}`, (n, v) => [`2(${v} + ${n})`, `${v}^{2} + ${n}`, `2${n} + ${v}`]],
    [(n, v) => `${n} times the sum of a number and 3`, (n, v) => `${n}(${v} + 3)`, (n, v) => [`${n}${v} + 3`, `${n} + ${v} + 3`, `3(${v} + ${n})`]],
    [(n, v) => `the square of a number, minus ${n}`, (n, v) => `${v}^{2} - ${n}`, (n, v) => [`2${v} - ${n}`, `(${v} - ${n})^{2}`, `${n} - ${v}^{2}`]],
    [(n, v) => `${n} more than three times a number`, (n, v) => `3${v} + ${n}`, (n, v) => [`3(${v} + ${n})`, `${n}${v} + 3`, `3${v} - ${n}`]],
    [(n, v) => `half of a number, decreased by ${n}`, (n, v) => `\\frac{${v}}{2} - ${n}`, (n, v) => [`\\frac{${v} - ${n}}{2}`, `2${v} - ${n}`, `${n} - \\frac{${v}}{2}`]],
    [(n, v) => `the difference of a number and ${n}, divided by 4`, (n, v) => `\\frac{${v} - ${n}}{4}`, (n, v) => [`${v} - \\frac{${n}}{4}`, `4(${v} - ${n})`, `\\frac{${n} - ${v}}{4}`]],
    [(n, v) => `${n} less than the product of 5 and a number`, (n, v) => `5${v} - ${n}`, (n, v) => [`${n} - 5${v}`, `5(${v} - ${n})`, `5 + ${v} - ${n}`]],
  ];
  T({
    id: 'translate', title: 'Writing Algebraic Expressions', instr: 'Write each phrase as an algebraic expression. Use the variable shown.',
    space: 'sm', cols: 2,
    gen({ d }) {
      const pool = PHRASES.slice(0, MU.byDiff(d, 6, 9, 12));
      const [ph, ex, wr] = MU.pick(pool);
      const n = MU.randInt(4, 15), v = MU.pick(['x', 'n', 'y', 'm', 'k']);
      return { q: `${ph(n, v)} &nbsp;(use ${m(v)})`, atex: ex(n, v), wrongTex: wr(n, v), key: ph(n, v) };
    },
  });
})();
