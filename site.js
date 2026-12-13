/* Zunx Client website behaviour: theme, animations. Loaded in <head> on every page. */

/* ---- theme: runs first so the page never flashes the wrong colours ---- */
(function () {
  var KEY = "zunx-site-theme", root = document.documentElement;
  var mq = window.matchMedia ? matchMedia("(prefers-color-scheme: light)") : null;
  function saved() { try { var v = localStorage.getItem(KEY); return v === "light" || v === "dark" ? v : null; } catch (e) { return null; } }
  function current() { return saved() || (mq && mq.matches ? "light" : "dark"); }
  function apply(animate) {
    var t = current();
    if (animate) { root.classList.add("theme-anim"); setTimeout(function () { root.classList.remove("theme-anim"); }, 500); }
    root.setAttribute("data-theme", t);
    var m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute("content", t === "light" ? "#f6f6f7" : "#0c0c0e");
    var b = document.querySelector(".theme-toggle");
    if (b) { b.setAttribute("aria-checked", String(t === "light")); b.title = t === "light" ? "Light mode - switch to dark" : "Dark mode - switch to light"; b.setAttribute("aria-label", b.title); }
  }
  window.zunxTheme = {
    toggle: function () { try { localStorage.setItem(KEY, current() === "light" ? "dark" : "light"); } catch (e) {} apply(true); },
    apply: apply
  };
  if (mq && mq.addEventListener) mq.addEventListener("change", function () { if (!saved()) apply(true); });
  apply(false);
})();

/* ---- shared helpers (used by the inline scripts on the pages) ---- */
(function () {
  var getJSON = function (u) { return fetch(u).then(function (r) { if (!r.ok) throw 0; return r.json(); }); };
  window.zunxGetJSON = getJSON;
  var root = ((document.currentScript && document.currentScript.src) || "").replace(/site\.js.*$/, "");
  window.zunxReady = getJSON("/api/config").catch(function () { return getJSON(root + "config.json"); }).catch(function () { return {}; })
    .then(function (c) {
      window.ZUNX_CFG = c;
      document.querySelectorAll("[data-contact]").forEach(function (a) { if (c.contact) { a.textContent = c.contact; a.href = "mailto:" + c.contact; } });
      document.querySelectorAll("[data-year]").forEach(function (e) { e.textContent = new Date().getFullYear(); });
      return c;
    });
})();

