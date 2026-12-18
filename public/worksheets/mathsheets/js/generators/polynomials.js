/* =====================================================================
 * polynomials.js — polynomial add/subtract/multiply, binomial products,
 * factoring (GCF, trinomials, special products, grouping), quadratics
 * (factoring, square roots, formula, completing the square, discriminant,
 * properties, graphing, word problems), radicals, rational expressions.
 * ===================================================================== */
(function () {
  'use strict';
  const T = WS.topic, m = WS.m, F = MU.F, Frac = MU.Frac;
  const VAR = () => MU.pick(['x', 'x', 'x', 'a', 'n', 'm', 'k', 'p', 'b', 'r', 'v']);
  const ft = (x) => Frac.of(x).tex();
  /** "(ax + b)" with clean signs */
  const bin = (a, b, v = 'x') => `(${MU.linTex(a, b, v)})`;
  const polyT = MU.polyTex;

  /* ---------------- Add / subtract polynomials ---------------- */
  T({
    id: 'poly-addsub', title: 'Adding & Subtracting Polynomials', instr: 'Simplify each expression.',
    space: 'sm', cols: 2,
    subs: [{ id: 'add', label: 'Addition' }, { id: 'sub', label: 'Subtraction' }],
    gen({ d, sub }) {
      const v = VAR();
      const deg = MU.byDiff(d, 1, 2, 3);
      const R = MU.byDiff(d, 9, 9, 12);
      const p = Array.from({ length: deg + 1 }, () => MU.randInt(-R, R));
      const q = Array.from({ length: deg + 1 }, () => MU.randInt(-R, R));
      if (p[0] === 0) p[0] = MU.randIntNonZero(1, R);
      if (q[0] === 0) q[0] = MU.randIntNonZero(-R, R);
      const res = sub === 'add' ? MU.polyAdd(p, q) : MU.polyAdd(p, q.map((c) => -c));
      const wrong = sub === 'add' ? MU.polyAdd(p, q.map((c) => -c)) : MU.polyAdd(p, q);
      const partial = sub === 'sub' ? MU.polyAdd(p, q.map((c, i) => (i === 0 ? -c : c))) : MU.polyAdd(p, q.map((c, i) => (i === q.length - 1 ? -c : c)));
      return { qtex: `(${polyT(p, v)}) ${sub === 'add' ? '+' : '-'} (${polyT(q, v)})`, atex: polyT(res, v), wrongTex: [polyT(wrong, v), polyT(partial, v), polyT(res.map((c) => -c), v)] };
    },
  });

  /* ---------------- Multiplying polynomials ---------------- */
  T({
    id: 'poly-multiply', title: 'Multiplying Polynomials', instr: 'Find each product.',
    space: 'sm', cols: 2,
    subs: [{ id: 'mono', label: 'Monomial × polynomial' }, { id: 'bintri', label: 'Binomial × trinomial' }, { id: 'expand', label: 'Expand & simplify' }],
    gen({ d, sub }) {
      const v = VAR();
      if (sub === 'mono') {
        const c = MU.randIntNonZero(-MU.byDiff(d, 5, 8, 9), MU.byDiff(d, 5, 8, 9)), k = MU.randInt(d === 1 ? 0 : 1, MU.byDiff(d, 1, 2, 3));
        const deg = MU.byDiff(d, 1, 2, 2);
        const p = Array.from({ length: deg + 1 }, () => MU.randIntNonZero(-9, 9));
        const mono = MU.coefTex(c, k === 0 ? '' : k === 1 ? v : `${v}^{${k}}`);
        const res = p.concat(Array(k).fill(0)).map((x) => x * c);
        const wrongRes = p.map((x) => x * c);
        return { qtex: `${mono}(${polyT(p, v)})`, atex: polyT(res, v), wrongTex: [polyT(wrongRes.concat(Array(k + 1).fill(0)).slice(0, res.length + 1), v), polyT(p.map((x, i) => (i === 0 ? x * c : x)).concat(Array(k).fill(0)), v), polyT(res.map((x) => -x), v)] };
      }
      if (sub === 'bintri') {
        const a = MU.byDiff(d, 1, MU.randIntNonZero(-3, 3), MU.randIntNonZero(-4, 4)), b = MU.randIntNonZero(-6, 6);
        const t = [MU.byDiff(d, 1, MU.randIntNonZero(-3, 3), MU.randIntNonZero(-4, 4)), MU.randIntNonZero(-7, 7), MU.randIntNonZero(-9, 9)];
        const res = MU.polyMul([a, b], t);
        return { qtex: `${bin(a, b, v)}(${polyT(t, v)})`, atex: polyT(res, v), wrongTex: [polyT([a * t[0], b * t[1], b * t[2]], v), polyT(MU.polyMul([a, -b], t), v), polyT(res.map((c, i) => (i === 1 ? -c : c)), v)] };
      }
      // expand & simplify: k(ax+b)(cx+d) ± (ex+f)^2 etc.
      const a = MU.randIntNonZero(-3, 3), b = MU.randIntNonZero(-6, 6), c = MU.randIntNonZero(-3, 3), e = MU.randIntNonZero(-6, 6);
      const k = MU.byDiff(d, 1, MU.randIntExcept(-3, 4, [0]), MU.randIntExcept(-4, 4, [0]));
      const p1 = MU.polyMul([a, b], [c, e]).map((x) => x * k);
      if (d === 1 || MU.chance(0.5)) {
        const f = MU.randIntNonZero(-9, 9), g = MU.randIntNonZero(-9, 9);
        const res = MU.polyAdd(p1, [0, f, g]);
        return { qtex: `${k === 1 ? '' : k === -1 ? '-' : k}${bin(a, b, v)}${bin(c, e, v)}${MU.signTerm(f, v)}${MU.signTerm(g)}`, atex: polyT(res, v), wrongTex: [polyT(MU.polyAdd(MU.polyMul([a, b], [c, e]), [0, f, g]), v), polyT(MU.polyAdd(p1, [0, -f, g]), v), polyT(MU.polyAdd(p1.map((x, i) => (i === 1 ? 0 : x)), [0, f, g]), v)] };
      }
      const s = MU.randIntNonZero(-4, 4);
      const sq = MU.polyMul([1, s], [1, s]);
      const res = MU.polyAdd(p1, sq.map((x) => -x));
      return { qtex: `${k === 1 ? '' : k === -1 ? '-' : k}${bin(a, b, v)}${bin(c, e, v)} - ${bin(1, s, v)}^{2}`, atex: polyT(res, v), wrongTex: [polyT(MU.polyAdd(p1, [-1, 0, -s * s]), v), polyT(MU.polyAdd(p1, sq), v), polyT(MU.polyAdd(p1, [-1, -2 * s, s * s]), v)] };
    },
  });

  /* ---------------- Binomial products (FOIL) ---------------- */
  T({
    id: 'binomial-mult', title: 'Multiplying Binomials', instr: 'Find each product.',
    space: 'sm', cols: 3,
    subs: [{ id: 'foil', label: 'Two binomials (FOIL)' }, { id: 'square', label: 'Square of a binomial' }, { id: 'conj', label: 'Sum × difference' }],
    gen({ d, sub }) {
      const v = VAR();
      const A = () => MU.byDiff(d, 1, MU.randIntNonZero(-3, 4), MU.randIntNonZero(-6, 6));
      const B = () => MU.randIntNonZero(-MU.byDiff(d, 9, 9, 12), MU.byDiff(d, 9, 9, 12));
      if (sub === 'foil') {
        const a = A(), b = B(), c = A(), e = B();
        const res = MU.polyMul([a, b], [c, e]);
        return { qtex: `${bin(a, b, v)}${bin(c, e, v)}`, atex: polyT(res, v), wrongTex: [polyT([a * c, b * e], v), polyT([a * c, a * e - b * c, b * e], v), polyT([a * c, a * e + b * c, -b * e], v)] };
      }
      if (sub === 'square') {
        const a = A(), b = B();
        const res = MU.polyMul([a, b], [a, b]);
        return { qtex: `${bin(a, b, v)}^{2}`, atex: polyT(res, v), wrongTex: [polyT([a * a, b * b], v), polyT([a * a, a * b, b * b], v), polyT([a * a, -2 * a * b, b * b], v)] };
      }
      const a = Math.abs(A()), b = Math.abs(B());
      return { qtex: MU.chance(0.5) ? `${bin(a, b, v)}${bin(a, -b, v)}` : `${bin(a, -b, v)}${bin(a, b, v)}`, atex: polyT([a * a, 0, -b * b], v), wrongTex: [polyT([a * a, 0, b * b], v), polyT([a * a, -2 * a * b, -b * b], v), polyT([a * a, -b * b], v)] };
    },
  });

  /* ---------------- Factoring ---------------- */
  /** factored form of k(a1 x + b1)(a2 x + b2) with nice ordering */
  function factTex(k, f1, f2, v) {
    const s1 = MU.linTex(f1[0], f1[1], v), s2 = MU.linTex(f2[0], f2[1], v);
    const kk = k === 1 ? '' : k === -1 ? '-' : String(k);
    if (s1 === s2) return `${kk}(${s1})^{2}`;
    return `${kk}(${s1})(${s2})`;
  }
  WS.factTex = factTex;
  T({
    id: 'factor-gcf', title: 'Factoring: Greatest Common Factor', instr: 'Factor the common factor out of each expression.',
    space: 'sm', cols: 2,
    gen({ d }) {
      const v = VAR();
      const n = MU.byDiff(d, 2, 3, 3);
      const g = MU.randInt(2, MU.byDiff(d, 6, 9, 12));
      const k = MU.randInt(0, MU.byDiff(d, 1, 2, 4));
      let inner;
      do { inner = Array.from({ length: n }, () => MU.randIntNonZero(-9, 9)); } while (MU.gcdList(inner) !== 1);
      if (inner[0] < 0) inner = inner.map((c) => -c);
      const degs = []; let top = k + n - 1 + MU.randInt(0, 1);
      for (let i = 0; i < n; i++) degs.push(top - i - (i === n - 1 && MU.chance(0.3) ? 0 : 0));
      const pw = (e) => (e === 0 ? '' : e === 1 ? v : `${v}^{${e}}`);
      const terms = inner.map((c, i) => [c * g, pw(degs[i] + k - (degs[n - 1]))]);
      const innerT = inner.map((c, i) => [c, pw(degs[i] - degs[n - 1])]);
      const gTex = MU.coefTex(g, pw(k));
      const ans = `${gTex}(${MU.termsTex(innerT)})`;
      const w1 = `${MU.coefTex(g, '')}(${MU.termsTex(inner.map((c, i) => [c, pw(degs[i] + k - degs[n - 1])]))})`;
      const w2 = `${MU.coefTex(g, pw(k + 1))}(${MU.termsTex(innerT)})`;
      const w3 = `${MU.coefTex(g * 2, pw(k))}(${MU.termsTex(innerT)})`;
      if (k === 0 && w1 === ans) return { qtex: MU.termsTex(terms), atex: ans, wrongTex: [w2, w3, `${g}(${MU.termsTex(inner.map((c, i) => [i === 0 ? c * g : c, innerT[i][1]]))})`] };
      return { qtex: MU.termsTex(terms), atex: ans, wrongTex: [w1, w2, w3] };
    },
  });

  T({
    id: 'factor-trinomial', title: 'Factoring Trinomials', instr: 'Factor each completely.',
    space: 'sm', cols: 3,
    subs: [{ id: 'a1', label: 'Leading coefficient 1' }, { id: 'a', label: 'Leading coefficient ≠ 1' }],
    opts: [{ id: 'gcf', label: 'Include a common factor first', type: 'check' }],
    gen({ d, sub, opts }) {
      const v = VAR();
      let a1 = 1, a2 = 1;
      if (sub === 'a') {
        do { a1 = MU.randInt(1, MU.byDiff(d, 3, 5, 7)); a2 = MU.randInt(1, MU.byDiff(d, 3, 4, 6)); } while (a1 * a2 === 1);
      }
      const R = MU.byDiff(d, 7, 9, 12);
      let b1, b2;
      do { b1 = MU.randIntNonZero(-R, R); b2 = MU.randIntNonZero(-R, R); } while (MU.gcd(a1, b1) !== 1 || MU.gcd(a2, b2) !== 1);
      if (d === 1 && sub === 'a1' && MU.chance(0.5)) { b1 = Math.abs(b1); b2 = Math.abs(b2); }
      const k = opts.gcf ? MU.randIntExcept(-4, 5, [0, 1]) : 1;
      const poly = MU.polyMul([a1, b1], [a2, b2]).map((c) => c * k);
      // order factors: by root ascending
      let f1 = [a1, b1], f2 = [a2, b2];
      if (-b1 / a1 > -b2 / a2) [f1, f2] = [f2, f1];
      return { qtex: polyT(poly, v), atex: factTex(k, f1, f2, v), wrongTex: [factTex(k, [f1[0], -f1[1]], [f2[0], -f2[1]], v), factTex(k, [f1[0], f2[1]], [f2[0], f1[1]], v), factTex(k, [f1[0], -f1[1]], f2, v)] };
    },
  });

  T({
    id: 'factor-special', title: 'Factoring Special Cases', instr: 'Factor each completely.',
    space: 'sm', cols: 3,
    subs: [{ id: 'dos', label: 'Difference of squares' }, { id: 'pst', label: 'Perfect square trinomials' }],
    gen({ d, sub }) {
      const v = VAR();
      const a = MU.byDiff(d, 1, MU.randInt(1, 4), MU.randInt(2, 7)), b = MU.randInt(1, MU.byDiff(d, 9, 10, 12));
      if (MU.gcd(a, b) !== 1 && d > 1) return this.gen({ d, sub });
      const k = d === 3 && MU.chance(0.3) ? MU.randInt(2, 3) : 1;
      if (sub === 'dos') {
        const two = d === 3 && MU.chance(0.3);
        if (two) { const w = v === 'y' ? 'x' : 'y'; return { qtex: `${a * a === 1 ? '' : a * a}${v}^{2} - ${b * b}${w}^{2}`, atex: `(${MU.termsTex([[a, v], [b, w]])})(${MU.termsTex([[a, v], [-b, w]])})`, wrongTex: [`(${MU.termsTex([[a, v], [-b, w]])})^{2}`, `(${MU.termsTex([[a, v], [b, w]])})^{2}`, `(${MU.termsTex([[a * a, v], [b, w]])})(${MU.termsTex([[1, v], [-b, w]])})`] }; }
        return { qtex: polyT([k * a * a, 0, -k * b * b], v), atex: `${k === 1 ? '' : k}${bin(a, b, v)}${bin(a, -b, v)}`, wrongTex: [`${k === 1 ? '' : k}${bin(a, -b, v)}^{2}`, `${k === 1 ? '' : k}${bin(a, b, v)}^{2}`, `${k === 1 ? '' : k}${bin(a * a, b, v)}${bin(1, -b, v)}`] };
      }
      const s = MU.randSign();
      return { qtex: polyT([k * a * a, k * 2 * a * b * s, k * b * b], v), atex: `${k === 1 ? '' : k}${bin(a, s * b, v)}^{2}`, wrongTex: [`${k === 1 ? '' : k}${bin(a, -s * b, v)}^{2}`, `${k === 1 ? '' : k}${bin(a, b, v)}${bin(a, -b, v)}`, `${k === 1 ? '' : k}${bin(a, s * 2 * b, v)}^{2}`] };
    },
  });

  T({
    id: 'factor-grouping', title: 'Factoring by Grouping', instr: 'Factor each completely.',
    space: 'sm', cols: 2,
    gen({ d }) {
      const v = VAR();
      // (a x^2 + b)(c x + e)  -> a c x^3 + a e x^2 + b c x + b e   (cubic grouping)
      const a = MU.byDiff(d, 1, MU.randInt(1, 3), MU.randInt(1, 5)), b = MU.randIntNonZero(-9, 9), c = MU.randInt(1, MU.byDiff(d, 1, 3, 5)), e = MU.randIntNonZero(-9, 9);
      if (MU.gcd(a, b) !== 1 || MU.gcd(c, e) !== 1) return this.gen({ d });
      const p = [a * c, a * e, b * c, b * e];
      const sq = `${MU.termsTex([[a, `${v}^{2}`], [b, '']])}`;
      return { qtex: polyT(p, v), atex: `(${sq})${bin(c, e, v)}`, wrongTex: [`(${MU.termsTex([[a, `${v}^{2}`], [-b, '']])})${bin(c, e, v)}`, `(${sq})${bin(c, -e, v)}`, `(${MU.termsTex([[a, v], [b, '']])})${bin(c, e, v)}`] };
    },
  });

  /* ---------------- Solving quadratics ---------------- */
  const rootsTex = (v, rs) => {
    const u = [];
    rs.forEach((r) => { if (!u.some((x) => x.eq(r))) u.push(Frac.of(r)); });
    u.sort((p, q) => p.valueOf() - q.valueOf());
    return `${v} = ${u.map((r) => r.tex()).join(',\\ ')}`;
  };
  WS.rootsTex = rootsTex;
  T({
    id: 'quad-factoring', title: 'Solving Quadratics by Factoring', instr: 'Solve each equation by factoring.',
    space: 'md', cols: 2,
    gen({ d }) {
      const v = VAR();
      let a1 = 1, a2 = 1;
      if (d === 3 || (d === 2 && MU.chance(0.3))) { a1 = MU.randInt(1, 4); a2 = MU.randInt(1, 3); }
      const b1 = MU.randInt(-9, 9), b2 = MU.randInt(-9, 9);
      if (MU.gcd(a1, b1) !== 1 && b1 !== 0) return this.gen({ d });
      if (MU.gcd(a2, b2) !== 1 && b2 !== 0) return this.gen({ d });
      if (b1 === 0 && b2 === 0) return this.gen({ d });
      const k = d === 3 && MU.chance(0.3) ? MU.randIntExcept(-3, 3, [0, 1]) : 1;
      const p = MU.polyMul([a1, b1], [a2, b2]).map((c) => c * k);
      const roots = [F(-b1, a1), F(-b2, a2)];
      let q = `${polyT(p, v)} = 0`;
      if (d >= 2 && MU.chance(0.4)) { // move a term to the right
        const moveC = p[2] !== 0 && MU.chance(0.6);
        q = moveC ? `${polyT([p[0], p[1], 0], v)} = ${-p[2]}` : `${polyT([p[0], 0, p[2]], v)} = ${MU.coefTex(-p[1], v)}`;
      }
      return { qtex: q, atex: rootsTex(v, roots), wrongTex: [rootsTex(v, roots.map((r) => r.neg())), rootsTex(v, [roots[0].neg(), roots[1]]), rootsTex(v, [F(b1), F(b2)].map((r, i) => (i === 0 ? r.mul(a1) : r.mul(a2))))] };
    },
  });

  T({
    id: 'quad-sqrt', title: 'Solving Quadratics with Square Roots', instr: 'Solve each equation. Leave answers in simplest radical form where needed.',
    space: 'sm', cols: 2,
    gen({ d }) {
      const v = VAR();
      const form = MU.randInt(0, MU.byDiff(d, 1, 2, 3));
      const rad = MU.chance(d === 1 ? 0 : 0.4);
      const r = MU.randInt(1, 12);
      const k = rad ? MU.pick([2, 3, 5, 6, 7, 8, 12, 18, 20, 27, 45, 50]) : r * r;
      const sr = MU.sqrtTex(k);
      if (form === 0) return { qtex: `${v}^{2} = ${k}`, atex: `${v} = \\pm ${sr}`, wrongTex: [`${v} = ${sr}`, `${v} = \\pm ${k / 2}`, `${v} = \\pm ${k}`] };
      if (form === 1) { const a = MU.randInt(2, 5), c = MU.randInt(-20, 20); return { qtex: `${a}${v}^{2}${MU.signTerm(c)} = ${a * k + c}`, atex: `${v} = \\pm ${sr}`, wrongTex: [`${v} = \\pm ${MU.sqrtTex(a * k + c * 2 > 0 ? a * k + 2 * c : k + 1)}`.replace('\\pm 0', '\\pm 1'), `${v} = ${sr}`, `${v} = \\pm ${MU.sqrtTex(a * k)}`] }; }
      if (form === 2) {
        const h = MU.randIntNonZero(-9, 9);
        if (!rad) return { qtex: `(${MU.linTex(1, -h, v)})^{2} = ${k}`, atex: rootsTex(v, [h - r, h + r]), wrongTex: [rootsTex(v, [-h - r, -h + r]), rootsTex(v, [h + r]), rootsTex(v, [h - k, h + k])] };
        return { qtex: `(${MU.linTex(1, -h, v)})^{2} = ${k}`, atex: `${v} = ${h} \\pm ${sr}`, wrongTex: [`${v} = ${-h} \\pm ${sr}`, `${v} = ${h} + ${sr}`, `${v} = ${h} \\pm ${k}`] };
      }
      // a(x - h)^2 + c = e
      const a = MU.randInt(2, 4), h = MU.randIntNonZero(-6, 6), c = MU.randIntNonZero(-12, 12);
      if (!rad) return { qtex: `${a}(${MU.linTex(1, -h, v)})^{2}${MU.signTerm(c)} = ${a * k + c}`, atex: rootsTex(v, [h - r, h + r]), wrongTex: [rootsTex(v, [-h - r, -h + r]), rootsTex(v, [h + r]), rootsTex(v, [h - a * r, h + a * r])] };
      return { qtex: `${a}(${MU.linTex(1, -h, v)})^{2}${MU.signTerm(c)} = ${a * k + c}`, atex: `${v} = ${h} \\pm ${sr}`, wrongTex: [`${v} = ${-h} \\pm ${sr}`, `${v} = ${h} \\pm ${MU.sqrtTex(a * k)}`, `${v} = ${h} \\pm ${k}`] };
    },
  });

  /** Exact quadratic formula roots as LaTeX: (-b ± sqrt(D)) / 2a, simplified. */
  function qfExact(a, b, c, v) {
    const D = b * b - 4 * a * c;
    if (D < 0) return 'No real solutions';
    if (MU.isPerfectSquare(D)) { const s = Math.sqrt(D); return rootsTex(v, [F(-b + s, 2 * a), F(-b - s, 2 * a)]); }
    const { out, inn } = MU.simplifyRadical(D);
    let num = -b, k = out, den = 2 * a;
    const g = MU.gcdList([num, k, den]) || 1;
    num /= g; k /= g; den /= g;
    if (den < 0) { num = -num; den = -den; }
    const rad = `${k === 1 ? '' : k}\\sqrt{${inn}}`;
    const top = num === 0 ? `\\pm ${rad}` : `${num} \\pm ${rad}`;
    return den === 1 ? `${v} = ${top}` : `${v} = \\frac{${top}}{${den}}`;
  }
  function qfDec(a, b, c, v) {
    const D = b * b - 4 * a * c;
    if (D < 0) return 'No real solutions';
    const r1 = (-b - Math.sqrt(D)) / (2 * a), r2 = (-b + Math.sqrt(D)) / (2 * a);
    const [lo, hi] = r1 < r2 ? [r1, r2] : [r2, r1];
    if (D === 0) return `${v} = ${MU.fmtDec(lo, 2)}`;
    return `${v} = ${MU.fmtDec(lo, 2)},\\ ${MU.fmtDec(hi, 2)}`;
  }
  WS.qfExact = qfExact;
  T({
    id: 'quad-formula', title: 'The Quadratic Formula', instr: (o) => `Solve each equation using the quadratic formula.${o.form === 'dec' ? ' Round to the nearest hundredth.' : ''}`,
    space: 'md', cols: 2,
    opts: [{ id: 'form', label: 'Answer form', choices: [{ v: 'exact', l: 'Exact (simplest radical form)' }, { v: 'dec', l: 'Decimal (nearest hundredth)' }] }, { id: 'none', label: 'Include "no real solutions"', type: 'check' }],
    gen({ d, opts }) {
      const v = VAR();
      let a, b, c, D;
      do {
        a = MU.byDiff(d, 1, MU.randIntExcept(-4, 5, [0]), MU.randIntExcept(-7, 8, [0]));
        b = MU.randInt(-10, 10); c = MU.randIntNonZero(-12, 12);
        D = b * b - 4 * a * c;
      } while ((D < 0 && !(opts.none && MU.chance(0.25))) || (D >= 0 && MU.isPerfectSquare(D) && MU.chance(0.6)));
      const fmt = opts.form === 'dec' ? qfDec : qfExact;
      const ans = fmt(a, b, c, v);
      const wrap = (s) => (s.startsWith('No') ? s : m(s));
      return {
        q: m(`${polyT([a, b, c], v)} = 0`), a: wrap(ans),
        wrong: [fmt(a, -b, c, v), fmt(a, b, -c, v), fmt(1, b, c * a, v), 'No real solutions'].map(wrap),
      };
    },
  });

  /* vertex-form LaTeX: y = a(x - h)^2 + k */
  function vertexTex(a, h, k, v = 'x', y = 'y') {
    a = Frac.of(a); h = Frac.of(h); k = Frac.of(k);
    const lead = a.eq(1) ? '' : a.eq(-1) ? '-' : a.tex();
    const inner = h.isZero() ? `${v}^{2}` : `(${v} ${h.n > 0 ? '-' : '+'} ${h.abs().tex()})^{2}`;
    return `${y} = ${lead}${inner}${MU.signTerm(k)}`;
  }
  WS.vertexTex = vertexTex;
  T({
    id: 'complete-square', title: 'Completing the Square', instr: 'Complete the square to write each in vertex form, or solve.',
    space: 'md', cols: 2,
    subs: [{ id: 'vertex', label: 'Write in vertex form' }, { id: 'solve', label: 'Solve by completing the square' }, { id: 'ccomplete', label: 'Find c to make a perfect square' }],
    gen({ d, sub }) {
      const v = 'x';
      if (sub === 'ccomplete') {
        const b = d === 1 ? 2 * MU.randIntNonZero(-9, 9) : MU.randIntNonZero(-15, 15);
        const c = F(b * b, 4);
        return { q: `Find ${m('c')} so that ${m(`${polyT([1, b, 0], v)} + c`)} is a perfect square trinomial.`, atex: `c = ${c.tex()}`, wrongTex: [`c = ${F(b, 2).tex()}`, `c = ${b * b}`, `c = ${F(b * b, 2).tex()}`] };
      }
      if (sub === 'vertex') {
        const a = MU.byDiff(d, 1, MU.pick([1, 1, -1, 2, -2, 3]), MU.pick([2, -2, 3, -3, -1, 4, F(1, 2)]));
        let h = MU.randIntNonZero(-6, 6); const k = MU.randInt(-12, 12);
        if (d === 3 && MU.chance(0.3) && Frac.of(a).eq(1)) h = F(MU.randIntNonZero(-7, 7) * 2 + 1, 2);
        const A = Frac.of(a), H = Frac.of(h);
        const B = A.mul(-2).mul(H), C = A.mul(H).mul(H).add(k);
        if (!B.isInt() || !C.isInt()) return this.gen({ d, sub });
        return { qtex: `y = ${MU.polyTex([A, B, C], v)}`, atex: vertexTex(A, H, k), wrongTex: [vertexTex(A, H.neg(), k), vertexTex(A, H, -k || 1), vertexTex(A, H, C)] };
      }
      // solve x^2 + bx + c = 0 by completing square; answer exact
      const b = 2 * MU.randIntNonZero(-6, 6), c = MU.randIntNonZero(-15, 15);
      const D = b * b - 4 * c;
      if (D <= 0) return this.gen({ d, sub });
      return { qtex: `${polyT([1, b, c], v)} = 0`, atex: qfExact(1, b, c, v), wrongTex: [qfExact(1, -b, c, v), qfExact(1, b, -c, v), qfExact(1, b, c + 1, v)] };
    },
  });

  T({
    id: 'discriminant', title: 'The Discriminant', instr: 'Find the value of the discriminant and state the number of real roots.',
    space: 'sm', cols: 2,
    gen({ d }) {
      const v = 'x';
      const kind = MU.randInt(0, 2);
      let a, b, c;
      if (kind === 1) { const r = MU.randIntNonZero(-6, 6), k = MU.byDiff(d, 1, MU.randInt(1, 3), MU.randInt(1, 4)); a = k * k; b = -2 * k * r; c = r * r; if (MU.chance(0.3)) { a = -a; b = -b; c = -c; } }
      else { do { a = MU.randIntNonZero(-6, 6); b = MU.randInt(-12, 12); c = MU.randIntNonZero(-12, 12); } while ((b * b - 4 * a * c > 0) !== (kind === 0) || b * b - 4 * a * c === 0); }
      const D = b * b - 4 * a * c;
      const n = D > 0 ? 'two real roots' : D === 0 ? 'one real root' : 'no real roots';
      return { qtex: `${polyT([a, b, c], v)} = 0`, a: `${m(D)}; ${n}`, wrong: [`${m(b * b + 4 * a * c)}; ${b * b + 4 * a * c > 0 ? 'two real roots' : b * b + 4 * a * c === 0 ? 'one real root' : 'no real roots'}`, `${m(D)}; ${D > 0 ? 'no real roots' : 'two real roots'}`, `${m(-D)}; ${-D > 0 ? 'two real roots' : -D === 0 ? 'one real root' : 'no real roots'}`] };
    },
  });

  T({
    id: 'quad-properties', title: 'Properties of Parabolas', instr: 'Find the vertex, axis of symmetry, direction of opening, maximum or minimum value, and zeros (if asked).',
    space: 'md', cols: 2,
    subs: [{ id: 'vertex', label: 'Vertex form' }, { id: 'factored', label: 'Factored form' }, { id: 'standard', label: 'Standard form' }],
    gen({ d, sub }) {
      const a = MU.pick(MU.byDiff(d, [1, -1, 2, -2], [1, -1, 2, -2, 3, -3, 4], [2, -2, 3, -3, -4, 5, -5]));
      const dir = a > 0 ? 'opens up' : 'opens down';
      const mm = a > 0 ? 'min' : 'max';
      if (sub === 'vertex') {
        const h = MU.randIntNonZero(-8, 8), k = MU.randInt(-12, 12);
        return { qtex: vertexTex(a, h, k), a: `vertex ${m(`(${h}, ${k})`)}; axis ${m(`x = ${h}`)}; ${dir}; ${mm} ${m(`y = ${k}`)}`, wrong: [`vertex ${m(`(${-h}, ${k})`)}; axis ${m(`x = ${-h}`)}; ${dir}; ${mm} ${m(`y = ${k}`)}`, `vertex ${m(`(${h}, ${k})`)}; axis ${m(`x = ${h}`)}; ${a > 0 ? 'opens down' : 'opens up'}; ${a > 0 ? 'max' : 'min'} ${m(`y = ${k}`)}`, `vertex ${m(`(${k}, ${h})`)}; axis ${m(`x = ${k}`)}; ${dir}; ${mm} ${m(`y = ${h}`)}`] };
      }
      if (sub === 'factored') {
        const r = MU.randInt(-8, 8); let s = MU.randInt(-8, 8); if ((r + s) % 2) s += s < 8 ? 1 : -1; if (r === s) s = r + 2;
        const h = (r + s) / 2, k = a * (h - r) * (h - s);
        const [lo, hi] = r < s ? [r, s] : [s, r];
        const fac = `y = ${a === 1 ? '' : a === -1 ? '-' : a}${bin(1, -r)}${bin(1, -s)}`;
        return { qtex: fac, a: `zeros ${m(`${lo}, ${hi}`)}; axis ${m(`x = ${h}`)}; vertex ${m(`(${h}, ${k})`)}; ${dir}`, wrong: [`zeros ${m(`${-hi}, ${-lo}`)}; axis ${m(`x = ${-h}`)}; vertex ${m(`(${-h}, ${k})`)}; ${dir}`, `zeros ${m(`${lo}, ${hi}`)}; axis ${m(`x = ${h}`)}; vertex ${m(`(${h}, ${-k})`)}; ${a > 0 ? 'opens down' : 'opens up'}`, `zeros ${m(`${lo}, ${hi}`)}; axis ${m(`x = ${hi - lo}`)}; vertex ${m(`(${hi - lo}, ${k})`)}; ${dir}`] };
      }
      const h = MU.randIntNonZero(-6, 6), k = MU.randInt(-10, 10);
      const B = -2 * a * h, C = a * h * h + k;
      return { qtex: `y = ${polyT([a, B, C])}`, a: `vertex ${m(`(${h}, ${k})`)}; axis ${m(`x = ${h}`)}; ${dir}; ${mm} ${m(`y = ${k}`)}; y-int ${m(C)}`, wrong: [`vertex ${m(`(${-h}, ${a * h * h + 2 * a * h * h + k})`)}; axis ${m(`x = ${-h}`)}; ${dir}; ${mm} ${m(`y = ${3 * a * h * h + k}`)}; y-int ${m(C)}`, `vertex ${m(`(${h}, ${k})`)}; axis ${m(`x = ${h}`)}; ${a > 0 ? 'opens down' : 'opens up'}; ${a > 0 ? 'max' : 'min'} ${m(`y = ${k}`)}; y-int ${m(C)}`, `vertex ${m(`(${h}, ${C})`)}; axis ${m(`x = ${h}`)}; ${dir}; ${mm} ${m(`y = ${C}`)}; y-int ${m(k)}`] };
    },
  });

  T({
    id: 'quad-graph', title: 'Graphing Parabolas', instr: 'Sketch the graph of each quadratic relation. Label the vertex.',
    space: 'lg', cols: 2, mc: false,
    subs: [{ id: 'vertex', label: 'Vertex form' }, { id: 'factored', label: 'Factored form' }, { id: 'standard', label: 'Standard form' }],
    gen({ d, sub }) {
      const a = MU.pick(MU.byDiff(d, [1, -1], [1, -1, 2, -2], [1, -1, 2, -2, F(1, 2), F(-1, 2)]));
      const A = Frac.of(a);
      let h = MU.randInt(-3, 3), k = MU.randInt(-4, 4), qtex;
      if (sub === 'factored') {
        const r = MU.randInt(-5, 3), s = r + 2 * MU.randInt(1, 3);
        h = (r + s) / 2; const kk = A.mul((h - r) * (h - s));
        if (Math.abs(kk.valueOf()) > 6 || !kk.isInt()) return this.gen({ d, sub });
        k = kk.valueOf();
        qtex = `y = ${A.eq(1) ? '' : A.eq(-1) ? '-' : A.tex()}${bin(1, -r)}${bin(1, -s)}`;
      } else if (sub === 'standard') {
        const B = A.mul(-2 * h), C = A.mul(h * h).add(k);
        qtex = `y = ${MU.polyTex([A, B, C])}`;
      } else qtex = vertexTex(A, h, k);
      return {
        qtex, fig: SVG.grid({ min: -7, max: 7 }),
        afig: SVG.grid({ min: -7, max: 7, parabolas: [{ a: A.valueOf(), h, k, cls: 'ans' }], points: [{ x: h, y: k, cls: 'ans', label: `(${h}, ${k})` }] }), afigReplaces: true, a: '',
      };
    },
  });

  T({
    id: 'quad-word', title: 'Quadratic Word Problems', instr: 'Solve each problem. Round to the nearest tenth where necessary.',
    space: 'lg', cols: 1,
    subs: [{ id: 'projectile', label: 'Projectile motion' }, { id: 'area', label: 'Area' }, { id: 'number', label: 'Number problems' }, { id: 'revenue', label: 'Revenue / maximum' }],
    gen({ d, sub }) {
      if (sub === 'projectile') {
        const v0 = MU.randInt(10, 40), h0 = MU.randInt(0, 30);
        const tmax = v0 / 10, hmax = -5 * tmax * tmax + v0 * tmax + h0;
        const tg = (v0 + Math.sqrt(v0 * v0 + 20 * h0)) / 10;
        const obj = MU.pick(['A ball is thrown upward', 'A rocket is launched', 'A stone is tossed upward', 'A football is kicked']);
        return { q: `${obj}. Its height in metres after ${m('t')} seconds is ${m(`h = ${polyT([-5, v0, h0], 't')}`)}. Find the maximum height, when it occurs, and when the object hits the ground.`, a: `max ${m(MU.fmtDec(hmax, 1) + '\\text{ m}')} at ${m(MU.fmtDec(tmax, 1) + '\\text{ s}')}; lands at ${m(MU.fmtDec(tg, 1) + '\\text{ s}')}`, wrong: [`max ${m(MU.fmtDec(hmax + 5, 1) + '\\text{ m}')} at ${m(MU.fmtDec(tmax, 1) + '\\text{ s}')}; lands at ${m(MU.fmtDec(tg * 2, 1) + '\\text{ s}')}`, `max ${m(MU.fmtDec(h0 + v0, 1) + '\\text{ m}')} at ${m(MU.fmtDec(tmax * 2, 1) + '\\text{ s}')}; lands at ${m(MU.fmtDec(tg, 1) + '\\text{ s}')}`, `max ${m(MU.fmtDec(hmax, 1) + '\\text{ m}')} at ${m(MU.fmtDec(tg, 1) + '\\text{ s}')}; lands at ${m(MU.fmtDec(tmax, 1) + '\\text{ s}')}`] };
      }
      if (sub === 'area') {
        const x = MU.randInt(3, 15), p = MU.randInt(1, 8), q = MU.randInt(1, Math.min(8, x - 1));
        const area = (x + p) * (x - q);
        return { q: `A rectangle has length ${m(`(x + ${p})`)} cm and width ${m(`(x - ${q})`)} cm. Its area is ${m(area + '\\text{ cm}^{2}')}. Find ${m('x')} and the dimensions.`, a: `${m(`x = ${x}`)}; ${m(`${x + p}\\text{ cm} \\times ${x - q}\\text{ cm}`)}`, wrong: [`${m(`x = ${x + 1}`)}; ${m(`${x + p + 1}\\text{ cm} \\times ${x - q + 1}\\text{ cm}`)}`, `${m(`x = ${x - 1}`)}; ${m(`${x + p - 1}\\text{ cm} \\times ${x - q - 1}\\text{ cm}`)}`, `${m(`x = ${x + p}`)}; ${m(`${x + 2 * p}\\text{ cm} \\times ${x + p - q}\\text{ cm}`)}`] };
      }
      if (sub === 'number') {
        const n = MU.randInt(3, 25), kind = MU.pick(['consecutive integers', 'consecutive even integers', 'consecutive odd integers']);
        let a = n; const step = kind === 'consecutive integers' ? 1 : 2;
        if (step === 2) a = kind.includes('even') ? 2 * Math.ceil(n / 2) : 2 * Math.floor(n / 2) + 1;
        return { q: `The product of two positive ${kind} is ${a * (a + step)}. Find the integers.`, a: m(`${a},\\ ${a + step}`), wrong: [m(`${a + step},\\ ${a + 2 * step}`), m(`${a - step},\\ ${a}`), m(`${-a - step},\\ ${-a}`)] };
      }
      const p0 = MU.randInt(5, 20), q0 = MU.randInt(100, 400), dp = MU.pick([1, 0.5, 2]), dq = MU.randInt(5, 20);
      // R = (p0 + dp x)(q0 - dq x) -> max at x = (q0 dp - p0 dq) / (2 dp dq)
      const xs = (q0 * dp - p0 * dq) / (2 * dp * dq);
      if (xs <= 0) return this.gen({ d, sub: 'area' });
      const X = Math.round(xs);
      const best = (p0 + dp * X) * (q0 - dq * X);
      return { q: `A club sells ${q0} T-shirts at ${m(MU.money(p0))} each. For every ${m(MU.money(dp))} increase in price, ${dq} fewer shirts are sold. What price maximizes revenue, and what is the maximum revenue? (Use whole-number price increases.)`, a: `${m(MU.money(p0 + dp * X))}; ${m(MU.money(best))}`, wrong: [`${m(MU.money(p0))}; ${m(MU.money(p0 * q0))}`, `${m(MU.money(p0 + dp * (X + 2)))}; ${m(MU.money((p0 + dp * (X + 2)) * (q0 - dq * (X + 2))))}`, `${m(MU.money(p0 + dp * Math.max(0, X - 2)))}; ${m(MU.money((p0 + dp * Math.max(0, X - 2)) * (q0 - dq * Math.max(0, X - 2))))}`] };
    },
  });

  /* ---------------- Radicals ---------------- */
  T({
    id: 'radicals-simplify', title: 'Simplifying Radicals', instr: 'Simplify.',
    space: 'sm', cols: 3,
    subs: [{ id: 'num', label: 'Numbers' }, { id: 'coef', label: 'With coefficients' }, { id: 'vars', label: 'With variables' }, { id: 'cube', label: 'Cube roots' }],
    gen({ d, sub }) {
      const sqfree = [2, 3, 5, 6, 7, 10, 11, 13, 14, 15];
      const s = MU.pick(sqfree), k = MU.randInt(2, MU.byDiff(d, 6, 9, 12));
      const n = s * k * k;
      if (sub === 'num') return { qtex: `\\sqrt{${n}}`, atex: MU.radicalTex(k, s), wrongTex: [MU.radicalTex(s, k), MU.radicalTex(k * k, s), MU.radicalTex(k, s * 2)] };
      if (sub === 'coef') { const c = MU.randIntExcept(-6, 6, [0, 1]); return { qtex: `${c === -1 ? '-' : c}\\sqrt{${n}}`, atex: MU.radicalTex(c * k, s), wrongTex: [MU.radicalTex(c + k, s), MU.radicalTex(k, c * s), MU.radicalTex(-c * k, s)] }; }
      if (sub === 'cube') {
        const cs = MU.pick([2, 3, 4, 5, 6, 7, 9, 10]), ck = MU.randInt(2, MU.byDiff(d, 3, 4, 5));
        const neg = d === 3 && MU.chance(0.4) ? -1 : 1;
        return { qtex: `\\sqrt[3]{${neg * cs * ck * ck * ck}}`, atex: `${neg * ck === -1 ? '-' : neg * ck}\\sqrt[3]{${cs}}`, wrongTex: [`${neg * ck * ck}\\sqrt[3]{${cs}}`, `${neg * ck}\\sqrt{${cs}}`, `${-neg * ck}\\sqrt[3]{${cs}}`] };
      }
      const e1 = MU.randInt(2, MU.byDiff(d, 4, 7, 9)), e2 = MU.randInt(1, 6);
      const two = d >= 2;
      const outX = Math.floor(e1 / 2), inX = e1 % 2, outY = Math.floor(e2 / 2), inY = e2 % 2;
      const pw = (vv, e) => (e === 0 ? '' : e === 1 ? vv : `${vv}^{${e}}`);
      const outside = `${k}${pw('x', outX)}${two ? pw('y', outY) : ''}`;
      const inside = `${s}${pw('x', inX)}${two ? pw('y', inY) : ''}`;
      return { qtex: `\\sqrt{${n}${pw('x', e1)}${two ? pw('y', e2) : ''}}`, atex: `${outside}\\sqrt{${inside}}`, wrongTex: [`${k}${pw('x', e1)}\\sqrt{${s}}`, `${k * k}${pw('x', outX)}${two ? pw('y', outY) : ''}\\sqrt{${inside}}`, `${s}${pw('x', outX)}${two ? pw('y', outY) : ''}\\sqrt{${k}${pw('x', inX)}${two ? pw('y', inY) : ''}}`] };
    },
  });

  T({
    id: 'radical-ops', title: 'Operations with Radicals', instr: 'Simplify. Rationalize denominators where needed.',
    space: 'sm', cols: 2,
    subs: [{ id: 'addsub', label: 'Add & subtract' }, { id: 'mul', label: 'Multiply' }, { id: 'binom', label: 'Binomials with radicals' }, { id: 'rationalize', label: 'Rationalize the denominator' }],
    gen({ d, sub }) {
      const sqfree = [2, 3, 5, 6, 7];
      const s = MU.pick(sqfree);
      if (sub === 'addsub') {
        const k1 = MU.randInt(1, MU.byDiff(d, 1, 3, 4)), k2 = MU.randInt(1, MU.byDiff(d, 1, 3, 4));
        const c1 = MU.randIntNonZero(-6, 8), c2 = MU.randIntNonZero(-6, 8);
        const r = c1 * k1 + c2 * k2;
        if (r === 0) return this.gen({ d, sub });
        const term = (c, k, first) => `${first ? (c < 0 ? '-' : '') : (c < 0 ? ' - ' : ' + ')}${Math.abs(c) === 1 ? '' : Math.abs(c)}\\sqrt{${s * k * k}}`;
        return { qtex: term(c1, k1, true) + term(c2, k2, false), atex: MU.radicalTex(r, s), wrongTex: [MU.radicalTex(c1 + c2, s * (k1 * k1 + k2 * k2) || s), MU.radicalTex(r + 1 || 2, s), MU.radicalTex(c1 * k1 - c2 * k2 || 3, s)] };
      }
      if (sub === 'mul') {
        const NS = [2, 3, 5, 6, 7, 8, 10, 11, 12, 13, 14, 15, 18, 20];
        const a = MU.pick(NS), b = MU.pick(NS), c1 = MU.byDiff(d, 1, MU.randInt(1, 4), MU.randIntNonZero(-5, 5)), c2 = MU.byDiff(d, 1, MU.randInt(1, 4), MU.randIntNonZero(-5, 5));
        const { out, inn } = MU.simplifyRadical(a * b);
        const coef = (c) => (c === 1 ? '' : c === -1 ? '-' : c);
        return { qtex: `${coef(c1)}\\sqrt{${a}} \\cdot ${c2 < 0 ? '(' : ''}${coef(c2)}\\sqrt{${b}}${c2 < 0 ? ')' : ''}`, atex: MU.radicalTex(c1 * c2 * out, inn), wrongTex: [MU.radicalTex(c1 * c2, a * b), MU.radicalTex(c1 * c2 * out + 1, inn), MU.radicalTex(c1 + c2, a + b)] };
      }
      if (sub === 'binom') {
        const a = MU.randIntNonZero(-6, 6), b = MU.randIntNonZero(-5, 5), c = MU.randIntNonZero(-6, 6), e = MU.randIntNonZero(-5, 5);
        // (a + b√s)(c + e√s) = ac + b e s + (ae + bc)√s
        const rat = a * c + b * e * s, irr = a * e + b * c;
        const X = (p, q) => `(${p} ${q < 0 ? '-' : '+'} ${Math.abs(q) === 1 ? '' : Math.abs(q)}\\sqrt{${s}})`;
        const ans = irr === 0 ? String(rat) : `${rat === 0 ? '' : rat}${rat === 0 ? (irr < 0 ? '-' : '') : irr < 0 ? ' - ' : ' + '}${Math.abs(irr) === 1 ? '' : Math.abs(irr)}\\sqrt{${s}}`;
        return { qtex: X(a, b) + X(c, e), atex: ans, wrongTex: [`${a * c + b * e} + ${Math.abs(irr) || 2}\\sqrt{${s}}`, `${a * c} + ${Math.abs(b * e) || 2}\\sqrt{${s}}`, `${rat + 2 * s} ${irr < 0 ? '-' : '+'} ${Math.abs(irr) === 1 ? '' : Math.abs(irr) || 3}\\sqrt{${s}}`] };
      }
      // rationalize
      if (d < 3 || MU.chance(0.5)) {
        const n = MU.randInt(1, 12);
        const g = MU.gcd(n, s);
        const num = n / g, den = s / g;
        const top = `${num === 1 ? '' : num}\\sqrt{${s}}`;
        return { qtex: `\\frac{${n}}{\\sqrt{${s}}}`, atex: den === 1 ? top : `\\frac{${top}}{${den}}`, wrongTex: [`\\frac{${n}}{${s}}`, `${n}\\sqrt{${s}}`, `\\frac{\\sqrt{${s}}}{${n}}`] };
      }
      // n / (a + √s): multiply by conjugate -> n(a - √s)/(a² - s)
      const a = MU.randInt(1, 5), n = MU.randInt(1, 9);
      let den = a * a - s; if (den === 0) return this.gen({ d, sub });
      let c1 = n * a, c2 = -n;
      const g = MU.gcdList([c1, c2, den]); c1 /= g; c2 /= g; den /= g;
      if (den < 0) { c1 = -c1; c2 = -c2; den = -den; }
      const top = `${c1} ${c2 < 0 ? '-' : '+'} ${Math.abs(c2) === 1 ? '' : Math.abs(c2)}\\sqrt{${s}}`;
      return { qtex: `\\frac{${n}}{${a} + \\sqrt{${s}}}`, atex: den === 1 ? top : `\\frac{${top}}{${den}}`, wrongTex: [`\\frac{${n}}{${a + s}}`, `\\frac{${n * a} + ${n === 1 ? '' : n}\\sqrt{${s}}}{${Math.abs(a * a - s)}}`, `\\frac{${n}\\sqrt{${s}}}{${s}}`] };
    },
  });

  /* ---------------- Rational expressions ---------------- */
  T({
    id: 'rational-simplify', title: 'Simplifying Rational Expressions', instr: 'Simplify each expression. State any restrictions on the variable.',
    space: 'md', cols: 2,
    gen({ d }) {
      const v = 'x';
      // (x + p)(x + q) / ((x + p)(x + r))
      const p = MU.randIntNonZero(-8, 8); let q = MU.randIntNonZero(-8, 8), r = MU.randIntNonZero(-8, 8);
      while (q === p || r === p || r === q) { q = MU.randIntNonZero(-8, 8); r = MU.randIntNonZero(-8, 8); }
      const k = d === 3 ? MU.randInt(2, 3) : 1;
      const num = MU.polyMul([1, p], [1, q]).map((c) => c * k), den = MU.polyMul([1, p], [1, r]);
      if (d === 1) {
        // monomial over binomial: k(x + p) / (x + p)(x + r) ... simpler: (x^2 + ...)/(x + p)
        const n2 = MU.polyMul([1, p], [1, q]);
        return { qtex: `\\frac{${polyT(n2, v)}}{${MU.linTex(1, p, v)}}`, a: `${m(MU.linTex(1, q, v))}, ${m(`x \\ne ${-p}`)}`, wrong: [`${m(MU.linTex(1, -q, v))}, ${m(`x \\ne ${-p}`)}`, `${m(MU.linTex(1, q, v))}, ${m(`x \\ne ${p}`)}`, `${m(MU.linTex(1, p, v))}, ${m(`x \\ne ${-q}`)}`] };
      }
      const restr = [-p, -r].sort((a, b) => a - b);
      return { qtex: `\\frac{${polyT(num, v)}}{${polyT(den, v)}}`, a: `${m(`\\frac{${k === 1 ? '' : k}(${MU.linTex(1, q, v)})}{${MU.linTex(1, r, v)}}`.replace('{(', '{(').replace(/\\frac\{\((.*?)\)\}/, '\\frac{$1}'))}, ${m(`x \\ne ${restr[0]}, ${restr[1]}`)}`, wrong: [`${m(`\\frac{${MU.linTex(1, -q, v)}}{${MU.linTex(1, -r, v)}}`)}, ${m(`x \\ne ${-restr[0]}, ${-restr[1]}`)}`, `${m(`\\frac{${q * k}}{${r}}`)}, ${m(`x \\ne ${-r}`)}`, `${m(`\\frac{${k === 1 ? '' : k}(${MU.linTex(1, p, v)})}{${MU.linTex(1, r, v)}}`)}, ${m(`x \\ne ${-r}`)}`] };
    },
  });
})();
