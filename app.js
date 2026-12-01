/* Preston University Past Papers — renders the 6 program folder tiles.
   Folder links live in papers.js (window.FOLDERS) and are strictly validated
   by window.PrestonSecurity before any link is generated. */

(function () {
  "use strict";

  var Security = window.PrestonSecurity;
  var FOLDERS = (window.FOLDERS || []).slice();
  var TINT_COUNT = 6;
  var SVG_NS = "http://www.w3.org/2000/svg";

  var FOLDER_PATH =
    "M3 8c0-1.1.9-2 2-2h4.2c.6 0 1.1.2 1.5.6L12 8h7c1.1 0 2 .9 2 2v7c1.1 0 2-.9 2-2H5c-1.1 0-2-.9-2-2V8z";
  var ARROW_PATHS = ["M7 17L17 7", "M9 7h8v8"];

  var grid = document.getElementById("grid");
  var nPrograms = document.getElementById("n-programs");

  /* Icons are built as SVG DOM nodes from constants — no innerHTML anywhere. */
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
    var tintClass = "tint-" + ((index % TINT_COUNT) + 1);
    var name = folder && folder.name != null ? String(folder.name) : "";
    var url = Security.trustedFolderUrl(folder && folder.url);
    var isReal = !!url;

    var el = document.createElement(isReal ? "a" : "div");
    el.className = "folder " + tintClass + (isReal ? "" : " is-empty");

    if (isReal) {
      el.href = url;                       // canonical, validated URL only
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

    var cta = span("fcta", isReal ? "Open folder " : "Link not added yet");
    if (isReal) cta.appendChild(icon(ARROW_PATHS, 2.4));

    /* Same sibling structure as before: ficon, fbody, fcta inside .folder. */
    el.appendChild(iconWrap);
    el.appendChild(body);
    el.appendChild(cta);
    return el;
  }

  /* Validate every configured entry first; nothing is rendered from raw values. */
  var validated = FOLDERS.map(function (folder) {
    return { name: folder && folder.name, url: Security.trustedFolderUrl(folder && folder.url) };
  });

  validated.forEach(function (folder, i) {
    grid.appendChild(buildTile({ name: folder.name, url: folder.url }, i));
  });

  var realCount = validated.filter(function (folder) { return !!folder.url; }).length;
  nPrograms.textContent = String(realCount || FOLDERS.length);
})();
