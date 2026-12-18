/* =====================================================================
 * render.js — turns generated problems into worksheet HTML.
 * Math is written as $...$ inside strings and rendered with KaTeX.
 * Exposes window.RENDER.
 * ===================================================================== */
(function (global) {
  'use strict';
  const R = {};

  /** Render a single LaTeX string. Falls back to plain text if KaTeX missing. */
  R.tex = function (t) {
    if (global.katex) {
      try {
        return global.katex.renderToString('\\displaystyle ' + t, { throwOnError: false, strict: false });
      } catch (e) { /* fall through */ }
    }
    return '<code class="rawtex">' + t.replace(/</g, '&lt;') + '</code>';
  };

  /** Render mixed text: text segments raw HTML, $...$ segments via KaTeX. \$ = literal $. */
  R.mixed = function (s) {
    if (s === undefined || s === null) return '';
    s = String(s);
    let out = '', buf = '', inMath = false;
    for (let i = 0; i < s.length; i++) {
      const c = s[i];
      if (c === '\\' && s[i + 1] === '$') { buf += inMath ? '\\$' : '$'; i++; continue; }
      if (c === '$') {
        out += inMath ? R.tex(buf) : buf;
        buf = ''; inMath = !inMath; continue;
      }
      buf += c;
    }
    out += inMath ? R.tex(buf) : buf;
    return out;
  };

  const LETTERS = ['A', 'B', 'C', 'D'];
  const figHtml = (f) => (f ? `<div class="pfig">${/^\s*<svg/.test(f) ? f : R.mixed(f)}</div>` : '');

  /**
   * Build full worksheet HTML.
   * ws: {title, course, sections, showKey, keyStyle, seed, sel}
   *   (or the old single-section form: {instr, problems, cols, space})
   * section: {heading, instr, items, cols, space}
   * item: a problem object, {space: n} (n inches of blank space, full width)
   *       or {pagebreak: true}.
   * sel: {s, i} — the selected item (highlighted on screen only).
   * Numbering runs continuously across sections.
   */
  R.worksheet = function (ws) {
    const sections = ws.sections || [{ instr: ws.instr, items: ws.problems, cols: ws.cols, space: ws.space }];
    const sel = ws.sel || {};
    const head = `
      <header class="ws-head">
        <div class="ws-meta">
          <span class="ws-course">${esc(ws.course || '')}</span>
          <span class="ws-fields">Name<span class="blank w-lg"></span> Date<span class="blank"></span> Period<span class="blank w-sm"></span>${ws.fields === 'test' ? ' Score<span class="blank w-sm"></span>' : ''}</span>
        </div>
        <h1 class="ws-title">${esc(ws.title || 'Worksheet')}</h1>
      </header>`;
    // ---- student pages: split into pages at page breaks ----
    let num = 0;
    const pages = [[]]; // each page: list of html chunks
    sections.forEach((sec, s) => {
      let open = null; // currently open <ol>
      const openList = () => { if (!open) { open = `<ol class="problems cols-${sec.cols || 2} space-${sec.space || 'md'}">`; } };
      const closeList = () => { if (open) { pages[pages.length - 1].push(open + '</ol>'); open = null; } };
      if (sec.heading || sec.instr) {
        pages[pages.length - 1].push(`<div class="sec-head" data-s="${s}">${sec.heading ? `<h2 class="sec-title">${esc(sec.heading)}</h2>` : ''}${sec.instr ? `<p class="ws-instr">${R.mixed(sec.instr)}</p>` : ''}</div>`);
      }
      (sec.items || []).forEach((it, i) => {
        const isSel = sel.s === s && sel.i === i ? ' sel' : '';
        if (it.pagebreak) {
          closeList();
          pages[pages.length - 1].push(`<div class="pbreak no-print${isSel}" data-s="${s}" data-i="${i}"><span>Page break</span></div>`);
          pages.push([]);
          return;
        }
        openList();
        if (it.space) { open += `<li class="spacer${isSel}" data-s="${s}" data-i="${i}" style="height:${it.space}in"><span class="no-print">Extra space</span></li>`; return; }
        num++;
        open += R.problem(it, num - 1, false, `data-s="${s}" data-i="${i}"`, isSel);
      });
      closeList();
    });
    let html = pages.map((chunks, k) => `<section class="page sheet">${k === 0 ? head : ''}${chunks.join('')}
      ${k === pages.length - 1 ? `<footer class="ws-foot">Generated with MathSheets &middot; worksheet code ${esc(ws.seed || '')}</footer>` : ''}</section>`).join('');

    if (ws.showKey) {
      const keyHead = `<header class="ws-head"><div class="ws-meta"><span class="ws-course">${esc(ws.course || '')}</span><span class="ws-keytag">ANSWER KEY</span></div>
        <h1 class="ws-title">${esc(ws.title || 'Worksheet')}</h1></header>`;
      let k = 0;
      if (ws.keyStyle === 'compact') {
        const list = sections.map((sec) => (sec.items || []).filter((p) => !p.space && !p.pagebreak).map((p) => { k++; return `<li><span class="num">${k})</span> <span class="ans">${p.choices ? LETTERS[p.correct] + ' &nbsp;' : ''}${R.mixed(p.a)}</span>${p.afig ? figHtml(p.afig) : ''}</li>`; }).join('')).join('');
        html += `<section class="page key">${keyHead}<ol class="key-compact">${list}</ol></section>`;
      } else {
        const body = sections.map((sec) => {
          const probs = (sec.items || []).filter((p) => !p.space && !p.pagebreak);
          if (!probs.length) return '';
          const items = probs.map((p) => R.problem(p, k++, true)).join('');
          return `${sec.heading ? `<h2 class="sec-title">${esc(sec.heading)}</h2>` : ''}<ol class="problems cols-${sec.cols || 2}">${items}</ol>`;
        }).join('');
        html += `<section class="page key space-key">${keyHead}${body}</section>`;
      }
    }
    return html;
  };

  R.problem = function (p, i, withAns, attrs, extraCls) {
    let body = `<div class="pq">${R.mixed(p.q)}</div>`;
    if (p.fig && !(withAns && p.afig && p.afigReplaces)) body += figHtml(p.fig);
    if (p.choices) {
      body += '<ol class="choices">' + p.choices.map((c, k) =>
        `<li class="${withAns && k === p.correct ? 'correct' : ''}"><span class="lt">${LETTERS[k]})</span> ${R.mixed(c)}</li>`).join('') + '</ol>';
    }
    if (withAns) {
      // Worked steps (= signs aligned, cancelled terms struck out) replace the bare answer when a generator supplies them.
      if (p.steps) body += `<div class="pa ans steps">${R.tex(p.steps)}</div>`;
      else body += `<div class="pa ans">${p.choices ? '' : R.mixed(p.a)}</div>`;
      if (p.afig) body += `<div class="pfig ans-fig">${p.afig}</div>`;
    }
    return `<li class="prob${extraCls || ''}" ${attrs || ''}><span class="num">${i + 1})</span><div class="pbody">${body}</div></li>`;
  };

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  R.esc = esc;

  global.RENDER = R;
})(typeof window !== 'undefined' ? window : globalThis);
