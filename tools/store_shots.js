/* v1.55.0: screenshots for the install sheet (manifest "screenshots"), saved in img/store/.
   Serve the built site first:  python3 -m http.server 8765   then:  node tools/store_shots.js  and  node build.js
   narrow = phone 390×844 at 2× (780×1688), wide = PC 1280×800. Light theme, English. */
const {chromium} = require("playwright"), path = require("path");
const URL0 = process.env.URL || "http://localhost:8765/", OUT = path.join(__dirname, "..", "img", "store");
(async () => {
  const b = await chromium.launch();
  const shot = async (name, vp, scale, hash, prep) => {
    const c = await b.newContext({viewport: vp, deviceScaleFactor: scale, isMobile: scale > 1, hasTouch: scale > 1, colorScheme: "light"});
    if (hash) await c.addInitScript(() => { try { sessionStorage.setItem("jc-intro", "closed"); if (!localStorage.getItem("kolearn-en-v1")) localStorage.setItem("kolearn-en-v1", JSON.stringify({lang: "en"})); } catch (e) {} });
    const p = await c.newPage(); await p.goto(URL0 + (hash ? "#" + hash : ""), {waitUntil: "domcontentloaded"}); 
    await p.waitForFunction(() => window.JC && !document.getElementById("boot") && (!location.hash || document.querySelector("#view .line, #view .card, #view .sent")), null, {timeout: 30000}).catch(() => console.log("not ready", name));
    await p.evaluate(() => document.fonts && document.fonts.ready); await p.waitForTimeout(1500);
    if (prep) { await prep(p); await p.waitForTimeout(1200); }
    await p.screenshot({path: path.join(OUT, name + ".jpg"), type: "jpeg", quality: 82}); await c.close(); console.log(name);
  };
  const tab = n => async p => { await p.evaluate(n => { const b = [...document.querySelectorAll("#app button")].find(x => x.offsetParent && x.textContent.trim().startsWith(n)); if (b) b.click(); }, n);
    await p.waitForTimeout(600); await p.evaluate(() => { const v = document.querySelector("#view"); if (v) scrollTo(0, v.getBoundingClientRect().top + scrollY - 20); }); };
  const phone = {width: 390, height: 844}, pc = {width: 1280, height: 800};
  await shot("narrow-1-intro", phone, 2);
  await shot("narrow-2-lesson", phone, 2, "K2-A-01");
  await shot("narrow-3-words", phone, 2, "K2-A-01", tab("단어"));
  await shot("wide-1-intro", pc, 1);
  await shot("wide-2-lesson", pc, 1, "K2-A-01");
  await b.close();
})();
