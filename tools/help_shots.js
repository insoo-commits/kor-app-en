// Help screenshots v3 (v1.192.0, 2026-12-19 RYU "도움말과 포스터 수정"): + today (오늘 할 일 card), game (게임 menu), rec (🎙 녹음 비교, the fake microphone says the lesson's own clip), ai (🔍 AI에게 묻기, fixed answer). v2 (v1.128.0, 2026-12-08, RYU "도움말과 포스터 마무리"): img/help/<name>.jpg + <name>-d.jpg (dark).
// The old script (v1.21.9) clicked controls that are gone; this one matches the bottom-bar design (⌂ 🔍 ⚙ ▶ ▶▶ ⌄, ⚙ sheet #lsets).
// Usage, from the repo root after `node build.js`: node tools/help_shots.js   (files are served by Playwright, no local server)
// Same script works for PhasaKAO (kor-app): APP=kao node tools/help_shots.js
const {chromium} = require("playwright"), fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, ".."), OUT = path.join(ROOT, "img/help/"), URL = "https://app.local/";   /* v3: https = secure context, so 🎙 (getUserMedia) shows */
const KAO = process.env.APP === "kao";
/* v3: a learner of a few days (seen lessons + study days), so 오늘 할 일 shows a streak and a 3분 복습 instead of the first-visit card */
const DAY = n => { const d = new Date(); d.setDate(d.getDate() - n); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
const SEED = KAO ? {} : {"kolearn-en-v1": JSON.stringify({lang: "en", seen: {"K1-A-01": DAY(4), "K1-A-02": DAY(3), "K1-A-03": DAY(2), "K1-A-04": DAY(1)}, days: [DAY(4), DAY(3), DAY(2), DAY(1)]})};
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
  /* v3: 🎙 녹음 비교 — get the first sentence's model clip (rec.js fetches it), so the fake microphone "says" it */
  let wav = "", wsec = 2.4;
  if (!KAO){ const b0 = await chromium.launch({args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream"]}); const [c0, p0] = await open(b0, "light", 390, 844, LESSON);
    await p0.evaluate(() => { const f0 = window.fetch; window.fetch = async (...a) => { const r = await f0(...a); try { if (String(a[0]).startsWith("blob:") || /\.mp3|\/audio\//.test(String(a[0]))) window.__mdl = window.__mdl || r.clone().arrayBuffer(); } catch (e) {} return r; }; });
    
    const m = await p0.$(".rmic"); if (m){ await m.click(); await p0.waitForTimeout(1500); await m.click().catch(() => {}); await p0.waitForTimeout(800); }
    const b64 = await p0.evaluate(async () => { if (!window.__mdl) return ""; const a = new Uint8Array(await window.__mdl); let s = ""; for (let i = 0; i < a.length; i++) s += String.fromCharCode(a[i]); return btoa(s); }).catch(() => "");
    await c0.close(); await b0.close();
    if (b64){ const mp3 = "/tmp/jhs.mp3"; wav = "/tmp/jhs.wav"; fs.writeFileSync(mp3, Buffer.from(b64, "base64")); const cp = require("child_process");
      cp.execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", mp3, "-af", "adelay=300,atempo=0.9,apad=pad_dur=1.5", "-ar", "48000", "-ac", "1", wav]);
      wsec = 1.12 * (parseFloat(cp.execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", mp3]).toString()) || 2.2); } else console.log("no model clip"); }
  const b = await chromium.launch({args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream"].concat(wav ? ["--use-file-for-fake-audio-capture=" + wav + "%noloop"] : [])});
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
    /* v3 (v1.192.0): 오늘 할 일 card, 🎙 녹음 비교, 게임 menu, 🔍 AI에게 묻기 — phone */
    if (!KAO){
      [c, p] = await open(b, theme, 390, 844, LESSON); await unfix(p);
      if (await p.$("#today")) await save(p, "today", sfx, await prect(p, "#today", null, 12), 1);
      await unfix(p);
      { const bt = await p.$(".rmic"); if (bt){ await bt.scrollIntoViewIfNeeded(); await bt.click(); await p.waitForTimeout(Math.round(wsec * 1000) + 700); await bt.click(); await p.waitForTimeout(3500);
        if (await p.$(".rbox.rcmp")){ await p.evaluate(() => { const m = document.querySelector(".rmic"); scrollTo(0, m.getBoundingClientRect().top + scrollY - 160); }); await p.waitForTimeout(500);
          await save(p, "rec", sfx, await p.evaluate(() => { const l = document.querySelector(".rbox.rcmp"), m = document.querySelector(".rmic"), top = Math.max(0, m.getBoundingClientRect().top - 90); return {x: 0, y: top, width: innerWidth, height: Math.min(innerHeight - top, l.getBoundingClientRect().bottom - top + 16)}; })); } else console.log("no rec box"); } else console.log("no 🎙"); }
      await c.close();
      [c, p] = await open(b, theme, 390, 844, LESSON);
      await p.evaluate(() => { const g = document.querySelector("#groups .gmtab"); if (g) g.click(); }); await p.waitForTimeout(1500); await unfix(p);
      if (await p.$("#gmp")) await save(p, "game", sfx, await prect(p, "#subs", "#gmp > :first-child", 10, 1100), 1); else console.log("no #gmp");
      await c.close();
      [c, p] = await open(b, theme, 390, 844, LESSON);
      await c.route(/\/api\/ask/, r => r.fulfill({status: 200, contentType: "application/json", headers: {"access-control-allow-origin": "*"}, body: JSON.stringify({a: "Use 안녕하세요 when you meet someone, any time of day. It is polite and safe with everyone.\n» 안녕하세요 | Hello\nWith friends you can say 안녕."})}));
      await p.evaluate(() => { document.querySelectorAll("body *").forEach(e => { const c = getComputedStyle(e).position; if (c === "sticky") e.style.setProperty("position", "relative", "important"); else if (c === "fixed" && !e.closest("#dock")) e.style.setProperty("display", "none", "important"); }); });
      await p.evaluate(() => { const s = document.querySelector("#dock .dksrch"); if (s) s.click(); }); await p.waitForTimeout(900);
      if (await p.$(".aic .aiin")){ await p.fill(".aic .aiin", "When do I use 안녕하세요?"); await p.click(".aic .aigo").catch(() => {}); await p.waitForTimeout(1800);
        await p.evaluate(() => scrollTo(0, document.querySelector(".aic").getBoundingClientRect().top + scrollY - 12)); await p.waitForTimeout(400);
        await save(p, "ai", sfx, await prect(p, ".aic", null, 10, 1000), 1); } else console.log("no ai card");
      await c.close(); }
    /* PC: lesson box with S W Q keys and ⌨ H */
    [c, p] = await open(b, theme, 1100, 820, LESSON); await unfix(p);
    await save(p, "keyboard", sfx, await prect(p, "#band", "#controls", 8), 1);
    await c.close();
  }
  await b.close();
})();
