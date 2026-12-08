// Help screenshots v2 (v1.128.0, 2026-12-08, RYU "도움말과 포스터 마무리"): img/help/<name>.jpg + <name>-d.jpg (dark).
// The old script (v1.21.9) clicked controls that are gone; this one matches the bottom-bar design (⌂ 🔍 ⚙ ▶ ▶▶ ⌄, ⚙ sheet #lsets).
// Usage, from the repo root after `node build.js`: node tools/help_shots.js   (files are served by Playwright, no local server)
// Same script works for PhasaKAO (kor-app): APP=kao node tools/help_shots.js
const {chromium} = require("playwright"), fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, ".."), OUT = path.join(ROOT, "img/help/"), URL = "http://app.local/";
const KAO = process.env.APP === "kao";
const SEED = KAO ? {} : {"kolearn-en-v1": JSON.stringify({lang: "en"})};
const LESSON = process.env.LESSON || "K2-A-01", LISTEN = process.env.LISTEN || "LS-A-01";
const TYPES = {js: "text/javascript", html: "text/html", css: "text/css", svg: "image/svg+xml", jpg: "image/jpeg", webp: "image/webp", png: "image/png", woff2: "font/woff2", json: "application/json", mp3: "audio/mpeg"};
const badge = (p, list) => p.evaluate(list => { document.querySelectorAll(".hsb").forEach(e => e.remove());
  list.forEach(([sel, n, dx, dy]) => { const e = document.querySelector(sel); if (!e) return; const r = e.getBoundingClientRect();
    const d = document.createElement("div"); d.className = "hsb"; d.textContent = n;
    Object.assign(d.style, {position: "absolute", left: (r.left + scrollX + dx) + "px", top: (r.top + scrollY + dy) + "px", width: "22px", height: "22px", borderRadius: "50%", background: "#E0312B", color: "#fff", font: "700 13px/22px system-ui,sans-serif", textAlign: "center", border: "2px solid #fff", boxShadow: "0 1px 3px rgba(0,0,0,.35)", zIndex: 99999, boxSizing: "content-box"}); document.body.appendChild(d); }); }, list);
/* page clip (fixed bars hidden, sticky bars let go) */
const unfix = p => p.evaluate(() => document.querySelectorAll("body *").forEach(e => { const c = getComputedStyle(e).position; if (c === "sticky") e.style.setProperty("position", "relative", "important"); else if (c === "fixed" && !e.closest("#lsets") && !e.closest("#intro")) e.style.setProperty("display", "none", "important"); }));
const prect = (p, a, b, pad = 10, maxH) => p.evaluate(([a, b, pad, maxH]) => { const A = document.querySelector(a).getBoundingClientRect(), B = b ? document.querySelector(b).getBoundingClientRect() : A;
  let h = B.bottom - A.top + 2 * pad; if (maxH) h = Math.min(h, maxH); return {x: 0, y: Math.max(0, A.top + scrollY - pad), width: innerWidth, height: h}; }, [a, b, pad, maxH || 0]);
const vrect = (p, sel, pad = 10, tight) => p.evaluate(([s, pd, tight]) => { const r = document.querySelector(s).getBoundingClientRect(); const x = tight ? Math.max(0, r.left - pd) : 0;
  return {x, y: Math.max(0, r.top - pd), width: tight ? Math.min(innerWidth - x, r.width + 2 * pd) : innerWidth, height: Math.min(innerHeight - Math.max(0, r.top - pd), r.height + 2 * pd)}; }, [sel, pad, tight]);
async function save(p, name, sfx, clip, full){ await p.waitForTimeout(400); await p.screenshot({path: OUT + name + sfx, type: "jpeg", quality: 82, clip, fullPage: !!full}); console.log(name + sfx, Math.round(clip.width) + "x" + Math.round(clip.height)); }
async function open(b, theme, w, h, hash, intro){
  const mob = w < 700, c = await b.newContext({viewport: {width: w, height: h}, deviceScaleFactor: 2, isMobile: mob, hasTouch: mob, colorScheme: theme});
  await c.route(/script\.google|googleapis|gstatic|youtube/, r => r.abort());
  await c.route(URL + "**", r => { let u = new (require("url").URL)(r.request().url()).pathname; if (u.endsWith("/")) u += "index.html"; const f = path.join(ROOT, decodeURIComponent(u));
    if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) return r.fulfill({status: 404, body: ""}); r.fulfill({status: 200, contentType: TYPES[f.split(".").pop()] || "application/octet-stream", body: fs.readFileSync(f)}); });
  await c.addInitScript(([seed, intro]) => { if (sessionStorage.getItem("hs")) return; sessionStorage.setItem("hs", "1"); for (const [k, v] of Object.entries(seed)) localStorage.setItem(k, v); if (!intro) sessionStorage.setItem("jc-intro", "closed"); }, [SEED, !!intro]);
  const p = await c.newPage(); p.on("pageerror", e => console.log("ERR", e.message));
  await p.goto(URL + (hash ? "#" + hash : "")); await p.waitForTimeout(3200);
  await p.addStyleTag({content: "#edge,#audwait{display:none!important}"});
  return [c, p]; }
