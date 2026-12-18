/* =====================================================================
 * equations.js — linear equations (1-step, 2-step, multi-step,
 * fractions), literal equations, inequalities (+ number lines),
 * compound inequalities, absolute value equations, word problems.
 * Every equation is built backward from a chosen solution.
 * ===================================================================== */
(function () {
  'use strict';
  const T = WS.topic, m = WS.m, F = MU.F, Frac = MU.Frac;
  const VARS = ['x', 'x', 'x', 'n', 'a', 'b', 'k', 'm', 'p', 'r', 'v'];
  const sf = (n, d) => (d === 0 ? null : F(n, d));
  const sol = (v, val) => `${v} = ${Frac.of(val).tex()}`;
  const sols = (v, val, extras) => {
    const seen = new Set([Frac.of(val).tex()]); const out = [];
    extras.concat([Frac.of(val).neg(), Frac.of(val).add(1), Frac.of(val).sub(2), Frac.of(val).mul(2)]).forEach((e) => {
      if (e === null || e === undefined) return;
      let f; try { f = Frac.of(e); } catch (er) { return; }
      const t = f.tex(); if (!seen.has(t) && out.length < 3) { seen.add(t); out.push(`${v} = ${t}`); }
    });
    return out;
  };
  WS.solTex = sol;

  /* ---------------- Worked steps (answer key) ----------------
   * House rules: every line's = sign is lined up (KaTeX aligned), each
   * operation is shown on both sides, and the terms that cancel are struck
   * out, e.g. 5x - 2 = 2x + 7 -> 5x - 2x - 2 = \cancel{2x} \cancel{-2x} + 7
   * -> 3x \cancel{-2} \cancel{+2} = 7 + 2 -> \frac{\cancel{3}x}{\cancel{3}} = \frac{9}{3} -> x = 3.
   * A side is a list of terms {c, v, x, tex}: c = coefficient (int or Frac),
   * v = variable ('' for a constant), x = struck out, tex = display override. */
  const sideTex = (terms) => {
    let out = '';
    for (const t of terms) {
      const val = Number(Frac.of(t.c));
      if (val === 0) continue;
      const a = Frac.of(t.c).abs();
      const body = t.tex || (t.v ? (a.eq(1) ? t.v : a.tex() + t.v) : a.tex());
      let piece = out === '' ? (val < 0 ? '-' : '') + body : (val < 0 ? '- ' : '+ ') + body;
      if (t.x) piece = `\\cancel{${piece}}`;
      out += (out === '' ? '' : ' ') + piece;
    }
    return out || '0';
  };
  const paren = (f) => (Number(f) < 0 || !Frac.of(f).isInt() ? `\\left(${Frac.of(f).tex()}\\right)` : Frac.of(f).tex());
  const qrow = (qtex) => { const k = qtex.indexOf(' = '); return [qtex.slice(0, k), qtex.slice(k + 3)]; };
  /** pre: rows [lhs, rhs] shown first (the question as written, any expansion). */
  WS.linSteps = function (v, L, R, pre) {
    const rows = (pre || []).slice();
    const push = (l, r) => { const last = rows[rows.length - 1]; if (!last || last[0] !== l || last[1] !== r) rows.push([l, r]); };
    if (!rows.length) push(sideTex(L), sideTex(R));
    const varSum = (S) => S.filter((t) => t.v).reduce((s, t) => s.add(t.c), F(0, 1));
    const conSum = (S) => S.filter((t) => !t.v).reduce((s, t) => s.add(t.c), F(0, 1));
    const many = (S) => S.filter((t) => t.v).length > 1 || S.filter((t) => !t.v).length > 1;
    const conFirst = (S) => S.length > 1 && !S[0].v;
    let a = varSum(L), b = conSum(L), c = varSum(R), d = conSum(R);
    if (a.isZero() && c.isZero()) return null;
    const tidy = (S, k, m) => {
      const vt = { c: k, v, tex: S.filter((t) => t.v).length === 1 && Frac.of(S.find((t) => t.v).c).eq(k) ? S.find((t) => t.v).tex : undefined };
      const out = []; if (!k.isZero()) out.push(vt); if (!m.isZero()) { if (conFirst(S)) out.unshift({ c: m, v: '' }); else out.push({ c: m, v: '' }); }
      return out;
    };
    // combine like terms on each side
    if (many(L) || many(R)) { L = tidy(L, a, b); R = tidy(R, c, d); push(sideTex(L), sideTex(R)); }
    // variable only on the right: write the equation the other way round
    if (a.isZero()) { [L, R] = [R, L]; [a, b, c, d] = [c, d, a, b]; push(sideTex(L), sideTex(R)); }
    // 1) move the variable term from the right to the left
    if (!c.isZero()) {
      const nl = [], nr = [];
      L.forEach((t) => { nl.push(t); if (t.v) nl.push({ c: c.neg(), v }); });
      R.forEach((t) => { if (t.v) { nr.push(Object.assign({}, t, { x: true })); nr.push({ c: c.neg(), v, x: true }); } else nr.push(t); });
      push(sideTex(nl), sideTex(nr));
      a = a.sub(c); c = F(0, 1);
      if (a.isZero()) return null; // no solution / identity: no steps
      const cf = conFirst(L);
      L = b.isZero() ? [{ c: a, v }] : cf ? [{ c: b, v: '' }, { c: a, v }] : [{ c: a, v }, { c: b, v: '' }];
      R = [{ c: d, v: '' }];
    }
    // 2) move the constant from the left to the right
    if (!b.isZero()) {
      const nl = [];
      L.forEach((t) => { if (t.v) nl.push(t); else { nl.push(Object.assign({}, t, { x: true })); nl.push({ c: b.neg(), v: '', x: true }); } });
      const nr = d.isZero() ? [{ c: b.neg(), v: '' }] : [{ c: d, v: '' }, { c: b.neg(), v: '' }];
      push(sideTex(nl), sideTex(nr));
      d = d.sub(b); b = F(0, 1);
      L = [{ c: a, v, tex: L.find((t) => t.v).tex }]; R = [{ c: d, v: '' }];
    }
    // 3) undo the coefficient
    if (!a.eq(1)) {
      const r = a.inv();
      if (a.isInt()) push(`\\frac{\\cancel{${a.tex()}}${v}}{\\cancel{${a.tex()}}}`, `\\frac{${d.tex()}}{${a.tex()}}`);
      else if (r.isInt() && L[0].tex && r.sign() > 0) push(`\\cancel{${r.tex()}}\\cdot\\frac{${v}}{\\cancel{${r.tex()}}}`, `${r.tex()}\\left(${d.tex()}\\right)`);
      else push(`\\cancel{${paren(r)}\\cdot ${paren(a)}}\\,${v}`, `${paren(r)}\\left(${d.tex()}\\right)`);
    }
    push(v, d.div(a).tex());
    return `\\begin{aligned}${rows.map(([l, r]) => `${l} &= ${r}`).join('\\\\ ')}\\end{aligned}`;
  };
  const steps = (v, L, R, qtex, extra) => { try { return WS.linSteps(v, L, R, [qrow(qtex)].concat(extra || [])); } catch (e) { return undefined; } };
  const K = (c, v = '', tex) => ({ c, v, tex });

  /* ---------------- One-step equations ---------------- */
  T({
    id: 'eq-one-step', title: 'One-Step Equations', instr: 'Solve each equation.',
    space: 'sm', cols: 3,
    subs: [{ id: 'add', label: 'Addition' }, { id: 'sub', label: 'Subtraction' }, { id: 'mul', label: 'Multiplication' }, { id: 'div', label: 'Division' }],
    opts: [{ id: 'nums', label: 'Numbers', choices: [{ v: 'auto', l: 'By difficulty' }, { v: 'int', l: 'Integers' }, { v: 'frac', l: 'Fractions' }, { v: 'dec', l: 'Decimals' }] }],
    gen({ d, sub, opts }) {
      const v = MU.pick(VARS);
      const kind = opts.nums === 'auto' ? MU.byDiff(d, 'int', 'int', MU.pick(['int', 'frac', 'dec'])) : opts.nums;
      const R = MU.byDiff(d, 12, 20, 30);
      const neg = d > 1;
      const rint = (lo = 1) => (neg ? MU.randIntNonZero(-R, R) : MU.randInt(lo, R));
      if (kind === 'frac') {
        const x = F(MU.randIntNonZero(-9, 9), MU.randInt(2, 8));
        const a = F(MU.randIntNonZero(-9, 9), MU.randInt(2, 8));
        const at = a.tex();
        switch (sub) {
          case 'add': { const q = `${v}${MU.signTerm(a)} = ${x.add(a).tex()}`; return { qtex: q, atex: sol(v, x), wrongTex: sols(v, x, [x.add(a.mul(2))]), steps: steps(v, [K(1, v), K(a)], [K(x.add(a))], q) }; }
          case 'sub': { const q = `${v}${MU.signTerm(a.neg())} = ${x.sub(a).tex()}`; return { qtex: q, atex: sol(v, x), wrongTex: sols(v, x, [x.sub(a.mul(2))]), steps: steps(v, [K(1, v), K(a.neg())], [K(x.sub(a))], q) }; }
          case 'mul': { const q = `${MU.coefTex(a, v)} = ${a.mul(x).tex()}`; return { qtex: q, atex: sol(v, x), wrongTex: sols(v, x, [a.mul(x).mul(a)]), steps: steps(v, [K(a, v)], [K(a.mul(x))], q) }; }
          default: { const k = MU.randIntNonZero(-9, 9); const q = `\\frac{${v}}{${k}} = ${x.tex()}`; return { qtex: q, atex: sol(v, x.mul(k)), wrongTex: sols(v, x.mul(k), [x.div(k)]), steps: steps(v, [K(F(1, k), v, `\\frac{${v}}{${Math.abs(k)}}`)], [K(x)], q) }; }
        }
        void at;
      }
      if (kind === 'dec') {
        const x = MU.randIntNonZero(-99, 99) / 10, a = MU.randIntNonZero(-99, 99) / 10;
        const D = (z) => MU.fmtDec(z, 4);
        switch (sub) {
          case 'add': return { qtex: `${v} ${a < 0 ? '-' : '+'} ${D(Math.abs(a))} = ${D(x + a)}`, atex: `${v} = ${D(x)}`, wrongTex: [D(x + 2 * a), D(-x), D(x + 1)].map((z) => `${v} = ${z}`) };
          case 'sub': return { qtex: `${v} ${a < 0 ? '+' : '-'} ${D(Math.abs(a))} = ${D(x - a)}`, atex: `${v} = ${D(x)}`, wrongTex: [D(x - 2 * a), D(-x), D(x + 1)].map((z) => `${v} = ${z}`) };
          case 'mul': return { qtex: `${MU.termsTex([[a, v]])} = ${D(a * x)}`, atex: `${v} = ${D(x)}`, wrongTex: [D(a * x * a), D(-x), D(x * 10)].map((z) => `${v} = ${z}`) };
          default: { const k = MU.randIntNonZero(-9, 9) / 10 || 0.5; return { qtex: `\\frac{${v}}{${D(k)}} = ${D(x)}`, atex: `${v} = ${D(x * k)}`, wrongTex: [D(x / k), D(-x * k), D(x * k * 10)].map((z) => `${v} = ${z}`) }; }
        }
      }
      const x = rint();
      switch (sub) {
        case 'add': { const a = rint(); const cf = MU.chance(0.3); const lhs = cf ? `${a} + ${v}` : `${v}${MU.signTerm(a)}`; const q = `${lhs.replace('+ -', '- ')} = ${x + a}`; return { qtex: q, atex: sol(v, x), wrongTex: sols(v, x, [x + 2 * a, -x]), steps: steps(v, cf ? [K(a), K(1, v)] : [K(1, v), K(a)], [K(x + a)], q) }; }
        case 'sub': { const a = MU.randInt(1, R); const q = `${v} - ${a} = ${x - a}`; return { qtex: q, atex: sol(v, x), wrongTex: sols(v, x, [x - 2 * a, -x]), steps: steps(v, [K(1, v), K(-a)], [K(x - a)], q) }; }
        case 'mul': { const a = neg ? MU.randIntNonZero(-12, 12) : MU.randInt(2, 12); const aa = Math.abs(a) === 1 ? a * MU.randInt(2, 9) : a; const q = `${MU.coefTex(aa, v)} = ${aa * x}`; return { qtex: q, atex: sol(v, x), wrongTex: sols(v, x, [aa * x * aa, aa * x - aa]), steps: steps(v, [K(aa, v)], [K(aa * x)], q) }; }
        default: { const a = neg ? MU.randIntNonZero(-12, 12) : MU.randInt(2, 12); const aa = Math.abs(a) === 1 ? 2 * a : a; const q = `\\frac{${v}}{${aa}} = ${x}`; return { qtex: q, atex: sol(v, x * aa), wrongTex: sols(v, x * aa, [sf(x, aa), -x * aa]), steps: steps(v, [K(F(1, aa), v, `\\frac{${v}}{${Math.abs(aa)}}`)], [K(x)], q) }; }
      }
    },
  });

  /* ---------------- Two-step equations ---------------- */
  T({
    id: 'eq-two-step', title: 'Two-Step Equations', instr: 'Solve each equation.',
    space: 'sm', cols: 3,
    gen({ d }) {
      const v = MU.pick(VARS);
      const R = MU.byDiff(d, 9, 12, 15);
      const x = d === 1 ? MU.randInt(-5, 12) : MU.randIntNonZero(-R, R);
      const a = d === 1 ? MU.randInt(2, 9) : MU.randIntNonZero(-12, 12) || 2;
      const A = Math.abs(a) === 1 ? a * 3 : a;
      const b = MU.randIntNonZero(-R * 2, R * 2);
      const form = MU.randInt(0, MU.byDiff(d, 1, 3, 5));
      switch (form) {
        case 0: { const q = `${MU.linTex(A, b, v)} = ${A * x + b}`; return { qtex: q, atex: sol(v, x), wrongTex: sols(v, x, [sf(A * x + 2 * b, A), sf(A * x + b, A) , sf(A * x, A).add(b)]), steps: steps(v, [K(A, v), K(b)], [K(A * x + b)], q) }; }
        case 1: { const k = MU.randInt(2, 9) * (d > 1 && MU.chance(0.3) ? -1 : 1); const X = x * k; const q = `\\frac{${v}}{${k}}${MU.signTerm(b)} = ${x + b}`; return { qtex: q, atex: sol(v, X), wrongTex: sols(v, X, [(x - b) * k, sf(x, k), (x + 2 * b) * k]), steps: steps(v, [K(F(1, k), v, `\\frac{${v}}{${Math.abs(k)}}`), K(b)], [K(x + b)], q) }; }
        case 2: { const k = MU.randInt(2, 9); const X = x * k - b; const q = `\\frac{${MU.linTex(1, b, v)}}{${k}} = ${x}`; return { qtex: q, atex: sol(v, X), wrongTex: sols(v, X, [x * k + b, sf(x, k).sub(b), x - b]), steps: steps(v, [K(1, v), K(b)], [K(x * k)], q, [[`\\cancel{${k}}\\cdot\\frac{${MU.linTex(1, b, v)}}{\\cancel{${k}}}`, `${k}${x < 0 ? `\\left(${x}\\right)` : `(${x})`}`], [MU.linTex(1, b, v), String(x * k)]]) }; }
        case 3: { const c = MU.randIntNonZero(-20, 20); const q = `${c} ${A < 0 ? '+' : '-'} ${Math.abs(A) === 1 ? '' : Math.abs(A)}${v} = ${c - A * x}`; return { qtex: q, atex: sol(v, x), wrongTex: sols(v, x, [-x, sf(c - A * x + c, A)]), steps: steps(v, [K(c), K(-A, v)], [K(c - A * x)], q) }; }
        case 4: { // fractional coefficient
          const k = MU.randInt(2, 6), n = MU.randIntNonZero(-5, 5); const co = F(n, k); const X = k * MU.randIntNonZero(-6, 6);
          const q = `${co.tex()}${v}${MU.signTerm(b)} = ${co.mul(X).add(b).tex()}`; return { qtex: q, atex: sol(v, X), wrongTex: sols(v, X, [co.mul(X).add(b).sub(b).mul(co), co.mul(X).add(2 * b).div(co)]), steps: steps(v, [K(co, v), K(b)], [K(co.mul(X).add(b))], q) };
        }
        default: { // solution is a fraction
          const B = MU.randIntNonZero(-20, 20), C = MU.randIntNonZero(-30, 30);
          const X = F(C - B, A);
          const q = `${MU.linTex(A, B, v)} = ${C}`; return { qtex: q, atex: sol(v, X), wrongTex: sols(v, X, [sf(C + B, A), sf(A, C - B)]), steps: steps(v, [K(A, v), K(B)], [K(C)], q) };
        }
      }
    },
  });

  /* ---------------- Multi-step / variables on both sides ---------------- */
  T({
    id: 'eq-multi-step', title: 'Multi-Step Equations', instr: 'Solve each equation.',
    space: 'md', cols: 2,
    subs: [{ id: 'both', label: 'Variables on both sides' }, { id: 'dist', label: 'Distributive property' }, { id: 'distboth', label: 'Distribute + both sides' }],
    opts: [{ id: 'special', label: 'Include no solution / all real numbers', type: 'check' }],
    gen({ d, sub, opts }) {
      const v = MU.pick(VARS);
      const R = MU.byDiff(d, 8, 10, 12);
      const x = MU.randIntNonZero(-R, R);
      const ri = () => MU.randIntNonZero(-R, R);
      if (opts.special && MU.chance(0.2)) {
        // a(x + b) = ax + c  -> no solution (c != ab) or identity
        const a = MU.randIntExcept(-9, 9, [0, 1, -1]), b = ri(), ident = MU.chance(0.5);
        const c = ident ? a * b : a * b + MU.randIntNonZero(-6, 6);
        return { qtex: `${a}(${MU.linTex(1, b, v)}) = ${MU.linTex(a, c, v)}`, a: ident ? 'All real numbers (identity)' : 'No solution', wrong: [ident ? 'No solution' : 'All real numbers (identity)', m(`${v} = 0`), m(`${v} = ${b}`)], key: `s${a}${b}${c}` };
      }
      if (sub === 'both') {
        let a = ri(), c = ri(); while (a === c) c = ri();
        const b = MU.randIntNonZero(-20, 20);
        const dd = (a - c) * x + b;
        const LT = MU.chance(0.5) ? [K(a, v), K(b)] : [K(b), K(a, v)];
        const RT = MU.chance(0.5) ? [K(c, v), K(dd)] : [K(dd), K(c, v)];
        const L = MU.termsTex(LT.map((t) => [t.c, t.v])), Rr = MU.termsTex(RT.map((t) => [t.c, t.v]));
        if (d === 3) { // extra like terms on one side
          const e = ri();
          const q = `${MU.termsTex([[a - e, v], [b, ''], [e, v]])} = ${Rr}`;
          return { qtex: q, atex: sol(v, x), wrongTex: sols(v, x, [sf(dd - b, a + c), sf(dd + b, a - c)]), steps: steps(v, [K(a - e, v), K(b), K(e, v)], RT, q) };
        }
        const q = `${L} = ${Rr}`;
        return { qtex: q, atex: sol(v, x), wrongTex: sols(v, x, [sf(dd - b, a + c), sf(dd + b, a - c)]), steps: steps(v, LT, RT, q) };
      }
      if (sub === 'dist') {
        const a = MU.randIntExcept(-9, 9, [0, 1, -1]), b = ri(), c = MU.randIntNonZero(-15, 15);
        const rhs = a * (x + b) + c;
        const useC = c && MU.chance(0.6);
        const q = useC ? `${a}(${MU.linTex(1, b, v)})${MU.signTerm(c)} = ${rhs}` : `${a}(${MU.linTex(1, b, v)}) = ${a * (x + b)}`;
        const ans = x;
        if (d === 3) {
          const k = MU.randIntExcept(-6, 6, [0, 1, -1]);
          const e = MU.randIntNonZero(-9, 9);
          const r2 = a * (k * x + b) + e * x;
          const q3 = `${a}(${MU.linTex(k, b, v)})${MU.signTerm(e, v)} = ${r2}`;
          const LT = [K(a * k, v), K(a * b), K(e, v)];
          return { qtex: q3, atex: sol(v, x), wrongTex: sols(v, x, [sf(r2 - b, a * k + e), sf(r2 - a * b, a * k)]), steps: steps(v, LT, [K(r2)], q3, [[sideTex(LT), String(r2)]]) };
        }
        const LT = useC ? [K(a, v), K(a * b), K(c)] : [K(a, v), K(a * b)];
        const RR = useC ? rhs : a * (x + b);
        return { qtex: q, atex: sol(v, ans), wrongTex: sols(v, ans, [sf(rhs - b, a), x + b, -x]), steps: steps(v, LT, [K(RR)], q, [[sideTex(LT), String(RR)]]) };
      }
      // distribute + both sides: a(x + b) = c(x + e) + f
      let a = MU.randIntExcept(-8, 8, [0]), c = MU.randIntExcept(-8, 8, [0]);
      while (a === c) c = MU.randIntExcept(-8, 8, [0]);
      const b = ri(), e = ri();
      const f = a * (x + b) - c * (x + e);
      const left = `${a === 1 ? '' : a === -1 ? '-' : a}(${MU.linTex(1, b, v)})`;
      const right = `${c === 1 ? '' : c === -1 ? '-' : c}(${MU.linTex(1, e, v)})${MU.signTerm(f)}`;
      const q = `${left} = ${right}`;
      const LT = [K(a, v), K(a * b)], RT = [K(c, v), K(c * e), K(f)];
      return { qtex: q, atex: sol(v, x), wrongTex: sols(v, x, [sf(f + c * e - a * b, a + c), sf(f, a - c)]), steps: steps(v, LT, RT, q, [[sideTex(LT), sideTex(RT)]]) };
    },
  });

  /* ---------------- Equations with fractions ---------------- */
  T({
    id: 'eq-fractions', title: 'Equations with Fractions', instr: 'Solve each equation.',
    space: 'md', cols: 2,
    gen({ d }) {
      const v = MU.pick(['x', 'x', 'n', 'y', 'k']);
      const form = MU.randInt(0, MU.byDiff(d, 1, 2, 3));
      if (form === 0) { // x/a + x/b = c
        const a = MU.randInt(2, 6), b = MU.randIntExcept(2, 8, [a]);
        const L = MU.lcm(a, b), x = L * MU.randIntNonZero(-4, 6);
        const rhs = F(x, a).add(F(x, b));
        return { qtex: `\\frac{${v}}{${a}} + \\frac{${v}}{${b}} = ${rhs.tex()}`, atex: sol(v, x), wrongTex: sols(v, x, [rhs.mul(a + b), rhs.mul(a * b)]) };
      }
      if (form === 1) { // (x + p)/a = (x + q)/b
        const a = MU.randInt(2, 7), b = MU.randIntExcept(2, 9, [a]);
        const p = MU.randIntNonZero(-9, 9), x = MU.randIntNonZero(-12, 12);
        // b(x + p) = a(x + q)  -> q = (b(x+p) - a x)/a must be integer: choose q then compute? build: pick q, solve x
        const q = MU.randIntNonZero(-9, 9);
        const X = F(a * q - b * p, b - a);
        void x;
        return { qtex: `\\frac{${MU.linTex(1, p, v)}}{${a}} = \\frac{${MU.linTex(1, q, v)}}{${b}}`, atex: sol(v, X), wrongTex: sols(v, X, [sf(b * q - a * p, b - a), sf(a * q - b * p, a - b).add(1)]) };
      }
      if (form === 2) { // (m/n)x + p = q with fraction constants
        const n = MU.randInt(2, 6), mm = MU.randIntNonZero(-7, 7);
        const co = F(mm, n), p = F(MU.randIntNonZero(-7, 7), MU.randInt(2, 6));
        const X = F(MU.randIntNonZero(-10, 10), 1).mul(n);
        const rhs = co.mul(X).add(p);
        return { qtex: `${MU.coefTex(co, v)}${MU.signTerm(p)} = ${rhs.tex()}`, atex: sol(v, X), wrongTex: sols(v, X, [rhs.add(p).div(co), rhs.sub(p).mul(co)]) };
      }
      // (x + a)/b - (x - c)/e = f  (integer answers)
      const b = MU.randInt(2, 5), e = MU.randIntExcept(2, 6, [b]);
      const a = MU.randIntNonZero(-6, 6), c = MU.randIntNonZero(-6, 6);
      const X = MU.randIntNonZero(-10, 10) * MU.lcm(b, e);
      const fv = F(X + a, b).sub(F(X - c, e));
      if (fv.isZero() || b === e) return { qtex: `\\frac{${MU.linTex(1, a, v)}}{${b}} = 2`, atex: sol(v, 2 * b - a), wrongTex: sols(v, 2 * b - a, [2 * b + a]) };
      return { qtex: `\\frac{${MU.linTex(1, a, v)}}{${b}} - \\frac{${MU.linTex(1, -c, v)}}{${e}} = ${fv.tex()}`, atex: sol(v, X), wrongTex: sols(v, X, [fv.mul(b * e), X + a]) };
    },
  });

  /* ---------------- Literal equations / formulas ---------------- */
  const LIT = [
    { f: 'A = lw', v: 'w', a: 'w = \\frac{A}{l}', w: ['w = A - l', 'w = Al', 'w = \\frac{l}{A}'] },
    { f: 'P = 2l + 2w', v: 'l', a: 'l = \\frac{P - 2w}{2}', w: ['l = P - w', 'l = \\frac{P}{2} - 2w', 'l = 2P - 2w'] },
    { f: 'y = mx + b', v: 'x', a: 'x = \\frac{y - b}{m}', w: ['x = \\frac{y}{m} - b', 'x = m(y - b)', 'x = \\frac{y + b}{m}'] },
    { f: 'y = mx + b', v: 'b', a: 'b = y - mx', w: ['b = y + mx', 'b = \\frac{y}{mx}', 'b = mx - y'] },
    { f: 'C = 2\\pi r', v: 'r', a: 'r = \\frac{C}{2\\pi}', w: ['r = 2\\pi C', 'r = C - 2\\pi', 'r = \\frac{2\\pi}{C}'] },
    { f: 'I = Prt', v: 'r', a: 'r = \\frac{I}{Pt}', w: ['r = IPt', 'r = \\frac{Pt}{I}', 'r = I - Pt'] },
    { f: 'A = \\frac{1}{2}bh', v: 'h', a: 'h = \\frac{2A}{b}', w: ['h = \\frac{A}{2b}', 'h = 2Ab', 'h = \\frac{b}{2A}'] },
    { f: 'V = lwh', v: 'h', a: 'h = \\frac{V}{lw}', w: ['h = Vlw', 'h = V - lw', 'h = \\frac{lw}{V}'] },
    { f: 'v = u + at', v: 'a', a: 'a = \\frac{v - u}{t}', w: ['a = \\frac{v}{t} - u', 'a = t(v - u)', 'a = \\frac{v + u}{t}'] },
    { f: 'ax + by = c', v: 'y', a: 'y = \\frac{c - ax}{b}', w: ['y = c - ax - b', 'y = \\frac{c + ax}{b}', 'y = \\frac{c}{b} - ax'] },
    { f: 'F = \\frac{9}{5}C + 32', v: 'C', a: 'C = \\frac{5}{9}(F - 32)', w: ['C = \\frac{9}{5}(F - 32)', 'C = \\frac{5}{9}F - 32', 'C = \\frac{5F - 32}{9}'] },
    { f: 'V = \\pi r^{2}h', v: 'h', a: 'h = \\frac{V}{\\pi r^{2}}', w: ['h = V\\pi r^{2}', 'h = \\frac{\\pi r^{2}}{V}', 'h = V - \\pi r^{2}'] },
    { f: 'A = \\frac{h(a + b)}{2}', v: 'h', a: 'h = \\frac{2A}{a + b}', w: ['h = \\frac{A}{2(a + b)}', 'h = 2A - a - b', 'h = \\frac{2A}{a} + b'] },
    { f: 'S = 2\\pi r^{2} + 2\\pi rh', v: 'h', a: 'h = \\frac{S - 2\\pi r^{2}}{2\\pi r}', w: ['h = \\frac{S}{2\\pi r} - 2\\pi r^{2}', 'h = S - 2\\pi r^{2} - 2\\pi r', 'h = \\frac{S + 2\\pi r^{2}}{2\\pi r}'] },
    { f: 'E = mc^{2}', v: 'm', a: 'm = \\frac{E}{c^{2}}', w: ['m = Ec^{2}', 'm = \\frac{c^{2}}{E}', 'm = E - c^{2}'] },
    { f: '3x - 2y = 12', v: 'y', a: 'y = \\frac{3}{2}x - 6', w: ['y = -\\frac{3}{2}x + 6', 'y = 3x - 12', 'y = \\frac{3}{2}x + 6'] },
    { f: 'A = P(1 + rt)', v: 't', a: 't = \\frac{A - P}{Pr}', w: ['t = \\frac{A}{Pr} - 1', 't = \\frac{A - P}{r}', 't = A - P - Pr'] },
    { f: 'd = \\frac{m}{V}', v: 'V', a: 'V = \\frac{m}{d}', w: ['V = md', 'V = \\frac{d}{m}', 'V = m - d'] },
  ];
  T({
    id: 'literal-eq', title: 'Literal Equations & Formulas', instr: 'Solve each equation for the indicated variable.',
    space: 'md', cols: 2,
    gen({ d }) {
      const pool = LIT.slice(0, MU.byDiff(d, 8, 13, LIT.length));
      const L = MU.pick(d === 3 ? LIT.slice(8) : pool);
      return { q: `${m(L.f)}, for ${m(L.v)}`, atex: L.a, wrongTex: L.w, key: L.f + L.v };
    },
  });

  /* ---------------- Inequalities ---------------- */
  const SYM = { '<': '<', '>': '>', '<=': '\\le', '>=': '\\ge' };
  const FLIP = { '<': '>', '>': '<', '<=': '>=', '>=': '<=' };
  function ineqLine(bound, op, blank) {
    const min = bound - 5, max = bound + 5;
    if (blank) return SVG.numberLine({ min, max });
    return SVG.numberLine({ min, max, rays: [{ from: bound, dir: op[0] === '>' ? 'right' : 'left', closed: op.length === 2 }] });
  }
  WS.ineqLine = ineqLine;
  T({
    id: 'inequalities', title: 'Solving Inequalities', instr: 'Solve each inequality and graph its solution.',
    space: 'md', cols: 2, mc: true,
    subs: [{ id: 'one', label: 'One-step' }, { id: 'two', label: 'Two-step' }, { id: 'multi', label: 'Multi-step' }],
    opts: [{ id: 'graph', label: 'Graph on number line', type: 'check', def: true }],
    gen({ d, sub, opts }) {
      const v = MU.pick(['x', 'x', 'n', 'a', 'k', 'p', 'r', 'v', 'm', 'b']);
      const ops = ['<', '>', '<=', '>='];
      let op = MU.pick(ops); // final op of the answer
      const x = MU.randIntNonZero(-8, 8);
      let qtex, flip = false;
      const R = MU.byDiff(d, 9, 12, 15);
      if (sub === 'one') {
        const kind = MU.randInt(0, 3);
        if (kind === 0) { const a = MU.randIntNonZero(-R, R); qtex = `${v}${MU.signTerm(a)} ${SYM[op]} ${x + a}`; }
        else if (kind === 1) { const a = MU.randIntNonZero(-R, R); qtex = `${x + a} ${SYM[FLIP[op]]} ${v}${MU.signTerm(a)}`; }
        else if (kind === 2) { const a = MU.randIntExcept(d === 1 ? 2 : -9, 9, [0, 1, -1]); flip = a < 0; qtex = `${a}${v} ${SYM[flip ? FLIP[op] : op]} ${a * x}`; }
        else { const a = MU.randIntExcept(d === 1 ? 2 : -9, 9, [0, 1, -1]); flip = a < 0; qtex = `\\frac{${v}}{${a}} ${SYM[flip ? FLIP[op] : op]} ${x}`; return finish(v, op, x * a, qtex, flip, opts); }
      } else if (sub === 'two') {
        const a = MU.randIntExcept(d === 1 ? 2 : -9, 9, [0, 1, -1]), b = MU.randIntNonZero(-R, R);
        flip = a < 0;
        if (MU.chance(0.5)) qtex = `${MU.linTex(a, b, v)} ${SYM[flip ? FLIP[op] : op]} ${a * x + b}`;
        else qtex = `${b} ${a < 0 ? '-' : '+'} ${Math.abs(a)}${v} ${SYM[flip ? FLIP[op] : op]} ${a * x + b}`;
      } else {
        // a(x + b) + c op e x + f  -> (a - e)x op f - ab - c
        let a = MU.randIntExcept(-6, 6, [0]), e = MU.randIntExcept(-6, 6, [0]);
        while (a === e) e = MU.randIntExcept(-6, 6, [0]);
        const b = MU.randIntNonZero(-8, 8), c = MU.randIntNonZero(-10, 10);
        const k = a - e;
        const f = k * x + a * b + c;
        flip = k < 0;
        qtex = `${a === 1 ? '' : a === -1 ? '-' : a}(${MU.linTex(1, b, v)})${MU.signTerm(c)} ${SYM[flip ? FLIP[op] : op]} ${MU.linTex(e, f, v)}`;
      }
      return finish(v, op, x, qtex, flip, opts);
    },
  });
  function finish(v, op, x, qtex, flip, opts) {
    const atex = `${v} ${SYM[op]} ${x}`;
    const wrongTex = [`${v} ${SYM[FLIP[op]]} ${x}`, `${v} ${SYM[op]} ${-x}`, `${v} ${SYM[FLIP[op]]} ${-x}`];
    const p = { qtex, atex, wrongTex };
    if (opts.graph) { p.fig = ineqLine(x, op, true); p.afig = ineqLine(x, op, false); p.afigReplaces = true; }
    void flip;
    return p;
  }

  T({
    id: 'compound-ineq', title: 'Compound Inequalities', instr: 'Solve each compound inequality and graph its solution.',
    space: 'md', cols: 2,
    gen({ d }) {
      const v = MU.pick(['x', 'n', 'a', 'k', 'p']);
      let lo = MU.randInt(-8, 2), hi = lo + MU.randInt(2, 7);
      const a = MU.byDiff(d, 1, MU.randIntExcept(2, 5, []), MU.randIntExcept(-5, 5, [0, 1, -1]));
      const b = MU.randIntNonZero(-9, 9);
      const isOr = MU.chance(0.4);
      const lc = MU.chance(0.5), hc = MU.chance(0.5);
      const expr = MU.linTex(a, b, v);
      let qtex, atex, rays, segs;
      if (!isOr) {
        let L = a * lo + b, H = a * hi + b;
        let lop = lc ? '\\le' : '<', hop = hc ? '\\le' : '<';
        if (a < 0) { qtex = `${H} ${hop} ${expr} ${lop} ${L}`; }
        else qtex = `${L} ${lop} ${expr} ${hop} ${H}`;
        atex = `${lo} ${lc ? '\\le' : '<'} ${v} ${hc ? '\\le' : '<'} ${hi}`;
        segs = [{ a: lo, b: hi, ca: lc, cb: hc }];
      } else {
        const L = a * lo + b, H = a * hi + b;
        // x < lo or x > hi
        const o1 = lc ? '\\le' : '<', o2 = hc ? '\\ge' : '>';
        if (a < 0) qtex = `${expr} ${o1.replace('le', 'ge').replace('<', '>')} ${L} \\text{ or } ${expr} ${o2.replace('ge', 'le').replace('>', '<')} ${H}`;
        else qtex = `${expr} ${o1} ${L} \\text{ or } ${expr} ${o2} ${H}`;
        atex = `${v} ${o1} ${lo} \\text{ or } ${v} ${o2} ${hi}`;
        rays = [{ from: lo, dir: 'left', closed: lc }, { from: hi, dir: 'right', closed: hc }];
      }
      const min = lo - 3, max = Math.max(hi + 3, min + 10);
      return {
        qtex: qtex.replace(/\+ -/g, '- '), atex, fig: SVG.numberLine({ min, max }), afig: SVG.numberLine({ min, max, rays: rays || [], segs: segs || [] }), afigReplaces: true,
        wrongTex: isOr ? [`${lo} < ${v} < ${hi}`, `${v} > ${lo} \\text{ or } ${v} < ${hi}`, `${v} < ${-hi} \\text{ or } ${v} > ${-lo}`] : [`${v} < ${lo} \\text{ or } ${v} > ${hi}`, `${-hi} < ${v} < ${-lo}`, `${lo + 1} < ${v} < ${hi + 1}`],
      };
    },
  });

  /* ---------------- Absolute value equations ---------------- */
  T({
    id: 'abs-value-eq', title: 'Absolute Value Equations', instr: 'Solve each equation.',
    space: 'md', cols: 2,
    gen({ d }) {
      const v = MU.pick(['x', 'n', 'a', 'k', 'p', 'm']);
      if (d > 1 && MU.chance(0.12)) {
        const c = MU.randInt(1, 9);
        const b = MU.randIntNonZero(-9, 9);
        return { qtex: `|${MU.linTex(1, b, v)}| = -${c}`, a: 'No solution', wrong: [m(`${v} = ${c - b}`), m(`${v} = ${-c - b}, ${c - b}`), m(`${v} = 0`)] };
      }
      const a = MU.byDiff(d, 1, MU.randInt(1, 5), MU.randIntExcept(-6, 6, [0]));
      const b = MU.randIntNonZero(-10, 10);
      const c = MU.randInt(1, 15);
      const outer = d === 3 ? MU.randInt(2, 4) : 1, add = d === 3 ? MU.randIntNonZero(-9, 9) : 0;
      const s1 = F(c - b, a), s2 = F(-c - b, a);
      const [lo, hi] = s1.valueOf() < s2.valueOf() ? [s1, s2] : [s2, s1];
      let q = `|${MU.linTex(a, b, v)}| = ${c}`;
      if (d === 3) q = `${outer}|${MU.linTex(a, b, v)}|${MU.signTerm(add)} = ${outer * c + add}`;
      return { qtex: q, atex: `${v} = ${lo.tex()},\\ ${hi.tex()}`, wrongTex: [`${v} = ${hi.tex()}`, `${v} = ${F(c + b, a).tex()},\\ ${F(-c + b, a).tex()}`, `${v} = ${lo.neg().tex()},\\ ${hi.neg().tex()}`] };
    },
  });

  /* ---------------- Equation word problems ---------------- */
  T({
    id: 'eq-word', title: 'Equation Word Problems', instr: 'Write an equation and solve each problem.',
    space: 'lg', cols: 1, mc: true,
    subs: [{ id: 'number', label: 'Number problems' }, { id: 'consec', label: 'Consecutive integers' }, { id: 'geo', label: 'Perimeter' }, { id: 'money', label: 'Money / cost' }, { id: 'age', label: 'Age problems' }],
    gen({ d, sub }) {
      const nm = MU.pick(WS.NAMES);
      if (sub === 'number') {
        const x = MU.randInt(2, 30), a = MU.randInt(2, 7), b = MU.randInt(1, 25);
        const more = MU.chance(0.5);
        const tot = more ? a * x + b : a * x - b;
        return { q: `${b} ${more ? 'more' : 'less'} than ${a} times a number is ${tot}. Find the number.`, atex: String(x), wrongTex: MU.numDistractors(x, [Math.round((tot + (more ? b : -b)) / a), tot - b]) };
      }
      if (sub === 'consec') {
        const k = MU.randInt(2, 3), kind = MU.pick(['', ' even', ' odd']);
        let n = MU.randInt(-10, 60);
        if (kind === ' even' && n % 2) n++;
        if (kind === ' odd' && n % 2 === 0) n++;
        const step = kind ? 2 : 1;
        const list = Array.from({ length: k }, (_, i) => n + i * step);
        const s = MU.sum(list);
        return { q: `The sum of ${k === 2 ? 'two' : 'three'} consecutive${kind} integers is ${s}. Find the integers.`, a: m(list.join(',\\ ')), wrong: [m(list.map((x) => x + step).join(',\\ ')), m(list.map((x) => x - step).join(',\\ ')), m(list.map((x) => x + 1).join(',\\ '))] };
      }
      if (sub === 'geo') {
        const w = MU.randInt(3, 20), more = MU.randInt(2, 15), k = d === 3 ? MU.randInt(2, 3) : 1;
        const L = k * w + more;
        const P = 2 * (L + w);
        const desc = k === 1 ? `${more} cm longer than its width` : `${more} cm more than ${k === 2 ? 'twice' : 'three times'} its width`;
        return { q: `The length of a rectangle is ${desc}. The perimeter is ${P} cm. Find the length and width.`, a: `length ${m(L + '\\text{ cm}')}, width ${m(w + '\\text{ cm}')}`, wrong: [`length ${m(L + 2 + '\\text{ cm}')}, width ${m(w - 2 + '\\text{ cm}')}`, `length ${m(w + '\\text{ cm}')}, width ${m(L + '\\text{ cm}')}`, `length ${m(P / 2 - more + '\\text{ cm}')}, width ${m(more + '\\text{ cm}')}`] };
      }
      if (sub === 'money') {
        const fee = MU.randInt(2, 12) * 5, rate = MU.randInt(3, 15), n = MU.randInt(2, 12);
        const tot = fee + rate * n;
        const what = MU.pick([['a gym', 'a sign-up fee', 'per class', 'classes'], ['a bike rental', 'a flat fee', 'per hour', 'hours'], ['a phone plan', 'a monthly fee', 'per GB of data', 'GB']]);
        return { q: `${nm} pays ${what[0]} ${m(MU.money(fee))} for ${what[1]} plus ${m(MU.money(rate))} ${what[2]}. The total bill is ${m(MU.money(tot))}. How many ${what[3]} were paid for?`, atex: String(n), wrongTex: MU.numDistractors(n, [Math.round(tot / rate), n + 2]) };
      }
      const k = MU.randInt(2, 4), kid = MU.randInt(3, 15), sum = kid + k * kid;
      const other = MU.pick(WS.NAMES.filter((x) => x !== nm));
      return { q: `${nm} is ${k} times as old as ${other}. The sum of their ages is ${sum}. How old is each person?`, a: `${nm}: ${m(k * kid)}, ${other}: ${m(kid)}`, wrong: [`${nm}: ${m(kid)}, ${other}: ${m(k * kid)}`, `${nm}: ${m(sum / 2)}, ${other}: ${m(sum / 2)}`, `${nm}: ${m(k * kid + k)}, ${other}: ${m(kid - 1)}`] };
    },
  });
})();