/* ---- page behaviour ---- */
document.addEventListener("DOMContentLoaded", function () {
  var calm = matchMedia("(prefers-reduced-motion: reduce)").matches, $ = function (s, r) { return (r || document).querySelector(s); };

  // background glow
  var au = document.createElement("div"); au.className = "aurora"; au.setAttribute("aria-hidden", "true"); au.innerHTML = "<i></i><i></i><i></i>"; document.body.prepend(au);

  // header: theme switch + mobile menu
  var nav = $("header .site-nav") || $("header nav"), hdr = $("header");
  if (nav && !$(".theme-toggle")) {
    var t = document.createElement("button"); t.type = "button"; t.className = "theme-toggle"; t.setAttribute("role", "switch");
    t.innerHTML = '<svg class="moon" viewBox="0 0 24 24"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg><svg class="sun" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg><i class="knob"></i>';
    t.addEventListener("click", function () { zunxTheme.toggle(); });
    nav.appendChild(t); zunxTheme.apply(false);
    var links = nav.querySelectorAll("a");
    if (links.length) {
      var mb = document.createElement("button"); mb.type = "button"; mb.className = "menu-btn"; mb.setAttribute("aria-label", "Menu"); mb.innerHTML = "<span></span>";
      var panel = document.createElement("div"); panel.className = "mobile-panel";
      links.forEach(function (a) { var c = a.cloneNode(true); c.addEventListener("click", function () { hdr.classList.remove("open"); }); panel.appendChild(c); });
      nav.appendChild(mb); hdr.appendChild(panel);
      mb.addEventListener("click", function () { hdr.classList.toggle("open"); });
    }
  }

  // keep casual copying off (same as before); inputs and links still work
  document.addEventListener("dragstart", function (e) { e.preventDefault(); });
  document.addEventListener("copy", function (e) { if (!e.target.closest || !e.target.closest("input,textarea")) e.preventDefault(); });
  document.addEventListener("contextmenu", function (e) { if (!e.target.closest || !e.target.closest("input,textarea")) e.preventDefault(); });

  // cursor spotlight on cards
  if (!calm) document.addEventListener("pointermove", function (e) {
    var c = e.target.closest && e.target.closest(".card,.loader-card,.info-card,.box,.steps div,.tbl,.dl,details,.related a,.chart-card");
    if (!c) return; var r = c.getBoundingClientRect(); c.style.setProperty("--mx", (e.clientX - r.left) + "px"); c.style.setProperty("--my", (e.clientY - r.top) + "px");
  }, { passive: true });

  // hero window follows the mouse a little
  var stage = $(".stage"), win = $(".stage .win");
  if (stage && win && !calm && matchMedia("(hover:hover) and (min-width:821px)").matches) {
    stage.addEventListener("pointermove", function (e) {
      var r = stage.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      win.style.animation = "none"; win.style.transform = "rotateY(" + (-7 + x * 12) + "deg) rotateX(" + (3 - y * 10) + "deg)";
    });
    stage.addEventListener("pointerleave", function () { win.style.transform = ""; win.style.animation = ""; });
  }

  // counters
  function count(el) {
    var to = +el.dataset.count, suf = el.dataset.suf || "";
    if (calm) { el.textContent = to + suf; return; }
    var t0 = performance.now();
    (function tick(t) { var p = Math.min(1, (t - t0) / 900), e = 1 - Math.pow(1 - p, 3); el.textContent = Math.round(to * e) + suf; if (p < 1) requestAnimationFrame(tick); })(t0);
  }
  // scroll reveal (animates every time it comes back into view)
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      var el = e.target;
      if (e.isIntersecting) {
        el.classList.add("in");
        if (el.dataset.count) count(el);
        el.querySelectorAll(".fill").forEach(function (b) { b.style.width = "0%"; requestAnimationFrame(function () { b.style.width = b.dataset.w + "%"; }); });
      } else el.classList.remove("in");
    });
  }, { threshold: .18, rootMargin: "0px 0px -8% 0px" });
  document.querySelectorAll(".rv,[data-count]").forEach(function (el) { io.observe(el); });

  // FPS counter 1 -> 500+
  var f = document.getElementById("fpsNum");
  if (f) {
    if (calm) f.textContent = "500+";
    else {
      var raf = null, shown = false;
      var run = function () {
        var s = performance.now(); f.textContent = "1";
        (function tick(n) { var p = Math.min(1, (n - s) / 1800), v = Math.round(1 + 499 * (1 - Math.pow(1 - p, 3))); if (p >= 1) { f.textContent = "500+"; raf = null; return; } f.textContent = v; raf = requestAnimationFrame(tick); })(s);
      };
      new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { if (!shown) { shown = true; run(); } } else { shown = false; if (raf) cancelAnimationFrame(raf); raf = null; } }); }, { threshold: .5 }).observe(f);
    }
  }

  // scroll progress
  var prog = function () { var m = document.documentElement.scrollHeight - innerHeight; document.body.style.setProperty("--scroll-progress", m > 0 ? (scrollY / m * 100).toFixed(2) + "%" : "0%"); };
  addEventListener("scroll", prog, { passive: true }); addEventListener("resize", prog, { passive: true }); prog();

  // email copy button (copying is blocked on the page, so the email gets its own button)
  document.querySelectorAll("[data-contact]").forEach(function (a) {
    var b = document.createElement("button"); b.type = "button"; b.className = "copy-btn"; b.textContent = "Copy";
    b.addEventListener("click", function () {
      var done = function (ok) { b.textContent = ok ? "Copied" : "Press Ctrl+C"; setTimeout(function () { b.textContent = "Copy"; }, 1800); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(a.textContent.trim()).then(function () { done(true); }, function () { done(false); });
      else done(false);
    });
    a.insertAdjacentElement("afterend", b);
  });
});

/* Email links: mailto: does nothing on computers with no mail app set up, so open a Gmail compose window instead.
   (The address is also shown with a Copy button, and middle/right click still uses the plain mailto link.) */
document.addEventListener("click", function (e) {
  var a = e.target.closest && e.target.closest('a[href^="mailto:"]');
  if (!a || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey) return;
  var to = a.getAttribute("href").replace(/^mailto:/i, "").split("?")[0];
  if (!to) return;
  e.preventDefault();
  var w = window.open("https://mail.google.com/mail/?view=cm&fs=1&to=" + encodeURIComponent(to), "_blank", "noopener");
  if (!w) location.href = a.getAttribute("href");
});
