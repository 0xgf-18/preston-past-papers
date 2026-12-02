/* Preston University Past Papers — renders the 6 program folder tiles.
   URLs are strictly validated by window.PrestonSecurity; all markup is built
   with DOM APIs and textContent. No third-party JavaScript. */

(function () {
  "use strict";

  var Security = window.PrestonSecurity;
  var FOLDERS = (window.FOLDERS || []).slice();
  var TINT_COUNT = 6;
  var SVG_NS = "http://www.w3.org/2000/svg";

  var FOLDER_PATH =
    "M3 8c0-1.1.9-2 2-2h4.2c.6 0 1.1.2 1.5.6L12 8h7c1.1 0 2 .9 2 2v7c1.1 0 2-.9 2-2H5c-1.1 0-2-.9-2-2V8z";
  var ARROW_PATHS = ["M7 17L17 7", "M9 7h8v8"];

  if (document.documentElement && document.documentElement.classList) {
    document.documentElement.classList.add("js");
  }

  var grid = document.getElementById("grid");
  var nPrograms = document.getElementById("n-programs");

  function icon(paths, strokeWidth) {
    var svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", String(strokeWidth));
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");
    paths.forEach(function (d) {
      var path = document.createElementNS(SVG_NS, "path");
      path.setAttribute("d", d);
      svg.appendChild(path);
    });
    return svg;
  }

  function span(className, text) {
    var el = document.createElement("span");
    el.className = className;
    if (text != null) el.textContent = String(text);
    return el;
  }

  function buildTile(folder, index) {
    var name = folder && folder.name != null ? String(folder.name) : "";
    var url = Security.trustedFolderUrl(folder && folder.url);
    var isReal = !!url;

    var el = document.createElement(isReal ? "a" : "div");
    el.className = "folder tint-" + ((index % TINT_COUNT) + 1) + (isReal ? "" : " is-empty");

    if (isReal) {
      el.href = url;
      el.target = "_blank";
      el.rel = "noopener noreferrer";
      el.setAttribute("aria-label", "Open the " + name + " past papers folder on Google Drive");
    } else {
      el.title = "Owner: paste a valid Google Drive folder link in papers.js";
    }

    var iconWrap = span("ficon");
    iconWrap.appendChild(icon([FOLDER_PATH], 1.8));
    var body = span("fbody");
    body.appendChild(span("fname", name));
    body.appendChild(span("fsub", "All subjects & past papers"));
    var cta = span("fcta", isReal ? "" : "!");
    if (isReal) cta.appendChild(icon(ARROW_PATHS, 2.4));

    el.appendChild(iconWrap);
    el.appendChild(body);
    el.appendChild(cta);
    return el;
  }

  var validated = FOLDERS.map(function (f) {
    return { name: f && f.name, url: Security.trustedFolderUrl(f && f.url) };
  });
  var tiles = validated.map(function (f, i) {
    var el = buildTile(f, i);
    grid.appendChild(el);
    return el;
  });

  var realCount = validated.filter(function (f) { return !!f.url; }).length;
  if (nPrograms) nPrograms.textContent = String(realCount || FOLDERS.length);

  /* ---------- 3D tilt on mouse hover ---------- */
  var finePointer = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (finePointer) {
    tiles.forEach(function (el) {
      if (!el.addEventListener) return;
      el.addEventListener("pointermove", function (ev) {
        if (ev.pointerType && ev.pointerType !== "mouse") return;
        var r = el.getBoundingClientRect();
        var px = (ev.clientX - r.left) / r.width;
        var py = (ev.clientY - r.top) / r.height;
        el.style.setProperty("--rx", ((0.5 - py) * 9).toFixed(2) + "deg");
        el.style.setProperty("--ry", ((px - 0.5) * 11).toFixed(2) + "deg");
        el.style.setProperty("--mx", (px * 100).toFixed(1) + "%");
        el.style.setProperty("--my", (py * 100).toFixed(1) + "%");
      });
      el.addEventListener("pointerleave", function () {
        el.style.setProperty("--rx", "0deg");
        el.style.setProperty("--ry", "0deg");
        el.style.setProperty("--mx", "50%");
        el.style.setProperty("--my", "50%");
      });
    });
  }

  /* ---------- Scroll reveal ---------- */
  if (document.querySelectorAll && "IntersectionObserver" in window) {
    var observer = new IntersectionObserver(function (list) {
      list.forEach(function (item) {
        if (item.isIntersecting) {
          item.target.classList.add("in-view");
          observer.unobserve(item.target);
        }
      });
    }, { threshold: 0.12 });
    var sections = document.querySelectorAll(".reveal");
    for (var s = 0; s < sections.length; s++) observer.observe(sections[s]);
  } else if (document.querySelectorAll) {
    var all = document.querySelectorAll(".reveal");
    for (var k = 0; k < all.length; k++) all[k].classList.add("in-view");
  }
})();
