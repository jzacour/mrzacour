/* =====================================================================
 * linear.js — slope, intercepts, graphing lines, equations of lines,
 * parallel/perpendicular, variation, tables & differences, patterns,
 * functions, systems (graph/substitution/elimination), word problems,
 * graphing linear inequalities.
 * ===================================================================== */
(function () {
  'use strict';
  const T = WS.topic, m = WS.m, F = MU.F, Frac = MU.Frac;
  const ft = (x) => Frac.of(x).tex();
  /** y = mx + b as LaTeX (m, b Frac/int). */
  const slopeInt = (mm, b) => `y = ${MU.linTex(Frac.of(mm), Frac.of(b), 'x')}`;
  /** Standard form Ax + By = C from slope m and intercept b (integers, A > 0). */
  function standardForm(mm, b) {
    mm = Frac.of(mm); b = Frac.of(b);
    // y = (p/q)x + (r/s)  ->  multiply by lcm(q, s): -p' x + L y = r'
    const L = MU.lcm(mm.d, b.d);
    let A = -mm.n * (L / mm.d), B = L, C = b.n * (L / b.d);
    if (A < 0 || (A === 0 && B < 0)) { A = -A; B = -B; C = -C; }
    const g = MU.gcdList([A, B, C]) || 1;
    A /= g; B /= g; C /= g;
    return { A, B, C, tex: `${MU.termsTex([[A, 'x'], [B, 'y']])} = ${C}` };
  }
  WS.slopeInt = slopeInt; WS.standardForm = standardForm;
  const slopeTex = (num, den) => (den === 0 ? '\\text{Undefined}' : F(num, den).tex());
  /** random lattice line that stays inside [-R, R] for plotting */
  function niceLine(d, R = 6) {
    const den = MU.pick(MU.byDiff(d, [1, 1, 2], [1, 2, 3], [1, 2, 3, 4, 5]));
    let num = MU.randIntNonZero(-4, 4);
    if (den > 1 && MU.gcd(num, den) !== 1) num = num > 0 ? 1 : -1;
    const b = MU.randInt(-R + 2, R - 2);
    return { m: F(num, den), b };
  }
  WS.niceLine = niceLine;
  /** two lattice points on y = mx + b within [-R, R] */
  function latticePts(L, R = 6) {
    const pts = [];
    for (let x = -R; x <= R; x++) {
      const y = L.m.mul(x).add(L.b);
      if (y.isInt() && Math.abs(y.valueOf()) <= R) pts.push([x, y.valueOf()]);
    }
    return pts;
  }

  /* ---------------- Slope ---------------- */
  T({
    id: 'slope', title: 'Finding Slope', instr: 'Find the slope of each line.',
    space: 'md', cols: 2,
    subs: [{ id: 'points', label: 'From two points' }, { id: 'graph', label: 'From a graph' }, { id: 'eqn', label: 'From an equation' }],
    gen({ d, sub }) {
      if (sub === 'points') {
        const R = MU.byDiff(d, 10, 15, 20);
        const x1 = MU.randInt(-R, R), y1 = MU.randInt(-R, R);
        let x2 = MU.randInt(-R, R), y2 = MU.randInt(-R, R);
        if (d < 3) { while (x2 === x1) x2 = MU.randInt(-R, R); while (y2 === y1) y2 = MU.randInt(-R, R); }
        else if (MU.chance(0.15)) { if (MU.chance(0.5)) x2 = x1; else y2 = y1; if (x1 === x2 && y1 === y2) y2 = y1 + 3; }
        const num = y2 - y1, den = x2 - x1;
        return {
          q: `${m(MU.ptTex(x1, y1))}, ${m(MU.ptTex(x2, y2))}`, atex: slopeTex(num, den),
          wrongTex: [den === 0 ? '0' : slopeTex(den, num || 1), den === 0 ? '1' : slopeTex(-num, den), slopeTex(y2 + y1, (x2 + x1) || 1), slopeTex(num, den + 1 || 2)],
        };
      }
      if (sub === 'graph') {
        let L, pts;
        do { L = niceLine(d, 5); pts = latticePts(L, 5); } while (pts.length < 2);
        if (d === 3 && MU.chance(0.15)) {
          const hz = MU.chance(0.5), c = MU.randInt(-4, 4);
          return { q: 'Find the slope of the line.', fig: SVG.grid({ min: -6, max: 6, lines: [hz ? { m: 0, b: c } : { x: c }] }), atex: hz ? '0' : '\\text{Undefined}', wrongTex: hz ? ['\\text{Undefined}', '1', String(c || 2)] : ['0', '1', String(c || 2)], key: 'g' + hz + c };
        }
        const p1 = pts[0], p2 = pts[pts.length - 1];
        return { q: 'Find the slope of the line.', fig: SVG.grid({ min: -6, max: 6, lines: [{ m: L.m.valueOf(), b: L.b }], points: [{ x: p1[0], y: p1[1] }, { x: p2[0], y: p2[1] }] }), atex: L.m.tex(), wrongTex: [L.m.neg().tex(), L.m.inv().tex(), L.m.inv().neg().tex(), String(L.b)], key: L.m.tex() + L.b };
      }
      // from equation
      const L = niceLine(d, 9);
      const form = MU.randInt(0, MU.byDiff(d, 0, 1, 2));
      if (form === 0) return { qtex: slopeInt(L.m, L.b), atex: L.m.tex(), wrongTex: [String(L.b), L.m.neg().tex(), L.m.inv().tex()] };
      const S = standardForm(L.m, L.b);
      if (form === 1) return { qtex: S.tex, atex: L.m.tex(), wrongTex: [F(S.A, S.B).tex(), F(S.B, S.A).tex(), F(S.C, S.B).tex()] };
      // rearranged: By = -Ax + C  or  y - k = m(x - h)
      const h = MU.randIntNonZero(-6, 6), k = L.m.mul(h).add(L.b);
      return { qtex: `y ${k.n < 0 ? '+' : '-'} ${k.abs().tex()} = ${L.m.eq(1) ? '' : L.m.eq(-1) ? '-' : L.m.tex()}(x ${h < 0 ? '+' : '-'} ${Math.abs(h)})`.replace(/y [+-] 0 =/, 'y ='), atex: L.m.tex(), wrongTex: [String(h), L.m.neg().tex(), k.tex()] };
    },
  });

  /* ---------------- Intercepts ---------------- */
  T({
    id: 'intercepts', title: 'x- and y-Intercepts', instr: 'Find the x- and y-intercepts of each line.',
    space: 'sm', cols: 2,
    gen({ d }) {
      let A = MU.randIntNonZero(-9, 9), B = MU.randIntNonZero(-9, 9);
      let xi, yi;
      if (d === 1) { xi = MU.randIntNonZero(-8, 8); yi = MU.randIntNonZero(-8, 8); const C = xi * yi; A = yi; B = xi; const g = MU.gcdList([A, B, C]); A /= g; B /= g; const CC = C / g; if (A < 0) { A = -A; B = -B; return out(A, B, -CC); } return out(A, B, CC); }
      const C = MU.randIntNonZero(-30, 30);
      if (A < 0) { A = -A; B = -B; }
      return out(A, B, d === 2 ? A * B * MU.randIntNonZero(-3, 3) : C);
      function out(A1, B1, C1) {
        const x0 = F(C1, A1), y0 = F(C1, B1);
        const form = d === 3 && MU.chance(0.4) ? `y = ${MU.linTex(F(-A1, B1), F(C1, B1), 'x')}` : `${MU.termsTex([[A1, 'x'], [B1, 'y']])} = ${C1}`;
        return { qtex: form, a: `x-int: ${m(`(${x0.tex()}, 0)`)}, y-int: ${m(`(0, ${y0.tex()})`)}`, wrong: [`x-int: ${m(`(${y0.tex()}, 0)`)}, y-int: ${m(`(0, ${x0.tex()})`)}`, `x-int: ${m(`(${x0.neg().tex()}, 0)`)}, y-int: ${m(`(0, ${y0.neg().tex()})`)}`, `x-int: ${m(`(${F(A1, C1).tex()}, 0)`)}, y-int: ${m(`(0, ${F(B1, C1).tex()})`)}`] };
      }
    },
  });

  /* ---------------- Graphing lines ---------------- */
  T({
    id: 'graph-line', title: 'Graphing Lines', instr: 'Sketch the graph of each line.',
    space: 'lg', cols: 2, mc: false,
    subs: [{ id: 'si', label: 'Slope-intercept form' }, { id: 'std', label: 'Standard form' }, { id: 'ps', label: 'Point-slope form' }, { id: 'hv', label: 'Horizontal & vertical' }],
    gen({ d, sub }) {
      const blank = SVG.grid({ min: -6, max: 6 });
      if (sub === 'hv') {
        const c = MU.randInt(-5, 5), hz = MU.chance(0.5);
        return { qtex: hz ? `y = ${c}` : `x = ${c}`, fig: blank, afig: SVG.grid({ min: -6, max: 6, lines: [hz ? { m: 0, b: c, cls: 'ans' } : { x: c, cls: 'ans' }] }), afigReplaces: true, a: '' , key: hz + 'c' + c };
      }
      const L = niceLine(d, 5);
      let qtex;
      if (sub === 'si') qtex = slopeInt(L.m, L.b);
      else if (sub === 'std') qtex = standardForm(L.m, L.b).tex;
      else {
        const pts = latticePts(L, 5); const [h, k] = MU.pick(pts.length ? pts : [[0, L.b]]);
        qtex = `y ${k < 0 ? '+' : '-'} ${Math.abs(k)} = ${L.m.eq(1) ? '' : L.m.eq(-1) ? '-' : L.m.tex()}(x ${h < 0 ? '+' : '-'} ${Math.abs(h)})`.replace(/y [+-] 0 =/, 'y =').replace(/\(x [+-] 0\)/, 'x');
      }
      return { qtex, fig: blank, afig: SVG.grid({ min: -6, max: 6, lines: [{ m: L.m.valueOf(), b: L.b, cls: 'ans' }] }), afigReplaces: true, a: '' };
    },
  });

  /* ---------------- Writing equations of lines ---------------- */
  function formatLine(mm, b, form) {
    if (form === 'std') return standardForm(mm, b).tex;
    return slopeInt(mm, b);
  }
  T({
    id: 'line-equation', title: 'Writing Linear Equations', instr: (o) => `Write the equation of each line in ${o.form === 'std' ? 'standard form' : 'slope-intercept form'}.`,
    space: 'md', cols: 2,
    subs: [{ id: 'mp', label: 'Given slope and a point' }, { id: 'pp', label: 'Given two points' }, { id: 'graph', label: 'From a graph' }, { id: 'mb', label: 'Given slope and y-intercept' }, { id: 'convert', label: 'Convert between forms' }],
    opts: [{ id: 'form', label: 'Answer form', choices: [{ v: 'si', l: 'Slope-intercept (y = mx + b)' }, { v: 'std', l: 'Standard (Ax + By = C)' }] }],
    gen({ d, sub, opts }) {
      const L = niceLine(d, 8);
      const A = (mm, b) => formatLine(mm, b, opts.form);
      const wr = (mm, b) => [A(mm.neg(), b), A(mm, -b || 1), A(mm.inv(), b)];
      if (sub === 'mb') return { q: `Slope ${m(L.m.tex())}, y-intercept ${m(L.b)}`, atex: A(L.m, L.b), wrongTex: wr(L.m, L.b) };
      if (sub === 'mp') {
        const x = MU.randIntNonZero(-6, 6); const y = L.m.mul(x).add(L.b);
        if (!y.isInt() && d < 3) return { q: `through ${m(MU.ptTex(0, L.b))}, slope ${m(L.m.tex())}`, atex: A(L.m, L.b), wrongTex: wr(L.m, L.b) };
        return { q: `through ${m(MU.ptTex(x, y))}, slope ${m(L.m.tex())}`, atex: A(L.m, L.b), wrongTex: [A(L.m, y.sub(L.m.mul(-x))), A(L.m.neg(), L.b), A(L.m, y)] };
      }
      if (sub === 'pp') {
        let x1 = MU.randInt(-6, 6), x2 = MU.randIntExcept(-6, 6, [x1]);
        if (d < 3) { // force integer y values
          x1 = L.m.d * MU.randInt(-2, 2); x2 = x1 + L.m.d * MU.randIntNonZero(-2, 2);
        }
        const y1 = L.m.mul(x1).add(L.b), y2 = L.m.mul(x2).add(L.b);
        return { q: `through ${m(MU.ptTex(x1, y1))} and ${m(MU.ptTex(x2, y2))}`, atex: A(L.m, L.b), wrongTex: wr(L.m, L.b) };
      }
      if (sub === 'graph') {
        let G, pts; do { G = niceLine(d, 5); pts = latticePts(G, 5); } while (pts.length < 2);
        return { q: 'Write the equation of the line.', fig: SVG.grid({ min: -6, max: 6, lines: [{ m: G.m.valueOf(), b: G.b }], points: [pts[0], pts[pts.length - 1]].map((p) => ({ x: p[0], y: p[1] })) }), atex: A(G.m, G.b), wrongTex: wr(G.m, G.b), key: G.m.tex() + G.b };
      }
      // convert
      const S = standardForm(L.m, L.b);
      if (opts.form === 'std') return { q: `Write ${m(slopeInt(L.m, L.b))} in standard form.`, atex: S.tex, wrongTex: [standardForm(L.m.neg(), L.b).tex, standardForm(L.m, -L.b || 1).tex, standardForm(L.m.inv(), L.b).tex] };
      return { q: `Write ${m(S.tex)} in slope-intercept form.`, atex: slopeInt(L.m, L.b), wrongTex: wr(L.m, L.b).map((x) => x) };
    },
  });

  /* ---------------- Parallel & perpendicular ---------------- */
  T({
    id: 'parallel-perp', title: 'Parallel & Perpendicular Lines', instr: 'Answer each question.',
    space: 'md', cols: 2,
    subs: [{ id: 'classify', label: 'Parallel, perpendicular, or neither' }, { id: 'par', label: 'Equation of a parallel line' }, { id: 'perp', label: 'Equation of a perpendicular line' }, { id: 'slopes', label: 'Parallel & perpendicular slopes' }],
    gen({ d, sub }) {
      const L = niceLine(d, 8);
      if (sub === 'slopes') {
        const asStd = d > 1 && MU.chance(0.5);
        const eq = asStd ? standardForm(L.m, L.b).tex : slopeInt(L.m, L.b);
        return { q: `Find the slopes of lines parallel and perpendicular to ${m(eq)}.`, a: `parallel: ${m(L.m.tex())}, perpendicular: ${m(L.m.inv().neg().tex())}`, wrong: [`parallel: ${m(L.m.inv().neg().tex())}, perpendicular: ${m(L.m.tex())}`, `parallel: ${m(L.m.tex())}, perpendicular: ${m(L.m.inv().tex())}`, `parallel: ${m(L.m.tex())}, perpendicular: ${m(L.m.neg().tex())}`] };
      }
      if (sub === 'classify') {
        const kind = MU.pick(['parallel', 'perpendicular', 'neither']);
        let m2 = kind === 'parallel' ? L.m : kind === 'perpendicular' ? L.m.inv().neg() : L.m.add(MU.pick([1, -1, F(1, 2)]));
        if (kind === 'neither' && m2.eq(L.m.inv().neg())) m2 = m2.add(1);
        const b2 = MU.randIntExcept(-8, 8, [L.b]);
        const e1 = d > 1 && MU.chance(0.5) ? standardForm(L.m, L.b).tex : slopeInt(L.m, L.b);
        const e2 = d > 1 && MU.chance(0.5) ? standardForm(m2, b2).tex : slopeInt(m2, b2);
        return { q: `${m(e1)} &nbsp;and&nbsp; ${m(e2)}`, a: kind[0].toUpperCase() + kind.slice(1), wrong: ['Parallel', 'Perpendicular', 'Neither', 'Same line'].filter((x) => x.toLowerCase() !== kind) };
      }
      const mm = sub === 'par' ? L.m : L.m.inv().neg();
      let x = MU.randIntNonZero(-6, 6); if (mm.d > 1) x = mm.d * MU.randIntNonZero(-2, 2);
      const y = MU.randInt(-8, 8);
      const b = F(y).sub(mm.mul(x));
      const e1 = d > 1 && MU.chance(0.5) ? standardForm(L.m, L.b).tex : slopeInt(L.m, L.b);
      return { q: `Through ${m(MU.ptTex(x, y))}, ${sub === 'par' ? 'parallel' : 'perpendicular'} to ${m(e1)}`, atex: slopeInt(mm, b), wrongTex: [slopeInt(sub === 'par' ? L.m.inv().neg() : L.m, b), slopeInt(mm, L.b), slopeInt(mm, F(y).add(mm.mul(x)))] };
    },
  });

  /* ---------------- Direct, partial & inverse variation ---------------- */
  T({
    id: 'variation', title: 'Direct, Partial & Inverse Variation', instr: 'Solve each problem.',
    space: 'md', cols: 2,
    subs: [{ id: 'direct', label: 'Direct variation' }, { id: 'partial', label: 'Partial variation' }, { id: 'inverse', label: 'Inverse variation' }, { id: 'identify', label: 'Identify from a table' }],
    gen({ d, sub }) {
      if (sub === 'direct') {
        const k = d === 3 ? F(MU.randInt(1, 9), MU.randInt(2, 4)) : F(MU.randInt(2, 9));
        const x1 = k.d * MU.randInt(1, 6), x2 = k.d * MU.randIntExcept(1, 12, [x1 / k.d]);
        return { q: `${m('y')} varies directly with ${m('x')}. If ${m(`y = ${k.mul(x1).tex()}`)} when ${m(`x = ${x1}`)}, find ${m('y')} when ${m(`x = ${x2}`)}.`, atex: `y = ${k.mul(x2).tex()}`, wrongTex: [`y = ${k.mul(x1).add(x2 - x1).tex()}`, `y = ${F(x2).div(k).tex()}`, `y = ${k.mul(x2).add(k).tex()}`] };
      }
      if (sub === 'inverse') {
        const k = MU.pick([12, 24, 36, 48, 60, 72, 30, 18, 20, 40]);
        const ds = MU.divisors(k).filter((x) => x > 1 && x < k);
        const x1 = MU.pick(ds), x2 = MU.pick(ds.filter((x) => x !== x1));
        return { q: `${m('y')} varies inversely with ${m('x')}. If ${m(`y = ${k / x1}`)} when ${m(`x = ${x1}`)}, find ${m('y')} when ${m(`x = ${x2}`)}.`, atex: `y = ${k / x2}`, wrongTex: [`y = ${F(k / x1 * x2, x1).tex()}`, `y = ${k}`, `y = ${k / x2 + 1}`] };
      }
      if (sub === 'partial') {
        const fixed = MU.randInt(2, 20) * 5, rate = MU.randInt(2, 15) + (d === 3 ? 0.5 : 0);
        const ctx = MU.pick([['A taxi charges', 'plus', 'per km', 'C', 'd', 'km'], ['A plumber charges', 'plus', 'per hour', 'C', 't', 'hours'], ['A hall rental costs', 'plus', 'per guest', 'C', 'n', 'guests']]);
        const n = MU.randInt(3, 20);
        return { q: `${ctx[0]} ${m(MU.money(fixed))} ${ctx[1]} ${m(MU.money(rate))} ${ctx[2]}. Write an equation for the cost ${m(ctx[3])} in terms of ${m(ctx[4])}, then find the cost for ${n} ${ctx[5]}.`, a: `${m(`${ctx[3]} = ${MU.fmtDec(rate)}${ctx[4]} + ${fixed}`)}; ${m(MU.money(fixed + rate * n))}`, wrong: [`${m(`${ctx[3]} = ${fixed}${ctx[4]} + ${MU.fmtDec(rate)}`)}; ${m(MU.money(fixed * n + rate))}`, `${m(`${ctx[3]} = ${MU.fmtDec(rate)}${ctx[4]}`)}; ${m(MU.money(rate * n))}`, `${m(`${ctx[3]} = ${MU.fmtDec(rate + fixed)}${ctx[4]}`)}; ${m(MU.money((fixed + rate) * n))}`] };
      }
      // identify direct / partial / neither from a table
      const kind = MU.pick(['Direct variation', 'Partial variation', 'Non-linear']);
      const mm = MU.randIntNonZero(-5, 6), b = kind === 'Direct variation' ? 0 : MU.randIntNonZero(-9, 9);
      const xs = [0, 1, 2, 3, 4].map((x) => x + (MU.chance(0.3) ? 1 : 0));
      const xs2 = [0, 1, 2, 3, 4];
      void xs;
      const ys = xs2.map((x) => (kind === 'Non-linear' ? x * x + mm * x + b : mm * x + b));
      const eq = kind === 'Non-linear' ? '' : ` ; ${m(`y = ${MU.linTex(mm, b, 'x')}`)}`;
      return { q: 'Is the relation a direct variation, a partial variation, or non-linear? If linear, write the equation.', fig: SVG.table(null, [['$x$'].concat(xs2.map(String)), ['$y$'].concat(ys.map(String))]), a: kind + eq, noMC: true, key: ys.join(',') };
    },
  });

  /* ---------------- Tables of values & finite differences ---------------- */
  T({
    id: 'table-of-values', title: 'Tables of Values & Differences', instr: 'Answer each question.',
    space: 'md', cols: 2,
    subs: [{ id: 'complete', label: 'Complete a table' }, { id: 'diff', label: 'Linear / quadratic / neither (differences)' }, { id: 'rule', label: 'Find the equation from a table' }],
    gen({ d, sub }) {
      const xs = [-2, -1, 0, 1, 2];
      if (sub === 'complete') {
        const L = niceLine(d === 3 ? 2 : 1, 9);
        const quad = d === 3 && MU.chance(0.5);
        const a = MU.randIntNonZero(-2, 2), c = MU.randInt(-5, 5);
        const f = (x) => (quad ? a * x * x + c : L.m.mul(x).add(L.b));
        const eq = quad ? `y = ${MU.polyTex([a, 0, c])}` : slopeInt(L.m, L.b);
        return { q: `Complete the table for ${m(eq)}.`, fig: SVG.table(null, [['$x$'].concat(xs.map(String)), ['$y$'].concat(xs.map(() => '&nbsp;&nbsp;&nbsp;&nbsp;'))]), a: m(xs.map((x) => `(${x}, ${ft(f(x))})`).join(',\\ ')), noMC: true };
      }
      if (sub === 'diff') {
        const kind = MU.pick(['Linear', 'Quadratic', 'Neither']);
        const x0 = MU.randInt(-2, 1), X = [0, 1, 2, 3, 4].map((i) => x0 + i);
        const a = MU.randIntNonZero(-3, 3), b = MU.randInt(-5, 5), c = MU.randInt(-6, 6);
        const ys = X.map((x) => (kind === 'Linear' ? b * x + c + (b === 0 ? x : 0) : kind === 'Quadratic' ? a * x * x + b * x + c : Math.pow(2, x - x0 + 1) + c));
        const fd = ys.slice(1).map((y, i) => y - ys[i]);
        const sd = fd.slice(1).map((y, i) => y - fd[i]);
        return { q: 'Use finite differences to decide if the relation is linear, quadratic, or neither.', fig: SVG.table(null, [['$x$'].concat(X.map(String)), ['$y$'].concat(ys.map(String))]), a: `${kind} (1st diff: ${m(fd.join(', '))}; 2nd diff: ${m(sd.join(', '))})`, wrong: ['Linear', 'Quadratic', 'Neither'].filter((k) => k !== kind).map((k) => k), noMC: true, key: ys.join(',') };
      }
      const L = niceLine(Math.min(d, 2), 9);
      const step = MU.pick(d === 1 ? [1] : [1, 2]);
      const X = [0, 1, 2, 3, 4].map((i) => i * step + (d === 3 ? MU.randInt(-2, 2) : 0));
      return { q: 'Write an equation for the relation.', fig: SVG.table(null, [['$x$'].concat(X.map(String)), ['$y$'].concat(X.map((x) => ft(L.m.mul(x).add(L.b))))]), atex: slopeInt(L.m, L.b), wrongTex: [slopeInt(L.b || 1, L.m), slopeInt(L.m.neg(), L.b), slopeInt(L.m, L.b + 1)] };
    },
  });

  /* ---------------- Linear growing patterns ---------------- */
  T({
    id: 'patterns', title: 'Linear Patterns & Sequences', instr: 'Answer each question about the pattern.',
    space: 'sm', cols: 2,
    subs: [{ id: 'next', label: 'Next terms' }, { id: 'rule', label: 'General term (nth term)' }, { id: 'term', label: 'Find a specific term' }, { id: 'which', label: 'Which term number?' }],
    gen({ d, sub }) {
      const diff = MU.randIntNonZero(MU.byDiff(d, 2, -9, -15), MU.byDiff(d, 9, 9, 15));
      const t1 = MU.randInt(-10, 20);
      const seq = [0, 1, 2, 3].map((i) => t1 + i * diff);
      const b = t1 - diff;
      const rule = `t_{n} = ${MU.linTex(diff, b, 'n')}`;
      const show = m(seq.join(',\\ ') + ',\\ \\ldots');
      if (sub === 'next') return { q: `Find the next two terms: ${show}`, atex: `${t1 + 4 * diff},\\ ${t1 + 5 * diff}`, wrongTex: [`${t1 + 5 * diff},\\ ${t1 + 6 * diff}`, `${t1 + 4 * diff + 1},\\ ${t1 + 5 * diff + 2}`, `${t1 + 3 * diff - diff},\\ ${t1 + 2 * diff}`] };
      if (sub === 'rule') return { q: `Write the general term: ${show}`, atex: rule, wrongTex: [`t_{n} = ${MU.linTex(diff, t1, 'n')}`, `t_{n} = ${MU.linTex(t1, diff, 'n')}`, `t_{n} = ${MU.linTex(-diff, b, 'n')}`] };
      const n = MU.randInt(10, MU.byDiff(d, 25, 50, 100));
      const tn = diff * n + b;
      if (sub === 'term') return { q: `Find the ${MU.ordinal(n)} term: ${show}`, atex: String(tn), wrongTex: MU.numDistractors(tn, [diff * n + t1, diff * n, t1 * n]) };
      return { q: `Which term number is ${m(tn)} in the sequence ${show}`, atex: `\\text{term } ${n}`, wrongTex: [`\\text{term } ${n + 1}`, `\\text{term } ${n - 1}`, `\\text{term } ${Math.round(tn / diff)}`.replace(`term } ${n}`, `term } ${n + 2}`)] };
    },
  });

  /* ---------------- Functions ---------------- */
  T({
    id: 'functions', title: 'Functions & Function Notation', instr: 'Answer each question.',
    space: 'sm', cols: 2,
    subs: [{ id: 'eval', label: 'Evaluate f(x)' }, { id: 'isfunc', label: 'Is it a function?' }, { id: 'domain', label: 'Domain & range' }, { id: 'solve', label: 'Solve f(x) = k' }],
    gen({ d, sub }) {
      const f = MU.pick(['f', 'g', 'h']);
      if (sub === 'eval') {
        const a = MU.randIntNonZero(-5, 5), b = MU.randIntNonZero(-9, 9), c = MU.randInt(-9, 9);
        const x = MU.randIntNonZero(-5, 5);
        const quad = d >= 2 && MU.chance(0.5);
        const expr = quad ? MU.polyTex([a, b, c]) : MU.linTex(a, b);
        const val = quad ? a * x * x + b * x + c : a * x + b;
        if (d === 3 && MU.chance(0.4)) { // f(expression)
          const k = MU.randIntNonZero(-4, 4);
          const res = quad ? MU.polyTex([a, 2 * a * k + b, a * k * k + b * k + c]) : MU.linTex(a, a * k + b);
          return { qtex: `${f}(x) = ${expr};\\ \\text{find } ${f}(${MU.linTex(1, k, 'x')})`, atex: res, wrongTex: [quad ? MU.polyTex([a, b, a * k * k + c]) : MU.linTex(a, k + b), MU.linTex(a, b) + MU.signTerm(k), quad ? MU.polyTex([a, b + k, c]) : MU.linTex(a + k, b)] };
        }
        return { qtex: `${f}(x) = ${expr};\\ \\text{find } ${f}(${x})`, atex: String(val), wrongTex: MU.numDistractors(val, [quad ? -a * x * x + b * x + c : a * x - b, quad ? a * x * 2 + b * x + c : a + x + b]) };
      }
      if (sub === 'solve') {
        const a = MU.randIntExcept(-6, 6, [0, 1]), b = MU.randIntNonZero(-9, 9), x = MU.randIntNonZero(-8, 8);
        return { qtex: `${f}(x) = ${MU.linTex(a, b)};\\ \\text{find } x \\text{ when } ${f}(x) = ${a * x + b}`, atex: `x = ${x}`, wrongTex: [`x = ${a * (a * x + b) + b}`, `x = ${-x}`, `x = ${ft(F(a * x + 2 * b, a))}`] };
      }
      // relations as ordered pairs
      const n = MU.byDiff(d, 4, 5, 5);
      const xs = MU.pickN(MU.range(-6, 8), n);
      const isF = MU.chance(0.5);
      if (!isF) xs[n - 1] = xs[0];
      const pairs = xs.map((x) => [x, MU.randInt(-6, 9)]);
      if (!isF && pairs[n - 1][1] === pairs[0][1]) pairs[n - 1][1] = pairs[0][1] + 2;
      const rel = `\\{${pairs.map((p) => `(${p[0]}, ${p[1]})`).join(',\\ ')}\\}`;
      if (sub === 'isfunc') return { qtex: rel, a: isF ? 'Function' : 'Not a function', wrong: [isF ? 'Not a function' : 'Function', 'Cannot be determined', 'Function and one-to-one'].filter((w) => !(isF && w.startsWith('Function and'))).concat(['Neither']), noMC: true };
      const dom = [...new Set(pairs.map((p) => p[0]))].sort((a, b) => a - b), ran = [...new Set(pairs.map((p) => p[1]))].sort((a, b) => a - b);
      return { qtex: rel, a: `D: ${m(`\\{${dom.join(', ')}\\}`)} &nbsp; R: ${m(`\\{${ran.join(', ')}\\}`)}`, wrong: [`D: ${m(`\\{${ran.join(', ')}\\}`)} &nbsp; R: ${m(`\\{${dom.join(', ')}\\}`)}`, `D: ${m(`\\{${dom.slice(1).join(', ')}\\}`)} &nbsp; R: ${m(`\\{${ran.join(', ')}\\}`)}`, `D: ${m(`\\{${dom.join(', ')}\\}`)} &nbsp; R: ${m(`\\{${ran.slice(0, -1).join(', ')}\\}`)}`] };
    },
  });

  /* ---------------- Systems of equations ---------------- */
  function sysPair(d, intCoef = true) {
    const x = MU.randInt(-MU.byDiff(d, 5, 8, 10), MU.byDiff(d, 5, 8, 10)), y = MU.randInt(-MU.byDiff(d, 5, 8, 10), MU.byDiff(d, 5, 8, 10));
    let a1, b1, a2, b2;
    do {
      a1 = MU.randIntNonZero(-MU.byDiff(d, 3, 6, 9), MU.byDiff(d, 5, 6, 9)); b1 = MU.randIntNonZero(-6, 6);
      a2 = MU.randIntNonZero(-6, 6); b2 = MU.randIntNonZero(-MU.byDiff(d, 3, 6, 9), MU.byDiff(d, 5, 6, 9));
    } while (a1 * b2 - a2 * b1 === 0);
    void intCoef;
    return { x, y, a1, b1, c1: a1 * x + b1 * y, a2, b2, c2: a2 * x + b2 * y };
  }
  const stdEq = (a, b, c) => `${MU.termsTex([[a, 'x'], [b, 'y']])} = ${c}`;
  const sysTex = (e1, e2) => `\\begin{cases} ${e1} \\\\ ${e2} \\end{cases}`;
  const solTex = (x, y) => `(${ft(x)}, ${ft(y)})`;
  T({
    id: 'systems', title: 'Systems of Equations', instr: (o) => 'Solve each system' + ({ graph: ' by graphing.', sub: ' by substitution.', elim: ' by elimination.' }[o.method] || '.'),
    space: 'md', cols: 2,
    opts: [{ id: 'method', label: 'Method', choices: [{ v: 'any', l: 'Any method' }, { v: 'graph', l: 'Graphing' }, { v: 'sub', l: 'Substitution' }, { v: 'elim', l: 'Elimination' }] }, { id: 'special', label: 'Include no solution / infinite', type: 'check' }],
    gen({ d, opts }) {
      const method = opts.method;
      if (opts.special && MU.chance(0.2)) {
        const a = MU.randIntNonZero(-5, 5), b = MU.randIntNonZero(-5, 5), c = MU.randInt(-10, 10), k = MU.randIntExcept(-3, 3, [0, 1]);
        const inf = MU.chance(0.5);
        const c2 = inf ? c * k : c * k + MU.randIntNonZero(-5, 5);
        return { qtex: sysTex(stdEq(a, b, c), stdEq(a * k, b * k, c2)), a: inf ? 'Infinitely many solutions' : 'No solution', wrong: [inf ? 'No solution' : 'Infinitely many solutions', m('(0, 0)'), m(`(${c}, ${c2})`)], key: `sp${a}${b}${c}${k}${c2}` };
      }
      if (method === 'graph') {
        // two nice lines through a lattice point in [-5, 5]
        const x = MU.randInt(-4, 4), y = MU.randInt(-4, 4);
        let m1, m2;
        do { m1 = F(MU.randIntNonZero(-3, 3), MU.pick([1, 1, 2])); m2 = F(MU.randIntNonZero(-3, 3), MU.pick([1, 1, 2, 3])); } while (m1.eq(m2));
        const b1 = F(y).sub(m1.mul(x)), b2 = F(y).sub(m2.mul(x));
        if (!b1.isInt() || !b2.isInt() || Math.abs(b1.valueOf()) > 6 || Math.abs(b2.valueOf()) > 6) return this.gen({ d, opts });
        return { qtex: sysTex(slopeInt(m1, b1), slopeInt(m2, b2)), fig: SVG.grid({ min: -6, max: 6 }), afig: SVG.grid({ min: -6, max: 6, lines: [{ m: m1.valueOf(), b: b1.valueOf(), cls: 'ans' }, { m: m2.valueOf(), b: b2.valueOf(), cls: 'ans' }], points: [{ x, y, cls: 'ans' }] }), afigReplaces: true, atex: solTex(x, y), wrongTex: [solTex(y, x), solTex(-x, y), solTex(x, -y)] };
      }
      const S = sysPair(d);
      if (method === 'sub' || (method === 'any' && MU.chance(0.4))) {
        // one equation solved for a variable: y = mx + c
        const mm = MU.randIntNonZero(-5, 5), c = S.y - mm * S.x;
        let e1b = `y = ${MU.linTex(mm, c)}`;
        if (MU.chance(0.5)) { const k = MU.randIntNonZero(-5, 5), c2 = S.x - k * S.y; e1b = `x = ${MU.linTex(k, c2, 'y')}`; }
        return { qtex: sysTex(e1b, stdEq(S.a2, S.b2, S.c2)), atex: solTex(S.x, S.y), wrongTex: [solTex(S.y, S.x), solTex(-S.x, S.y), solTex(S.x, -S.y)] };
      }
      return { qtex: sysTex(stdEq(S.a1, S.b1, S.c1), stdEq(S.a2, S.b2, S.c2)), atex: solTex(S.x, S.y), wrongTex: [solTex(S.y, S.x), solTex(-S.x, S.y), solTex(S.x, -S.y)] };
    },
  });

  T({
    id: 'systems-word', title: 'Systems Word Problems', instr: 'Write a system of equations and solve each problem.',
    space: 'lg', cols: 1,
    subs: [{ id: 'tickets', label: 'Tickets / items' }, { id: 'numbers', label: 'Two numbers' }, { id: 'coins', label: 'Coins' }, { id: 'mixture', label: 'Mixtures' }, { id: 'plans', label: 'Comparing plans' }],
    gen({ d, sub }) {
      const nm = MU.pick(WS.NAMES);
      if (sub === 'tickets') {
        const pa = MU.randInt(8, 20), pc = MU.randInt(3, pa - 2), a = MU.randInt(20, 200), c = MU.randInt(20, 200);
        return { q: `A school play sold ${a + c} tickets. Adult tickets cost ${m(MU.money(pa))} and student tickets cost ${m(MU.money(pc))}. Total sales were ${m(MU.money(pa * a + pc * c))}. How many of each ticket were sold?`, a: `${m(a)} adult, ${m(c)} student`, wrong: [`${m(c)} adult, ${m(a)} student`, `${m(a + 5)} adult, ${m(c - 5)} student`, `${m(Math.round((a + c) / 2))} adult, ${m((a + c) - Math.round((a + c) / 2))} student`] };
      }
      if (sub === 'numbers') {
        const x = MU.randInt(5, 60), y = MU.randInt(1, x - 1);
        return { q: `The sum of two numbers is ${x + y} and their difference is ${x - y}. Find the numbers.`, a: m(`${x},\\ ${y}`), wrong: [m(`${x + 1},\\ ${y - 1}`), m(`${x + y},\\ ${x - y}`), m(`${x - 2},\\ ${y + 2}`)] };
      }
      if (sub === 'coins') {
        const q = MU.randInt(3, 30), dm = MU.randInt(3, 30);
        return { q: `${nm} has ${q + dm} coins, all quarters and dimes, worth ${m(MU.money(0.25 * q + 0.1 * dm))}. How many of each coin are there?`, a: `${m(q)} quarters, ${m(dm)} dimes`, wrong: [`${m(dm)} quarters, ${m(q)} dimes`, `${m(q + 2)} quarters, ${m(dm - 2)} dimes`, `${m(q - 1)} quarters, ${m(dm + 1)} dimes`] };
      }
      if (sub === 'mixture') {
        const p1 = MU.pick([10, 20, 30]), p2 = MU.pick([50, 60, 70, 80]), x = MU.randInt(1, 10) * 5, y = MU.randInt(1, 10) * 5;
        const pc = (p1 * x + p2 * y) / (x + y);
        if (!Number.isInteger(pc * 10)) return this.gen({ d, sub: 'numbers' });
        return { q: `How many litres of a ${p1}% acid solution and a ${p2}% acid solution must be mixed to make ${x + y} L of a ${MU.fmtDec(pc, 1)}% solution?`, a: `${m(x + '\\text{ L}')} of ${p1}%, ${m(y + '\\text{ L}')} of ${p2}%`, wrong: [`${m(y + '\\text{ L}')} of ${p1}%, ${m(x + '\\text{ L}')} of ${p2}%`, `${m((x + y) / 2 + '\\text{ L}')} of each`, `${m(x + 5 + '\\text{ L}')} of ${p1}%, ${m(y - 5 + '\\text{ L}')} of ${p2}%`] };
      }
      const f1 = MU.randInt(1, 6) * 5, r1 = MU.randInt(8, 15), r2 = MU.randInt(2, r1 - 2), n = MU.randInt(3, 15);
      const f2 = f1 + (r1 - r2) * n;
      return { q: `Gym A charges ${m(MU.money(f1))} to join plus ${m(MU.money(r1))} per month. Gym B charges ${m(MU.money(f2))} to join plus ${m(MU.money(r2))} per month. After how many months is the total cost the same? What is that cost?`, a: `${m(n)} months, ${m(MU.money(f1 + r1 * n))}`, wrong: [`${m(n + 1)} months, ${m(MU.money(f1 + r1 * (n + 1)))}`, `${m(n - 1)} months, ${m(MU.money(f1 + r1 * (n - 1)))}`, `${m(n)} months, ${m(MU.money(f2 + r1 * n))}`] };
    },
  });

  /* ---------------- Graphing linear inequalities (2 variables) ---------------- */
  T({
    id: 'linear-ineq-graph', title: 'Graphing Linear Inequalities', instr: 'Sketch the graph of each linear inequality.',
    space: 'lg', cols: 2, mc: false,
    gen({ d }) {
      const L = niceLine(d, 5);
      const op = MU.pick(['<', '>', '\\le', '\\ge']);
      const above = op === '>' || op === '\\ge';
      const dash = op === '<' || op === '>';
      const vert = d === 3 && MU.chance(0.15);
      if (vert) {
        const c = MU.randInt(-4, 4);
        const right = MU.chance(0.5);
        return { qtex: `x ${right ? (dash ? '>' : '\\ge') : (dash ? '<' : '\\le')} ${c}`, fig: SVG.grid({ min: -6, max: 6 }), afig: SVG.grid({ min: -6, max: 6, lines: [{ x: c, cls: 'ans', dash }], shades: [{ x: c, right }] }), afigReplaces: true, a: '', key: 'v' + c + right };
      }
      return { qtex: `y ${op} ${MU.linTex(L.m, L.b)}`, fig: SVG.grid({ min: -6, max: 6 }), afig: SVG.grid({ min: -6, max: 6, lines: [{ m: L.m.valueOf(), b: L.b, cls: 'ans', dash }], shades: [{ m: L.m.valueOf(), b: L.b, above }] }), afigReplaces: true, a: '' };
    },
  });
})();
