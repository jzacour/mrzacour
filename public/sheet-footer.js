/* Small "logo + mrzacour.com" footer for printable sheets.
   Units are PDF points (1/72 inch), y measured from the top of the page.
   mzFooter.svg(W, H) -> SVG markup to append inside an <svg viewBox="0 0 W H">
   mzFooter.pdf(W, H) -> PDF content-stream operators (y flipped for PDF)          */
(function () {
  var TEXT = "mrzacour.com", SIZE = 7, LOGO = 10, GAP = 3, INSET = 36, BASE = 19; /* baseline 19pt above the bottom edge */
  var GREY = "#8f8ca3";
  /* Helvetica widths (per 1000) for the characters in "mrzacour.com" */
  var HW = { m: 833, r: 333, z: 500, a: 556, c: 500, o: 556, u: 556, ".": 278 };
  var textW = TEXT.split("").reduce(function (s, ch) { return s + (HW[ch] || 556); }, 0) / 1000 * SIZE;

  function box(W, H) {
    var right = W - INSET, tx = right - textW, lx = tx - GAP - LOGO, ly = H - BASE - LOGO + 1.5;
    return { tx: tx, ty: H - BASE, lx: lx, ly: ly, k: LOGO / 64 };
  }

  function svg(W, H) {
    var b = box(W, H);
    return '<g class="mz-footer">' +
      '<defs><linearGradient id="mzfg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2347d6"/><stop offset=".5" stop-color="#7a35d6"/><stop offset="1" stop-color="#e23a8a"/></linearGradient></defs>' +
      '<g transform="translate(' + b.lx.toFixed(2) + ' ' + b.ly.toFixed(2) + ') scale(' + b.k.toFixed(4) + ')">' +
        '<rect width="64" height="64" rx="15" fill="url(#mzfg)"/>' +
        '<path d="M2 32C13 4 23 4 32 32S51 60 62 32" fill="none" stroke="#ffc83d" stroke-width="2.6"/>' +
        '<path d="M19 20H44L20 44H43" fill="none" stroke="#fff" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<path d="M43 39.6L48.2 44L43 48.4" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<circle cx="17.75" cy="11" r="4" fill="#ffc83d"/>' +
      '</g>' +
      '<text x="' + b.tx.toFixed(2) + '" y="' + b.ty.toFixed(2) + '" font-family="Helvetica,Arial,sans-serif" font-size="' + SIZE + '" fill="' + GREY + '">' + TEXT + '</text>' +
      '</g>';
  }

  function pdf(W, H) {
    var b = box(W, H), n = function (v) { return (+v.toFixed(3)).toString(); };
    var X = function (u) { return n(b.lx + u * b.k); }, Y = function (v) { return n(H - (b.ly + v * b.k)); };
    var P = function (u, v) { return X(u) + " " + Y(v); };
    var r = 15, K = 0.5523 * r, c = "q [] 0 d\n";
    /* rounded square (solid purple: PDF gradients need extra objects) */
    c += "0.478 0.208 0.839 rg\n" +
      P(r, 0) + " m " + P(64 - r, 0) + " l " + P(64 - r + K, 0) + " " + P(64, r - K) + " " + P(64, r) + " c " +
      P(64, 64 - r) + " l " + P(64, 64 - r + K) + " " + P(64 - r + K, 64) + " " + P(64 - r, 64) + " c " +
      P(r, 64) + " l " + P(r - K, 64) + " " + P(0, 64 - r + K) + " " + P(0, 64 - r) + " c " +
      P(0, r) + " l " + P(0, r - K) + " " + P(r - K, 0) + " " + P(r, 0) + " c h f\n";
    /* sine wave */
    c += "1 0.784 0.239 RG " + n(2.6 * b.k) + " w 0 J\n" +
      P(2, 32) + " m " + P(13, 4) + " " + P(23, 4) + " " + P(32, 32) + " c " + P(41, 60) + " " + P(51, 60) + " " + P(62, 32) + " c S\n";
    /* Z and arrowhead */
    c += "1 1 1 RG 1 J 1 j " + n(6.5 * b.k) + " w\n" + P(19, 20) + " m " + P(44, 20) + " l " + P(20, 44) + " l " + P(43, 44) + " l S\n";
    c += n(3.4 * b.k) + " w\n" + P(43, 39.6) + " m " + P(48.2, 44) + " l " + P(43, 48.4) + " l S\n";
    /* dot */
    var cx = 17.75, cy = 11, rr = 4, kk = 0.5523 * rr;
    c += "1 0.784 0.239 rg\n" + P(cx + rr, cy) + " m " + P(cx + rr, cy - kk) + " " + P(cx + kk, cy - rr) + " " + P(cx, cy - rr) + " c " +
      P(cx - kk, cy - rr) + " " + P(cx - rr, cy - kk) + " " + P(cx - rr, cy) + " c " +
      P(cx - rr, cy + kk) + " " + P(cx - kk, cy + rr) + " " + P(cx, cy + rr) + " c " +
      P(cx + kk, cy + rr) + " " + P(cx + rr, cy + kk) + " " + P(cx + rr, cy) + " c f\n";
    c += "Q\n";
    /* text (uses font resource /F1 = Helvetica in both PDF writers) */
    c += "0.561 0.549 0.639 rg BT /F1 " + SIZE + " Tf " + n(b.tx) + " " + n(H - b.ty) + " Td (" + TEXT + ") Tj ET\n";
    return c;
  }

  window.mzFooter = { svg: svg, pdf: pdf };
})();
