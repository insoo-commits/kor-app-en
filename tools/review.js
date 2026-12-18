/* 종합정리 (group review, = SpeakWorld v1.152–v1.153, RYU 2026-12-11): one review lesson "<sub>-99" at the end of every shown sub-group
   that has words in two or more lessons. build.js calls make() once for English and once per explanation language;
   the lesson goes into that area's data JSON like any lesson (so offline and the lesson list work), with:
     rv: [[ko, romanization, meaning, level 0/1/2 (하/중/상), [lesson codes], key sentence [ko, rom, meaning] | null, related [[sym, ko, meaning]…]], …]
   Level = thirds of a score: 50% how rarely the word appears in the pack's example sentences, 30% its length in syllables, 20% how late its lesson comes.
   Key sentence = the shortest example of the word that holds the word (or its stem).
   Related (max 3, most important first): tools/rvrel.txt (Claude-made, unverified; 기초회화 K2 reviews only, so a homograph elsewhere (열 fever / 열 ten) does not take them) → 짝말 pairs of 어휘 K7 (↔ for opposites) → 비슷한 말 K8 (≈)
   → the lesson's 짝말 boxes (pr) → 단어 가족 K9 / compounds (+). Only words the pack has (their meaning exists in every language). */
const fs = require("fs"), path = require("path");
const norm = w => String(w || "").replace(/\(.*?\)|[①-⑩]/g, "").trim();
const tries = w => { const base = norm(w).replace(/[~\-]/g, "").trim(); if (!base) return []; const stem = base.replace(/다$/, ""), t = [base, stem]; if (stem.length >= 2) t.push(stem.slice(0, -1)); return t.filter(Boolean); };
const words = b => [].concat(b.w || [], b.f || []);
const hangul = s => (String(s).match(/^[가-힣][가-힣 ~?!.\-]*/) || [""])[0].trim();

