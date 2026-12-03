/* Zunx "cool" layer: visual extras only. It reads nothing from the visitor, stores nothing and never touches the ad boxes. */
(function () {
  "use strict";
  function start() {
    var doc = document.documentElement, calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    var mouse = matchMedia("(hover:hover) and (pointer:fine)").matches;
    var el = function (tag, cls, parent) { var e = document.createElement(tag); if (cls) e.className = cls; if (parent) parent.appendChild(e); return e; };

    /* ---- background layer ---- */
    var bg = el("div"); bg.id = "coolbg"; bg.setAttribute("aria-hidden", "true");
    var canvas = el("canvas", "", bg), light = el("div", "cool-light", bg); el("div", "cool-floor", bg);
    // [size px, left %, top %, seconds per turn]
    var cubes = [[46, 2, 20, 19], [26, 12, 68, 13], [38, 89, 28, 16], [66, 93, 72, 24], [18, 78, 10, 11], [22, 3, 46, 15]].map(function (c, i) {
      var q = el("div", "cool-cube", bg), spin = el("i", "", q);
      q.style.cssText = "--s:" + c[0] + "px;--x:" + c[1] + "%;--y:" + c[2] + "%;--t:" + c[3] + "s;--d:-" + i * 2.7 + "s";
      for (var f = 0; f < 6; f++) el("b", "", spin);
      return q;
    });
    document.body.appendChild(bg);

    /* ---- pixel field: little blocks that link up and move away from the cursor ---- */
    var ctx = canvas.getContext("2d"), W = 0, H = 0, dots = [], px = -999, py = -999, lx = 0, ly = 0, raf = 0, c1 = "#ff4458", c2 = "#ff8a3d";
    function colors() { var s = getComputedStyle(doc); c1 = s.getPropertyValue("--c1").trim() || c1; c2 = s.getPropertyValue("--c2").trim() || c2; }
    function size() {
      var r = Math.min(window.devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight;
      canvas.width = W * r; canvas.height = H * r; ctx.setTransform(r, 0, 0, r, 0, 0);
      var n = Math.min(80, Math.round(W * H / 17000));
      while (dots.length < n) dots.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .35, vy: -.08 - Math.random() * .3, s: 2 + Math.random() * 3, alt: Math.random() < .5 });
      dots.length = n;
    }
    function frame() {
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < dots.length; i++) {
        var d = dots[i], dx = d.x - px, dy = d.y - py, dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 130 && dist > 0) { d.x += dx / dist * (130 - dist) * .03; d.y += dy / dist * (130 - dist) * .03; }
        d.x += d.vx; d.y += d.vy;
        if (d.y < -10) { d.y = H + 10; d.x = Math.random() * W; }
        if (d.x < -10) d.x = W + 10; else if (d.x > W + 10) d.x = -10;
        ctx.globalAlpha = .7; ctx.fillStyle = d.alt ? c2 : c1; ctx.fillRect(d.x - d.s / 2, d.y - d.s / 2, d.s, d.s);
        for (var j = i + 1; j < dots.length; j++) {
          var e = dots[j], ax = d.x - e.x, ay = d.y - e.y, q = ax * ax + ay * ay;
          if (q < 12100) { ctx.globalAlpha = .22 * (1 - q / 12100); ctx.strokeStyle = c1; ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(e.x, e.y); ctx.stroke(); }
        }
      }
      lx += (px - lx) * .12; ly += (py - ly) * .12; light.style.transform = "translate(" + lx + "px," + ly + "px)";
    }
    function loop() { frame(); raf = requestAnimationFrame(loop); }
    colors(); size(); frame();
    if (!calm) loop();
    addEventListener("resize", function () { size(); if (calm) frame(); });
    document.addEventListener("visibilitychange", function () { cancelAnimationFrame(raf); if (!document.hidden && !calm) loop(); });
    new MutationObserver(function () { colors(); if (calm) frame(); }).observe(doc, { attributes: true, attributeFilter: ["data-theme"] });

    /* ---- headings draw their underline when they come into view ---- */
    var heads = document.querySelectorAll("section h2,.page h2");
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("cool-seen"); io.unobserve(e.target); } }); }, { threshold: .6 });
      heads.forEach(function (h) { io.observe(h); });
    } else heads.forEach(function (h) { h.classList.add("cool-seen"); });

    if (calm) return;
    addEventListener("scroll", function () { cubes.forEach(function (q, i) { q.style.setProperty("--shift", (-scrollY * (.04 + (i % 3) * .035) % innerHeight) + "px"); }); }, { passive: true });

    /* ---- pixel burst when a button is pressed ---- */
    document.addEventListener("pointerdown", function (e) {
      if (!e.target.closest || !e.target.closest(".btn,.chip,.faq-tabs button")) return;
      for (var i = 0; i < 14; i++) {
        (function (i) {
          var b = el("i", "cool-bit", document.body), a = Math.PI * 2 * i / 14, r = 38 + Math.random() * 46;
          b.setAttribute("aria-hidden", "true"); b.style.left = e.clientX + "px"; b.style.top = e.clientY + "px"; b.style.color = i % 2 ? c1 : c2;
          if (!b.animate) return b.remove();
          b.animate([{ transform: "none", opacity: 1 }, { transform: "translate(" + Math.cos(a) * r + "px," + (Math.sin(a) * r + 26) + "px) rotate(220deg) scale(.2)", opacity: 0 }], { duration: 560 + Math.random() * 240, easing: "cubic-bezier(.15,.7,.3,1)" }).onfinish = function () { b.remove(); };
        })(i);
      }
    }, { passive: true });

    if (!mouse) return;
    /* ---- cursor light, tilting cards, buttons that lean toward the cursor ---- */
    var TILT = ".card,.loader-card,.info-card,.hub .card,.stats>div,.stat,.steps>div,.related a", card = null, btn = null;
    function drop() { if (card) { card.classList.remove("cool-on"); card = null; } }
    function release() { if (btn) { btn.style.translate = ""; btn = null; } }
    document.addEventListener("pointermove", function (e) {
      if (px < -900) { lx = e.clientX; ly = e.clientY; }
      px = e.clientX; py = e.clientY; light.classList.add("on");
      var t = e.target.closest ? e.target : null;
      var c = t && t.closest(TILT);
      if (c !== card) { drop(); card = c; if (c) { c.classList.add("cool-live", "cool-on"); if (!c.querySelector(":scope>.cool-ring")) el("span", "cool-ring", c).setAttribute("aria-hidden", "true"); } }
      if (card) { var r = card.getBoundingClientRect(); card.style.setProperty("--ry", ((px - r.left) / r.width - .5) * 10 + "deg"); card.style.setProperty("--rx", (.5 - (py - r.top) / r.height) * 10 + "deg"); }
      var b = t && t.closest(".btn");
      if (b !== btn) { release(); btn = b; }
      if (btn) { var s = btn.getBoundingClientRect(); btn.style.translate = ((px - s.left - s.width / 2) * .12) + "px " + ((py - s.top - s.height / 2) * .18) + "px"; }
    }, { passive: true });
    doc.addEventListener("pointerleave", function () { px = py = -999; light.classList.remove("on"); drop(); release(); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
