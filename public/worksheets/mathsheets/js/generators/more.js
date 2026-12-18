/* =====================================================================
 * more.js — curriculum-gap topics found during research:
 * number sets, powers of ten, scale drawings & scale factors,
 * measurement systems (imperial/metric, metric prefixes),
 * absolute value inequalities, rational expressions (ops & equations),
 * radical equations, systems of inequalities, exponential functions,
 * classifying polynomials, properties of operations, dividing
 * polynomials, transformations of y = x^2, quadrilaterals by analytic
 * geometry, distance-rate-time & work problems.
 * ===================================================================== */
(function () {
  'use strict';
  const T = WS.topic, m = WS.m, F = MU.F, Frac = MU.Frac;
  const ft = (x) => Frac.of(x).tex();
  const polyT = MU.polyTex;

  /* ---------------- Number sets ---------------- */
  T({
    id: 'number-sets', title: 'Classifying Real Numbers', instr: 'Name all the sets each number belongs to: natural (N), whole (W), integer (Z), rational (Q), irrational (Q̄), real (R).',
    space: 'sm', cols: 3,
    subs: [{ id: 'classify', label: 'Name the sets' }, { id: 'ratirr', label: 'Rational or irrational?' }],
    gen({ sub }) {
      const kinds = [
        () => { const v = MU.randInt(1, 50); return [String(v), 'N, W, Z, Q, R', 'r']; },
        () => ['0', 'W, Z, Q, R', 'r'],
        () => { const v = -MU.randInt(1, 30); return [String(v), 'Z, Q, R', 'r']; },
        () => { const f = F(MU.randIntNonZero(-9, 9), MU.randInt(2, 9)); return f.isInt() ? [f.tex(), 'Z, Q, R', 'r'] : [f.tex(), 'Q, R', 'r']; },
        () => [MU.fmtDec(MU.randIntNonZero(-99, 99) / 10), 'Q, R', 'r'],
        () => { let n; do { n = MU.randInt(2, 60); } while (MU.isPerfectSquare(n)); return [`\\sqrt{${n}}`, 'Q̄, R', 'i']; },
        () => { const r = MU.randInt(2, 12); return [`\\sqrt{${r * r}}`, 'N, W, Z, Q, R', 'r']; },
        () => ['\\pi', 'Q̄, R', 'i'],
        () => { const a = MU.randInt(1, 9), b = MU.randInt(1, 9); return [`0.${a}${b}${a}${b}\\ldots`, 'Q, R', 'r']; },
        () => [`0.${MU.randInt(1, 9)}0${MU.randInt(1, 9)}00${MU.randInt(1, 9)}000\\ldots`, 'Q̄, R', 'i'],
        () => { const r = MU.randInt(1, 9); return [`-\\sqrt{${r * r}}`, 'Z, Q, R', 'r']; },
      ];
      const [tex, sets, ri] = MU.pick(kinds)();
      if (sub === 'ratirr') return { qtex: tex, a: ri === 'r' ? 'Rational' : 'Irrational', wrong: [ri === 'r' ? 'Irrational' : 'Rational', 'Neither', 'Both'], key: tex };
      const all = ['N, W, Z, Q, R', 'W, Z, Q, R', 'Z, Q, R', 'Q, R', 'Q̄, R'];
      return { qtex: tex, a: sets, wrong: all.filter((s) => s !== sets).slice(0, 3), key: tex };
    },
  });

  /* ---------------- Powers of ten ---------------- */
  T({
    id: 'powers-of-ten', title: 'Multiplying & Dividing by Powers of Ten', instr: 'Evaluate each expression mentally.',
    space: 'sm', cols: 3,
    gen({ d }) {
      const v = MU.randInt(1, MU.byDiff(d, 999, 9999, 99999)) / Math.pow(10, MU.randInt(0, MU.byDiff(d, 1, 2, 3)));
      const k = MU.randInt(1, MU.byDiff(d, 3, 4, 6));
      const mul = MU.chance(0.5);
      const showExp = d === 3 || MU.chance(0.3);
      const p = showExp ? `10^{${k}}` : MU.commas(String(Math.pow(10, k)));
      const powerShift = (x, s) => { const str = MU.fmtDec(x, 6); return Number((+str).toExponential().replace(/e([+-]\d+)/, (_, e) => 'e' + (Number(e) + s))); };
      const res = powerShift(v, mul ? k : -k);
      const f = (x) => MU.commas(MU.fmtDec(x, 9));
      return { qtex: `${f(v)} ${mul ? '\\times' : '\\div'} ${p}`, atex: f(res), wrongTex: [f(powerShift(v, mul ? -k : k)), f(powerShift(v, mul ? k - 1 : -k + 1)), f(powerShift(v, mul ? k + 1 : -k - 1))] };
    },
  });

  /* ---------------- Scale drawings & scale factor ---------------- */
  T({
    id: 'scale-drawings', title: 'Scale Drawings & Scale Factors', instr: 'Solve each problem.',
    space: 'md', cols: 2,
    subs: [{ id: 'map', label: 'Maps & scale drawings' }, { id: 'factor', label: 'Effect of scale factor on area & volume' }, { id: 'prismpyr', label: 'Prism ↔ pyramid, cylinder ↔ cone volume' }],
    gen({ d, sub }) {
      if (sub === 'map') {
        const cmPer = MU.pick([1, 2, 5]), real = MU.pick([['km', MU.randInt(2, 50)], ['m', MU.randInt(2, 20)]]);
        const map = MU.randInt(2, 15) + (d === 3 ? 0.5 : 0);
        const actual = map / cmPer * real[1];
        const kind = MU.chance(0.5);
        if (kind) return { q: `On a map, ${m(cmPer + '\\text{ cm}')} represents ${m(real[1] + '\\text{ ' + real[0] + '}')}. Two towns are ${m(MU.fmtDec(map) + '\\text{ cm}')} apart on the map. What is the actual distance?`, atex: `${MU.fmtDec(actual, 2)}\\text{ ${real[0]}}`, wrongTex: [`${MU.fmtDec(map * cmPer * real[1], 2)}\\text{ ${real[0]}}`, `${MU.fmtDec(map + real[1], 2)}\\text{ ${real[0]}}`, `${MU.fmtDec(actual * 10, 2)}\\text{ ${real[0]}}`] };
        const sc = MU.pick([50, 100, 200, 25]);
        const L = MU.randInt(4, 20), W = MU.randInt(3, 15);
        return { q: `A floor plan uses the scale ${m(`1:${sc}`)}. A room measures ${m(`${L}\\text{ cm} \\times ${W}\\text{ cm}`)} on the plan. Find the actual area of the room in square metres.`, atex: `${MU.fmtDec(L * W * sc * sc / 10000, 2)}\\text{ m}^{2}`, wrongTex: [`${MU.fmtDec(L * W * sc / 10000, 2)}\\text{ m}^{2}`, `${MU.fmtDec(L * W * sc * sc / 100, 2)}\\text{ m}^{2}`, `${MU.fmtDec(L * W, 2)}\\text{ m}^{2}`] };
      }
      if (sub === 'factor') {
        const k = MU.pick(MU.byDiff(d, [2, 3], [2, 3, 4, 0.5], [1.5, 2.5, 3, 0.5, 4]));
        const kt = k === 0.5 ? '\\frac{1}{2}' : MU.fmtDec(k);
        const what = MU.pick(['area', 'volume', 'perimeter', 'surface area']);
        const p = what === 'volume' ? 3 : what === 'perimeter' ? 1 : 2;
        const orig = MU.randInt(5, 60) * (what === 'volume' ? 2 : 1);
        const shape = what === 'volume' || what === 'surface area' ? MU.pick(['cube', 'rectangular prism', 'cylinder']) : MU.pick(['rectangle', 'triangle', 'circle']);
        const ut = p === 1 ? '\\text{ cm}' : `\\text{ cm}^{${p}}`;
        const val = (pw) => `${MU.fmtDec(orig * Math.pow(k, pw), 3)}${ut}`;
        return { q: `Every dimension of a ${shape} is multiplied by ${m(kt)}. Its original ${what} is ${m(orig + ut)}. What is the new ${what}?`, atex: val(p), wrongTex: [1, 2, 3].filter((q) => q !== p).map(val).concat([`${MU.fmtDec(orig + k, 3)}${ut}`]) };
      }
      const V = MU.randInt(4, 40) * 3;
      const pair = MU.pick([['prism', 'pyramid'], ['cylinder', 'cone']]);
      const toSmall = MU.chance(0.5);
      return { q: toSmall ? `A ${pair[0]} has volume ${m(V + '\\text{ cm}^{3}')}. What is the volume of a ${pair[1]} with the same base and height?` : `A ${pair[1]} has volume ${m(V / 3 + '\\text{ cm}^{3}')}. What is the volume of a ${pair[0]} with the same base and height?`, atex: `${toSmall ? V / 3 : V}\\text{ cm}^{3}`, wrongTex: [`${toSmall ? V / 2 : V / 6}\\text{ cm}^{3}`, `${toSmall ? V * 3 : V / 9}\\text{ cm}^{3}`, `${toSmall ? V : V / 3 * 2}\\text{ cm}^{3}`] };
    },
  });

  /* ---------------- Measurement systems ---------------- */
  const IMP = [['in', 'cm', 2.54], ['ft', 'm', 0.3048], ['mi', 'km', 1.609], ['lb', 'kg', 0.4536], ['oz', 'g', 28.35], ['gal (US)', 'L', 3.785], ['qt (US)', 'L', 0.9464], ['yd', 'm', 0.9144]];
  const CUST = [['ft', 'in', 12], ['yd', 'ft', 3], ['mi', 'ft', 5280], ['lb', 'oz', 16], ['gal', 'qt', 4], ['qt', 'pt', 2], ['c', 'fl oz', 8], ['yd', 'in', 36]];
  const PREF = [['tera', 'T', 12], ['giga', 'G', 9], ['mega', 'M', 6], ['kilo', 'k', 3], ['', '', 0], ['milli', 'm', -3], ['micro', '\\mu ', -6], ['nano', 'n', -9], ['pico', 'p', -12]];
  T({
    id: 'measurement-systems', title: 'Imperial, Metric & SI Prefixes', instr: 'Convert each measurement. Round to the nearest hundredth if necessary.',
    space: 'sm', cols: 2,
    subs: [{ id: 'imp', label: 'Imperial ↔ metric' }, { id: 'cust', label: 'Within imperial units' }, { id: 'prefix', label: 'SI prefixes (mega, giga, micro, nano…)' }],
    gen({ d, sub }) {
      const fmt = (x) => MU.commas(MU.fmtDec(x, 2));
      if (sub === 'imp') {
        const [a, b, f] = MU.pick(IMP);
        const v = d === 1 ? MU.randInt(2, 30) : MU.randInt(15, 500) / 10;
        const fwd = MU.chance(0.5);
        const from = fwd ? a : b, to = fwd ? b : a, res = fwd ? v * f : v / f;
        return { q: `${m(`${fmt(v)}\\text{ ${from}}`)} = ___ ${m(`\\text{${to}}`)} &nbsp;(1 ${a} ≈ ${f} ${b})`, atex: `${fmt(res)}\\text{ ${to}}`, wrongTex: [`${fmt(fwd ? v / f : v * f)}\\text{ ${to}}`, `${fmt(res * 10)}\\text{ ${to}}`, `${fmt(res + f)}\\text{ ${to}}`] };
      }
      if (sub === 'cust') {
        const [a, b, f] = MU.pick(CUST);
        const v = d === 1 ? MU.randInt(2, 12) : MU.randInt(2, 40) / (d === 3 ? 4 : 2);
        const fwd = d === 1 || MU.chance(0.6);
        const val = fwd ? v : v * f;
        return { q: `${m(`${fmt(val)}\\text{ ${fwd ? a : b}}`)} = ___ ${m(`\\text{${fwd ? b : a}}`)}`, atex: `${fmt(fwd ? v * f : v)}\\text{ ${fwd ? b : a}}`, wrongTex: [`${fmt(fwd ? v / f : v * f * f)}\\text{ ${fwd ? b : a}}`, `${fmt((fwd ? v * f : v) + 1)}\\text{ ${fwd ? b : a}}`, `${fmt((fwd ? v * f : v) * 2)}\\text{ ${fwd ? b : a}}`] };
      }
      const base = MU.pick([['m', 'metres'], ['g', 'grams'], ['B', 'bytes'], ['s', 'seconds'], ['W', 'watts']]);
      let i, j; do { i = MU.randInt(0, PREF.length - 1); j = MU.randInt(0, PREF.length - 1); } while (i === j || Math.abs(PREF[i][2] - PREF[j][2]) > MU.byDiff(d, 6, 9, 15));
      const v = MU.randInt(10, 99) / 10;
      const e = PREF[i][2] - PREF[j][2];
      const ans = `${MU.fmtDec(v, 2)} \\times 10^{${e}}`;
      return { q: `${m(`${MU.fmtDec(v, 2)}\\text{ ${PREF[i][1]}${base[0]}}`.replace('\\text{ \\mu ', '\\ \\mu\\text{'))} = ___ ${m(`\\text{${PREF[j][1]}${base[0]}}`.replace('\\text{\\mu ', '\\mu\\text{'))} &nbsp;(use scientific notation)`, atex: `${ans}\\text{ ${PREF[j][1]}${base[0]}}`.replace('\\text{ \\mu ', '\\ \\mu\\text{'), wrongTex: [`${MU.fmtDec(v, 2)} \\times 10^{${-e}}`, `${MU.fmtDec(v, 2)} \\times 10^{${e + 3}}`, `${MU.fmtDec(v, 2)} \\times 10^{${e - 1}}`].map((x) => `${x}\\text{ ${PREF[j][1]}${base[0]}}`.replace('\\text{ \\mu ', '\\ \\mu\\text{')), key: `${v}${i}${j}${base[0]}` };
    },
  });

  /* ---------------- Absolute value inequalities ---------------- */
  T({
    id: 'abs-value-ineq', title: 'Absolute Value Inequalities', instr: 'Solve each inequality and graph its solution.',
    space: 'md', cols: 2,
    gen({ d }) {
      const v = MU.pick(['x', 'n', 'a', 'k']);
      const a = MU.byDiff(d, 1, MU.randInt(1, 3), MU.randInt(1, 4)), c = MU.randInt(1, 6);
      const center = MU.randInt(-4, 4);
      const b = -a * center;
      const lo = center - c, hi = center + c;
      const op = MU.pick(['<', '\\le', '>', '\\ge']);
      const closed = op.includes('le') || op.includes('ge');
      const less = op === '<' || op === '\\le';
      const k = a * c;
      const q = `|${MU.linTex(a, b, v)}| ${op} ${k}`;
      const min = lo - 3, max = Math.max(hi + 3, min + 10);
      const atex = less ? `${lo} ${closed ? '\\le' : '<'} ${v} ${closed ? '\\le' : '<'} ${hi}` : `${v} ${closed ? '\\le' : '<'} ${lo} \\text{ or } ${v} ${closed ? '\\ge' : '>'} ${hi}`;
      const afig = less ? SVG.numberLine({ min, max, segs: [{ a: lo, b: hi, ca: closed, cb: closed }] }) : SVG.numberLine({ min, max, rays: [{ from: lo, dir: 'left', closed }, { from: hi, dir: 'right', closed }] });
      return { qtex: q, atex, fig: SVG.numberLine({ min, max }), afig, afigReplaces: true, wrongTex: [less ? `${v} < ${lo} \\text{ or } ${v} > ${hi}` : `${lo} < ${v} < ${hi}`, less ? `${-hi} < ${v} < ${-lo}` : `${v} < ${-hi} \\text{ or } ${v} > ${-lo}`, less ? `${v} < ${hi}` : `${v} > ${hi}`] };
    },
  });

  /* ---------------- Rational expressions: operations ---------------- */
  const bin = (p) => `(${MU.linTex(1, p, 'x')})`;
  T({
    id: 'rational-ops', title: 'Operations with Rational Expressions', instr: 'Simplify each expression.',
    space: 'md', cols: 2,
    subs: [{ id: 'mul', label: 'Multiply' }, { id: 'div', label: 'Divide' }, { id: 'add', label: 'Add & subtract (unlike denominators)' }],
    gen({ d, sub }) {
      const r = () => MU.randIntNonZero(-7, 7);
      let p = r(), q = r(), s = r(), t = r();
      while (new Set([p, q, s, t]).size < 4) { q = r(); s = r(); t = r(); }
      if (sub === 'mul' || sub === 'div') {
        // (x+p)(x+q)/((x+s)(x+t)) * (x+s)/(x+p) = (x+q)/(x+t)
        const n1 = MU.polyMul([1, p], [1, q]), d1 = MU.polyMul([1, s], [1, t]);
        if (sub === 'mul') return { qtex: `\\frac{${polyT(n1)}}{${polyT(d1)}} \\cdot \\frac{${MU.linTex(1, s)}}{${MU.linTex(1, p)}}`, atex: `\\frac{${MU.linTex(1, q)}}{${MU.linTex(1, t)}}`, wrongTex: [`\\frac{${MU.linTex(1, p)}}{${MU.linTex(1, t)}}`, `\\frac{${MU.linTex(1, q)}}{${MU.linTex(1, s)}}`, `\\frac{${MU.linTex(1, -q)}}{${MU.linTex(1, -t)}}`] };
        return { qtex: `\\frac{${polyT(n1)}}{${polyT(d1)}} \\div \\frac{${MU.linTex(1, p)}}{${MU.linTex(1, s)}}`, atex: `\\frac{${MU.linTex(1, q)}}{${MU.linTex(1, t)}}`, wrongTex: [`\\frac{${polyT(MU.polyMul(n1, [1, p]))}}{${polyT(MU.polyMul(d1, [1, s]))}}`, `\\frac{${MU.linTex(1, q)}}{${MU.linTex(1, s)}}`, `\\frac{${MU.linTex(1, -q)}}{${MU.linTex(1, -t)}}`] };
      }
      // a/(x+p) ± b/(x+q) = (a(x+q) ± b(x+p)) / ((x+p)(x+q))
      const a = MU.randIntNonZero(-6, 6), b = MU.randIntNonZero(-6, 6), plus = MU.chance(0.5);
      const sg = plus ? 1 : -1;
      const num = [a + sg * b, a * q + sg * b * p];
      if (num[0] === 0 && num[1] === 0) return this.gen({ d, sub });
      const den = `${bin(p)}${bin(q)}`;
      return { qtex: `\\frac{${a}}{${MU.linTex(1, p)}} ${plus ? '+' : '-'} \\frac{${b}}{${MU.linTex(1, q)}}`, atex: `\\frac{${MU.linTex(num[0], num[1])}}{${den}}`, wrongTex: [`\\frac{${a + sg * b}}{${MU.linTex(2, p + q)}}`, `\\frac{${MU.linTex(num[0], a * p + sg * b * q)}}{${den}}`, `\\frac{${MU.linTex(a - sg * b, a * q - sg * b * p)}}{${den}}`] };
    },
  });

  /* ---------------- Rational equations ---------------- */
  T({
    id: 'rational-eq', title: 'Solving Rational Equations', instr: 'Solve each equation. Check for extraneous solutions.',
    space: 'md', cols: 2,
    gen({ d }) {
      const form = MU.randInt(0, MU.byDiff(d, 0, 1, 2));
      if (form === 0) { // a/(x+p) = b/(x+q)  -> a(x+q) = b(x+p) -> x = (bp - aq)/(a - b)
        let a = MU.randIntNonZero(-6, 8), b = MU.randIntNonZero(-6, 8); while (a === b) b = MU.randIntNonZero(-6, 8);
        const p = MU.randIntNonZero(-6, 6), q = MU.randIntNonZero(-6, 6);
        const x = F(b * p - a * q, a - b);
        if (x.eq(-p) || x.eq(-q)) return this.gen({ d });
        return { qtex: `\\frac{${a}}{${MU.linTex(1, p)}} = \\frac{${b}}{${MU.linTex(1, q)}}`, atex: `x = ${x.tex()}`, wrongTex: [`x = ${F(a * q - b * p, a - b).tex()}`, `x = ${x.add(1).tex()}`, `x = ${F(b * p + a * q, a + b || 1).tex()}`] };
      }
      if (form === 1) { // x/(x - a) + k = b/(x - a) type with integer root
        const xs = MU.randIntNonZero(-8, 8), a = MU.randIntExcept(-6, 6, [0, xs]), k = MU.randIntExcept(1, 4, []);
        // x/(x-a) + k = c/(x-a)  ->  x + k(x - a) = c -> c = xs + k(xs - a)
        const c = xs + k * (xs - a);
        if (c === a) return this.gen({ d }); // would make x = a extraneous only
        return { qtex: `\\frac{x}{${MU.linTex(1, -a)}} + ${k} = \\frac{${c}}{${MU.linTex(1, -a)}}`, atex: `x = ${xs}`, wrongTex: [`x = ${a}`, `x = ${-xs}`, `x = ${xs + k}`] };
      }
      // quadratic resulting: x + c/x = s  -> x^2 - s x + c = 0 roots r1, r2
      const r1 = MU.randIntNonZero(-7, 7), r2 = MU.randIntNonZero(-7, 7);
      return { qtex: `x ${MU.signTerm(r1 * r2).trim()[0] === '-' ? '-' : '+'} \\frac{${Math.abs(r1 * r2)}}{x} = ${r1 + r2}`, atex: WS.rootsTex('x', [F(r1), F(r2)]), wrongTex: [WS.rootsTex('x', [F(-r1), F(-r2)]), WS.rootsTex('x', [F(r1)]), WS.rootsTex('x', [F(r1 * r2), F(1)])] };
    },
  });

  /* ---------------- Radical equations ---------------- */
  T({
    id: 'radical-eq', title: 'Solving Radical Equations', instr: 'Solve each equation. Check for extraneous solutions.',
    space: 'md', cols: 2,
    gen({ d }) {
      const form = MU.randInt(0, MU.byDiff(d, 0, 1, 2));
      if (form === 0) { // sqrt(ax + b) = c
        const c = MU.randInt(1, 9), a = MU.randInt(1, 5), x = MU.randInt(-6, 12), b = c * c - a * x;
        const out = MU.chance(0.25) && d > 1;
        const lhs = `\\sqrt{${MU.linTex(a, b)}}`;
        if (out) return { qtex: `${lhs} = -${c}`, a: 'No solution', wrong: [m(`x = ${x}`), m(`x = ${F(c * c + b, a).tex()}`), m('x = 0')] };
        return { qtex: `${lhs} = ${c}`, atex: `x = ${x}`, wrongTex: [`x = ${F(c - b, a).tex()}`, `x = ${F(c * c + b, a).tex()}`, `x = ${-x}`] };
      }
      if (form === 1) { // sqrt(x + p) + k = m
        const x = MU.randInt(-5, 20), s = MU.randInt(1, 8), p = s * s - x, k = MU.randIntNonZero(-9, 9);
        return { qtex: `\\sqrt{${MU.linTex(1, p)}}${MU.signTerm(k)} = ${s + k}`, atex: `x = ${x}`, wrongTex: [`x = ${(s - k) * (s - k) - p}`, `x = ${s * s + p}`, `x = ${s - p}`] };
      }
      // sqrt(x + p) = x + q  -> one root may be extraneous
      const r1 = MU.randInt(-3, 8);
      const q = MU.randInt(-2, 4);
      const s = r1 + q; // sqrt value must be >= 0
      if (s < 0) return this.gen({ d });
      const p = s * s - r1;
      // x + p = (x + q)^2 -> x^2 + (2q - 1)x + q^2 - p = 0
      const B = 2 * q - 1, C = q * q - p;
      const disc = B * B - 4 * C;
      const r2 = -B - r1; // sum of roots = -B
      const valid = [r1, r2].filter((r) => r + q >= 0 && r + p >= 0);
      const uniq = [...new Set(valid)];
      void disc;
      return { qtex: `\\sqrt{${MU.linTex(1, p)}} = ${MU.linTex(1, q)}`, atex: WS.rootsTex('x', uniq.map((r) => F(r))), wrongTex: [WS.rootsTex('x', [...new Set([r1, r2])].map((r) => F(r))), WS.rootsTex('x', [F(-r1)]), WS.rootsTex('x', [F(r1 + 1)])] };
    },
  });

  /* ---------------- Systems of linear inequalities ---------------- */
  T({
    id: 'systems-ineq', title: 'Systems of Linear Inequalities', instr: 'Sketch the solution of each system.',
    space: 'lg', cols: 2, mc: false,
    gen({ d }) {
      const L1 = WS.niceLine(d, 4), L2 = WS.niceLine(d, 4);
      if (L1.m.eq(L2.m)) return this.gen({ d });
      const o1 = MU.pick(['<', '>', '\\le', '\\ge']), o2 = MU.pick(['<', '>', '\\le', '\\ge']);
      const ab = (o) => o === '>' || o === '\\ge', dash = (o) => o === '<' || o === '>';
      const tex = `\\begin{cases} y ${o1} ${MU.linTex(L1.m, L1.b)} \\\\ y ${o2} ${MU.linTex(L2.m, L2.b)} \\end{cases}`;
      return { qtex: tex, fig: SVG.grid({ min: -6, max: 6 }), afig: SVG.grid({ min: -6, max: 6, lines: [{ m: L1.m.valueOf(), b: L1.b, cls: 'ans', dash: dash(o1) }, { m: L2.m.valueOf(), b: L2.b, cls: 'ans', dash: dash(o2) }], shades: [{ m: L1.m.valueOf(), b: L1.b, above: ab(o1) }, { m: L2.m.valueOf(), b: L2.b, above: ab(o2) }] }), afigReplaces: true, a: 'The doubly shaded region is the solution.' };
    },
  });

  /* ---------------- Exponential functions ---------------- */
  T({
    id: 'exponential', title: 'Exponential Growth & Decay', instr: 'Answer each question. Round to the nearest hundredth where needed.',
    space: 'md', cols: 2,
    subs: [{ id: 'eval', label: 'Evaluate y = ab^x' }, { id: 'classify', label: 'Growth or decay?' }, { id: 'word', label: 'Word problems' }, { id: 'graph', label: 'Graph' }],
    gen({ d, sub }) {
      if (sub === 'eval') {
        const a = MU.randIntNonZero(-5, 6), b = MU.pick([2, 3, 4, 5, F(1, 2), F(1, 3), F(2, 3)]), x = MU.randInt(-2, 4);
        const B = Frac.of(b);
        const val = B.pow(Math.abs(x));
        const res = x >= 0 ? val.mul(a) : val.inv().mul(a);
        const bt = `\\left(${B.tex()}\\right)`;
        return { qtex: `y = ${a === 1 ? '' : a === -1 ? '-' : a}${bt}^{x};\\ x = ${x}`, atex: `y = ${res.tex()}`, wrongTex: [`y = ${B.mul(a).mul(x || 1).tex()}`, `y = ${(x >= 0 ? val.inv() : val).mul(a).tex()}`, `y = ${res.neg().tex()}`] };
      }
      if (sub === 'classify') {
        const a = MU.randInt(1, 9) * MU.byDiff(d, 1, 10, 100), b = MU.pick([1.05, 1.2, 2, 3, 0.5, 0.8, 0.95, 0.25, 1.5]);
        const g = b > 1;
        return { qtex: `y = ${a}(${MU.fmtDec(b)})^{x}`, a: `${g ? 'Growth' : 'Decay'}; ${g ? 'increase' : 'decrease'} of ${m(MU.fmtDec(Math.abs(b - 1) * 100) + '\\%')} per unit; initial value ${m(a)}`, wrong: [`${g ? 'Decay' : 'Growth'}; ${g ? 'decrease' : 'increase'} of ${m(MU.fmtDec(Math.abs(b - 1) * 100) + '\\%')} per unit; initial value ${m(a)}`, `${g ? 'Growth' : 'Decay'}; ${g ? 'increase' : 'decrease'} of ${m(MU.fmtDec(b * 100) + '\\%')} per unit; initial value ${m(a)}`, `${g ? 'Growth' : 'Decay'}; ${g ? 'increase' : 'decrease'} of ${m(MU.fmtDec(Math.abs(b - 1) * 100) + '\\%')} per unit; initial value ${m(MU.fmtDec(a * b))}`] };
      }
      if (sub === 'word') {
        const k = MU.randInt(0, 2);
        if (k === 0) { const p0 = MU.randInt(2, 50) * 100, r = MU.pick([2, 3, 5, 8, 12]), t = MU.randInt(3, 15); const v = p0 * Math.pow(1 + r / 100, t); return { q: `A town of ${MU.commasText(String(p0))} people grows by ${r}% per year. Find the population after ${t} years.`, atex: MU.commas(String(Math.round(v))), wrongTex: [MU.commas(String(Math.round(p0 * (1 + r / 100 * t)))), MU.commas(String(Math.round(p0 * Math.pow(1 - r / 100, t)))), MU.commas(String(Math.round(v * 1.1)))] }; }
        if (k === 1) { const m0 = MU.randInt(2, 40) * 10, hl = MU.randInt(2, 30), n = MU.randInt(2, 5); return { q: `A substance has a half-life of ${hl} years. How much of a ${m0} g sample remains after ${hl * n} years?`, atex: `${MU.fmtDec(m0 / Math.pow(2, n), 2)}\\text{ g}`, wrongTex: [`${MU.fmtDec(m0 / (2 * n), 2)}\\text{ g}`, `${MU.fmtDec(m0 / Math.pow(2, n - 1), 2)}\\text{ g}`, `${MU.fmtDec(m0 - m0 / Math.pow(2, n), 2)}\\text{ g}`] }; }
        const c0 = MU.randInt(1, 20) * 50, t = MU.randInt(2, 8), per = MU.pick([2, 3, 4]);
        return { q: `A bacteria culture starts with ${c0} cells and doubles every ${per} hours. How many cells after ${per * t} hours?`, atex: MU.commas(String(c0 * Math.pow(2, t))), wrongTex: [MU.commas(String(c0 * 2 * t)), MU.commas(String(c0 * Math.pow(2, t * per))), MU.commas(String(c0 * Math.pow(2, t - 1)))] };
      }
      const a = MU.pick([1, 2, -1]), b = MU.pick([2, 3, 0.5]);
      return { qtex: `y = ${a === 1 ? '' : a === -1 ? '-' : a}(${MU.fmtDec(b)})^{x}`, fig: SVG.grid({ min: -6, max: 6 }), afig: SVG.grid({ min: -6, max: 6, curves: [{ fn: (x) => a * Math.pow(b, x), cls: 'ans' }], points: [{ x: 0, y: a, cls: 'ans', label: `(0, ${a})` }] }), afigReplaces: true, a: '', noMC: true };
    },
  });

  /* ---------------- Classifying polynomials ---------------- */
  T({
    id: 'poly-classify', title: 'Classifying Polynomials', instr: 'Write each polynomial in standard form, then name it by degree and number of terms.',
    space: 'sm', cols: 2,
    gen({ d }) {
      const deg = MU.randInt(0, MU.byDiff(d, 3, 4, 5));
      const nt = Math.min(deg + 1, MU.randInt(1, 3), MU.byDiff(d, 3, 4, 4));
      const exps = MU.pickN(MU.range(0, deg), nt);
      if (!exps.includes(deg)) exps[0] = deg;
      const terms = [...new Set(exps)].map((e) => [MU.randIntNonZero(-9, 9), e === 0 ? '' : e === 1 ? 'x' : `x^{${e}}`, e]);
      const shuffled = MU.shuffle(terms.slice());
      const std = terms.slice().sort((a, b) => b[2] - a[2]);
      const DN = ['constant', 'linear', 'quadratic', 'cubic', 'quartic', 'quintic'];
      const TN = { 1: 'monomial', 2: 'binomial', 3: 'trinomial' };
      const name = `${DN[deg]} ${TN[terms.length] || `polynomial with ${terms.length} terms`}`;
      return { qtex: MU.termsTex(shuffled), a: `${m(MU.termsTex(std))}; ${name}`, wrong: [`${m(MU.termsTex(std))}; ${DN[Math.min(5, terms.length)]} ${TN[terms.length] || 'polynomial'}`, `${m(MU.termsTex(std))}; ${DN[deg]} ${TN[Math.min(3, terms.length + 1)]}`, `${m(MU.termsTex(std))}; ${DN[Math.max(0, deg - 1)]} ${TN[terms.length] || 'polynomial'}`] };
    },
  });

  /* ---------------- Properties of operations ---------------- */
  const PROPS = [
    ['Commutative Property of Addition', (a, b) => `${a} + ${b} = ${b} + ${a}`],
    ['Commutative Property of Multiplication', (a, b) => `${a} \\cdot ${b} = ${b} \\cdot ${a}`],
    ['Associative Property of Addition', (a, b, c) => `(${a} + ${b}) + ${c} = ${a} + (${b} + ${c})`],
    ['Associative Property of Multiplication', (a, b, c) => `(${a} \\cdot ${b}) \\cdot ${c} = ${a} \\cdot (${b} \\cdot ${c})`],
    ['Distributive Property', (a, b, c) => `${a}(${b} + ${c}) = ${a} \\cdot ${b} + ${a} \\cdot ${c}`],
    ['Identity Property of Addition', (a) => `${a} + 0 = ${a}`],
    ['Identity Property of Multiplication', (a) => `${a} \\cdot 1 = ${a}`],
    ['Inverse Property of Addition', (a) => `${a} + (-${a}) = 0`],
    ['Inverse Property of Multiplication', (a) => `${a} \\cdot \\frac{1}{${a}} = 1`],
    ['Zero Property of Multiplication', (a) => `${a} \\cdot 0 = 0`],
  ];
  T({
    id: 'properties', title: 'Properties of Operations', instr: 'Name the property shown.',
    space: 'sm', cols: 2,
    gen() {
      const i = MU.randInt(0, PROPS.length - 1);
      const vals = MU.shuffle(['x', 'y', 'a', 'b', String(MU.randInt(2, 9)), String(MU.randInt(10, 19)), 'n']);
      const [name, f] = PROPS[i];
      const wrong = MU.shuffle(PROPS.filter((_, k) => k !== i).map((p) => p[0])).slice(0, 3);
      return { qtex: f(vals[0], vals[1], vals[2]), a: name, wrong };
    },
  });

  /* ---------------- Dividing polynomials ---------------- */
  T({
    id: 'poly-divide', title: 'Dividing Polynomials', instr: 'Divide.',
    space: 'md', cols: 2,
    subs: [{ id: 'mono', label: 'By a monomial' }, { id: 'long', label: 'By a binomial (long division)' }],
    gen({ d, sub }) {
      if (sub === 'mono') {
        const g = MU.randInt(2, 8), k = MU.randInt(1, 2);
        const q = Array.from({ length: MU.byDiff(d, 2, 3, 3) }, () => MU.randIntNonZero(-9, 9));
        const num = q.map((c) => c * g).concat(Array(k).fill(0));
        return { qtex: `\\frac{${polyT(num)}}{${MU.coefTex(g, k === 1 ? 'x' : `x^{${k}}`)}}`, atex: polyT(q), wrongTex: [polyT(q.map((c, i) => (i === q.length - 1 ? c * g : c))), polyT(q.concat([0])), polyT(q.map((c) => -c))] };
      }
      const r = MU.randIntNonZero(-6, 6);
      const quo = Array.from({ length: MU.byDiff(d, 2, 2, 3) }, (_, i) => (i === 0 ? MU.randInt(1, 3) : MU.randIntNonZero(-8, 8)));
      const rem = d === 3 ? MU.randInt(-9, 9) : 0;
      const num = MU.polyAdd(MU.polyMul(quo, [1, r]), [rem]);
      const remTex = rem === 0 ? '' : ` ${rem < 0 ? '-' : '+'} \\frac{${Math.abs(rem)}}{${MU.linTex(1, r)}}`;
      return { qtex: `(${polyT(num)}) \\div (${MU.linTex(1, r)})`, atex: polyT(quo) + remTex, wrongTex: [polyT(MU.polyMul(quo, [1])).replace(/\d+$/, (x) => String(Number(x) + 1)) + remTex, polyT(quo.map((c, i) => (i === 1 ? -c : c))) + remTex, polyT(MU.polyAdd(quo, [0, r])) + remTex] };
    },
  });

  /* ---------------- Transformations of y = x^2 ---------------- */
  T({
    id: 'quad-transform', title: 'Transformations of Parabolas', instr: 'Describe the transformations of y = x² and state the vertex, or write the equation.',
    space: 'md', cols: 2,
    subs: [{ id: 'describe', label: 'Describe transformations' }, { id: 'write', label: 'Write the equation' }],
    gen({ d, sub }) {
      const a = MU.pick(MU.byDiff(d, [1, -1, 2], [1, -1, 2, -2, 3, F(1, 2)], [-3, 3, F(1, 2), F(-1, 3), -2, 4]));
      const A = Frac.of(a);
      const h = MU.randInt(-6, 6), k = MU.randInt(-8, 8);
      const parts = [];
      if (A.n < 0) parts.push('reflection in the x-axis');
      if (!A.abs().eq(1)) parts.push(A.abs().valueOf() > 1 ? `vertical stretch by a factor of ${A.abs().tex()}` : `vertical compression by a factor of ${A.abs().tex()}`);
      if (h) parts.push(`translation ${Math.abs(h)} ${h > 0 ? 'right' : 'left'}`);
      if (k) parts.push(`translation ${Math.abs(k)} ${k > 0 ? 'up' : 'down'}`);
      const desc = parts.length ? parts.map((p) => p.replace(/\\frac\{(\d+)\}\{(\d+)\}/, '$1/$2')).join(', ') : 'no transformation';
      if (sub === 'write') return { q: `${desc[0].toUpperCase() + desc.slice(1)}. Write the equation.`, atex: WS.vertexTex(A, h, k), wrongTex: [WS.vertexTex(A, -h, k), WS.vertexTex(A.neg(), h, k), WS.vertexTex(A, h, -k || 1)] };
      return { qtex: WS.vertexTex(A, h, k), a: `${desc}; vertex ${m(`(${h}, ${k})`)}`, noMC: true };
    },
  });

  /* ---------------- Quadrilaterals by analytic geometry ---------------- */
  T({
    id: 'quad-analytic', title: 'Classifying Quadrilaterals (Analytic Geometry)', instr: 'Classify each quadrilateral using slopes and side lengths. Show your work.',
    space: 'lg', cols: 2, mc: true,
    gen({ d }) {
      const kind = MU.pick(['square', 'rectangle', 'rhombus', 'parallelogram', 'trapezoid']);
      const x0 = MU.randInt(-5, 0), y0 = MU.randInt(-5, 0);
      let P;
      const a = MU.randInt(1, 4), b = MU.randInt(1, 4);
      if (kind === 'square') P = [[0, 0], [a, b], [a - b, a + b], [-b, a]];
      else if (kind === 'rectangle') { const k = MU.randInt(2, 3); P = [[0, 0], [a, b], [a - k * b, b + k * a], [-k * b, k * a]]; if (a === 0) P = [[0, 0], [4, 0], [4, 2], [0, 2]]; }
      else if (kind === 'rhombus') { const s = MU.pick([[3, 4], [4, 3], [5, 0], [0, 5]]); const t = MU.pick([[5, 0], [0, 5], [3, -4], [-4, 3]]); if (s[0] * t[1] - s[1] * t[0] === 0 || s[0] * t[0] + s[1] * t[1] === 0) return this.gen({ d }); P = [[0, 0], s, [s[0] + t[0], s[1] + t[1]], t]; }
      else if (kind === 'parallelogram') { const s = [MU.randInt(3, 6), 0], t = [MU.randInt(1, 3), MU.randInt(2, 4)]; P = [[0, 0], s, [s[0] + t[0], t[1]], t]; }
      else { const w = MU.randInt(4, 7), top = MU.randInt(1, w - 2), off = MU.randInt(0, w - top), h = MU.randInt(2, 4); P = [[0, 0], [w, 0], [off + top, h], [off, h]]; }
      P = P.map((p) => [p[0] + x0, p[1] + y0]);
      const L = ['A', 'B', 'C', 'D'];
      const verts = P.map((p, i) => `${L[i]}${MU.ptTex(p[0], p[1])}`).join(',\\ ');
      const KN = { square: 'Square', rectangle: 'Rectangle', rhombus: 'Rhombus', parallelogram: 'Parallelogram', trapezoid: 'Trapezoid' };
      return { q: `Quadrilateral ${m(verts)}`, a: KN[kind], wrong: Object.values(KN).filter((v) => v !== KN[kind]).slice(0, 3), key: verts };
    },
  });

  /* ---------------- Distance-rate-time & work problems ---------------- */
  T({
    id: 'motion-work', title: 'Distance-Rate-Time & Work Problems', instr: 'Solve each problem.',
    space: 'lg', cols: 1,
    subs: [{ id: 'drt', label: 'Distance = rate × time' }, { id: 'opposite', label: 'Opposite directions / meeting' }, { id: 'catchup', label: 'Catch-up problems' }, { id: 'work', label: 'Work together' }],
    gen({ d, sub }) {
      const [n1, n2] = MU.pickN(WS.NAMES, 2);
      if (sub === 'drt') {
        const r = MU.randInt(4, 110), t = MU.randInt(2, 8) / (d === 3 ? 2 : 1);
        const k = MU.randInt(0, 2);
        if (k === 0) return { q: `${n1} drives at ${r} km/h for ${MU.fmtDec(t)} hours. How far does ${n1} travel?`, atex: `${MU.fmtDec(r * t)}\\text{ km}`, wrongTex: [`${MU.fmtDec(r / t, 2)}\\text{ km}`, `${MU.fmtDec(r + t)}\\text{ km}`, `${MU.fmtDec(r * t * 2)}\\text{ km}`] };
        if (k === 1) return { q: `A train travels ${MU.fmtDec(r * t)} km in ${MU.fmtDec(t)} hours. What is its average speed?`, atex: `${r}\\text{ km/h}`, wrongTex: [`${MU.fmtDec(r * t * t)}\\text{ km/h}`, `${MU.fmtDec(t / (r * t), 3)}\\text{ km/h}`, `${r + 10}\\text{ km/h}`] };
        return { q: `How long does it take to cycle ${MU.fmtDec(r * t)} km at ${r} km/h?`, atex: `${MU.fmtDec(t)}\\text{ h}`, wrongTex: [`${MU.fmtDec(r * r * t)}\\text{ h}`, `${MU.fmtDec(t + 1)}\\text{ h}`, `${MU.fmtDec(t * 2)}\\text{ h}`] };
      }
      if (sub === 'opposite') {
        const r1 = MU.randInt(30, 90), r2 = MU.randInt(30, 90), t = MU.randInt(1, 6);
        return { q: `Two cars leave the same town at the same time, travelling in opposite directions at ${r1} km/h and ${r2} km/h. After how many hours will they be ${(r1 + r2) * t} km apart?`, atex: `${t}\\text{ h}`, wrongTex: [`${MU.fmtDec((r1 + r2) * t / Math.abs(r1 - r2 || 1), 1)}\\text{ h}`, `${t + 1}\\text{ h}`, `${t * 2}\\text{ h}`] };
      }
      if (sub === 'catchup') {
        const r1 = MU.randInt(40, 70), r2 = r1 + MU.randInt(10, 30), head = MU.randInt(1, 3);
        const t = r1 * head / (r2 - r1);
        if (!Number.isInteger(t * 2)) return this.gen({ d, sub });
        return { q: `${n1} leaves home driving at ${r1} km/h. ${head} hour${head > 1 ? 's' : ''} later, ${n2} follows the same route at ${r2} km/h. How long will it take ${n2} to catch up?`, atex: `${MU.fmtDec(t)}\\text{ h}`, wrongTex: [`${MU.fmtDec(t + head)}\\text{ h}`, `${MU.fmtDec(r2 * head / (r2 - r1), 2)}\\text{ h}`, `${MU.fmtDec(t * 2)}\\text{ h}`] };
      }
      const pairs = [[2, 3], [3, 6], [4, 12], [6, 3], [10, 15], [4, 6], [5, 20], [12, 6], [3, 4], [5, 4]];
      const [a, b] = MU.pick(pairs);
      const t = F(a * b, a + b);
      const job = MU.pick(['paint a fence', 'mow a lawn', 'clean the garage', 'build a shed']);
      return { q: `${n1} can ${job} in ${a} hours. ${n2} can do it in ${b} hours. How long will it take them working together?`, atex: `${t.tex({ mixed: true })}\\text{ h}`, wrongTex: [`${F(a + b, 2).tex({ mixed: true })}\\text{ h}`, `${a + b}\\text{ h}`, `${F(a * b, Math.abs(a - b) || 1).tex({ mixed: true })}\\text{ h}`] };
    },
  });
})();
