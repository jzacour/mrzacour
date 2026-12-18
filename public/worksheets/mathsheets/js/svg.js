/* =====================================================================
 * svg.js — inline SVG figure builders (coordinate grids, triangles,
 * number lines, shapes, solids, angle diagrams). Exposes window.SVG.
 * All figures are black-on-white for printing; answer overlays use the
 * CSS class "ans" (red).
 * ===================================================================== */
(function (global) {
  'use strict';
  const S = {};
  const f = (n) => Math.round(n * 100) / 100;
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  S.esc = esc;

  const wrap = (w, h, body, cls = '') =>
    `<svg class="fig ${cls}" viewBox="0 0 ${f(w)} ${f(h)}" width="${f(w)}" height="${f(h)}" xmlns="http://www.w3.org/2000/svg" font-family="Times New Roman, serif">${body}</svg>`;
  const text = (x, y, s, opts = {}) => {
    const size = opts.size || 13, anchor = opts.anchor || 'middle';
    const cls = opts.cls ? ` class="${opts.cls}"` : '';
    const st = opts.italic ? ' font-style="italic"' : '';
    return `<text x="${f(x)}" y="${f(y)}" font-size="${size}" text-anchor="${anchor}" dominant-baseline="middle"${st}${cls}>${esc(s)}</text>`;
  };
  S.text = text;
  const line = (x1, y1, x2, y2, opts = {}) =>
    `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="${opts.stroke || '#000'}" stroke-width="${opts.w || 1.5}"${opts.dash ? ' stroke-dasharray="4 3"' : ''}${opts.cls ? ` class="${opts.cls}"` : ''}/>`;
  S.line = line;
  const poly = (pts, opts = {}) =>
    `<polygon points="${pts.map((p) => f(p[0]) + ',' + f(p[1])).join(' ')}" fill="${opts.fill || 'none'}" stroke="${opts.stroke || '#000'}" stroke-width="${opts.w || 1.5}"${opts.cls ? ` class="${opts.cls}"` : ''}${opts.dash ? ' stroke-dasharray="4 3"' : ''}/>`;
  S.poly = poly;
  const pathEl = (d, opts = {}) =>
    `<path d="${d}" fill="${opts.fill || 'none'}" stroke="${opts.stroke || '#000'}" stroke-width="${opts.w || 1.5}"${opts.dash ? ' stroke-dasharray="4 3"' : ''}${opts.cls ? ` class="${opts.cls}"` : ''}/>`;

  /* ------------------------------------------------------------------
   * Coordinate plane.
   * opts: {min:-6,max:6 | xmin,xmax,ymin,ymax, size:190,
   *        lines:[{m,b} | {x} | {p1:[x,y],p2:[x,y], seg:true}, cls, dash],
   *        points:[{x,y,label,open,cls}], polygons:[{pts:[[x,y]...],cls}],
   *        parabolas:[{a,h,k,cls}], circles:[{h,k,r,cls}],
   *        curves:[{fn, cls}], shade:{...}, labels:bool }
   * ------------------------------------------------------------------ */
  S.grid = function (o = {}) {
    const xmin = o.xmin ?? o.min ?? -6, xmax = o.xmax ?? o.max ?? 6;
    const ymin = o.ymin ?? o.min ?? -6, ymax = o.ymax ?? o.max ?? 6;
    const size = o.size || 190;
    const step = o.step || 1;
    const nx = (xmax - xmin), ny = (ymax - ymin);
    const cell = size / Math.max(nx, ny);
    const pad = 12;
    const W = nx * cell + 2 * pad, H = ny * cell + 2 * pad;
    const X = (x) => pad + (x - xmin) * cell;
    const Y = (y) => pad + (ymax - y) * cell;
    let b = '';
    const clipId = 'c' + Math.random().toString(36).slice(2, 9);
    b += `<defs><clipPath id="${clipId}"><rect x="${f(X(xmin))}" y="${f(Y(ymax))}" width="${f(nx * cell)}" height="${f(ny * cell)}"/></clipPath></defs>`;
    // grid lines
    for (let x = xmin; x <= xmax; x += step) b += line(X(x), Y(ymin), X(x), Y(ymax), { stroke: '#777', w: 1.1 });
    for (let y = ymin; y <= ymax; y += step) b += line(X(xmin), Y(y), X(xmax), Y(y), { stroke: '#777', w: 1.1 });
    // axes
    if (xmin <= 0 && xmax >= 0) b += line(X(0), Y(ymin) + 6, X(0), Y(ymax) - 6, { w: 1.3 }) + arrowHead(X(0), Y(ymax) - 8, 'up') + arrowHead(X(0), Y(ymin) + 8, 'down');
    if (ymin <= 0 && ymax >= 0) b += line(X(xmin) - 6, Y(0), X(xmax) + 6, Y(0), { w: 1.3 }) + arrowHead(X(xmax) + 8, Y(0), 'right') + arrowHead(X(xmin) - 8, Y(0), 'left');
    if (o.labels) {
      const ls = o.labelStep || 2;
      for (let x = Math.ceil(xmin / ls) * ls; x <= xmax; x += ls) if (x !== 0 && x !== xmin && x !== xmax) b += text(X(x), Y(0) + 8, String(x), { size: 8 });
      for (let y = Math.ceil(ymin / ls) * ls; y <= ymax; y += ls) if (y !== 0 && y !== ymin && y !== ymax) b += text(X(0) - 7, Y(y), String(y), { size: 8 });
    }
    if (o.axisLabels) {
      b += text(X(xmax) + 4, Y(0) - 9, o.axisLabels[0] || 'x', { size: 10, italic: true });
      b += text(X(0) + 9, Y(ymax) - 2, o.axisLabels[1] || 'y', { size: 10, italic: true });
    }
    let g = '';
    // shaded regions (half-planes for inequalities): {m,b,above:true}
    (o.shades || []).forEach((s) => {
      const cls = s.cls || 'ans';
      let pts;
      if (s.x !== undefined) {
        pts = s.right ? [[s.x, ymin - 1], [xmax + 1, ymin - 1], [xmax + 1, ymax + 1], [s.x, ymax + 1]]
          : [[xmin - 1, ymin - 1], [s.x, ymin - 1], [s.x, ymax + 1], [xmin - 1, ymax + 1]];
      } else {
        const y1 = s.m * (xmin - 1) + s.b, y2 = s.m * (xmax + 1) + s.b;
        const far = s.above ? Math.max(ymax, y1, y2) + 100 : Math.min(ymin, y1, y2) - 100;
        pts = [[xmin - 1, y1], [xmax + 1, y2], [xmax + 1, far], [xmin - 1, far]];
      }
      g += poly(pts.map((p) => [X(p[0]), Y(p[1])]), { fill: 'currentColor', stroke: 'none', cls: cls + ' shade' });
    });
    (o.polygons || []).forEach((p) => {
      g += poly(p.pts.map((q) => [X(q[0]), Y(q[1])]), { cls: p.cls, w: 1.6, dash: p.dash, fill: p.fill });
    });
    (o.lines || []).forEach((L) => {
      const cls = L.cls || '';
      if (L.x !== undefined) { g += line(X(L.x), Y(ymin - 1), X(L.x), Y(ymax + 1), { cls, w: 1.8, dash: L.dash }); return; }
      if (L.p1) {
        if (L.seg) { g += line(X(L.p1[0]), Y(L.p1[1]), X(L.p2[0]), Y(L.p2[1]), { cls, w: 1.8, dash: L.dash }); return; }
        const m = (L.p2[1] - L.p1[1]) / (L.p2[0] - L.p1[0]);
        if (!isFinite(m)) { g += line(X(L.p1[0]), Y(ymin - 1), X(L.p1[0]), Y(ymax + 1), { cls, w: 1.8, dash: L.dash }); return; }
        L = { m, b: L.p1[1] - m * L.p1[0], cls: L.cls, dash: L.dash };
      }
      const x1 = xmin - 1, x2 = xmax + 1;
      g += line(X(x1), Y(L.m * x1 + L.b), X(x2), Y(L.m * x2 + L.b), { cls, w: 1.8, dash: L.dash });
    });
    (o.parabolas || []).forEach((P) => {
      g += curvePath((x) => P.a * (x - P.h) * (x - P.h) + P.k, xmin - 1, xmax + 1, X, Y, P.cls);
    });
    (o.curves || []).forEach((C) => { g += curvePath(C.fn, C.from ?? xmin - 1, C.to ?? xmax + 1, X, Y, C.cls); });
    (o.circles || []).forEach((C) => {
      g += `<circle cx="${f(X(C.h))}" cy="${f(Y(C.k))}" r="${f(C.r * cell)}" fill="none" stroke="#000" stroke-width="1.8" class="${C.cls || ''}"/>`;
    });
    b += `<g clip-path="url(#${clipId})">${g}</g>`;
    (o.points || []).forEach((P) => {
      const cls = P.cls || '';
      b += `<circle cx="${f(X(P.x))}" cy="${f(Y(P.y))}" r="3" fill="${P.open ? '#fff' : '#000'}" stroke="#000" stroke-width="1.3" class="${cls} pt"/>`;
      if (P.label) {
        const dx = P.dx ?? 6, dy = P.dy ?? -8;
        b += text(X(P.x) + dx, Y(P.y) + dy, P.label, { size: 10, anchor: dx < 0 ? 'end' : 'start', cls });
      }
    });
    return wrap(W, H, b, 'grid');
  };
  function curvePath(fn, a, bnd, X, Y, cls) {
    let d = '', pen = false;
    const N = 160;
    for (let i = 0; i <= N; i++) {
      const x = a + (bnd - a) * (i / N), y = fn(x);
      if (!isFinite(y) || Math.abs(y) > 1000) { pen = false; continue; }
      d += (pen ? 'L' : 'M') + f(X(x)) + ' ' + f(Y(y)) + ' ';
      pen = true;
    }
    return pathEl(d, { cls: cls || '', w: 1.8 });
  }
  function arrowHead(x, y, dir) {
    const s = 4;
    const pts = {
      up: [[x, y - s], [x - s, y + s], [x + s, y + s]],
      down: [[x, y + s], [x - s, y - s], [x + s, y - s]],
      right: [[x + s, y], [x - s, y - s], [x - s, y + s]],
      left: [[x - s, y], [x + s, y - s], [x + s, y + s]],
    }[dir];
    return poly(pts, { fill: '#000', w: 0.5 });
  }
  S.arrowHead = arrowHead;

  /* ------------------------------------------------------------------
   * Number line. opts: {min,max, width, marks:[{x, closed, cls}],
   *   rays:[{from, dir:'left'|'right', closed, cls}], segs:[{a,b,ca,cb,cls}],
   *   labelEvery:1, blank:false}
   * ------------------------------------------------------------------ */
  S.numberLine = function (o) {
    const min = o.min, max = o.max, W = o.width || 260, pad = 16, H = 42;
    const X = (x) => pad + (x - min) * (W - 2 * pad) / (max - min);
    const y = 16;
    let b = line(4, y, W - 4, y, { w: 1.3 }) + arrowHead(W - 4, y, 'right') + arrowHead(4, y, 'left');
    const le = o.labelEvery || 1;
    for (let x = min; x <= max; x++) {
      b += line(X(x), y - 4, X(x), y + 4, { w: 1 });
      if ((x - min) % le === 0) b += text(X(x), y + 14, String(x), { size: 10 });
    }
    const dot = (x, closed, cls) => `<circle cx="${f(X(x))}" cy="${y}" r="4" fill="${closed ? 'currentColor' : '#fff'}" stroke="currentColor" stroke-width="1.6" class="${cls || ''}"/>`;
    (o.rays || []).forEach((r) => {
      const cls = r.cls || 'ans';
      const end = r.dir === 'right' ? W - 6 : 6;
      b += `<g class="${cls}">` + line(X(r.from), y, end, y, { stroke: 'currentColor', w: 3.2 }) +
        `<polygon points="${r.dir === 'right' ? `${end + 4},${y} ${end - 4},${y - 5} ${end - 4},${y + 5}` : `${end - 4},${y} ${end + 4},${y - 5} ${end + 4},${y + 5}`}" fill="currentColor"/>` +
        dot(r.from, r.closed, cls) + '</g>';
    });
    (o.segs || []).forEach((s) => {
      const cls = s.cls || 'ans';
      b += `<g class="${cls}">` + line(X(s.a), y, X(s.b), y, { stroke: 'currentColor', w: 3.2 }) + dot(s.a, s.ca, cls) + dot(s.b, s.cb, cls) + '</g>';
    });
    (o.marks || []).forEach((m) => { b += `<g class="${m.cls || ''}">${dot(m.x, m.closed !== false, m.cls)}</g>`; });
    return wrap(W, H, b, 'numline');
  };

  /* ------------------------------------------------------------------
   * Triangle from three points (in any units; auto-scaled to fit).
   * opts: {pts:[[x,y]x3], sides:[labelAB, labelBC, labelCA],
   *        angles:[labelA, labelB, labelC], verts:['A','B','C'],
   *        right: index of right-angle vertex or -1, size:150, ticks:[n,n,n]}
   * Coordinates are in math orientation (y up).
   * ------------------------------------------------------------------ */
  S.triangle = function (o) {
    const size = o.size || 150, pad = 44;
    const P = o.pts;
    const xs = P.map((p) => p[0]), ys = P.map((p) => p[1]);
    const minx = Math.min(...xs), maxx = Math.max(...xs), miny = Math.min(...ys), maxy = Math.max(...ys);
    const sc = size / Math.max(maxx - minx, maxy - miny, 1e-9);
    const Q = P.map((p) => [pad + (p[0] - minx) * sc, pad + (maxy - p[1]) * sc]);
    const W = (maxx - minx) * sc + 2 * pad, H = (maxy - miny) * sc + 2 * pad;
    const cx = (Q[0][0] + Q[1][0] + Q[2][0]) / 3, cy = (Q[0][1] + Q[1][1] + Q[2][1]) / 3;
    let b = poly(Q, { w: 1.6 });
    // right angle mark
    if (o.right !== undefined && o.right >= 0) {
      const i = o.right, A = Q[i], B = Q[(i + 1) % 3], C = Q[(i + 2) % 3];
      const u = norm([B[0] - A[0], B[1] - A[1]]), v = norm([C[0] - A[0], C[1] - A[1]]);
      const s = 10;
      b += pathEl(`M${f(A[0] + u[0] * s)} ${f(A[1] + u[1] * s)} L${f(A[0] + u[0] * s + v[0] * s)} ${f(A[1] + u[1] * s + v[1] * s)} L${f(A[0] + v[0] * s)} ${f(A[1] + v[1] * s)}`, { w: 1 });
    }
    // side labels, placed outside the triangle at the midpoint
    (o.sides || []).forEach((lab, i) => {
      if (lab === undefined || lab === null || lab === '') return;
      const A = Q[i], B = Q[(i + 1) % 3];
      const mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2;
      let n = norm([-(B[1] - A[1]), B[0] - A[0]]);
      if ((cx - mx) * n[0] + (cy - my) * n[1] > 0) n = [-n[0], -n[1]];
      const off = 8 + String(lab).length * 2.6;
      b += text(mx + n[0] * off, my + n[1] * off, lab, { size: 13, italic: /^[a-z]$/.test(lab) });
    });
    // tick marks for congruent sides
    (o.ticks || []).forEach((t, i) => {
      if (!t) return;
      const A = Q[i], B = Q[(i + 1) % 3];
      const mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2;
      const d = norm([B[0] - A[0], B[1] - A[1]]), n = [-d[1], d[0]];
      for (let k = 0; k < t; k++) {
        const o2 = (k - (t - 1) / 2) * 4;
        b += line(mx + d[0] * o2 - n[0] * 5, my + d[1] * o2 - n[1] * 5, mx + d[0] * o2 + n[0] * 5, my + d[1] * o2 + n[1] * 5, { w: 1.1 });
      }
    });
    // angle labels inside near vertex
    (o.angles || []).forEach((lab, i) => {
      if (lab === undefined || lab === null || lab === '') return;
      const A = Q[i];
      const d = norm([cx - A[0], cy - A[1]]);
      const dist = 20 + String(lab).length * 2.5;
      b += text(A[0] + d[0] * dist, A[1] + d[1] * dist, lab, { size: 11, italic: /^[a-z]$/.test(lab) });
      if (o.right !== i) {
        const B = Q[(i + 1) % 3], C = Q[(i + 2) % 3];
        b += arcAt(A, B, C, 11);
      }
    });
    (o.verts || []).forEach((lab, i) => {
      if (!lab) return;
      const A = Q[i];
      const d = norm([A[0] - cx, A[1] - cy]);
      b += text(A[0] + d[0] * 13, A[1] + d[1] * 13, lab, { size: 12 });
    });
    return wrap(W, H, b, 'tri');
  };
  function norm(v) { const L = Math.hypot(v[0], v[1]) || 1; return [v[0] / L, v[1] / L]; }
  function arcAt(A, B, C, r) {
    const a1 = Math.atan2(B[1] - A[1], B[0] - A[0]), a2 = Math.atan2(C[1] - A[1], C[0] - A[0]);
    let da = a2 - a1;
    while (da > Math.PI) da -= 2 * Math.PI;
    while (da < -Math.PI) da += 2 * Math.PI;
    const p1 = [A[0] + r * Math.cos(a1), A[1] + r * Math.sin(a1)];
    const p2 = [A[0] + r * Math.cos(a1 + da), A[1] + r * Math.sin(a1 + da)];
    return pathEl(`M${f(p1[0])} ${f(p1[1])} A${r} ${r} 0 0 ${da > 0 ? 1 : 0} ${f(p2[0])} ${f(p2[1])}`, { w: 1 });
  }
  S.arcAt = arcAt;

  /**
   * Right triangle with legs a (horizontal), b (vertical) drawn to scale-ish.
   * labels: {a, b, c} strings. orient 0..3 flips/rotates the picture.
   */
  S.rightTriangle = function (o) {
    let a = o.a, b = o.b;
    // keep the picture readable: clamp aspect ratio
    const r = b / a;
    if (r > 2.2) b = a * 2.2; else if (r < 0.45) b = a * 0.45;
    const orient = o.orient ?? 0;
    let pts;
    switch (orient % 4) {
      case 0: pts = [[0, 0], [a, 0], [0, b]]; break; // right angle bottom-left
      case 1: pts = [[a, 0], [a, b], [0, 0]]; break; // bottom-right
      case 2: pts = [[0, b], [0, 0], [a, b]]; break; // top-left
      default: pts = [[a, b], [0, b], [a, 0]]; break; // top-right
    }
    // vertex 0 is the right angle; sides: [0-1] leg a, [1-2] hyp c, [2-0] leg b
    return S.triangle({ pts, right: 0, sides: [o.la, o.lc, o.lb], angles: o.angles, verts: o.verts, size: o.size || 120 });
  };

  /* ------------------------------------------------------------------
   * 2D shapes with labelled dimensions.
   * ------------------------------------------------------------------ */
  S.rect = function (o) { // {w,h,lw,lh}
    const sc = 120 / Math.max(o.w, o.h), W = o.w * sc, H = o.h * sc, p = 28;
    let b = poly([[p, p], [p + W, p], [p + W, p + H], [p, p + H]]);
    b += text(p + W / 2, p + H + 13, o.lw) + text(p + W + 6, p + H / 2, o.lh, { anchor: 'start' });
    return wrap(W + 2 * p + 30, H + 2 * p, b);
  };
  S.parallelogram = function (o) { // {base, height, slant, lb, lh, ls}
    const sc = 130 / (o.base + o.offset), Bw = o.base * sc, H = o.height * sc, off = o.offset * sc, p = 26;
    const pts = [[p, p + H], [p + Bw, p + H], [p + Bw + off, p], [p + off, p]];
    let b = poly(pts);
    b += text(p + Bw / 2, p + H + 13, o.lb);
    if (o.lh) {
      b += line(p + off, p, p + off, p + H, { dash: true, w: 1 });
      b += pathEl(`M${f(p + off)} ${f(p + H - 7)} h7 v7`, { w: 1 });
      b += text(p + off + 5, p + H / 2, o.lh, { anchor: 'start' });
    }
    if (o.ls) b += text(p + Bw + off / 2 + 8, p + H / 2, o.ls, { anchor: 'start' });
    return wrap(Bw + off + 2 * p + 30, H + 2 * p, b);
  };
  S.trapezoid = function (o) { // {b1 (bottom), b2 (top), h, lb1, lb2, lh}
    const sc = 140 / Math.max(o.b1, o.b2 + 1), B1 = o.b1 * sc, B2 = o.b2 * sc, H = Math.max(o.h * sc, 40), p = 26;
    const off = (B1 - B2) / 2;
    const pts = [[p, p + H], [p + B1, p + H], [p + off + B2, p], [p + off, p]];
    let b = poly(pts);
    b += text(p + B1 / 2, p + H + 13, o.lb1) + text(p + off + B2 / 2, p - 11, o.lb2);
    b += line(p + off, p, p + off, p + H, { dash: true, w: 1 }) + pathEl(`M${f(p + off)} ${f(p + H - 7)} h7 v7`, { w: 1 });
    b += text(p + off + 5, p + H / 2, o.lh, { anchor: 'start' });
    return wrap(B1 + 2 * p, H + 2 * p + 4, b);
  };
  S.triShape = function (o) { // triangle area figure {base, height, lb, lh}
    const sc = 130 / Math.max(o.base, o.height), Bw = o.base * sc, H = o.height * sc, p = 26;
    const apex = Bw * (o.apex ?? 0.35);
    let b = poly([[p, p + H], [p + Bw, p + H], [p + apex, p]]);
    b += text(p + Bw / 2, p + H + 13, o.lb);
    b += line(p + apex, p, p + apex, p + H, { dash: true, w: 1 }) + pathEl(`M${f(p + apex)} ${f(p + H - 7)} h7 v7`, { w: 1 });
    b += text(p + apex + 5, p + H / 2, o.lh, { anchor: 'start' });
    return wrap(Bw + 2 * p, H + 2 * p, b);
  };
  S.circle = function (o) { // {label, kind:'r'|'d'}
    const R = 50, p = 12, c = R + p;
    let b = `<circle cx="${c}" cy="${c}" r="${R}" fill="none" stroke="#000" stroke-width="1.6"/>`;
    b += `<circle cx="${c}" cy="${c}" r="2" fill="#000"/>`;
    if (o.kind === 'd') { b += line(c - R, c, c + R, c, { w: 1.2 }); b += text(c, c - 9, o.label); }
    else { b += line(c, c, c + R, c, { w: 1.2 }); b += text(c + R / 2, c - 9, o.label); }
    return wrap(2 * c, 2 * c, b);
  };
  S.sector = function (o) { // {angle, label(radius), angleLabel}
    const R = 60, p = 14, cx = p + R, cy = p + R;
    const a = MUdeg(o.angle);
    const x2 = cx + R * Math.cos(-a), y2 = cy + R * Math.sin(-a);
    let b = `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#999" stroke-width="0.8" stroke-dasharray="3 3"/>`;
    b += pathEl(`M${cx} ${cy} L${cx + R} ${cy} A${R} ${R} 0 ${o.angle > 180 ? 1 : 0} 0 ${f(x2)} ${f(y2)} Z`, { w: 1.6, fill: '#eee' });
    b += text(cx + R / 2, cy + 9, o.label);
    b += text(cx + 20 * Math.cos(-a / 2), cy + 20 * Math.sin(-a / 2), o.angleLabel, { size: 11 });
    return wrap(2 * (R + p), 2 * (R + p), b);
  };
  function MUdeg(d) { return (d * Math.PI) / 180; }

  /* ------------------------------------------------------------------
   * 3D solids (oblique sketches) with dimension labels.
   * ------------------------------------------------------------------ */
  S.prism = function (o) { // rectangular prism {l,w,h, ll,lw,lh}
    const sc = 90 / Math.max(o.l, o.h, o.w), L = o.l * sc, H = o.h * sc, D = o.w * sc * 0.5, p = 22;
    const x0 = p, y0 = p + D;
    const fr = [[x0, y0], [x0 + L, y0], [x0 + L, y0 + H], [x0, y0 + H]];
    const bk = fr.map((q) => [q[0] + D, q[1] - D]);
    let b = poly(fr) + line(fr[0][0], fr[0][1], bk[0][0], bk[0][1]) + line(fr[1][0], fr[1][1], bk[1][0], bk[1][1]) + line(fr[2][0], fr[2][1], bk[2][0], bk[2][1]);
    b += line(bk[0][0], bk[0][1], bk[1][0], bk[1][1]) + line(bk[1][0], bk[1][1], bk[2][0], bk[2][1]);
    b += line(bk[2][0], bk[2][1], bk[3][0], bk[3][1], { dash: true, w: 1 }) + line(bk[3][0], bk[3][1], bk[0][0], bk[0][1], { dash: true, w: 1 }) + line(fr[3][0], fr[3][1], bk[3][0], bk[3][1], { dash: true, w: 1 });
    b += text(x0 + L / 2, y0 + H + 12, o.ll) + text(x0 + L + D / 2 + 8, y0 + H - D / 2 + 4, o.lw, { anchor: 'start' }) + text(x0 - 5, y0 + H / 2, o.lh, { anchor: 'end' });
    return wrap(L + D + 2 * p + 30, H + D + 2 * p, b);
  };
  S.cylinder = function (o) { // {r,h, lr, lh}
    const sc = 80 / Math.max(o.r * 2, o.h), R = o.r * sc, H = o.h * sc, e = R * 0.3, p = 22;
    const cx = p + R + 20, top = p + e, bot = top + H;
    let b = `<ellipse cx="${f(cx)}" cy="${f(top)}" rx="${f(R)}" ry="${f(e)}" fill="none" stroke="#000" stroke-width="1.5"/>`;
    b += pathEl(`M${f(cx - R)} ${f(bot)} A${f(R)} ${f(e)} 0 0 0 ${f(cx + R)} ${f(bot)}`);
    b += pathEl(`M${f(cx - R)} ${f(bot)} A${f(R)} ${f(e)} 0 0 1 ${f(cx + R)} ${f(bot)}`, { dash: true, w: 1 });
    b += line(cx - R, top, cx - R, bot) + line(cx + R, top, cx + R, bot);
    b += line(cx, top, cx + R, top, { w: 1 }) + text(cx + R / 2, top - e - 7, o.lr);
    b += text(cx + R + 6, (top + bot) / 2, o.lh, { anchor: 'start' });
    return wrap(2 * R + 2 * p + 60, H + 2 * e + 2 * p, b);
  };
  S.cone = function (o) { // {r,h, lr, lh, ls}
    const sc = 80 / Math.max(o.r * 2, o.h), R = o.r * sc, H = o.h * sc, e = R * 0.3, p = 20;
    const cx = p + R + 20, apex = p, bot = p + H;
    let b = pathEl(`M${f(cx - R)} ${f(bot)} A${f(R)} ${f(e)} 0 0 0 ${f(cx + R)} ${f(bot)}`);
    b += pathEl(`M${f(cx - R)} ${f(bot)} A${f(R)} ${f(e)} 0 0 1 ${f(cx + R)} ${f(bot)}`, { dash: true, w: 1 });
    b += line(cx - R, bot, cx, apex) + line(cx + R, bot, cx, apex);
    if (o.lh) b += line(cx, apex, cx, bot, { dash: true, w: 1 }) + text(cx - 4, (apex + bot) / 2, o.lh, { anchor: 'end' });
    b += line(cx, bot, cx + R, bot, { w: 1 }) + text(cx + R / 2, bot + e + 9, o.lr);
    if (o.ls) b += text(cx + R / 2 + 10, (apex + bot) / 2 - 4, o.ls, { anchor: 'start' });
    return wrap(2 * R + 2 * p + 60, H + e + 2 * p + 10, b);
  };
  S.sphere = function (o) { // {label, kind:'r'|'d'}
    const R = 48, p = 12, c = R + p;
    let b = `<circle cx="${c}" cy="${c}" r="${R}" fill="none" stroke="#000" stroke-width="1.6"/>`;
    b += pathEl(`M${c - R} ${c} A${R} ${R * 0.28} 0 0 0 ${c + R} ${c}`, { w: 1 });
    b += pathEl(`M${c - R} ${c} A${R} ${R * 0.28} 0 0 1 ${c + R} ${c}`, { w: 1, dash: true });
    if (o.kind === 'd') { b += line(c - R, c, c + R, c, { w: 1 }); b += text(c, c - 10, o.label); }
    else { b += line(c, c, c + R, c, { w: 1 }); b += text(c + R / 2, c - 10, o.label); }
    return wrap(2 * c, 2 * c, b);
  };
  S.pyramid = function (o) { // square pyramid {s, h, ls, lh, lsl}
    const sc = 90 / Math.max(o.s, o.h), Sd = o.s * sc, H = o.h * sc, D = Sd * 0.4, p = 20;
    const x0 = p, yb = p + H + D;
    const A = [x0, yb], B = [x0 + Sd, yb], C = [x0 + Sd + D, yb - D], Dd = [x0 + D, yb - D];
    const apex = [x0 + (Sd + D) / 2, p];
    const ctr = [x0 + (Sd + D) / 2, yb - D / 2];
    let b = line(A[0], A[1], B[0], B[1]) + line(B[0], B[1], C[0], C[1]);
    b += line(C[0], C[1], Dd[0], Dd[1], { dash: true, w: 1 }) + line(Dd[0], Dd[1], A[0], A[1], { dash: true, w: 1 });
    b += line(apex[0], apex[1], A[0], A[1]) + line(apex[0], apex[1], B[0], B[1]) + line(apex[0], apex[1], C[0], C[1]) + line(apex[0], apex[1], Dd[0], Dd[1], { dash: true, w: 1 });
    if (o.lh) b += line(apex[0], apex[1], ctr[0], ctr[1], { dash: true, w: 1 }) + text(apex[0] - 4, (apex[1] + ctr[1]) / 2, o.lh, { anchor: 'end' });
    if (o.lsl) { const m = [(A[0] + B[0]) / 2, yb]; b += line(apex[0], apex[1], m[0], m[1], { dash: true, w: 1 }); b += text(m[0] + 18, (apex[1] + m[1]) / 2 + 6, o.lsl, { anchor: 'start' }); }
    b += text(x0 + Sd / 2, yb + 12, o.ls);
    return wrap(Sd + D + 2 * p + 30, H + D + 2 * p, b);
  };
  S.triPrism = function (o) { // triangular prism {b, h, l, lb, lh, ll}
    const sc = 80 / Math.max(o.b, o.h, o.l * 0.7), Bw = o.b * sc, H = o.h * sc, L = o.l * sc * 0.6, p = 22;
    const A = [p, p + H + L * 0.4], B = [p + Bw, A[1]], C = [p + Bw / 2, A[1] - H];
    const dx = L, dy = -L * 0.4;
    const A2 = [A[0] + dx, A[1] + dy], B2 = [B[0] + dx, B[1] + dy], C2 = [C[0] + dx, C[1] + dy];
    let b = poly([A, B, C]) + line(B[0], B[1], B2[0], B2[1]) + line(C[0], C[1], C2[0], C2[1]) + line(B2[0], B2[1], C2[0], C2[1]);
    b += line(A[0], A[1], A2[0], A2[1], { dash: true, w: 1 }) + line(A2[0], A2[1], B2[0], B2[1], { dash: true, w: 1 }) + line(A2[0], A2[1], C2[0], C2[1], { dash: true, w: 1 });
    b += line(C[0], C[1], C[0], A[1], { dash: true, w: 1 }) + text(C[0] - 4, (C[1] + A[1]) / 2, o.lh, { anchor: 'end' });
    b += text((A[0] + B[0]) / 2, A[1] + 12, o.lb) + text((B[0] + B2[0]) / 2 + 10, (B[1] + B2[1]) / 2 + 8, o.ll, { anchor: 'start' });
    return wrap(Bw + L + 2 * p + 30, H + L * 0.4 + 2 * p, b);
  };

  /* ------------------------------------------------------------------
   * Angle diagrams
   * ------------------------------------------------------------------ */
  /** Two parallel lines cut by a transversal. labels: map of position index
   * (0-7: 0..3 around top intersection TL,TR,BR,BL; 4..7 bottom) -> label. */
  S.parallelLines = function (o) {
    const W = 220, H = 150;
    const y1 = 45, y2 = 105, slope = o.tilt ?? 1.6; // transversal dx per dy
    const x1 = 95, x2 = x1 + (y2 - y1) / slope;
    let b = line(10, y1, W - 10, y1) + line(10, y2, W - 10, y2);
    b += arrowHead(W - 10, y1, 'right') + arrowHead(W - 10, y2, 'right');
    const tx1 = x1 - (y1 - 8) / slope, tx2 = x2 + (H - 8 - y2) / slope;
    b += line(tx1, 8, tx2, H - 8);
    // rays from an intersection: up along transversal, right, down, left
    const up = norm([-1 / slope, -1]);
    const rays = [[-1, 0], up, [1, 0], [-up[0], -up[1]]]; // L, U, R, D
    const place = (cx, cy, idx, lab) => {
      // quadrant idx: 0 TL (L,U), 1 TR (U,R), 2 BR (R,D), 3 BL (D,L)
      const a = rays[idx % 4], b = rays[(idx + 1) % 4];
      const bis = norm([a[0] + b[0], a[1] + b[1]]);
      const half = Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1]))) / 2;
      const dist = Math.min(34, 9 / Math.sin(half) + String(lab).length * 2.2);
      return text(cx + bis[0] * dist, cy + bis[1] * dist, lab, { size: 13, italic: /^[a-z]$/.test(lab) });
    };
    Object.keys(o.labels || {}).forEach((k) => {
      const i = Number(k);
      const lab = o.labels[k];
      b += i < 4 ? place(x1, y1, i, lab) : place(x2, y2, i - 4, lab);
    });
    return wrap(W, H, b);
  };

  /** Generic angle (two rays from a vertex) with optional split ray. */
  S.angleFig = function (o) { // {deg, split, labels:[l1,l2], total}
    const W = 170, H = 120, vx = 20, vy = 100, R = 120;
    const a = MUdeg(o.deg);
    let b = line(vx, vy, vx + R * 1.15, vy) + line(vx, vy, vx + R * Math.cos(a), vy - R * Math.sin(a));
    if (o.split) {
      const s = MUdeg(o.split);
      b += line(vx, vy, vx + R * Math.cos(s), vy - R * Math.sin(s));
      b += text(vx + 45 * Math.cos(s / 2), vy - 45 * Math.sin(s / 2), o.labels[0], { size: 11 });
      b += text(vx + 52 * Math.cos((s + a) / 2), vy - 52 * Math.sin((s + a) / 2), o.labels[1], { size: 11 });
    } else if (o.labels) {
      b += text(vx + 40 * Math.cos(a / 2), vy - 40 * Math.sin(a / 2), o.labels[0], { size: 11 });
    }
    b += `<path d="M${vx + 16} ${vy} A16 16 0 0 0 ${f(vx + 16 * Math.cos(a))} ${f(vy - 16 * Math.sin(a))}" fill="none" stroke="#000"/>`;
    return wrap(W, H, b);
  };

  /** Straight line with rays — for supplementary / vertical angle pictures. */
  S.linearPair = function (o) { // {deg, labels:[l1,l2]}
    const W = 200, H = 90, vx = 100, vy = 70, R = 85, a = MUdeg(o.deg);
    let b = line(vx - R, vy, vx + R, vy) + line(vx, vy, vx + 70 * Math.cos(a), vy - 70 * Math.sin(a));
    b += text(vx + 30 * Math.cos(a / 2), vy - 22 * Math.sin(a / 2) - 4, o.labels[0], { size: 11 });
    b += text(vx + 30 * Math.cos((a + Math.PI) / 2), vy - 22 * Math.sin((a + Math.PI) / 2) - 4, o.labels[1], { size: 11 });
    return wrap(W, H, b);
  };
  S.verticalAngles = function (o) { // {deg, labels:[l1 (right), l2 (left)]}
    const W = 200, H = 120, cx = 100, cy = 60, R = 85, a = MUdeg(o.deg / 2);
    let b = line(cx - R * Math.cos(a), cy + R * Math.sin(a), cx + R * Math.cos(a), cy - R * Math.sin(a));
    b += line(cx - R * Math.cos(a), cy - R * Math.sin(a), cx + R * Math.cos(a), cy + R * Math.sin(a));
    b += text(cx + 32, cy, o.labels[0], { size: 11, anchor: 'start' }) + text(cx - 32, cy, o.labels[1], { size: 11, anchor: 'end' });
    return wrap(W, H, b);
  };

  /** Bar chart / histogram (simple) {labels, values} */
  S.barChart = function (o) {
    const n = o.values.length, bw = 22, gap = 10, H = 110, p = 26;
    const max = Math.max(...o.values), sc = (H - 20) / max;
    const W = p + n * (bw + gap) + 10;
    let b = line(p, 10, p, H) + line(p, H, W - 4, H);
    const tick = Math.max(1, Math.ceil(max / 5));
    for (let v = 0; v <= max; v += tick) { b += line(p - 3, H - v * sc, p, H - v * sc, { w: 1 }) + text(p - 6, H - v * sc, String(v), { size: 8, anchor: 'end' }); }
    o.values.forEach((v, i) => {
      const x = p + gap + i * (bw + gap);
      b += `<rect x="${x}" y="${f(H - v * sc)}" width="${bw}" height="${f(v * sc)}" fill="#ddd" stroke="#000" stroke-width="1"/>`;
      b += text(x + bw / 2, H + 9, o.labels[i], { size: 8 });
    });
    return wrap(W, H + 18, b);
  };

  /** Spinner with n equal sections labelled. */
  S.spinner = function (o) {
    const R = 50, c = 60, n = o.labels.length;
    let b = `<circle cx="${c}" cy="${c}" r="${R}" fill="none" stroke="#000" stroke-width="1.5"/>`;
    for (let i = 0; i < n; i++) {
      const a = (2 * Math.PI * i) / n - Math.PI / 2;
      b += line(c, c, c + R * Math.cos(a), c + R * Math.sin(a), { w: 1 });
      const am = a + Math.PI / n;
      b += text(c + R * 0.62 * Math.cos(am), c + R * 0.62 * Math.sin(am), o.labels[i], { size: 11 });
    }
    b += line(c, c, c + 30, c - 18, { w: 2 }) + `<circle cx="${c}" cy="${c}" r="3"/>`;
    return wrap(2 * c, 2 * c, b);
  };

  /** Table of values as SVG-free HTML. rows: [[...],[...]] */
  S.table = function (headers, rows, cls = '') {
    const th = headers ? '<tr>' + headers.map((h) => `<th>${h}</th>`).join('') + '</tr>' : '';
    return `<table class="vtable ${cls}">${th}${rows.map((r) => '<tr>' + r.map((c) => `<td>${c}</td>`).join('') + '</tr>').join('')}</table>`;
  };

  global.SVG = S;
})(typeof window !== 'undefined' ? window : globalThis);
