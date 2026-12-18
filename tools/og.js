/* Link preview picture og.jpg, 1200×630 (v1.180.3, RYU 2026-12-18 점검 4번): title "한국어 배우기" (12-07 one title everywhere) and the
   headset Jey with friends (img/jey/friends.webp, 12-09). Same frame as the old picture: dark-blue gradient, logo pill, yellow line at the foot.
   Usage from the repo root: node tools/og.js  → og.jpg (then raise ?v= on og:image in build.js so KakaoTalk / Facebook fetch it again) */
const {chromium} = require("playwright"), path = require("path"), fs = require("fs");
const ROOT = path.join(__dirname, ".."), u = f => "file://" + path.join(ROOT, f);
const html = `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="${u("fonts/pretendard/pretendard.css")}"><style>
*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;overflow:hidden;font-family:Pretendard,sans-serif;color:#fff;
 background:radial-gradient(900px 560px at 80% 22%,#1d74c0 0%,rgba(29,116,192,0) 70%),linear-gradient(120deg,#003d6c 0%,#004f8f 45%,#0a5fa4 100%);position:relative}
.pill{position:absolute;left:72px;top:92px;display:flex;align-items:center;gap:16px;background:#fff;border-radius:40px;padding:10px 28px 10px 12px}
.pill img{width:58px;height:58px;border-radius:14px}.pill b{font-size:38px;font-weight:700;color:#005595;letter-spacing:.5px}
h1{position:absolute;left:72px;top:215px;font-size:104px;font-weight:700;letter-spacing:-2px;line-height:1.1}
.en{position:absolute;left:74px;top:352px;font-size:32px;font-weight:600;opacity:.95}
.ko{position:absolute;left:74px;top:415px;font-size:27px;font-weight:600;color:#FFC20F}
.fr{position:absolute;right:28px;bottom:18px;width:600px}
.foot{position:absolute;left:0;right:0;bottom:0;height:10px;background:#FFC20F}
</style></head><body><div class="pill"><img src="${u("icon-192.png")}"><b>JeyCampus</b></div>
<h1>한국어 배우기</h1><div class="en">Korean for JJ Campus Life</div><div class="ko">제이와 함께하는 한국어와 대학생활</div>
<img class="fr" src="${u("img/jey/friends.webp")}"><div class="foot"></div></body></html>`;
(async () => { const tmp = path.join(require("os").tmpdir(), "og.html"); fs.writeFileSync(tmp, html);
  const b = await chromium.launch(), p = await b.newPage({viewport: {width: 1200, height: 630}});
  await p.goto("file://" + tmp); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
  await p.screenshot({path: path.join(ROOT, "og.jpg"), type: "jpeg", quality: 88}); await b.close(); console.log("og.jpg written"); })();
