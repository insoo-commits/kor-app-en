/* 직장생활 (K3, RYU 2026-12-23): text source tools/worklife/w*.txt → data/K3.json.
   Line DSL (same as the 2026-12-21 additions): "@ code | 제목 | Title | lv | type", then i/w/f/e/tp/pr/dl/sm/qz lines with " || " between fields.
   An e line belongs to the w/f before it; its last field lists the ※ words ("word" = meaning taken from the pack, "word=meaning" = given here).
   Romanization: the pack's own reading when the text already exists, else tools/rom.js.   node tools/worklife.js [--check] */
const fs = require("fs"), path = require("path"), root = path.join(__dirname, ".."), rom = require("./rom.js");
const dir = path.join(__dirname, "worklife"), G = new Map(), R = new Map();
for (const f of ["K2", "K4", "K5", "K6", "K7", "LS"]) for (const b of JSON.parse(fs.readFileSync(path.join(root, "data", f + ".json"), "utf8"))){
  const g = x => { if (x && x[0] && x[2] && !G.has(x[0])) G.set(x[0], [x[1], x[2]]); };
  for (const w of [].concat(b.w || [], b.f || [])){ if (w[1]) R.set(w[0], w[1]); for (const e of w[3] || []){ if (e[1]) R.set(e[0], e[1]); (e[3] || []).forEach(g); } }
  for (const d of b.dl || []) (d[3] || []).forEach(g);
  for (const w of b.w || []) g(w); }
for (const f of fs.readdirSync(dir).filter(f => /\.txt$/.test(f))) for (const line of fs.readFileSync(path.join(dir, f), "utf8").split("\n")){ const m = /^w: (.*)$/.exec(line); if (m){ const p = m[1].split(" || "); if (!G.has(p[0].trim())) G.set(p[0].trim(), [R.get(p[0].trim()) || rom(p[0].trim()), p[1].trim()]); } }   // this area's own words
const rd = t => R.get(t) || rom(t), miss = new Set(), out = [], titles = [];
const gloss = s => (s || "").split(/,\s*(?=[가-힣\-0-9])/).map(x => x.trim()).filter(Boolean).map(x => { const i = x.indexOf("=");
  if (i > 0){ const k = x.slice(0, i).trim(); return [k, (G.get(k) || [])[0] || rom(k), x.slice(i + 1).trim()]; }
  const g = G.get(x); if (!g){ miss.add(x); return [x, rom(x), "?"]; } return [x, g[0], g[1]]; });
let b = null, cur = null;
for (const f of fs.readdirSync(dir).filter(f => /\.txt$/.test(f)).sort()) for (const line of fs.readFileSync(path.join(dir, f), "utf8").split("\n")){
  if (!line.trim()) continue;
  if (line.startsWith("@")){ const [code, t, en, lv, type] = line.slice(1).split("|").map(x => x.trim());
    b = {code, t, lv: +lv, type, i: ["", ""], m: [], l: [], w: [], f: [], c: [], e: [], x: [], tp: [], pr: [], dl: [], sm: [], qz: []}; out.push(b); titles.push(code + " | " + en); continue; }
  const m = /^(\w+): (.*)$/.exec(line); if (!m) throw new Error("bad line: " + line);
  const p = m[2].split(" || ").map(x => x.trim());
  if (m[1] === "i") b.i = p; else if (m[1] === "sm") b.sm = p; else if (m[1] === "tp") b.tp.push(p); else if (m[1] === "pr") b.pr.push(p); else if (m[1] === "qz") b.qz.push(p);
  else if (m[1] === "w" || m[1] === "f"){ cur = [p[0], rd(p[0]), p[1], [], p[2] || ""]; b[m[1]].push(cur); }
  else if (m[1] === "e") cur[3].push([p[0], rd(p[0]), p[1], gloss(p[2])]);
  else if (m[1] === "dl") b.dl.push([p[0], p[1], p[2], gloss(p[3]), rd(p[1])]);
  else throw new Error("bad key: " + line); }
for (const x of out){ const n = [].concat(x.w, x.f); if (n.some(w => w[3].length !== 3)) console.log("examples != 3: " + x.code); if (!x.sm.length || x.qz.length < 3) console.log("thin: " + x.code); }
if (miss.size) console.log("no meaning for ※ words (" + miss.size + "): " + [...miss].join(", "));
console.log(out.length + " lessons, " + out.reduce((n, x) => n + x.w.length + x.f.length, 0) + " words and phrases, " + out.reduce((n, x) => n + [].concat(x.w, x.f).reduce((k, w) => k + w[3].length, 0), 0) + " examples, " + out.reduce((n, x) => n + x.dl.length, 0) + " dialogue lines");
if (!process.argv.includes("--check")){ fs.writeFileSync(path.join(root, "data/K3.json"), JSON.stringify(out));
  const tf = path.join(root, "src/titles-en.txt"), keep = fs.readFileSync(tf, "utf8").split("\n").filter(l => l.trim() && !l.startsWith("K3-")); fs.writeFileSync(tf, keep.concat(titles).join("\n") + "\n"); }
