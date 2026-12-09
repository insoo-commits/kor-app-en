// Builds the A-version (headset + open 안녕|Hello book) Jey pictures as PNG; python then makes webp + dark halo.
const { chromium } = require('playwright');
const fs = require('fs');
const b64 = f => 'data:image/png;base64,' + fs.readFileSync(f).toString('base64');
const font = 'data:font/ttf;base64,' + fs.readFileSync('/tmp/jw/Jua.ttf').toString('base64');
const K = '#141414', NAVY = '#1b6391', NAVY2 = '#2f80b8', YEL = '#f6c12f', RED = '#d23a2e', TB = '#2d5aa8', CREAM = '#fbf8ee', SKIN = '#fefaf2';
const SW = 6.5;
const T = (x, y, s, c, t) => `<text x="${x}" y="${y}" font-family="Jua" font-size="${s}" fill="${c}" text-anchor="middle">${t}</text>`;
// front Jey (450x618 space = Jey cut from friends.webp at x 215)
const farCup = `<g transform="rotate(8 12 165)"><rect x="-6" y="128" width="40" height="78" rx="18" fill="${NAVY}" stroke="${K}" stroke-width="${SW}"/></g>`;
const BP = 'M10 150 C 8 60, 120 18, 196 30 C 262 40, 300 80, 292 132';
const band = `<path d="${BP}" fill="none" stroke="${K}" stroke-width="26" stroke-linecap="round"/><path d="${BP}" fill="none" stroke="${NAVY}" stroke-width="14" stroke-linecap="round"/>
<path d="M30 92 C 70 48, 130 34, 190 38" fill="none" stroke="${NAVY2}" stroke-width="4" stroke-linecap="round"/>`;
const nearCup = `<g transform="rotate(-6 292 170)"><rect x="258" y="118" width="70" height="104" rx="30" fill="${NAVY}" stroke="${K}" stroke-width="${SW}"/>
 <rect x="270" y="132" width="40" height="76" rx="18" fill="${NAVY2}"/><rect x="284" y="146" width="12" height="46" rx="6" fill="${YEL}" stroke="${K}" stroke-width="3"/></g>`;
const blush = `<ellipse cx="168" cy="146" rx="20" ry="11" fill="#f4b6c7" opacity=".85"/>`;
const paw = (x, y, r = 30) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .88}" fill="${CREAM}" stroke="${K}" stroke-width="${SW}"/>`;
const book = `<g transform="rotate(-3 195 405)">
 <path d="M28 352 L190 368 L362 346 L370 470 L190 488 L20 468 Z" fill="${NAVY}" stroke="${K}" stroke-width="${SW}" stroke-linejoin="round"/>
 <path d="M40 340 Q118 330 190 356 L190 472 Q118 448 36 458 Z" fill="#fff" stroke="${K}" stroke-width="5" stroke-linejoin="round"/>
 <path d="M190 356 Q262 330 350 336 L354 454 Q262 448 190 472 Z" fill="#fff" stroke="${K}" stroke-width="5" stroke-linejoin="round"/>
 ${T(120, 426, 46, TB, '안녕')}${T(272, 424, 46, RED, 'Hello')}
 <path d="M76 440 Q118 434 160 444" stroke="#c9d3ea" stroke-width="5" fill="none" stroke-linecap="round"/>
 <path d="M226 444 Q270 432 318 436" stroke="#f2c3c6" stroke-width="5" fill="none" stroke-linecap="round"/></g>${paw(36, 412)}${paw(358, 404)}`;
const shut = `<ellipse cx="134.5" cy="99.5" rx="9" ry="12" fill="${SKIN}"/><ellipse cx="190.5" cy="97.5" rx="9" ry="13" fill="${SKIN}"/>
<path d="M124 100 Q134.5 108 145 100" fill="none" stroke="${K}" stroke-width="4.6" stroke-linecap="round"/><path d="M180 98 Q190.5 106 201 98" fill="none" stroke="${K}" stroke-width="4.6" stroke-linecap="round"/>`;
const over = band + nearCup + blush + book;
// side Jey (142x220 space)
const sK = 2.3;
const sBand = `<path d="M67 32 C 67 16, 58 11, 44 15" fill="none" stroke="${K}" stroke-width="9" stroke-linecap="round"/><path d="M67 32 C 67 16, 58 11, 44 15" fill="none" stroke="${NAVY}" stroke-width="4.6" stroke-linecap="round"/>`;
const sCup = `<ellipse cx="67" cy="47" rx="14" ry="17" fill="${NAVY}" stroke="${K}" stroke-width="${sK}"/><ellipse cx="67" cy="47" rx="8.5" ry="11.5" fill="${NAVY2}"/><rect x="64.6" y="39" width="4.8" height="16" rx="2.4" fill="${YEL}" stroke="${K}" stroke-width="1.1"/>`;
const sBlush = `<ellipse cx="33" cy="58" rx="7" ry="4" fill="#f4b6c7" opacity=".85"/>`;
const sShut = '';

const svg = (vb, w, h, under, img, iw, ih, ov) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${w}" height="${h}">${under}<image href="${img}" x="0" y="0" width="${iw}" height="${ih}"/>${ov}</svg>`;
(async () => {
  const br = await chromium.launch();
  const pg = await br.newPage({ viewport: { width: 1200, height: 900 } });
  const shot = async (html, out) => {
    await pg.setContent(`<style>@font-face{font-family:Jua;src:url(${font})}body{margin:0;background:transparent}#s{display:inline-block;line-height:0}</style><div id="s">${html}</div>`);
    await pg.evaluate(() => document.fonts.ready); await pg.waitForTimeout(150);
    await pg.locator('#s').screenshot({ path: out, omitBackground: true });
  };
  const NOB = b64('/tmp/jw/jey-nobook.png');
  // jey (2x of 228x320 → 456x640)
  await shot(svg('-4 -8 452 634', 456, 640, farCup, NOB, 450, 618, over), '/tmp/jw/app/jey.png');
  await shot(svg('-4 -8 452 634', 456, 640, farCup, NOB, 450, 618, over + shut), '/tmp/jw/app/jey-b.png');
  // side (2x of 142x220)
  const SIDE = b64('/tmp/jw/side-src.png'), SIDEB = b64('/tmp/jw/sideb-src.png');
  await shot(svg('0 0 142 220', 284, 440, '', SIDE, 142, 220, sBand + sCup + sBlush), '/tmp/jw/app/jey_side.png');
  await shot(svg('0 0 142 220', 284, 440, '', SIDEB, 142, 220, sBand + sCup + sBlush), '/tmp/jw/app/jey_side-b.png');
  // friends (900x618)
  const FR = b64('/tmp/jw/fr-nob.png');
  await shot(svg('0 0 900 618', 900, 618, `<g transform="translate(215 0)">${farCup}</g>`, FR, 900, 618, `<g transform="translate(215 0)">${over}</g>`), '/tmp/jw/app/friends.png');
  await br.close();
})();
