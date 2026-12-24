/* 교재 PDF (textbook PDF) — the page of one sub-group ("sub", e.g. K2-A) as HTML. No browser here: tools/book/make.js hashes this
   HTML to see whether a book changed, and tools/book/print.js prints it. Nothing in the HTML depends on the day it is made
   (no print date), so the same lessons always give the same HTML.
     plan(root)            → {subs: ["K2-A", …] in menu order, codes: {"K2-A": ["K2-A-01", …]}}   (the same for every language)
     book(root, lang, qr)  → {html(sub)}     qr(url) must return an <svg> string (make.js makes them all in one python call) */
"use strict";
const fs = require("fs"), path = require("path");
const HERE = __dirname, SITE = "jeycampus.pages.dev";
const SKIP = /^(TP|KR|HP|JB)/;   // areas without a book: TOPIK, About Korea, Help, Jeonbuk
const LANGS = ["en", "zh", "vi", "my", "uz", "bn", "ne", "mn", "hi", "lo"];
const NOTO = {zh: "Noto Sans SC", my: "Noto Sans Myanmar", bn: "Noto Sans Bengali", ne: "Noto Sans Devanagari", hi: "Noto Sans Devanagari", lo: "Noto Sans Lao Looped"};
const NO = {K2: 1, K1: 2, K6: 3, K7: 4, LS: 5, TP: 6, K4: 9, K5: 10, K3: 11, KR: 12};   // the menu numbers on the screen
const esc = s => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const p2 = n => String(n).padStart(2, "0");
const url = code => "https://" + SITE + "/#" + code;

/* KO_META.idx (every lesson: [code, Korean title, …, English title, …]) from the built app.js, grouped as the menu shows it */
function meta(root){
  const M = require(path.join(root, "src/meta.js"));
  const s = fs.readFileSync(path.join(root, "app.js"), "utf8"), i = s.indexOf("window.KO_META=");
  if (i < 0) throw new Error("no window.KO_META in app.js");
  const w = {}; new Function("window", s.slice(i, s.indexOf("\n", i)))(w);
  const sub = c => (M.lessonSub || {})[c] || (M.subAlias || {})[c.slice(0, 4)] || c.slice(0, 4);
  const area = k => (M.subArea || {})[k] || (M.alias || {})[k.slice(0, 2)] || k.slice(0, 2);
  const G = new Map(); for (const r of w.KO_META.idx){ const k = sub(r[0]); if (!G.has(k)) G.set(k, []); G.get(k).push(r); }
  const AO = {}; for (const k of G.keys()){ const a = area(k); (AO[a] = AO[a] || []).push(k); }
  return {M, G, AO, area};
}
function plan(root){
  const {G} = meta(root), subs = [...G.keys()].filter(k => !SKIP.test(k)), codes = {};
  for (const k of subs) codes[k] = G.get(k).map(r => r[0]);
  return {subs, codes};
}

