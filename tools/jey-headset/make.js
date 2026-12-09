const { chromium } = require('playwright');
const fs = require('fs');
const b64 = f => 'data:image/png;base64,' + fs.readFileSync('/tmp/jw/' + f).toString('base64');
const JEY = b64('jey.png'), NOB = b64('jey-nobook.png');
const font = 'data:font/ttf;base64,' + fs.readFileSync('/tmp/jw/Jua.ttf').toString('base64');

// colours: Jey line + 말랑이 headset navy / yellow slit / red text
const K = '#141414', NAVY = '#1b6391', NAVY2 = '#2f80b8', YEL = '#f6c12f', RED = '#d23a2e', TB = '#2d5aa8', CREAM = '#fbf8ee', BLUE = '#1f7ab4';
const SW = 6.5;

// headset pieces (Jey space 450x618)
const farCup = `<g transform="rotate(8 12 165)"><rect x="-14" y="128" width="40" height="78" rx="18" fill="${NAVY}" stroke="${K}" stroke-width="${SW}"/></g>`;
const band = `<path d="M10 150 C 8 60, 120 18, 196 30 C 262 40, 300 80, 292 132" fill="none" stroke="${K}" stroke-width="26" stroke-linecap="round"/>
<path d="M10 150 C 8 60, 120 18, 196 30 C 262 40, 300 80, 292 132" fill="none" stroke="${NAVY}" stroke-width="14" stroke-linecap="round"/>
<path d="M30 92 C 70 48, 130 34, 190 38" fill="none" stroke="${NAVY2}" stroke-width="4" stroke-linecap="round" opacity=".9"/>`;
const nearCup = `<g transform="rotate(-6 292 170)">
 <rect x="258" y="118" width="70" height="104" rx="30" fill="${NAVY}" stroke="${K}" stroke-width="${SW}"/>
 <rect x="270" y="132" width="40" height="76" rx="18" fill="${NAVY2}"/>
 <rect x="284" y="146" width="12" height="46" rx="6" fill="${YEL}" stroke="${K}" stroke-width="3"/>
</g>`;
const mic = `<path d="M276 212 C 250 250, 190 236, 140 214" fill="none" stroke="${K}" stroke-width="13" stroke-linecap="round"/>
<path d="M276 212 C 250 250, 190 236, 140 214" fill="none" stroke="${NAVY}" stroke-width="5" stroke-linecap="round"/>
<ellipse cx="130" cy="208" rx="17" ry="13" fill="${NAVY}" stroke="${K}" stroke-width="5"/>`;

const paw = (x, y, r = 30) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .88}" fill="${CREAM}" stroke="${K}" stroke-width="${SW}"/>`;
const T = (x, y, s, c, t, extra = '') => `<text x="${x}" y="${y}" font-family="Jua" font-size="${s}" fill="${c}" text-anchor="middle" ${extra}>${t}</text>`;

// A: open book like 말랑이 (가나 | 다라)
const bookA = `<g transform="rotate(-3 195 405)">
 <path d="M28 352 L190 368 L362 346 L370 470 L190 488 L20 468 Z" fill="${NAVY}" stroke="${K}" stroke-width="${SW}" stroke-linejoin="round"/>
 <path d="M40 340 Q118 330 190 356 L190 472 Q118 448 36 458 Z" fill="#fff" stroke="${K}" stroke-width="5" stroke-linejoin="round"/>
 <path d="M190 356 Q262 330 350 336 L354 454 Q262 448 190 472 Z" fill="#fff" stroke="${K}" stroke-width="5" stroke-linejoin="round"/>
 ${T(120, 426, 46, TB, '안녕')}${T(272, 424, 46, RED, 'Hello')}
 <path d="M70 440 Q112 434 156 444" stroke="#c9d3ea" stroke-width="5" fill="none" stroke-linecap="round"/>
 <path d="M226 444 Q270 432 318 436" stroke="#f2c3c6" stroke-width="5" fill="none" stroke-linecap="round"/>
</g>${paw(36, 412)}${paw(358, 404)}`;

// C: tablet with 한글 + play
const tabC = `<g transform="rotate(-4 195 400)">
 <rect x="52" y="326" width="290" height="186" rx="22" fill="${NAVY}" stroke="${K}" stroke-width="${SW}"/>
 <rect x="68" y="342" width="258" height="154" rx="12" fill="#fff"/>
 ${T(146, 430, 64, NAVY, '한글')}
 <circle cx="270" cy="400" r="28" fill="${YEL}" stroke="${K}" stroke-width="5"/>
 <path d="M261 386 L284 400 L261 414 Z" fill="${K}"/>
 <path d="M90 462 H300" stroke="#dfe5f3" stroke-width="10" stroke-linecap="round"/>
 <path d="M90 462 H200" stroke="${RED}" stroke-width="10" stroke-linecap="round"/>
</g>${paw(52, 430)}${paw(344, 412)}`;

// sparkles / notes / bubbles
const spark = (x, y, s, c = YEL) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -20 C 3 -5, 5 -3, 20 0 C 5 3, 3 5, 0 20 C -3 5, -5 3, -20 0 C -5 -3, -3 -5, 0 -20 Z" fill="${c}" stroke="${K}" stroke-width="${3 / s}" stroke-linejoin="round"/>`;
const note = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${NAVY}"><ellipse cx="0" cy="22" rx="11" ry="8" transform="rotate(-20 0 22)"/><rect x="8" y="-14" width="5" height="36"/><path d="M8 -14 Q24 -8 26 6 Q18 -2 13 -2 Z"/></g>`;
const bubble = (x, y, w, h, txt, size, col = NAVY, tail = 'l') => `<g>
 <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="#fff" stroke="${K}" stroke-width="5"/>
 ${tail === 'l' ? `<path d="M${x + 34} ${y + h - 3} L${x + 18} ${y + h + 22} L${x + 58} ${y + h - 3}" fill="#fff" stroke="${K}" stroke-width="5" stroke-linejoin="round"/><path d="M${x + 30} ${y + h - 5} H${x + 62}" stroke="#fff" stroke-width="6"/>` : ''}
 ${T(x + w / 2, y + h / 2 + size * .36, size, col, txt)}</g>`;
