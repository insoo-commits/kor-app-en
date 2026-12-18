/* Smoke test (v1.163.0, RYU 2026-12-14 "개선 2번: PR마다 자동 화면 점검").
   Opens the built site (repository root) in Chromium and checks what a learner sees first, on phone, iPad and PC:
     1. a brand-new visitor sees the intro (since v1.149.0 a new visitor skipped it for 3 days; nobody noticed on devices with progress)
     2. a new visitor who opens a lesson link lands on that lesson, not the intro
     3. a returning visitor sees the intro again
     4. every explanation language opens its first lesson (data loads, no script error)
     5. automatic accessibility check (axe-core, WCAG 2 A/AA): no serious/critical problem
     6. offline: a non-English learner can open a lesson they never opened (v1.180.1)
   Script errors (pageerror) fail the run; failed network loads do not (the stats server and fonts are blocked here).
   Usage, from the repo root after `node build.js`:  node tools/smoke.js        (needs playwright; axe-core optional)
   Screenshots go to /tmp/smoke/ (the GitHub workflow uploads them). Exit code 1 = something failed. */
const {chromium, devices} = require("playwright"), fs = require("fs"), path = require("path"), http = require("http");
const ROOT = path.join(__dirname, ".."), OUT = process.env.OUT || "/tmp/smoke";
const TYPES = {js: "text/javascript", html: "text/html", css: "text/css", svg: "image/svg+xml", jpg: "image/jpeg", webp: "image/webp", png: "image/png", woff2: "font/woff2", json: "application/json", mp3: "audio/mpeg", bin: "application/octet-stream", webmanifest: "application/manifest+json"};
const LANGS = ["en", "zh", "vi", "my", "uz", "bn", "ne", "mn", "hi", "lo"];
const DEV = {
  phone: devices["iPhone 13"],
  pad: {viewport: {width: 820, height: 1180}, isMobile: true, hasTouch: true, userAgent: devices["iPad (gen 7)"].userAgent},
  pc: {viewport: {width: 1440, height: 900}}};
let axe = null; try { axe = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8"); } catch (e) {}

const server = http.createServer((q, r) => { let u = decodeURIComponent(new URL(q.url, "http://x").pathname); if (u.endsWith("/")) u += "index.html";
  const f = path.join(ROOT, u); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()){ r.writeHead(404); r.end(); return; }
  r.writeHead(200, {"Content-Type": TYPES[path.extname(f).slice(1)] || "application/octet-stream"}); fs.createReadStream(f).pipe(r); });

const fails = [], ok = [];
const check = (cond, msg) => { (cond ? ok : fails).push(msg); console.log((cond ? "ok   " : "FAIL ") + msg); };

