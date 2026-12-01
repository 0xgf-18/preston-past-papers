/* Dependency-free, testable validation helpers.
   Loaded by app.js in the browser and required directly by tests/security.test.js. */
(function (root) {
  "use strict";

  var TRUSTED_HOST = "drive.google.com";
  var FOLDER_PATH = /^\/drive\/folders\/([A-Za-z0-9_-]{28,44})\/?$/;
  var HTTPS_PREFIX = /^https:\/\//i;
  var FORBIDDEN = /[\s<>"'\\]/;

  /* Returns a canonical trusted URL, or null for anything else.
     Never returns the raw input — the link is rebuilt from validated parts. */
  function trustedFolderUrl(value) {
    if (typeof value !== "string") return null;
    var raw = value.trim();
    if (!raw || !HTTPS_PREFIX.test(raw) || FORBIDDEN.test(raw)) return null;

    /* Reject an explicit port or IPv6 authority before URL parsing normalizes it. */
    var authority = raw.slice(8).split("/")[0];
    if (authority.indexOf(":") !== -1) return null;

    var parsed;
    try { parsed = new URL(raw); } catch (e) { return null; }

    if (parsed.protocol !== "https:") return null;
    if (parsed.hostname !== TRUSTED_HOST) return null;
    if (parsed.username || parsed.password || parsed.port) return null;
    if (parsed.search || parsed.hash) return null;

    var match = FOLDER_PATH.exec(parsed.pathname);
    if (!match) return null;

    return "https://" + TRUSTED_HOST + "/drive/folders/" + match[1];
  }

  /* Escapes text for any context that still needs HTML generation. */
  function safeText(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  var api = { trustedFolderUrl: trustedFolderUrl, safeText: safeText, TRUSTED_HOST: TRUSTED_HOST };

  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.PrestonSecurity = api;
})(typeof window !== "undefined" ? window : globalThis);
