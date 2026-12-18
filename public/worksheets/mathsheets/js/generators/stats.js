/* =====================================================================
 * stats.js — data management & probability & financial literacy:
 * measures of central tendency, box plots, scatter plots, probability,
 * compound interest / appreciation / depreciation.
 * ===================================================================== */
(function () {
  'use strict';
  const T = WS.topic, m = WS.m, F = MU.F;
  const S = SVG;
  const median = (arr) => { const a = arr.slice().sort((x, y) => x - y); const n = a.length; return n % 2 ? a[(n - 1) / 2] : (a[n / 2 - 1] + a[n / 2]) / 2; };
  const fmt = (x) => MU.fmtDec(x, 2);

  /* ---------------- Mean, median, mode, range ---------------- */
  T({
    id: 'stats-measures', title: 'Mean, Median, Mode & Range', instr: 'Find the indicated measures for each data set. Round to the nearest tenth if necessary.',
    space: 'sm', cols: 2,
    subs: [{ id: 'all', label: 'Mean, median, mode, range' }, { id: 'missing', label: 'Find a missing value' }, { id: 'outlier', label: 'Effect of an outlier' }],
    gen({ d, sub }) {
      const n = MU.randInt(MU.byDiff(d, 5, 7, 8), MU.byDiff(d, 7, 10, 12));
      const lo = MU.byDiff(d, 1, 10, -20), hi = MU.byDiff(d, 20, 60, 100);
      let data = Array.from({ length: n }, () => MU.randInt(lo, hi));
      if (MU.chance(0.7)) data[MU.randInt(0, n - 1)] = data[0]; // usually a mode
      const list = m(data.join(',\\ '));
      const mean = MU.sum(data) / n;
      if (sub === 'missing') {
        const target = MU.round(mean, 0) + MU.randInt(-2, 2);
        const k = n + 1;
        const x = target * k - MU.sum(data);
        if (x < lo - 30 || x > hi + 40) return this.gen({ d, sub });
        return { q: `The mean of ${list} and one more number is ${m(target)}. Find the missing number.`, atex: String(x), wrongTex: MU.numDistractors(x, [target * n - MU.sum(data), target, x + n]) };
      }
      if (sub === 'outlier') {
        const out = hi * 3 + MU.randInt(0, 50);
        const d2 = data.concat([out]);
        const m1 = mean, m2 = MU.sum(d2) / d2.length;
        return { q: `Data: ${list}. Find the mean and median, then find them again after adding the outlier ${m(out)}.`, a: `before: mean ${m(MU.fmtDec(m1, 1))}, median ${m(fmt(median(data)))}; after: mean ${m(MU.fmtDec(m2, 1))}, median ${m(fmt(median(d2)))}`, noMC: true };
      }
      const counts = {}; data.forEach((v) => { counts[v] = (counts[v] || 0) + 1; });
      const maxC = Math.max(...Object.values(counts));
      const modes = maxC === 1 ? 'none' : Object.keys(counts).filter((k) => counts[k] === maxC).map(Number).sort((a, b) => a - b).join(', ');
      const range = Math.max(...data) - Math.min(...data);
      return { q: list, a: `mean ${m(MU.fmtDec(mean, 1))}, median ${m(fmt(median(data)))}, mode ${modes === 'none' ? 'none' : m(modes)}, range ${m(range)}`, noMC: true };
    },
  });

  /* ---------------- Box plots & quartiles ---------------- */
  function quartiles(arr) {
    const a = arr.slice().sort((x, y) => x - y), n = a.length;
    const lower = a.slice(0, Math.floor(n / 2)), upper = a.slice(Math.ceil(n / 2));
    return { min: a[0], q1: median(lower), med: median(a), q3: median(upper), max: a[n - 1] };
  }
  function boxPlot(q, lo, hi, cls = '') {
    const W = 280, pad = 18, H = 70;
    const X = (v) => pad + (v - lo) * (W - 2 * pad) / (hi - lo);
    const y = 24;
    let b = '';
    const step = (hi - lo) <= 20 ? 1 : (hi - lo) <= 50 ? 5 : 10;
    b += S.line(pad, 52, W - pad, 52, { w: 1 });
    for (let v = lo; v <= hi; v += step) {
      b += S.line(X(v), 49, X(v), 55, { w: 0.8 });
      if ((v - lo) % (step * ((hi - lo) / step > 12 ? 2 : 1)) === 0) b += S.text(X(v), 63, String(v), { size: 9 });
    }
    b += `<g class="${cls}">` + S.line(X(q.min), y, X(q.q1), y, { stroke: 'currentColor' }) + S.line(X(q.q3), y, X(q.max), y, { stroke: 'currentColor' }) +
      `<rect x="${X(q.q1)}" y="${y - 12}" width="${X(q.q3) - X(q.q1)}" height="24" fill="none" stroke="currentColor" stroke-width="1.5"/>` +
      S.line(X(q.med), y - 12, X(q.med), y + 12, { stroke: 'currentColor' }) + S.line(X(q.min), y - 7, X(q.min), y + 7, { stroke: 'currentColor' }) + S.line(X(q.max), y - 7, X(q.max), y + 7, { stroke: 'currentColor' }) + '</g>';
    return `<svg class="fig" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg" font-family="Times New Roman, serif">${b}</svg>`;
  }
  T({
    id: 'box-plots', title: 'Box Plots & Quartiles', instr: 'Answer each question.',
    space: 'md', cols: 2,
    subs: [{ id: 'five', label: 'Five-number summary' }, { id: 'read', label: 'Read a box plot' }, { id: 'draw', label: 'Draw a box plot' }],
    gen({ d, sub }) {
      const n = MU.randInt(MU.byDiff(d, 7, 9, 11), MU.byDiff(d, 9, 12, 15));
      const lo = MU.randInt(0, 20), span = MU.byDiff(d, 20, 40, 60);
      const data = Array.from({ length: n }, () => MU.randInt(lo, lo + span)).sort((a, b) => a - b);
      const q = quartiles(data);
      const axLo = Math.floor(lo / 5) * 5, axHi = Math.ceil((lo + span) / 5) * 5;
      const summary = `min ${m(fmt(q.min))}, Q1 ${m(fmt(q.q1))}, median ${m(fmt(q.med))}, Q3 ${m(fmt(q.q3))}, max ${m(fmt(q.max))}; IQR ${m(fmt(q.q3 - q.q1))}`;
      if (sub === 'read') {
        const qq = { min: MU.randInt(axLo, axLo + 5), q1: 0, med: 0, q3: 0, max: 0 };
        qq.q1 = qq.min + MU.randInt(2, 8); qq.med = qq.q1 + MU.randInt(1, 8); qq.q3 = qq.med + MU.randInt(1, 8); qq.max = Math.min(axHi + 10, qq.q3 + MU.randInt(2, 10));
        const hi2 = Math.ceil(qq.max / 5) * 5;
        return { q: 'State the five-number summary, the range, and the interquartile range.', fig: boxPlot(qq, axLo, hi2), a: `${qq.min}, ${qq.q1}, ${qq.med}, ${qq.q3}, ${qq.max}; range ${m(qq.max - qq.min)}; IQR ${m(qq.q3 - qq.q1)}`, noMC: true };
      }
      if (sub === 'draw') {
        return { q: `Draw a box plot for: ${m(data.join(',\\ '))}`, fig: boxPlot({ min: axLo, q1: axLo, med: axLo, q3: axLo, max: axLo }, axLo, axHi, 'blank-plot'), afig: boxPlot(q, axLo, axHi, 'ans'), afigReplaces: true, a: summary, noMC: true };
      }
      return { q: `Find the five-number summary and IQR: ${m(MU.shuffle(data.slice()).join(',\\ '))}`, a: summary, noMC: true };
    },
  });

  /* ---------------- Scatter plots & correlation ---------------- */
  function scatter(points, opts = {}) {
    const W = 200, H = 170, pad = 26;
    const X = (x) => pad + x * (W - pad - 8) / 10, Y = (y) => H - pad - y * (H - pad - 8) / 10;
    let b = S.line(pad, H - pad, W - 6, H - pad, { w: 1.2 }) + S.line(pad, H - pad, pad, 6, { w: 1.2 });
    for (let i = 1; i <= 10; i++) { b += S.line(X(i), H - pad, X(i), 6, { stroke: '#888', w: 1 }) + S.line(pad, Y(i), W - 6, Y(i), { stroke: '#888', w: 1 }); if (i % 2 === 0) { b += S.text(X(i), H - pad + 10, String(i * (opts.xs || 1)), { size: 8 }) + S.text(pad - 8, Y(i), String(i * (opts.ys || 1)), { size: 8 }); } }
    points.forEach((p) => { b += `<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="2.6" fill="#000"/>`; });
    if (opts.line) b += `<line class="ans" x1="${X(0)}" y1="${Y(opts.line.b)}" x2="${X(10)}" y2="${Y(opts.line.m * 10 + opts.line.b)}" stroke="currentColor" stroke-width="1.6"/>`;
    if (opts.xl) b += S.text((W + pad) / 2, H - 4, opts.xl, { size: 9 }) + `<text x="9" y="${(H - pad) / 2}" font-size="9" text-anchor="middle" transform="rotate(-90 9 ${(H - pad) / 2})">${S.esc(opts.yl)}</text>`;
    return `<svg class="fig" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg" font-family="Times New Roman, serif">${b}</svg>`;
  }
  const CONTEXTS = [['Hours studied', 'Test score', 1, 10, 'positive'], ['Temperature (°C)', 'Hot drinks sold', 3, 5, 'negative'], ['Age of car (years)', 'Value (thousands of dollars)', 1, 3, 'negative'], ['Height (cm ÷ 20)', 'Shoe size', 20, 1, 'positive'], ['Shoe size', 'Test score', 1, 10, 'none'], ['Hours of TV', 'Sleep (h)', 1, 1, 'negative'], ['Practice (h)', 'Free throws made', 1, 2, 'positive']];
  T({
    id: 'scatter-plots', title: 'Scatter Plots & Correlation', instr: 'Answer each question about the scatter plot.',
    space: 'lg', cols: 2,
    subs: [{ id: 'corr', label: 'Describe the correlation' }, { id: 'predict', label: 'Line of best fit & predict' }],
    gen({ d, sub }) {
      const kind = sub === 'predict' ? MU.pick(['positive', 'negative']) : MU.pick(['positive', 'negative', 'none']);
      const strong = MU.chance(0.5);
      const mm = kind === 'positive' ? MU.randInt(5, 9) / 10 : kind === 'negative' ? -MU.randInt(5, 9) / 10 : 0;
      const b0 = kind === 'negative' ? MU.randInt(8, 10) : kind === 'positive' ? MU.randInt(0, 2) : MU.randInt(3, 6);
      const noise = kind === 'none' ? 3.5 : strong ? 0.6 : 1.6;
      const pts = [];
      for (let i = 0; i < MU.byDiff(d, 10, 12, 14); i++) {
        const x = MU.randInt(5, 95) / 10;
        let y = mm * x + b0 + (MU.random() * 2 - 1) * noise;
        if (kind === 'none') y = MU.randInt(5, 95) / 10;
        y = Math.max(0.3, Math.min(9.7, y));
        pts.push([x, y]);
      }
      const ctx = MU.pick(CONTEXTS.filter((c) => c[4] === kind)) || CONTEXTS[0];
      if (sub === 'corr') {
        const desc = kind === 'none' ? 'No correlation' : `${strong ? 'Strong' : 'Weak'} ${kind} correlation`;
        return { q: 'Describe the correlation (strength and direction).', fig: scatter(pts, { xl: ctx[0], yl: ctx[1], xs: ctx[2], ys: ctx[3] }), a: desc, wrong: ['Strong positive correlation', 'Weak positive correlation', 'Strong negative correlation', 'Weak negative correlation', 'No correlation'].filter((w) => w !== desc).slice(0, 3), key: pts.map((p) => p.join()).join() };
      }
      const xq = MU.randInt(2, 9);
      const yq = mm * xq + b0;
      return { q: `Draw a line of best fit. Use it to estimate ${ctx[1].toLowerCase()} when ${ctx[0].toLowerCase()} is ${xq * ctx[2]}.`, fig: scatter(pts, { xl: ctx[0], yl: ctx[1], xs: ctx[2], ys: ctx[3] }), afig: scatter(pts, { xl: ctx[0], yl: ctx[1], xs: ctx[2], ys: ctx[3], line: { m: mm, b: b0 } }), afigReplaces: true, a: `about ${m(MU.fmtDec(yq * ctx[3], 0))} (answers will vary)`, noMC: true };
    },
  });

  /* ---------------- Probability ---------------- */
  const COLORS = ['red', 'blue', 'green', 'yellow', 'purple', 'white', 'black'];
  T({
    id: 'probability', title: 'Probability', instr: 'Find each probability. Write answers as fractions in simplest form.',
    space: 'sm', cols: 2,
    subs: [{ id: 'simple', label: 'Simple events' }, { id: 'complement', label: 'Complementary events' }, { id: 'indep', label: 'Independent events' }, { id: 'dep', label: 'Dependent events (no replacement)' }, { id: 'count', label: 'Sample space & counting' }],
    gen({ d, sub }) {
      const cols = MU.pickN(COLORS, 3);
      const nums = cols.map(() => MU.randInt(1, MU.byDiff(d, 6, 9, 12)));
      const tot = MU.sum(nums);
      const bag = `A bag has ${cols.map((c, i) => `${nums[i]} ${c}`).join(', ').replace(/, ([^,]*)$/, ', and $1')} marbles.`;
      const fr = (a, b) => F(a, b).tex();
      const wr = (a, b) => [fr(b - a || 1, b), fr(a, b + 1), fr(Math.min(a + 1, b), b), fr(a, Math.max(b - 1, a + 1))];
      if (sub === 'simple') {
        const k = MU.randInt(0, 2);
        if (MU.chance(0.4)) { // die
          const ev = MU.pick([['an even number', 3], ['a number greater than 4', 2], ['a 6', 1], ['a prime number', 3], ['a multiple of 3', 2], ['a number less than 3', 2]]);
          return { q: `A standard number cube is rolled. P(${ev[0]})`, atex: fr(ev[1], 6), wrongTex: wr(ev[1], 6), key: ev[0] };
        }
        return { q: `${bag} One marble is picked at random. P(${cols[k]})`, atex: fr(nums[k], tot), wrongTex: wr(nums[k], tot) };
      }
      if (sub === 'complement') {
        const k = MU.randInt(0, 2);
        return { q: `${bag} One marble is picked. P(not ${cols[k]})`, atex: fr(tot - nums[k], tot), wrongTex: wr(tot - nums[k], tot) };
      }
      if (sub === 'indep') {
        if (MU.chance(0.5)) {
          const a = MU.pick([['heads', 1, 2], ['tails', 1, 2]]), b = MU.pick([['a 3', 1], ['an odd number', 3], ['a number less than 5', 4], ['a 5 or 6', 2]]);
          return { q: `A coin is tossed and a number cube is rolled. P(${a[0]} and ${b[0]})`, atex: fr(b[1], 12), wrongTex: [fr(b[1] + 6, 12), fr(b[1], 8), fr(b[1] + 1, 12)], key: a[0] + b[0] };
        }
        const i = MU.randInt(0, 2), j = MU.randInt(0, 2);
        return { q: `${bag} A marble is picked, replaced, and a second marble is picked. P(${cols[i]}, then ${cols[j]})`, atex: fr(nums[i] * nums[j], tot * tot), wrongTex: [fr(nums[i] + nums[j], tot * 2), fr(nums[i] * (nums[j] - (i === j ? 1 : 0)) || 1, tot * (tot - 1)), fr(nums[i] * nums[j], tot * 2)] };
      }
      if (sub === 'dep') {
        const i = MU.randInt(0, 2), j = MU.randInt(0, 2);
        const second = nums[j] - (i === j ? 1 : 0);
        if (second <= 0) return this.gen({ d, sub });
        return { q: `${bag} Two marbles are picked without replacement. P(${cols[i]}, then ${cols[j]})`, atex: fr(nums[i] * second, tot * (tot - 1)), wrongTex: [fr(nums[i] * nums[j], tot * tot), fr(nums[i] + second, tot + tot - 1), fr(nums[i] * nums[j], tot * (tot - 1)) === fr(nums[i] * second, tot * (tot - 1)) ? fr(nums[i], tot) : fr(nums[i] * nums[j], tot * (tot - 1))] };
      }
      // counting
      const a = MU.randInt(2, 6), b = MU.randInt(2, 5), c = d >= 2 ? MU.randInt(2, 4) : 1;
      const what = MU.pick([['shirts', 'pants', 'hats', 'outfits'], ['appetizers', 'main dishes', 'desserts', 'meals'], ['bread types', 'fillings', 'sauces', 'sandwiches']]);
      const total = a * b * c;
      return { q: `There are ${a} ${what[0]}, ${b} ${what[1]}${c > 1 ? `, and ${c} ${what[2]}` : ''}. How many different ${what[3]} are possible (one of each)?`, atex: String(total), wrongTex: MU.numDistractors(total, [a + b + c, a * b, total * 2]) };
    },
  });

  /* ---------------- Compound interest, appreciation, depreciation ---------------- */
  T({
    id: 'compound-interest', title: 'Simple & Compound Interest', instr: 'Solve each problem. Round money to the nearest cent.',
    space: 'md', cols: 2,
    subs: [{ id: 'compound', label: 'Compound interest' }, { id: 'compare', label: 'Simple vs compound' }, { id: 'appreciate', label: 'Appreciation' }, { id: 'depreciate', label: 'Depreciation' }],
    gen({ d, sub }) {
      const nm = MU.pick(WS.NAMES);
      const P = MU.randInt(5, 100) * MU.byDiff(d, 100, 50, 37);
      const r = MU.pick(MU.byDiff(d, [2, 3, 4, 5, 6], [2.5, 3.5, 4.5, 5.25, 6], [1.75, 2.8, 3.9, 4.65, 7.2]));
      const t = MU.randInt(2, MU.byDiff(d, 5, 10, 20));
      const $ = MU.money;
      if (sub === 'compound') {
        const n = d === 1 ? 1 : MU.pick([1, 2, 4, 12]);
        const nName = { 1: 'annually', 2: 'semi-annually', 4: 'quarterly', 12: 'monthly' }[n];
        const A = P * Math.pow(1 + r / 100 / n, n * t);
        return { q: `${nm} invests ${m($(P))} at ${m(MU.fmtDec(r) + '\\%')} per year, compounded ${nName}. Find the amount after ${t} years and the interest earned.`, a: `${m(`A = ${$(A)}`)}; interest ${m($(A - P))}`, wrong: [`${m(`A = ${$(P * (1 + r / 100 * t))}`)}; interest ${m($(P * r / 100 * t))}`, `${m(`A = ${$(P * Math.pow(1 + r / 100, t))}`)}; interest ${m($(P * Math.pow(1 + r / 100, t) - P))}`, `${m(`A = ${$(A * 1.1)}`)}; interest ${m($(A * 1.1 - P))}`].filter((w, i) => !(n === 1 && i === 1)) };
      }
      if (sub === 'compare') {
        const S1 = P * (1 + r / 100 * t), C1 = P * Math.pow(1 + r / 100, t);
        return { q: `${m($(P))} is invested for ${t} years at ${m(MU.fmtDec(r) + '\\%')} per year. How much more is earned with interest compounded annually than with simple interest?`, atex: $(C1 - S1), wrongTex: [$(C1 - P), $(S1 - P), $((C1 - S1) * 2)] };
      }
      const V = MU.randInt(10, 60) * 1000, rate = MU.pick([5, 8, 10, 12, 15, 20, 25]), yrs = MU.randInt(2, 8);
      if (sub === 'appreciate') {
        const item = MU.pick(['house', 'painting', 'rare coin collection', 'cottage']);
        const VV = sub === 'appreciate' && item.includes('house') ? V * 10 : V;
        const A = VV * Math.pow(1 + rate / 100 / 2, yrs);
        return { q: `A ${item} worth ${m($(VV))} appreciates by ${m(rate / 2 + '\\%')} per year. What is it worth after ${yrs} years?`, atex: $(A), wrongTex: [$(VV * (1 + rate / 200 * yrs)), $(VV * Math.pow(1 - rate / 200, yrs)), $(A + VV * rate / 200)] };
      }
      const item = MU.pick(['car', 'laptop', 'snowmobile', 'boat']);
      const A = V * Math.pow(1 - rate / 100, yrs);
      return { q: `A ${item} bought for ${m($(V))} depreciates by ${m(rate + '\\%')} per year. What is it worth after ${yrs} years?`, atex: $(A), wrongTex: [$(V * (1 - rate / 100 * yrs)), $(V * Math.pow(1 + rate / 100, yrs)), $(V - V * rate / 100)] };
    },
  });
})();
