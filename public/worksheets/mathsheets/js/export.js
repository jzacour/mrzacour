/* =====================================================================
 * export.js — "Save PDF" and "Google Doc" (.docx) buttons.
 * Both ask for a file name with the browser's Save dialog first
 * (showSaveFilePicker, Chrome/Edge), else fall back to a download.
 *  - PDF: each sheet page is drawn with html2canvas and placed on letter
 *    pages (0.5in margins), cut between question rows.
 *  - .docx: built from the rendered sheet. Text stays editable; each math
 *    expression, figure and table becomes a picture cropped from one
 *    html2canvas capture per page. Questions sit in a borderless table so
 *    columns and work space match the screen. Google Docs opens .docx
 *    (upload to Drive, then Open with > Google Docs).
 * Libraries load from cdnjs only when a button is pressed.
 * ===================================================================== */
(function () {
  'use strict';
  const H2C = 'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js';
  const JSPDF = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
  const DOCX_MIME = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
  const loaded = {};
  function loadScript(src) {
    if (!loaded[src]) {
      loaded[src] = new Promise((res, rej) => {
        const s = document.createElement('script');
        s.src = src; s.onload = res;
        s.onerror = () => { delete loaded[src]; rej(new Error('could not load ' + src.split('/').pop() + ' (an internet connection is needed)')); };
        document.head.appendChild(s);
      });
    }
    return loaded[src];
  }
  function status(t, keep) {
    const a = document.getElementById('export-status'), b = document.getElementById('export-msg');
    if (a) a.textContent = t || '';
    if (b && t) b.textContent = t;
    clearTimeout(status.timer);
    if (t && keep) status.timer = setTimeout(() => { if (a) a.textContent = ''; }, keep);
  }
  function fileBase() {
    const el = document.querySelector('#sheet .ws-title');
    const t = (el ? el.textContent : '') || 'worksheet';
    return t.trim().replace(/[\\/:*?"<>|]+/g, '').replace(/\s+/g, ' ').slice(0, 80) || 'worksheet';
  }

  /* ---------------- Saving ---------------- */
  async function pickFile(name, desc, mime, ext) {
    if (!window.showSaveFilePicker) return null;
    try { return await window.showSaveFilePicker({ suggestedName: name, types: [{ description: desc, accept: { [mime]: [ext] } }] }); }
    catch (e) { if (e && e.name === 'AbortError') throw e; return null; } // blocked (e.g. in a frame) → download instead
  }
  async function writeOut(handle, blob, name) {
    if (handle) { const w = await handle.createWritable(); await w.write(blob); await w.close(); return 'saved'; }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 5000);
    return 'downloaded';
  }

  async function run(kind) {
    if (document.body.classList.contains('exporting')) return;
    if (!document.querySelector('#sheet .page.sheet')) { status('Nothing to save yet — add some questions first.', 6000); return; }
    const pdf = kind === 'pdf';
    const name = fileBase() + (pdf ? '.pdf' : '.docx');
    let handle = null;
    try {
      handle = pdf ? await pickFile(name, 'PDF document', 'application/pdf', '.pdf')
        : await pickFile(name, 'Word document (opens in Google Docs)', DOCX_MIME, '.docx');
    } catch (e) { return; } // user cancelled the Save dialog
    const main = document.querySelector('main');
    const keep = main ? main.scrollTop : 0;
    document.body.classList.add('exporting');
    try {
      status('Getting ready…');
      await loadScript(H2C);
      if (pdf) await loadScript(JSPDF);
      if (document.fonts && document.fonts.ready) await document.fonts.ready;
      window.scrollTo(0, 0);
      const blob = pdf ? await makePdf() : await makeDocx();
      const how = await writeOut(handle, blob, name);
      status(pdf ? `PDF ${how}: ${name}`
        : `${name} ${how}. For Google Docs: upload it to Google Drive, then Open with › Google Docs.`, pdf ? 8000 : 20000);
    } catch (e) {
      console.error(e);
      status('Could not save: ' + e.message, 12000);
    } finally {
      document.body.classList.remove('exporting');
      if (main) main.scrollTop = keep;
    }
  }

  function capture(page, scale) {
    return window.html2canvas(page, { scale, backgroundColor: '#ffffff', logging: false, useCORS: true });
  }
  const pages = () => [...document.querySelectorAll('#sheet .page')];

  /* ---------------- PDF ---------------- */
  async function makePdf() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ unit: 'in', format: 'letter', orientation: 'portrait' });
    const S = 2, W = 7.5, HMAX = 10;
    const list = pages();
    let first = true;
    for (let k = 0; k < list.length; k++) {
      status(`Making PDF… page ${k + 1} of ${list.length}`);
      const page = list[k], pr = page.getBoundingClientRect();
      const canvas = await capture(page, S);
      const sx = canvas.width / pr.width; // canvas px per css px
      const cap = HMAX * pr.width / W; // css px that fit on one PDF page
      const cuts = [...page.querySelectorAll('.ws-head, .sec-head, .sec-title, .prob, .spacer, .key-compact li, .ws-foot')]
        .map((el) => el.getBoundingClientRect().top - pr.top).filter((y) => y > 1).sort((a, b) => a - b);
      let start = 0;
      while (start < pr.height - 2) {
        let end = pr.height;
        if (end - start > cap) {
          const ok = cuts.filter((y) => y > start + cap * 0.3 && y <= start + cap);
          end = ok.length ? ok[ok.length - 1] : start + cap;
        }
        const sy = Math.round(start * sx), sh = Math.max(1, Math.min(Math.round((end - start) * sx), canvas.height - sy));
        const slice = document.createElement('canvas');
        slice.width = canvas.width; slice.height = sh;
        const g = slice.getContext('2d');
        g.fillStyle = '#fff'; g.fillRect(0, 0, slice.width, sh);
        g.drawImage(canvas, 0, sy, canvas.width, sh, 0, 0, canvas.width, sh);
        if (!first) doc.addPage();
        first = false;
        doc.addImage(slice.toDataURL('image/jpeg', 0.92), 'JPEG', 0.5, 0.5, W, sh / canvas.width * W, undefined, 'FAST');
        start = end;
      }
    }
    return doc.output('blob');
  }

  /* ---------------- DOCX ---------------- */
  const PAGE_TW = 10800; // 7.5in content width in twips
  const xml = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  function rpr(f) {
    let s = '';
    if (f.b) s += '<w:b/>';
    if (f.i) s += '<w:i/>';
    if (f.red) s += '<w:color w:val="D0021B"/>';
    if (f.sz) s += `<w:sz w:val="${f.sz}"/><w:szCs w:val="${f.sz}"/>`;
    return s ? `<w:rPr>${s}</w:rPr>` : '';
  }
  const T = (t, f) => (t ? `<w:r>${rpr(f || {})}<w:t xml:space="preserve">${xml(t)}</w:t></w:r>` : '');
  const TAB = '<w:r><w:tab/></w:r>';
  const P = (inner, ppr) => `<w:p>${ppr ? `<w:pPr>${ppr}</w:pPr>` : ''}${inner || ''}</w:p>`;
  /** Paragraph properties in the order Word requires. */
  function PP(o) {
    return (o.keepNext ? '<w:keepNext/>' : '') + (o.pBdr || '') + (o.tabs ? `<w:tabs>${o.tabs}</w:tabs>` : '') +
      (o.spacing ? `<w:spacing ${o.spacing}/>` : '') + (o.ind ? `<w:ind ${o.ind}/>` : '') + (o.jc ? `<w:jc w:val="${o.jc}"/>` : '');
  }
  const PAGEBREAK = '<w:p><w:r><w:br w:type="page"/></w:r></w:p>';
  const GAP = '<w:p><w:pPr><w:spacing w:after="0" w:line="120" w:lineRule="exact"/></w:pPr></w:p>';

  function b64ToBytes(b64) {
    const bin = atob(b64), out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  /** Crop an element out of the page capture and return an inline picture run. */
  /** Box that holds an element and everything drawn inside it (fractions overflow their box). */
  function fullRect(el) {
    let l = Infinity, t = Infinity, rr = -Infinity, b = -Infinity;
    el.querySelectorAll('*').forEach((d) => {
      // only visible marks: leaf glyphs, fraction bars, radical/arrow SVGs (struts are invisible and tall)
      const leaf = !d.children.length && d.textContent.trim();
      if (!(leaf || d.classList.contains('frac-line') || d.tagName.toLowerCase() === 'svg')) return;
      const r = d.getBoundingClientRect();
      if (r.width < 0.5 || r.height < 0.5) return;
      l = Math.min(l, r.left); t = Math.min(t, r.top); rr = Math.max(rr, r.right); b = Math.max(b, r.bottom);
    });
    if (l === Infinity) return el.getBoundingClientRect();
    return { left: l, top: t, right: rr, bottom: b, width: rr - l, height: b - t };
  }
  function imgRun(el, ctx, inline) {
    const r = el.closest('.katex') ? fullRect(el) : el.getBoundingClientRect(); // SVG lines may run past the clipped viewBox
    if (r.width < 1 || r.height < 1) return '';
    const isMath = !!el.closest('.katex'), px = isMath ? 1 : 2, py = isMath ? 0 : 2, S = ctx.S;
    const x = Math.max(0, Math.round((r.left - ctx.pr.left - px) * S));
    const y = Math.max(0, Math.round((r.top - ctx.pr.top - py) * S));
    const w = Math.max(1, Math.min(ctx.canvas.width - x, Math.round((r.width + 2 * px) * S)));
    const h = Math.max(1, Math.min(ctx.canvas.height - y, Math.round((r.height + 2 * py) * S)));
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    c.getContext('2d').drawImage(ctx.canvas, x, y, w, h, 0, 0, w, h);
    ctx.media.push(b64ToBytes(c.toDataURL('image/png').split(',')[1]));
    const n = ctx.media.length;
    const cx = Math.round(w / S * 9525), cy = Math.round(h / S * 9525); // 1 css px = 9525 EMU
    let pos = '';
    if (inline && el.parentNode) { // lower the picture so its baseline lines up with the text
      const probe = document.createElement('span');
      probe.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline';
      el.parentNode.insertBefore(probe, el);
      const base = probe.getBoundingClientRect().bottom;
      probe.remove();
      const drop = Math.round((r.bottom + py - base) * 1.5); // css px → half-points
      if (drop > 0 && drop < 200) pos = `<w:rPr><w:position w:val="-${drop}"/></w:rPr>`;
    }
    return `<w:r>${pos}<w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${cx}" cy="${cy}"/><wp:docPr id="${n}" name="Picture ${n}"/>` +
      `<a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="${n}" name="image${n}.png"/><pic:cNvPicPr/></pic:nvPicPr>` +
      `<pic:blipFill><a:blip r:embed="rImg${n}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>`;
  }
  /** Text stays text; math, figures and tables become pictures. */
  function inlineRuns(node, ctx, fmt) {
    let out = '';
    node.childNodes.forEach((n) => {
      if (n.nodeType === 3) { out += T(n.textContent.replace(/\s+/g, ' '), fmt); return; }
      if (n.nodeType !== 1) return;
      const el = n, tag = el.tagName.toUpperCase();
      if (getComputedStyle(el).display === 'none') return;
      if (el.classList.contains('katex')) { out += imgRun(el.querySelector('.katex-html') || el, ctx, true); return; }
      if (tag === 'SVG' || tag === 'TABLE' || tag === 'IMG') { out += imgRun(el, ctx, true); return; }
      if (tag === 'BR') { out += '<w:r><w:br/></w:r>'; return; }
      if (el.classList.contains('blank')) { out += T(' ' + '_'.repeat(Math.max(4, Math.round(el.getBoundingClientRect().width / 7))) + ' ', fmt); return; }
      const f = Object.assign({}, fmt);
      if (tag === 'B' || tag === 'STRONG' || el.classList.contains('lt')) f.b = 1;
      if (tag === 'I' || tag === 'EM') f.i = 1;
      if (el.classList.contains('ans') || el.classList.contains('correct') || el.classList.contains('ws-keytag')) f.red = 1;
      out += inlineRuns(el, ctx, f);
    });
    return out;
  }

  function headerXml(head, ctx) {
    let out = '';
    const meta = head.querySelector('.ws-meta');
    if (meta) {
      const course = meta.querySelector('.ws-course'), right = meta.querySelector('.ws-fields, .ws-keytag');
      const rightF = right && right.classList.contains('ws-keytag') ? { b: 1, red: 1 } : {};
      out += P(T(course ? course.textContent : '', { i: 1 }) + TAB + (right ? inlineRuns(right, ctx, rightF) : ''),
        PP({ tabs: `<w:tab w:val="right" w:pos="${PAGE_TW}"/>`, spacing: 'w:after="120"' }));
    }
    const title = head.querySelector('.ws-title');
    if (title) out += P(T(title.textContent, { b: 1, sz: 32 }), PP({ jc: 'center', spacing: 'w:before="120" w:after="120"' }));
    const instr = head.querySelector('.ws-instr');
    if (instr) out += P(inlineRuns(instr, ctx, { i: 1 }));
    return out;
  }
  function secTitleXml(el) {
    return P(T(el.textContent, { b: 1, sz: 26 }), PP({ keepNext: 1, pBdr: '<w:pBdr><w:bottom w:val="single" w:sz="6" w:space="1" w:color="000000"/></w:pBdr>', spacing: 'w:before="240" w:after="60"' }));
  }

  /** One question → paragraphs for a table cell. */
  function probXml(li, ctx, cellTw) {
    const IND = 420;
    const num = li.querySelector(':scope > .num');
    const body = li.querySelector(':scope > .pbody');
    let out = '', first = true;
    const lead = () => {
      if (!first) return { o: { ind: `w:left="${IND}"` }, runs: '' };
      first = false;
      return { o: { ind: `w:left="${IND}" w:hanging="${IND}"`, tabs: `<w:tab w:val="left" w:pos="${IND}"/>` }, runs: T(num ? num.textContent : '') + TAB };
    };
    (body ? [...body.children] : []).forEach((el) => {
      if (getComputedStyle(el).display === 'none') return;
      const L = lead();
      if (el.classList.contains('choices')) {
        const items = [...el.children];
        const per = ctx.cols === 1 ? 4 : 2;
        const step = Math.floor((cellTw - IND) / per);
        let tabs = '';
        for (let k = 1; k < per; k++) tabs += `<w:tab w:val="left" w:pos="${IND + k * step}"/>`;
        let runs = L.runs;
        items.forEach((c, k) => {
          if (k && k % per === 0) runs += '<w:r><w:br/></w:r>';
          else if (k) runs += TAB;
          runs += inlineRuns(c, ctx, c.classList.contains('correct') ? { red: 1 } : {});
        });
        out += P(runs, PP(Object.assign({}, L.o, { tabs: (L.o.tabs || '') + tabs, spacing: 'w:before="60"' })));
      } else if (el.classList.contains('pfig')) {
        const pic = el.querySelector('svg') || el;
        out += P(L.runs + imgRun(pic, ctx, false), PP(Object.assign({}, L.o, { spacing: 'w:before="60" w:after="60"' })));
      } else {
        out += P(L.runs + inlineRuns(el, ctx, el.classList.contains('ans') ? { red: 1 } : {}), PP(L.o));
      }
    });
    if (first) { const L = lead(); out += P(L.runs, PP(L.o)); }
    return out;
  }

  function problemsTable(ol, ctx) {
    const m = /cols-(\d)/.exec(ol.className);
    const cols = m ? Number(m[1]) : 1;
    ctx.cols = cols;
    const cw = Math.floor(PAGE_TW / cols);
    const rows = [];
    [...ol.children].forEach((li) => {
      const r = li.getBoundingClientRect();
      const top = Math.round(r.top);
      let row = rows[rows.length - 1];
      if (!row || Math.abs(row.top - top) > 2 || li.classList.contains('spacer') || row.full) { row = { top, h: 0, cells: [], full: li.classList.contains('spacer') }; rows.push(row); }
      row.h = Math.max(row.h, r.height);
      row.cells.push(li.classList.contains('spacer') ? { span: cols, xml: P('') } : { span: 1, xml: probXml(li, ctx, cw) });
    });
    let x = `<w:tbl><w:tblPr><w:tblW w:w="${PAGE_TW}" w:type="dxa"/><w:tblLayout w:type="fixed"/><w:tblCellMar><w:left w:w="0" w:type="dxa"/><w:right w:w="160" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>${`<w:gridCol w:w="${cw}"/>`.repeat(cols)}</w:tblGrid>`;
    rows.forEach((row) => {
      x += `<w:tr><w:trPr><w:cantSplit/><w:trHeight w:val="${Math.round(row.h * 15)}" w:hRule="atLeast"/></w:trPr>`;
      let used = 0;
      row.cells.forEach((c) => {
        used += c.span;
        x += `<w:tc><w:tcPr><w:tcW w:w="${cw * c.span}" w:type="dxa"/>${c.span > 1 ? `<w:gridSpan w:val="${c.span}"/>` : ''}</w:tcPr>${c.xml}</w:tc>`;
      });
      for (; used < cols; used++) x += `<w:tc><w:tcPr><w:tcW w:w="${cw}" w:type="dxa"/></w:tcPr><w:p/></w:tc>`;
      x += '</w:tr>';
    });
    return x + '</w:tbl>' + GAP;
  }

  function pageXml(page, ctx) {
    let out = '';
    [...page.children].forEach((el) => {
      if (getComputedStyle(el).display === 'none') return;
      const c = el.classList;
      if (c.contains('ws-head')) out += headerXml(el, ctx);
      else if (c.contains('sec-head')) {
        const h = el.querySelector('.sec-title'), i = el.querySelector('.ws-instr');
        if (h) out += secTitleXml(h);
        if (i) out += P(inlineRuns(i, ctx, { i: 1 }), PP({ keepNext: 1, spacing: 'w:after="80"' }));
      } else if (c.contains('sec-title')) out += secTitleXml(el);
      else if (c.contains('problems')) out += problemsTable(el, ctx);
      else if (c.contains('key-compact')) {
        [...el.children].forEach((li) => { out += P(inlineRuns(li, ctx, {}), PP({ spacing: 'w:after="80"' })); });
      }
      // footer, page-break markers: skipped (pages already split)
    });
    return out;
  }

  async function makeDocx() {
    const list = pages();
    const ctx = { media: [] };
    let body = '';
    for (let k = 0; k < list.length; k++) {
      status(`Making document… page ${k + 1} of ${list.length}`);
      const page = list[k];
      ctx.S = 3;
      ctx.pr = page.getBoundingClientRect();
      ctx.canvas = await capture(page, ctx.S);
      if (k) body += PAGEBREAK;
      body += pageXml(page, ctx);
    }
    const NS = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"';
    const HEAD = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
    const doc = `${HEAD}<w:document ${NS}><w:body>${body}${P('')}<w:sectPr><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="720" w:right="720" w:bottom="720" w:left="720" w:header="360" w:footer="360" w:gutter="0"/></w:sectPr></w:body></w:document>`;
    const styles = `${HEAD}<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman" w:eastAsia="Times New Roman"/><w:sz w:val="23"/><w:szCs w:val="23"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="40" w:line="264" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style><w:style w:type="table" w:default="1" w:styleId="TableNormal"><w:name w:val="Normal Table"/><w:tblPr><w:tblInd w:w="0" w:type="dxa"/><w:tblCellMar><w:top w:w="0" w:type="dxa"/><w:left w:w="108" w:type="dxa"/><w:bottom w:w="0" w:type="dxa"/><w:right w:w="108" w:type="dxa"/></w:tblCellMar></w:tblPr></w:style></w:styles>`;
    const rels = `${HEAD}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rStyles" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>` +
      ctx.media.map((_, i) => `<Relationship Id="rImg${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/image${i + 1}.png"/>`).join('') + '</Relationships>';
    const types = `${HEAD}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>`;
    const root = `${HEAD}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`;
    const enc = new TextEncoder();
    const files = [
      { name: '[Content_Types].xml', data: enc.encode(types) },
      { name: '_rels/.rels', data: enc.encode(root) },
      { name: 'word/document.xml', data: enc.encode(doc) },
      { name: 'word/styles.xml', data: enc.encode(styles) },
      { name: 'word/_rels/document.xml.rels', data: enc.encode(rels) },
    ].concat(ctx.media.map((d, i) => ({ name: `word/media/image${i + 1}.png`, data: d })));
    return zipStore(files, DOCX_MIME);
  }

  /* ---------------- Minimal ZIP (stored, no compression) ---------------- */
  const CRC = (() => {
    const t = new Uint32Array(256);
    for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; }
    return t;
  })();
  function crc32(b) { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
  function zipStore(files, mime) {
    const enc = new TextEncoder(), parts = [], central = [];
    let offset = 0;
    files.forEach((f) => {
      const name = enc.encode(f.name), d = f.data, crc = crc32(d);
      const h = new DataView(new ArrayBuffer(30));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(12, 0x21, true);
      h.setUint32(14, crc, true); h.setUint32(18, d.length, true); h.setUint32(22, d.length, true); h.setUint16(26, name.length, true);
      parts.push(new Uint8Array(h.buffer), name, d);
      const c = new DataView(new ArrayBuffer(46));
      c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(14, 0x21, true);
      c.setUint32(16, crc, true); c.setUint32(20, d.length, true); c.setUint32(24, d.length, true); c.setUint16(28, name.length, true); c.setUint32(42, offset, true);
      central.push(new Uint8Array(c.buffer), name);
      offset += 30 + name.length + d.length;
    });
    const size = central.reduce((n, a) => n + a.length, 0);
    const e = new DataView(new ArrayBuffer(22));
    e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, size, true); e.setUint32(16, offset, true);
    return new Blob(parts.concat(central, [new Uint8Array(e.buffer)]), { type: mime });
  }

  window.EXPORT = { pdf: () => run('pdf'), docx: () => run('docx'), _makeDocx: makeDocx, _makePdf: makePdf };
  function init() {
    const a = document.getElementById('save-pdf'), b = document.getElementById('save-doc');
    if (a) a.addEventListener('click', () => run('pdf'));
    if (b) b.addEventListener('click', () => run('docx'));
  }
  if (typeof document === 'undefined') return; // loaded by the Node test runner
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
