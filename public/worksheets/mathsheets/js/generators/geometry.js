/* =====================================================================
 * geometry.js — Pythagorean theorem, distance & midpoint, area &
 * perimeter, circles, arcs & sectors, volume, surface area, angle
 * relationships, parallel lines, triangle & polygon angles, similar
 * triangles, trigonometry (ratios, sine/cosine law), special right
 * triangles, equations of circles, transformations, analytic geometry,
 * unit conversions.
 * ===================================================================== */
(function () {
  'use strict';
  const T = WS.topic, m = WS.m, F = MU.F, Frac = MU.Frac;
  const D1 = (x) => MU.fmtDec(x, 1);
  const deg = (x) => `${x}^{\\circ}`;
  const u = (x, unit, p = '') => `${x}\\text{ ${unit}}${p}`;
  const TRIPLES = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [6, 8, 10], [9, 12, 15], [20, 21, 29], [9, 40, 41], [12, 16, 20], [15, 20, 25], [10, 24, 26], [12, 35, 37]];

  /* ---------------- Pythagorean theorem ---------------- */
  T({
    id: 'pythagorean', title: 'The Pythagorean Theorem', instr: (o) => `Find the missing side of each right triangle.${o.ans === 'dec' ? ' Round to the nearest tenth.' : ' Leave answers in simplest radical form.'}`,
    space: 'lg', cols: 2,
    subs: [{ id: 'hyp', label: 'Find the hypotenuse' }, { id: 'leg', label: 'Find a leg' }, { id: 'word', label: 'Word problems' }, { id: 'converse', label: 'Is it a right triangle?' }],
    opts: [{ id: 'ans', label: 'Answers', choices: [{ v: 'exact', l: 'Exact (radicals)' }, { v: 'dec', l: 'Decimal (tenth)' }] }],
    gen({ d, sub, opts }) {
      let a, b;
      if (d === 1) { const t = MU.pick(TRIPLES); [a, b] = MU.chance(0.5) ? [t[0], t[1]] : [t[1], t[0]]; }
      else { a = MU.randInt(2, MU.byDiff(d, 12, 15, 25)); b = MU.randInt(2, MU.byDiff(d, 12, 15, 25)); }
      const c2 = a * a + b * b;
      const fmt = (sq) => (opts.ans === 'dec' && !MU.isPerfectSquare(sq) ? D1(Math.sqrt(sq)) : MU.sqrtTex(sq));
      const unit = MU.pick(['cm', 'm', 'in', 'ft', 'km', 'mm']);
      if (sub === 'converse') {
        const right = MU.chance(0.5);
        const t = MU.pick(TRIPLES).map((x) => x * (d === 3 ? MU.randInt(1, 3) : 1));
        if (!right) t[MU.randInt(0, 2)] += MU.pick([1, -1, 2]);
        const ok = t[0] * t[0] + t[1] * t[1] === t[2] * t[2];
        return { q: `Side lengths ${m(t.join(',\\ '))}. Is it a right triangle?`, a: ok ? `Yes: ${m(`${t[0]}^{2} + ${t[1]}^{2} = ${t[2]}^{2}`)}` : `No: ${m(`${t[0]}^{2} + ${t[1]}^{2} \\ne ${t[2]}^{2}`)}`, noMC: true };
      }
      if (sub === 'word') {
        const kind = MU.randInt(0, 3);
        if (kind === 0) { const L = Math.max(a, b) + MU.randInt(1, 4), h = Math.min(a, b); const base2 = L * L - h * h; return { q: `A ${L} m ladder leans against a wall. Its top is ${h} m above the ground. How far is the foot of the ladder from the wall?`, atex: u(fmt(base2), 'm'), wrongTex: [u(fmt(L * L + h * h), 'm'), u(L - h, 'm'), u(fmt(base2 + 2 * L), 'm')] }; }
        if (kind === 1) return { q: `A TV screen is ${a} in wide and ${b} in tall. How long is its diagonal?`, atex: u(fmt(c2), 'in'), wrongTex: [u(a + b, 'in'), u(fmt(Math.abs(a * a - b * b) || 2), 'in'), u(fmt(c2 + a), 'in')] };
        if (kind === 2) return { q: `${MU.pick(WS.NAMES)} walks ${a} km north and then ${b} km east. How far are they from the starting point (straight line)?`, atex: u(fmt(c2), 'km'), wrongTex: [u(a + b, 'km'), u(fmt(Math.abs(a * a - b * b) || 2), 'km'), u(fmt(c2 * 2), 'km')] };
        return { q: `A rectangular field is ${a * 10} m by ${b * 10} m. How long is a path along its diagonal?`, atex: u(fmt(c2 * 100), 'm'), wrongTex: [u((a + b) * 10, 'm'), u(fmt(Math.abs(a * a - b * b) * 100 || 200), 'm'), u(fmt(c2 * 10), 'm')] };
      }
      const orient = MU.randInt(0, 3);
      if (sub === 'hyp') {
        return { q: '', fig: SVG.rightTriangle({ a, b, la: `${a} ${unit}`, lb: `${b} ${unit}`, lc: 'x', orient }), atex: `x = ${u(fmt(c2), unit)}`, wrongTex: [`x = ${u(a + b, unit)}`, `x = ${u(fmt(Math.abs(a * a - b * b) || 1), unit)}`, `x = ${u(fmt(c2 + 1), unit)}`] };
      }
      // leg: hypotenuse integer-ish
      let c = d === 1 ? Math.round(Math.sqrt(c2)) : MU.randInt(Math.max(a, b) + 1, Math.max(a, b) + 8);
      const leg2 = c * c - a * a;
      return { q: '', fig: SVG.rightTriangle({ a, b: Math.sqrt(leg2), la: `${a} ${unit}`, lb: 'x', lc: `${c} ${unit}`, orient }), atex: `x = ${u(fmt(leg2), unit)}`, wrongTex: [`x = ${u(fmt(c * c + a * a), unit)}`, `x = ${u(c - a, unit)}`, `x = ${u(fmt(leg2 + 3), unit)}`] };
    },
  });

  /* ---------------- Distance & midpoint ---------------- */
  T({
    id: 'distance-midpoint', title: 'Distance & Midpoint', instr: (o) => `Answer each question.${o.ans === 'dec' ? ' Round distances to the nearest tenth.' : ' Leave distances in simplest radical form.'}`,
    space: 'sm', cols: 2,
    subs: [{ id: 'dist', label: 'Distance between points' }, { id: 'mid', label: 'Midpoint' }, { id: 'end', label: 'Find an endpoint' }],
    opts: [{ id: 'ans', label: 'Distances', choices: [{ v: 'exact', l: 'Exact (radicals)' }, { v: 'dec', l: 'Decimal (tenth)' }] }],
    gen({ d, sub, opts }) {
      const R = MU.byDiff(d, 8, 10, 15);
      const x1 = MU.randInt(-R, R), y1 = MU.randInt(-R, R);
      let x2 = MU.randInt(-R, R), y2 = MU.randInt(-R, R);
      if (x1 === x2 && y1 === y2) x2 += 3;
      const P1 = MU.ptTex(x1, y1), P2 = MU.ptTex(x2, y2);
      if (sub === 'dist') {
        if (d === 1) { const t = MU.pick(TRIPLES.slice(0, 6)); x2 = x1 + t[0] * MU.randSign(); y2 = y1 + t[1] * MU.randSign(); }
        const sq = (x2 - x1) ** 2 + (y2 - y1) ** 2;
        const fmt = (s) => (opts.ans === 'dec' && !MU.isPerfectSquare(s) ? D1(Math.sqrt(s)) : MU.sqrtTex(s));
        return { q: `Distance between ${m(MU.ptTex(x1, y1))} and ${m(MU.ptTex(x2, y2))}`, atex: fmt(sq), wrongTex: [fmt((x2 + x1) ** 2 + (y2 + y1) ** 2 || 2), String(Math.abs(x2 - x1) + Math.abs(y2 - y1)), fmt(sq + 1)] };
      }
      const mx = F(x1 + x2, 2), my = F(y1 + y2, 2);
      if (sub === 'mid') return { q: `Midpoint of ${m(P1)} and ${m(P2)}`, atex: `(${mx.tex()}, ${my.tex()})`, wrongTex: [`(${F(x2 - x1, 2).tex()}, ${F(y2 - y1, 2).tex()})`, `(${x1 + x2}, ${y1 + y2})`, `(${my.tex()}, ${mx.tex()})`] };
      // endpoint: given one endpoint and midpoint (integer midpoint)
      const Mx = MU.randInt(-R, R), My = MU.randInt(-R, R);
      return { q: `One endpoint is ${m(P1)} and the midpoint is ${m(MU.ptTex(Mx, My))}. Find the other endpoint.`, atex: MU.ptTex(2 * Mx - x1, 2 * My - y1), wrongTex: [MU.ptTex(F(Mx + x1, 2), F(My + y1, 2)), MU.ptTex(Mx - x1, My - y1), MU.ptTex(2 * Mx + x1, 2 * My + y1)] };
    },
  });

  /* ---------------- Area & perimeter ---------------- */
  T({
    id: 'area-perimeter', title: 'Area & Perimeter', instr: 'Find the area (or perimeter, if asked) of each figure.',
    space: 'lg', cols: 2,
    subs: [{ id: 'rect', label: 'Rectangles & squares' }, { id: 'tri', label: 'Triangles' }, { id: 'para', label: 'Parallelograms' }, { id: 'trap', label: 'Trapezoids' }, { id: 'perim', label: 'Perimeter' }, { id: 'composite', label: 'Composite figures' }],
    gen({ d, sub }) {
      const unit = MU.pick(['cm', 'm', 'mm', 'in', 'ft']);
      const n = () => (d === 3 ? MU.randInt(20, 180) / 10 : MU.randInt(2, MU.byDiff(d, 12, 20, 30)));
      const A = (x) => u(MU.fmtDec(x, 2), unit, '^{2}');
      if (sub === 'rect' || (sub === 'perim' && MU.chance(0.4))) {
        const w = n(), h = n();
        if (sub === 'perim') return { q: 'Find the perimeter.', fig: SVG.rect({ w, h, lw: `${D1(w)} ${unit}`, lh: `${D1(h)} ${unit}` }), atex: u(MU.fmtDec(2 * (w + h), 2), unit), wrongTex: [u(MU.fmtDec(w + h, 2), unit), A(w * h), u(MU.fmtDec(4 * w, 2), unit)] };
        return { q: '', fig: SVG.rect({ w, h, lw: `${D1(w)} ${unit}`, lh: `${D1(h)} ${unit}` }), atex: A(w * h), wrongTex: [A(2 * (w + h)), A(w * h / 2), A(w * h + w)] };
      }
      if (sub === 'tri' || sub === 'perim') {
        if (sub === 'perim') { const t = MU.pick(TRIPLES).map((x) => x * (d === 1 ? 1 : MU.randInt(1, 2))); return { q: 'Find the perimeter.', fig: SVG.triangle({ pts: [[0, 0], [t[0], 0], [0, t[1]]], right: 0, sides: [`${t[0]} ${unit}`, `${t[2]} ${unit}`, `${t[1]} ${unit}`] }), atex: u(t[0] + t[1] + t[2], unit), wrongTex: [A(t[0] * t[1] / 2), u(t[0] + t[1], unit), u(t[0] * t[1], unit)] }; }
        const b = n(), h = n();
        return { q: '', fig: SVG.triShape({ base: b, height: h, lb: `${D1(b)} ${unit}`, lh: `${D1(h)} ${unit}`, apex: MU.pick([0.3, 0.5, 0.7]) }), atex: A(b * h / 2), wrongTex: [A(b * h), A(b + h), A(b * h / 2 + b)] };
      }
      if (sub === 'para') {
        const b = n(), h = n(), off = Math.max(2, b * 0.3);
        return { q: '', fig: SVG.parallelogram({ base: b, height: h, offset: off, lb: `${D1(b)} ${unit}`, lh: `${D1(h)} ${unit}` }), atex: A(b * h), wrongTex: [A(b * h / 2), A(2 * (b + h)), A(b * h + h)] };
      }
      if (sub === 'trap') {
        const b1 = n() + 4, b2 = Math.max(1, b1 - MU.randInt(2, 8)), h = n();
        return { q: '', fig: SVG.trapezoid({ b1, b2, h, lb1: `${D1(b1)} ${unit}`, lb2: `${D1(b2)} ${unit}`, lh: `${D1(h)} ${unit}` }), atex: A((b1 + b2) * h / 2), wrongTex: [A((b1 + b2) * h), A(b1 * b2 * h / 2), A(b1 * h)] };
      }
      // composite: rectangle + triangle on top (house) or rectangle + semicircle described
      const w = MU.randInt(4, 14), h = MU.randInt(3, 10), th = MU.randInt(2, 8);
      const area = w * h + w * th / 2;
      const fig = `<svg class="fig" viewBox="0 0 180 ${110 + 0}" width="180" height="110" xmlns="http://www.w3.org/2000/svg" font-family="Times New Roman, serif">` +
        SVG.poly([[30, 95], [150, 95], [150, 50], [90, 12], [30, 50]]) + SVG.line(30, 50, 150, 50, { dash: true, w: 1 }) + SVG.line(90, 12, 90, 50, { dash: true, w: 1 }) +
        SVG.text(90, 105, `${w} ${unit}`, { size: 12 }) + SVG.text(160, 73, `${h} ${unit}`, { size: 12, anchor: 'start' }) + SVG.text(94, 33, `${th} ${unit}`, { size: 11, anchor: 'start' }) + '</svg>';
      return { q: '', fig, atex: A(area), wrongTex: [A(w * h + w * th), A(w * (h + th)), A(w * h)] };
    },
  });

  /* ---------------- Circles ---------------- */
  T({
    id: 'circles', title: 'Circumference & Area of Circles', instr: (o) => `Find the indicated measure.${o.pi === 'pi' ? ' Leave answers in terms of π.' : ' Use π ≈ 3.14 or the π key; round to the nearest tenth.'}`,
    space: 'md', cols: 3,
    subs: [{ id: 'circ', label: 'Circumference' }, { id: 'area', label: 'Area' }, { id: 'reverse', label: 'Find radius/diameter' }],
    opts: [{ id: 'pi', label: 'Answers', choices: [{ v: 'dec', l: 'Decimal' }, { v: 'pi', l: 'In terms of π' }] }],
    gen({ d, sub, opts }) {
      const unit = MU.pick(['cm', 'm', 'in', 'ft', 'mm']);
      const r = d === 3 ? MU.randInt(15, 150) / 10 : MU.randInt(2, MU.byDiff(d, 12, 20, 20));
      const useD = MU.chance(0.5);
      const lbl = useD ? `${D1(2 * r)} ${unit}` : `${D1(r)} ${unit}`;
      const fig = SVG.circle({ label: lbl, kind: useD ? 'd' : 'r' });
      const piF = (k, p = '') => (opts.pi === 'pi' ? u(`${MU.fmtDec(k, 2)}\\pi`, unit, p) : u(D1(k * Math.PI), unit, p));
      if (sub === 'circ') return { q: 'Circumference', fig, atex: piF(2 * r), wrongTex: [piF(r * r, '^{2}'), piF(r), piF(4 * r)] };
      if (sub === 'area') return { q: 'Area', fig, atex: piF(r * r, '^{2}'), wrongTex: [piF(2 * r, '^{2}'), piF(4 * r * r, '^{2}'), piF(r, '^{2}')] };
      const rr = MU.randInt(2, 15);
      if (MU.chance(0.5)) return { q: `A circle has circumference ${m(opts.pi === 'pi' ? u(`${2 * rr}\\pi`, unit) : u(D1(2 * rr * Math.PI), unit))}. Find its radius.`, atex: u(rr, unit), wrongTex: [u(2 * rr, unit), u(rr * rr, unit), u(D1(Math.sqrt(2 * rr)), unit)] };
      return { q: `A circle has area ${m(opts.pi === 'pi' ? u(`${rr * rr}\\pi`, unit, '^{2}') : u(D1(rr * rr * Math.PI), unit, '^{2}'))}. Find its diameter.`, atex: u(2 * rr, unit), wrongTex: [u(rr, unit), u(rr * rr, unit), u(4 * rr, unit)] };
    },
  });

  T({
    id: 'arc-sector', title: 'Arc Length & Sector Area', instr: 'Find the arc length and the area of each sector. Round to the nearest tenth.',
    space: 'md', cols: 2,
    gen({ d }) {
      const r = MU.randInt(2, MU.byDiff(d, 10, 15, 25)), a = MU.pick(MU.byDiff(d, [90, 180, 60, 120, 45, 270], [30, 40, 72, 150, 135, 210, 300], [25, 50, 80, 100, 160, 200, 240, 320]));
      const unit = MU.pick(['cm', 'm', 'in', 'ft']);
      const arc = 2 * Math.PI * r * a / 360, area = Math.PI * r * r * a / 360;
      return { q: '', fig: SVG.sector({ angle: a, label: `${r} ${unit}`, angleLabel: `${a}°` }), a: `arc ${m(u(D1(arc), unit))}; area ${m(u(D1(area), unit, '^{2}'))}`, wrong: [`arc ${m(u(D1(area), unit))}; area ${m(u(D1(arc), unit, '^{2}'))}`, `arc ${m(u(D1(Math.PI * r * a / 360), unit))}; area ${m(u(D1(Math.PI * r * a / 360 * r * 2), unit, '^{2}'))}`, `arc ${m(u(D1(arc * 2), unit))}; area ${m(u(D1(area * 2), unit, '^{2}'))}`] };
    },
  });

  /* ---------------- Volume & surface area ---------------- */
  const SOLIDS = [{ id: 'prism', label: 'Rectangular prisms' }, { id: 'triprism', label: 'Triangular prisms' }, { id: 'cyl', label: 'Cylinders' }, { id: 'cone', label: 'Cones' }, { id: 'pyr', label: 'Square pyramids' }, { id: 'sph', label: 'Spheres' }];
  function solid(d, sub, which, opts) {
    const unit = MU.pick(['cm', 'm', 'in', 'ft', 'mm']);
    const n = () => (d === 3 ? MU.randInt(20, 150) / 10 : MU.randInt(2, MU.byDiff(d, 10, 15, 20)));
    const L = (x) => `${D1(x)} ${unit}`;
    const cube = (x) => u(D1(x), unit, which === 'V' ? '^{3}' : '^{2}');
    const piAns = (k) => (opts.pi === 'pi' ? u(`${MU.fmtDec(k, 2)}\\pi`, unit, which === 'V' ? '^{3}' : '^{2}') : cube(k * Math.PI));
    switch (sub) {
      case 'prism': {
        const l = n(), w = n(), h = n();
        const V = l * w * h, S = 2 * (l * w + l * h + w * h);
        return { fig: SVG.prism({ l, w, h, ll: L(l), lw: L(w), lh: L(h) }), atex: cube(which === 'V' ? V : S), wrongTex: [cube(which === 'V' ? S : V), cube(which === 'V' ? V / 3 : l * w + l * h + w * h), cube(which === 'V' ? l + w + h : 6 * l * w)] };
      }
      case 'triprism': {
        const t = MU.pick(TRIPLES.slice(0, 5)), b = t[0], h = t[1], hyp = t[2], len = n();
        const V = b * h / 2 * len, S = b * h + (b + h + hyp) * len;
        const fig = SVG.triPrism({ b, h, l: len, lb: L(b), lh: L(h), ll: L(len) });
        return { fig, q2: which === 'S' ? `The triangular faces are right triangles with hypotenuse ${m(u(hyp, unit))}.` : '', atex: cube(which === 'V' ? V : S), wrongTex: [cube(which === 'V' ? b * h * len : S + b * h), cube(which === 'V' ? V / 3 : (b + h) * len), cube(which === 'V' ? V + len : S - b * h / 2)] };
      }
      case 'cyl': {
        const r = n(), h = n();
        return { fig: SVG.cylinder({ r, h, lr: L(r), lh: L(h) }), atex: piAns(which === 'V' ? r * r * h : 2 * r * r + 2 * r * h), wrongTex: [piAns(which === 'V' ? 2 * r * h : r * r + 2 * r * h), piAns(which === 'V' ? r * r * h / 3 : 2 * r * h), piAns(which === 'V' ? 4 * r * r * h : 2 * r * r + r * h)] };
      }
      case 'cone': {
        const r = n(), h = n(), s = Math.sqrt(r * r + h * h);
        if (which === 'V') return { fig: SVG.cone({ r, h, lr: L(r), lh: L(h) }), atex: piAns(r * r * h / 3), wrongTex: [piAns(r * r * h), piAns(r * h / 3), piAns(2 * r * r * h / 3)] };
        const sl = d === 1 ? Math.round(s) : MU.round(s, 1);
        return { fig: SVG.cone({ r, h: Math.sqrt(Math.max(1, sl * sl - r * r)), lr: L(r), ls: L(sl) }), atex: piAns(r * r + r * sl), wrongTex: [piAns(r * sl), piAns(2 * r * r + r * sl), piAns(r * r + 2 * r * sl)] };
      }
      case 'pyr': {
        const s = n(), h = n(), sl = Math.sqrt(h * h + (s / 2) * (s / 2));
        if (which === 'V') return { fig: SVG.pyramid({ s, h, ls: L(s), lh: L(h) }), atex: cube(s * s * h / 3), wrongTex: [cube(s * s * h), cube(s * h / 3), cube(s * s * h / 2)] };
        const sL = MU.round(sl, 1);
        return { fig: SVG.pyramid({ s, h, ls: L(s), lsl: L(sL) }), atex: cube(s * s + 2 * s * sL), wrongTex: [cube(4 * s * sL), cube(s * s + 4 * s * sL), cube(s * s + s * sL)] };
      }
      default: {
        const r = n(), useD = MU.chance(0.4);
        const fig = SVG.sphere({ label: useD ? L(2 * r) : L(r), kind: useD ? 'd' : 'r' });
        return { fig, atex: piAns(which === 'V' ? 4 / 3 * r ** 3 : 4 * r * r), wrongTex: [piAns(which === 'V' ? 4 * r * r : 4 / 3 * r ** 3), piAns(which === 'V' ? r ** 3 : 2 * r * r), piAns(which === 'V' ? 4 / 3 * r * r : 4 * r)] };
      }
    }
  }
  T({
    id: 'volume', title: 'Volume', instr: (o) => `Find the volume of each figure.${o.pi === 'pi' ? ' Leave answers in terms of π.' : ' Round to the nearest tenth.'}`,
    space: 'lg', cols: 2, subs: SOLIDS,
    opts: [{ id: 'pi', label: 'Answers', choices: [{ v: 'dec', l: 'Decimal' }, { v: 'pi', l: 'In terms of π (round solids)' }] }],
    gen({ d, sub, opts }) { const s = solid(d, sub, 'V', opts); return { q: s.q2 || '', fig: s.fig, atex: s.atex, wrongTex: s.wrongTex }; },
  });
  T({
    id: 'surface-area', title: 'Surface Area', instr: (o) => `Find the surface area of each figure.${o.pi === 'pi' ? ' Leave answers in terms of π.' : ' Round to the nearest tenth.'}`,
    space: 'lg', cols: 2, subs: SOLIDS,
    opts: [{ id: 'pi', label: 'Answers', choices: [{ v: 'dec', l: 'Decimal' }, { v: 'pi', l: 'In terms of π (round solids)' }] }],
    gen({ d, sub, opts }) { const s = solid(d, sub, 'S', opts); return { q: s.q2 || '', fig: s.fig, atex: s.atex, wrongTex: s.wrongTex }; },
  });

  /* ---------------- Angle relationships ---------------- */
  T({
    id: 'angle-relationships', title: 'Angle Relationships', instr: 'Find the value of each variable.',
    space: 'md', cols: 2,
    subs: [{ id: 'comp', label: 'Complementary' }, { id: 'supp', label: 'Supplementary' }, { id: 'vert', label: 'Vertical angles' }, { id: 'name', label: 'Complements & supplements' }],
    gen({ d, sub }) {
      const alg = d >= 2;
      if (sub === 'name') {
        const a = MU.randInt(5, 85), c = MU.chance(0.5);
        return { q: `Find the ${c ? 'complement' : 'supplement'} of ${m(deg(a))}.`, atex: deg(c ? 90 - a : 180 - a), wrongTex: [deg(c ? 180 - a : 90 - a), deg(360 - a), deg(a)] };
      }
      const total = sub === 'comp' ? 90 : 180;
      // choose x and expressions
      const x = MU.randInt(3, 20);
      let e1, e2, v1;
      if (sub === 'vert') {
        v1 = MU.randInt(25, 150);
        if (!alg) return { q: '', fig: SVG.verticalAngles({ deg: v1, labels: [`${v1}°`, 'x°'] }), atex: `x = ${v1}`, wrongTex: [`x = ${180 - v1}`, `x = ${90 - v1 > 0 ? 90 - v1 : v1 + 10}`, `x = ${v1 / 2}`] };
        const a = MU.randInt(2, 6), b = v1 - a * x;
        const c = MU.randIntExcept(1, 8, [a]), e = v1 - c * x;
        e1 = `(${MU.linTex(a, b)})°`; e2 = `(${MU.linTex(c, e)})°`;
        return { q: '', fig: SVG.verticalAngles({ deg: v1, labels: [e1, e2] }), atex: `x = ${x}`, wrongTex: [`x = ${F(180 - b - e, a + c).tex()}`, `x = ${x + 2}`, `x = ${F(e - b || 1, a + c).tex()}`] };
      }
      v1 = MU.randInt(15, total - 15);
      if (!alg) {
        const fig = sub === 'comp' ? SVG.angleFig({ deg: 90, split: total - v1, labels: [`${v1}°`, 'x°'] }) : SVG.linearPair({ deg: 180 - v1, labels: [`${v1}°`, 'x°'] });
        return { q: '', fig, atex: `x = ${total - v1}`, wrongTex: [`x = ${(sub === 'comp' ? 180 : 90) - v1}`.replace(/= -/, '= '), `x = ${v1}`, `x = ${360 - v1}`] };
      }
      const a = MU.randInt(1, 5), b = v1 - a * x;
      const c = MU.randInt(1, 5), e = (total - v1) - c * x;
      e1 = `(${MU.linTex(a, b)})°`; e2 = `(${MU.linTex(c, e)})°`;
      const fig = sub === 'comp' ? SVG.angleFig({ deg: 90, split: total - v1, labels: [e1, e2] }) : SVG.linearPair({ deg: 180 - v1, labels: [e1, e2] });
      return { q: '', fig, atex: `x = ${x}`, wrongTex: [`x = ${F((sub === 'comp' ? 180 : 90) - b - e, a + c).tex()}`, `x = ${F(e - b || 3, a - c || 1).tex()}`, `x = ${x + 3}`] };
    },
  });

  const PAIR_NAMES = {
    corr: 'corresponding', altint: 'alternate interior', altext: 'alternate exterior', ssi: 'same-side (co-) interior', vert: 'vertical', lin: 'linear pair',
  };
  function pairType(p, q) {
    const s = [p, q].sort((a, b) => a - b).join(',');
    if (Math.abs(p - q) === 4) return 'corr';
    if (['2,4', '3,5'].includes(s)) return 'altint';
    if (['0,6', '1,7'].includes(s)) return 'altext';
    if (['2,5', '3,4'].includes(s)) return 'ssi';
    if (['0,2', '1,3', '4,6', '5,7'].includes(s)) return 'vert';
    if (Math.floor(p / 4) === Math.floor(q / 4)) return 'lin';
    return null;
  }
  T({
    id: 'angles-parallel', title: 'Parallel Lines & Transversals', instr: 'The two horizontal lines are parallel. Answer each question.',
    space: 'lg', cols: 2,
    subs: [{ id: 'find', label: 'Find the angle' }, { id: 'name', label: 'Name the relationship' }, { id: 'alg', label: 'Solve for x' }],
    gen({ d, sub }) {
      const acute = MU.randInt(35, 80);
      const val = (i) => (i % 2 === 0 ? acute : 180 - acute); // positions 0,2,4,6 acute
      let p, q, t;
      do { p = MU.randInt(0, 7); q = MU.randInt(0, 7); t = pairType(p, q); } while (p === q || !t || (sub === 'name' && t === 'lin'));
      if (sub === 'name') {
        return { q: 'Name the relationship between the two marked angles.', fig: SVG.parallelLines({ labels: { [p]: '1', [q]: '2' } }), a: PAIR_NAMES[t], wrong: Object.keys(PAIR_NAMES).filter((k) => k !== t && k !== 'lin').map((k) => PAIR_NAMES[k]).slice(0, 3), key: `${p}-${q}` };
      }
      if (sub === 'find' || d === 1) {
        return { q: `Find ${m('x')}.`, fig: SVG.parallelLines({ labels: { [p]: `${val(p)}°`, [q]: 'x°' } }), atex: `x = ${val(q)}`, wrongTex: [`x = ${180 - val(q)}`, `x = ${90 - acute}`, `x = ${360 - val(q)}`] };
      }
      const x = MU.randInt(4, 25);
      const a = MU.randInt(2, 7), b = val(p) - a * x;
      let c = MU.randIntExcept(1, 8, [a]); const e = val(q) - c * x;
      return { q: `Find ${m('x')}.`, fig: SVG.parallelLines({ labels: { [p]: `(${MU.linTex(a, b)})°`, [q]: `(${MU.linTex(c, e)})°` } }), atex: `x = ${x}`, wrongTex: [`x = ${F(180 - b - e, a + c).tex()}`, `x = ${F(e - b, a - c).neg().tex()}`, `x = ${x + 2}`] };
    },
  });

  /* ---------------- Triangle angles ---------------- */
  function triFromAngles(A, B) {
    const C = 180 - A - B;
    const ac = Math.sin(MU.toRad(B)) / Math.sin(MU.toRad(C));
    return [[0, 0], [1, 0], [ac * Math.cos(MU.toRad(A)), ac * Math.sin(MU.toRad(A))]];
  }
  WS.triFromAngles = triFromAngles;
  T({
    id: 'triangle-angles', title: 'Angles in Triangles', instr: 'Find the measure of each angle indicated.',
    space: 'lg', cols: 2,
    subs: [{ id: 'sum', label: 'Angle sum' }, { id: 'ext', label: 'Exterior angle theorem' }, { id: 'iso', label: 'Isosceles triangles' }, { id: 'alg', label: 'Solve for x' }],
    gen({ d, sub }) {
      let A = MU.randInt(30, 95), B = MU.randInt(30, 110 - (A > 80 ? 30 : 0));
      if (A + B >= 160) B = 160 - A;
      const C = 180 - A - B;
      const pts = triFromAngles(A, B);
      if (sub === 'sum') return { q: '', fig: SVG.triangle({ pts, angles: [`${A}°`, `${B}°`, '?'] }), atex: deg(C), wrongTex: [deg(180 - C), deg(A + B), deg(360 - A - B)] };
      if (sub === 'ext') {
        // exterior angle at vertex B (extend AB beyond B)
        const ext = 180 - B;
        const svg = SVG.triangle({ pts: pts.concat(), angles: [`${A}°`, '', `${C}°`] });
        return { q: `The exterior angle at the right base vertex is ${m('x')}. Find ${m('x')}.`, fig: svg, atex: `x = ${ext}`, wrongTex: [`x = ${B}`, `x = ${180 - A}`, `x = ${360 - ext}`] };
      }
      if (sub === 'iso') {
        const base = MU.randInt(25, 80), top = 180 - 2 * base;
        const P = [[0, 0], [2, 0], [1, Math.tan(MU.toRad(base))]];
        const giveTop = MU.chance(0.5);
        return { q: 'Find the unknown angle(s). The marked sides are congruent.', fig: SVG.triangle({ pts: P, ticks: [0, 1, 1], angles: giveTop ? ['x°', 'x°', `${top}°`] : [`${base}°`, 'x°', 'y°'] }), atex: giveTop ? `x = ${base}` : `x = ${base},\\ y = ${top}`, wrongTex: giveTop ? [`x = ${top}`, `x = ${180 - top}`, `x = ${90 - top / 2 + 5}`] : [`x = ${top},\\ y = ${base}`, `x = ${base},\\ y = ${180 - base}`, `x = ${90 - base},\\ y = ${top}`] };
      }
      const x = MU.randInt(5, 20);
      const a = MU.randInt(1, 4), b = A - a * x, c = MU.randInt(1, 4), e = B - c * x;
      return { q: `Find ${m('x')}.`, fig: SVG.triangle({ pts, angles: [`(${MU.linTex(a, b)})°`, `(${MU.linTex(c, e)})°`, `${C}°`] }), atex: `x = ${x}`, wrongTex: [`x = ${F(180 - b - e, a + c).add(1).tex()}`, `x = ${x + 3}`, `x = ${F(180 - b - e - C, a - c || 1).add(2).tex()}`] };
    },
  });

  T({
    id: 'polygon-angles', title: 'Interior & Exterior Angles of Polygons', instr: 'Answer each question.',
    space: 'sm', cols: 2,
    subs: [{ id: 'sum', label: 'Sum of interior angles' }, { id: 'each', label: 'Each angle of a regular polygon' }, { id: 'sides', label: 'Number of sides' }, { id: 'missing', label: 'Missing angle' }],
    gen({ d, sub }) {
      const NAMES = { 3: 'triangle', 4: 'quadrilateral', 5: 'pentagon', 6: 'hexagon', 7: 'heptagon', 8: 'octagon', 9: 'nonagon', 10: 'decagon', 12: 'dodecagon' };
      const ns = Object.keys(NAMES).map(Number);
      const n = d === 3 ? MU.pick([11, 13, 14, 15, 16, 18, 20, 24, 30]) : MU.pick(ns);
      const nm = NAMES[n] ? `a ${NAMES[n]}` : `a ${n}-gon`;
      const S = (n - 2) * 180;
      if (sub === 'sum') return { q: `Sum of the interior angles of ${nm}`, atex: deg(S), wrongTex: [deg(n * 180), deg((n - 1) * 180), deg(360)] };
      if (sub === 'each') {
        const ok = [3, 4, 5, 6, 8, 9, 10, 12, 15, 18, 20, 24, 30, 36].filter((k) => k >= 3);
        const k = MU.pick(ok);
        const ext = d >= 2 && MU.chance(0.4);
        const nm2 = NAMES[k] ? `a regular ${NAMES[k]}` : `a regular ${k}-gon`;
        return ext ? { q: `Each exterior angle of ${nm2}`, atex: deg(MU.fmtDec(360 / k, 2)), wrongTex: [deg(MU.fmtDec((k - 2) * 180 / k, 2)), deg(MU.fmtDec(180 / k, 2)), deg(360)] } : { q: `Each interior angle of ${nm2}`, atex: deg(MU.fmtDec((k - 2) * 180 / k, 2)), wrongTex: [deg(MU.fmtDec(360 / k, 2)), deg((k - 2) * 180), deg(MU.fmtDec(k * 180 / k, 2))] };
      }
      if (sub === 'sides') {
        const k = MU.pick([5, 6, 8, 9, 10, 12, 15, 18, 20, 24, 36]);
        const ext = MU.chance(0.4);
        return { q: ext ? `Each exterior angle of a regular polygon is ${m(deg(360 / k))}. How many sides does it have?` : `Each interior angle of a regular polygon is ${m(deg(180 - 360 / k))}. How many sides does it have?`, atex: String(k), wrongTex: MU.numDistractors(k, [k + 2, k - 1, Math.round(180 / (360 / k))]) };
      }
      const k = MU.pick([4, 5, 6]);
      const total = (k - 2) * 180;
      const angs = []; let rem = total;
      for (let i = 0; i < k - 1; i++) { const a = MU.randInt(Math.max(40, Math.floor(rem / (k - i)) - 30), Math.min(170, Math.floor(rem / (k - i)) + 30)); angs.push(a); rem -= a; }
      if (rem <= 20 || rem >= 180) return this.gen({ d, sub });
      return { q: `${NAMES[k][0].toUpperCase() + NAMES[k].slice(1)} with angles ${m(angs.map(deg).join(',\\ '))}, and ${m('x')}. Find ${m('x')}.`, atex: `x = ${rem}`, wrongTex: [`x = ${rem + 180}`, `x = ${360 - MU.sum(angs) > 0 ? 360 - MU.sum(angs) : rem + 20}`, `x = ${rem - 10}`] };
    },
  });

  T({
    id: 'similar-triangles', title: 'Similar Triangles', instr: 'The triangles in each pair are similar. Find the missing length.',
    space: 'lg', cols: 2,
    gen({ d }) {
      const A = MU.randInt(35, 80), B = MU.randInt(35, 80);
      const pts = triFromAngles(A, B);
      const sides = [1, Math.hypot(pts[2][0] - 1, pts[2][1]), Math.hypot(pts[2][0], pts[2][1])];
      const base = MU.randInt(3, 9) * (d === 3 ? 1.5 : 1);
      const s1 = sides.map((s) => MU.round(s * base, 0) || 1);
      const k = MU.pick(MU.byDiff(d, [2, 3], [1.5, 2, 2.5, 3], [0.5, 1.5, 2.5, 4, 0.75]));
      const s2 = s1.map((s) => MU.round(s * k, 2));
      const hide = MU.randInt(0, 2), known = (hide + 1) % 3;
      const lab1 = s1.map(String), lab2 = s2.map((s) => MU.fmtDec(s, 2));
      lab2[hide] = 'x';
      lab2[(hide + 2) % 3] = '';
      const big = pts.map((p) => [p[0] * 1.0, p[1]]);
      const fig = `<div class="pair">${SVG.triangle({ pts, sides: lab1, size: 85 })}${SVG.triangle({ pts: big, sides: lab2, size: Math.min(150, 85 * k) })}</div>`;
      void known;
      return { q: '', fig, atex: `x = ${MU.fmtDec(s2[hide], 2)}`, wrongTex: [`x = ${MU.fmtDec(s1[hide] + (s2[known] - s1[known]), 2)}`, `x = ${MU.fmtDec(s1[hide] / k, 2)}`, `x = ${MU.fmtDec(s2[hide] + 1, 2)}`] };
    },
  });

  /* ---------------- Trigonometry ---------------- */
  T({
    id: 'trig-ratios', title: 'Trigonometric Ratios (SOH CAH TOA)', instr: 'Answer each question. Round lengths to the nearest tenth and angles to the nearest degree.',
    space: 'lg', cols: 2,
    subs: [{ id: 'ratio', label: 'Write the ratio' }, { id: 'side', label: 'Find a side' }, { id: 'angle', label: 'Find an angle' }, { id: 'word', label: 'Elevation & depression' }],
    gen({ d, sub }) {
      if (sub === 'ratio') {
        const t = MU.pick(TRIPLES);
        const fn = MU.pick(['sin', 'cos', 'tan']);
        // angle at vertex 1 (between leg a and hypotenuse): opp = b, adj = a
        const [a, b, c] = t;
        const r = { sin: F(b, c), cos: F(a, c), tan: F(b, a) }[fn];
        return { q: `Find ${m(`\\${fn} A`)}.`, fig: SVG.rightTriangle({ a, b, la: String(a), lb: String(b), lc: String(c), verts: ['C', 'A', 'B'] }), atex: r.tex(), wrongTex: [r.inv().tex(), { sin: F(a, c), cos: F(b, c), tan: F(a, b) }[fn].tex(), F(b, a + c).tex()], key: fn + t.join() };
      }
      if (sub === 'side') {
        const ang = MU.randInt(15, 75), known = MU.randInt(4, 30);
        const kind = MU.randInt(0, 2); // 0: know hyp, find opp; 1: know adj, find opp; 2: know opp, find hyp
        const A = MU.toRad(ang);
        let a, b, la, lb, lc, ans, wrong;
        if (kind === 0) { lc = String(known); a = known * Math.cos(A); b = known * Math.sin(A); lb = 'x'; la = ''; ans = known * Math.sin(A); wrong = [known * Math.cos(A), known * Math.tan(A), known / Math.sin(A)]; }
        else if (kind === 1) { a = known; b = known * Math.tan(A); la = String(known); lb = 'x'; lc = ''; ans = b; wrong = [known * Math.sin(A), known / Math.tan(A), known * Math.cos(A)]; }
        else { b = known; a = known / Math.tan(A); lb = String(known); lc = 'x'; la = ''; ans = known / Math.sin(A); wrong = [known * Math.sin(A), known / Math.cos(A), known * Math.tan(A)]; }
        return { q: '', fig: SVG.rightTriangle({ a, b, la, lb, lc, angles: [undefined, `${ang}°`, undefined] }), atex: `x = ${D1(ans)}`, wrongTex: wrong.map((w) => `x = ${D1(w)}`) };
      }
      if (sub === 'angle') {
        const a = MU.randInt(3, 20), b = MU.randInt(3, 20), c = Math.sqrt(a * a + b * b);
        const kind = MU.randInt(0, 2);
        const ang = MU.toDeg(Math.atan2(b, a));
        const cc = MU.round(c, 1);
        let la = String(a), lb = String(b), lc = '';
        if (kind === 1) { la = ''; lc = MU.fmtDec(cc, 1); }
        if (kind === 2) { lb = ''; lc = MU.fmtDec(cc, 1); }
        const val = kind === 0 ? ang : kind === 1 ? MU.toDeg(Math.asin(b / cc)) : MU.toDeg(Math.acos(a / cc));
        return { q: '', fig: SVG.rightTriangle({ a, b, la, lb, lc, angles: [undefined, 'θ', undefined] }), atex: `\\theta = ${deg(Math.round(val))}`, wrongTex: [`\\theta = ${deg(Math.round(90 - val))}`, `\\theta = ${deg(Math.round(val) + 5)}`, `\\theta = ${deg(Math.round(val * 0.8))}`] };
      }
      const ang = MU.randInt(15, 70), dist = MU.randInt(10, 120);
      const kind = MU.randInt(0, 2);
      if (kind === 0) return { q: `From a point ${dist} m from the base of a tree, the angle of elevation to the top is ${m(deg(ang))}. How tall is the tree?`, atex: u(D1(dist * Math.tan(MU.toRad(ang))), 'm'), wrongTex: [u(D1(dist * Math.sin(MU.toRad(ang))), 'm'), u(D1(dist / Math.tan(MU.toRad(ang))), 'm'), u(D1(dist * Math.cos(MU.toRad(ang))), 'm')] };
      if (kind === 1) return { q: `A ${dist} m kite string makes an angle of ${m(deg(ang))} with the ground. How high is the kite?`, atex: u(D1(dist * Math.sin(MU.toRad(ang))), 'm'), wrongTex: [u(D1(dist * Math.cos(MU.toRad(ang))), 'm'), u(D1(dist * Math.tan(MU.toRad(ang))), 'm'), u(D1(dist / Math.sin(MU.toRad(ang))), 'm')] };
      return { q: `From the top of a ${dist} m cliff, the angle of depression to a boat is ${m(deg(ang))}. How far is the boat from the base of the cliff?`, atex: u(D1(dist / Math.tan(MU.toRad(ang))), 'm'), wrongTex: [u(D1(dist * Math.tan(MU.toRad(ang))), 'm'), u(D1(dist / Math.sin(MU.toRad(ang))), 'm'), u(D1(dist * Math.cos(MU.toRad(ang))), 'm')] };
    },
  });

  T({
    id: 'sine-cosine-law', title: 'Sine Law & Cosine Law', instr: 'Find the indicated measure. Round lengths to the nearest tenth and angles to the nearest degree.',
    space: 'lg', cols: 2,
    subs: [{ id: 'sineSide', label: 'Sine law: find a side' }, { id: 'sineAngle', label: 'Sine law: find an angle' }, { id: 'cosSide', label: 'Cosine law: find a side' }, { id: 'cosAngle', label: 'Cosine law: find an angle' }],
    gen({ d, sub }) {
      // acute triangle with angles A, B, C at vertices 0,1,2; sides: a opposite A = side 1-2, etc.
      let A, B, C;
      do { A = MU.randInt(35, 85); B = MU.randInt(35, 85); C = 180 - A - B; } while (C < 30 || C > 88);
      const pts = triFromAngles(A, B);
      const k = MU.randInt(5, 25) / Math.sin(MU.toRad(C)); // c = side 0-1
      const a = k * Math.sin(MU.toRad(A)), b = k * Math.sin(MU.toRad(B)), c = k * Math.sin(MU.toRad(C));
      const R1 = (x) => MU.round(x, 1);
      const sides = ['', '', ''], angles = ['', '', ''];
      let ans, wrong;
      if (sub === 'sineSide') {
        angles[0] = `${A}°`; angles[1] = `${B}°`; sides[1] = D1(R1(a)); sides[2] = 'x';
        ans = R1(a) * Math.sin(MU.toRad(B)) / Math.sin(MU.toRad(A)); wrong = [R1(a) * Math.sin(MU.toRad(A)) / Math.sin(MU.toRad(B)), R1(a) * Math.sin(MU.toRad(C)) / Math.sin(MU.toRad(A)), ans + 2];
        return { q: '', fig: SVG.triangle({ pts, sides, angles }), atex: `x = ${D1(ans)}`, wrongTex: wrong.map((w) => `x = ${D1(w)}`) };
      }
      if (sub === 'sineAngle') {
        angles[0] = `${A}°`; angles[1] = 'θ'; sides[1] = D1(R1(a)); sides[2] = D1(R1(b));
        const th = MU.toDeg(Math.asin(R1(b) * Math.sin(MU.toRad(A)) / R1(a)));
        return { q: '', fig: SVG.triangle({ pts, sides, angles }), atex: `\\theta = ${deg(Math.round(th))}`, wrongTex: [`\\theta = ${deg(Math.round(180 - A - th))}`, `\\theta = ${deg(Math.round(th) + 6)}`, `\\theta = ${deg(Math.round(90 - th / 2))}`] };
      }
      if (sub === 'cosSide') {
        angles[2] = `${C}°`; sides[1] = D1(R1(a)); sides[2] = D1(R1(b)); sides[0] = 'x';
        const x = Math.sqrt(R1(a) ** 2 + R1(b) ** 2 - 2 * R1(a) * R1(b) * Math.cos(MU.toRad(C)));
        return { q: '', fig: SVG.triangle({ pts, sides, angles }), atex: `x = ${D1(x)}`, wrongTex: [`x = ${D1(Math.sqrt(R1(a) ** 2 + R1(b) ** 2))}`, `x = ${D1(Math.sqrt(R1(a) ** 2 + R1(b) ** 2 + 2 * R1(a) * R1(b) * Math.cos(MU.toRad(C))))}`, `x = ${D1(x + 1.5)}`] };
      }
      sides[0] = D1(R1(c)); sides[1] = D1(R1(a)); sides[2] = D1(R1(b)); angles[2] = 'θ';
      const th = MU.toDeg(Math.acos((R1(a) ** 2 + R1(b) ** 2 - R1(c) ** 2) / (2 * R1(a) * R1(b))));
      return { q: '', fig: SVG.triangle({ pts, sides, angles }), atex: `\\theta = ${deg(Math.round(th))}`, wrongTex: [`\\theta = ${deg(Math.round(180 - th))}`, `\\theta = ${deg(Math.round(th) + 7)}`, `\\theta = ${deg(Math.round(th) - 6)}`] };
    },
  });

  T({
    id: 'special-right', title: 'Special Right Triangles', instr: 'Find the missing side lengths. Leave answers in simplest radical form.',
    space: 'lg', cols: 2,
    subs: [{ id: '45', label: '45°-45°-90°' }, { id: '30', label: '30°-60°-90°' }],
    gen({ d, sub }) {
      const k = MU.randInt(2, MU.byDiff(d, 9, 12, 15));
      const rk = (c, r) => MU.radicalTex(c, r);
      if (sub === '45') {
        const giveHyp = d >= 2 && MU.chance(0.5);
        if (giveHyp) { // hyp = k√2 or k  -> legs = k  or k√2/2
          const evenHyp = MU.chance(0.5);
          if (evenHyp) { const h = 2 * k; return { q: '', fig: SVG.rightTriangle({ a: 1, b: 1, la: 'x', lb: 'y', lc: String(h), angles: [undefined, '45°', '45°'] }), atex: `x = y = ${rk(k, 2)}`, wrongTex: [`x = y = ${k}`, `x = y = ${rk(2 * k, 2)}`, `x = y = ${h / 2 + 1}`] }; }
          return { q: '', fig: SVG.rightTriangle({ a: 1, b: 1, la: 'x', lb: 'y', lc: `${k}√2`, angles: [undefined, '45°', '45°'] }), atex: `x = y = ${k}`, wrongTex: [`x = y = ${rk(k, 2)}`, `x = y = ${2 * k}`, `x = y = ${k + 1}`] };
        }
        return { q: '', fig: SVG.rightTriangle({ a: 1, b: 1, la: String(k), lb: 'x', lc: 'y', angles: [undefined, '45°', '45°'] }), atex: `x = ${k},\\ y = ${rk(k, 2)}`, wrongTex: [`x = ${k},\\ y = ${rk(k, 3)}`, `x = ${rk(k, 2)},\\ y = ${2 * k}`, `x = ${k},\\ y = ${2 * k}`] };
      }
      // 30-60-90: short leg k, long leg k√3, hyp 2k ; short leg opposite 30
      const giv = MU.randInt(0, d === 1 ? 1 : 2);
      const fig = (la, lb, lc) => SVG.rightTriangle({ a: Math.sqrt(3), b: 1, la, lb, lc, angles: [undefined, '30°', '60°'] });
      if (giv === 0) return { q: '', fig: fig('x', String(k), 'y'), atex: `x = ${rk(k, 3)},\\ y = ${2 * k}`, wrongTex: [`x = ${2 * k},\\ y = ${rk(k, 3)}`, `x = ${rk(k, 2)},\\ y = ${2 * k}`, `x = ${rk(k, 3)},\\ y = ${rk(2 * k, 3)}`] };
      if (giv === 1) return { q: '', fig: fig('x', 'y', String(2 * k)), atex: `x = ${rk(k, 3)},\\ y = ${k}`, wrongTex: [`x = ${k},\\ y = ${rk(k, 3)}`, `x = ${rk(2 * k, 3)},\\ y = ${k}`, `x = ${rk(k, 2)},\\ y = ${k}`] };
      return { q: '', fig: fig(`${k}√3`, 'x', 'y'), atex: `x = ${k},\\ y = ${2 * k}`, wrongTex: [`x = ${rk(k, 3)},\\ y = ${2 * k}`, `x = ${2 * k},\\ y = ${k}`, `x = ${k},\\ y = ${rk(2 * k, 3)}`] };
    },
  });

  /* ---------------- Equations of circles ---------------- */
  T({
    id: 'circle-equation', title: 'Equations of Circles', instr: 'Answer each question.',
    space: 'sm', cols: 2,
    subs: [{ id: 'write', label: 'Write the equation' }, { id: 'read', label: 'Find centre & radius' }, { id: 'point', label: 'Point on, inside, or outside' }],
    gen({ d, sub }) {
      const origin = d === 1;
      const h = origin ? 0 : MU.randInt(-9, 9), k = origin ? 0 : MU.randInt(-9, 9);
      const rad = d === 3 && MU.chance(0.4);
      const r2 = rad ? MU.pick([2, 3, 5, 6, 7, 8, 10, 12, 18, 20]) : MU.randInt(1, 12) ** 2;
      const sq = (vv, c) => (c === 0 ? `${vv}^{2}` : `(${vv} ${c > 0 ? '-' : '+'} ${Math.abs(c)})^{2}`);
      const eq = `${sq('x', h)} + ${sq('y', k)} = ${r2}`;
      const rT = MU.sqrtTex(r2);
      if (sub === 'write') return { q: `Centre ${m(MU.ptTex(h, k))}, radius ${m(rT)}`, atex: eq, wrongTex: [`${sq('x', -h)} + ${sq('y', -k)} = ${r2}`, `${sq('x', h)} + ${sq('y', k)} = ${rad ? r2 * 2 : Math.sqrt(r2)}`, `${sq('x', k)} + ${sq('y', h)} = ${r2}`] };
      if (sub === 'read') return { qtex: eq, a: `centre ${m(MU.ptTex(h, k))}, radius ${m(rT)}`, wrong: [`centre ${m(MU.ptTex(-h, -k))}, radius ${m(rT)}`, `centre ${m(MU.ptTex(h, k))}, radius ${m(r2)}`, `centre ${m(MU.ptTex(-h, -k))}, radius ${m(r2)}`] };
      // point position
      const px = h + MU.randInt(-6, 6), py = k + MU.randInt(-6, 6);
      const dd = (px - h) ** 2 + (py - k) ** 2;
      const pos = dd === r2 ? 'on' : dd < r2 ? 'inside' : 'outside';
      return { q: `Is ${m(MU.ptTex(px, py))} on, inside, or outside the circle ${m(eq)}?`, a: pos[0].toUpperCase() + pos.slice(1), wrong: ['On', 'Inside', 'Outside'].filter((w) => w.toLowerCase() !== pos).concat(['Cannot tell']) };
    },
  });

  /* ---------------- Transformations ---------------- */
  T({
    id: 'transformations', title: 'Transformations on the Coordinate Plane', instr: 'Graph the image of each figure and write the coordinates of its vertices.',
    space: 'lg', cols: 2,
    subs: [{ id: 'trans', label: 'Translations' }, { id: 'refl', label: 'Reflections' }, { id: 'rot', label: 'Rotations about the origin' }, { id: 'dil', label: 'Dilations about the origin' }],
    gen({ d, sub }) {
      const n = 3;
      let pts;
      const R = sub === 'dil' ? 3 : 5;
      do { pts = Array.from({ length: n }, () => [MU.randInt(-R, R), MU.randInt(-R, R)]); } while (area2(pts) === 0);
      let f, desc;
      if (sub === 'trans') { const a = MU.randIntNonZero(-5, 5), b = MU.randIntNonZero(-5, 5); f = (p) => [p[0] + a, p[1] + b]; desc = `translation: ${a < 0 ? Math.abs(a) + ' left' : a + ' right'}, ${b < 0 ? Math.abs(b) + ' down' : b + ' up'}`; }
      else if (sub === 'refl') { const ax = MU.pick(MU.byDiff(d, ['x', 'y'], ['x', 'y', 'y=x'], ['x', 'y', 'y=x', 'y=-x'])); f = { x: (p) => [p[0], -p[1]], y: (p) => [-p[0], p[1]], 'y=x': (p) => [p[1], p[0]], 'y=-x': (p) => [-p[1], -p[0]] }[ax]; desc = `reflection across ${ax === 'x' ? 'the x-axis' : ax === 'y' ? 'the y-axis' : 'the line ' + ax}`; }
      else if (sub === 'rot') { const r = MU.pick([90, 180, 270]); const cw = MU.chance(0.5); const eff = cw ? 360 - r : r; f = { 90: (p) => [-p[1], p[0]], 180: (p) => [-p[0], -p[1]], 270: (p) => [p[1], -p[0]] }[eff]; desc = `rotation ${r}° ${r === 180 ? '' : cw ? 'clockwise' : 'counterclockwise'} about the origin`; }
      else { const k = MU.pick(d === 1 ? [2] : [2, 3, 0.5]); if (k === 0.5) pts = pts.map((p) => [p[0] * 2, p[1] * 2]); f = (p) => [p[0] * k, p[1] * k]; desc = `dilation by a scale factor of ${k === 0.5 ? '1/2' : k} about the origin`; }
      const img = pts.map(f);
      const all = pts.concat(img).flat();
      const M = Math.max(7, ...all.map(Math.abs)) + 1;
      if (M > 10) return this.gen({ d, sub });
      const L = ['A', 'B', 'C'];
      const g = { min: -M, max: M, polygons: [{ pts }], points: pts.map((p, i) => ({ x: p[0], y: p[1], label: L[i] })) };
      const ga = Object.assign({}, g, { polygons: [{ pts }, { pts: img, cls: 'ans' }], points: g.points.concat(img.map((p, i) => ({ x: p[0], y: p[1], label: L[i] + "'", cls: 'ans' }))) });
      return { q: desc[0].toUpperCase() + desc.slice(1), fig: SVG.grid(g), afig: SVG.grid(ga), afigReplaces: true, a: m(img.map((p, i) => `${L[i]}'(${p[0]}, ${p[1]})`).join(',\\ ')), noMC: true };
    },
  });
  function area2(p) { return (p[1][0] - p[0][0]) * (p[2][1] - p[0][1]) - (p[2][0] - p[0][0]) * (p[1][1] - p[0][1]); }

  /* ---------------- Analytic geometry (Gr 10) ---------------- */
  T({
    id: 'analytic-geo', title: 'Analytic Geometry: Medians, Bisectors & Classifying', instr: 'Answer each question.',
    space: 'lg', cols: 2,
    subs: [{ id: 'median', label: 'Equation of a median' }, { id: 'perpbis', label: 'Equation of a perpendicular bisector' }, { id: 'altitude', label: 'Equation of an altitude' }, { id: 'classify', label: 'Classify a triangle' }],
    gen({ d, sub }) {
      const R = 8;
      const rnd = () => [MU.randInt(-R, R), MU.randInt(-R, R)];
      let A, B, C;
      do { A = rnd(); B = rnd(); C = rnd(); } while (area2([A, B, C]) === 0 || A[0] === B[0] || (A[0] + B[0]) / 2 === C[0]);
      const P = (p, n) => `${n}${MU.ptTex(p[0], p[1])}`;
      const line = (mm, x0, y0) => (mm === null ? `x = ${Frac.of(x0).tex()}` : WS.slopeInt(mm, Frac.of(y0).sub(mm.mul(x0))));
      const tri = `${m(`\\triangle ABC`)} has vertices ${m(P(A, 'A'))}, ${m(P(B, 'B'))}, ${m(P(C, 'C'))}.`;
      if (sub === 'median') {
        const M = [F(A[0] + B[0], 2), F(A[1] + B[1], 2)];
        const den = M[0].sub(C[0]);
        const mm = den.isZero() ? null : M[1].sub(C[1]).div(den);
        return { q: `${tri} Find the equation of the median from ${m('C')}.`, atex: line(mm, C[0], C[1]), wrongTex: [line(mm ? mm.neg() : F(1), C[0], C[1]), line(mm ? mm.inv() : F(2), C[0], C[1]), line(mm, M[0], M[1].add(1))] };
      }
      if (sub === 'perpbis' || sub === 'altitude') {
        const sAB = F(B[1] - A[1], B[0] - A[0]);
        const perp = sAB.isZero() ? null : sAB.inv().neg();
        const through = sub === 'perpbis' ? [F(A[0] + B[0], 2), F(A[1] + B[1], 2)] : [F(C[0]), F(C[1])];
        const what = sub === 'perpbis' ? `the perpendicular bisector of ${m('AB')}` : `the altitude from ${m('C')} to ${m('AB')}`;
        return { q: `${tri} Find the equation of ${what}.`, atex: line(perp, through[0], through[1]), wrongTex: [line(sAB, through[0], through[1]), line(perp ? perp.neg() : F(1), through[0], through[1]), line(perp, sub === 'perpbis' ? F(C[0]) : F(A[0] + B[0], 2), sub === 'perpbis' ? F(C[1]) : F(A[1] + B[1], 2))] };
      }
      // classify: build special triangles sometimes
      const kind = MU.randInt(0, 3);
      if (kind === 0) { const a = MU.randInt(1, 5), b = MU.randInt(1, 5); A = [0 + MU.randInt(-3, 0), MU.randInt(-3, 0)]; B = [A[0] + a, A[1] + b]; C = [A[0] - b, A[1] + a]; } // right isosceles
      else if (kind === 1) { const h = MU.randInt(-3, 2); A = [-MU.randInt(1, 5), h]; B = [-A[0], h]; C = [0, h + MU.randIntNonZero(2, 7)]; } // isosceles
      else if (kind === 2) { A = [MU.randInt(-4, 0), MU.randInt(-4, 0)]; const a = MU.randInt(1, 4), b = MU.randInt(1, 4); B = [A[0] + a, A[1] + b]; C = [A[0] - 2 * b, A[1] + 2 * a]; } // right
      const d2 = (p, q) => (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2;
      const s = [d2(A, B), d2(B, C), d2(C, A)].sort((x, y) => x - y);
      if (area2([A, B, C]) === 0) return this.gen({ d, sub });
      const iso = s[0] === s[1] || s[1] === s[2];
      const right = s[0] + s[1] === s[2];
      const name = `${iso ? 'isosceles' : 'scalene'}${right ? ' right' : ''} triangle`;
      return { q: `Classify ${m('\\triangle ABC')} with vertices ${m(P(A, 'A'))}, ${m(P(B, 'B'))}, ${m(P(C, 'C'))} by its sides (and state if it is a right triangle). Justify with side lengths.`, a: `${name[0].toUpperCase() + name.slice(1)} (${m(`AB = ${MU.sqrtTex(d2(A, B))},\\ BC = ${MU.sqrtTex(d2(B, C))},\\ CA = ${MU.sqrtTex(d2(C, A))}`)})`, noMC: true };
    },
  });

  /* ---------------- Unit conversions ---------------- */
  T({
    id: 'unit-conversion', title: 'Metric Unit Conversions', instr: 'Convert each measurement.',
    space: 'sm', cols: 3,
    subs: [{ id: 'len', label: 'Length' }, { id: 'mass', label: 'Mass & capacity' }, { id: 'area', label: 'Area & volume units' }],
    gen({ d, sub }) {
      const L = [['mm', 0.001], ['cm', 0.01], ['m', 1], ['km', 1000]];
      const M = [['mg', 0.001], ['g', 1], ['kg', 1000]];
      const C = [['mL', 0.001], ['L', 1], ['kL', 1000]];
      const val = d === 1 ? MU.randInt(1, 99) : MU.randInt(1, 9999) / MU.pick([1, 10, 100]);
      const fmt = (x) => MU.commas(MU.fmtDec(x, 6));
      if (sub === 'area') {
        const pairs = [['m', 'cm', 100], ['cm', 'mm', 10], ['km', 'm', 1000]];
        const [big, small, f] = MU.pick(pairs);
        const cubic = d >= 2 && MU.chance(0.5);
        const p = cubic ? 3 : 2, toSmall = MU.chance(0.5);
        const F2 = Math.pow(f, p);
        if (f === 1000 && cubic) return this.gen({ d, sub });
        const from = toSmall ? big : small, to = toSmall ? small : big;
        const res = toSmall ? val * F2 : val / F2;
        return { q: `${m(u(fmt(val), from, `^{${p}}`))} = ___ ${m(`\\text{${to}}^{${p}}`)}`, atex: u(fmt(res), to, `^{${p}}`), wrongTex: [u(fmt(toSmall ? val * f : val / f), to, `^{${p}}`), u(fmt(toSmall ? val / F2 : val * F2), to, `^{${p}}`), u(fmt(toSmall ? val * f * p : val / (f * p)), to, `^{${p}}`)] };
      }
      const set = sub === 'len' ? L : MU.pick([M, C]);
      const i = MU.randInt(0, set.length - 1); let j = MU.randIntExcept(0, set.length - 1, [i]);
      const res = val * set[i][1] / set[j][1];
      return { q: `${m(u(fmt(val), set[i][0]))} = ___ ${m(`\\text{${set[j][0]}}`)}`, atex: u(fmt(res), set[j][0]), wrongTex: [u(fmt(val * set[j][1] / set[i][1]), set[j][0]), u(fmt(res * 10), set[j][0]), u(fmt(res / 10), set[j][0])] };
    },
  });
})();
