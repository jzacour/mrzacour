/* =====================================================================
 * app.js — UI wiring. Two modes:
 *   Worksheet   — one topic, one set of settings (classic generator)
 *   Build a test — add N questions from one topic, then more from another;
 *                  each block is a "section" with its own difficulty/format.
 * In both modes the sheet is editable: click a question to select it, then
 *   Space = swap for a new question, N = add a question, S = add space,
 *   B = page break, Del = remove, Alt+↑/↓ = move, ↑/↓ = select,
 *   Ctrl+Z = undo, Ctrl+Y / Ctrl+Shift+Z = redo. The view bar zooms the preview.
 * Depends on MU, WS, RENDER, MENU.
 * ===================================================================== */
(function () {
  'use strict';
  const $ = (sel) => document.querySelector(sel);
  const DIFF = ['', 'Easy', 'Medium', 'Hard'];
  const LET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const state = {
    mode: 'sheet',
    topicId: null, courseIdx: 0, course: '', title: '', titleEdited: false,
    difficulty: 2, count: 20, format: 'fr', cols: 2, key: 'off',
    subs: {}, opts: {}, seed: newSeed(),
    sheetItems: [],
    builds: {
      custom: { title: 'Practice Worksheet', headings: false, sections: [] },
      build: { title: 'Unit Test', headings: true, sections: [] },
    },
    build: null,
    draft: { count: 5, difficulty: 2, format: 'fr' },
    sel: null, undo: [], redo: [],
  };
  state.build = state.builds.build;
  const isBuild = () => state.mode !== 'sheet';
  const noun = () => (state.mode === 'custom' ? 'worksheet' : 'test');
  function newSeed() { return Math.floor(Math.random() * 900000) + 100000; }
  const isProb = (it) => it && !it.space && !it.pagebreak;

  /* ---------------- Menu ---------------- */
  function buildMenu(filter) {
    const nav = $('#menu');
    const q = (filter || '').trim().toLowerCase();
    let html = '';
    MENU.forEach((course, ci) => {
      let courseHtml = '', courseHits = 0;
      course.units.forEach((unit) => {
        const items = unit.topics.filter((id) => {
          const t = WS.topics[id];
          if (!t) return false;
          if (!q) return true;
          return (t.title + ' ' + unit.name + ' ' + course.name + ' ' + (t.keywords || '')).toLowerCase().includes(q);
        });
        if (!items.length) return;
        courseHits += items.length;
        courseHtml += `<div class="unit"><div class="unit-name">${unit.name}</div><ul>` +
          items.map((id) => `<li><a href="#" data-topic="${id}" data-course="${ci}" class="${id === state.topicId && Number(ci) === state.courseIdx ? 'active' : ''}">${WS.topics[id].title}</a></li>`).join('') +
          '</ul></div>';
      });
      if (!courseHits) return;
      const open = q || ci === state.courseIdx ? ' open' : '';
      html += `<details class="course"${open}><summary>${course.name} <span class="cnt">${courseHits}</span></summary>${courseHtml}</details>`;
    });
    nav.innerHTML = html || '<p class="none">No topics match.</p>';
  }

  function selectTopic(id, courseIdx, keepSeed) {
    const t = WS.topics[id];
    if (!t) return;
    state.topicId = id;
    state.courseIdx = courseIdx;
    state.course = MENU[courseIdx] ? MENU[courseIdx].name : '';
    if (!state.subs[id]) state.subs[id] = t.subs.map((s) => s.id);
    if (!state.opts[id]) state.opts[id] = WS.defaults(t);
    buildTopicOptions();
    buildMenu($('#search').value);
    if (isBuild()) { updateBuilder(); return; }
    if (!state.titleEdited) state.title = t.title;
    if (!keepSeed) state.seed = newSeed();
    $('#title').value = state.title;
    $('#format').disabled = t.mc === false;
    if (t.mc === false) $('#format').value = 'fr';
    generate();
  }

  function buildTopicOptions() {
    const t = WS.topics[state.topicId];
    const box = $('#topic-opts');
    if (!t) { box.hidden = true; return; }
    let html = '';
    if (t.subs.length > 1) {
      html += '<fieldset><legend>Problem types</legend>' + t.subs.map((s) =>
        `<label class="chk"><input type="checkbox" data-sub="${s.id}" ${state.subs[t.id].includes(s.id) ? 'checked' : ''}> ${s.label}</label>`).join('') + '</fieldset>';
    }
    if (t.opts.length) {
      html += '<fieldset><legend>Options</legend>' + t.opts.map((o) => {
        const v = state.opts[t.id][o.id];
        if (o.type === 'check') return `<label class="chk"><input type="checkbox" data-opt="${o.id}" ${v ? 'checked' : ''}> ${o.label}</label>`;
        return `<label class="sel">${o.label} <select data-opt="${o.id}">${o.choices.map((c) => `<option value="${c.v}" ${String(c.v) === String(v) ? 'selected' : ''}>${c.l}</option>`).join('')}</select></label>`;
      }).join('') + '</fieldset>';
    }
    box.innerHTML = html;
    box.hidden = !html;
  }

  /* ---------------- Undo ---------------- */
  function current() { return JSON.stringify({ sheetItems: state.sheetItems, sections: state.build.sections, sel: state.sel }); }
  function snapshot() {
    state.undo.push(current());
    if (state.undo.length > 40) state.undo.shift();
    state.redo = [];
    updateSelbar();
  }
  function restore(s) {
    const o = JSON.parse(s);
    state.sheetItems = o.sheetItems; state.build.sections = o.sections; state.sel = o.sel;
    saveBuild(); render(); updateBuilder(); updateSelbar();
  }
  function undo() {
    const s = state.undo.pop();
    if (!s) return;
    state.redo.push(current());
    restore(s);
  }
  function redo() {
    const s = state.redo.pop();
    if (!s) return;
    state.undo.push(current());
    restore(s);
  }
  function updateUndo() {
    $('#undo').disabled = !state.undo.length;
    $('#redo').disabled = !state.redo.length;
  }

  /* ---------------- Zoom ---------------- */
  // 'fit' and 'two' are worked out from the preview's width; numbers are fixed zoom levels.
  // Pages sit in a wrapping row, so at small zoom two (or more) pages show side by side.
  const ZOOMS = [0.25, 0.33, 0.5, 0.67, 0.75, 0.9, 1, 1.1, 1.25, 1.5, 2];
  const view = { mode: '1', z: 1, w: 0 };
  function paperPx() { return parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--paper-w')) * 96 || 816; }
  function zoomFor(mode) {
    const sh = $('#sheet');
    const cs = getComputedStyle(sh);
    const avail = sh.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - 2;
    if (mode === 'fit') return Math.max(0.2, Math.floor(avail / paperPx() * 100) / 100);
    if (mode === 'two') return Math.max(0.15, Math.floor((avail - parseFloat(cs.columnGap || 24)) / (2 * paperPx()) * 100) / 100);
    return Number(mode) || 1;
  }
  function applyZoom() {
    view.z = zoomFor(view.mode);
    $('#sheet').style.setProperty('--zoom', view.z);
    const sel = $('#zoom');
    sel.value = view.mode;
    sel.querySelector('[value="fit"]').textContent = 'Fit width' + (view.mode === 'fit' ? ' (' + Math.round(view.z * 100) + '%)' : '');
    sel.querySelector('[value="two"]').textContent = 'Two pages' + (view.mode === 'two' ? ' (' + Math.round(view.z * 100) + '%)' : '');
    $('#zoom-out').disabled = view.z <= ZOOMS[0];
    $('#zoom-in').disabled = view.z >= ZOOMS[ZOOMS.length - 1];
  }
  function setZoom(mode) {
    view.mode = String(mode);
    try { localStorage.setItem('mathsheets.zoom', view.mode); } catch (e) { /* ignore */ }
    applyZoom();
  }
  function stepZoom(dir) {
    const z = view.z;
    const next = dir > 0 ? ZOOMS.find((v) => v > z + 0.004) : ZOOMS.slice().reverse().find((v) => v < z - 0.004);
    if (next) setZoom(next);
  }
  function initZoom() {
    let m = null;
    try { m = localStorage.getItem('mathsheets.zoom'); } catch (e) { /* ignore */ }
    // First visit: actual size if the paper fits, otherwise fit to the width.
    view.mode = m && (m === 'fit' || m === 'two' || ZOOMS.includes(Number(m))) ? m : (zoomFor('fit') < 1 ? 'fit' : '1');
    applyZoom();
    $('#zoom').addEventListener('change', (e) => setZoom(e.target.value));
    $('#zoom-out').addEventListener('click', () => stepZoom(-1));
    $('#zoom-in').addEventListener('click', () => stepZoom(1));
    if (window.ResizeObserver) {
      new ResizeObserver(() => {
        const w = $('#sheet').clientWidth;
        if (w !== view.w) { view.w = w; if (view.mode === 'fit' || view.mode === 'two') applyZoom(); }
      }).observe($('#sheet'));
    }
  }

  /* ---------------- Worksheet mode: generate ---------------- */
  function cfgSheet() {
    const t = WS.topics[state.topicId];
    return { topicId: t.id, count: state.count, difficulty: state.difficulty, format: t.mc === false ? 'fr' : state.format, subs: state.subs[t.id], opts: state.opts[t.id], seed: state.seed };
  }
  function generate() {
    const t = WS.topics[state.topicId];
    if (!t) return;
    try {
      if (state.sheetItems.length) snapshot();
      state.sheetItems = WS.generate(cfgSheet());
      state.sheetTopic = t.id;
    } catch (e) {
      console.error(e);
      $('#sheet').innerHTML = `<div class="err">Could not generate this worksheet: ${RENDER.esc(e.message)}</div>`;
      return;
    }
    state.sel = null;
    render();
    saveHash();
  }

  /* ---------------- Build mode: sections ---------------- */
  function addSection() {
    const t = WS.topics[state.topicId];
    if (!t) return;
    const d = state.draft;
    const sec = {
      topicId: t.id, courseIdx: state.courseIdx, count: d.count, difficulty: d.difficulty,
      format: t.mc === false ? 'fr' : d.format,
      subs: state.subs[t.id].slice(), opts: Object.assign({}, state.opts[t.id]), seed: newSeed(), items: [],
    };
    sec.items = WS.generate(secCfg(sec));
    snapshot();
    state.build.sections.push(sec);
    state.sel = null;
    saveBuild(); render(); updateBuilder();
    const heads = document.querySelectorAll('.sec-head');
    if (heads.length) heads[heads.length - 1].scrollIntoView({ block: 'start', behavior: 'smooth' });
  }
  function secCfg(sec) {
    return { topicId: sec.topicId, count: sec.count, difficulty: sec.difficulty, format: sec.format, subs: sec.subs, opts: sec.opts, seed: sec.seed };
  }
  function regenSection(s, noSnap) {
    const sec = state.build.sections[s];
    if (!noSnap) snapshot();
    sec.seed = newSeed();
    sec.count = sec.items.filter(isProb).length || sec.count;
    sec.items = WS.generate(secCfg(sec));
  }
  function updateBuilder() {
    const box = $('#builder');
    box.hidden = !isBuild();
    if (!isBuild()) return;
    const t = WS.topics[state.topicId];
    $('#b-topic').textContent = t ? t.title : 'Pick a topic from the menu';
    $('#b-add').disabled = !t;
    $('#b-add').textContent = `+ Add ${state.draft.count} question${state.draft.count === 1 ? '' : 's'}`;
    $('#b-format').disabled = !!(t && t.mc === false);
    const secs = state.build.sections;
    const total = secs.reduce((n, s) => n + s.items.filter(isProb).length, 0);
    $('#b-total').textContent = secs.length ? `${total} question${total === 1 ? '' : 's'} in ${secs.length} part${secs.length === 1 ? '' : 's'}` : 'No questions yet';
    $('#b-sections').innerHTML = secs.map((s, i) => {
      const tt = WS.topics[s.topicId];
      const n = s.items.filter(isProb).length;
      return `<li data-s="${i}"><span class="b-let">${LET[i] || i + 1}</span>
        <span class="b-name"><strong>${RENDER.esc(tt ? tt.title : s.topicId)}</strong><small>${n} question${n === 1 ? '' : 's'} · ${DIFF[s.difficulty]}${s.format === 'mc' ? ' · Multiple choice' : ''}</small></span>
        <span class="b-btns"><button data-act="regen" title="New numbers for this part">↻</button><button data-act="up" title="Move up" ${i === 0 ? 'disabled' : ''}>▲</button><button data-act="down" title="Move down" ${i === secs.length - 1 ? 'disabled' : ''}>▼</button><button data-act="del" title="Remove this part">✕</button></span></li>`;
    }).join('');
    $('#b-clear').disabled = !secs.length;
  }

  /* ---------------- The document (both modes) ---------------- */
  function docSections() {
    if (state.mode === 'sheet') {
      const t = WS.topics[state.topicId];
      if (!t) return [];
      return [{ instr: instrFor(t, state.opts[t.id], state.format), items: state.sheetItems, cols: colsFor(t), space: t.space, cfg: { difficulty: state.difficulty, format: t.mc === false ? 'fr' : state.format, opts: state.opts[t.id] } }];
    }
    return state.build.sections.map((s, i) => {
      const t = WS.topics[s.topicId];
      return { heading: state.build.headings ? `Part ${LET[i] || i + 1}: ${t.title}` : '', instr: instrFor(t, s.opts, s.format), items: s.items, cols: colsFor(t), space: t.space, cfg: s };
    });
  }
  function instrFor(t, opts, format) {
    return (typeof t.instr === 'function' ? t.instr(opts) : t.instr) + (format === 'mc' && t.mc !== false ? ' Choose the best answer.' : '');
  }
  function colsFor(t) { return t.cols === 1 ? 1 : Math.min(state.cols, t.cols || 3); }
  function itemsOf(s) { return state.mode === 'sheet' ? state.sheetItems : (state.build.sections[s] || {}).items; }

  function render() {
    const secs = docSections();
    if (isBuild() && !secs.length) {
      $('#sheet').innerHTML = `<section class="page empty"><h1 class="ws-title">${RENDER.esc(state.build.title || 'Unit Test')}</h1>
        <div class="empty-msg"><p><strong>Your ${noun()} is empty.</strong></p><ol><li>Pick a topic from the menu on the left.</li><li>Choose how many questions, the difficulty and the format.</li><li>Press <em>Add</em>. Then pick another topic and keep going.</li></ol>
        <p>On the sheet, click any question and press <kbd>Space</kbd> to swap it for a new one.</p></div></section>`;
      updateSelbar();
      return;
    }
    const t = WS.topics[state.topicId];
    $('#sheet').innerHTML = RENDER.worksheet({
      title: state.mode === 'sheet' ? (state.title || (t && t.title)) : state.build.title,
      course: state.course,
      sections: secs,
      showKey: state.key !== 'off',
      keyStyle: state.key,
      seed: state.mode === 'sheet' && t ? `${t.id}-${state.difficulty}-${state.seed}` : 'custom ' + noun(),
      fields: state.mode === 'build' ? 'test' : '',
      sel: state.sel || {},
    });
    $('#seed').value = state.seed;
    updateSelbar();
  }

  /* ---------------- Selection & editing ---------------- */
  function flatList() {
    const out = [];
    docSections().forEach((sec, s) => sec.items.forEach((it, i) => out.push({ s, i })));
    return out;
  }
  function select(s, i, scroll) {
    state.sel = s == null ? null : { s, i };
    document.querySelectorAll('#sheet .sel').forEach((el) => el.classList.remove('sel'));
    if (state.sel) {
      const el = document.querySelector(`#sheet [data-s="${s}"][data-i="${i}"]`);
      if (el) { el.classList.add('sel'); if (scroll) el.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
    }
    updateSelbar();
  }
  function selItem() {
    if (!state.sel) return null;
    const items = itemsOf(state.sel.s);
    return items ? items[state.sel.i] : null;
  }
  function numberOf(sel) {
    let n = 0;
    for (const f of flatList()) {
      const it = itemsOf(f.s)[f.i];
      if (isProb(it)) n++;
      if (f.s === sel.s && f.i === sel.i) return n;
    }
    return 0;
  }
  function afterEdit(scroll) {
    saveBuild(); render(); updateBuilder();
    if (state.sel) select(state.sel.s, state.sel.i, scroll);
  }
  function cfgFor(s) { return docSections()[s].cfg; }
  function newProblemLike(s, p) {
    const c = cfgFor(s);
    const avoid = new Set(itemsOf(s).filter(isProb).map((x) => x.key));
    const topicId = p ? p.topicId : (state.mode === 'sheet' ? state.topicId : state.build.sections[s].topicId);
    return WS.one({ topicId, sub: p ? p.sub : null, difficulty: c.difficulty, format: c.format, opts: c.opts }, avoid);
  }
  function nearestProb(s, i) {
    const items = itemsOf(s);
    for (let k = i; k >= 0; k--) if (isProb(items[k])) return items[k];
    return items.find(isProb) || null;
  }
  const ACT = {
    swap() {
      const it = selItem();
      if (!isProb(it)) return;
      snapshot();
      itemsOf(state.sel.s)[state.sel.i] = newProblemLike(state.sel.s, it);
      afterEdit();
      flash();
    },
    add() {
      if (!state.sel) return;
      const { s, i } = state.sel;
      snapshot();
      itemsOf(s).splice(i + 1, 0, newProblemLike(s, nearestProb(s, i)));
      state.sel = { s, i: i + 1 };
      afterEdit(true);
    },
    space() {
      if (!state.sel) return;
      const { s, i } = state.sel;
      const it = selItem();
      snapshot();
      if (it && it.space) it.space = it.space >= 4 ? 0.5 : it.space + 0.5;
      else itemsOf(s).splice(i + 1, 0, { space: 1 });
      afterEdit();
    },
    pagebreak() {
      if (!state.sel) return;
      const { s, i } = state.sel;
      snapshot();
      itemsOf(s).splice(i + 1, 0, { pagebreak: true });
      afterEdit();
    },
    del() {
      if (!state.sel) return;
      const { s, i } = state.sel;
      const items = itemsOf(s);
      snapshot();
      items.splice(i, 1);
      if (isBuild() && !items.some(isProb)) { state.build.sections.splice(s, 1); state.sel = null; }
      else state.sel = items.length ? { s, i: Math.min(i, items.length - 1) } : null;
      afterEdit();
    },
    move(dir) {
      if (!state.sel) return;
      const { s, i } = state.sel;
      const items = itemsOf(s), j = i + dir;
      if (j < 0 || j >= items.length) return;
      snapshot();
      [items[i], items[j]] = [items[j], items[i]];
      state.sel = { s, i: j };
      afterEdit(true);
    },
    step(dir) {
      const list = flatList();
      if (!list.length) return;
      let k = state.sel ? list.findIndex((f) => f.s === state.sel.s && f.i === state.sel.i) : -1;
      k = k < 0 ? (dir > 0 ? 0 : list.length - 1) : Math.max(0, Math.min(list.length - 1, k + dir));
      select(list[k].s, list[k].i, true);
    },
  };
  function flash() {
    const el = document.querySelector('#sheet .sel');
    if (!el) return;
    el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash');
  }
  function updateSelbar() {
    const bar = $('#selbar');
    const it = selItem();
    bar.hidden = !it;
    updateUndo();
    if (!it) return;
    $('#sel-label').textContent = isProb(it) ? `Question ${numberOf(state.sel)} selected` : it.space ? `Extra space (${it.space} in) selected` : 'Page break selected';
    bar.querySelector('[data-act="swap"]').disabled = !isProb(it);
    bar.querySelector('[data-act="space"]').innerHTML = it.space ? '↕ Taller <kbd>S</kbd>' : '↕ Add space <kbd>S</kbd>';
  }

  /* ---------------- Persistence ---------------- */
  function saveBuild() {
    if (!isBuild()) return;
    try { localStorage.setItem('mathsheets.' + state.mode, JSON.stringify({ build: state.build, draft: state.draft })); } catch (e) { /* storage full or blocked */ }
  }
  function loadBuild() {
    ['custom', 'build'].forEach((m) => {
      try {
        const o = JSON.parse(localStorage.getItem('mathsheets.' + m) || 'null');
        if (o && o.build && Array.isArray(o.build.sections)) {
          o.build.sections = o.build.sections.filter((s) => WS.topics[s.topicId]);
          Object.assign(state.builds[m], o.build);
          state.draft = Object.assign(state.draft, o.draft || {});
        }
      } catch (e) { /* ignore */ }
    });
  }
  function saveHash() {
    if (isBuild()) { history.replaceState(null, '', '#' + state.mode); return; }
    const p = new URLSearchParams({
      t: state.topicId, c: state.courseIdx, d: state.difficulty, n: state.count, f: state.format,
      k: state.key, s: state.seed, cols: state.cols,
    });
    history.replaceState(null, '', '#' + p.toString());
  }
  function loadHash() {
    if (location.hash === '#build' || location.hash === '#custom') { setMode(location.hash.slice(1)); return true; }
    const p = new URLSearchParams(location.hash.slice(1));
    if (!p.get('t') || !WS.topics[p.get('t')]) return false;
    state.difficulty = Number(p.get('d')) || 2;
    state.count = Number(p.get('n')) || 20;
    state.format = p.get('f') === 'mc' ? 'mc' : 'fr';
    state.key = ['off', 'full', 'compact'].includes(p.get('k')) ? p.get('k') : 'off';
    state.cols = Number(p.get('cols')) || 2;
    state.seed = Number(p.get('s')) || newSeed();
    syncControls();
    if (state.mode !== 'sheet') setMode('sheet', true);
    selectTopic(p.get('t'), Number(p.get('c')) || 0, true);
    return true;
  }
  function syncControls() {
    $('#difficulty').value = state.difficulty;
    $('#count').value = state.count;
    $('#format').value = state.format;
    $('#key').value = state.key;
    $('#cols').value = state.cols;
    $('#b-count').value = state.draft.count;
    $('#b-diff').value = state.draft.difficulty;
    $('#b-format').value = state.draft.format;
    $('#b-headings').checked = state.build.headings;
  }

  /* ---------------- Mode switch ---------------- */
  function setMode(mode, quiet) {
    state.mode = mode;
    state.sel = null;
    state.undo = []; state.redo = [];
    updateUndo();
    if (state.builds[mode]) state.build = state.builds[mode];
    $('#b-headings').checked = state.build.headings;
    $('#b-outname').textContent = mode === 'custom' ? 'Your worksheet' : 'Your test';
    document.body.dataset.mode = mode;
    document.querySelectorAll('#modes button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === mode)));
    $('#title').value = isBuild() ? state.build.title : state.title;
    $('#regen').innerHTML = isBuild() ? '&#8635; New numbers (all)' : '&#8635; Regenerate';
    updateBuilder();
    if (quiet) return;
    if (mode === 'sheet' && state.topicId && state.sheetTopic !== state.topicId) { selectTopic(state.topicId, state.courseIdx); return; }
    if (mode === 'sheet' && state.topicId) { $('#format').disabled = WS.topics[state.topicId].mc === false; }
    render();
    saveHash();
  }

  /* ---------------- Events ---------------- */
  function init() {
    if (!window.katex) document.body.classList.add('no-katex');
    initZoom();
    $('#undo').addEventListener('click', undo);
    $('#redo').addEventListener('click', redo);
    ['#undo', '#redo', '#zoom-out', '#zoom-in'].forEach((q) => $(q).addEventListener('mousedown', (e) => e.preventDefault())); // keep Space for swapping
    loadBuild();
    buildMenu('');
    $('#menu').addEventListener('click', (e) => {
      const a = e.target.closest('a[data-topic]');
      if (!a) return;
      e.preventDefault();
      selectTopic(a.dataset.topic, Number(a.dataset.course));
      document.body.classList.remove('menu-open');
    });
    $('#modes').addEventListener('click', (e) => { const b = e.target.closest('button[data-mode]'); if (b && b.dataset.mode !== state.mode) setMode(b.dataset.mode); });
    $('#search').addEventListener('input', (e) => buildMenu(e.target.value));
    $('#title').addEventListener('input', (e) => {
      if (isBuild()) { state.build.title = e.target.value; saveBuild(); } else { state.title = e.target.value; state.titleEdited = !!e.target.value; }
      render();
    });
    $('#difficulty').addEventListener('change', (e) => { state.difficulty = Number(e.target.value); generate(); });
    $('#count').addEventListener('change', (e) => { state.count = Number(e.target.value); generate(); });
    $('#format').addEventListener('change', (e) => { state.format = e.target.value; generate(); });
    $('#cols').addEventListener('change', (e) => { state.cols = Number(e.target.value); render(); saveHash(); });
    $('#key').addEventListener('change', (e) => { state.key = e.target.value; render(); saveHash(); });
    $('#regen').addEventListener('click', () => {
      if (isBuild()) {
        if (!state.build.sections.length) return;
        snapshot();
        state.build.sections.forEach((s, i) => regenSection(i, true));
        state.sel = null; saveBuild(); render(); updateBuilder();
      } else { state.seed = newSeed(); generate(); }
    });
    $('#print').addEventListener('click', () => window.print());
    $('#seed').addEventListener('change', (e) => { const v = parseInt(e.target.value, 10); if (v > 0) { state.seed = v; generate(); } });
    $('#menu-toggle').addEventListener('click', () => document.body.classList.toggle('menu-open'));
    $('#topic-opts').addEventListener('change', (e) => {
      const t = WS.topics[state.topicId];
      const el = e.target;
      if (el.dataset.sub) {
        const set = new Set(state.subs[t.id]);
        if (el.checked) set.add(el.dataset.sub); else set.delete(el.dataset.sub);
        if (!set.size) { el.checked = true; return; } // keep at least one
        state.subs[t.id] = t.subs.map((s) => s.id).filter((id) => set.has(id));
      } else if (el.dataset.opt) {
        state.opts[t.id][el.dataset.opt] = el.type === 'checkbox' ? el.checked : el.value;
      }
      if (state.mode === 'sheet') generate();
    });

    /* builder panel */
    $('#b-count').addEventListener('input', (e) => { const v = Math.max(1, Math.min(40, parseInt(e.target.value, 10) || 1)); state.draft.count = v; updateBuilder(); saveBuild(); });
    $('#b-diff').addEventListener('change', (e) => { state.draft.difficulty = Number(e.target.value); saveBuild(); });
    $('#b-format').addEventListener('change', (e) => { state.draft.format = e.target.value; saveBuild(); });
    $('#b-add').addEventListener('click', addSection);
    $('#b-headings').addEventListener('change', (e) => { state.build.headings = e.target.checked; saveBuild(); render(); });
    $('#b-clear').addEventListener('click', () => { if (!state.build.sections.length) return; snapshot(); state.build.sections = []; state.sel = null; saveBuild(); render(); updateBuilder(); });
    $('#b-sections').addEventListener('click', (e) => {
      const b = e.target.closest('button[data-act]');
      const li = e.target.closest('li[data-s]');
      if (!li) return;
      const s = Number(li.dataset.s), secs = state.build.sections;
      if (!b) { const h = document.querySelector(`.sec-head[data-s="${s}"]`); if (h) h.scrollIntoView({ block: 'start', behavior: 'smooth' }); return; }
      if (b.dataset.act === 'regen') regenSection(s);
      else {
        snapshot();
        if (b.dataset.act === 'del') secs.splice(s, 1);
        else { const j = s + (b.dataset.act === 'up' ? -1 : 1); if (j < 0 || j >= secs.length) return; [secs[s], secs[j]] = [secs[j], secs[s]]; }
      }
      state.sel = null; saveBuild(); render(); updateBuilder();
    });

    /* selecting on the sheet */
    $('#sheet').addEventListener('click', (e) => {
      const el = e.target.closest('[data-i]');
      if (!el) return;
      const s = Number(el.dataset.s), i = Number(el.dataset.i);
      if (state.sel && state.sel.s === s && state.sel.i === i) return;
      select(s, i);
    });
    $('#selbar').addEventListener('mousedown', (e) => e.preventDefault()); // keep focus off buttons so Space keeps swapping
    $('#selbar').addEventListener('click', (e) => {
      const b = e.target.closest('button[data-act]');
      if (!b) return;
      const a = b.dataset.act;
      if (a === 'up') ACT.move(-1); else if (a === 'down') ACT.move(1); else if (a === 'close') select(null);
      else ACT[a]();
    });

    document.addEventListener('keydown', (e) => {
      const tag = document.activeElement ? document.activeElement.tagName : '';
      if (/INPUT|SELECT|TEXTAREA/.test(tag)) return;
      if ((e.ctrlKey || e.metaKey) && ((e.key.toLowerCase() === 'z' && e.shiftKey) || e.key.toLowerCase() === 'y')) { e.preventDefault(); redo(); return; }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); undo(); return; }
      if (e.ctrlKey || e.metaKey) return;
      if (state.sel) {
        const k = e.key;
        let done = true;
        if (k === ' ' || k === 'Spacebar') { if (tag === 'BUTTON') document.activeElement.blur(); ACT.swap(); }
        else if (k === 'ArrowDown' || k === 'ArrowRight') { if (e.altKey) ACT.move(1); else ACT.step(1); }
        else if (k === 'ArrowUp' || k === 'ArrowLeft') { if (e.altKey) ACT.move(-1); else ACT.step(-1); }
        else if (k === 'Delete' || k === 'Backspace') ACT.del();
        else if (k === 'n' || k === 'N' || k === '+') ACT.add();
        else if (k === 's' || k === 'S') ACT.space();
        else if (k === 'b' || k === 'B') ACT.pagebreak();
        else if (k === 'Escape') select(null);
        else done = false;
        if (done) { e.preventDefault(); return; }
      }
      if ((e.key === 'r' || e.key === 'R') && state.mode === 'sheet') $('#regen').click();
    });
    window.addEventListener('hashchange', loadHash);
    syncControls();
    if (!loadHash()) {
      setMode('sheet', true);
      selectTopic(MENU[0].units[0].topics[0], 0);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