(async () => {
  fs.mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch();
  for (const theme of ["light", "dark"]){
    const sfx = theme === "dark" ? "-d.jpg" : ".jpg";
    /* phone: bottom bar (stopped + playing in one picture), ⚙ sheet */
    let [c, p] = await open(b, theme, 390, 844, LESSON);
    await p.evaluate(() => scrollTo(0, 420)); await p.addStyleTag({content: "html.hsdk #app,html.hsdk main,html.hsdk #view{visibility:hidden!important}"}); await p.evaluate(() => document.documentElement.classList.add("hsdk")); await p.waitForTimeout(500);
    const d1 = await p.screenshot({type: "png", clip: await vrect(p, "#dock .dkbar", 12)});
    await p.click("#dock .dkgo1"); await p.waitForTimeout(1300);
    const d2 = await p.screenshot({type: "png", clip: await vrect(p, "#dock .dkbar", 12)});
    { const bg = await p.evaluate(() => getComputedStyle(document.body).backgroundColor), q = await c.newPage();
      await q.setContent(`<meta name="viewport" content="width=device-width,initial-scale=1"><body style="margin:0;background:${bg}"><img src="data:image/png;base64,${d1.toString("base64")}" style="display:block;width:390px"><img src="data:image/png;base64,${d2.toString("base64")}" style="display:block;width:390px"></body>`);
      const h = await q.evaluate(async () => { await Promise.all([...document.images].map(i => i.decode().catch(() => {}))); return Math.ceil(document.images[1].getBoundingClientRect().bottom); });
      await q.screenshot({path: OUT + "dock" + sfx, type: "jpeg", quality: 82, clip: {x: 0, y: 0, width: 390, height: h}}); console.log("dock" + sfx); await q.close(); }
    await p.click("#dock .dkst").catch(() => {}); await p.waitForTimeout(400);
    await p.click("#dock .dkset"); await p.waitForTimeout(900);
    await save(p, "sets", sfx, await vrect(p, "#lsets>div>div", 8, 1));
    await c.close();
    /* phone page shots */
    [c, p] = await open(b, theme, 390, 844, LESSON); await unfix(p);
    await badge(p, [["#groups", "1", -6, -2], ["#subs", "2", -6, -8], [".bh-pick", "3", -8, -9]]);
    await save(p, "menu", sfx, await prect(p, ".menubox", "#band", 12, 400), 1);
    await badge(p, []); await p.click(".bh-pick"); await p.waitForTimeout(700); await unfix(p);
    await badge(p, [[".bh-pick", "3", -8, -9]]);
    await save(p, "lessons", sfx, await prect(p, "#band", (await p.$("#bselList")) ? "#bselList" : null, 12, 620), 1);
    await badge(p, []); await p.click(".bh-pick").catch(() => {}); await p.waitForTimeout(500);
    await save(p, "sentences", sfx, await prect(p, "#controls", "#view", 12, 520), 1);
    await p.click("#m-cards"); await p.waitForTimeout(700); await unfix(p);
    await save(p, "cards", sfx, await prect(p, "#controls", "#view", 12, 520), 1);
    await p.click("#m-quiz"); await p.waitForTimeout(700); await unfix(p);
    await save(p, "quiz", sfx, await prect(p, "#controls", "#view", 12, 560), 1);
    await c.close();
    if (!KAO || fs.existsSync(path.join(ROOT, "data/LS.json"))){
      [c, p] = await open(b, theme, 390, 844, LISTEN); await unfix(p);
      await save(p, "listening", sfx, await prect(p, "#controls", "#view", 12, 620), 1);
      await c.close(); }
    /* intro: install → downloads (save all audio) */
    [c, p] = await open(b, theme, 390, 844, "", 1);
    const dl = await p.$("#intro [data-act=audio]");
    if (dl){ await p.evaluate(() => { const e = document.querySelector("#intro [data-act=audio]").closest(".dl"); e.scrollIntoView({block: "center"}); }); await p.waitForTimeout(600);
      await save(p, "save", sfx, await vrect(p, "#intro [data-act=audio]", 0).then(async () => p.evaluate(() => { const g = document.querySelector("#intro [data-act=audio]").closest(".dl").parentElement.getBoundingClientRect(); return {x: 0, y: Math.max(0, g.top - 12), width: innerWidth, height: g.height + 24}; }))); }
    await c.close();
    /* PC: lesson box with S W Q keys and ⌨ H */
    [c, p] = await open(b, theme, 1100, 820, LESSON); await unfix(p);
    await save(p, "keyboard", sfx, await prect(p, "#band", "#controls", 8), 1);
    await c.close();
  }
  await b.close();
})();
