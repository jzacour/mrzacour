/* =====================================================================
 * number.js — Number sense & arithmetic topics:
 * integers, fractions, decimals, conversions, percents, ratios,
 * exponents, scientific notation, square roots, GCF/LCM, absolute value.
 * ===================================================================== */
(function () {
  'use strict';
  const T = WS.topic, m = WS.m, F = MU.F, Frac = MU.Frac;
  const P = MU.p;
  const nd = (ans, extra) => MU.numDistractors(ans, extra);

  /* ------------------------------------------------------------ 1. Integers */
  T({
    id: 'int-ops', title: 'Integer Operations', instr: 'Find each sum, difference, product, or quotient.',
    space: 'sm', cols: 3,
    subs: [{ id: 'add', label: 'Addition' }, { id: 'sub', label: 'Subtraction' }, { id: 'mul', label: 'Multiplication' }, { id: 'div', label: 'Division' }],
    gen({ d, sub }) {
      const R = MU.byDiff(d, 10, 20, 40);
      if (sub === 'add' || sub === 'sub') {
        const k = d === 3 ? 3 : 2;
        const nums = []; for (let i = 0; i < k; i++) nums.push(MU.randIntNonZero(-R, R));
        if (d === 1 && nums[0] < 0 && nums[1] < 0 && MU.chance(0.5)) nums[0] = -nums[0];
        const op = sub === 'add' ? '+' : '-';
        let q = String(nums[0]), ans = nums[0], alt = nums[0];
        for (let i = 1; i < k; i++) {
          q += ` ${op} ${P(nums[i])}`;
          ans += sub === 'add' ? nums[i] : -nums[i];
          alt += sub === 'add' ? -nums[i] : nums[i];
        }
        const absAns = nums.reduce((s, x) => s + Math.abs(x), 0);
        return { qtex: q, atex: String(ans), wrongTex: nd(ans, [alt, -ans, absAns, -alt]) };
      }
      if (sub === 'mul') {
        const R2 = MU.byDiff(d, 9, 12, 12);
        if (d === 3 && MU.chance(0.6)) {
          const a = MU.randIntNonZero(-6, 6), b = MU.randIntNonZero(-6, 6), c = MU.randIntNonZero(-5, 5);
          const ans = a * b * c;
          return { qtex: `${P(a)} \\cdot ${P(b)} \\cdot ${P(c)}`, atex: String(ans), wrongTex: nd(ans, [-ans, a * b + c, Math.abs(ans)]) };
        }
        const a = MU.randIntNonZero(-R2, R2), b = MU.randIntNonZero(-R2, R2);
        return { qtex: `${P(a)} \\cdot ${P(b)}`, key: `${a}*${b}`, atex: String(a * b), wrongTex: nd(a * b, [-a * b, a + b, a * b + MU.pick([1, -1]) * a]) };
      }
      // division: construct from product
      const b = MU.randIntNonZero(-MU.byDiff(d, 9, 12, 15), MU.byDiff(d, 9, 12, 15));
      const qn = MU.randIntNonZero(-MU.byDiff(d, 9, 12, 20), MU.byDiff(d, 9, 12, 20));
      const a = b * qn;
      const show = MU.chance(0.25) ? `\\frac{${a}}{${b}}` : `${a} \\div ${P(b)}`;
      return { qtex: show, atex: String(qn), wrongTex: nd(qn, [-qn, a - b, qn + 1]) };
    },
  });

  /* ------------------------------------------------------------ 2. Fractions */
  const fracOp = (f, mixed, first) => {
    const t = f.tex({ mixed });
    return !first && f.n < 0 ? `\\left(${t}\\right)` : t;
  };
  function randFrac(d, form, allowNeg) {
    const den = MU.pick(MU.byDiff(d, [2, 3, 4, 5, 6, 8, 10], [2, 3, 4, 5, 6, 7, 8, 9, 10, 12], [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 15]));
    let num = MU.randInt(1, den - 1);
    let f = F(num, den);
    if (f.d === 1) f = F(1, den);
    if (form === 'mixed') f = f.add(MU.randInt(1, MU.byDiff(d, 3, 5, 8)));
    if (form === 'improper') f = F(MU.randInt(den + 1, den * 3), den);
    if (allowNeg && MU.chance(0.4)) f = f.neg();
    return f;
  }
  T({
    id: 'frac-ops', title: 'Fraction Operations', instr: 'Evaluate each expression. Write answers in simplest form.',
    space: 'md', cols: 3,
    subs: [{ id: 'add', label: 'Addition' }, { id: 'sub', label: 'Subtraction' }, { id: 'mul', label: 'Multiplication' }, { id: 'div', label: 'Division' }],
    opts: [
      { id: 'form', label: 'Numbers', choices: [{ v: 'auto', l: 'By difficulty' }, { v: 'proper', l: 'Proper fractions' }, { v: 'mixed', l: 'Mixed numbers' }, { v: 'improper', l: 'Improper fractions' }] },
      { id: 'ans', label: 'Answers as', choices: [{ v: 'mixed', l: 'Mixed numbers' }, { v: 'improper', l: 'Improper fractions' }] },
      { id: 'neg', label: 'Include negatives', type: 'check' },
    ],
    gen({ d, sub, opts }) {
      const form = opts.form === 'auto' ? MU.byDiff(d, 'proper', 'proper', 'mixed') : opts.form;
      const neg = opts.neg || (opts.form === 'auto' && d === 3 && MU.chance(0.3));
      let a = randFrac(d, form, neg), b = randFrac(d, form, neg);
      if ((sub === 'add' || sub === 'sub') && d === 1) { // like denominators on easy
        b = F(MU.randInt(1, Math.max(1, a.abs().d - 1)), a.d);
        if (form === 'mixed') b = b.add(MU.randInt(1, 3));
        if (b.d !== a.d && form !== 'mixed') b = F(1, a.d);
      }
      const mixedQ = form === 'mixed';
      const ansMixed = opts.ans === 'mixed';
      let ans, wrong = [];
      const op = { add: '+', sub: '-', mul: '\\times', div: '\\div' }[sub];
      if (sub === 'add') { ans = a.add(b); wrong = [safeF(a.n + b.n, a.d + b.d), a.sub(b), a.mul(b)]; }
      if (sub === 'sub') { if (!neg && a.valueOf() < b.valueOf()) [a, b] = [b, a]; ans = a.sub(b); wrong = [safeF(a.n - b.n, Math.abs(a.d - b.d) || a.d), a.add(b), b.sub(a)]; }
      if (sub === 'mul') { ans = a.mul(b); wrong = [a.div(b), a.add(b), safeF(a.n * b.d, a.d)]; }
      if (sub === 'div') { ans = a.div(b); wrong = [a.mul(b), b.div(a), a.mul(b).inv()]; }
      const fmt = (x) => x.tex({ mixed: ansMixed });
      return {
        qtex: `${fracOp(a, mixedQ, true)} ${op} ${fracOp(b, mixedQ, false)}`,
        atex: fmt(ans),
        wrongTex: wrong.filter(Boolean).map(fmt).concat([fmt(ans.neg()), fmt(ans.add(F(1, 2)))]),
      };
    },
  });
  function safeF(n, d) { try { return d === 0 ? null : F(n, d); } catch (e) { return null; } }

  /* ------------------------------------------------------------ Decimals */
  T({
    id: 'dec-ops', title: 'Decimal Operations', instr: 'Evaluate each expression.',
    space: 'sm', cols: 3,
    subs: [{ id: 'add', label: 'Addition' }, { id: 'sub', label: 'Subtraction' }, { id: 'mul', label: 'Multiplication' }, { id: 'div', label: 'Division' }],
    opts: [{ id: 'neg', label: 'Include negatives', type: 'check' }],
    gen({ d, sub, opts }) {
      const dp = () => MU.randInt(1, MU.byDiff(d, 1, 2, 3));
      const rnd = (max) => { const p = dp(); return { v: MU.randInt(1, max * Math.pow(10, p)) / Math.pow(10, p), p }; };
      const sgn = () => (opts.neg && MU.chance(0.4) ? -1 : 1);
      let a, b, ans, op;
      if (sub === 'add' || sub === 'sub') {
        const A = rnd(MU.byDiff(d, 20, 100, 500)), B = rnd(MU.byDiff(d, 20, 100, 500));
        a = A.v * sgn(); b = B.v * sgn();
        if (sub === 'sub' && !opts.neg && a < b) [a, b] = [b, a];
        ans = sub === 'add' ? a + b : a - b; op = sub === 'add' ? '+' : '-';
        ans = MU.round(ans, 4);
      } else if (sub === 'mul') {
        const A = rnd(MU.byDiff(d, 10, 20, 50)), B = { v: MU.randInt(2, MU.byDiff(d, 9, 30, 90)) / Math.pow(10, MU.randInt(0, MU.byDiff(d, 1, 1, 2))) };
        a = A.v * sgn(); b = B.v * sgn(); ans = MU.round(a * b, 6); op = '\\times';
      } else {
        // a / b with terminating answer: build from quotient * divisor
        b = MU.byDiff(d, MU.randInt(2, 9), MU.randInt(2, 12) / (MU.chance(0.5) ? 10 : 1), MU.randInt(2, 25) / (MU.chance(0.6) ? 10 : 100));
        const qv = MU.randInt(1, MU.byDiff(d, 50, 200, 500)) / Math.pow(10, MU.randInt(0, MU.byDiff(d, 1, 2, 2)));
        a = MU.round(b * qv, 6) * sgn(); b *= sgn(); ans = MU.round(a / b, 6); op = '\\div';
      }
      const f = (x) => MU.fmtDec(x, 6);
      return { qtex: `${f(a)} ${op} ${b < 0 ? '(' + f(b) + ')' : f(b)}`, atex: f(ans), wrongTex: [f(ans * 10), f(ans / 10), f(-ans), f(ans + 1)] };
    },
  });

  /* ------------------------------------------------------------ Fraction / decimal / percent conversions */
  const NICE = [[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 8], [3, 8], [5, 8], [7, 8], [1, 10], [3, 10], [7, 10], [9, 10], [1, 20], [3, 20], [7, 20], [1, 25], [4, 25], [12, 25], [1, 50], [9, 50], [3, 2], [5, 4], [7, 5], [9, 4]];
  T({
    id: 'fdp-convert', title: 'Fractions, Decimals & Percents', instr: 'Write each as the indicated form. Write fractions in simplest form.',
    space: 'sm', cols: 3,
    subs: [{ id: 'f2d', label: 'Fraction → decimal' }, { id: 'd2f', label: 'Decimal → fraction' }, { id: 'p2d', label: 'Percent → decimal' }, { id: 'd2p', label: 'Decimal → percent' }, { id: 'f2p', label: 'Fraction → percent' }, { id: 'p2f', label: 'Percent → fraction' }],
    gen({ d, sub }) {
      let [n, den] = MU.pick(NICE);
      if (d === 1 && n > den) [n, den] = MU.pick(NICE.slice(0, 15));
      const fr = F(n, den), dec = n / den, pct = dec * 100;
      const D = (x) => MU.fmtDec(x, 4), Pc = (x) => MU.fmtDec(x, 3) + '\\%';
      const wrongDec = [D(dec * 10), D(dec / 10), D(den / n)];
      const wrongPct = [Pc(pct / 10), Pc(pct * 10), Pc(dec)];
      const wrongFr = [F(den, n).tex(), F(n, den * 10).tex(), F(n + 1, den).tex()];
      switch (sub) {
        case 'f2d': return { q: `${m(fr.tex())} as a decimal`, atex: D(dec), wrongTex: wrongDec };
        case 'd2f': return { q: `${m(D(dec))} as a fraction`, atex: fr.tex(), wrongTex: wrongFr };
        case 'p2d': return { q: `${m(Pc(pct))} as a decimal`, atex: D(dec), wrongTex: wrongDec };
        case 'd2p': return { q: `${m(D(dec))} as a percent`, atex: Pc(pct), wrongTex: wrongPct };
        case 'f2p': return { q: `${m(fr.tex())} as a percent`, atex: Pc(pct), wrongTex: wrongPct };
        default: return { q: `${m(Pc(pct))} as a fraction`, atex: fr.tex(), wrongTex: wrongFr };
      }
    },
  });

  /* ------------------------------------------------------------ Percent problems */
  T({
    id: 'percent-basic', title: 'Percent of a Number', instr: 'Solve each problem. Round to the nearest tenth if necessary.',
    space: 'sm', cols: 2,
    subs: [{ id: 'part', label: 'Find the part' }, { id: 'pct', label: 'Find the percent' }, { id: 'whole', label: 'Find the whole' }],
    gen({ d, sub }) {
      const pct = MU.byDiff(d, MU.pick([10, 20, 25, 50, 75, 5, 40, 60]), MU.pick([12, 15, 30, 35, 45, 65, 80, 8, 120, 150]), MU.pick([12.5, 2.5, 7.5, 17.5, 33, 66, 125, 0.5, 140, 225]));
      const whole = MU.byDiff(d, MU.randInt(2, 20) * 10, MU.randInt(4, 60) * 5, MU.randInt(20, 800));
      const part = MU.round(pct * whole / 100, 4);
      const D = (x) => MU.fmtDec(x, 2);
      if (sub === 'part') return { q: `What is ${m(D(pct) + '\\%')} of ${m(whole)}?`, atex: D(part), wrongTex: [D(part * 10), D(whole / pct), D(part / 10)] };
      if (sub === 'pct') return { q: `${m(D(part))} is what percent of ${m(whole)}?`, atex: D(pct) + '\\%', wrongTex: [D(pct / 10) + '\\%', D(pct * 10) + '\\%', D(whole / part) + '\\%'] };
      return { q: `${m(D(part))} is ${m(D(pct) + '\\%')} of what number?`, atex: D(whole), wrongTex: [D(part * pct / 100), D(whole * 10), D(whole / 10)] };
    },
  });

  const NAMES = ['Ava', 'Liam', 'Noah', 'Mia', 'Priya', 'Omar', 'Chen', 'Sofia', 'Jayden', 'Amara', 'Lucas', 'Zoe', 'Ethan', 'Leila', 'Mateo', 'Hana'];
  const ITEMS = [['jacket', 40, 150], ['pair of shoes', 30, 140], ['video game', 20, 80], ['bicycle', 120, 600], ['backpack', 15, 70], ['phone case', 10, 45], ['headphones', 25, 300], ['skateboard', 40, 160], ['tablet', 150, 700], ['hockey stick', 30, 200]];
  WS.NAMES = NAMES;
  T({
    id: 'percent-apps', title: 'Percent Applications', instr: 'Solve each problem. Round money to the nearest cent.',
    space: 'md', cols: 2,
    subs: [{ id: 'disc', label: 'Discount / sale price' }, { id: 'tax', label: 'Sales tax (HST)' }, { id: 'tip', label: 'Tips' }, { id: 'markup', label: 'Markup' }, { id: 'change', label: 'Percent change' }, { id: 'interest', label: 'Simple interest' }],
    gen({ d, sub }) {
      const who = MU.pick(NAMES);
      const [item, lo, hi] = MU.pick(ITEMS);
      const price = d === 1 ? MU.randInt(lo / 5, hi / 5) * 5 : MU.randInt(lo * 100, hi * 100) / 100 + (d === 2 ? 0 : 0);
      const pr = d === 1 ? Math.round(price) : MU.round(price, 2);
      const $ = MU.money;
      switch (sub) {
        case 'disc': {
          const pc = MU.pick(MU.byDiff(d, [10, 20, 25, 50], [15, 30, 35, 40, 60], [12, 18, 22, 33, 45, 65]));
          const sale = pr * (1 - pc / 100);
          return { q: `A ${item} regularly costs ${m($(pr))}. It is on sale for ${m(pc + '\\%')} off. What is the sale price?`, atex: $(sale), wrongTex: [$(pr * pc / 100), $(pr * (1 + pc / 100)), $(pr - pc)] };
        }
        case 'tax': {
          const pc = MU.pick([13, 13, 15, 5]);
          const total = pr * (1 + pc / 100);
          return { q: `${who} buys a ${item} for ${m($(pr))}. The sales tax rate is ${m(pc + '\\%')}. What is the total cost?`, atex: $(total), wrongTex: [$(pr * pc / 100), $(pr * (1 - pc / 100)), $(pr + pc)] };
        }
        case 'tip': {
          const bill = MU.round(MU.randInt(1500, d === 1 ? 6000 : 15000) / 100, d === 1 ? 0 : 2);
          const pc = MU.pick([15, 18, 20, 10, 12]);
          return { q: `A restaurant bill is ${m($(bill))}. ${who} leaves a ${m(pc + '\\%')} tip. How much is the tip?`, atex: $(bill * pc / 100), wrongTex: [$(bill * (1 + pc / 100)), $(bill * pc / 1000), $(bill / pc)] };
        }
        case 'markup': {
          const cost = d === 1 ? MU.randInt(2, 20) * 5 : MU.round(MU.randInt(500, 20000) / 100, 2);
          const pc = MU.pick([25, 40, 50, 60, 75, 100, 30]);
          return { q: `A store buys a ${item} for ${m($(cost))} and marks it up ${m(pc + '\\%')}. What is the selling price?`, atex: $(cost * (1 + pc / 100)), wrongTex: [$(cost * pc / 100), $(cost * (1 - pc / 100)), $(cost + pc)] };
        }
        case 'change': {
          const a = MU.randInt(2, 40) * MU.byDiff(d, 10, 5, 3);
          const pc = MU.pick(MU.byDiff(d, [10, 20, 25, 50, 100], [5, 15, 30, 40, 60, 75], [12, 35, 45, 8, 140, 65]));
          const up = pc >= 100 || MU.chance(0.5);
          const b = MU.round(a * (1 + (up ? pc : -pc) / 100), 2);
          return { q: `Find the percent of change from ${m(MU.fmtDec(a))} to ${m(MU.fmtDec(b))}. State whether it is an increase or decrease.`, a: `${m(pc + '\\%')} ${up ? 'increase' : 'decrease'}`, wrong: [`${m(pc + '\\%')} ${up ? 'decrease' : 'increase'}`, `${m(MU.fmtDec(Math.abs(b - a) / b * 100, 1) + '\\%')} ${up ? 'increase' : 'decrease'}`, `${m(MU.fmtDec(Math.abs(b - a), 2) + '\\%')} ${up ? 'increase' : 'decrease'}`] };
        }
        default: {
          const P0 = MU.randInt(2, 50) * MU.byDiff(d, 100, 50, 25);
          const r = MU.pick(MU.byDiff(d, [2, 3, 4, 5], [2.5, 3.5, 4, 6], [1.75, 2.25, 3.8, 4.5]));
          const t = MU.byDiff(d, MU.randInt(1, 5), MU.randInt(2, 8), MU.pick([18, 30, 42, 9]));
          const years = d === 3 ? t / 12 : t;
          const I = P0 * r / 100 * years;
          const tTxt = d === 3 ? `${t} months` : `${t} year${t > 1 ? 's' : ''}`;
          return { q: `${who} invests ${m($(P0))} at ${m(MU.fmtDec(r) + '\\%')} simple interest per year. How much interest is earned in ${tTxt}?`, atex: $(I), wrongTex: [$(P0 + I), $(P0 * r * years), $(I / 2)] };
        }
      }
    },
  });

  /* ------------------------------------------------------------ Ratios, rates, proportions */
  T({
    id: 'proportions', title: 'Solving Proportions', instr: 'Solve each proportion.',
    space: 'sm', cols: 3,
    gen({ d }) {
      const v = MU.varPick();
      // a/b = c/x style with integer (easy/med) or fractional (hard) answers
      const b = MU.randInt(2, MU.byDiff(d, 9, 12, 15));
      const k = MU.randInt(2, MU.byDiff(d, 5, 8, 9));
      let a = MU.randInt(1, MU.byDiff(d, 9, 12, 15));
      let ans, q;
      if (d < 3) {
        const c = a * k, x = b * k; // a/b = c/x
        const pos = MU.randInt(0, 3);
        const parts = [a, b, c, x].map(String); ans = Number(parts[pos]); parts[pos] = v;
        q = `\\frac{${parts[0]}}{${parts[1]}} = \\frac{${parts[2]}}{${parts[3]}}`;
        return { qtex: q, atex: `${v} = ${ans}`, wrongTex: nd(ans, [ans * k, Math.round(ans / k) || ans + 3]).map((t) => `${v} = ${t}`) };
      }
      // hard: (x + p)/b = c/e
      const p = MU.randIntNonZero(-6, 6), c = MU.randInt(2, 12), e = MU.randInt(2, 12);
      const xv = F(b * c, e).sub(p);
      q = `\\frac{${MU.linTex(1, p, v)}}{${b}} = \\frac{${c}}{${e}}`;
      return { qtex: q, atex: `${v} = ${xv.tex()}`, wrongTex: [xv.add(2 * p), xv.neg(), F(b * e, c).sub(p)].map((t) => `${v} = ${t.tex()}`) };
    },
  });

  const RATES = [['km', 'hours', 'km/h'], ['dollars', 'kg', '\\$/kg'], ['words', 'minutes', 'words/min'], ['litres', 'minutes', 'L/min'], ['pages', 'hours', 'pages/h'], ['metres', 'seconds', 'm/s']];
  T({
    id: 'unit-rate', title: 'Unit Rates & Ratios', instr: 'Solve each problem.',
    space: 'sm', cols: 2,
    subs: [{ id: 'rate', label: 'Unit rate' }, { id: 'simplify', label: 'Simplify ratios' }, { id: 'best', label: 'Better buy' }, { id: 'share', label: 'Share in a ratio' }],
    gen({ d, sub }) {
      if (sub === 'rate') {
        const [u1, u2, ur] = MU.pick(RATES);
        const t = MU.randInt(2, MU.byDiff(d, 6, 9, 12));
        const r = d === 3 ? MU.randInt(10, 400) / 10 : MU.randInt(3, 60);
        const tot = MU.round(r * t, 2);
        const isMoney = u1 === 'dollars';
        const amt = isMoney ? MU.money(tot) : `${MU.fmtDec(tot)}\\text{ ${u1}}`;
        return { q: `${m(amt)} in ${m(t)} ${u2}. Find the unit rate.`, atex: `${MU.fmtDec(r, 2)}\\text{ ${ur}}`.replace('\\text{ \\$/kg}', '\\text{ \\$/kg}'), wrongTex: [MU.fmtDec(r * 2, 2), MU.fmtDec(tot * t, 2), MU.fmtDec(r + 1, 2)].map((x) => `${x}\\text{ ${ur}}`) };
      }
      if (sub === 'simplify') {
        const g = MU.randInt(2, MU.byDiff(d, 6, 9, 12));
        let a = MU.randInt(1, 9), b = MU.randIntExcept(1, 9, [a]);
        const k = MU.gcd(a, b); a /= k; b /= k;
        if (d === 3) { const c = MU.randInt(1, 7); const k2 = MU.gcd(MU.gcd(a, b), c); return { qtex: `${a * g}:${b * g}:${c * g}`, atex: `${a / k2}:${b / k2}:${c / k2}`, wrongTex: [`${b}:${a}:${c}`, `${a * 2}:${b * 2}:${c * 2}`, `${a}:${c}:${b}`] }; }
        return { qtex: `${a * g}:${b * g}`, atex: `${a}:${b}`, wrongTex: [`${b}:${a}`, `${a * 2}:${b * 2}`, `${a + 1}:${b}`] };
      }
      if (sub === 'best') {
        const item = MU.pick(['cereal', 'juice', 'rice', 'detergent', 'coffee']);
        const unit = item === 'juice' || item === 'detergent' ? 'mL' : 'g';
        const s1 = MU.randInt(2, 6) * 100, s2 = s1 + MU.randInt(1, 6) * 100;
        const u1 = MU.randInt(80, 160) / 10000, u2 = u1 * (MU.chance(0.5) ? 0.85 : 1.15);
        const p1 = MU.round(s1 * u1, 2), p2 = MU.round(s2 * u2, 2);
        const better = p1 / s1 < p2 / s2 ? 1 : 2;
        const A = `${s1}\\text{ ${unit}}`, B = `${s2}\\text{ ${unit}}`;
        return { q: `Which is the better buy: ${m(A)} of ${item} for ${m(MU.money(p1))}, or ${m(B)} for ${m(MU.money(p2))}?`, a: better === 1 ? `${m(A)} for ${m(MU.money(p1))}` : `${m(B)} for ${m(MU.money(p2))}`, noMC: true };
      }
      const a = MU.randInt(1, 7); let b = MU.randIntExcept(1, 7, [a]); while (MU.gcd(a, b) !== 1) b = MU.randIntExcept(1, 9, [a]);
      const unitAmt = MU.randInt(2, MU.byDiff(d, 10, 25, 60)) * (d === 3 ? 5 : 1);
      const total = (a + b) * unitAmt;
      const [w1, w2] = MU.pickN(NAMES, 2);
      return { q: `${w1} and ${w2} share ${m(MU.money(total))} in the ratio ${m(a + ':' + b)}. How much does each person get?`, a: `${w1}: ${m(MU.money(a * unitAmt))}, ${w2}: ${m(MU.money(b * unitAmt))}`, wrong: [`${w1}: ${m(MU.money(b * unitAmt))}, ${w2}: ${m(MU.money(a * unitAmt))}`, `${w1}: ${m(MU.money(total / 2))}, ${w2}: ${m(MU.money(total / 2))}`, `${w1}: ${m(MU.money(total / a))}, ${w2}: ${m(MU.money(total / b))}`] };
    },
  });

  /* ------------------------------------------------------------ Exponents (evaluate powers) */
  T({
    id: 'powers-eval', title: 'Evaluating Powers', instr: 'Evaluate each expression.',
    space: 'sm', cols: 3,
    subs: [{ id: 'pos', label: 'Whole number bases' }, { id: 'neg', label: 'Negative bases' }, { id: 'frac', label: 'Fraction & decimal bases' }, { id: 'zero', label: 'Zero & negative exponents' }],
    gen({ d, sub }) {
      if (sub === 'pos') {
        const b = MU.randInt(2, MU.byDiff(d, 6, 10, 12)), e = MU.randInt(2, b <= 3 ? 6 : b <= 5 ? 4 : 3);
        const v = Math.pow(b, e);
        return { qtex: `${b}^{${e}}`, atex: String(v), wrongTex: nd(v, [b * e, Math.pow(e, b), b + e]) };
      }
      if (sub === 'neg') {
        const b = MU.randInt(2, MU.byDiff(d, 5, 6, 10)), e = MU.randInt(2, b <= 3 ? 5 : 3);
        const paren = MU.chance(0.55);
        const v = paren ? Math.pow(-b, e) : -Math.pow(b, e);
        return { qtex: paren ? `(-${b})^{${e}}` : `-${b}^{${e}}`, key: `${paren}${b}^${e}`, atex: String(v), wrongTex: nd(v, [-v, -b * e, b * e]) };
      }
      if (sub === 'frac') {
        if (MU.chance(0.5)) {
          const n = MU.randInt(1, 5), dd = MU.randIntExcept(2, 7, [n]), e = MU.randInt(2, 3);
          const f = F(n, dd);
          return { qtex: `\\left(${f.tex()}\\right)^{${e}}`, atex: f.pow(e).tex(), wrongTex: [F(n * e, dd * e).tex(), F(n, Math.pow(dd, e)).tex(), F(Math.pow(n, e), dd).tex()] };
        }
        const dv = MU.randInt(1, 9) / 10 + (d === 3 ? MU.randInt(0, 2) : 0), e = MU.randInt(2, 3);
        return { qtex: `${MU.fmtDec(dv)}^{${e}}`, atex: MU.fmtDec(Math.pow(dv, e), 6), wrongTex: [MU.fmtDec(dv * e, 6), MU.fmtDec(Math.pow(dv, e) * 10, 6), MU.fmtDec(Math.pow(dv, e) / 10, 6)] };
      }
      const b = MU.randInt(2, MU.byDiff(d, 5, 6, 10));
      const kind = MU.randInt(0, 2);
      if (kind === 0) return { qtex: `${MU.chance(0.5) ? b : '(-' + b + ')'}^{0}`, key: 'z' + b + Math.random(), atex: '1', wrongTex: ['0', String(b), String(-b)] };
      const e = MU.randInt(1, b <= 3 ? 4 : 2);
      const neg = d === 3 && MU.chance(0.5);
      const base = neg ? `(-${b})` : String(b);
      const val = F(1, Math.pow(neg ? -b : b, e));
      return { qtex: `${base}^{-${e}}`, atex: val.tex(), wrongTex: [String(-Math.pow(b, e)), val.neg().tex(), F(1, b * e).tex()] };
    },
  });

  /* ------------------------------------------------------------ Scientific notation */
  const sciTex = (c, e) => `${MU.fmtDec(c, 4)} \\times 10^{${e}}`;
  T({
    id: 'sci-notation', title: 'Scientific Notation', instr: 'Write each number in the indicated form.',
    space: 'sm', cols: 2,
    subs: [{ id: 'toSci', label: 'Standard → scientific' }, { id: 'toStd', label: 'Scientific → standard' }, { id: 'mul', label: 'Multiply' }, { id: 'div', label: 'Divide' }],
    gen({ d, sub }) {
      const coef = () => MU.randInt(11, 99) / 10 + (d === 3 ? MU.randInt(0, 9) / 100 : 0);
      const ex = () => MU.randIntNonZero(MU.byDiff(d, -4, -7, -12), MU.byDiff(d, 6, 9, 14));
      if (sub === 'toSci' || sub === 'toStd') {
        const c = MU.round(coef(), 2), e = ex();
        const std = stdForm(c, e);
        if (sub === 'toSci') return { q: `${m(std)} in scientific notation`, atex: sciTex(c, e), wrongTex: [sciTex(c, -e), sciTex(c, e + 1), sciTex(c * 10, e - 1)] };
        return { q: `${m(sciTex(c, e))} in standard form`, atex: std, wrongTex: [stdForm(c, -e), stdForm(c, e + 1), stdForm(c, e - 1)] };
      }
      // multiply / divide; normalise result
      const a = MU.randInt(11, 90) / 10, b = MU.randInt(11, 90) / 10;
      const e1 = ex(), e2 = ex();
      if (sub === 'mul') {
        const [c, e] = normSci(a * b, e1 + e2);
        return { qtex: `(${sciTex(a, e1)})(${sciTex(b, e2)})`, atex: sciTex(MU.round(c, 3), e), wrongTex: [sciTex(MU.round(c, 3), e1 * e2), sciTex(MU.round(a + b, 3), e1 + e2), sciTex(MU.round(c, 3), e + 1)] };
      }
      const [prod, pe] = normSci(MU.round(a * b, 4), e1);
      const [c, e] = normSci(prod / b, pe - e2);
      return { qtex: `\\frac{${sciTex(prod, pe)}}{${sciTex(b, e2)}}`, atex: sciTex(MU.round(c, 3), e), wrongTex: [sciTex(MU.round(c, 3), e1 + e2), sciTex(MU.round(c, 3), e - 1), sciTex(MU.round(prod * b, 3), e1 - e2)] };
    },
  });
  function normSci(c, e) { while (c >= 10) { c /= 10; e++; } while (c < 1) { c *= 10; e--; } return [MU.round(c, 6), e]; }
  function stdForm(c, e) {
    // exact decimal string for c * 10^e without float noise
    const digits = MU.fmtDec(c, 4).replace('.', '');
    const pointPos = MU.fmtDec(c, 4).indexOf('.') === -1 ? MU.fmtDec(c, 4).length : MU.fmtDec(c, 4).indexOf('.');
    let pos = pointPos + e;
    let s;
    if (pos <= 0) s = '0.' + '0'.repeat(-pos) + digits;
    else if (pos >= digits.length) s = digits + '0'.repeat(pos - digits.length);
    else s = digits.slice(0, pos) + '.' + digits.slice(pos);
    if (s.includes('.')) s = s.replace(/0+$/, '').replace(/\.$/, '');
    return MU.commas(s);
  }
  WS.stdForm = stdForm;

  /* ------------------------------------------------------------ Square roots */
  T({
    id: 'square-roots', title: 'Square Roots', instr: 'Evaluate or estimate each square root.',
    space: 'sm', cols: 3,
    subs: [{ id: 'perfect', label: 'Perfect squares' }, { id: 'estimate', label: 'Between two integers' }, { id: 'approx', label: 'Approximate (tenth)' }, { id: 'frac', label: 'Fractions & decimals' }],
    gen({ d, sub }) {
      if (sub === 'perfect') {
        const r = MU.randInt(1, MU.byDiff(d, 12, 15, 25));
        const neg = d > 1 && MU.chance(0.3);
        return { qtex: `${neg ? '-' : ''}\\sqrt{${r * r}}`, atex: String(neg ? -r : r), wrongTex: nd(neg ? -r : r, [r * 2, (neg ? r : -r), r * r / 2]) };
      }
      if (sub === 'estimate') {
        const lo = MU.randInt(2, MU.byDiff(d, 9, 14, 30));
        const n = MU.randInt(lo * lo + 1, (lo + 1) * (lo + 1) - 1);
        return { q: `${m(`\\sqrt{${n}}`)} lies between which two consecutive integers?`, a: `${m(lo)} and ${m(lo + 1)}`, wrong: [`${m(lo - 1)} and ${m(lo)}`, `${m(lo + 1)} and ${m(lo + 2)}`, `${m(Math.floor(n / 2))} and ${m(Math.floor(n / 2) + 1)}`] };
      }
      if (sub === 'approx') {
        let n; do { n = MU.randInt(2, MU.byDiff(d, 50, 150, 500)); } while (MU.isPerfectSquare(n));
        const v = MU.fmtDec(Math.sqrt(n), 1);
        return { q: `${m(`\\sqrt{${n}}`)} to the nearest tenth`, atex: v, wrongTex: [MU.fmtDec(n / 2, 1), MU.fmtDec(Math.sqrt(n) + 0.3, 1), MU.fmtDec(Math.sqrt(n) - 0.4, 1)] };
      }
      if (MU.chance(0.5)) {
        const a = MU.randInt(1, 12), b = MU.randIntExcept(2, 13, [a]);
        const f = F(a, b);
        return { qtex: `\\sqrt{${F(f.n * f.n, f.d * f.d).tex()}}`, atex: f.tex(), wrongTex: [F(f.n * f.n, f.d).tex(), F(f.n, f.d * f.d).tex(), f.inv().tex()] };
      }
      const r = MU.randInt(1, 20) / 10;
      return { qtex: `\\sqrt{${MU.fmtDec(r * r, 4)}}`, atex: MU.fmtDec(r, 2), wrongTex: [MU.fmtDec(r * r / 2, 4), MU.fmtDec(r * 10, 2), MU.fmtDec(r / 10, 3)] };
    },
  });

  /* ------------------------------------------------------------ GCF, LCM, prime factorization */
  T({
    id: 'gcf-lcm', title: 'GCF, LCM & Prime Factorization', instr: 'Answer each question.',
    space: 'sm', cols: 3,
    subs: [{ id: 'gcf', label: 'GCF' }, { id: 'lcm', label: 'LCM' }, { id: 'prime', label: 'Prime factorization' }],
    gen({ d, sub }) {
      if (sub === 'prime') {
        const ps = [2, 2, 3, 3, 5, 7, 11, 13];
        let n = 1; const k = MU.randInt(MU.byDiff(d, 2, 3, 4), MU.byDiff(d, 3, 4, 6));
        for (let i = 0; i < k; i++) n *= MU.pick(d === 1 ? [2, 3, 5] : ps);
        if (n < 8 || n > 3000) n = 2 * 2 * 3 * MU.pick([3, 5, 7]);
        const f = MU.primeFactors(n);
        const counts = {}; f.forEach((p) => { counts[p] = (counts[p] || 0) + 1; });
        const tex = Object.keys(counts).map((p) => (counts[p] > 1 ? `${p}^{${counts[p]}}` : p)).join(' \\cdot ');
        return { q: `Prime factorization of ${m(n)}`, atex: tex, wrongTex: [f.slice(0, -1).join(' \\cdot ') + ` \\cdot ${f[f.length - 1] * 2}`, `2 \\cdot ${n / 2}`, f.concat([2]).join(' \\cdot ')], key: 'p' + n };
      }
      const g = MU.randInt(2, MU.byDiff(d, 6, 12, 15));
      let a = MU.randInt(1, 9), b = MU.randIntExcept(1, 9, [a]);
      while (MU.gcd(a, b) !== 1) b = MU.randIntExcept(1, 11, [a]);
      const nums = [a * g, b * g];
      if (d === 3) { let c = MU.randInt(2, 9); nums.push(c * g); }
      const G = MU.gcdList(nums), L = nums.reduce((x, y) => MU.lcm(x, y));
      const lbl = nums.join(', ');
      if (sub === 'gcf') return { q: `GCF of ${m(lbl)}`, atex: String(G), wrongTex: nd(G, [L, G * 2, Math.min(...nums)]) };
      return { q: `LCM of ${m(lbl)}`, atex: String(L), wrongTex: nd(L, [G, nums.reduce((x, y) => x * y), L * 2]) };
    },
  });

  /* ------------------------------------------------------------ Absolute value & comparing rationals */
  T({
    id: 'compare-rational', title: 'Absolute Value & Comparing Numbers', instr: 'Answer each question.',
    space: 'sm', cols: 2,
    subs: [{ id: 'abs', label: 'Evaluate absolute value' }, { id: 'compare', label: 'Compare (<, >, =)' }, { id: 'order', label: 'Order from least to greatest' }],
    gen({ d, sub }) {
      if (sub === 'abs') {
        const a = MU.randIntNonZero(-20, 20), b = MU.randIntNonZero(-20, 20);
        const k = MU.randInt(0, d);
        if (k === 0) return { qtex: `|${a}|`, atex: String(Math.abs(a)), wrongTex: nd(Math.abs(a), [-Math.abs(a), a + 1]) };
        if (k === 1) return { qtex: `|${a}| + |${b}|`, atex: String(Math.abs(a) + Math.abs(b)), wrongTex: nd(Math.abs(a) + Math.abs(b), [Math.abs(a + b), a + b]) };
        if (k === 2) return { qtex: `|${a} ${MU.signTerm(b).trim()}|`.replace('| ', '|'), atex: String(Math.abs(a + b)), wrongTex: nd(Math.abs(a + b), [Math.abs(a) + Math.abs(b), a + b]) };
        return { qtex: `-|${a}| \\cdot |${b}|`, atex: String(-Math.abs(a * b)), wrongTex: nd(-Math.abs(a * b), [Math.abs(a * b), a * b]) };
      }
      const rnd = () => {
        const t = MU.randInt(0, MU.byDiff(d, 1, 2, 3));
        if (t === 0) { const v = MU.randIntNonZero(-12, 12); return { v, tex: String(v) }; }
        if (t === 1) { const v = MU.randIntNonZero(-99, 99) / 10; return { v, tex: MU.fmtDec(v) }; }
        if (t === 2) { const f = F(MU.randIntNonZero(-11, 11), MU.randInt(2, 9)); return { v: f.valueOf(), tex: f.tex({ mixed: true }) }; }
        const v = MU.randIntNonZero(-30, 30) / 4; return { v, tex: `|${MU.fmtDec(-v)}|`, abs: true, vv: Math.abs(v) };
      };
      if (sub === 'compare') {
        const x = rnd(), y = MU.chance(0.12) ? x : rnd();
        const xv = x.abs ? x.vv : x.v, yv = y.abs ? y.vv : y.v;
        const s = Math.abs(xv - yv) < 1e-9 ? '=' : xv < yv ? '<' : '>';
        return { q: `${m(x.tex)} &nbsp;&#9711;&nbsp; ${m(y.tex)}`, atex: `${x.tex} ${s} ${y.tex}`, noMC: true };
      }
      const k = MU.byDiff(d, 4, 5, 5);
      const vals = []; const used = new Set();
      while (vals.length < k) { const r = rnd(); const v = r.abs ? r.vv : r.v; if (!used.has(v)) { used.add(v); vals.push({ ...r, val: v }); } }
      const sorted = vals.slice().sort((p, q) => p.val - q.val);
      return { q: m(vals.map((v) => v.tex).join(',\\ ')), atex: sorted.map((v) => v.tex).join(',\\ '), wrongTex: [sorted.slice().reverse().map((v) => v.tex).join(',\\ '), vals.slice().sort((p, q) => Math.abs(p.val) - Math.abs(q.val)).map((v) => v.tex).join(',\\ '), MU.shuffle(sorted.slice()).map((v) => v.tex).join(',\\ ')] };
    },
  });
})();
