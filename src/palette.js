/* v1.34 (RYU 2026-11-29, after SpeakWorld): each explanation language has its own colour.
   build.js passes the whole built CSS through recolor(): every blue (and blue-grey) colour in it becomes a variable,
   English keeps the exact old values, and each other language gets the same colours turned to its own hue in OKLCH
   (lightness kept, so contrast stays about the same). The page picks a set with <html data-c="zh"> (set before the CSS
   from the saved language, and by the intro when a language is tapped). Shared source files (src/core/*) are not changed;
   only this app's built copy is recoloured, so PhasaKAO stays as it is. */
"use strict";
/* hue in OKLCH degrees; k = how much of the old colourfulness to keep (gamut limits it further) */
const HUES = {
  /* v1.111 (RYU 2026-12-06): every language takes its country's flag colour (same colours as SpeakWorld) */
  zh: {h: 27, k: 1.15, name: "중국 · 국기 빨강"},
  vi: {h: 38, k: 1.15, name: "베트남 · 국기 빨강"},
  uz: {h: 205, k: 1.05, name: "우즈베키스탄 · 국기 하늘색(청록)"},
  bn: {h: 162, k: 1.0, name: "방글라데시 · 국기 초록"},
  ne: {h: 14, k: 1.1, name: "네팔 · 국기 진홍"},
  mn: {h: 236, k: 1.15, name: "몽골 · 국기 파랑(푸른 하늘)"},
  hi: {h: 58, k: 1.15, name: "인도 · 국기 사프란"},
  my: {h: 86, k: 1.0, name: "미얀마 · 국기 노랑"},
  /* v1.167.0 (RYU 2026-12-16): Lao = 호박 금 #8C5A10 (golden Buddha statues), same as SpeakWorld; l lifts it to that brightness */
  lo: {h: 70, k: 0.94, l: 0.0675, name: "라오스 · 금불상 호박 금"}
};
const lin = c => { c /= 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
const gam = c => { const v = c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055; return v * 255; };
function toLch(r, g, b){
  r = lin(r); g = lin(g); b = lin(b);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s, A = 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s, B = 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s;
  return [L, Math.hypot(A, B), (Math.atan2(B, A) * 180 / Math.PI + 360) % 360];
}
function fromLch(L, C, H){
  const a = C * Math.cos(H * Math.PI / 180), b = C * Math.sin(H * Math.PI / 180);
  const l = Math.pow(L + 0.3963377774 * a + 0.2158037573 * b, 3), m = Math.pow(L - 0.1055613458 * a - 0.0638541728 * b, 3), s = Math.pow(L - 0.0894841775 * a - 1.2914855480 * b, 3);
  return [gam(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s), gam(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s), gam(-0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s)];
}
function turn(rgb, t){
  let [L, C] = toLch(...rgb);
  /* v1.167.0 (RYU 2026-12-16, Lao gold): t.l lifts mid tones (main colours) by up to l; near-white and dark backgrounds stay */
  if (t.l){ const up = Math.min(1, Math.max(0, (L - 0.3) / 0.12)), down = Math.min(1, Math.max(0, (0.92 - L) / 0.3)); L += t.l * up * down; }
  let c = C * t.k, out;
  for (let i = 0; i < 60; i++){ out = fromLch(L, c, t.h); if (out.every(v => v >= -0.5 && v <= 255.5)) break; c *= 0.94; }
  return out.map(v => Math.max(0, Math.min(255, Math.round(v))));
}
const hex = a => "#" + a.map(v => v.toString(16).padStart(2, "0")).join("").toUpperCase();
const isBlue = rgb => { const [, C, H] = toLch(...rgb); return C > 0.012 && H > 205 && H < 285; };

function recolor(css){
  const pal = [], idx = new Map();
  const slot = rgb => { const k = rgb.join(","); if (!idx.has(k)){ idx.set(k, pal.length); pal.push(rgb); } return idx.get(k); };
  css = css.replace(/#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b/g, (m, h) => {
    if (h.length === 3) h = h.split("").map(c => c + c).join("");
    const rgb = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16));
    return isBlue(rgb) ? "var(--jc" + slot(rgb) + ")" : m;
  });
  css = css.replace(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(,\s*[\d.]+\s*)?\)/g, (m, r, g, b, a) => {
    const rgb = [+r, +g, +b];
    if (!isBlue(rgb)) return m;
    return a ? "rgba(var(--jr" + slot(rgb) + ")" + a + ")" : "var(--jc" + slot(rgb) + ")";
  });
  const block = list => list.map((rgb, i) => "--jc" + i + ":" + hex(rgb) + ";--jr" + i + ":" + rgb.join(",")).join(";");
  let head = ":root{" + block(pal) + "}\n";
  for (const [lg, t] of Object.entries(HUES)) head += ':root[data-c="' + lg + '"]{' + block(pal.map(rgb => turn(rgb, t))) + "}\n";
  return {css: head + css, count: pal.length};
}
/* main colour of each language (for the browser bar colour and the contrast check) */
function main(lg){ const base = [0x00, 0x55, 0x95]; return hex(HUES[lg] ? turn(base, HUES[lg]) : base); }
/* v1.34.1 (RYU 2026-11-29): every language row, chip and menu item shows its own colour (code badge, chosen outline), whatever language the page is in */
function langCss(langs){
  const h = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16));
  const c = (lg, x) => lg === "en" || !HUES[lg] ? x : hex(turn(h(x), HUES[lg]));
  let out = "";
  for (const lg of langs){
    const sel = n => '#intro [data-lang="' + lg + '"]' + n, dk = n => '#intro.m.dk [data-lang="' + lg + '"]' + n;
    const m = c(lg, "#005595"), m2 = c(lg, "#0072B1"), soft = c(lg, "#E6F0FA"), lt = c(lg, "#4EA3E0"), dsoft = c(lg, "#18293D");
    out += sel(" .code") + "," + sel(" b") + "{background:" + soft + "!important;color:" + m + "!important}\n";
    /* v1.174.0 (RYU 2026-12-17 "SW와 색감 맞춰"): the chosen row is filled with its colour + white text, as SpeakWorld .lrow.on */
    out += sel(".on .code") + "," + sel(".on b") + "{background:#fff!important;color:" + m + "!important}\n";
    out += sel(".on") + "{border-color:" + m + "!important;background:" + m + "!important;color:#fff!important}\n";
    out += sel(".on .ck") + "{background:#fff!important;border-color:#fff!important}" + sel(".on .ck::after") + "{border-color:" + m + "!important}\n";
    out += dk(" .code") + "," + dk(" b") + "{background:" + dsoft + "!important;color:" + lt + "!important}\n";
    out += dk(".on") + "{background:" + dsoft + "!important;border-color:" + lt + "!important}\n";
    out += dk(".on .code") + "," + dk(".on b") + "," + dk(".on .ck") + "{background:" + lt + "!important;border-color:" + lt + "!important;color:#0C141F!important}\n";
  }
  return out;
}
module.exports = {recolor, main, HUES, turn, hex, langCss};
