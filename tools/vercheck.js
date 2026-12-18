/* Version check (v1.180.1, RYU 2026-12-18): a PR must raise VER in build.js above main's VER.
   Two PRs once went out as the same v1.179.3 (#541, #542; also v1.63.1 on 12-02): a device that already had the first kept its cache
   (koen-shell-<VER>) and never got the second. Usage: node tools/vercheck.js <main's build.js>   (exit 1 = not higher) */
const fs = require("fs");
const ver = f => { const m = fs.readFileSync(f, "utf8").match(/^const VER = "[^"]*v(\d+)\.(\d+)(?:\.(\d+))?"/m); if (!m) throw new Error("no VER in " + f); return [+m[1], +m[2], +(m[3] || 0)]; };
const a = ver(process.argv[2]), b = ver(require("path").join(__dirname, "..", "build.js"));
const cmp = b[0] - a[0] || b[1] - a[1] || b[2] - a[2];
console.log(`main v${a.join(".")} → this PR v${b.join(".")}`);
if (cmp <= 0){ console.log("FAIL: raise VER in build.js above main's (pull main first; another PR may have used this number)"); process.exit(1); }
