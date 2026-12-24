/* 교재 PDF — one printing process. tools/book/make.js starts a few of these (child_process.fork) and hands each one book at a time:
     ← {id, sub, html: <file>, pdf: <file to write>, n: <lessons>, last99: [bool per lesson], title}
     → {id, ok: true, pages, at: [start page of lesson 0, 1, …]}   or   {id, ok: false, err}
   Needs: playwright (Chromium), python3 with pypdf (places.py), the Pretendard static TTFs
   (env PRETENDARD, or the npm package `pretendard` next to playwright: dist/public/static/alternative). */
"use strict";
const fs = require("fs"), path = require("path"), {execFileSync} = require("child_process"), {chromium} = require("playwright");
const HERE = __dirname, ROOT = path.join(HERE, "../.."), PY = process.env.PYTHON || "python3";
function pretendard(){
  const c = [process.env.PRETENDARD];
  try { c.push(path.join(path.dirname(require.resolve("pretendard/package.json")), "dist/public/static/alternative")); } catch (e){}
  c.push("/tmp/pt/package/dist/public/static/alternative");
  const d = c.find(x => x && fs.existsSync(path.join(x, "Pretendard-Regular.ttf")));
  if (!d) throw new Error("Pretendard TTF files not found: set PRETENDARD or `npm i pretendard@1.3.9` (dist/public/static/alternative)");
  return d;
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const PT = pretendard(), browser = await chromium.launch(), page = await browser.newPage();
  let cur = null, bad = [];   // cur: the job being printed; bad: files that could not be loaded for it (→ the book fails; never a PDF in a stand-in font)
  /* Google Fonts: asked with a plain user agent so that fixed TTF files come back (not variable woff2); every file is fetched once per process */
  const cache = new Map();
  const web = async r => {
    const u = r.request().url();
    if (!cache.has(u)){
      let got = null, err = "";
      for (let i = 0; i < 4 && !got; i++){
        try { const x = await r.fetch({headers: {"user-agent": "x"}, timeout: 30000}); if (x.ok()) got = {status: 200, headers: x.headers(), body: await x.body()}; else err = "HTTP " + x.status(); }
        catch (e){ err = String(e.message || e).split("\n")[0]; }
        if (!got) await sleep(1500 * (i + 1));
      }
      if (!got){ bad.push(u + " (" + err + ")"); return r.abort().catch(() => {}); }
      cache.set(u, got);
    }
    return r.fulfill(cache.get(u)).catch(() => {});
  };
  await page.route("https://fonts.googleapis.com/**", web);
  await page.route("https://fonts.gstatic.com/**", web);
  await page.route("http://book.local/**", r => {
    const u = decodeURIComponent(new URL(r.request().url()).pathname), cors = {"access-control-allow-origin": "*"};
    if (u === "/book.html") return r.fulfill({path: cur.html, contentType: "text/html; charset=utf-8"});
    const f = u.startsWith("/pt/") ? path.join(PT, path.basename(u)) : path.join(ROOT, u);   // the rest: pictures of the app (img/…) used by the cover drawing
    if (!f.startsWith(u.startsWith("/pt/") ? PT : ROOT) || !fs.existsSync(f)){ bad.push(u + " (no such file)"); return r.fulfill({status: 404, body: ""}); }
    return r.fulfill({path: f, headers: cors});
  });
  page.on("pageerror", e => bad.push("script error: " + e.message));

  async function print(job){
    cur = job; bad = [];
    const f = job.pdf, pr = () => page.pdf({path: f, preferCSSPageSize: true, printBackground: true, outline: true, tagged: true});
    const look = (...a) => JSON.parse(execFileSync(PY, ["-I", path.join(HERE, "places.py"), f, ...a], {maxBuffer: 1 << 26}).toString());
    const starts = a => { const s = []; for (let i = 0; i < job.n; i++){ const p = a.at["n" + i]; if (!p) throw new Error("lesson " + i + " has no place in the PDF"); s.push(p); } return s; };
    const lens = a => { const s = starts(a); return s.map((p, i) => (s[i + 1] || a.n + 1) - p); };
    await page.goto("http://book.local/book.html", {waitUntil: "networkidle", timeout: 120000});
    await page.evaluate(() => document.fonts.ready);
    const lost = await page.evaluate(() => [...document.fonts].filter(x => x.status === "error").map(x => x.family + " " + x.weight));
    if (bad.length || lost.length) throw new Error("could not load: " + [...bad, ...lost.map(x => "font " + x)].join("; "));
    await pr();
    /* a lesson of 3 pages or more: its letters are made a little smaller, and kept so only if that saves a page (aim: one lesson on two facing pages) */
    let at = look(); const l0 = lens(at), big = l0.map((n, i) => n >= 3 && !job.last99[i] ? i : -1).filter(i => i >= 0);
    if (big.length){
      await page.evaluate(b => b.forEach(i => document.getElementById("n" + i).classList.add("fit")), big); await pr();
      const l1 = lens(look()), no = big.filter(i => l1[i] >= l0[i]);
      await page.evaluate(b => b.forEach(i => document.getElementById("n" + i).classList.remove("fit")), no); await pr(); at = look();
    }
    /* page numbers into the contents on the cover, then the final file */
    await page.evaluate(a => document.querySelectorAll("[data-p]").forEach(e => e.textContent = a[e.dataset.p] || ""), at.at); await pr();
    const end = look("save", job.title), s0 = starts(at), s1 = starts(end);
    if (end.n !== at.n || s0.join() !== s1.join()) throw new Error("pages moved when the page numbers were written into the contents");
    if (s1[0] < 2) throw new Error("the first lesson starts on page " + s1[0] + " (the cover should come before it)");
    return {pages: end.n, at: s1};
  }
  process.on("message", async job => {
    if (job === "end"){ await browser.close().catch(() => {}); process.exit(0); }
    try { const r = await print(job); process.send({id: job.id, ok: true, ...r}); }
    catch (e){ try { fs.rmSync(job.pdf, {force: true}); } catch (x){} process.send({id: job.id, ok: false, err: String(e && e.message || e).split("\n").slice(0, 3).join(" | ")}); }
  });
  process.send({ready: true});
})().catch(e => { console.error("print.js: " + (e && e.stack || e)); process.exit(1); });
