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
    "@media print{.zhome,.zhome-stripe{display:none!important}}";
  document.head.appendChild(css);
  function add() {
    var s = document.createElement("div"); s.className = "zhome-stripe";
    var a = document.createElement("a");
    a.className = "zhome" + (me && me.dataset.pos === "left" ? " left" : ""); a.href = "/"; a.title = "mrzacour.com home"; a.setAttribute("aria-label", "mrzacour.com home");
    a.innerHTML = '<img src="/z.svg" alt="">';
    document.body.appendChild(s); document.body.appendChild(a);
  }
  if (document.body) add(); else document.addEventListener("DOMContentLoaded", add);
})();