/* Korean-only part: which words, their levels and related words (same for every language) */
function plan(BY, M, so){
  const ALL = [].concat(...Object.values(BY)).filter(b => !b.info);
  const sents = []; for (const b of ALL){ for (const w of words(b)) for (const e of w[3] || []) sents.push(e[0]); for (const d of b.dl || []) sents.push(d[1]); }
  const freq = w => { const t = tries(w); const k = t.find(x => x.length >= 2) || t[0]; if (!k) return 0; let n = 0; for (const s of sents) if (s.includes(k)) n++; return n; };
  const PACK = new Set(); for (const b of ALL) for (const w of words(b)) if (norm(w[0])) PACK.add(norm(w[0]));
  /* related candidates per word, in order of importance */
  const REL = new Map(), add = (a, sym, b) => { a = norm(a); b = norm(b); if (!a || !b || a === b || !PACK.has(a) || !PACK.has(b)) return; if (!REL.has(a)) REL.set(a, []); const L = REL.get(a); if (!L.some(x => x[1] === b)) L.push([sym, b]); };
  const HAND = new Map(), addH = (a, sym, b) => { a = norm(a); b = norm(b); if (!a || !b || a === b || !PACK.has(b)) return; if (!HAND.has(a)) HAND.set(a, []); HAND.get(a).push([sym, b]); };
  const hand = path.join(__dirname, "rvrel.txt");
  if (fs.existsSync(hand)) for (const line of fs.readFileSync(hand, "utf8").split("\n")){ if (!line.trim() || line.startsWith("#")) continue;
    const [w, ...rs] = line.split("|").map(x => x.trim()); for (const r of rs){ const m = /^([↔≈≠+])\s*(.+)$/.exec(r); if (!m) continue; if (!PACK.has(norm(m[2]))) { if (process.env.RVWARN) console.warn("rvrel: not in pack " + m[2]); continue; } addH(w, m[1], m[2]); } }
  /* v1.171.0 (RYU 2026-12-17): tools/rvrel2.txt = fallback for words that would show no related word at all (any group) */
  const FALL = new Map(), fall = path.join(__dirname, "rvrel2.txt");
  if (fs.existsSync(fall)) for (const line of fs.readFileSync(fall, "utf8").split("\n")){ if (!line.trim() || line.startsWith("#")) continue;
    const [w, ...rs] = line.split("|").map(x => x.trim()), k = norm(w); for (const r of rs){ const m = /^([↔≈≠+])\s*(.+)$/.exec(r); if (!m) continue; const o = norm(m[2]); if (!PACK.has(o) || o === k) continue; if (!FALL.has(k)) FALL.set(k, []); if (!FALL.get(k).some(x => x[1] === o)) FALL.get(k).push([m[1], o]); } }
  const byCode = c => ALL.filter(b => b.code.startsWith(c));
  for (const b of byCode("K7-")){ const ws = words(b).map(w => norm(w[0])), opp = /^K7-[ABC]/.test(b.code);
    if (opp || /^K7-I/.test(b.code)) for (let i = 0; i + 1 < ws.length; i += 2){ add(ws[i], opp ? "↔" : "+", ws[i + 1]); add(ws[i + 1], opp ? "↔" : "+", ws[i]); } }
  /* 짝말 boxes of the lessons (not 한글발음 K1: there they are sound pairs → ≠, used only in K1 reviews) */
  for (const b of ALL){ if (b.code.startsWith("K1-")) continue; for (const p of b.pr || []){ if (!Array.isArray(p) || p.length < 2) continue; const a = hangul(p[0]), c = hangul(p[1]); const sym = /같은 뜻|same/.test(p.join(" ")) ? "≈" : "+"; add(a, sym, c); add(c, sym, a); } }
  /* 비슷한 말 K8: the nearest words of the same lesson first */
  for (const b of byCode("K8-")){ const ws = words(b).map(w => norm(w[0])); ws.forEach((a, i) => ws.map((c, j) => [c, Math.abs(i - j)]).filter(x => x[1] && x[1] <= 2).sort((x, y) => x[1] - y[1]).forEach(([c]) => { if (!a.includes(c) && !c.includes(a)) add(a, "≈", c); })); }
  /* 단어 가족: same first or last syllable (not 하/되 of -하다 verbs), so 진단서 does not get 수리비 from a mixed -서·-비 lesson */
  const fam = (a, c) => { const x = a.replace(/(하|되)?다$/, ""), y = c.replace(/(하|되)?다$/, ""); return !!x && !!y && (x[0] === y[0] || x.slice(-1) === y.slice(-1)); };
  for (const b of byCode("K9-")){ const ws = words(b).map(w => norm(w[0])); ws.forEach((a, i) => ws.slice().sort((x, y) => Math.abs(ws.indexOf(x) - i) - Math.abs(ws.indexOf(y) - i)).forEach(c => { if (c !== a && fam(a, c)) add(a, "+", c); })); }
  /* compounds: a pack word that starts or ends with this one (two syllables or more), or the pack words this one is made of */
  const PW = [...PACK].filter(w => w.length >= 2 && !/\s/.test(w)), STEMS = new Set([...PACK].map(w => w.replace(/다$/, "")).concat(["하", "되", "시키"]));
  for (const a of PW){ const st = a.replace(/다$/, "");
    for (const c of PW){ if (c === a || c.length <= a.length) continue; const cs = c.replace(/다$/, "");
      /* the rest must itself be a pack word (밥+그릇, 점검+하다; not 운+영하다) */
      if (st.length >= 2 && ((cs.startsWith(st) && STEMS.has(cs.slice(st.length))) || (cs.endsWith(st) && cs.length - st.length >= 2 && STEMS.has(cs.slice(0, cs.length - st.length))))){ add(a, "+", c); add(c, "+", a); } } }
  const K1 = new Map(); for (const b of byCode("K1-")) for (const p of b.pr || []){ if (!Array.isArray(p) || p.length < 2) continue; const a = norm(hangul(p[0])), c = norm(hangul(p[1])); if (!a || !c || a === c) continue;
    for (const [x, y] of [[a, c], [c, a]]){ if (!K1.has(x)) K1.set(x, []); if (!K1.get(x).some(e => e[1] === y)) K1.get(x).push(["≠", y]); } }
  const out = {};
  const subs = new Map(); for (const [a, list] of Object.entries(BY)) for (const b of list){ if (b.info) continue; const s = so(b.code); if (!subs.has(s)) subs.set(s, {a, ls: []}); subs.get(s).ls.push(b.code); }
  for (const [s, {a, ls}] of subs){
    const lessons = ls.map(c => BY[a].find(b => b.code === c) || ALL.find(b => b.code === c)).filter(b => words(b).length);
    if (lessons.length < 2) continue;
    const rows = [], seen = new Map();
    lessons.forEach((b, bi) => words(b).forEach((w, wi) => { const k = norm(w[0]); if (!k) return;
      if (seen.has(k)){ const r = seen.get(k); if (!r.codes.includes(b.code)) r.codes.push(b.code); return; }
      const ex = (w[3] || []).map((e, ei) => [e, ei]), hit = ex.filter(([e]) => tries(w[0]).some(t => e[0].includes(t))), key = (hit.length ? hit : ex).sort((x, y) => x[0][0].length - y[0][0].length)[0];
      const r = {k, at: [b.code, wi < (b.w || []).length ? "w" : "f", wi < (b.w || []).length ? wi : wi - (b.w || []).length, key ? key[1] : -1], codes: [b.code], f: freq(w[0]), syl: k.replace(/[^가-힣]/g, "").length, pos: bi, rel: (s.startsWith("K1-") ? (K1.get(k) || []).filter(x => PACK.has(x[1])).concat(REL.get(k) || []) : s.startsWith("K2-") ? (HAND.get(k) || []).concat(REL.get(k) || []) : (REL.get(k) || [])).filter((x, i, A) => A.findIndex(y => y[1] === x[1]) === i).slice(0, 3)};
      if (!r.rel.length) r.rel = (FALL.get(k) || []).slice(0, 3);
      seen.set(k, r); rows.push(r); }));
    const pr = (key, inv) => { const v = rows.map(r => r[key]).sort((x, y) => x - y); rows.forEach(r => { const i = v.indexOf(r[key]), j = v.lastIndexOf(r[key]), p = v.length > 1 ? ((i + j) / 2) / (v.length - 1) : 0; r[key + "P"] = inv ? 1 - p : p; }); };
    rows.forEach((r, i) => r.o = i); pr("f", 1); pr("syl"); pr("pos"); rows.forEach(r => r.sc = .5 * r.fP + .3 * r.sylP + .2 * r.posP); rows.sort((x, y) => x.sc - y.sc);
    const N = rows.length; rows.forEach((r, i) => r.lv = i < N / 3 ? 0 : i < 2 * N / 3 ? 1 : 2);
    /* v1.185.0 = SW v1.214.0 (RYU 2026-12-18 "단어 순서는 묶음순서로"): after the levels are set, the rows go back to lesson order (rvOrder then pulls related words close) */
    rows.sort((x, y) => x.o - y.o);
    out[s] = {a, rows, n: lessons.length};
  }
  return out;
}
/* one language: the review lessons with that language's meanings */
function lessons(P, BY, M){
  const res = {}, find = c => { for (const l of Object.values(BY)){ const b = l.find(x => x.code === c); if (b) return b; } return null; };
  const mean = new Map(); for (const l of Object.values(BY)) for (const b of l) for (const w of words(b)){ const k = norm(w[0]); if (k && !mean.has(k)) mean.set(k, [w[1] || "", String(w[2] || "")]); }
  for (const [s, p] of Object.entries(P)){
    const rv = p.rows.map(r => { const [c, kk, i, ei] = r.at, b = find(c), w = (b[kk] || [])[i] || [], e = ei >= 0 ? (w[3] || [])[ei] : null;
      return [w[0], w[1] || "", w[2] || "", r.lv, r.codes, e ? [e[0], e[1] || "", e[2] || "", e[3] || []] : null   /* v1.187.0: e[3] = the example's ※ notes, as in its lesson */, r.rel.map(([sym, k]) => [sym, k, (mean.get(k) || ["", ""])[1]])]; });
    (res[p.a] = res[p.a] || []).push({code: s + "-99", t: (M.subs[s] || [s])[0] + " 종합정리", lv: 1, type: "review", i: ["", ""], m: [], l: [], w: [], f: [], c: [], e: [], x: [], tp: [], pr: [], dl: [], sm: [], qz: [], rv, nl: p.n});
  }
  return res;
}
module.exports = {plan, lessons};
