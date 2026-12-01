/* Security regression tests — run with: node --test tests/security.test.js
   No third-party packages: Node's built-in test runner only. */
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.resolve(__dirname, "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
const sec = require(path.join(root, "security-utils.js"));

const GOOD_ID = "1B3YYbk_-oHSKpo4ld_yKcZ8wSk4ZvgLt";
const GOOD = `https://drive.google.com/drive/folders/${GOOD_ID}`;

/* Minimal DOM so app.js can be executed without jsdom. */
function node(tag) {
  return {
    tagName: tag,
    children: [],
    attrs: {},
    className: "",
    textContent: "",
    setAttribute(k, v) { this.attrs[k] = String(v); },
    appendChild(child) { this.children.push(child); return child; }
  };
}
function flatten(n, out = []) {
  out.push(n);
  (n.children || []).forEach((c) => flatten(c, out));
  return out;
}
function render(folders) {
  const grid = node("section");
  const counter = node("strong");
  const document = {
    createElement: (t) => node(t),
    createElementNS: (_ns, t) => node(t),
    getElementById: (id) => (id === "grid" ? grid : counter)
  };
  const sandbox = {
    window: { FOLDERS: folders, PrestonSecurity: sec },
    document,
    URL
  };
  vm.createContext(sandbox);
  vm.runInContext(read("app.js"), sandbox);
  return { grid, counter };
}

/* 1. Reject non-HTTPS links */
test("rejects non-HTTPS links", () => {
  for (const bad of [
    `http://drive.google.com/drive/folders/${GOOD_ID}`,
    `//drive.google.com/drive/folders/${GOOD_ID}`,
    `ftp://drive.google.com/drive/folders/${GOOD_ID}`,
    `httpx://drive.google.com/drive/folders/${GOOD_ID}`
  ]) assert.equal(sec.trustedFolderUrl(bad), null, bad);
  assert.equal(sec.trustedFolderUrl(GOOD), GOOD);
});

/* 2. Reject untrusted external domains */
test("rejects untrusted hosts", () => {
  for (const bad of [
    `https://drive.google.com.evil.example/drive/folders/${GOOD_ID}`,
    `https://evil.example/drive/folders/${GOOD_ID}`,
    `https://drive.google.com@evil.example/drive/folders/${GOOD_ID}`,
    `https://sub.drive.google.com/drive/folders/${GOOD_ID}`,
    `https://127.0.0.1/drive/folders/${GOOD_ID}`,
    `https://[::1]/drive/folders/${GOOD_ID}`
  ]) assert.equal(sec.trustedFolderUrl(bad), null, bad);
});

/* 3. Reject javascript: and data: URLs */
test("rejects javascript:, data: and other protocols", () => {
  for (const bad of [
    "javascript:alert(1)",
    "JaVaScRiPt:alert(1)",
    "data:text/html,<script>alert(1)</script>",
    "vbscript:msgbox(1)",
    `file:///drive/folders/${GOOD_ID}`
  ]) assert.equal(sec.trustedFolderUrl(bad), null, bad);
});

/* 4. Reject malformed Drive folder URLs and IDs */
test("rejects malformed folder URLs and IDs", () => {
  for (const bad of [
    "https://drive.google.com/",
    "https://drive.google.com/drive/folders/",
    "https://drive.google.com/drive/folders/short",
    `https://drive.google.com/drive/folders/${GOOD_ID}/extra`,
    `https://drive.google.com/drive/folders/${GOOD_ID}?x=1`,
    `https://drive.google.com/drive/folders/${GOOD_ID}#x`,
    `https://drive.google.com:443/drive/folders/${GOOD_ID}`,
    `https://user@drive.google.com/drive/folders/${GOOD_ID}`,
    `https://drive.google.com/drive/folders/${"A".repeat(45)}`,
    `https://drive.google.com/drive/folders/${GOOD_ID} onmouseover="alert(1)`
  ]) assert.equal(sec.trustedFolderUrl(bad), null, bad);
});

/* 5. Escape malicious HTML input */
test("escapes malicious HTML text", () => {
  const input = `<img src=x onerror="alert(1)"> & <script>alert('x')</script>`;
  const out = sec.safeText(input);
  assert.equal(out, "&lt;img src=x onerror=&quot;alert(1)&quot;&gt; &amp; &lt;script&gt;alert(&#39;x&#39;)&lt;/script&gt;");
  assert.ok(!out.includes("<img") && !out.includes("<script"));
});

/* 6. Prevent injected event handlers in rendered DOM */
test("rendered links cannot carry injected event handlers", () => {
  const evilName = `<img src=x onerror="alert(1)">`;
  const evilUrl = `https://drive.google.com/drive/folders/${GOOD_ID}?x=" onmouseover="alert(1)`;
  const { grid } = render([{ name: evilName, url: evilUrl }]);
  const all = flatten(grid);
  assert.equal(all.length > 1, true);
  for (const el of all) {
    for (const key of Object.keys(el.attrs)) {
      assert.ok(!/^on/i.test(key), `event-handler attribute injected: ${key}`);
    }
    assert.ok(!/^(img|script)$/i.test(String(el.tagName)), "HTML was interpreted as markup");
  }
  assert.ok(
    all.some((el) => String(el.textContent).includes("<img src=x onerror")),
    "malicious name must survive only as literal text"
  );
  assert.equal(grid.children[0].tagName, "div", "invalid URL must not produce a link");
});

/* 7. Preserve all six legitimate Drive links */
test("all six configured Drive links remain valid", () => {
  const ctx = { window: {} };
  vm.createContext(ctx);
  vm.runInContext(read("papers.js"), ctx);
  const folders = ctx.window.FOLDERS;
  assert.equal(folders.length, 6);
  const urls = folders.map((f) => sec.trustedFolderUrl(f.url));
  urls.forEach((u) => assert.ok(u && u.startsWith("https://drive.google.com/drive/folders/"), String(u)));
  assert.equal(new Set(urls).size, 6, "links must be unique");
});

/* 8. External links use noopener noreferrer; no innerHTML */
test("external links harden opener and avoid innerHTML", () => {
  const html = read("index.html");
  const app = read("app.js");
  const blankTags = html.match(/<a\b[^>]*target="_blank"[^>]*>/g) || [];
  assert.ok(blankTags.length > 0, "expected at least one external link");
  blankTags.forEach((tag) => assert.match(tag, /rel="noopener noreferrer"/, tag));
  assert.match(app, /rel\s*=\s*["']noopener noreferrer["']/);
  const code = app.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/[^\n]*/g, "");
  assert.ok(!code.includes("innerHTML"), "app.js must not use innerHTML");
});

/* 9. CSP configuration (and no false claim about frame-ancestors) */
test("CSP stays strict and does not pretend frame-ancestors works in meta", () => {
  const html = read("index.html");
  const m = html.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/);
  assert.ok(m, "CSP meta tag must exist");
  const csp = m[1];
  assert.match(csp, /default-src 'self'/);
  assert.match(csp, /script-src 'self'/);
  assert.ok(!csp.includes("unsafe-inline"), "unsafe-inline must be absent");
  assert.ok(!csp.includes("unsafe-eval"), "unsafe-eval must be absent");
  assert.ok(!csp.includes("frame-ancestors"), "frame-ancestors is ignored in meta — do not claim it");
});

/* 10. Detect accidentally committed secrets */
test("no secrets or sensitive config files in the project", () => {
  const textFiles = [
    "index.html", "style.css", "app.js", "papers.js", "security-utils.js",
    "robots.txt", "sitemap.xml", "llms.txt", "security.txt", "README.md"
  ];
  const pattern = /ghp_[A-Za-z0-9]{20,}|AIza[0-9A-Za-z_-]{20,}|AKIA[0-9A-Z]{16}|sk-[A-Za-z0-9]{20,}|(password|secret|api[_-]?key)\s*=\s*["'][^"']{6,}/i;
  for (const file of textFiles) {
    if (!fs.existsSync(path.join(root, file))) continue;
    assert.ok(!pattern.test(read(file)), `possible secret in ${file}`);
  }
  for (const bad of [".env", "backup.zip", "database.sql", "private.key"]) {
    assert.ok(!fs.existsSync(path.join(root, bad)), `${bad} must not be present`);
  }
});