(async () => {
  await new Promise(res => server.listen(0, res)); const BASE = "http://localhost:" + server.address().port + "/";
  fs.mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch();
  const ctx = async (dev, init) => { const c = await b.newContext({...DEV[dev], deviceScaleFactor: 1, serviceWorkers: "block"});
    await c.route(/script\.google|googleapis|gstatic|youtube|speakworld/, r => r.abort()); if (init) await c.addInitScript(init); return c; };
  const page = async c => { const p = await c.newPage(); p.errs = []; p.on("pageerror", e => p.errs.push(e.message)); return p; };
  const state = p => p.evaluate(() => ({intro: !!document.getElementById("intro"), hash: location.hash, wait: document.documentElement.classList.contains("introwait"),
    lesson: !!document.querySelector("#view .line, #view .card, #view .sent, #view .w, #guide"), lang: document.documentElement.lang}));
  try {
    for (const dev of Object.keys(DEV)){
      // 1. brand-new visitor
      let c = await ctx(dev), p = await page(c);
      await p.goto(BASE); await p.waitForTimeout(1200); let s = await state(p);
      check(s.intro && !s.wait, `${dev}: new visitor sees the intro within 1.2 s`);
      await p.screenshot({path: `${OUT}/${dev}-1-new.png`});
      await p.evaluate(() => window.JC && JC.introClose && JC.introClose()); await p.waitForTimeout(1500); s = await state(p);
      check(!s.intro && s.lesson, `${dev}: after Start the main screen shows (${s.hash})`);
      check(!p.errs.length, `${dev}: no script error (new visitor) ${p.errs.join(" | ")}`); await c.close();
      // 2. new visitor from a lesson link
      c = await ctx(dev); p = await page(c); await p.goto(BASE + "#K7-A-01"); await p.waitForTimeout(2000); s = await state(p);
      check(!s.intro && s.hash === "#K7-A-01" && s.lesson, `${dev}: lesson link opens the lesson, not the intro`);
      await p.screenshot({path: `${OUT}/${dev}-2-link.png`});
      if (axe){ await p.evaluate(axe); const v = await p.evaluate(() => axe.run(document, {runOnly: ["wcag2a", "wcag2aa"]}).then(r => r.violations.filter(x => /serious|critical/.test(x.impact)).map(x => x.id + ":" + x.nodes.length)));
        check(!v.length, `${dev}: accessibility (axe, serious/critical) ${v.join(" ")}`); }
      check(!p.errs.length, `${dev}: no script error (lesson link) ${p.errs.join(" | ")}`); await c.close();
    }
    // 3. returning visitor (has opened a lesson before): intro again
    { const c = await ctx("phone", () => { if (!localStorage.getItem("kolearn-en-v1")) localStorage.setItem("kolearn-en-v1", JSON.stringify({lang: "en", code: "K2-A-02", seen: {"K2-A-01": 1}})); });
      const p = await page(c); await p.goto(BASE); await p.waitForTimeout(1500); const s = await state(p);
      check(s.intro, "phone: returning visitor sees the intro"); check(!p.errs.length, "phone: no script error (returning) " + p.errs.join(" | ")); await c.close(); }
    // 4. every explanation language opens its first lesson
    for (const l of LANGS){
      const c = await ctx("phone", `try{sessionStorage.setItem("jc-intro","closed");localStorage.setItem("kolearn-en-v1",JSON.stringify({lang:${JSON.stringify(l)}}))}catch(e){}`);
      const p = await page(c); await p.goto(BASE + "#K2-A-01"); await p.waitForTimeout(2000); const s = await state(p);
      check(s.lesson && s.lang === l, `${l}: first lesson opens in this language (html lang=${s.lang})`);
      check(!p.errs.length, `${l}: no script error ${p.errs.join(" | ")}`);
      await p.screenshot({path: `${OUT}/lang-${l}.png`}); await c.close();
    }
    // 6. offline (v1.180.1, RYU 2026-12-18): a Vietnamese learner who installed the app opens a lesson they never opened, with no internet
    { const c = await b.newContext({...DEV.pc, deviceScaleFactor: 1}); await c.route(/script\.google|googleapis|gstatic|youtube|speakworld/, r => r.abort());
      await c.addInitScript(() => { try { sessionStorage.setItem("jc-intro", "closed"); if (!localStorage.getItem("kolearn-en-v1")) localStorage.setItem("kolearn-en-v1", JSON.stringify({lang: "vi"})); } catch (e) {} });
      const p = await page(c); await p.goto(BASE + "#K2-A-01");
      const kept = await p.evaluate(async () => { const t0 = Date.now(); while (Date.now() - t0 < 20000){ const r = await navigator.serviceWorker.getRegistration(); if (r && r.active) break; await new Promise(z => setTimeout(z, 300)); }
        let n = 0; for (const k of await caches.keys()) if (k.startsWith("koen-shell-")) n += (await (await caches.open(k)).keys()).filter(q => /\/data\/vi\//.test(q.url)).length; return n; });
      check(kept >= 10, `offline: Vietnamese lesson files kept at install (${kept})`);
      await c.setOffline(true); await p.goto(BASE + "#K7-A-01"); await p.waitForTimeout(3000);
      const s = await p.evaluate(() => ({lesson: !!document.querySelector("#view .card, #view .sent, #view .line, #view .w"), lang: document.documentElement.lang}));
      check(s.lesson && s.lang === "vi", `offline: a lesson never opened before opens in Vietnamese (lang=${s.lang})`);
      await p.screenshot({path: `${OUT}/offline-vi.png`}); await c.close(); }
  } finally { await b.close(); server.close(); }
  console.log(`\n${ok.length} passed, ${fails.length} failed`);
  if (fails.length){ console.log(fails.map(f => " - " + f).join("\n")); process.exit(1); }
})().catch(e => { console.error(e); process.exit(1); });
