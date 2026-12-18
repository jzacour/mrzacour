/* =====================================================================
 * engine.js — topic registry, problem generation, multiple-choice
 * assembly. Exposes window.WS. Generators register topics with
 * WS.topic({...}). See README / DECISIONS for the problem format.
 *
 * Problem object returned by a generator:
 *   q      : question HTML; math inside $...$  (or qtex: pure LaTeX)
 *   a      : answer HTML; math inside $...$    (or atex: pure LaTeX)
 *   wrong  : array of wrong answers (same format as a) for multiple choice
 *            (or wrongTex: array of pure LaTeX)
 *   fig    : optional figure HTML/SVG shown with the question
 *   afig   : optional figure shown in the answer key (e.g. a graphed line)
 *   key    : optional duplicate-detection key (defaults to q)
 *   noMC   : true if this problem can't be multiple choice
 * ===================================================================== */
(function (global) {
  'use strict';
  const WS = { topics: {}, order: [] };

  /**
   * Register a topic.
   * def: {id, title, instr, gen(ctx), subs:[{id,label}], opts:[...],
   *       space:'sm'|'md'|'lg'|'xl', cols:1|2|3, mc:bool}
   */
  WS.topic = function (def) {
    if (!def.id || !def.gen) throw new Error('topic needs id and gen');
    if (WS.topics[def.id]) throw new Error('duplicate topic id ' + def.id);
    def.space = def.space || 'md';
    def.cols = def.cols || 2;
    def.subs = def.subs || [];
    def.opts = def.opts || [];
    WS.topics[def.id] = def;
    WS.order.push(def.id);
    return def;
  };

  const $ = (t) => '$' + t + '$';
  WS.m = $;

  /** Normalise a raw generator result into {q,a,wrong,fig,afig,key}. */
  WS.normalize = function (p) {
    const out = Object.assign({}, p);
    if (out.q === undefined && out.qtex !== undefined) out.q = $(out.qtex);
    if (out.a === undefined && out.atex !== undefined) out.a = $(out.atex);
    if (out.wrong === undefined && out.wrongTex) out.wrong = out.wrongTex.map($);
    if (out.q === undefined) out.q = '';
    out.key = out.key || (out.q + '|' + (out.a || '') + '|' + (out.fig ? out.fig.length : ''));
    return out;
  };

  /** Default options for a topic (opts values + all subtypes checked). */
  WS.defaults = function (topic) {
    const o = {};
    topic.opts.forEach((op) => { o[op.id] = op.def !== undefined ? op.def : (op.type === 'check' ? false : op.choices[0].v); });
    return o;
  };

  /**
   * Generate a set of problems.
   * cfg: {topicId, count, difficulty:1|2|3, format:'fr'|'mc', subs:[ids], opts:{}, seed}
   */
  WS.generate = function (cfg) {
    const topic = WS.topics[cfg.topicId];
    if (!topic) throw new Error('unknown topic ' + cfg.topicId);
    if (cfg.seed != null) MU.setSeed(cfg.seed);
    const subs = (cfg.subs && cfg.subs.length) ? cfg.subs : topic.subs.map((s) => s.id);
    const opts = Object.assign(WS.defaults(topic), cfg.opts || {});
    const n = cfg.count || 10;
    const probs = [], seen = new Set();
    for (let i = 0; i < n; i++) {
      // distribute subtypes in contiguous blocks, Kuta-style
      const sub = subs.length ? subs[Math.min(subs.length - 1, Math.floor(i * subs.length / n))] : null;
      let p = null, tries = 0;
      while (tries++ < 40) {
        const ctx = { d: cfg.difficulty || 2, sub, opts, i, n, mc: cfg.format === 'mc' };
        p = WS.normalize(topic.gen(ctx));
        if (!seen.has(p.key)) break;
      }
      seen.add(p.key);
      if (cfg.format === 'mc') WS.makeChoices(p);
      p.topicId = topic.id; p.sub = sub;
      probs.push(p);
    }
    MU.setSeed(null);
    return probs;
  };

  /**
   * Generate ONE replacement problem (used by "swap").
   * cfg: {topicId, sub, difficulty, format, opts}; avoid: Set of keys to avoid.
   * Uses unseeded randomness so repeated swaps keep giving new problems.
   */
  WS.one = function (cfg, avoid) {
    const topic = WS.topics[cfg.topicId];
    if (!topic) throw new Error('unknown topic ' + cfg.topicId);
    MU.setSeed(null);
    const opts = Object.assign(WS.defaults(topic), cfg.opts || {});
    let p = null, tries = 0;
    while (tries++ < 60) {
      p = WS.normalize(topic.gen({ d: cfg.difficulty || 2, sub: cfg.sub, opts, i: 0, n: 1, mc: cfg.format === 'mc' }));
      if (!avoid || !avoid.has(p.key)) break;
    }
    if (cfg.format === 'mc') WS.makeChoices(p);
    p.topicId = topic.id; p.sub = cfg.sub;
    return p;
  };

  /** Build four lettered choices from answer + distractors. */
  WS.makeChoices = function (p) {
    if (p.noMC) return;
    const ans = p.a;
    const wrong = [];
    const seen = new Set([norm(ans)]);
    (p.wrong || []).forEach((w) => {
      if (w === undefined || w === null) return;
      const k = norm(w);
      if (!seen.has(k) && wrong.length < 3) { seen.add(k); wrong.push(w); }
    });
    // Fallback: numeric perturbation if the answer is a plain number
    if (wrong.length < 3) {
      const m = /^\$(-?\d+(?:\.\d+)?)\$$/.exec(ans);
      if (m) {
        MU.numDistractors(Number(m[1]), [], MU.numTex, 6).forEach((t) => {
          const w = $(t), k = norm(w);
          if (!seen.has(k) && wrong.length < 3) { seen.add(k); wrong.push(w); }
        });
      }
    }
    // Generic fallback: nudge one number inside the answer
    let guard = 0;
    while (wrong.length < 3 && guard++ < 60) {
      const w = mutate(ans);
      const k = norm(w);
      if (w && !seen.has(k)) { seen.add(k); wrong.push(w); }
    }
    if (wrong.length < 3) return; // leave as free response
    const choices = MU.shuffle([ans].concat(wrong));
    p.choices = choices;
    p.correct = choices.indexOf(ans);
  };
  /** Change one number inside the math parts of an answer string. */
  function mutate(s) {
    const re = /(\\[a-zA-Z]+)|(\d+(?:\.\d+)?)/g; // skip LaTeX command names
    const nums = [];
    let mm;
    // only mutate inside $...$
    const parts = s.split('$');
    parts.forEach((seg, pi) => {
      if (pi % 2 === 0) return;
      re.lastIndex = 0;
      while ((mm = re.exec(seg))) if (mm[2]) nums.push({ pi, idx: mm.index, len: mm[2].length, v: mm[2] });
    });
    if (!nums.length) return null;
    const t = MU.pick(nums);
    const isDec = t.v.includes('.');
    const places = isDec ? t.v.split('.')[1].length : 0;
    let nv = Number(t.v) + MU.pick([1, 2, 3, -1, -2]) * (isDec ? Math.pow(10, -places) * MU.randInt(1, 9) : 1);
    if (nv <= 0) nv = Number(t.v) + (isDec ? Math.pow(10, -places) : 1) * MU.randInt(1, 3);
    if (!isDec && Number(t.v) >= 2 && nv === 1) nv = Number(t.v) + 2; // avoid creating "1x"
    const ns = isDec ? nv.toFixed(places) : String(nv);
    const seg = parts[t.pi];
    parts[t.pi] = seg.slice(0, t.idx) + ns + seg.slice(t.idx + t.len);
    return parts.join('$');
  }
  function norm(s) { return String(s).replace(/\s+/g, '').replace(/\\left|\\right/g, ''); }

  global.WS = WS;
})(typeof window !== 'undefined' ? window : globalThis);