const kana = (x, y, t, s, c, r = 0) => `<text x="${x}" y="${y}" font-family="Jua" font-size="${s}" fill="${c}" stroke="${K}" stroke-width="2.4" paint-order="stroke" text-anchor="middle" transform="rotate(${r} ${x} ${y})">${t}</text>`;

const blush = `<ellipse cx="168" cy="146" rx="20" ry="11" fill="#f4b6c7" opacity=".85"/>`;
const V = {
  now: { img: JEY, under: '', over: '', label: '지금' },
  A: { img: NOB, under: farCup, over: blush + band + nearCup + bookA + spark(-10, 300, 1) + spark(400, 260, .7), label: 'A안 · 말랑이처럼 펼친 책' },
  B: { img: JEY, under: farCup, over: blush + band + nearCup + mic + bubble(-36, -92, 230, 62, '안녕하세요!', 34) + note(340, 30, 1) + note(392, 0, .75) + spark(410, 330, .8) + spark(-20, 300, .6), label: 'B안 · 마이크 헤드셋 + 말하기' },
  C: { img: NOB, under: farCup, over: blush + band + nearCup + tabC + note(372, 40, .9) + note(-14, 290, .7) + spark(408, 300, .7), label: 'C안 · 태블릿으로 듣기' },
};

const svg = (v, w, h, vb = '-60 -110 570 740') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${w}" height="${h}">
 ${v.under}<image href="${v.img}" x="0" y="0" width="450" height="618"/>${v.over}</svg>`;

const css = `@font-face{font-family:Jua;src:url(${font})} body{margin:0;font-family:Jua,sans-serif;background:#fff}`;
(async () => {
  const br = await chromium.launch();
  const pg = await br.newPage({ viewport: { width: 2100, height: 900 }, deviceScaleFactor: 2 });
  const out = process.argv[2];
  // 1) comparison sheet (light)
  const card = (k, v, bg) => `<div class="c"><div class="pic" style="background:${bg}">${svg(v, 330, 428)}</div><div class="l">${v.label}</div></div>`;
  const ele = 'data:image/webp;base64,' + fs.readFileSync('/home/user/insoo-commits/world/img/ele/main.webp').toString('base64');
  await pg.setContent(`<style>${css}
   .w{padding:36px 40px 30px;display:inline-block} h1{margin:0 0 6px;font-size:34px;color:#1b2a5a;font-weight:400} p{margin:0 0 22px;color:#555;font-size:19px}
   .row{display:flex;gap:22px;align-items:flex-end} .c{text-align:center} .pic{border-radius:22px;padding:10px 6px 0}
   .l{font-size:22px;margin-top:10px;color:#1b2a5a} .ref .pic{background:#f4f6fb} .ref img{height:330px;margin:49px 10px}
   .sep{width:2px;align-self:stretch;background:#e3e6ee;margin:0 4px}</style>
   <div class="w"><h1>제이 · 헤드셋을 쓰고 한국어 공부하는 모습 시안</h1><p>헤드셋 모양·색(파란 헤드셋 + 노란 줄), 볼 터치, '안녕 | Hello' 책, 반짝이는 SpeakWorld 말랑이와 맞춤. 목도리·별·몸은 지금 제이 그대로.</p>
   <div class="row"><div class="c ref"><div class="pic"><img src="${ele}"></div><div class="l">참고: 말랑이</div></div><div class="sep"></div>
   ${card('now', V.now, '#f4f6fb')}${card('A', V.A, '#eef3ff')}${card('B', V.B, '#eef3ff')}${card('C', V.C, '#eef3ff')}</div></div>`);
  await pg.waitForTimeout(300);
  const box = await pg.locator('.w').boundingBox();
  await pg.screenshot({ path: out + '/compare.png', clip: box });
  // 2) small-size check (how it looks at app sizes: 80px wait screen, 46px lesson list, 160px intro) on light + dark
  const sizes = [46, 80, 160];
  const small = (bg, fg) => `<div style="background:${bg};padding:18px 24px;display:flex;gap:34px;align-items:flex-end;color:${fg}">` +
    ['now', 'A', 'B', 'C'].map(k => `<div style="display:flex;gap:12px;align-items:flex-end">${sizes.map(s => svg(V[k], s * 0.77, s)).join('')}<span style="font-size:16px">${k === 'now' ? '지금' : k + '안'}</span></div>`).join('') + '</div>';
  await pg.setContent(`<style>${css}</style><div class="w2" style="display:inline-block">${small('#ffffff', '#333')}${small('#14181f', '#ddd')}</div>`);
  await pg.waitForTimeout(300);
  await pg.screenshot({ path: out + '/small-sizes.png', clip: await pg.locator('.w2').boundingBox() });
  // 3) single big pictures
  for (const k of ['A', 'B', 'C']) {
    await pg.setContent(`<style>${css}</style><div id="s" style="display:inline-block">${svg(V[k], 570, 740)}</div>`);
    await pg.waitForTimeout(200);
    await pg.locator('#s').screenshot({ path: `${out}/jey-${k}.png`, omitBackground: true });
  }
  await br.close();
})();
