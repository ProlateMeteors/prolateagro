(function () {
  "use strict";

  // The business WhatsApp number, in international format without "+".
  var WHATSAPP = "27649423168";

  var doc = document.documentElement;
  doc.classList.add("js");

  // WhatsApp links with a ready-made message
  document.querySelectorAll(".wa-link").forEach(function (a) {
    var msg = a.getAttribute("data-msg") || "";
    a.href = "https://wa.me/" + WHATSAPP + (msg ? "?text=" + encodeURIComponent(msg) : "");
    a.target = "_blank";
    a.rel = "noopener";
  });

  // Header border once the page scrolls
  var header = document.querySelector(".site-header");
  var onScroll = function () { header.classList.toggle("is-scrolled", window.scrollY > 8); };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Reveal on scroll, with a small stagger for items that arrive together
  var reveals = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window) || reduce) {
    reveals.forEach(function (el) { el.classList.add("is-in"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      var batch = entries.filter(function (e) { return e.isIntersecting; });
      batch.forEach(function (e, i) {
        e.target.style.setProperty("--d", Math.min(i * 0.07, 0.42) + "s");
        e.target.classList.add("is-in");
        io.unobserve(e.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });
  }

  // Count up the big numbers once
  document.querySelectorAll("[data-count]").forEach(function (el) {
    var target = parseInt(el.getAttribute("data-count"), 10), suffix = el.getAttribute("data-suffix") || "";
    if (reduce || !("IntersectionObserver" in window) || !target) return;
    el.textContent = "0";
    var started = false;
    var o = new IntersectionObserver(function (entries) {
      if (!entries[0].isIntersecting || started) return;
      started = true;
      o.disconnect();
      var t0 = performance.now(), dur = 1200;
      (function step(now) {
        var p = Math.min((now - t0) / dur, 1);
        el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))) + (p < 1 ? "" : suffix);
        if (p < 1) requestAnimationFrame(step);
      })(t0);
    }, { threshold: 0.6 });
    o.observe(el);
  });

  // Underline the nav link of the section on screen
  var links = document.querySelectorAll(".nav a");
  if ("IntersectionObserver" in window) {
    var map = {};
    links.forEach(function (l) { map[l.getAttribute("href").slice(1)] = l; });
    var so = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var l = map[e.target.id];
        if (l && e.isIntersecting) {
          links.forEach(function (x) { x.classList.remove("is-current"); });
          l.classList.add("is-current");
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    Object.keys(map).forEach(function (id) {
      var s = document.getElementById(id);
      if (s) so.observe(s);
    });
  }

  // Harvest calendar: mark this month and say what's in season
  var m = new Date().getMonth();
  var NAMES = ["January","February","March","April","May","June","July","August","September","October","November","December"];
  document.querySelectorAll('.cal [data-m="' + m + '"]').forEach(function (c) { c.classList.add("now"); });
  document.querySelectorAll(".cal-row .on").forEach(function (c) {
    c.style.animationDelay = (Number(c.getAttribute("data-m")) * 40) + "ms";
  });
  var picking = [];
  document.querySelectorAll(".cal-row[data-fruit]:not([data-soon])").forEach(function (row) {
    if (row.querySelector('[data-m="' + m + '"].on')) picking.push(row.getAttribute("data-fruit"));
  });
  var now = document.getElementById("season-now");
  if (now) {
    var list = picking.length > 1 ? picking.slice(0, -1).join(", ") + " and " + picking[picking.length - 1] : picking[0];
    now.innerHTML = picking.length
      ? "<strong>In season this " + NAMES[m] + ":</strong> " + list + "."
      : nextHarvest();
  }
  function nextHarvest() {
    for (var k = 1; k <= 12; k++) {
      var mm = (m + k) % 12, names = [];
      document.querySelectorAll(".cal-row[data-fruit]:not([data-soon])").forEach(function (row) {
        if (row.querySelector('[data-m="' + mm + '"].on')) names.push(row.getAttribute("data-fruit"));
      });
      if (names.length) return "Next harvest: " + names.join(" and ") + " from " + NAMES[mm] + ".";
    }
    return "What we pick, month by month.";
  }

  var y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();
})();
