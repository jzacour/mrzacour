/* Adds the mrzacour.com "Z" home button, rainbow top stripe and favicon to standalone tool pages. */
(function () {
  var me = document.currentScript; /* add data-pos="left" to the script tag to put the button bottom-left */
  if (!document.querySelector('link[rel="icon"]')) {
    var ic = document.createElement("link");
    ic.rel = "icon"; ic.type = "image/svg+xml"; ic.href = "/z.svg";
    document.head.appendChild(ic);
  }
  var css = document.createElement("style");
  css.textContent =
    ".zhome-stripe{position:fixed;left:0;right:0;top:0;height:4px;z-index:2147483646;pointer-events:none;" +
    "background:linear-gradient(90deg,#2563eb,#8b3fd9,#e23a8a,#f26b1d,#ffc83d,#12a150)}" +
    ".zhome{position:fixed;right:14px;bottom:14px;z-index:2147483647;width:46px;height:46px;border-radius:14px;" +
    "display:block;box-shadow:0 4px 14px rgba(30,20,60,.3);transition:transform .12s}" +
    ".zhome.left{right:auto;left:14px}" +
    ".zhome:hover{transform:scale(1.08)}.zhome:focus-visible{outline:3px solid #ffc83d;outline-offset:3px}" +
    ".zhome img{width:100%;height:100%;display:block}" +
    ".zhome-legal{all:initial;display:block;box-sizing:border-box;width:100%;clear:both;padding:14px 76px 16px 16px;" +
    "font:12px/1.5 system-ui,-apple-system,'Segoe UI',sans-serif;color:#6b6880;text-align:center}" +
    ".zhome-legal a{all:unset;cursor:pointer;color:inherit;text-decoration:underline}" +
    ".zhome-legal.fixed{position:fixed;left:50%;bottom:6px;transform:translateX(-50%);width:auto;max-width:calc(100% - 140px);" +
    "padding:3px 10px;border-radius:99px;background:rgba(255,255,255,.85);z-index:2147483645;font-size:11px}" +
    "@media print{.zhome,.zhome-stripe,.zhome-legal{display:none!important}}";
  document.head.appendChild(css);
  function add() {
    var s = document.createElement("div"); s.className = "zhome-stripe";
    var a = document.createElement("a");
    a.className = "zhome" + (me && me.dataset.pos === "left" ? " left" : ""); a.href = "/"; a.title = "mrzacour.com home"; a.setAttribute("aria-label", "mrzacour.com home");
    a.innerHTML = '<img src="/z.svg" alt="">';
    document.body.appendChild(s); document.body.appendChild(a);

    /* licence + disclaimer line at the bottom of the page */
    var l = document.createElement("div"); l.className = "zhome-legal";
    l.innerHTML = '&copy; 2026 James Zacour &middot; <a href="/">mrzacour.com</a> &middot; ' +
      '<a href="https://creativecommons.org/licenses/by-nc/4.0/" rel="license">CC BY-NC 4.0</a> &middot; ' +
      'Independent resource, not affiliated with or endorsed by any school board.';
    /* side-by-side layouts (body is a flex row or grid) would be squeezed by a full-width line, so pin it small instead */
    var sideBySide = function () { var b = getComputedStyle(document.body); return (b.display.indexOf("flex") >= 0 && b.flexDirection.indexOf("row") === 0) || b.display.indexOf("grid") >= 0; };
    if (sideBySide()) l.classList.add("fixed");
    document.body.appendChild(l);
    /* pages that fill the screen and can't scroll would hide it, so pin it small at the bottom instead */
    function check() {
      if (sideBySide()) { l.classList.add("fixed"); return; }
      var ov = function (el) { var s = getComputedStyle(el); return s.overflowY === "hidden" || s.overflowY === "clip" || s.overflow === "hidden"; };
      var noScroll = ov(document.documentElement) || ov(document.body);
      l.classList.remove("fixed"); /* measure where it sits normally */
      var top = l.getBoundingClientRect().top + window.scrollY;
      if (noScroll && top >= window.innerHeight - 4) l.classList.add("fixed"); else l.classList.remove("fixed");
    }
    window.addEventListener("load", check); window.addEventListener("resize", check); setTimeout(check, 300);
  }
  if (document.body) add(); else document.addEventListener("DOMContentLoaded", add);
})();
