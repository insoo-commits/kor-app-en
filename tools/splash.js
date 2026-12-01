/* v1.60.0 (RYU 2026-12-02, 개선안 2-6 B안): iPhone / iPad home-screen start pictures (apple-touch-startup-image).
   The language-change wait screen (src/wait.css) without its moving bar and phrase, default blue, light and dark
   (the device's setting picks one). iOS only uses a picture that matches the screen exactly, so one per size and
   orientation. Run: node tools/splash.js  →  img/splash/*.jpg (JPEG: about 65 KB each, PNG was 1-2.5 MB) and img/splash/links.html (build.js puts the links in <head>). */
const {chromium} = require("playwright"), fs = require("fs"), path = require("path");
const root = path.join(__dirname, ".."), out = path.join(root, "img", "splash");
// [CSS width, CSS height, pixel ratio, devices]
const PHONES = [[440,956,3,"16 Pro Max"],[402,874,3,"16 Pro"],[430,932,3,"14-15 Pro Max, 15-16 Plus"],[393,852,3,"14-16 Pro, 15-16"],[428,926,3,"12-13 Pro Max, 14 Plus"],
  [390,844,3,"12-14, 16e"],[375,812,3,"X, XS, 11 Pro, 12-13 mini"],[414,896,3,"XS Max, 11 Pro Max"],[414,896,2,"XR, 11"],[414,736,3,"8 Plus"],[375,667,2,"8, SE 2-3"],[320,568,2,"SE 1"]];
const PADS = [[1032,1376,2,"Pro 13 M4"],[1024,1366,2,"Pro 12.9"],[834,1210,2,"Pro 11 M4"],[834,1194,2,"Pro 11"],[820,1180,2,"Air, 10th"],[834,1112,2,"Air 3, Pro 10.5"],
  [810,1080,2,"9th"],[768,1024,2,"mini 5, 9.7"],[744,1133,2,"mini 6"]];
const css = fs.readFileSync(path.join(root, "src", "wait.css"), "utf8"), jey = "data:image/webp;base64," + fs.readFileSync(path.join(root, "img", "jey", "jey.webp")).toString("base64");
const page = dk => `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+KR:wght@500;700&family=Noto+Sans:wght@500;700&display=block">
<style>html,body{margin:0}${css}.jw *{animation:none!important}</style></head><body>
<div class="jw${dk ? " dk" : ""}" style="--wc:#005595"><div class="jw-mark" aria-hidden="true">한</div><div class="jw-c"><div class="jw-hi"><span class="jw-bub">안녕하세요!</span><img src="${jey}" alt="" width="80" height="112"></div>
<div class="jw-nm"><b>JeyCampus</b></div><div class="jw-msg">Korean for JJ Campus Life · 캠퍼스라이프 한국어</div></div></div></body></html>`;
(async () => {
  fs.rmSync(out, {recursive: true, force: true}); fs.mkdirSync(out, {recursive: true});
  const b = await chromium.launch(), links = [];
  const list = [...PHONES.map(x => [...x, "portrait"]), ...PADS.map(x => [...x, "portrait"]), ...PADS.map(([w, h, r, n]) => [h, w, r, n, "landscape"])];
  for (const [w, h, r, n, o] of list) for (const dk of [0, 1]){
    const c = await b.newContext({viewport: {width: w, height: h}, deviceScaleFactor: r}), p = await c.newPage();
    await p.setContent(page(dk), {waitUntil: "networkidle"}); await p.evaluate(() => document.fonts.ready);
    const f = `${w * r}x${h * r}${dk ? "-d" : ""}.jpg`; await p.screenshot({path: path.join(out, f), type: "jpeg", quality: 82}); await c.close();
    const dw = o === "portrait" ? w : h, dh = o === "portrait" ? h : w;   // device-width / height are always the portrait ones
    links.push(`<link rel="apple-touch-startup-image" media="(device-width:${dw}px) and (device-height:${dh}px) and (-webkit-device-pixel-ratio:${r}) and (orientation:${o}) and (prefers-color-scheme:${dk ? "dark" : "light"})" href="img/splash/${f}">`);
  }
  await b.close();
  fs.writeFileSync(path.join(out, "links.html"), links.join("") + "\n");
  console.log(links.length + " pictures");
})();