function book(root, lang, qr){
  const {M, G, AO, area} = meta(root), PAL = require(path.join(root, "src/palette.js"));
  const tsv = f => { const p = path.join(root, "src/i18n", lang, f), sep = f.endsWith("tsv") ? "\t" : " | "; return new Map(fs.existsSync(p) ? fs.readFileSync(p, "utf8").split("\n").filter(l => l.includes(sep)).map(l => l.split(sep).map(x => x.trim())) : []); };
  const UI = tsv("ui.tsv"), TT = tsv("titles.txt"), U = s => UI.get(s) || s;
  const SUBPIC = JSON.parse(fs.readFileSync(path.join(root, "data/subpics.json"), "utf8"));
  const ICON = "data:image/png;base64," + fs.readFileSync(path.join(root, "icon-192.png")).toString("base64");
  const CSS = fs.readFileSync(path.join(HERE, "book.css"), "utf8");
  /* lessons: data/<lang>/<area>.json; a lesson that is not translated yet is taken from the English file, as in the app */
  const read = dir => { const m = new Map(); for (const a of M.areas.map(z => z[0])){ const f = path.join(root, "data", dir, a + ".json"); if (fs.existsSync(f)) for (const b of JSON.parse(fs.readFileSync(f, "utf8"))) m.set(b.code, b); } return m; };
  const EN = read(""), DATA = lang === "en" ? EN : read(lang);
  const lesson = c => { const b = DATA.get(c) || EN.get(c); if (!b) throw new Error("no lesson data for " + c); return b; };
  const FONT = NOTO[lang] || "Noto Sans";

  const ko = s => `<span class="ko" lang="ko">${esc(s)}</span>`, mix = s => esc(s).replace(/[ㄱ-ㆎ가-힣][ㄱ-ㆎ가-힣0-9 ,.?!~·/\-–()]*[ㄱ-ㆎ가-힣?!)]|[ㄱ-ㆎ가-힣]/g, m => `<span class="ko" lang="ko">${m}</span>`);
  const gl = g => g && g.length ? `<div class="gl">${g.map(x => `<span><b class="ko" lang="ko">${esc(x[0])}</b> ${esc(x[2])}</span>`).join("")}</div>` : "";
  const mark = (s, h) => { const k = h.replace(/\(.*?\)|[①-⑩]/g, "").trim(), t = [k, k.replace(/다$/, "")].find(x => x.length > 0 && s.includes(x)); if (!t) return ko(s); const i = s.indexOf(t); return `<span class="ko" lang="ko">${esc(s.slice(0, i))}<mark>${esc(t)}</mark>${esc(s.slice(i + t.length))}</span>`; };
  const ex = (e, h) => `<li><div class="k">${mark(e[0], h || "\uffff")}</div><div class="r">${esc(e[1])}</div><div class="t">${mix(e[2])}</div>${gl(e[3])}</li>`;
  const word = x => `<article class="w"><div class="hd"><b class="ko" lang="ko">${esc(x[0])}</b><span class="r">${esc(x[1])}</span><span class="t">${mix(x[2])}</span>${x[4] ? `<span class="h ko" lang="ko">${esc(x[4])}</span>` : ""}</div><ol>${(x[3] || []).map(e => ex(e, x[0])).join("")}</ol></article>`;
  const sec = (en, k, body) => body ? `<section class="s"><h3>${esc(U(en))}<small class="ko" lang="ko">${k}</small></h3>${body}</section>` : "";
  const both = n => n ? `<p>${mix(n[1] || n[0])}</p>${n[1] && n[1] !== n[0] && /[가-힣]/.test(n[0]) && !/^[A-Za-z"]/.test(n[0]) ? `<p class="sub ko" lang="ko">${esc(n[0])}</p>` : ""}` : "";
  function body(b){
    const L = b.type === "듣기", len = a => a && a.length;
    const dl = sec(L ? "Script" : "Dialogue", L ? "본문" : "대화", len(b.dl) ? `<div class="dl${b.dl.some(d => d[0]) ? "" : " one"}">${b.dl.map(d => `<div class="ln"><b class="who ko" lang="ko">${esc(d[0] || "")}</b><div><div class="k">${ko(d[1])}</div><div class="r">${esc(d[4] || "")}</div></div><div><div class="t">${mix(d[2])}</div>${gl(d[3])}</div></div>`).join("")}</div>` : "");
    const parts = [
      len(b.tp) ? `<aside class="tips"><b>${esc(U("Tips"))}</b><ol>${b.tp.map(t => `<li>${mix(t[1] || t[0])}</li>`).join("")}</ol></aside>` : "",
      sec("Letters", "글자", len(b.l) ? `<div class="lt">${b.l.map(l => `<div><b class="ko" lang="ko">${esc(l[0])}</b><span>${esc(l[1])}</span><i class="ko" lang="ko">${esc(l[2] || "")}</i></div>`).join("")}</div>` : ""),
      sec("How to form it", "만드는 법", len(b.m) ? `<div class="rule">${b.m.map(both).join("")}</div>` : ""),
      sec("Word forms", "활용", len(b.c) ? `<table class="c">${b.c.map(c => `<tr><td class="b">${mix(c[0])}</td><td class="ar">→</td><td class="k">${ko(c[1])}<div class="r">${esc(c[2])}</div></td><td class="t">${mix(c[3])}</td></tr>`).join("")}</table>` : ""),
      sec("Example sentences", "예문", len(b.e) ? `<ol class="ex2">${b.e.map(e => ex(e)).join("")}</ol>` : ""),
      len(b.x) > 1 ? sec("Table", "표", `<table class="x"><thead><tr>${b.x[0].map(c => `<th class="ko" lang="ko">${esc(c)}</th>`).join("")}</tr></thead>${b.x.slice(1).map(r => `<tr>${r.map(c => `<td>${mix(c)}</td>`).join("")}</tr>`).join("")}</table>`) : "",
      L ? dl : "",
      sec("Useful expressions", "유용한 표현", len(b.f) ? b.f.map(word).join("") : ""),
      sec("Words", "단어", len(b.w) ? b.w.map(word).join("") : ""),
      sec("Pairs", "비교", len(b.pr) ? `<div class="pr">${b.pr.map(p => `<div>${p.map(z => `<span>${mix(z)}</span>`).join("<i>↔</i>")}</div>`).join("")}</div>` : ""),
      L ? "" : dl,
      sec("Summary", "정리", b.sm && b.sm.length ? `<div class="rule">${both(b.sm)}</div>` : ""),
      sec("Review questions", "확인 문제", len(b.qz) ? `<ol class="qz">${b.qz.map(q => `<li><div>${mix(q[0])}</div><u></u></li>`).join("")}</ol><div class="an"><b>${esc(U("Answers"))}</b> ${b.qz.map((q, i) => `<span>${i + 1}. ${mix(q[1])}</span>`).join(" ")}</div>` : "")];
    if (b.rv) parts.push(`<table class="rv"><tbody>${b.rv.map(r => `<tr><td class="bx"><i></i></td><td class="k"><b class="ko" lang="ko">${esc(r[0])}</b><div class="r">${esc(r[1])}</div></td><td class="t">${mix(r[2])}</td><td class="e">${r[5] ? `${ko(r[5][0])}<div class="t">${mix(r[5][2])}</div>` : ""}</td></tr>`).join("")}</tbody></table>`);
    return parts.join("");
  }
  function html(k){
    const rows = G.get(k); if (!rows) throw new Error("no such sub: " + k);
    const a = area(k), an = NO[a] || 0, sn = AO[a].indexOf(k) + 1, am = M.areas.find(x => x[0] === a), sm = M.subs[k];
    if (!am || !sm) throw new Error("src/meta.js has no name for " + k);
    const no = (i, c) => `${an}-${p2(sn)}-${c.endsWith("-99") ? "99" : p2(i + 1)}`, title = r => lang === "en" ? r[4] : TT.get(r[0]) || U(r[4]);
    const c = lang === "en" ? {main: "#005595", soft: "#EEF4FA", dark: "#00365F", line: "#C9D8E6"} : null, m = c ? c.main : PAL.main(lang);
    const col = c || {main: m, soft: `color-mix(in srgb,${m} 8%,#fff)`, dark: `color-mix(in srgb,${m} 78%,#000)`, line: `color-mix(in srgb,${m} 24%,#fff)`};
    const js = s => JSON.stringify(String(s)), BOX = `font:500 8.4pt "Pretendard Variable",Pretendard,"${FONT}";color:#55657A;`, NUM = `font:700 10pt "Space Grotesk";color:${m};`, RULE = `border-bottom:.6pt solid #C3CFDB;padding-bottom:1.6mm;vertical-align:bottom;margin-bottom:5mm;`;
    /* page foot: the page number on the outer side; the site name on left pages. No date anywhere (a re-print of unchanged lessons must not differ) */
    const css = `:root{--m:${m};--soft:${col.soft};--dark:${col.dark};--line:${col.line};--f:"${FONT}"}` +
      `@page{size:A4;margin:24mm 17mm 19mm}@page:left{margin-left:16mm;margin-right:20mm;@bottom-left{content:counter(page);${NUM}}@bottom-right{content:${js(SITE)};${BOX}}}@page:right{margin-left:20mm;margin-right:16mm;@bottom-right{content:counter(page);${NUM}}}` +
      rows.map((r, i) => `@page l${i}:left{@top-left{content:${js("JeyCampus  ·  " + am[1] + "  ·  " + sm[0])};${BOX}${RULE}width:100%;text-align:left}}@page l${i}:right{@top-right{content:${js(no(i, r[0]) + "  " + r[1] + (title(r) ? "  ·  " + title(r) : ""))};${BOX}${RULE}width:100%;text-align:right}}.l${i}{page:l${i}}`).join("");
    const open = `<section class="op"><div class="bk"><img src="${ICON}"><b>JeyCampus</b><span>한국어 배우기</span><em>${esc(am[1])} · ${esc(U(am[2]))}</em></div><div class="no">${an}-${p2(sn)}</div><h1 class="ko" lang="ko">${esc(sm[0])}</h1><p class="en">${esc(U(sm[1]))}</p><div class="pq"><div class="pic">${SUBPIC[k] || ""}</div><div class="qr">${qr(url(rows[0][0]))}<span>${SITE}</span></div></div><nav>${rows.map((r, i) => `<a href="#n${i}"><i>${no(i, r[0])}</i><span class="ko" lang="ko">${esc(r[1])}</span><em>${esc(title(r))}</em><u></u><b data-p="n${i}"></b></a>`).join("")}</nav></section>`;
    const ls = rows.map((r, i) => { const b = lesson(r[0]); return `<section class="le l${i}" id="n${i}"><header><div class="hh"><span class="num">${no(i, r[0])}</span><h2 class="ko" lang="ko">${esc(r[1])}</h2><p class="en">${esc(title(r))}</p></div><div class="q">${qr(url(r[0]))}</div></header>${b.i && b.i.length ? `<p class="in">${mix(b.i[1] || b.i[0])}</p>` : ""}${body(b)}</section>`; }).join("");
    /* fonts as one fixed file per weight (variable fonts make the PDF bigger and the letters rougher); print.js serves book.local */
    return `<!DOCTYPE html><html lang="${lang}"><head><meta charset="utf-8"><title>JeyCampus ${an}-${p2(sn)} ${esc(sm[0])}</title><style>${[["Regular", 400], ["Medium", 500], ["SemiBold", 600], ["Bold", 700]].map(([n, v]) => `@font-face{font-family:Pretendard;font-weight:${v};src:url(http://book.local/pt/Pretendard-${n}.ttf)}`).join("")}</style><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;700&family=Noto+Sans:wght@400;600;700&family=${FONT.replace(/ /g, "+")}:wght@400;600;700&display=block"><style>${css}${CSS}</style></head><body>${open}${ls}</body></html>`;
  }
  return {html};
}
module.exports = {plan, book, url, LANGS, SKIP};
