/* ---------- 게임 (RYU 2026-12-17 "좋아, 게임 만들어 넣어줘"), JeyCampus only for now (not SpeakWorld).
   Two doors:
   1) the 4th study-mode button 게임 in every lesson (문장 · 단어 · 퀴즈 · 게임): three games made from that lesson's own words and sentences
      - 듣고 고르기 (listen & pick, 60 s time attack, combo ×2 ×3), - 조사 빈칸 (particle blank: 을/를, 이/가, 에/에서 … in the lesson's sentences),
      - 문장 조립 (put the word blocks of a sentence in order);
   2) the main tab 게임 (address #game, right after 학습안내): 오늘의 도전 (everyone gets the same 10 questions today, seeded by the date),
      나라별 대항 (today's challenge scores by explanation language) and 내 기록 (best scores, days in a row 🔥).
   The first challenge of the day is the one that counts; it goes to Code.gs (GET ?game=1, sheet "game"). Later tries are practice.
   Particles are found by rule: word block = a noun of that sentence's own word list (or 저 / 여기 …) + a particle in the right form
   (을 after a final consonant, 를 after a vowel …). Wrong choices are particles that cannot stand there (은/는 is never a wrong choice for 이/가,
   에 and (으)로 never for each other), each in the right form for that noun, so the form never gives the answer away.
   Words: Korean for titles; help lines in the explanation language (English source, GAME_TX in src/game-tx.js from tools/game-tx.txt).
   Spliced into app.js's IIFE by build.js, after guide.js. */
(() => {
const H = document.documentElement, GMK = "kolearn-en-game";
const GX = (window.GAME_TX || {})[LG] || {};
const U = (s, o) => { let v = GX[s] || s; if (o) for (const k in o) v = v.split("{" + k + "}").join(o[k]); return v; };
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]));
const st = {get: (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }};
let G = Object.assign({best: {}, ch: {}, cl: {}, n: 0}, st.get(GMK, {}));
if (!G.cl) G.cl = {};
/* RYU 2026-12-17: today's challenge counts once per day PER explanation language (G.cl["day|lang"]); G.ch[day] = the day's first score (streak, 내 기록) */
const CK = d => d + "|" + LG;
const gsave = () => st.set(GMK, G);
const today = () => MINE.day(new Date());
const NF = n => Number(n || 0).toLocaleString("en-US");

/* ---- random numbers: Math.random in a lesson; seeded by the date for 오늘의 도전, so everyone gets the same questions ---- */
const seeded = s => { let a = 0; for (const c of String(s)) a = (a * 31 + c.charCodeAt(0)) | 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const mix = (a, r) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--){ const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ---- question makers ---- */
/* sentences of a lesson: [Korean, meaning, word list [[word, reading, meaning]…]] */
function sents(b){ const S = [], add = (ko, lo, gl) => { if (typeof ko === "string" && ko && lo) S.push([ko.trim(), lo, gl || []]); };
  [].concat(b.w || [], b.f || []).forEach(w => (w[3] || []).forEach(e => add(e[0], e[2], e[3])));
  (b.dl || []).forEach(d => add(d[1], d[2], d[3])); (b.e || []).forEach(e => add(e[0], e[2], e[3]));
  const seen = new Set(); return S.filter(s => !seen.has(s[0]) && seen.add(s[0])); }
/* words of a lesson: its word list, then the words listed under its sentences (grammar lessons have few headwords) */
const words = b => { const o = [], seen = new Set(), add = w => { const ko = String(w[0] || "").replace(/[①-⑩]/g, "").trim(); if (ko && w[2] && !seen.has(ko)){ seen.add(ko); o.push({ko, pr: w[1] || "", lo: w[2]}); } };
  [].concat(b.w || [], b.f || []).forEach(add); sents(b).forEach(s => s[2].forEach(add)); return o; };

/* 1) 듣고 고르기: hear a Korean word, pick its meaning */
/* RYU 2026-12-18 (iPhone "소리가 안나와"): a word with no recorded clip (e.g. "-에 대한") fell back to the device voice, which an iPhone in silent mode does not play.
   듣고 고르기 only asks words that have a clip. */
const hasK = ko => { try { return !window.AUDIO_INDEX || !!AUDIO_INDEX[clipKey("ko", cleanKo(ko))]; } catch (e) { return true; } };
/* RYU 2026-12-18 "음성문제는 가급적 한 글자가 아닌 두 글자 이상": one-syllable words (봄/곰, 불/풀) are easy to mishear, so they are asked only when a lesson has nothing longer */
const syl = ko => (ko.match(/[가-힣]/g) || []).length;
function lsQs(b, pool, n, r){ const own0 = words(b).filter(x => x.ko.length > 0 && hasK(x.ko)), own2 = own0.filter(x => syl(x.ko) >= 2), own = own2.length ? own2 : own0, all = words(b).filter(x => x.ko.length > 0).concat(pool || []);
  const out = [], used = new Set();
  for (const it of mix(own, r)){ if (out.length >= n) break; if (used.has(it.lo)) continue; used.add(it.lo);
    const seen = new Set([it.lo, it.ko]), wrong = [];
    for (const o of mix(all, r)){ if (wrong.length === 3) break; if (!seen.has(o.lo) && !seen.has(o.ko)){ seen.add(o.lo); seen.add(o.ko); wrong.push(o.lo); } }
    if (wrong.length === 3) out.push({k: "ls", say: it.ko, ko: it.ko, pr: it.pr, a: it.lo, opts: mix([it.lo].concat(wrong), r)}); }
  return out; }

/* 2) 조사 빈칸 */
const FAM = {OBJ: ["을", "를"], SUBJ: ["이", "가"], TOP: ["은", "는"], LOC: ["에"], LOCA: ["에서"], DIR: ["으로", "로"], TO: ["에게"], WITH: ["과", "와"], ALSO: ["도"], ONLY: ["만"], FROM: ["부터"], UNTIL: ["까지"]};
const PF = [["에서", "LOCA"], ["에게", "TO"], ["한테", "TO"], ["으로", "DIR"], ["부터", "FROM"], ["까지", "UNTIL"], ["을", "OBJ"], ["를", "OBJ"], ["이", "SUBJ"], ["가", "SUBJ"], ["은", "TOP"], ["는", "TOP"], ["에", "LOC"], ["로", "DIR"], ["와", "WITH"], ["과", "WITH"], ["도", "ALSO"], ["만", "ONLY"]];
/* wrong choices that cannot stand in that place, first ones first (은/는 ↔ 이/가 ↔ 도 ↔ 만, 에 ↔ (으)로, 에서 ↔ 부터 both fit too often) */
const ALT = {OBJ: ["SUBJ", "LOC", "LOCA", "DIR", "TO"], SUBJ: ["OBJ", "LOC", "LOCA", "DIR", "TO"], TOP: ["OBJ", "LOC", "LOCA", "DIR", "TO"], LOC: ["LOCA", "OBJ", "SUBJ", "TO"],
  LOCA: ["LOC", "OBJ", "SUBJ", "TO"], DIR: ["OBJ", "SUBJ", "LOCA", "TO"], TO: ["LOC", "OBJ", "SUBJ", "LOCA"], WITH: ["OBJ", "LOC", "LOCA", "TO"], ALSO: ["OBJ", "LOC", "LOCA", "DIR"],
  ONLY: ["OBJ", "LOC", "LOCA", "DIR"], FROM: ["OBJ", "SUBJ", "LOC", "TO"], UNTIL: ["OBJ", "SUBJ", "LOCA", "TO"]};
const FMEAN = {OBJ: "object: what you eat, buy, do …", SUBJ: "subject: who or what does it, is it", TOP: "topic: what you talk about", LOC: "to a place, at a time, where something is",
  LOCA: "where you do something; from a place", DIR: "towards a place; by (means)", TO: "to a person", WITH: "and, with", ALSO: "also, too", ONLY: "only", FROM: "from (a time)", UNTIL: "until, to"};
const fin = s => { const c = s.charCodeAt(s.length - 1) - 0xAC00; return c < 0 || c > 11171 ? -1 : c % 28; };   // final consonant: 0 none, 8 = ㄹ, -1 not Hangul
const formOk = (st0, p) => { const b = fin(st0); if (b < 0) return false; const f = b > 0;
  if (/^(을|이|은|과)$/.test(p)) return f; if (/^(를|가|는|와)$/.test(p)) return !f; if (p === "으로") return f && b !== 8; if (p === "로") return !f || b === 8; return true; };
const formOf = (st0, fam) => { const A = FAM[fam]; if (A.length < 2) return A[0]; const b = fin(st0); return fam === "DIR" ? (b > 0 && b !== 8 ? A[0] : A[1]) : b > 0 ? A[0] : A[1]; };
const PRON = ["저", "나", "제", "내", "우리", "이것", "그것", "저것", "여기", "거기", "저기", "누구", "무엇", "뭐", "오늘", "내일", "어제", "지금"];
function ptOf(s){ const [ko, lo, gl] = s, N = new Set(PRON); gl.forEach(g => { const w = String(g[0] || "").replace(/\(.*?\)|[①-⑩]/g, "").trim(); if (w && !/다$/.test(w)) N.add(w); });
  const toks = ko.split(/\s+/), out = [];
  toks.forEach((t, i) => { const m = /^(.*?)([.,!?~"'’“”…]*)$/.exec(t), w = m[1];
    for (const [p, f] of PF){ if (w.length > p.length && w.endsWith(p)){ const stem = w.slice(0, -p.length); if (N.has(stem) && formOk(stem, p)) out.push({i, stem, p, f, tail: m[2]}); break; } } });
  return out.map(x => ({k: "pt", pre: toks.slice(0, x.i).join(" ") + (x.i ? " " : "") + x.stem, post: x.tail + (x.i < toks.length - 1 ? " " + toks.slice(x.i + 1).join(" ") : ""), stem: x.stem, a: x.p, f: x.f, lo, say: ko})); }
function ptQs(b, n, r){ const all = []; sents(b).forEach(s => ptOf(s).forEach(q => all.push(q)));
  const out = [], used = new Set();
  for (const q of mix(all, r)){ if (out.length >= n) break; if (used.has(q.say)) continue; used.add(q.say);
    const alts = mix(ALT[q.f].slice(0, 4), r).slice(0, 3).map(f => formOf(q.stem, f));
    out.push(Object.assign(q, {opts: mix([q.a].concat(alts), r)})); }
  return out; }

/* 3) 문장 조립: 3–6 word blocks */
function odQs(b, n, r){ const out = [];
  for (const s of mix(sents(b), r)){ if (out.length >= n) break; const t = s[0].split(/\s+/);
    if (t.length < 3 || t.length > 6 || s[0].length > 34 || new Set(t).size !== t.length) continue;
    let sh = mix(t, r), k = 0; while (sh.join(" ") === t.join(" ") && k++ < 5) sh = mix(t, r);
    out.push({k: "od", toks: t, sh, lo: s[1], say: s[0]}); }
  return out; }

/* 4) 단어 조립 · 5) 끝말잇기, one question each, for 오늘의 도전 (v1.199.0, RYU 2026-12-20 "종합겨루기를 따로 할 필요는 없고, 오늘의 도전에 앞에서 했던 것 중 필요한 것을 더 넣자").
   단어 조립 = 문장 조립's blocks, but syllables of one word (+ look-alike syllables), the meaning shown. 끝말잇기 = which word starts with the last syllable of this one (4 Korean words). */
function wbQs(all, n, r){ const syls = [...new Set(all.flatMap(w => [...w.ko.replace(/[^가-힣]/g, "")]))], out = [], seen = new Set();
  for (const w of mix(all, r)){ if (out.length >= n) break; const t = [...w.ko]; if (!/^[가-힣]{2,4}$/.test(w.ko) || !hasK(w.ko) || seen.has(w.ko) || w.lo.length > 60) continue; seen.add(w.ko);
    const own = new Set(t), dec = [], like = mix(t.flatMap(xwLike).filter(x => syls.includes(x)), r).concat(mix(syls, r));
    for (const x of like){ if (dec.length >= Math.max(3, 7 - t.length)) break; if (!own.has(x) && !dec.includes(x)) dec.push(x); }
    let sh = mix(t.concat(dec), r), k = 0; while (sh.slice(0, t.length).join("") === w.ko && k++ < 5) sh = mix(sh, r);
    out.push({k: "wb", toks: t, sh, lo: w.lo, say: w.ko, pr: w.pr, ko: w.ko}); }
  return out; }
const kmLo = t => String(t || "").toLowerCase().replace(/\s+/g, " ").trim();
function kmQs(all, n, r){ const by = new Map(), ws = [], seen = new Set(); all.forEach(w => { if (!/^[가-힣]{2,4}$/.test(w.ko) || /다$/.test(w.ko) || seen.has(w.ko) || !hasK(w.ko)) return; seen.add(w.ko); ws.push(w); if (!by.has(w.ko[0])) by.set(w.ko[0], []); by.get(w.ko[0]).push(w); });
  const out = [];
  for (const a of mix(ws, r)){ if (out.length >= n) break; const last = a.ko[a.ko.length - 1], nx = (by.get(last) || []).filter(x => x.ko !== a.ko); if (!nx.length) continue; const b = mix(nx, r)[0];
    const bad = new Set((by.get(last) || []).map(x => kmLo(x.lo))), wrong = [];
    for (const x of mix(ws.filter(x => x.ko[0] !== last && x.ko !== a.ko && x.lo && !bad.has(kmLo(x.lo))), r).sort((x, y) => (xwLike(last).includes(y.ko[0]) || y.ko.endsWith(last)) - (xwLike(last).includes(x.ko[0]) || x.ko.endsWith(last)))){ if (wrong.length >= 3) break; if (!wrong.some(y => kmLo(y.lo) === kmLo(x.lo))){ wrong.push(x); bad.add(kmLo(x.lo)); } }
    if (wrong.length < 3 || !b.lo) continue; const ol = {}; [b].concat(wrong).forEach(x => ol[x.ko] = x.lo); out.push({k: "km", prev: a, a: b.ko, lo: b.lo, say: b.ko, ol, opts: mix([b.ko].concat(wrong.map(x => x.ko)), r)}); }
  return out; }

/* ---- games ---- */
const GAMES = [
  {id: "ls", em: "🎧", ko: "듣고 고르기", en: "Listen & pick", d: "Hear a word and pick its meaning. 60 seconds! Right answers in a row give ×2, ×3.", mk: (b, pool) => lsMk(b, pool)},
  {id: "pt", em: "🧩", ko: "조사 빈칸", en: "Particle blank", d: "Fill the blank with the right particle: 을/를, 이/가, 에/에서 …", mk: b => ptQs(b, 10, Math.random)},
  {id: "od", em: "🧱", ko: "문장 조립", en: "Build the sentence", d: "Tap the word blocks in the right order to make the Korean sentence.", mk: b => odQs(b, 5, Math.random)}];
const TIME = 60;
/* RYU 2026-12-17 "단어가 몇 개 안 되는 묶음은 60초 동안 고를 것이 없다": under 12 words, the other lessons of the same group join in (this lesson's words first);
   when the list runs out before 60 s, it is shuffled again and goes on (next()), never the same word twice in a row */
const LSMIN = 12;
function lsMk(b, pool){ const own = lsQs(b, pool, 40, Math.random); if (own.length >= LSMIN || !pool.length) return own;
  const seen = new Set(own.map(q => q.ko)), more = lsQs({w: mix(pool, Math.random).filter(w => !seen.has(w.ko)).slice(0, 30).map(w => [w.ko, w.pr, w.lo])}, words(b).concat(pool), LSMIN * 2, Math.random);
  return own.concat(more); }
const lsCount = (b, pool) => { const n = words(b).length, p = new Set(pool.map(w => w.ko)); words(b).forEach(w => p.delete(w.ko)); return [n, n + p.size]; };
let R = null, tick = 0;   // the round on screen: {gid, code, qs, at, sc, right, combo, best, t0, end, daily, pick, ans[], tries}
const pool = b => (cache.get(areaOf(b.code)) || []).filter(o => subOf(o.code) === subOf(b.code) && o.code !== b.code).flatMap(words);
function start(gid, b){ const g = GAMES.find(x => x.id === gid); stopPlay(); clearInterval(tick);
  R = {gid, code: b.code, qs: g.mk(b, pool(b)), at: 0, sc: 0, right: 0, combo: 0, t0: Date.now(), qt: Date.now(), ans: [], pick: null, tries: 0};
  if (gid === "ls") R.end = Date.now() + TIME * 1000;
  draw(); hear(); if (R.end) tick = setInterval(() => { if (!R || !R.end){ clearInterval(tick); return; } if (Date.now() >= R.end){ clearInterval(tick); finish(); } else { const t = document.querySelector("#gm .gtime b"); if (t) t.textContent = Math.max(0, Math.ceil((R.end - Date.now()) / 1000)); } }, 250); }
function hear(){ const q = R && R.qs[R.at]; if (q && q.k === "km"){ stopPlay(); const tok = ++P.tok; setTimeout(() => { if (R && R.qs[R.at] === q) say(tok, q.prev.ko); }, 120); return; } if (q && q.k === "ls"){ stopPlay(); const tok = ++P.tok; setTimeout(() => { if (R && R.qs[R.at] === q) say(tok, q.say); }, 120); } }
/* RYU 2026-12-17 "점수 계산 맞니? 만점도 보여줘": 10 a right answer + speed bonus (+5 under 5 s, +2 under 10 s), max = questions × 15 */
const brk = () => `<p class="gmst gmbk">${esc(U("Answers {a}/{am} + speed {b}/{bm}", {a: NF(R.sc - (R.bon || 0)), am: NF(R.qs.length * 10), b: NF(R.bon || 0), bm: NF(R.qs.length * 5)}))}</p>`;
const mult = () => R.combo >= 6 ? 3 : R.combo >= 3 ? 2 : 1;
function answer(v){ const q = R.qs[R.at]; if (!q || R.pick != null) return; R.pick = q.pickd = v; const ok = v === q.a, sec = (Date.now() - R.qt) / 1000;
  if (ok){ R.right++; R.combo++; if (R.kr) R.kr[q.k] = (R.kr[q.k] || 0) + 1; if (R.gid === "ls" && !R.daily) R.sc += 10 * mult(); else { const bn = sec < 5 ? 5 : sec < 10 ? 2 : 0; R.sc += 10 + bn; R.bon = (R.bon || 0) + bn; } } else R.combo = 0;
  if (q.k !== "ls" || R.daily){ stopPlay(); const tok = ++P.tok; say(tok, q.say); }
  draw(); if (R.gid === "ls" && !R.daily) setTimeout(next, ok ? 450 : 1100); }
function next(){ if (!R) return; stopPlay(); R.at++; R.pick = null; R.ans = []; R.tries = 0; R.qt = Date.now();
  if (R.end && R.at >= R.qs.length && Date.now() < R.end){ const last = R.qs[R.qs.length - 1]; let again = mix(R.qs.map(q => Object.assign({}, q, {pickd: null, opts: mix(q.opts, Math.random)})), Math.random); if (again.length > 1 && again[0].ko === last.ko) again.push(again.shift()); R.qs = R.qs.concat(again); }
  if (R.at >= R.qs.length || (R.end && Date.now() >= R.end)) return finish(); draw(); hear(); }
function finish(){ clearInterval(tick); if (!R) return; R.done = 1; stopPlay();
  if (R.daily) dailyDone(); else { const k = R.gid + ":" + R.code, o = G.best[k]; R.best = o ? o.s : 0; R.newBest = R.sc > R.best && R.sc > 0; if (R.newBest || !o) G.best[k] = {s: Math.max(R.sc, R.best), d: today()}; G.n++; gsave(); }
  try { ST.log("quiz", R.daily ? "GAME-DAY" : R.code, R.right, R.qs.length); } catch (e) {}
  draw(); }
/* 문장 조립: a tapped block goes to the end of the answer line; a tapped answer block goes back */
function odTap(i, back){ const q = R.qs[R.at]; if (R.pick != null) return;
  if (back) R.ans.splice(i, 1); else if (!R.ans.includes(i)) R.ans.push(i);
  if (R.ans.length === q.toks.length){ const ok = R.ans.map(j => q.sh[j]).join(" ") === q.toks.join(" ");
    q.a = "ok"; R.wrong = 0;
    if (ok){ if (R.tries === 0) return answer("ok"); R.pick = q.pickd = "ok"; R.right++; R.sc += 5; stopPlay(); say(++P.tok, q.say); draw(); return; }   /* right on the 2nd try: half points */
    R.tries++; R.wrong = 1; if (R.tries >= 2){ R.pick = q.pickd = "no"; R.combo = 0; stopPlay(); say(++P.tok, q.say); } }
  else R.wrong = 0;
  draw(); }

/* ---- drawing (one root #gm, redrawn whole) ---- */
const spkSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z" fill="currentColor"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/></svg>';
const head = (ko, sm, side) => `<div class="gmh"><div class="tt"><span class="mgl ko">${esc(ko)}</span><span class="mgk">${sm}</span></div>${side ? `<span class="side">${side}</span>` : ""}</div>`;
function pickerHTML(b){ return `<div class="gmw">${GAMES.map(g => { const n = g.mk(b, pool(b)).length, o = G.best[g.id + ":" + b.code], ok = g.id === "ls" ? n >= 4 : n >= 1;
  return `<div class="gmc${ok ? "" : " off"}"><div class="gmct"><span class="em" aria-hidden="true">${g.em}</span><span><b class="ko">${esc(g.ko)}</b><small>${esc(U(g.en))}</small></span></div><p>${esc(U(g.d))}</p>
   <div class="gmcf"><span class="gmb">${o ? `🏆 ${esc(U("Best"))} <b>${NF(o.s)}</b>` : ok ? esc(g.id === "ls" ? (c => c[0] < LSMIN && c[1] > c[0] ? U("{n} words + {m} from this group", {n: c[0], m: c[1] - c[0]}) : U("{n} words", {n: c[0]}))(lsCount(b, pool(b))) : g.id === "pt" ? U("{n} questions", {n}) : U("{n} sentences", {n})) : esc(U(g.id === "ls" ? "Not enough words in this lesson" : "Not enough sentences in this lesson"))}</span>${ok ? `<button type="button" class="gmgo" data-gmgo="${g.id}">▶ ${esc(U("Start"))}</button>` : ""}</div></div>`; }).join("")}</div>
  <a class="gmday" href="#game"><span aria-hidden="true">🏁</span><span class="t"><b class="ko">오늘의 도전</b> <span>${esc(U("Same 10 questions for everyone today. How does your country do?"))}</span></span><span class="go">→</span></a>`; }
function barHTML(){ const q = R.qs, N = q.length, i = R.at;
  if (R.end) return `<div class="gmbar"><span class="gtime">⏱ <b>${Math.max(0, Math.ceil((R.end - Date.now()) / 1000))}</b> ${esc(U("s"))}</span><span class="gsc">${esc(U("Score"))} <b>${NF(R.sc)}</b></span><span class="gcb${R.combo >= 3 ? " on" : ""}">🔥 ${R.combo}${mult() > 1 ? ` <em>×${mult()}</em>` : ""}</span><button type="button" class="gmx" data-gmx="1" aria-label="Stop">✕</button></div>`;
  return `<div class="gmbar"><span class="gnum"><b>${Math.min(i + 1, N)}</b>/${N}</span><span class="gprog">${q.map((x, j) => `<i class="${j < i || (j === i && R.pick != null) ? (x.a === x.pickd ? "ok" : "no") : j === i ? "cur" : ""}"></i>`).join("")}</span><span class="gsc">${esc(U("Score"))} <b>${NF(R.sc)}</b></span><button type="button" class="gmx" data-gmx="1" aria-label="Stop">✕</button></div>`; }
function qHTML(){ const q = R.qs[R.at], done = R.pick != null;
  const opt = (o, j, cls) => { const c = done ? (o === q.a ? " right" : o === R.pick ? " wrong" : " dim") : ""; return `<button type="button" class="gmo${cls || ""}${c}" data-gmo="${j}"${done ? " disabled" : ""}><span class="on">${j + 1}</span><span class="ot">${esc(o)}</span></button>`; };
  if (q.k === "ls") return `<div class="gmq ls"><span class="gask">${esc(U("Listen and pick the meaning"))}</span><button type="button" class="gmplay" data-gmsay="1" aria-label="Listen">${spkSvg}</button>${done ? `<div class="gmw1 ko">${esc(q.ko)}${q.pr ? `<small>${esc(q.pr)}</small>` : ""}</div>` : `<div class="gmw1 hid">?</div>`}</div><div class="gmos">${q.opts.map((o, j) => opt(o, j)).join("")}</div>${done && R.daily ? `<div class="gmfb ${R.pick === q.a ? "ok" : "no"}"><b>${R.pick === q.a ? "✓ " + esc(U("Correct!")) : "✕ " + esc(U("The answer is")) + " " + esc(q.a)}</b><button type="button" class="gmnext" data-gmn="1">${esc(U("Next"))} →</button></div>` : ""}`;
  if (q.k === "pt") return `<div class="gmq pt"><span class="gask">${esc(U("Pick the particle for the blank"))}</span><div class="gms ko">${esc(q.pre)}<span class="gbk${done ? " fill" : ""}">${done ? esc(q.a) : "?"}</span>${esc(q.post)}</div><div class="gmm">${esc(q.lo)}</div></div>
    <div class="gmos ko">${q.opts.map((o, j) => opt(o, j, " ko")).join("")}</div>${done ? `<div class="gmfb ${R.pick === q.a ? "ok" : "no"}"><b>${R.pick === q.a ? "✓ " + esc(U("Correct!")) : "✕ " + esc(U("The answer is"))} <span class="ko">${esc(q.a)}</span></b><span class="gfm"><span class="ko">${esc(FAM[q.f].join("/"))}</span> = ${esc(U(FMEAN[q.f]))}</span><button type="button" class="gmnext" data-gmn="1">${esc(U("Next"))} →</button></div>` : ""}`;
  if (q.k === "km"){ const L = q.prev.ko.slice(-1); return `<div class="gmq km"><span class="gask">🔗 ${esc(U("Word chain"))} · ${esc(U("Which word starts with {s}?", {s: L}))}</span><div class="gkm"><button type="button" class="gmplay sm" data-gmkm="1" aria-label="Listen">${spkSvg}</button><span><b class="ko">${esc(q.prev.ko.slice(0, -1))}<u>${esc(L)}</u></b><small>${esc(q.prev.lo)}</small></span></div></div>
    <div class="gmos kmo">${q.opts.map((o, j) => { const c = done ? (o === q.a ? " right" : o === R.pick ? " wrong" : " dim") : ""; return `<button type="button" class="gmo${c}${done ? " flip" : ""}" data-gmo="${j}"${done ? " disabled" : ""}><span class="on">${j + 1}</span><span class="ot">${done ? `<b class="ko">${esc(o)}</b>` : ""}<span class="kml">${esc(q.ol ? q.ol[o] : o)}</span></span></button>`; }).join("")}</div>${done ? `<div class="gmfb ${R.pick === q.a ? "ok" : "no"}"><b>${R.pick === q.a ? "✓ " + esc(U("Correct!")) : "✕ " + esc(U("The answer is"))} <span class="ko">${esc(q.a)}</span></b><span class="gfm"><span class="ko">${esc(q.prev.ko)} → ${esc(q.a)}</span> · ${esc(q.lo)}</span><button type="button" class="gmnext" data-gmn="1">${esc(U("Next"))} →</button></div>` : ""}`; }
  /* od (and 단어 조립 wb: the same blocks, syllables of one word) */
  const shown = R.pick === "no", wb = q.k === "wb";
  return `<div class="gmq od${wb ? " wb" : ""}"><span class="gask">${wb ? "🔤 " + esc(U("Build the word")) : esc(U("Put the blocks in order"))}</span><div class="gmm big">${esc(q.lo)}</div>
    <div class="gans${R.wrong && R.pick == null ? " shake" : ""}${R.pick === "ok" ? " ok" : ""}">${shown ? q.toks.map(t => `<span class="gblk ko put">${esc(t)}</span>`).join("") : R.ans.length ? R.ans.map((j, x) => `<button type="button" class="gblk ko put" data-gmb="${x}"${R.pick != null ? " disabled" : ""}>${esc(q.sh[j])}</button>`).join("") : `<span class="gph">${esc(U("Tap the blocks below"))}</span>`}</div>
    <div class="gpool">${q.sh.map((t, j) => `<button type="button" class="gblk ko${R.ans.includes(j) || shown ? " used" : ""}" data-gmp="${j}"${R.ans.includes(j) || R.pick != null ? " disabled" : ""}>${esc(t)}</button>`).join("")}</div></div>
    ${R.wrong && R.pick == null ? `<p class="gmhint">${esc(U("Not quite. Tap a block above to take it back."))}</p>` : ""}
    ${R.pick != null ? `<div class="gmfb ${shown ? "no" : "ok"}"><b>${shown ? "✕ " + esc(U("The answer is")) : "✓ " + esc(U("Correct!"))}</b><span class="gfm ko" data-gmsay="1" role="button">🔊 ${esc(q.say)}</span><button type="button" class="gmnext" data-gmn="1">${esc(U("Next"))} →</button></div>` : ""}`; }
function endHTML(){ const N = R.qs.length, g = GAMES.find(x => x.id === R.gid), msg = R.gid === "ls" ? (R.sc >= 200 ? ["대단해요!", "Amazing!"] : R.sc >= 100 ? ["잘했어요!", "Great job!"] : ["좋아요, 한 번 더!", "Good, one more try!"]) : R.right === N ? ["완벽해요!", "Perfect!"] : R.right >= N * .7 ? ["잘했어요!", "Great job!"] : ["다시 해 봐요.", "Let's try again."];
  const pic = R.gid === "ls" ? (R.sc >= 100 ? "jey" : "byeori") : R.right >= N * .7 ? "jey" : "jate";
  return `<div class="gmrun gmendw"><div class="gmend"><img src="img/jey/${pic}.webp" alt=""><div class="gme"><div class="gmsc"><b>${NF(R.sc)}</b><span>${R.gid === "ls" && !R.daily ? esc(U("points")) : esc(U("/ {m} points", {m: NF(R.qs.length * 15)}))}</span></div>
    <p class="gmmsg"><b class="ko">${msg[0]}</b> ${esc(U(msg[1]))}</p>
    <p class="gmst">${R.gid === "ls" ? esc(U("{r} right in 60 seconds", {r: R.right})) : esc(U("{r} of {n} right", {r: R.right, n: N}))}${R.newBest ? ` · <b class="nb">🏆 ${esc(U("New best!"))}</b>` : R.best ? ` · ${esc(U("Best"))} ${NF(R.best)}` : ""}</p>${R.gid === "ls" ? "" : brk()}
    <div class="gmeb"><button type="button" class="gmgo" data-gmgo="${R.gid}">↻ ${esc(U("Play again"))}</button><button type="button" class="gmgo ghost" data-gmx="1">${esc(U("Other games"))}</button></div></div></div></div>
    <a class="gmday" href="#game"><span aria-hidden="true">🏁</span><span class="t"><b class="ko">오늘의 도전</b> <span>${esc(U("Same 10 questions for everyone today. How does your country do?"))}</span></span><span class="go">→</span></a>`; }
function draw(){ const v = $("view"); if (!v) return; let root = $("gm");
  if (GMq()) return page();
  if (S.mode !== "game") return;
  if (!root){ return; }
  const b = bundle(S.code); if (!b) return;
  root.innerHTML = !R || R.code !== b.code ? pickerHTML(b) : R.done ? endHTML() : `<div class="gmrun g-${R.gid}">${barHTML()}${qHTML()}</div>`; }

/* ---- the lesson view: 4th study mode ---- */
const lessonOk = b => b && !b.info && !isRv(b);
const _r = render; render = function(){
  if (GMq()) return pageRender();
  H.classList.remove("gmon");
  if (S.mode !== "game" || query) return _r();
  const b = bundle(S.code); if (!lessonOk(b)) return _r();
  _r.call(this); /* draws band + controls (and the sentence view, replaced below) */
  if (S.mode !== "game") return;
  $("ctlrep").hidden = true; $("kbinfo").hidden = true;
  if (R && R.code !== b.code){ clearInterval(tick); R = null; }
  $("view").replaceChildren(h("div", {id: "gm", class: "gm"}), pnRow(b.code)); draw(); };
/* app.js renders 문장연습 for an unknown mode; draw it only once (the sentence list is thrown away above) */
const _rl = renderLearn; renderLearn = function(b){ return S.mode === "game" ? [] : _rl(b); };
const _sl = snapLater; snapLater = function(){ if (S.mode !== "game" && !GMq()) _sl(); };
document.querySelectorAll('.seg button[data-mode="game"]').forEach(x => x.addEventListener("click", () => { clearInterval(tick); R = null; }));

/* ---- main tab 게임: 오늘의 도전 · 나라별 대항 · 내 기록 ---- */
const GMq = () => location.hash === "#game";
let PSUB = 0, BOARD = st.get(GMK + "board", null), bBusy = 0;
const DAREAS = ["K2", "K4", "K6", "K5", "K2", "K7", "LS"];   // the challenge's lessons come from one menu a day (one data file to load), 기초회화 twice a week
const dayArea = d => DAREAS[Math.floor(Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10)) / 864e5) % DAREAS.length];
/* RYU 2026-12-18 "같은 문제가 계속 나옴 … 다양하게": once today's first try is done, each practice round draws new questions from any challenge menu */
/* RYU 2026-12-18 친구 도전 링크: fix = {a: menu, s: seed} from a dare link → the very same 10 questions. Seeds never hold the record code (hk = its hash). */
const hk = x => { let h = 0x811c9dc5; for (const c of String(x)) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return h.toString(36); };
async function dailyQs(d, prac, fix){ const a = fix ? fix.a : prac ? DAREAS[Math.floor(Math.random() * DAREAS.length)] : dayArea(d); await loadArea(a); const ss = fix ? fix.s : prac ? "jcprac|" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6) : "jcgame|" + d + "|" + hk(pkey()); dailyQs.last = {a, s: ss}; const r = seeded(ss)   /* RYU 2026-12-17: each player gets their own 10 questions (same menu and mix), so watching someone else does not help */, L = (cache.get(a) || []).filter(b => !b.info && !isRv(b) && !/-99$/.test(b.code));
  if (fix && ((fix.q && fix.q !== "mix") || fix.g)){ const Lg = fix.g ? L.filter(b => subOf(b.code) === fix.g) : L; return clsQs(Lg.length ? Lg : L, L.flatMap(words), fix.q || "mix", r); }
  const pick = mix(L, r), qs = [], all = L.flatMap(words), v2 = !fix || fix.v >= 2, NL = v2 ? 3 : 4, NP = v2 ? 2 : 4;
  dailyQs.last.v = v2 ? 2 : 1;
  for (const b of pick){ if (qs.filter(q => q.k === "ls").length >= NL) break; const x = lsQs(b, all, 1, r)[0]; if (x) qs.push(x); }
  for (const b of pick.slice(4)){ if (qs.filter(q => q.k === "pt").length >= NP) break; const x = ptQs(b, 1, r)[0]; if (x) qs.push(x); }
  for (const b of pick.slice(9)){ if (qs.filter(q => q.k === "od").length >= 2) break; const x = odQs(b, 1, r)[0]; if (x) qs.push(x); }
  if (!v2) return qs;
  /* v1.199.0: + 단어 조립 2 · 끝말잇기 1 (a kind that runs short is filled with 듣고 고르기, so it stays 10) */
  wbQs(all, 2, r).forEach(x => qs.push(x)); kmQs(all, 1, r).forEach(x => qs.push(x));
  const used = new Set(qs.map(q => q.say)); for (const b of mix(L, r)){ if (qs.length >= 10) break; const x = lsQs(b, all, 1, r)[0]; if (x && !used.has(x.say)){ used.add(x.say); qs.push(x); } }
  const ord = {ls: 0, wb: 1, pt: 2, km: 3, od: 4}; return qs.slice(0, 10).sort((a, b) => ord[a.k] - ord[b.k]); }
/* v1.194.0 수업 중 겨루기 설정 (RYU 2026-12-19 "1,3,5 해줘"): one kind only (ls 듣고 고르기 · pt 조사 빈칸 · od 문장 조립) or the usual 4/4/2 mix, from one 단원 when the teacher picks one.
   A 단원 has only a few 묶음, so each 묶음 may give more than one question (never the same one twice); a kind that runs short is filled from the other kinds. */
function clsQs(L, all, q, r){ const want = q === "mix" ? [["ls", 4], ["pt", 4], ["od", 2]] : [[q, 10]], gen = {ls: (b, n) => lsQs(b, all, n, r), pt: (b, n) => ptQs(b, n, r), od: (b, n) => odQs(b, n, r)};
  const qs = [], seen = new Set(), key = x => [x.k, x.say || "", x.a || "", x.stem || ""].join("|");
  const fill = (k, need) => { let got = 0; for (let pass = 1; pass <= 4 && got < need; pass++) for (const b of mix(L, r)){ if (got >= need) break; let xs = []; try { xs = gen[k](b, pass) || []; } catch (e) {}
      for (const x of xs){ if (!x.k) x.k = k; const y = key(x); if (seen.has(y)) continue; seen.add(y); qs.push(x); got++; break; } } return got; };
  let short = 0; for (const [k, n] of want) short += n - fill(k, n);
  for (const k of ["ls", "pt", "od"]){ if (short <= 0) break; short -= fill(k, short); }
  return qs.slice(0, 10); }
async function dailyStart(dare){ stopPlay(); clearInterval(tick); const d = today(); let qs; try { qs = await dailyQs(d, !!G.cl[CK(d)], dare ? {a: dare.a, s: dare.s, q: dare.q, g: dare.g, v: dare.v || 1} : null); } catch (e) { qs = []; }
  if (!qs.length){ PERR = 1; page(); return; }
  R = {gid: "day", daily: d, code: "#game", qs, at: 0, sc: 0, right: 0, combo: 0, t0: Date.now(), qt: Date.now(), ans: [], pick: null, tries: 0, kr: {}, fix: dailyQs.last, dare: dare || null}; page(); hear(); }
let PERR = 0;
function dailyDone(){ const d = R.daily, c = G.cl[CK(d)], sec = Math.round((Date.now() - R.t0) / 1000); R.sec = sec;
  if (R.dare){ R.first = false; G.n++; gsave(); if (R.dare.cls && window.JC_CLASS) JC_CLASS.liveDone(R); return; }
  R.first = !c; if (!c){ G.cl[CK(d)] = {s: R.sc, r: R.right, n: R.qs.length, sec, sent: 0, fx: R.fix, kr: R.kr}; if (!G.ch[d]) G.ch[d] = {s: R.sc, r: R.right, n: R.qs.length, sec, el: LG}; } else { c.p = Math.max(c.p || 0, R.sc); }
  G.n++; gsave(); send(); if (window.JC_CLASS) JC_CLASS.ping(1); }   /* v1.192.0: 우리 반 gets today's first score */
const streak = () => { let n = 0; const x = new Date(); if (!G.ch[MINE.day(x)]) x.setDate(x.getDate() - 1); while (G.ch[MINE.day(x)]){ n++; x.setDate(x.getDate() - 1); } return n; };
/* Code.gs ?game=1: sends today's first score once (s=), and reads the boards (today by language, top 10) */
/* the player: 기기 연결 code (linked devices = one player, same key as 나의 순위), else this device */
function pkey(){ const sy = st.get("kolearn-en-sync", null) || {}; return /^[a-z]{2,9}-[a-z]{2,9}-\d{3}$/.test(sy.code || "") ? sy.code : ST.meta().id || ""; }
const local = () => /^(localhost|127\.)/.test(location.hostname);
function send(force){ if (!STATS_URL || !navigator.onLine || bBusy || window.__GAME_DEMO || local()) return;
  if (!force && BOARD && BOARD.dk === today() && Date.now() - BOARD.at < 60e3 && !(G.cl[CK(today())] && !G.cl[CK(today())].sent)) return;
  const id = ST.meta().id, k = pkey();
  const c = G.cl[CK(today())], q = "?game=1&dk=" + today() + "&el=" + LG + "&k=" + encodeURIComponent(k) + "&id=" + encodeURIComponent(id || "") + (c && !c.sent ? "&s=" + c.s + "&r=" + c.r + "&sec=" + c.sec : "");
  bBusy = 1; fetch(STATS_URL + q, {cache: "no-store"}).then(r => r.json()).then(o => { bBusy = 0; if (!o || !o.ok) return; if (c && !c.sent){ c.sent = 1; gsave(); }
    BOARD = Object.assign(o, {at: Date.now(), dk: today()}); st.set(GMK + "board", BOARD); if (GMq()) page(); }).catch(() => { bBusy = 0; }); }
const LNAME = {en: ["영어", "English"], zh: ["중국", "中国"], vi: ["베트남", "Việt Nam"], my: ["미얀마", "Myanmar"], uz: ["우즈베키스탄", "Oʻzbekiston"], bn: ["방글라데시", "Bangladesh"], ne: ["네팔", "Nepal"], mn: ["몽골", "Монгол"], hi: ["인도", "India"], lo: ["라오스", "Laos"]};
const flag = l => `<img class="gfl" src="img/flag/${esc(l)}.svg" alt="" loading="lazy">`;
function dayCard(){ const d = today(), c = G.cl[CK(d)], s = streak();
  if (R && R.dare && R.done) return R.dare.cls && window.JC_CLASS ? JC_CLASS.liveCard(R) : vsCard();
  const dc = DARE && !(R && R.daily === d && !R.done) ? dareCard() : "";
  if (R && R.daily === d && !R.done) return `<div class="gcard2 gmrun g-day">${R.dare && R.dare.cls ? head("수업 중 겨루기", esc(U("Class contest")) + " · " + esc(R.dare.cls.name || "")) : head("오늘의 도전", esc(U("Today's challenge")) + " · " + esc(d.slice(5).replace("-", "/")))}<div class="gmin">${barHTML()}${qHTML()}</div></div>`;
  if (R && R.daily === d && R.done){ const N = R.qs.length;
    return `<div class="gcard2">${head("오늘의 도전", esc(U("Today's challenge")) + " · " + esc(d.slice(5).replace("-", "/")))}<div class="gmend"><img src="img/jey/${R.right >= N * .7 ? "jey" : "byeori"}.webp" alt=""><div class="gme"><div class="gmsc"><b>${NF(R.sc)}</b><span>${R.gid === "ls" && !R.daily ? esc(U("points")) : esc(U("/ {m} points", {m: NF(R.qs.length * 15)}))}</span></div>
      <p class="gmst">${esc(U("{r} of {n} right", {r: R.right, n: N}))} · ${esc(U("{s} s", {s: Math.round((Date.now() - R.t0) / 1000)}))}</p>${brk()}
      <p class="gmmsg">${R.first ? `✓ ${esc(U("This score counts for today's ranking."))}` : esc(U("Practice round: only your first try of the day counts."))}</p>
      <div class="gmeb"><button type="button" class="gmgo" data-gpsub="1">🏆 ${esc(U("See the ranking"))}</button><button type="button" class="gmgo ghost" data-gday="1">↻ ${esc(U("Practice again"))}</button></div>${sendBtn()}</div></div></div>`; }
  return dc + `<div class="gcard2 gdayc">${head("오늘의 도전", esc(U("Today's challenge")) + " · " + esc(d.slice(5).replace("-", "/")), s ? `🔥 ${esc(U("{n} days in a row", {n: s}))}` : "")}<div class="gmhero"><img src="img/jey/jey.webp" alt=""><div>
    <p class="gmlead">${c ? `<b>${esc(U("Done today: {s} points", {s: NF(c.s)}))}</b><br>${esc(U("Come back tomorrow for new questions. You can still practise."))}` : `<b>${esc(U("10 questions from today's menu, picked just for you."))}</b><br>${esc(U("Listening 3 · word building 2 · particles 2 · word chain 1 · sentence building 2. Faster answers get bonus points. Your first try counts for your country."))}`}</p>
    ${PERR ? `<p class="gmhint">${esc(U("Could not load the questions. Check the internet and try again."))}</p>` : ""}
    <button type="button" class="gmgo big" data-gday="1">▶ ${esc(U(c ? "Practice" : "Start the challenge"))}</button>${c && c.fx ? `<button type="button" class="gmgo gdsend" data-gdare="send">📨 ${esc(U("Challenge a friend"))}</button>` : ""}</div></div>
    <ul class="gmrule"><li><span>🎧</span>${esc(U("Listen and pick the meaning"))}</li><li><span>🧩</span>${esc(U("Pick the particle for the blank"))}</li><li><span>🔤</span>${esc(U("Build the word"))}</li><li><span>🔗</span>${esc(U("Word chain"))}</li><li><span>🧱</span>${esc(U("Put the blocks in order"))}</li></ul></div>`; }
function boardCard(){ const B = window.__GAME_DEMO || BOARD, ok = B && B.dk === today();
  if (!ok) return `<div class="gcard2">${head("나라별 대항", esc(U("Countries")) + " · " + esc(U("today")))}<p class="gmempty">${esc(STATS_URL && navigator.onLine ? U("Loading…") : U("Shown when you are online."))}</p></div>`;
  const L = (B.langs || []).slice().sort((a, b) => b[2] - a[2] || b[1] - a[1]), mx = Math.max(1, ...L.map(x => x[2]));
  const rows = L.map((x, i) => `<li class="${x[0] === LG ? "me" : ""}"><span class="rk">${i + 1}</span>${flag(x[0])}<span class="nm"><b class="ko">${esc((LNAME[x[0]] || [x[0]])[0])}</b><small>${esc(U((x[1]) === 1 && LG === "en" ? "{n} player" : "{n} players", {n: x[1]}))}</small></span><span class="gbar"><i style="width:${Math.round(x[2] / mx * 100)}%"></i></span><span class="pt"><b>${NF(Math.round(x[2]))}</b></span></li>`).join("");
  const T = (B.top || []).map(x => `<li class="${x[3] ? "me" : ""}"><span class="rk">${x[0] <= 3 ? ["🥇", "🥈", "🥉"][x[0] - 1] : x[0]}</span>${flag(x[4] || "en")}<span class="nm"><b class="ko">${x[3] || !x[1] ? "나" : esc(x[1])}</b><small class="ko">${esc((LNAME[x[4] || "en"] || [x[4]])[0])}</small></span><span class="pt"><b>${NF(x[2])}</b></span></li>`).join("");
  return `<div class="g2c gmbd"><div class="gcard2">${head("나라별 대항", esc(U("Countries")) + " · " + esc(U("today")), esc(U("average score")))}<ol class="gmlb">${rows || `<li class="none">${esc(U("No one has played yet today. Be the first!"))}</li>`}</ol><p class="gmnote">${esc(U("By explanation language. Average of everyone's first try today."))}</p></div>
    <div class="gcard2">${head("오늘의 순위", esc(U("Top players")) + " · " + esc(U("today")), B.n ? esc(U((B.n) === 1 && LG === "en" ? "{n} player" : "{n} players", {n: B.n})) : "")}<ol class="gmtop">${T || `<li class="none">${esc(U("No one has played yet today. Be the first!"))}</li>`}</ol>${B.me > 10 ? `<p class="gmnote">${esc(U("My rank: {r} of {n}", {r: B.me, n: B.n}))}</p>` : ""}</div></div>`; }
function mineCard(){ const ds = Object.keys(G.ch).sort().reverse().slice(0, 7), s = streak(), bests = Object.entries(G.best).sort((a, b) => b[1].s - a[1].s).slice(0, 8);
  const lessonName = k => { const c = k.split(":")[1], r = IDX[byCode.get(c)]; return r ? r[1] : c; };
  return `<div class="g2c"><div class="gcard2">${head("오늘의 도전 기록", esc(U("My challenge days")), s ? `🔥 ${esc(U("{n} days in a row", {n: s}))}` : "")}<ol class="gmtop">${ds.map(d => `<li><span class="rk sm">${esc(d.slice(5).replace("-", "/"))}</span><span class="nm">${esc(U("{r} of {n} right", {r: G.ch[d].r, n: G.ch[d].n}))}</span><span class="pt"><b>${NF(G.ch[d].s)}</b></span></li>`).join("") || `<li class="none">${esc(U("Play today's challenge to start your record."))}</li>`}</ol></div>
    <div class="gcard2">${head("묶음 게임 최고 점수", esc(U("Best scores in lessons")))}<ol class="gmtop">${bests.map(([k, o]) => { const g = GAMES.find(x => x.id === k.split(":")[0]); return `<li><span class="rk sm" aria-hidden="true">${g ? g.em : ""}</span><span class="nm"><b class="ko">${esc(lessonName(k))}</b><small class="ko">${esc(g ? g.ko : "")}</small></span><span class="pt"><b>${NF(o.s)}</b></span></li>`; }).join("") || `<li class="none">${esc(U("Open a lesson and press 게임 next to 퀴즈."))}</li>`}</ol></div></div>`; }
function page(){ const v = $("view"); if (!v || !GMq()) return;
  v.innerHTML = `<div id="gmp" class="gm">${PSUB === 1 ? boardCard() : PSUB === 2 ? (R && R.dare && R.dare.cls ? dayCard() : window.JC_CLASS ? JC_CLASS.html() : "") : PSUB === 3 ? mineCard() : PSUB === 4 ? xwCard() : PSUB === 5 ? mmCard() : PSUB === 6 ? hgCard() : PSUB === 7 ? spCard() : PSUB === 8 ? wbCard() : PSUB === 9 ? bgCard() : PSUB === 10 ? kmCard() : PSUB === 11 ? rpCard() : dayCard() + (R && R.daily && !R.done ? "" : boardCard())}</div>`; }
function pageRender(){ H.classList.add("gmon"); H.classList.remove("qon"); try { rvOff(); } catch (e) {} const cr = $("ctlrep"); if (cr) cr.hidden = true;
  if (R && !R.daily){ clearInterval(tick); R = null; } page(); send(); try { bootDone(); } catch (e) {} }
const _dg = drawGroups; drawGroups = function(){ _dg(); const g = $("groups"); if (!g) return; const on = GMq();
  if (!g.querySelector(".gmtab")){ const t = `<button class="group gmtab" type="button" data-gmtab="1" aria-pressed="false"><span class="gn ko">게임마당</span></button>`, a = g.querySelector(".gdtab") || g.querySelector('[data-g="TP"]'); if (a) a.insertAdjacentHTML("afterend", t); else g.insertAdjacentHTML("beforeend", t); }
  g.querySelectorAll(".group").forEach(b => { if (b.classList.contains("gmtab")) b.setAttribute("aria-pressed", String(on)); else if (on) b.setAttribute("aria-pressed", "false"); });
  if (on) showIn(g.querySelector(".gmtab")); };
/* PSUB ids stay the same (links, 우리 반 code use them); v1.197.0 (RYU 2026-12-20 "소메뉴 순서도 생각해 줘"): shown as 겨루기 → games from easy to hard → 내 기록 last; v1.197.1 (RYU "게임 456을 앞으로"): the four games first (easy → hard), then 겨루기, 내 기록 last. Entering 게임마당 still opens 오늘의 도전 */
const GMSUB = ["오늘의 도전", "나라별 대항", "우리 반", "내 기록", "낱말 퍼즐", "짝 맞추기", "한글 조립", "속도전", "단어 조립", "듣고 빙고", "끝말잇기", "따라 말하기"], GMORD = [6, 8, 5, 9, 7, 10, 4, 11, 0, 1, 2, 3];
const _ds = drawSubs; drawSubs = function(){ if (!GMq()) return _ds();
  $("subs").innerHTML = GMORD.map((i, n) => `<button class="sub" role="tab" type="button" data-gpsub="${i}" aria-selected="${i === PSUB}"><span class="code">${String(n + 1).padStart(2, "0")}</span><span class="name ko">${GMSUB[i]}</span></button>`).join("");
  const si = $("sinfo"); if (si) si.replaceChildren(); };
function closeNow(){ if (!GMq()) return; try { history.replaceState(null, "", "#" + S.code); } catch (e) {} H.classList.remove("gmon"); clearInterval(tick); if (R && R.daily) R = null; drawAll(); drawMine(); }

/* RYU 2026-12-18 "폰 패드 pc에서 가급적 문제는 스크롤 없이": iPad / PC — when the question card does not fit below the page top, it slides up under the menu band
   (the phone already does this with JC_toBox). Only downward. */
const fitRun = () => setTimeout(() => { if (innerWidth <= 759) return; const el = document.querySelector("#view .gmrun"); if (!el) return;
  const r = el.getBoundingClientRect(), dk = document.querySelector("#dock .dkbar"), bot = dk && dk.getBoundingClientRect().top < innerHeight ? dk.getBoundingClientRect().top - 8 : innerHeight - 8;
  if (r.bottom <= bot) return; const y = r.top + scrollY - 76; if (y > scrollY + 20) scrollTo({top: y, behavior: "smooth"}); }, 120);
/* RYU 2026-12-18 "설정하기 버튼을 누르면 자동으로 오늘 묶음으로 이동": only dock buttons that need a lesson (⌂, 🔍, ▶ lesson, ▶▶ all, play/speed…) leave this page;
   ⚙ settings, the install button and the dock size buttons keep it. */
const dockLeaves = el => { const b = el.closest && el.closest("#dock button"); return !!b && !b.closest(".dkset,.dkkey,.dkinst,.dkmin,.dkmx"); };
/* ---- 친구 도전 링크 (RYU 2026-12-18 "시안 만들어줘" → "진행해"): after 오늘의 도전 a learner sends a link; the friend plays the very same 10 questions
   (menu + seed in the link) and sees both scores side by side. No server, no sign-in: the link holds [1, menu, seed, score, seconds, questions,
   right per type ls/pt/od, name (optional, typed by the sender), explanation language, date]. A dare round is practice: never counts for the ranking. */
const DNK = GMK + "-dname", DSK = GMK + "-dare";
const b64e = o => btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const b64d = t => JSON.parse(decodeURIComponent(escape(atob(t.replace(/-/g, "+").replace(/_/g, "/")))));
let DARE = null; try { DARE = JSON.parse(sessionStorage.getItem(DSK) || "null"); } catch (e) {}
function dareRead(){ const m = /^#dare\/([A-Za-z0-9_-]{8,900})$/.exec(location.hash); if (!m) return false; let D = null;
  try { const x = b64d(m[1]); if (Array.isArray(x) && x[0] === 1 && DAREAS.includes(x[1]) && /^jc(game|prac)\|[\w|.-]{1,60}$/.test(x[2]))
    D = {a: x[1], s: x[2], sc: Math.max(0, +x[3] || 0), sec: Math.max(0, +x[4] || 0), n: Math.max(1, +x[5] || 10), k: [+x[6] || 0, +x[7] || 0, +x[8] || 0, +x[12] || 0, +x[13] || 0], v: +x[14] || 1, nm: String(x[9] || "").replace(/[<>]/g, "").slice(0, 16), el: /^[a-z]{2}$/.test(x[10]) ? x[10] : "en", d: /^\d{4}-\d\d-\d\d$/.test(x[11]) ? x[11] : ""}; } catch (e) {}
  if (D){ DARE = D; try { sessionStorage.setItem(DSK, JSON.stringify(D)); } catch (e) {} if (R && R.dare) R = null; PSUB = 0; }
  try { ST.log("dare", "open", D ? 1 : 0); } catch (e) {}
  return true; }
/* opened from a link: show the game page in place of #dare/… (before the app routes) */
if (dareRead()) try { history.replaceState(null, "", "#game"); } catch (e) {}
addEventListener("hashchange", () => { if (dareRead()) location.replace("#game"); }, true);
const dname = () => String(st.get(DNK, "") || "");
function dareCard(){ const D = DARE, nm = D.nm || U("A friend");
  return `<div class="gcard2 gdare">${head("도전장이 왔어요!", esc(U("A friend challenged you")))}<div class="gdbd"><span class="gdav">${flag(D.el)}</span><span class="gdnm"><b>${esc(nm)}</b><small>${esc((LNAME[D.el] || [D.el, D.el])[1])}${D.d ? " · " + esc(D.d.slice(5).replace("-", "/")) : ""}</small></span><span class="gdsc"><b>${NF(D.sc)}</b> / ${NF(D.n * 15)}</span></div>
    <p class="gdtx">${esc(U("The same {n} questions {name} played. Can you beat the score?", {n: D.n, name: nm}))}</p>
    <button type="button" class="gmgo big gdy" data-gdare="go">▶ ${esc(U("Accept the challenge"))}</button><p class="gmnote">${esc(U("A friend's challenge is practice: it does not count for today's ranking."))}</p></div>`; }
function vsCard(){ const D = R.dare, me = R.sc, th = D.sc, nm = D.nm || U("A friend"), win = me > th, tie = me === th, kr = R.kr || {};
  const n = k => R.qs.filter(q => q.k === k).length, cl = (a, b) => a > b ? ` class="bt"` : "";
  const row = (i, k, em, ko) => n(k) ? `<li><span${cl(kr[k] || 0, D.k[i])}>${kr[k] || 0}/${n(k)}</span><span class="ko">${em} ${ko}</span><span${cl(D.k[i], kr[k] || 0)}>${D.k[i]}/${n(k)}</span></li>` : "";
  return `<div class="gcard2 gdare">${head("도전 결과", esc(U("{name} vs me · same {n} questions", {name: nm, n: R.qs.length})))}
    <div class="gvs"><div class="gvp${win ? " win" : ""}"><span class="gdav">🙂</span><b class="ko">나</b><span class="s">${NF(me)}</span></div><span class="x">VS</span><div class="gvp${!win && !tie ? " win" : ""}"><span class="gdav">${flag(D.el)}</span><b>${esc(nm)}</b><span class="s">${NF(th)}</span></div></div>
    <ul class="gvcmp">${row(0, "ls", "🎧", "듣고 고르기")}${row(1, "pt", "🧩", "조사 빈칸")}${row(2, "od", "🧱", "문장 조립")}${row(3, "wb", "🔤", "단어 조립")}${row(4, "km", "🔗", "끝말잇기")}${D.sec ? `<li><span${cl(D.sec, R.sec)}>${esc(U("{s} s", {s: R.sec}))}</span><span class="ko">⏱ 걸린 시간</span><span${cl(R.sec, D.sec)}>${esc(U("{s} s", {s: D.sec}))}</span></li>` : ""}</ul>
    <p class="gvmsg"><b class="ko">${win ? "이겼어요! 🎉" : tie ? "비겼어요!" : "아쉬워요!"}</b><small>${esc(win ? U("{p} points ahead of {name}", {p: me - th, name: nm}) : tie ? U("The same score as {name}", {name: nm}) : U("{p} points behind {name}. Try again!", {p: th - me, name: nm}))}</small></p>
    <div class="gmeb"><button type="button" class="gmgo gdy" data-gdare="send">↩ ${esc(U("Send my result to {name}", {name: nm}))}</button><button type="button" class="gmgo ghost" data-gdare="go">↻ ${esc(U("Try again"))}</button></div></div>`; }
const sendBtn = () => R && R.fix && !R.dare ? `<button type="button" class="gmgo gdsend" data-gdare="send">📨 ${esc(U("Challenge a friend"))}</button>` : "";
/* what goes in the link: the round on screen, else today's first try */
function dareData(){ if (R && R.done && R.fix) return {fx: R.fix, s: R.sc, sec: R.sec || 0, n: R.qs.length, kr: R.kr || {}};
  const c = G.cl[CK(today())]; return c && c.fx ? {fx: c.fx, s: c.s, sec: c.sec || 0, n: c.n, kr: c.kr || {}} : null; }
const dareUrl = (o, nm) => location.origin + location.pathname + "#dare/" + b64e([1, o.fx.a, o.fx.s, o.s, o.sec, o.n, o.kr.ls || 0, o.kr.pt || 0, o.kr.od || 0, nm, LG, today(), o.kr.wb || 0, o.kr.km || 0, o.fx.v || 1]);
const dareText = (o, nm) => `📨 JeyCampus 오늘의 도전\n${nm ? nm + " 님 " : ""}${o.s}점! 같은 ${o.n}문제로 이겨 보세요.\n${U("Can you beat my score in today's Korean challenge?")}`;
function dareSheet(){ const o = dareData(); if (!o) return; const nm = dname(); let ov = $("gdsh"); if (ov) ov.remove();
  ov = document.createElement("div"); ov.id = "gdsh"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); H.classList.add("gdshon");
  ov.innerHTML = `<div class="bg" data-gdare="x"></div><div class="cd">${head("도전장 보내기", esc(U("Challenge a friend")))}<button type="button" class="gdx" data-gdare="x" aria-label="${esc(U("Close"))}">✕</button>
    <div class="gdtk"><img src="img/jey/jey.webp" alt=""><span class="t1">📨 JEYCAMPUS 오늘의 도전 · ${esc(today().slice(5).replace("-", "/"))}</span><span class="t2 ko"><span class="nmv">${esc(nm ? nm + " 님" : "제 점수는")}</span> <em>${NF(o.s)}점</em>! 이겨 보세요</span><span class="t3">${esc(U("The same {n} questions · about 3 minutes", {n: o.n}))}</span></div>
    <label class="gdname"><span>${esc(U("Your name on the card (optional)"))}</span><input type="text" maxlength="16" autocomplete="nickname" value="${esc(nm)}" placeholder="${esc(U("e.g. Minh"))}"></label>
    <div class="gdlnk"><span aria-hidden="true">🔗</span><b></b></div>
    <div class="gdbt">${navigator.share ? `<button type="button" class="gmgo gdy" data-gdare="share">📤 ${esc(U("Share"))}</button>` : ""}<button type="button" class="gmgo${navigator.share ? " ghost" : " gdy"}" data-gdare="copy">📋 ${esc(U("Copy link"))}</button></div>
    <p class="gmnote">${esc(U("No sign-in. The link holds only the questions, your score and the name above."))}</p></div>`;
  document.body.appendChild(ov); const inp = ov.querySelector("input"), upd = () => { const v = inp.value.replace(/[<>]/g, "").trim().slice(0, 16); ov.querySelector(".gdlnk b").textContent = dareUrl(o, v).replace(/^https?:\/\//, ""); ov.querySelector(".nmv").textContent = v ? v + " 님" : "제 점수는"; return v; };
  inp.addEventListener("input", upd); upd(); ov._o = o; ov._nm = () => { const v = upd(); st.set(DNK, v); return v; }; try { ST.log("dare", "sheet", o.s); } catch (e) {} }
function dareClose(){ const ov = $("gdsh"); if (ov) ov.remove(); H.classList.remove("gdshon"); }
async function dareClick(k){
  if (k === "go"){ if (!DARE) return; R = null; PERR = 0; await dailyStart(DARE); if (window.JC_toBox) JC_toBox(".gmrun"); fitRun(); return; }
  if (k === "send") return dareSheet();
  if (k === "x") return dareClose();
  const ov = $("gdsh"); if (!ov) return; const nm = ov._nm(), o = ov._o, url = dareUrl(o, nm), txt = dareText(o, nm), b = ov.querySelector(`[data-gdare="${k}"]`);
  if (k === "share"){ try { await navigator.share({title: "JeyCampus 오늘의 도전", text: txt, url}); try { ST.log("dare", "share", o.s); } catch (e) {} dareClose(); } catch (e) {} return; }
  if (k === "copy"){ let ok = false; try { await navigator.clipboard.writeText(txt + "\n" + url); ok = true; } catch (e) {
      const ta = document.createElement("textarea"); ta.value = txt + "\n" + url; document.body.appendChild(ta); ta.select(); try { ok = document.execCommand("copy"); } catch (e2) {} ta.remove(); }
    if (b) b.textContent = ok ? "✓ " + U("Copied") : U("Could not copy. Select the link and copy it."); try { ST.log("dare", "copy", o.s); } catch (e) {} }
}
document.addEventListener("keydown", e => { if (e.key === "Escape" && $("gdsh")){ e.preventDefault(); e.stopImmediatePropagation(); dareClose(); } }, true);
/* ---- 낱말 퍼즐 (crossword), v1.196.0 (RYU 2026-12-19 "게임마당에 크로스워드 퍼즐 만들어 줄래. 시안줘"): 게임마당 5th sub.
   One cell = one Hangul syllable (as Korean crosswords do). RYU 2026-12-19 "풀 때마다 달라지면 좋겠음 … 난이도 · 문제 영역 선택": a new random puzzle
   every time, from the menu the learner picks (or all), at the level they pick (XLV: words, syllables, decoy tiles, 🔊 hint). Clue = meaning in the explanation language + 🔊. No Korean keyboard needed: the selected word's
   syllables (+ 4 decoys) come up as tiles to tap. Right word → green + its sound. 💡 shows one syllable (−3 points). */
const XN = 9;
let XW = null, XO = Object.assign({lv: 1, a: "all"}, st.get(GMK + "-xw", {}));
/* chosen chip = class xon + aria-current (not .on / aria-pressed: fam.css gives those a light text in the dark theme, unreadable on the light chosen fill) */
const XLV = [{ko: "쉬움", en: "Easy", n: 5, mx: 3, tiles: 8, say: 0, sm: "🔊 ✓"}, {ko: "보통", en: "Normal", n: 7, mx: 4, tiles: 10, say: 2, sm: "🔊 −2"}, {ko: "어려움", en: "Hard", n: 10, mx: 4, tiles: 12, say: -1, sm: "🔊 ✕"}];
const XAREAS = ["K2", "K7", "K4", "K5", "K3", "K6", "TP"];
function xwBuild(pool, r, maxW, mxs){ const cand = mix(pool.filter(w => new RegExp("^[가-힣]{2," + (mxs || 4) + "}$").test(w.ko) && hasK(w.ko) && w.lo.length <= 46), r);
  let best = null;
  for (let t = 0; t < 14; t++){ const g = {}, P = [], used = new Set(), at = (x, y) => g[x + "," + y];
    const fits = (w, x, y, d) => { const s = [...w.ko], dx = d ? 0 : 1, dy = d ? 1 : 0; let hit = 0;
      if (at(x - dx, y - dy) || at(x + dx * s.length, y + dy * s.length)) return -1;
      for (let i = 0; i < s.length; i++){ const cx = x + dx * i, cy = y + dy * i, c = at(cx, cy);
        if (c){ if (c.s !== s[i] || c[d ? "d" : "a"]) return -1; hit++; }
        else if (at(cx + dy, cy + dx) || at(cx - dy, cy - dx)) return -1; }
      const xs = Object.keys(g).map(k => +k.split(",")[0]).concat([x, x + dx * (s.length - 1)]), ys = Object.keys(g).map(k => +k.split(",")[1]).concat([y, y + dy * (s.length - 1)]);
      if (Math.max(...xs) - Math.min(...xs) >= XN || Math.max(...ys) - Math.min(...ys) >= XN) return -1; return hit; };
    const put = (w, x, y, d) => { [...w.ko].forEach((s, i) => { const k = (x + (d ? 0 : i)) + "," + (y + (d ? i : 0)); g[k] = g[k] || {s}; g[k][d ? "d" : "a"] = 1; }); P.push({w, x, y, d}); used.add(w.ko); };
    const L = mix(cand, r), first = L.find(w => syl(w.ko) >= 3) || L[0]; if (!first) return null; put(first, 0, 0, 0);
    for (let k = 0; k < 400 && P.length < maxW; k++){ let pick = null;
      for (const w of L){ if (used.has(w.ko)) continue; const s = [...w.ko];
        for (const key in g){ const [gx, gy] = key.split(",").map(Number), c = g[key]; if (c.a && c.d) continue;
          s.forEach((ch, i) => { if (ch !== c.s) return; const d = c.a ? 1 : 0, x = gx - (d ? 0 : i), y = gy - (d ? i : 0), h = fits(w, x, y, d); if (h > 0 && (!pick || h + r() * .5 > pick.h)) pick = {w, x, y, d, h: h + r() * .5}; }); }
        if (pick && pick.h >= 2) break; }
      if (!pick) break; put(pick.w, pick.x, pick.y, pick.d); }
    if (!best || P.length > best.P.length) best = {g, P}; if (P.length >= maxW) break; }
  if (!best || best.P.length < 4) return null;
  const xs = Object.keys(best.g).map(k => +k.split(",")[0]), ys = Object.keys(best.g).map(k => +k.split(",")[1]), x0 = Math.min(...xs), y0 = Math.min(...ys);
  const W = best.P.map(p => ({ko: p.w.ko, pr: p.w.pr, lo: p.w.lo, x: p.x - x0, y: p.y - y0, d: p.d}));
  const starts = [...new Set(W.map(w => w.y * 100 + w.x))].sort((a, b) => a - b); W.forEach(w => { w.n = starts.indexOf(w.y * 100 + w.x) + 1; });
  W.sort((a, b) => a.d - b.d || a.n - b.n);
  const cells = {}; W.forEach((w, i) => [...w.ko].forEach((s, j) => { const k = (w.x + (w.d ? 0 : j)) + "," + (w.y + (w.d ? j : 0)); (cells[k] = cells[k] || {s, w: []}).w.push(i); }));
  const decoy = mix([...new Set(pool.flatMap(w => [...w.ko.replace(/[^가-힣]/g, "")]))], r);
  return {W, cells, cw: Math.max(...xs) - x0 + 1, ch: Math.max(...ys) - y0 + 1, decoy}; }
let XERR = 0;
const xwTerms = b => { const o = [], re = /<span class="ko">([^<]+)<\/span>\s*(?:<span class="r">([^<]*)<\/span>)?\s*<span class="m">([^<]+)<\/span>/g, un = t => t.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'"); let m;
  while ((m = re.exec(b.info || ""))) o.push({ko: m[1].trim(), pr: m[2] || "", lo: un(m[3].trim())}); return o; };
async function xwStart(){ const lv = XLV[XO.lv], a = XO.a === "all" ? XAREAS[Math.floor(Math.random() * XAREAS.length)] : XO.a;
  XERR = 0; try { await loadArea(a); } catch (e) { XERR = 1; return page(); }
  /* RYU 2026-12-20 "TOPIK을 선택하면 start가 안 됨": TOPIK lessons are pages (b.info) with no word list, so the pool was empty. Their Words boxes (.terms: Korean + meaning) are the words. */
  const L = (cache.get(a) || []).filter(b => !isRv(b) && !/-99$/.test(b.code)), pool = L.flatMap(b => b.info ? xwTerms(b) : words(b)), nW = Math.min(lv.n, innerWidth <= 759 ? 9 : 10); let pz = null;
  for (let t = 0; t < 6 && !(pz && pz.W.length >= nW); t++){ const z = xwBuild(pool, Math.random, nW, t < 4 ? lv.mx : 4); if (z && (!pz || z.W.length > pz.W.length)) pz = z; }   // a few tries, the fullest grid wins; never a dead Start button
  if (!pz){ XERR = 1; return page(); } XW = Object.assign(pz, {a, lv, ts: {}, fill: {}, ok: new Set(), gv: new Set(), hint: 0, cur: 0, t0: Date.now(), done: 0}); XW.tiles = xwTiles(); page(); }
const aName = a => (AREAS.find(x => x[0] === a) || [a, a, a]);
/* RYU 2026-12-19 "글자 타일이 몇 개 안 되면 너무 힌트가 큰 것이 아닌가": a fixed number of tiles per level (8 / 10 / 12) and decoys that look or sound like
   the answer's own syllables (ㄱ·ㅋ·ㄲ, ㅏ·ㅓ, ㅗ·ㅜ, ㅐ·ㅔ …, with or without the final consonant), so the spelling has to be known; the rest from the menu's words. */
const XCH = [[0, 15, 1], [3, 16, 4], [7, 17, 8], [12, 14, 13], [9, 10], [2, 5], [6, 11], [11, 18]], XJU = [[0, 4], [8, 13], [1, 5], [2, 6], [12, 17], [18, 20], [9, 10, 15], [3, 7], [0, 2], [4, 6], [8, 12], [13, 17]], XJO = [0, 4, 8, 21, 1, 16];
function xwLike(ch){ const c = ch.charCodeAt(0) - 0xAC00; if (c < 0 || c > 11171) return []; const a = Math.floor(c / 588), b = Math.floor(c % 588 / 28), z = c % 28, o = [], mk = (x, y, w) => { const t = String.fromCharCode(0xAC00 + x * 588 + y * 28 + w); if (t !== ch && !o.includes(t)) o.push(t); };
  XCH.forEach(g => { if (g.includes(a)) g.forEach(x => mk(x, b, z)); }); XJU.forEach(g => { if (g.includes(b)) g.forEach(y => mk(a, y, z)); }); XJO.forEach(w => { if (w !== z && (z === 0 || w === 0 || XJO.indexOf(z) > 0)) mk(a, b, w); }); return o; }
/* RYU 2026-12-19 "칸마다 다른 글자를 주는 것은 어때": the tiles are for ONE box, the next empty box of the word (XW.at): its syllable + look-alikes of it + others.
   Each box keeps its own set (XW.ts), so Erase brings the same tiles back. The word is checked when its last box is filled. */
/* RYU 2026-12-20 (iPhone) "글자를 선택할 때마다 화면이 위로 스크롤 … 가능한 한 화면은 정지 상태": while a puzzle is on, a tap redraws only the grid, the side
   (clue · tiles · list) and the score in place, and the page stays where it was. */
function xwDraw(){ const old = document.querySelector("#gmp .xw"), y = scrollY; if (!old || !XW || XW.done) return page();
  const t = document.createElement("div"); t.innerHTML = xwCard(); let ok = 1;
  [".gmh .side", ".xwg", ".xwside"].forEach(q => { const a = old.querySelector(q), b = t.querySelector(q); if (a && b) a.innerHTML = b.innerHTML; else ok = 0; });
  if (!ok) page(); const back = () => { if (Math.abs(scrollY - y) > 1) scrollTo(0, y); }; back(); requestAnimationFrame(back); }
const xwAt = () => xwKeys(XW.cur).find(k => !XW.fill[k] && !xwLocked(k));
function xwTiles(){ const k = xwAt(); XW.at = k; if (!k) return []; const id = XW.cur + ":" + k; if (XW.ts[id]) return XW.ts[id];
  const c = XW.cells[k].s, out = [c], want = XW.lv.tiles, real = new Set(XW.decoy), like = mix(xwLike(c).filter(x => real.has(x)), Math.random) /* only syllables that the menu's own words use: no odd-looking decoys */, dec = mix(XW.decoy.filter(s => s !== c), Math.random), nl = Math.ceil((want - 1) * .6);
  for (const s of like){ if (out.length > nl) break; if (!out.includes(s)) out.push(s); }
  for (const s of dec){ if (out.length >= want) break; if (!out.includes(s)) out.push(s); }
  return XW.ts[id] = mix(out, Math.random).map(s => ({s, u: 0})); }
const xwKeys = i => { const w = XW.W[i]; return [...w.ko].map((_, j) => (w.x + (w.d ? 0 : j)) + "," + (w.y + (w.d ? j : 0))); };
const xwLocked = k => XW.cells[k].w.some(i => XW.ok.has(i));
function xwSel(i){ XW.cur = i; XW.tiles = xwTiles(); XW.bad = 0; xwDraw(); }
function xwTap(ti){ const t = XW.tiles[ti]; if (!t) return; const ks = xwKeys(XW.cur), k = xwAt(); if (!k) return;
  XW.fill[k] = {s: t.s}; XW.bad = 0;
  if (ks.every(k => XW.fill[k] || xwLocked(k))){ const w = XW.W[XW.cur];
    if (ks.every((k, j) => (XW.fill[k] ? XW.fill[k].s : XW.cells[k].s) === [...w.ko][j])){ XW.ok.add(XW.cur); ks.forEach(k => { XW.fill[k] = {s: XW.cells[k].s, lock: 1}; }); stopPlay(); say(++P.tok, w.ko);
      return xwNext(); }
    else return xwGive(); }   /* RYU 2026-12-19: one marking per word. Wrong = the answer opens in red and the word is over (no second try) */
  XW.tiles = xwTiles(); xwDraw(); }
/* RYU 2026-12-19 "풀지 못하는 문제는 답을 요구하면 색을 달리해서 틀린 문제 표시를 하면서 펼쳐져서 다음 문제를": 정답 보기 = the word opens in red, counts 0, on to the next */
function xwNext(){ XW.W.forEach((_, i) => { if (!XW.ok.has(i) && xwKeys(i).every(xwLocked)) XW.ok.add(i); });   // a word whose boxes were all opened by crossing words is done
  if (XW.ok.size === XW.W.length){ XW.done = 1; XW.sec = Math.round((Date.now() - XW.t0) / 1000); return xwDraw(); }
  const nx = XW.W.findIndex((_, i) => i > XW.cur && !XW.ok.has(i)); XW.cur = nx >= 0 ? nx : XW.W.findIndex((_, i) => !XW.ok.has(i)); XW.tiles = xwTiles(); XW.bad = 0; xwDraw(); }
function xwGive(){ const w = XW.W[XW.cur]; XW.ok.add(XW.cur); XW.gv.add(XW.cur); xwKeys(XW.cur).forEach(k => { XW.fill[k] = {s: XW.cells[k].s, lock: 1}; }); stopPlay(); say(++P.tok, w.ko); xwNext(); }
function xwBack(){ const ks = xwKeys(XW.cur).filter(k => XW.fill[k] && !XW.fill[k].lock); const k = ks.pop(); if (!k) return; delete XW.fill[k]; XW.tiles = xwTiles(); xwDraw(); }
function xwHint(){ const k = xwAt(); if (!k) return; XW.fill[k] = {s: XW.cells[k].s, lock: 1, h: 1}; XW.hint++; const ks = xwKeys(XW.cur), w = XW.W[XW.cur];
  if (ks.every(k => XW.fill[k] || xwLocked(k))){ if (ks.every((k, j) => (XW.fill[k] ? XW.fill[k].s : XW.cells[k].s) === [...w.ko][j])){ XW.ok.add(XW.cur); ks.forEach(k => { XW.fill[k] = {s: XW.cells[k].s, lock: 1}; }); stopPlay(); say(++P.tok, w.ko); return xwNext(); }
    return xwGive(); }
  XW.tiles = xwTiles(); xwDraw(); }
function xwCard(){ const d = today();
  if (!XW) return `<div class="gcard2">${head("낱말 퍼즐", esc(U("Crossword")))}<div class="gmhero"><img src="img/jey/jey.webp" alt=""><div>
    <p class="gmlead"><b>${esc(U("Fill the grid with Korean words. A new puzzle every time."))}</b><br>${esc(U("Each box gets its own tiles: tap the right syllable, box by box. No Korean keyboard needed."))}</p></div></div>
    <div class="xwopt"><h4><span class="ko">난이도</span> ${esc(U("Level"))}</h4><div class="xwchips">${XLV.map((l, i) => `<button type="button" class="xwchip lv${i === XO.lv ? " xon" : ""}" data-xwlv="${i}"${i === XO.lv ? ' aria-current="true"' : ""}><b class="ko">${l.ko}</b><small>${esc(U(l.en))}</small></button>`).join("")}</div><p class="xwlvd">${esc(U("{n} words · {t} tiles per box", {n: XLV[XO.lv].n, t: XLV[XO.lv].tiles}))} · ${XLV[XO.lv].sm}</p>
    <h4><span class="ko">문제 영역</span> ${esc(U("Words from"))}</h4><div class="xwchips">${["all"].concat(XAREAS).map(a => `<button type="button" class="xwchip${a === XO.a ? " xon" : ""}" data-xwa="${a}"${a === XO.a ? ' aria-current="true"' : ""}><b class="ko">${a === "all" ? "전체" : esc(aName(a)[1])}</b><small>${esc(U(a === "all" ? "All menus" : aName(a)[2]))}</small></button>`).join("")}</div>
    ${XERR ? `<p class="gmhint">${esc(U("Could not load the questions. Check the internet and try again."))}</p>` : ""}<button type="button" class="gmgo big" data-xw="new">▶ ${esc(U("Start a puzzle"))}</button></div>
    <ul class="gmrule"><li><span>🧩</span>${esc(U("One box = one syllable"))}</li><li><span>🔊</span>${esc(U("Hear the word when you get it right"))}</li><li><span>💡</span>${esc(U("Stuck? A hint shows one syllable"))}</li></ul></div>`;
  const N = XW.W.length, R1 = XW.ok.size - XW.gv.size, sc = Math.max(0, R1 * 10 - XW.hint * 3 - (XW.said || 0) * XW.lv.say);
  if (XW.done) return `<div class="gcard2">${head("낱말 퍼즐", esc(U("Crossword")))}<div class="gmend"><img src="img/jey/jey.webp" alt=""><div class="gme"><div class="gmsc"><b>${NF(sc)}</b><span>${esc(U("/ {m} points", {m: NF(N * 10)}))}</span></div>
    <p class="gmmsg"><b class="ko">퍼즐 완성!</b> ${esc(U("Puzzle complete!"))}</p><p class="gmst">${esc(U("{r} of {n} right", {r: R1, n: N}))} · ${esc(U("{s} s", {s: XW.sec}))}${XW.hint ? " · 💡 " + XW.hint : ""}</p>
    <div class="xwlist done">${XW.W.map((w, i) => `<span class="ko${XW.gv.has(i) ? " gv" : ""}" data-xwsay="${esc(w.ko)}" role="button">🔊 ${esc(w.ko)}</span>`).join("")}</div>
    <div class="gmeb"><button type="button" class="gmgo" data-xw="new">↻ ${esc(U("New puzzle"))}</button><button type="button" class="gmgo ghost" data-xw="quit">${esc(U("Change level or menu"))}</button></div></div></div>${xwGrid()}</div>`;
  const w = XW.W[XW.cur];
  return `<div class="gcard2 gmrun xw">${head("낱말 퍼즐", esc(U("Crossword")) + " · " + XW.lv.ko + " · " + esc(aName(XW.a)[1]), `<b>${XW.ok.size}</b>/${N} · ${esc(U("Score"))} <b>${NF(sc)}</b>`)}
    <div class="xwbody">${xwGrid()}<div class="xwside">
      <div class="xwclue${XW.bad ? " shake" : ""}"><span class="xwn">${w.n} ${w.d ? "세로 ↓" : "가로 →"}</span><span class="xwm">${esc(w.lo)}</span><span class="xwlen">${esc(U("Box {i} of {n}", {i: Math.max(1, xwKeys(XW.cur).indexOf(XW.at) + 1), n: [...w.ko].length}))}</span>${XW.lv.say >= 0 ? `<button type="button" class="xwsay" data-xw="say" aria-label="Listen">${spkSvg}${XW.lv.say ? `<small>−${XW.lv.say}</small>` : ""}</button>` : ""}</div>
      ${XW.bad ? `<p class="gmhint">${esc(U("Not quite. Try again."))}</p>` : ""}
      <div class="xwtiles">${XW.tiles.map((t, i) => `<button type="button" class="gblk ko" data-xwt="${i}">${esc(t.s)}</button>`).join("")}</div>
      <div class="xwact"><button type="button" class="gmgo ghost" data-xw="back">⌫ ${esc(U("Erase"))}</button><button type="button" class="gmgo ghost" data-xw="hint">💡 ${esc(U("Hint"))} <small>−3</small></button><button type="button" class="gmgo ghost xwgive" data-xw="give">👁 ${esc(U("Show answer"))}</button><button type="button" class="gmx" data-xw="quit" aria-label="Stop">✕</button></div>
      <div class="xwcl">${[0, 1].map(dd => `<div><h4><span class="ko">${dd ? "세로" : "가로"}</span> ${esc(U(dd ? "Down" : "Across"))}</h4><ol>${XW.W.map((x, i) => x.d !== dd ? "" : `<li class="${i === XW.cur ? "on" : ""}${XW.ok.has(i) ? (XW.gv.has(i) ? " gv" : " ok") : ""}" data-xws="${i}" role="button"><b>${x.n}</b><span>${XW.ok.has(i) ? `<span class="ko">${XW.gv.has(i) ? "✕ " : "✓ "}${esc(x.ko)}</span> · ` : ""}${esc(x.lo)}</span></li>`).join("")}</ol></div>`).join("")}</div>
    </div></div></div>`; }
function xwGrid(){ const on = new Set(XW.done ? [] : xwKeys(XW.cur)), nums = {}; XW.W.forEach(w => { nums[w.x + "," + w.y] = w.n; });
  let h = `<div class="xwg" style="--cw:${XW.cw};--ch:${XW.ch}">`;
  for (let y = 0; y < XW.ch; y++) for (let x = 0; x < XW.cw; x++){ const k = x + "," + y, c = XW.cells[k];
    if (!c){ h += `<i></i>`; continue; } const f = XW.fill[k], ok = xwLocked(k) || XW.done, gv = c.w.some(i => XW.gv.has(i)) && !c.w.some(i => XW.ok.has(i) && !XW.gv.has(i));
    h += `<button type="button" class="xc${on.has(k) ? " on" : ""}${!XW.done && k === XW.at ? " cur" : ""}${ok ? (gv ? " gv" : " ok") : ""}${f && f.h ? " hint" : ""}" data-xwc="${k}">${nums[k] ? `<em>${nums[k]}</em>` : ""}<span class="ko">${ok ? esc(c.s) : f ? esc(f.s) : ""}</span></button>`; }
  return h + `</div>`; }
document.addEventListener("click", e => { const t = e.target.closest && e.target.closest("[data-xwlv],[data-xwa],[data-xw],[data-xwt],[data-xwc],[data-xws],[data-xwsay]"); if (!t || !GMq()) return;
  e.preventDefault(); e.stopPropagation(); const d = t.dataset;
  if (d.xwlv != null || d.xwa){ if (d.xwlv != null) XO.lv = +d.xwlv; else XO.a = d.xwa; st.set(GMK + "-xw", XO); const y = scrollY; page(); if (scrollY !== y) scrollTo(0, y); return; }
  if (d.xw === "new"){ xwStart().then(() => { if (window.JC_toBox) JC_toBox(".xw"); fitRun(); }); return; }
  if (!XW) return;
  if (d.xw === "quit"){ XW = null; return page(); }
  if (d.xw === "back") return xwBack();
  if (d.xw === "hint") return xwHint();
  if (d.xw === "give") return xwGive();
  if (d.xw === "say"){ XW.said = (XW.said || 0) + (XW.sayW === XW.cur ? 0 : 1); XW.sayW = XW.cur; stopPlay(); say(++P.tok, XW.W[XW.cur].ko); return xwDraw(); }
  if (d.xwsay){ stopPlay(); say(++P.tok, d.xwsay); return; }
  if (d.xwt != null) return xwTap(+d.xwt);
  if (d.xws != null){ if (!XW.ok.has(+d.xws)) xwSel(+d.xws); return; }
  if (d.xwc){ const ws = XW.cells[d.xwc].w.filter(i => !XW.ok.has(i)); if (!ws.length) return; xwSel(ws.includes(XW.cur) && ws.length > 1 ? ws.find(i => i !== XW.cur) : ws[0]); }
}, true);
/* ---- v1.197.0 (RYU 2026-12-20 "좋아, 모두 진행해"): new 게임마당 games. 06 짝 맞추기 (memory: flip cards, pair a Korean word with its meaning) and
   07 한글 조립 (hear a word from 한글발음, build it from consonant / vowel tiles). Words, meanings and sound are the lessons' own; only screen lines are new. */
const pickChips = (L, cur, key) => `<div class="xwchips">${L.map((l, i) => `<button type="button" class="xwchip lv${i === cur ? " xon" : ""}" data-${key}="${i}"${i === cur ? ' aria-current="true"' : ""}><b class="ko">${l.ko}</b><small>${esc(U(l.en))}</small></button>`).join("")}</div>`;
/* 06 짝 맞추기 */
let MM = null, MERR = 0, MO = Object.assign({lv: 1, a: "all"}, st.get(GMK + "-mm", {}));
const MLV = [{ko: "쉬움", en: "Easy", n: 6, c: 4}, {ko: "보통", en: "Normal", n: 8, c: 4}, {ko: "어려움", en: "Hard", n: 10, c: 5, ear: 1}];
async function mmStart(){ const lv = MLV[MO.lv], a = MO.a === "all" ? XAREAS[Math.floor(Math.random() * XAREAS.length)] : MO.a;
  MERR = 0; try { await loadArea(a); } catch (e) { MERR = 1; return page(); }
  const L = (cache.get(a) || []).filter(b => !isRv(b) && !/-99$/.test(b.code)), seen = new Set(), P = [];
  for (const w of mix(L.flatMap(b => b.info ? xwTerms(b) : words(b)), Math.random)){ if (P.length >= lv.n) break; if (syl(w.ko) < 2 || !hasK(w.ko) || w.lo.length > 30 || seen.has(w.ko) || seen.has(w.lo)) continue; seen.add(w.ko); seen.add(w.lo); P.push(w); }
  if (P.length < lv.n){ MERR = 1; return page(); }
  const C = mix(P.flatMap((w, i) => [{p: i, k: 1, t: w.ko}, {p: i, k: 0, t: w.lo}]), Math.random);
  MM = {a, lv, P, C, open: [], ok: new Set(), miss: 0, t0: Date.now(), done: 0}; page(); }
function mmTap(i){ const c = MM.C[i]; if (MM.ok.has(c.p) || MM.open.includes(i) || MM.open.length >= 2) return;
  MM.open.push(i); if (c.k){ stopPlay(); say(++P.tok, c.t); }
  if (MM.open.length === 2){ const [x, y] = MM.open.map(j => MM.C[j]);
    if (x.p === y.p){ MM.ok.add(x.p); MM.open = []; MM.last = x.p; if (MM.ok.size === MM.P.length){ MM.done = 1; MM.sec = Math.round((Date.now() - MM.t0) / 1000); } }
    else { MM.miss++; MM.bad = 1; setTimeout(() => { if (MM){ MM.open = []; MM.bad = 0; mmDraw(); } }, 1000); } }
  mmDraw(); }
function mmDraw(){ const old = document.querySelector("#gmp .mm"); if (!old || !MM) return page(); const t = document.createElement("div"); t.innerHTML = mmCard(); old.replaceWith(t.firstElementChild); }
const mmScore = () => Math.max(0, MM.ok.size * 10 - MM.miss * 2);
function mmCard(){
  if (!MM) return `<div class="gcard2 mm">${head("짝 맞추기", esc(U("Memory match")))}<div class="gmhero"><img src="img/jey/jey.webp" alt=""><div>
    <p class="gmlead"><b>${esc(U("Turn over two cards: a Korean word and its meaning make a pair."))}</b><br>${esc(U("You hear the word when a Korean card turns. Remember where each card is!"))}</p></div></div>
    <div class="xwopt"><h4><span class="ko">난이도</span> ${esc(U("Level"))}</h4>${pickChips(MLV, MO.lv, "mmlv")}<p class="xwlvd">${esc(U("{n} pairs · {c} cards", {n: MLV[MO.lv].n, c: MLV[MO.lv].n * 2}))}${MLV[MO.lv].ear ? " · 🔊 " + esc(U("Korean cards: sound only")) : ""}</p>
    <h4><span class="ko">문제 영역</span> ${esc(U("Words from"))}</h4><div class="xwchips">${["all"].concat(XAREAS).map(a => `<button type="button" class="xwchip${a === MO.a ? " xon" : ""}" data-mma="${a}"${a === MO.a ? ' aria-current="true"' : ""}><b class="ko">${a === "all" ? "전체" : esc(aName(a)[1])}</b><small>${esc(U(a === "all" ? "All menus" : aName(a)[2]))}</small></button>`).join("")}</div>
    ${MERR ? `<p class="gmhint">${esc(U("Could not load the questions. Check the internet and try again."))}</p>` : ""}<button type="button" class="gmgo big" data-mm="new">▶ ${esc(U("Start"))}</button></div>
    <ul class="gmrule"><li><span>🃏</span>${esc(U("A pair = 10 points"))}</li><li><span>↩</span>${esc(U("Not a pair: −2, the cards turn back"))}</li><li><span>🔊</span>${esc(U("Korean cards say the word"))}</li></ul></div>`;
  const sub = esc(U("Memory match")) + " · " + MM.lv.ko + " · " + esc(aName(MM.a)[1]);
  if (MM.done) return `<div class="gcard2 mm">${head("짝 맞추기", sub)}<div class="gmend"><img src="img/jey/${MM.miss <= MM.P.length ? "jey" : "byeori"}.webp" alt=""><div class="gme"><div class="gmsc"><b>${NF(mmScore())}</b><span>${esc(U("/ {m} points", {m: NF(MM.P.length * 10)}))}</span></div>
    <p class="gmmsg"><b class="ko">${MM.miss <= MM.P.length / 2 ? "기억력 최고!" : "다 찾았어요!"}</b> ${esc(U(MM.miss <= MM.P.length / 2 ? "Super memory!" : "All pairs found!"))}</p><p class="gmst">${esc(U("{n} pairs", {n: MM.P.length}))} · ↩ ${MM.miss} · ${esc(U("{s} s", {s: MM.sec}))}</p>
    <ul class="mmlist">${MM.P.map(w => `<li data-mmsay="${esc(w.ko)}" role="button"><b class="ko">🔊 ${esc(w.ko)}</b><span>${esc(w.lo)}</span></li>`).join("")}</ul>
    <div class="gmeb"><button type="button" class="gmgo" data-mm="new">↻ ${esc(U("New cards"))}</button><button type="button" class="gmgo ghost" data-mm="quit">${esc(U("Change level or menu"))}</button></div></div></div></div>`;
  return `<div class="gcard2 gmrun mm">${head("짝 맞추기", sub, `<b>${MM.ok.size}</b>/${MM.P.length} · ↩ ${MM.miss} · ${esc(U("Score"))} <b>${NF(mmScore())}</b>`)}
    <div class="mmg" style="--mc:${MM.lv.c}">${MM.C.map((c, i) => { const ok = MM.ok.has(c.p), up = ok || MM.open.includes(i);
      return `<button type="button" class="mmc${up ? " up" : ""}${ok ? " ok" : ""}${ok && c.p === MM.last ? " new" : ""}${MM.bad && MM.open.includes(i) ? " bad" : ""}${c.k ? " k" : " m"}" data-mmc="${i}"${up ? ' aria-pressed="true"' : ""}>${up ? (c.k ? (MM.lv.ear && !ok ? `<span class="mmear">${spkSvg}</span>` : `<span class="ko">${esc(c.t)}</span>`) : `<span>${esc(c.t)}</span>`) : `<span class="mmb" aria-hidden="true">?</span>`}</button>`; }).join("")}</div>
    <div class="spft"><span>${esc(U("Find the pairs: Korean word + meaning"))}</span><button type="button" class="gmx" data-mm="quit" aria-label="Stop">✕</button></div></div>`; }
/* 07 한글 조립 */
const CHO = [..."ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ"], JUNG = [..."ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ"], JONG = ["", ..."ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ"];
const jamo = ch => { const c = ch.charCodeAt(0) - 0xAC00; return [CHO[Math.floor(c / 588)], JUNG[Math.floor(c % 588 / 28)], JONG[c % 28]]; };
const joinJ = (a, b, z) => b ? String.fromCharCode(0xAC00 + CHO.indexOf(a) * 588 + JUNG.indexOf(b) * 28 + JONG.indexOf(z || "")) : a || "";
const LIKE = ["ㄱㅋㄲ", "ㄷㅌㄸ", "ㅂㅍㅃ", "ㅈㅊㅉ", "ㅅㅆ", "ㄴㄹ", "ㅁㅇㄴ", "ㅓㅗ", "ㅡㅜ", "ㅐㅔ", "ㅏㅓ", "ㅕㅛ", "ㅑㅕ", "ㅢㅡㅣ", "ㅚㅙㅞ", "ㅘㅝ", "ㅟㅢ", "ㅠㅜ"];
const HLV = [{ko: "쉬움", en: "Easy", t: 4, max: 2, jong: 0, mean: 1}, {ko: "보통", en: "Normal", t: 6, max: 3, jong: 1, mean: 1}, {ko: "어려움", en: "Hard", t: 8, max: 3, jong: 2, mean: 0}];
const HAREAS = [["all", "전체", "All"], ["A,F", "모음", "Vowels"], ["B,E", "자음", "Consonants"], ["C,G", "받침", "Final consonants"], ["D", "단어 읽기", "Reading words"]];
let HG = null, HERR = 0, HO = Object.assign({lv: 0, a: 0}, st.get(GMK + "-hg", {}));
const HN = 10;
async function hgStart(){ const lv = HLV[HO.lv], subs = HAREAS[HO.a][0] === "all" ? "ABCDEFG" : HAREAS[HO.a][0].replace(/,/g, "");
  HERR = 0; try { await loadArea("K1"); } catch (e) { HERR = 1; return page(); }
  const seen = new Set(); let relax = 0; const ok = w => { const s = [...w.ko]; if (!/^[가-힣]{1,3}$/.test(w.ko) || s.length > lv.max || !hasK(w.ko) || seen.has(w.ko)) return false; const J = s.map(jamo);
    const ej = Math.min(2, lv.jong + relax);
    if (ej === 0 && J.some(j => j[2] || "ㄲㄸㅃㅆㅉ".includes(j[0]) || !"ㅏㅓㅗㅜㅡㅣㅐㅔ".includes(j[1]))) return false;
    if (ej === 1 && J.some(j => j[2].length && "ㄳㄵㄶㄺㄻㄼㄽㄾㄿㅀㅄ".includes(j[2]))) return false; return true; };
  const L = (cache.get("K1") || []).filter(b => !isRv(b) && subs.includes(b.code[3])), Q = [];
  const all = mix(L.flatMap(b => (b.w || []).map(x => ({ko: String(x[0]).trim(), pr: x[1], lo: x[2]}))), Math.random);
  for (; relax < 2 && Q.length < HN; relax++) for (const w of all){ if (Q.length >= HN) break; if (ok(w)){ seen.add(w.ko); Q.push(w); } }   // 쉬움 + 받침: few words without a final, so finals come in (1–2 letters still)
  if (Q.length < 5){ HERR = 1; return page(); }
  HG = {lv: Q.some(w => [...w.ko].some(c => jamo(c)[2])) && !lv.jong ? Object.assign({}, lv, {jong: 1}) : lv, a: HO.a, Q, at: 0, sy: 0, st: 0, put: [], res: [], hint: 0, t0: Date.now()}; hgNew(); page(); hgSay(); }
const hgW = () => HG.Q[HG.at], hgJ = () => [...hgW().ko].map(jamo);
function hgNew(){ HG.sy = 0; HG.st = 0; HG.put = [...hgW().ko].map(() => ["", "", ""]); HG.hs = new Set(); HG.mark = 0; hgTiles(); }
function hgSay(){ stopPlay(); say(++P.tok, hgW().ko); }
function hgTiles(){ const J = hgJ()[HG.sy], want = J[HG.st], n = HG.lv.t, base = HG.st === 1 ? JUNG.filter(v => HG.lv.jong || "ㅏㅓㅗㅜㅡㅣㅐㅔㅑㅕㅛㅠ".includes(v)) : CHO.filter(c => HG.st === 0 || JONG.includes(c));
  const like = LIKE.filter(g => want && g.includes(want)).join("").replace(new RegExp("[" + (want || "") + "]", "g"), ""), o = [want || null];
  if (HG.st === 2 && want) o.push(null);   // 받침 step: "no final" is always a choice
  for (const x of mix([...like], Math.random).concat(mix(base, Math.random))){ if (o.length >= n) break; if (!o.includes(x) && (HG.st !== 2 || JONG.includes(x))) o.push(x); }
  HG.tiles = mix(o, Math.random); }
function hgTap(i){ const t = HG.tiles[i]; HG.put[HG.sy][HG.st] = t || ""; hgStep(); }
function hgStep(){ const J = hgJ(); if (HG.st < (HG.lv.jong ? 2 : 1)) HG.st++; else { HG.st = 0; HG.sy++; }
  if (HG.st === 2 && !HG.lv.jong){ HG.st = 0; HG.sy++; }
  if (HG.sy >= J.length) return hgCheck(); hgTiles(); hgDraw(); }
function hgCheck(){ const w = hgW(), got = HG.put.map(p => joinJ(...p)).join(""), ok = got === w.ko; HG.mark = ok ? 1 : -1; HG.got = got; HG.res.push({w, ok, got, h: HG.hs.size}); hgSay(); hgDraw(); }
function hgNext(){ HG.at++; if (HG.at >= HG.Q.length){ HG.done = 1; HG.sec = Math.round((Date.now() - HG.t0) / 1000); return page(); } hgNew(); hgDraw(); hgSay(); }
function hgBack(){ if (HG.mark) return; if (HG.st > 0) HG.st--; else if (HG.sy > 0){ HG.sy--; HG.st = HG.lv.jong ? 2 : 1; } else return; HG.put[HG.sy][HG.st] = ""; hgTiles(); hgDraw(); }
function hgHint(){ if (HG.mark) return; HG.hint++; HG.hs.add(HG.sy + ":" + HG.st); HG.put[HG.sy][HG.st] = hgJ()[HG.sy][HG.st]; hgStep(); }
function hgDraw(){ const old = document.querySelector("#gmp .hg"); if (!old || !HG) return page(); const t = document.createElement("div"); t.innerHTML = hgCard(); old.replaceWith(t.firstElementChild); }
const hgScore = () => HG.res.reduce((s, r) => s + (r.ok ? Math.max(0, 10 - r.h * 3) : 0), 0);
function hgCard(){
  if (!HG) return `<div class="gcard2 hg">${head("한글 조립", esc(U("Build Hangeul")))}<div class="gmhero"><img src="img/jey/jey.webp" alt=""><div>
    <p class="gmlead"><b>${esc(U("Listen and build the word from consonants and vowels."))}</b><br>${esc(U("Tap a consonant, then a vowel, then the final consonant (if any). The letter is put together as you tap."))}</p></div></div>
    <div class="xwopt"><h4><span class="ko">난이도</span> ${esc(U("Level"))}</h4>${pickChips(HLV, HO.lv, "hglv")}<p class="xwlvd">${esc(U(["1–2 letters, no final consonant · meaning shown", "Up to 3 letters, with final consonants · meaning shown", "Double final consonants, all vowels · sound only"][HO.lv]))} · ${esc(U("{t} tiles", {t: HLV[HO.lv].t}))}</p>
    <h4><span class="ko">문제 범위</span> ${esc(U("Words from 한글발음"))}</h4><div class="xwchips">${HAREAS.map((a, i) => `<button type="button" class="xwchip${i === HO.a ? " xon" : ""}" data-hga="${i}"${i === HO.a ? ' aria-current="true"' : ""}><b class="ko">${a[1]}</b><small>${esc(U(a[2]))}</small></button>`).join("")}</div>
    ${HERR ? `<p class="gmhint">${esc(U("Could not load the questions. Check the internet and try again."))}</p>` : ""}<button type="button" class="gmgo big" data-hg="new">▶ ${esc(U("Start"))}</button></div>
    <ul class="gmrule"><li><span>🔊</span>${esc(U("Replay the word as often as you like"))}</li><li><span>🧱</span>${esc(U("10 words · 10 points each"))}</li><li><span>💡</span>${esc(U("Hint fills one tile: −3"))}</li></ul></div>`;
  const sub = esc(U("Build Hangeul")) + " · " + HG.lv.ko + " · " + HAREAS[HG.a][1];
  if (HG.done){ const sc = hgScore(), r = HG.res.filter(x => x.ok).length;
    return `<div class="gcard2 hg">${head("한글 조립", sub)}<div class="gmend"><img src="img/jey/${r >= 7 ? "jey" : "byeori"}.webp" alt=""><div class="gme"><div class="gmsc"><b>${NF(sc)}</b><span>${esc(U("/ {m} points", {m: NF(HG.Q.length * 10)}))}</span></div>
    <p class="gmmsg"><b class="ko">${r === HG.Q.length ? "완벽해요!" : r >= 7 ? "잘했어요!" : "다시 해 봐요."}</b> ${esc(U(r === HG.Q.length ? "Perfect!" : r >= 7 ? "Great job!" : "Let's try again."))}</p><p class="gmst">${esc(U("{r} of {n} right", {r, n: HG.Q.length}))} · ${esc(U("{s} s", {s: HG.sec}))}${HG.hint ? " · 💡 " + HG.hint : ""}</p>
    <ul class="mmlist">${HG.res.map(x => `<li data-mmsay="${esc(x.w.ko)}" role="button" class="${x.ok ? "ok" : "no"}"><b class="ko">${x.ok ? "✓" : "✕"} 🔊 ${esc(x.w.ko)}</b>${x.ok ? "" : `<s class="ko">${esc(x.got)}</s>`}<span>${esc(x.w.lo)}</span></li>`).join("")}</ul>
    <div class="gmeb"><button type="button" class="gmgo" data-hg="new">↻ ${esc(U("Play again"))}</button><button type="button" class="gmgo ghost" data-hg="quit">${esc(U("Change level or range"))}</button></div></div></div></div>`; }
  const w = hgW(), J = hgJ(), S = ["첫소리", "모음", "받침"], SE = ["Pick the first consonant", "Pick the vowel", "Pick the final consonant"];
  const box = (p, i) => { const cur = !HG.mark && i === HG.sy, part = cur ? p.slice(0, HG.st) : p, ch = HG.mark ? (HG.mark > 0 ? w.ko[i] : [...w.ko][i]) : i < HG.sy ? joinJ(...p) : cur ? joinJ(part[0], part[1], part[2]) : "";
    return `<span class="hgs${cur ? " cur" : ""}${HG.mark ? (HG.mark > 0 ? " ok" : (joinJ(...p) === [...w.ko][i] ? " ok" : " no")) : ""}"><b class="ko">${esc(ch)}</b><small class="ko">${(HG.lv.jong ? [0, 1, 2] : [0, 1]).map(k => `<i class="${cur && k === HG.st ? "on" : ""}">${esc((HG.mark ? J[i][k] : (i < HG.sy || (cur && k < HG.st)) ? p[k] : "") || (k === 2 && (HG.mark || i < HG.sy || (cur && k < HG.st)) ? "∅" : "·"))}</i>`).join("")}</small></span>`; };
  return `<div class="gcard2 gmrun hg">${head("한글 조립", sub, `<b>${HG.at + 1}</b>/${HG.Q.length} · ${esc(U("Score"))} <b>${NF(hgScore())}</b>`)}
    <div class="hgbody"><div class="hgtop"><button type="button" class="gmplay" data-hg="say" aria-label="Listen">${spkSvg}</button><div class="hgm">${HG.lv.mean || HG.mark ? `<span class="hgmean">${esc(w.lo)}</span>` : `<span class="hgmean dim">${esc(U("Listen carefully"))}</span>`}${HG.mark ? `<span class="hgpr">${esc(w.pr || "")}</span>` : ""}</div></div>
    <div class="hgw">${HG.put.map(box).join("")}</div>
    ${HG.mark ? `<div class="gmfb ${HG.mark > 0 ? "ok" : "no"}"><b>${HG.mark > 0 ? "✓ " + esc(U("Correct!")) : "✕ " + esc(U("The answer is"))} <span class="ko">${esc(w.ko)}</span></b>${HG.mark < 0 ? `<span class="gfm">${esc(U("You built"))} <s class="ko">${esc(HG.got)}</s></span>` : ""}<button type="button" class="gmnext" data-hg="next">${esc(U("Next"))} →</button></div>`
    : `<p class="hgask"><span class="ko">${S[HG.st]}</span> · ${esc(U(SE[HG.st]))}</p><div class="xwtiles hgt">${HG.tiles.map((t, i) => `<button type="button" class="gblk ko${t ? "" : " none"}" data-hgt="${i}">${t ? esc(t) : esc(U("none"))}</button>`).join("")}</div>
    <div class="xwact"><button type="button" class="gmgo ghost" data-hg="back">⌫ ${esc(U("Erase"))}</button><button type="button" class="gmgo ghost" data-hg="hint">💡 ${esc(U("Hint"))} <small>−3</small></button><button type="button" class="gmx" data-hg="quit" aria-label="Stop">✕</button></div>`}</div></div>`; }
document.addEventListener("click", e => { const t = e.target.closest && e.target.closest("[data-mmlv],[data-mma],[data-mm],[data-mmc],[data-mmsay],[data-hglv],[data-hga],[data-hg],[data-hgt]"); if (!t || !GMq()) return;
  e.preventDefault(); e.stopPropagation(); const d = t.dataset, keep = () => { const y = scrollY; page(); if (scrollY !== y) scrollTo(0, y); };
  if (d.mmlv != null || d.mma){ if (d.mmlv != null) MO.lv = +d.mmlv; else MO.a = d.mma; st.set(GMK + "-mm", MO); return keep(); }
  if (d.hglv != null || d.hga != null){ if (d.hglv != null) HO.lv = +d.hglv; else HO.a = +d.hga; st.set(GMK + "-hg", HO); return keep(); }
  if (d.mmsay){ stopPlay(); say(++P.tok, d.mmsay); return; }
  if (d.mm === "new"){ mmStart().then(() => { if (window.JC_toBox) JC_toBox(".mm"); fitRun(); }); return; }
  if (d.hg === "new"){ hgStart().then(() => { if (window.JC_toBox) JC_toBox(".hg"); fitRun(); }); return; }
  if (d.mm === "quit"){ MM = null; return page(); }
  if (d.hg === "quit"){ HG = null; return page(); }
  if (d.mmc != null && MM) return mmTap(+d.mmc);
  if (!HG) return;
  if (d.hgt != null) return hgTap(+d.hgt);
  if (d.hg === "say") return hgSay();
  if (d.hg === "back") return hgBack();
  if (d.hg === "hint") return hgHint();
  if (d.hg === "next") return hgNext();
}, true);
window.__MG = () => ({MM, HG});
/* ---- 듣고 고르기 속도전 (speed listening), v1.197.0 (RYU 2026-12-20 "듣고 고르기도 다 해 놓자 … 나중에 종합 겨루기에서 모을 수도"): 게임마당 08. Hear a word, pick its meaning out of 4 before the time bar runs out.
   The time per question gets shorter after every right answer (SLV t0 → tmin, −dt). Wrong or too late = one heart. 5 right in a row = a heart back (up to the start count).
   Score: 10 a right answer + 1 per whole second left. Words, meanings and sound: the menu's own (same as 낱말 퍼즐). The clock starts when the word has been played. */
let SP = null, SPT = 0, SERR = 0, SO = Object.assign({lv: 1, a: "all"}, st.get(GMK + "-sp", {}));
const SLV = [{ko: "쉬움", en: "Easy", t0: 10, tmin: 5, dt: .3, hp: 5, rep: 1}, {ko: "보통", en: "Normal", t0: 8, tmin: 3.5, dt: .4, hp: 3, rep: 1}, {ko: "어려움", en: "Hard", t0: 6, tmin: 2.5, dt: .5, hp: 3, rep: 0}];
const spLim = () => Math.max(SP.lv.tmin, SP.lv.t0 - SP.right * SP.lv.dt);
async function spStart(){ const lv = SLV[SO.lv], a = SO.a === "all" ? XAREAS[Math.floor(Math.random() * XAREAS.length)] : SO.a;
  SERR = 0; try { await loadArea(a); } catch (e) { SERR = 1; return page(); }
  const L = (cache.get(a) || []).filter(b => !isRv(b) && !/-99$/.test(b.code)), pool = L.flatMap(b => b.info ? xwTerms(b) : words(b));
  const qs = lsQs({w: pool.map(w => [w.ko, w.pr, w.lo])}, [], 400, Math.random);
  if (qs.length < 8){ SERR = 1; return page(); }
  SP = {a, lv, qs, q: qs[0], lim: lv.t0, at: 0, hp: lv.hp, sc: 0, right: 0, run: 0, best: 0, miss: [], fast: 0, pick: null, t0: Date.now()}; page(); spAsk(); }
function spAsk(){ const q = SP.qs[SP.at % SP.qs.length]; SP.q = q; SP.pick = null; SP.lim = spLim(); SP.end = 0; stopPlay(); const tok = ++P.tok;
  spDraw(); let go = 0; const run = () => { if (go++ || !SP || SP.q !== q || SP.pick != null) return; SP.qt = Date.now(); SP.end = SP.qt + SP.lim * 1000; spTick(); };
  Promise.resolve(say(tok, q.say)).then(() => setTimeout(run, 150), run); clearTimeout(SP.wt); SP.wt = setTimeout(run, 3000); }   // the clock starts when the word has been played (at the latest after 3 s)
function spTick(){ clearInterval(SPT); SPT = setInterval(() => { if (SP && !SP.done && !document.querySelector("#gmp .sp")){ clearInterval(SPT); clearTimeout(SP.wt); SP = null; return; }   // left the page or the sub: the round ends quietly
    if (!SP || !SP.end || SP.pick != null || SP.freeze) return; const left = SP.end - Date.now(); if (left <= 0) return spAns(-1); spBar(left); }, 50); }
function spBar(left){ const b = document.querySelector("#gmp .sptm"); if (!b) return; const f = Math.max(0, left / (SP.lim * 1000)); b.style.setProperty("--f", f); b.classList.toggle("hot", f < .35); const s = b.querySelector("b"); if (s) s.textContent = (left / 1000).toFixed(1); }
function spAns(j){ if (!SP || SP.pick != null) return; clearInterval(SPT); const q = SP.q, ok = j >= 0 && q.opts[j] === q.a, left = SP.end ? Math.max(0, SP.end - Date.now()) : SP.lim * 1000;
  SP.pick = j; SP.left = left;
  if (ok){ SP.right++; SP.run++; SP.best = Math.max(SP.best, SP.run); const bn = Math.floor(left / 1000); SP.sc += 10 + bn; SP.gain = 10 + bn; const t = (Date.now() - (SP.qt || Date.now())) / 1000; if (!SP.fast || t < SP.fast) SP.fast = t;
    if (SP.run % 5 === 0 && SP.hp < SP.lv.hp){ SP.hp++; SP.heal = 1; } }
  else { SP.run = 0; SP.hp--; SP.gain = 0; SP.miss.push(q); stopPlay(); say(++P.tok, q.say); }
  const me = SP; spDraw(); setTimeout(() => { if (!SP || SP !== me || !document.querySelector("#gmp .sp")) return; SP.heal = 0; if (SP.hp <= 0){ SP.done = 1; SP.sec = Math.round((Date.now() - SP.t0) / 1000); const k = SP.lv.ko + "|" + SP.a, o = (G.spb = G.spb || {})[k]; SP.old = o ? o.s : 0; if (SP.sc > SP.old) G.spb[k] = {s: SP.sc, d: today()}; gsave(); return page(); } SP.at++; spAsk(); }, ok ? 550 : 1400); }
function spDraw(){ const old = document.querySelector("#gmp .sp"); if (!old || !SP || SP.done) return page(); const t = document.createElement("div"); t.innerHTML = spCard(); old.replaceWith(t.firstElementChild); }
const hearts = () => Array.from({length: SP.lv.hp}, (_, i) => `<i class="${i < SP.hp ? "on" : ""}">${i < SP.hp ? "❤" : "♡"}</i>`).join("");
function spCard(){
  if (!SP) return `<div class="gcard2 sp">${head("듣고 고르기 속도전", esc(U("Speed listening")))}<div class="gmhero"><img src="img/jey/jey.webp" alt=""><div>
    <p class="gmlead"><b>${esc(U("Hear a Korean word and pick its meaning before time runs out."))}</b><br>${esc(U("Every right answer makes the time a little shorter. How far can you go?"))}</p></div></div>
    <div class="xwopt"><h4><span class="ko">난이도</span> ${esc(U("Level"))}</h4><div class="xwchips">${SLV.map((l, i) => `<button type="button" class="xwchip lv${i === SO.lv ? " xon" : ""}" data-splv="${i}"${i === SO.lv ? ' aria-current="true"' : ""}><b class="ko">${l.ko}</b><small>${esc(U(l.en))}</small></button>`).join("")}</div>
    <p class="xwlvd">⏱ ${esc(U("{a} s → {b} s", {a: SLV[SO.lv].t0, b: SLV[SO.lv].tmin}))} · ${"❤".repeat(SLV[SO.lv].hp)} · ${SLV[SO.lv].rep ? "🔊 ↻" : "🔊 1×"}</p>
    <h4><span class="ko">문제 영역</span> ${esc(U("Words from"))}</h4><div class="xwchips">${["all"].concat(XAREAS).map(a => `<button type="button" class="xwchip${a === SO.a ? " xon" : ""}" data-spa="${a}"${a === SO.a ? ' aria-current="true"' : ""}><b class="ko">${a === "all" ? "전체" : esc(aName(a)[1])}</b><small>${esc(U(a === "all" ? "All menus" : aName(a)[2]))}</small></button>`).join("")}</div>
    ${SERR ? `<p class="gmhint">${esc(U("Could not load the questions. Check the internet and try again."))}</p>` : ""}<button type="button" class="gmgo big" data-sp="new">▶ ${esc(U("Start"))}</button></div>
    <ul class="gmrule"><li><span>⏱</span>${esc(U("The clock starts after the word is played"))}</li><li><span>❤</span>${esc(U("Wrong or too late: lose a heart"))}</li><li><span>🔥</span>${esc(U("5 right in a row: get a heart back"))}</li></ul></div>`;
  if (SP.done){ const nb = SP.sc > SP.old;
    return `<div class="gcard2 sp">${head("듣고 고르기 속도전", esc(U("Speed listening")) + " · " + SP.lv.ko + " · " + esc(aName(SP.a)[1]))}<div class="gmend"><img src="img/jey/${SP.right >= 15 ? "jey" : "byeori"}.webp" alt=""><div class="gme"><div class="gmsc"><b>${NF(SP.sc)}</b><span>${esc(U("points"))}</span></div>
    <p class="gmmsg"><b class="ko">${SP.right >= 25 ? "대단해요!" : SP.right >= 12 ? "잘했어요!" : "좋아요, 한 번 더!"}</b> ${esc(U(SP.right >= 25 ? "Amazing!" : SP.right >= 12 ? "Great job!" : "Good, one more try!"))}</p>
    <p class="gmst">${esc(U("{r} right", {r: SP.right}))} · 🔥 ${SP.best} · ⏱ ${esc(U("down to {s} s", {s: spLim().toFixed(1)}))}${nb ? ` · <b class="nb">🏆 ${esc(U("New best!"))}</b>` : SP.old ? ` · ${esc(U("Best"))} ${NF(SP.old)}` : ""}</p>
    ${SP.miss.length ? `<h4 class="spmh"><span class="ko">다시 들어 볼 단어</span> ${esc(U("Words to hear again"))}</h4><ul class="spmiss">${SP.miss.map(q => `<li data-mmsay="${esc(q.ko)}" role="button"><b class="ko">🔊 ${esc(q.ko)}</b><span>${esc(q.a)}</span></li>`).join("")}</ul>` : ""}
    <div class="gmeb"><button type="button" class="gmgo" data-sp="new">↻ ${esc(U("Play again"))}</button><button type="button" class="gmgo ghost" data-sp="quit">${esc(U("Change level or menu"))}</button></div></div></div></div>`; }
  const q = SP.q, done = SP.pick != null, f = SP.end ? Math.max(0, (SP.end - Date.now()) / (SP.lim * 1000)) : 1, ok = done && SP.pick >= 0 && q.opts[SP.pick] === q.a;
  const opt = (o, j) => { const c = done ? (o === q.a ? " right" : j === SP.pick ? " wrong" : " dim") : ""; return `<button type="button" class="gmo${c}" data-spo="${j}"${done ? " disabled" : ""}><span class="on">${j + 1}</span><span class="ot">${esc(o)}</span></button>`; };
  return `<div class="gcard2 gmrun sp">${head("듣고 고르기 속도전", esc(U("Speed listening")) + " · " + SP.lv.ko + " · " + esc(aName(SP.a)[1]), `<span class="sphp${SP.heal ? " heal" : ""}">${hearts()}</span> · ${esc(U("Score"))} <b>${NF(SP.sc)}</b>`)}
    <div class="spbody"><div class="sptm${f < .35 ? " hot" : ""}" style="--f:${f}"><i></i><span>⏱ <b>${(done ? SP.left / 1000 : SP.end ? (SP.end - Date.now()) / 1000 : SP.lim).toFixed(1)}</b> / ${SP.lim.toFixed(1)} ${esc(U("s"))}</span></div>
    <div class="gmq ls"><span class="gask"><b class="spn">${SP.right + SP.miss.length + 1}</b> ${esc(U("Listen and pick the meaning"))}${SP.run >= 2 ? ` <span class="sprun">🔥 ${SP.run}</span>` : ""}</span><button type="button" class="gmplay" data-sp="say" aria-label="Listen"${SP.lv.rep ? "" : " disabled"}>${spkSvg}</button>${done ? `<div class="gmw1 ko">${esc(q.ko)}${q.pr ? `<small>${esc(q.pr)}</small>` : ""}</div>` : `<div class="gmw1 hid">?</div>`}</div>
    <div class="gmos">${q.opts.map(opt).join("")}</div>
    <div class="spft">${done ? (ok ? `<b class="spok">✓ +${SP.gain}</b>${SP.heal ? ` <b class="spheal">❤ +1</b>` : ""}` : `<b class="spno">${SP.pick < 0 ? "⏱ " + esc(U("Time's up!")) : "✕"} ❤ −1</b>`) : `<span>${esc(U("Next: {s} s", {s: Math.max(SP.lv.tmin, SP.lim - SP.lv.dt).toFixed(1)}))}</span>`}<button type="button" class="gmx" data-sp="quit" aria-label="Stop">✕</button></div></div></div>`; }
document.addEventListener("click", e => { const t = e.target.closest && e.target.closest("[data-splv],[data-spa],[data-sp],[data-spo]"); if (!t || !GMq()) return;
  e.preventDefault(); e.stopPropagation(); const d = t.dataset;
  if (d.splv != null || d.spa){ if (d.splv != null) SO.lv = +d.splv; else SO.a = d.spa; st.set(GMK + "-sp", SO); const y = scrollY; page(); if (scrollY !== y) scrollTo(0, y); return; }
  if (d.sp === "new"){ spStart().then(() => { if (window.JC_toBox) JC_toBox(".sp"); fitRun(); }); return; }
  if (!SP) return;
  if (d.sp === "quit"){ clearInterval(SPT); SP = null; stopPlay(); return page(); }
  if (d.sp === "say"){ if (SP.lv.rep){ stopPlay(); say(++P.tok, SP.q.say); } return; }
  if (d.spo != null) return spAns(+d.spo);
}, true);
document.addEventListener("keydown", e => { if (!SP || SP.done || !GMq() || PSUB !== 7 || e.metaKey || e.ctrlKey || e.altKey || /input|textarea/i.test((e.target || {}).tagName || "") || !/^[1-4]$/.test(e.key)) return; e.preventDefault(); spAns(+e.key - 1); });
window.__SP = () => SP;   // used by tools/smoke-style checks
/* ---- v1.198.0 (RYU 2026-12-20 "흥미로운 게임 더 있을까? 단어조립도 추가 가능" → 시안 → "진행"): 단어 조립 · 듣고 빙고 · 끝말잇기. Words, meanings and sound: the lessons' own. */
const areaChips = (cur, key, L) => `<div class="xwchips">${["all"].concat(L || XAREAS).map(a => `<button type="button" class="xwchip${a === cur ? " xon" : ""}" data-${key}="${a}"${a === cur ? ' aria-current="true"' : ""}><b class="ko">${a === "all" ? "전체" : esc(aName(a)[1])}</b><small>${esc(U(a === "all" ? "All menus" : aName(a)[2]))}</small></button>`).join("")}</div>`;
const areaPool = async a => { await loadArea(a); const L = (cache.get(a) || []).filter(b => !isRv(b) && !/-99$/.test(b.code)); return L.flatMap(b => b.info ? xwTerms(b) : words(b)); };
const redraw = (cls, card) => { const old = document.querySelector("#gmp ." + cls); if (!old) return page(); const t = document.createElement("div"); t.innerHTML = card(); old.replaceWith(t.firstElementChild); };
/* 단어 조립: see the meaning, tap the syllables in order */
let WB = null, WERR = 0, WO = Object.assign({lv: 1, a: "all"}, st.get(GMK + "-wb", {}));
const WLV = [{ko: "쉬움", en: "Easy", mx: 3, t: 6, say: 0}, {ko: "보통", en: "Normal", mx: 4, t: 8, say: 2}, {ko: "어려움", en: "Hard", mx: 5, t: 10, say: -1}];
async function wbStart(){ const lv = WLV[WO.lv], a = WO.a === "all" ? XAREAS[Math.floor(Math.random() * XAREAS.length)] : WO.a;
  WERR = 0; let pool; try { pool = await areaPool(a); } catch (e) { WERR = 1; return page(); }
  const seen = new Set(), Q = [];
  for (const w of mix(pool, Math.random)){ if (Q.length >= 10) break; const n = syl(w.ko); if (!/^[가-힣]+$/.test(w.ko) || n < 2 || n > lv.mx || !hasK(w.ko) || seen.has(w.ko) || w.lo.length > 60) continue; seen.add(w.ko); Q.push(w); }
  if (Q.length < 5){ WERR = 1; return page(); }
  WB = {a, lv, Q, at: 0, put: [], res: [], hint: 0, said: 0, dec: mix([...new Set(pool.flatMap(w => [...w.ko.replace(/[^가-힣]/g, "")]))], Math.random), t0: Date.now()}; wbNew(); page(); }
function wbNew(){ const w = WB.Q[WB.at], s = [...w.ko], o = s.slice(), like = mix(s.flatMap(xwLike).filter(x => WB.dec.includes(x)), Math.random);
  for (const x of like.concat(WB.dec)){ if (o.length >= WB.lv.t) break; if (!o.includes(x)) o.push(x); }
  WB.tiles = mix(o, Math.random).map(t => ({t})); WB.put = []; WB.mark = 0; WB.hs = 0; WB.sayW = 0; }
function wbTap(i){ const T = WB.tiles[i]; if (WB.mark || T.u) return; T.u = 1; WB.put.push(i); if (WB.put.length === [...WB.Q[WB.at].ko].length) return wbCheck(); redraw("wb", wbCard); }
function wbCheck(){ const w = WB.Q[WB.at], got = WB.put.map(i => WB.tiles[i].t).join(""), ok = got === w.ko; WB.mark = ok ? 1 : -1; WB.res.push({w, ok, got, h: WB.hs, s: WB.sayW}); stopPlay(); say(++P.tok, w.ko); redraw("wb", wbCard); }
function wbBack(){ if (WB.mark) return; const i = WB.put.pop(); if (i == null) return; WB.tiles[i].u = 0; redraw("wb", wbCard); }
function wbHint(){ if (WB.mark) return; const s = [...WB.Q[WB.at].ko], k = WB.put.length; if (WB.put.some((i, j) => WB.tiles[i].t !== s[j])) return; const i = WB.tiles.findIndex(T => !T.u && T.t === s[k]); if (i < 0) return; WB.hint++; WB.hs++; wbTap(i); }
const wbScore = () => WB.res.reduce((s, r) => s + (r.ok ? Math.max(0, 10 - r.h * 3 - r.s * Math.max(0, WB.lv.say)) : 0), 0);
function wbCard(){
  if (!WB) return `<div class="gcard2 wb">${head("단어 조립", esc(U("Build the word")))}<div class="gmhero"><img src="img/jey/jey.webp" alt=""><div>
    <p class="gmlead"><b>${esc(U("Read the meaning and put the syllables in order to make the Korean word."))}</b><br>${esc(U("Some tiles are look-alikes. Tap a wrong one? Erase it before the last tile."))}</p></div></div>
    <div class="xwopt"><h4><span class="ko">난이도</span> ${esc(U("Level"))}</h4>${pickChips(WLV, WO.lv, "wblv")}<p class="xwlvd">${esc(U("Up to {n} syllables · {t} tiles", {n: WLV[WO.lv].mx, t: WLV[WO.lv].t}))} · ${["🔊 ✓", "🔊 −2", "🔊 ✕"][WO.lv]}</p>
    <h4><span class="ko">문제 영역</span> ${esc(U("Words from"))}</h4>${areaChips(WO.a, "wba")}
    ${WERR ? `<p class="gmhint">${esc(U("Could not load the questions. Check the internet and try again."))}</p>` : ""}<button type="button" class="gmgo big" data-wb="new">▶ ${esc(U("Start"))}</button></div>
    <ul class="gmrule"><li><span>🧱</span>${esc(U("10 words · 10 points each"))}</li><li><span>💡</span>${esc(U("Hint puts one syllable: −3"))}</li><li><span>✓</span>${esc(U("One try per word"))}</li></ul></div>`;
  const sub = esc(U("Build the word")) + " · " + WB.lv.ko + " · " + esc(aName(WB.a)[1]);
  if (WB.done){ const r = WB.res.filter(x => x.ok).length;
    return `<div class="gcard2 wb">${head("단어 조립", sub)}<div class="gmend"><img src="img/jey/${r >= 7 ? "jey" : "byeori"}.webp" alt=""><div class="gme"><div class="gmsc"><b>${NF(wbScore())}</b><span>${esc(U("/ {m} points", {m: NF(WB.Q.length * 10)}))}</span></div>
    <p class="gmmsg"><b class="ko">${r === WB.Q.length ? "완벽해요!" : r >= 7 ? "잘했어요!" : "다시 해 봐요."}</b> ${esc(U(r === WB.Q.length ? "Perfect!" : r >= 7 ? "Great job!" : "Let's try again."))}</p><p class="gmst">${esc(U("{r} of {n} right", {r, n: WB.Q.length}))} · ${esc(U("{s} s", {s: WB.sec}))}${WB.hint ? " · 💡 " + WB.hint : ""}</p>
    <ul class="mmlist">${WB.res.map(x => `<li data-mmsay="${esc(x.w.ko)}" role="button" class="${x.ok ? "ok" : "no"}"><b class="ko">${x.ok ? "✓" : "✕"} 🔊 ${esc(x.w.ko)}</b>${x.ok ? "" : `<s class="ko">${esc(x.got)}</s>`}<span>${esc(x.w.lo)}</span></li>`).join("")}</ul>
    <div class="gmeb"><button type="button" class="gmgo" data-wb="new">↻ ${esc(U("Play again"))}</button><button type="button" class="gmgo ghost" data-wb="quit">${esc(U("Change level or menu"))}</button></div></div></div></div>`; }
  const w = WB.Q[WB.at], s = [...w.ko];
  return `<div class="gcard2 gmrun wb">${head("단어 조립", sub, `<b>${WB.at + 1}</b>/${WB.Q.length} · ${esc(U("Score"))} <b>${NF(wbScore())}</b>`)}
    <div class="hgbody"><div class="hgtop">${WB.lv.say >= 0 || WB.mark ? `<button type="button" class="gmplay" data-wb="say" aria-label="Listen">${spkSvg}${WB.lv.say > 0 && !WB.mark ? `<small class="wbsc">−${WB.lv.say}</small>` : ""}</button>` : ""}<div class="hgm"><span class="hgmean big">${esc(w.lo)}</span>${WB.mark ? `<span class="hgpr">${esc(w.pr || "")}</span>` : ""}</div></div>
    <div class="hgw">${s.map((c, j) => { const i = WB.put[j], t = i != null ? WB.tiles[i].t : "", cl = WB.mark ? (t === c ? " ok" : " no") : j === WB.put.length ? " cur" : ""; return `<span class="hgs wbs${cl}"><b class="ko">${esc(WB.mark && WB.mark < 0 ? c : t)}</b></span>`; }).join("")}</div>
    ${WB.mark ? `<div class="gmfb ${WB.mark > 0 ? "ok" : "no"}"><b>${WB.mark > 0 ? "✓ " + esc(U("Correct!")) : "✕ " + esc(U("The answer is"))} <span class="ko">${esc(w.ko)}</span></b>${WB.mark < 0 ? `<span class="gfm">${esc(U("You built"))} <s class="ko">${esc(WB.put.map(i => WB.tiles[i].t).join(""))}</s></span>` : ""}<button type="button" class="gmnext" data-wb="next">${esc(U("Next"))} →</button></div>`
    : `<div class="xwtiles hgt">${WB.tiles.map((T, i) => `<button type="button" class="gblk ko${T.u ? " used" : ""}" data-wbt="${i}"${T.u ? " disabled" : ""}>${esc(T.t)}</button>`).join("")}</div>
    <div class="xwact"><button type="button" class="gmgo ghost" data-wb="back">⌫ ${esc(U("Erase"))}</button><button type="button" class="gmgo ghost" data-wb="hint">💡 ${esc(U("Hint"))} <small>−3</small></button><button type="button" class="gmx" data-wb="quit" aria-label="Stop">✕</button></div>`}</div></div>`; }
/* 듣고 빙고: a word is called, tap its meaning on the board; full lines = bingo */
let BG = null, BERR = 0, BO = Object.assign({lv: 1, a: "all"}, st.get(GMK + "-bg", {}));
const BLV = [{ko: "쉬움", en: "Easy", n: 3, ko1: 1}, {ko: "보통", en: "Normal", n: 4}, {ko: "어려움", en: "Hard", n: 5}];
async function bgStart(){ const lv = BLV[BO.lv], a = BO.a === "all" ? XAREAS[Math.floor(Math.random() * XAREAS.length)] : BO.a, N = lv.n * lv.n;
  BERR = 0; let pool; try { pool = await areaPool(a); } catch (e) { BERR = 1; return page(); }
  const seen = new Set(), W = [];
  for (const w of mix(pool, Math.random)){ if (W.length >= N) break; if (syl(w.ko) < 2 || !hasK(w.ko) || w.lo.length > 26 || seen.has(w.ko) || seen.has(w.lo)) continue; seen.add(w.ko); seen.add(w.lo); W.push(w); }
  if (W.length < N){ BERR = 1; return page(); }
  BG = {a, lv, W, calls: mix(W.map((_, i) => i), Math.random), at: 0, hit: new Set(), miss: 0, lines: 0, bad: -1, t0: Date.now()}; page(); bgCall(); }
function bgCall(){ stopPlay(); say(++P.tok, BG.W[BG.calls[BG.at]].ko); }
const bgLines = () => { const n = BG.lv.n, H = BG.hit, L = []; for (let i = 0; i < n; i++){ L.push([...Array(n)].map((_, j) => i * n + j)); L.push([...Array(n)].map((_, j) => j * n + i)); }
  L.push([...Array(n)].map((_, j) => j * n + j)); L.push([...Array(n)].map((_, j) => j * n + n - 1 - j)); return L.filter(l => l.every(k => H.has(k))); };
function bgTap(k){ if (BG.done || BG.hit.has(k)) return; const want = BG.calls[BG.at];
  if (k !== want){ BG.miss++; BG.bad = k; redraw("bg", bgCard); setTimeout(() => { if (BG){ BG.bad = -1; redraw("bg", bgCard); } }, 600); return; }
  BG.hit.add(k); const L = bgLines().length, nb = L > BG.lines; BG.lines = L; BG.flash = nb ? 1 : 0; BG.at++;
  if (L >= 3 || BG.at >= BG.calls.length){ BG.done = 1; BG.sec = Math.round((Date.now() - BG.t0) / 1000); stopPlay(); say(++P.tok, BG.W[k].ko); return page(); }
  redraw("bg", bgCard); setTimeout(() => { if (BG && !BG.done && document.querySelector("#gmp .bg")) bgCall(); }, nb ? 900 : 350); }
const bgScore = () => Math.max(0, BG.hit.size * 10 + BG.lines * 20 - BG.miss * 3);
function bgCard(){
  if (!BG) return `<div class="gcard2 bg">${head("듣고 빙고", esc(U("Listening bingo")))}<div class="gmhero"><img src="img/jey/jey.webp" alt=""><div>
    <p class="gmlead"><b>${esc(U("Listen to the word and tap its meaning on the board."))}</b><br>${esc(U("Fill a row, a column or a diagonal for BINGO! Three bingos and you win."))}</p></div></div>
    <div class="xwopt"><h4><span class="ko">난이도</span> ${esc(U("Level"))}</h4>${pickChips(BLV, BO.lv, "bglv")}<p class="xwlvd">${BLV[BO.lv].n}×${BLV[BO.lv].n}${BLV[BO.lv].ko1 ? " · " + esc(U("Korean shown with the sound")) : " · " + esc(U("Sound only"))}</p>
    <h4><span class="ko">문제 영역</span> ${esc(U("Words from"))}</h4>${areaChips(BO.a, "bga")}
    ${BERR ? `<p class="gmhint">${esc(U("Could not load the questions. Check the internet and try again."))}</p>` : ""}<button type="button" class="gmgo big" data-bg="new">▶ ${esc(U("Start"))}</button></div>
    <ul class="gmrule"><li><span>✓</span>${esc(U("Right box: 10 · bingo line: +20"))}</li><li><span>✕</span>${esc(U("Wrong box: −3"))}</li><li><span>🔊</span>${esc(U("Replay the word as often as you like"))}</li></ul></div>`;
  const sub = esc(U("Listening bingo")) + " · " + BG.lv.ko + " · " + esc(aName(BG.a)[1]), n = BG.lv.n, cur = BG.W[BG.calls[BG.at]], on = new Set(bgLines().flat());
  const board = `<div class="bgb" style="--bn:${n}">${BG.W.map((w, k) => `<button type="button" class="bgc${BG.hit.has(k) ? " hit" : ""}${on.has(k) ? " line" : ""}${BG.bad === k ? " bad" : ""}" data-bgc="${k}">${BG.hit.has(k) ? `<b class="ko">${esc(w.ko)}</b>` : ""}<span>${esc(w.lo)}</span></button>`).join("")}</div>`;
  if (BG.done) return `<div class="gcard2 bg">${head("듣고 빙고", sub)}<div class="gmend"><img src="img/jey/${BG.lines >= 3 ? "jey" : "byeori"}.webp" alt=""><div class="gme"><div class="gmsc"><b>${NF(bgScore())}</b><span>${esc(U("points"))}</span></div>
    <p class="gmmsg"><b class="ko">${BG.lines >= 3 ? "빙고! 🎉" : "다 들었어요!"}</b> ${esc(U(BG.lines >= 3 ? "Bingo!" : "All words called!"))}</p><p class="gmst">${esc(U("{n} bingo lines", {n: BG.lines}))} · ✕ ${BG.miss} · ${esc(U("{s} s", {s: BG.sec}))}</p>
    <div class="gmeb"><button type="button" class="gmgo" data-bg="new">↻ ${esc(U("New board"))}</button><button type="button" class="gmgo ghost" data-bg="quit">${esc(U("Change level or menu"))}</button></div></div></div>${board}</div>`;
  return `<div class="gcard2 gmrun bg">${head("듣고 빙고", sub, `🎯 <b>${BG.lines}</b>/3 · ✕ ${BG.miss} · ${esc(U("Score"))} <b>${NF(bgScore())}</b>`)}
    <div class="bgtop"><button type="button" class="gmplay" data-bg="say" aria-label="Listen">${spkSvg}</button><span class="bgw">${BG.lv.ko1 ? `<b class="ko">${esc(cur.ko)}</b>` : `<span>${esc(U("Which box is it?"))}</span>`}<small>${esc(U("Word {i}", {i: BG.at + 1}))}</small></span>${BG.flash ? `<b class="bgyay">BINGO!</b>` : ""}<button type="button" class="gmx" data-bg="quit" aria-label="Stop">✕</button></div>${board}</div>`; }
/* 끝말잇기: the next word starts with the last syllable of this one. Nouns from all menus (verbs ending in 다 left out, as in the real game) */
let KM = null, KERR = 0, KO = Object.assign({lv: 0}, st.get(GMK + "-km", {}));
const KLV = [{ko: "쉬움", en: "Easy", n: 8, cho: 1}, {ko: "보통", en: "Normal", n: 10}, {ko: "어려움", en: "Hard", n: 12, sec: 8}];
const cho = c => { const n = c.charCodeAt(0) - 0xAC00; return n >= 0 && n < 11172 ? CHO[Math.floor(n / 588)] : ""; };
async function kmStart(){ const lv = KLV[KO.lv]; KERR = 0; let pool = [];
  try { for (const a of XAREAS) pool = pool.concat(await areaPool(a)); } catch (e) { KERR = 1; return page(); }
  const by = new Map(), seen = new Set(); pool.forEach(w => { const k = w.ko; if (!/^[가-힣]{2,4}$/.test(k) || /다$/.test(k) || seen.has(k) || !hasK(k)) return; seen.add(k); const f = k[0]; if (!by.has(f)) by.set(f, []); by.get(f).push(w); });
  const all = [...seen].map(k => by.get(k[0]).find(w => w.ko === k));
  let best = []; for (let t = 0; t < 400 && best.length < lv.n + 1; t++){ let w = all[Math.floor(Math.random() * all.length)], ch = [w]; const used = new Set([w.ko]);
    while (ch.length < lv.n + 1){ const nx = mix((by.get(w.ko[w.ko.length - 1]) || []).filter(x => !used.has(x.ko)), Math.random).sort((a, b) => ((by.get(b.ko[b.ko.length - 1]) || []).length > 0) - ((by.get(a.ko[a.ko.length - 1]) || []).length > 0))[0]; if (!nx) break; ch.push(nx); used.add(nx.ko); w = nx; }
    if (ch.length > best.length) best = ch; }
  if (best.length < 5){ KERR = 1; return page(); }
  KM = {lv, C: best, at: 1, res: [], all, t0: Date.now()}; kmOpts(); page(); kmSay(); }
function kmOpts(){ const w = KM.C[KM.at], prev = KM.C[KM.at - 1], last = prev.ko[prev.ko.length - 1], o = [w], c0 = cho(last);
  const bad = new Set(KM.all.filter(x => x.ko[0] === last).map(x => kmLo(x.lo))), fit = x => x.ko[0] !== last && x.ko !== prev.ko && x.lo && !bad.has(kmLo(x.lo)) && !o.some(y => y.ko === x.ko || kmLo(y.lo) === kmLo(x.lo));
  for (const x of mix(KM.all, Math.random)){ if (o.length >= (KM.lv.cho ? 2 : 3)) break; if (fit(x) && (KM.lv.cho ? cho(x.ko[0]) === c0 : xwLike(last).includes(x.ko[0]) || x.ko[x.ko.length - 1] === last)) o.push(x); }
  for (const x of mix(KM.all, Math.random)){ if (o.length >= 4) break; if (fit(x) && (!KM.lv.cho || cho(x.ko[0]) !== c0) && (xwLike(last).includes(x.ko[0]) || x.ko[x.ko.length - 1] === last)) o.push(x); }
  for (const x of mix(KM.all, Math.random)){ if (o.length >= 4) break; if (fit(x)) o.push(x); }
  KM.opts = mix(o, Math.random); KM.pick = null; KM.qt = Date.now(); clearInterval(KM.tk); if (KM.lv.sec) KM.tk = setInterval(() => { if (!KM || KM.pick != null){ return; } if (!document.querySelector("#gmp .km")){ clearInterval(KM.tk); return; } const left = KM.lv.sec - (Date.now() - KM.qt) / 1000; if (left <= 0) kmAns(-1); else { const e = document.querySelector("#gmp .km .kmt b"); if (e) e.textContent = Math.ceil(left); } }, 200); }
function kmSay(){ stopPlay(); say(++P.tok, KM.C[KM.at - 1].ko); }
function kmAns(j){ if (KM.pick != null) return; clearInterval(KM.tk); const w = KM.C[KM.at], ok = j >= 0 && KM.opts[j] === w; KM.pick = j; KM.res.push({w, ok}); stopPlay(); say(++P.tok, w.ko); redraw("km", kmCard); }
function kmNext(){ KM.at++; if (KM.at >= KM.C.length){ KM.done = 1; KM.sec = Math.round((Date.now() - KM.t0) / 1000); return page(); } kmOpts(); redraw("km", kmCard); }
function kmCard(){
  if (!KM) return `<div class="gcard2 km">${head("끝말잇기", esc(U("Word chain")))}<div class="gmhero"><img src="img/jey/jey.webp" alt=""><div>
    <p class="gmlead"><b>${esc(U("A Korean word game: the next word starts with the last syllable of the word before."))}</b><br>${esc(U("학교 → 교실 → 실수 … Pick the word that keeps the chain going."))}</p></div></div>
    <div class="xwopt"><h4><span class="ko">난이도</span> ${esc(U("Level"))}</h4>${pickChips(KLV, KO.lv, "kmlv")}<p class="xwlvd">${esc(U("{n} links", {n: KLV[KO.lv].n}))} · ${esc(U(["Meanings + first sound", "Meanings only", "Meanings only · 8 seconds"][KO.lv]))}</p><p class="xwlvd">${esc(U("Words from all menus"))}</p>
    ${KERR ? `<p class="gmhint">${esc(U("Could not load the questions. Check the internet and try again."))}</p>` : ""}<button type="button" class="gmgo big" data-km="new">▶ ${esc(U("Start"))}</button></div>
    <ul class="gmrule"><li><span>🔗</span>${esc(U("Each right link: 10 points"))}</li><li><span>🔊</span>${esc(U("You hear each word"))}</li><li><span>🇰🇷</span>${esc(U("Koreans play this with friends"))}</li></ul></div>`;
  const chain = KM.C.slice(0, KM.at + (KM.pick != null ? 1 : 0)).map((w, i) => { const r = i ? KM.res[i - 1] : null; return `<span class="kmc${r ? (r.ok ? " ok" : " no") : ""}" data-mmsay="${esc(w.ko)}" role="button"><b class="ko">${esc(w.ko)}</b></span>`; }).join(`<i class="kma">→</i>`);
  const sc = KM.res.filter(r => r.ok).length * 10;
  if (KM.done) return `<div class="gcard2 km">${head("끝말잇기", esc(U("Word chain")) + " · " + KM.lv.ko)}<div class="gmend"><img src="img/jey/${sc >= (KM.C.length - 1) * 7 ? "jey" : "byeori"}.webp" alt=""><div class="gme"><div class="gmsc"><b>${NF(sc)}</b><span>${esc(U("/ {m} points", {m: NF((KM.C.length - 1) * 10)}))}</span></div>
    <p class="gmmsg"><b class="ko">${KM.res.every(r => r.ok) ? "한 번도 안 끊겼어요!" : "끝까지 이었어요!"}</b> ${esc(U(KM.res.every(r => r.ok) ? "Not one break!" : "You reached the end!"))}</p><p class="gmst">${esc(U("{r} of {n} right", {r: KM.res.filter(r => r.ok).length, n: KM.res.length}))} · ${esc(U("{s} s", {s: KM.sec}))}</p>
    <div class="kmch">${chain}</div><ul class="mmlist">${KM.C.map(w => `<li data-mmsay="${esc(w.ko)}" role="button"><b class="ko">🔊 ${esc(w.ko)}</b><span>${esc(w.lo)}</span></li>`).join("")}</ul>
    <div class="gmeb"><button type="button" class="gmgo" data-km="new">↻ ${esc(U("New chain"))}</button><button type="button" class="gmgo ghost" data-km="quit">${esc(U("Change level"))}</button></div></div></div></div>`;
  const prev = KM.C[KM.at - 1], last = prev.ko[prev.ko.length - 1], done = KM.pick != null, w = KM.C[KM.at];
  return `<div class="gcard2 gmrun km">${head("끝말잇기", esc(U("Word chain")) + " · " + KM.lv.ko, `🔗 <b>${KM.at}</b>/${KM.C.length - 1} · ${esc(U("Score"))} <b>${NF(sc)}</b>`)}
    <div class="kmbody"><div class="kmch">${chain}${done ? "" : `<i class="kma">→</i><span class="kmc q"><b class="ko"><u>${esc(last)}</u>…</b></span>`}</div>
    <div class="kmnow"><button type="button" class="gmplay" data-km="say" aria-label="Listen">${spkSvg}</button><div><b class="ko kmw">${esc(prev.ko.slice(0, -1))}<u>${esc(last)}</u></b><small>${esc(prev.lo)}</small></div>${KM.lv.sec && !done ? `<span class="kmt">⏱ <b>${KM.lv.sec}</b></span>` : ""}</div>
    <p class="hgask">${esc(U("Which word starts with {s}?", {s: last}))}</p>
    <div class="gmos kmo">${KM.opts.map((o, j) => { const c = done ? (o === w ? " right" : j === KM.pick ? " wrong" : " dim") : ""; return `<button type="button" class="gmo${c}${done ? " flip" : ""}" data-kmo="${j}"${done ? " disabled" : ""}><span class="on">${j + 1}</span><span class="ot">${done ? `<b class="ko">${esc(o.ko)}</b>` : ""}<span class="kml">${esc(o.lo)}</span></span>${KM.lv.cho && !done ? `<span class="kcho ko">${esc(cho(o.ko[0]))}…</span>` : ""}</button>`; }).join("")}</div>
    ${done ? `<div class="gmfb ${KM.opts[KM.pick] === w ? "ok" : "no"}"><b>${KM.opts[KM.pick] === w ? "✓ " + esc(U("Correct!")) : (KM.pick < 0 ? "⏱ " + esc(U("Time's up!")) + " " : "✕ ") + esc(U("The answer is"))} <span class="ko">${esc(w.ko)}</span></b><button type="button" class="gmnext" data-km="next">${esc(U("Next"))} →</button></div>` : `<div class="spft"><span></span><button type="button" class="gmx" data-km="quit" aria-label="Stop">✕</button></div>`}</div></div>`; }
document.addEventListener("click", e => { const t = e.target.closest && e.target.closest("[data-wblv],[data-wba],[data-wb],[data-wbt],[data-bglv],[data-bga],[data-bg],[data-bgc],[data-kmlv],[data-km],[data-kmo]"); if (!t || !GMq()) return;
  e.preventDefault(); e.stopPropagation(); const d = t.dataset, keep = () => { const y = scrollY; page(); if (scrollY !== y) scrollTo(0, y); };
  if (d.wblv != null || d.wba){ if (d.wblv != null) WO.lv = +d.wblv; else WO.a = d.wba; st.set(GMK + "-wb", WO); return keep(); }
  if (d.bglv != null || d.bga){ if (d.bglv != null) BO.lv = +d.bglv; else BO.a = d.bga; st.set(GMK + "-bg", BO); return keep(); }
  if (d.kmlv != null){ KO.lv = +d.kmlv; st.set(GMK + "-km", KO); return keep(); }
  const box = c => () => { if (window.JC_toBox) JC_toBox(c); fitRun(); };
  if (d.wb === "new") return void wbStart().then(box(".wb"));
  if (d.bg === "new") return void bgStart().then(box(".bg"));
  if (d.km === "new") return void kmStart().then(box(".km"));
  if (d.wb === "quit"){ WB = null; return page(); }
  if (d.bg === "quit"){ BG = null; stopPlay(); return page(); }
  if (d.km === "quit"){ if (KM) clearInterval(KM.tk); KM = null; return page(); }
  if (WB){ if (d.wbt != null) return wbTap(+d.wbt); if (d.wb === "back") return wbBack(); if (d.wb === "hint") return wbHint();
    if (d.wb === "say"){ if (!WB.mark && WB.lv.say > 0) WB.sayW = 1; stopPlay(); say(++P.tok, WB.Q[WB.at].ko); return redraw("wb", wbCard); }
    if (d.wb === "next"){ WB.at++; if (WB.at >= WB.Q.length){ WB.done = 1; WB.sec = Math.round((Date.now() - WB.t0) / 1000); return page(); } wbNew(); return redraw("wb", wbCard); } }
  if (BG){ if (d.bgc != null) return bgTap(+d.bgc); if (d.bg === "say") return bgCall(); }
  if (KM){ if (d.kmo != null) return kmAns(+d.kmo); if (d.km === "say") return kmSay(); if (d.km === "next") return kmNext(); }
}, true);
/* ---- 따라 말하기 (RYU 2026-12-22 "영역과 난이도를 선택하면 랜덤으로 문장이 나와서 따라서 발음하면 점수를 주는 게임 … 교탁 앞에 나와서 한 명씩 돌아가면서, 문제 수는 정하지 말고 다음 문제 / 앞으로").
   No fixed number of sentences: ← 이전 문장 / 다음 문장 → as long as you like. Sentences, meanings and sound: the lessons' own. The score = the recorder's (rec.js: speed, rhythm, intonation), made on the device. */
let RP = null, RERR = 0, RO = Object.assign({lv: 0, a: "all"}, st.get(GMK + "-rp", {}));
const RAREAS = ["K2", "K7", "K4", "K5", "K3", "K6", "LS"];   // TOPIK pages have no plain sentences: 듣기연습 instead
const RLV = [{ko: "쉬움", en: "Easy", mn: 3, mx: 8}, {ko: "보통", en: "Normal", mn: 9, mx: 14}, {ko: "어려움", en: "Hard", mn: 15, mx: 24}];
const rpMic = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
async function rpStart(){ const lv = RLV[RO.lv], as = RO.a === "all" ? RAREAS : [RO.a]; RERR = 0; const seen = new Set(), Q = [];
  try { for (const a of as){ await loadArea(a); for (const b of cache.get(a) || []) if (!isRv(b)) for (const s of sents(b)){ const n = syl(s[0]); if (n < lv.mn || n > lv.mx || seen.has(s[0]) || !/^[가-힣0-9 ,.?!]+$/.test(s[0]) || !hasK(s[0])) continue; seen.add(s[0]); Q.push({ko: s[0], lo: s[1]}); } } } catch (e) { RERR = 1; return page(); }
  if (Q.length < 5){ RERR = 1; return page(); }
  RP = {a: RO.a, lv, Q: mix(Q, Math.random), at: 0, top: 0, st: ""}; page(); rpSay(); }
const RW = () => JC_REC.W;   // word check, shared with the sentence recorder (src/rec.js)
const rpQ = () => RP.Q[RP.at];
function rpSay(){ rpHush(); stopPlay(); say(++P.tok, rpQ().ko); }
let RPA = null; const rpHush = () => { if (RPA){ try { RPA.pause(); } catch (e) {} RPA = null; } };
function rpGo(d){ const n = RP.at + d; if (n < 0) return; rpStop(1); rpHush(); stopPlay(); RP.st = ""; rpQ().roll = 0;
  if (n >= RP.Q.length) RP.Q = RP.Q.concat(mix(RP.Q.map(q => ({ko: q.ko, lo: q.lo})), Math.random));
  RP.at = n; RP.top = Math.max(RP.top, n); redraw("rp", rpCard); if (d > 0) rpSay(); }
function rpStop(cancel){ const r = RP && RP.rec; if (!r) return; if (r.ls) cancel ? r.ls.kill() : r.ls.stop(); if (cancel){ r.cancel = 1; RP.rec = null; } clearTimeout(r.tk); try { if (r.mr.state !== "inactive") r.mr.stop(); } catch (e) {} r.stream.getTracks().forEach(t => t.stop()); try { r.ac.close(); } catch (e) {} try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch (e) {} }
async function rpRec(){ if (RP.rec) return rpStop(); if (RP.st === "wait") return; const G0 = RP, q = rpQ(), T = window.JC_REC && JC_REC._t; rpHush(); stopPlay(); q.roll = 0; RP.st = "wait"; redraw("rp", rpCard); let stream;
  try { try { if (navigator.audioSession) navigator.audioSession.type = "play-and-record"; } catch (e) {} stream = await navigator.mediaDevices.getUserMedia({audio: {echoCancellation: true, noiseSuppression: true}}); } catch (e) { if (RP === G0){ RP.st = "deny"; redraw("rp", rpCard); } return; }
  await new Promise(r => setTimeout(r, 200)); if (RP !== G0 || rpQ() !== q || RP.st !== "wait"){ stream.getTracks().forEach(t => t.stop()); return; }
  const mt = ["audio/mp4", "audio/webm;codecs=opus", "audio/webm"].find(t => MediaRecorder.isTypeSupported(t)) || "", mr = new MediaRecorder(stream, mt ? {mimeType: mt} : undefined), parts = [], mp = T.model(q.ko);
  const ac = new (window.AudioContext || window.webkitAudioContext)(), an = ac.createAnalyser(); an.fftSize = 512; ac.createMediaStreamSource(stream).connect(an);
  const r = RP.rec = {mr, stream, ac, t0: Date.now()}, lim = Math.min(14, Math.max(4, Math.ceil(q.ko.length / 4) + 3)), lv = []; let top = 0; r.ls = RW().listen(stream.getAudioTracks()[0]); RP.st = "rec"; redraw("rp", rpCard);
  const tk = () => { if (!RP || RP.rec !== r) return; const a = new Uint8Array(an.fftSize); let v = 0; an.getByteTimeDomainData(a); for (const x of a) v = Math.max(v, Math.abs(x - 128) / 128); top = Math.max(top, v); lv.push(Math.min(1, v * 1.6)); if (lv.length > 40) lv.shift();
    document.querySelectorAll(".rp .rplive i").forEach((b, i) => b.style.height = Math.max(8, Math.round((lv[i - 40 + lv.length] || 0) * 100)) + "%"); if (Date.now() - r.t0 > lim * 1000) return rpStop(); r.tk = setTimeout(tk, 80); }; tk();
  mr.ondataavailable = e => { if (e.data && e.data.size) parts.push(e.data); };
  mr.onstop = async () => { if (r.cancel) return; if (RP === G0){ RP.st = "calc"; if (rpQ() === q) redraw("rp", rpCard); } const bl = new Blob(parts, {type: mr.mimeType || mt}); let me = null, md = null, sc = null;
    try { me = await T.peaksOf(await bl.arrayBuffer(), 40, 1); md = await mp; if (top < .01) me = null; if (me && md) sc = T.score(md, me); } catch (e) {}
    let wd = null; if (r.ls){ const h = await r.ls.done(); if (h.length) wd = RW().words(q.ko, h); } sc = RW().total(sc, wd);
    if (RP !== G0) return; RP.rec = null; if (q.url) URL.revokeObjectURL(q.url); q.prev = q.sc ? q.sc.tot : null; q.sc = sc; q.me = me; q.md = md; q.url = me ? URL.createObjectURL(me.wv || bl) : null; q.n = (q.n || 0) + 1; RP.st = sc ? "" : "none"; if (sc && !matchMedia("(prefers-reduced-motion:reduce)").matches){ const k = q.roll = Date.now(); setTimeout(() => { if (q.roll !== k) return; q.roll = 0; if (RP === G0 && rpQ() === q && !RP.st) redraw("rp", rpCard); }, RROLL(sc.tot) + 150); } if (rpQ() === q) redraw("rp", rpCard); };
  mr.start(); }
/* RYU 2026-12-22 "점수는 한번에 보여주지 말고 로터리처럼 돌아가다가": the digits spin like a slot machine and stop one by one from the left; stars, tip and the score list wait for the last one */
const RROLL = n => 1500 + (String(n).length - 1) * 900;
const rpReel = n => `<b class="rprl" aria-hidden="true">${[...String(n)].map((d, i) => { const L = 20 + i * 10 + +d; return `<span><i style="--n:${L};--t:${1500 + i * 900}ms">${Array.from({length: L + 1}, (_, k) => `<u>${k % 10}</u>`).join("")}</i></span>`; }).join("")}</b>`;
const rpMe = () => new Promise(res => { const q = rpQ(); rpHush(); if (!q.url) return res(); RPA = new Audio(q.url); RPA.onended = RPA.onerror = () => res(); RPA.play().catch(() => res()); });
async function rpBoth(){ rpHush(); stopPlay(); const tok = ++P.tok; await say(tok, rpQ().ko); if (tok !== P.tok || !RP) return; await new Promise(r => setTimeout(r, 350)); if (tok === P.tok) rpMe(); }
function rpCard(){
  if (!RP) return `<div class="gcard2 rp">${head("따라 말하기", esc(U("Say it after me")))}<div class="gmhero"><img src="img/jey/jey.webp" alt=""><div>
    <p class="gmlead"><b>${esc(U("Listen to the sentence, say it into the microphone and get a score."))}</b><br>${esc(U("Take turns in class. Go on as long as you like."))}</p></div></div>
    <div class="xwopt"><h4><span class="ko">난이도</span> ${esc(U("Level"))}</h4>${pickChips(RLV, RO.lv, "rplv")}<p class="xwlvd">${esc(U("Sentences of {a}–{b} syllables", {a: RLV[RO.lv].mn, b: RLV[RO.lv].mx}))}</p>
    <h4><span class="ko">문제 영역</span> ${esc(U("Sentences from"))}</h4>${areaChips(RO.a, "rpa", RAREAS)}
    ${RERR ? `<p class="gmhint">${esc(U("Could not load the questions. Check the internet and try again."))}</p>` : ""}<button type="button" class="gmgo big" data-rp="new">▶ ${esc(U("Start"))}</button></div>
    <ul class="gmrule"><li><span>∞</span>${esc(U("No fixed number of sentences"))}</li><li><span>💯</span>${esc(U(RW().SR ? "100 points: right words, speed, rhythm, intonation" : "100 points: speed, rhythm, intonation"))}</li><li><span>🔒</span>${esc(U("The app keeps no recording"))}</li></ul><p class="gmnote rpnote">${esc(U(RW().SR ? "To check the words, your voice is sent to the browser maker (Chrome = Google)." : "Here only the sound is compared. For the word check, use Chrome or Edge on a computer or Android."))}</p></div>`;
  const q = rpQ(), sc = q.sc, on = RP.st === "rec", bars = (pk, c) => `<span class="rpw ${c}">${Array.from({length: 40}, (_, i) => `<i style="height:${Math.max(8, Math.round((pk && pk[i] || 0) * 100))}%"></i>`).join("")}</span>`;
  const done = RP.Q.slice(0, RP.top + 1).map((x, i) => [i, x]).filter(x => x[1].sc).slice(-12);
  const msg = sc && (sc.tot >= 90 ? "완벽해요!" : sc.tot >= 75 ? "잘했어요!" : sc.tot >= 60 ? "좋아요!" : "한 번 더 해 봐요.");
  const mid = on ? `<div class="rpmid"><b class="rpon"><i></i>듣고 있어요</b><span class="rpw rplive">${"<i></i>".repeat(40)}</span></div>`
    : RP.st === "wait" ? `<div class="rpmid"><b>마이크를 준비하고 있어요…</b></div>` : RP.st === "calc" ? `<div class="rpmid"><b>점수를 매기고 있어요…</b></div>`
    : RP.st === "deny" ? `<div class="rpmid"><b>마이크가 꺼져 있어요</b><span>${"이 사이트에 마이크를 허용한 뒤 다시 눌러 주세요."}</span></div>` : RP.st === "none" ? `<div class="rpmid"><b>소리가 안 들렸어요. 다시 말해 보세요.</b></div>`
    : sc ? `<div class="rpres${q.roll ? " roll" : ""}">${sc.wd ? `<p class="rphd">${RW().html(sc.wd)}</p>` : RW().SR ? `<p class="rphd"><small>단어는 확인하지 못해서 소리만 비교했어요.</small></p>` : ""}<div class="rpsc">${q.roll ? rpReel(sc.tot) : `<b>${sc.tot}</b>`}<span>점</span></div><div class="rpin"><p><span class="rpst" aria-label="${sc.stars} / 5">${"★".repeat(sc.stars)}<i>${"★".repeat(5 - sc.stars)}</i></span><b class="ko">${msg}</b>${q.prev != null && q.prev !== sc.tot ? `<em class="${sc.tot > q.prev ? "up" : ""}">${sc.tot > q.prev ? "▲" : "▼"}${Math.abs(sc.tot - q.prev)}</em>` : ""}</p>
      ${sc.snd ? `<p class="rpsub">속도 <b>${sc.sp}</b> · 리듬 <b>${sc.rh}</b>${sc.it != null ? ` · 억양 <b>${sc.it}</b>` : ""}</p>` : ""}<p class="rptip">💡 ${esc(sc.tip)}</p></div>
      <div class="rpcmp"><button type="button" data-rp="say"><b>▶ 원음</b>${bars(q.md && q.md.pk, "m")}</button>${q.url ? `<button type="button" data-rp="me"><b>▶ 나</b>${bars(q.me && q.me.pk, "me")}</button>` : ""}</div></div>`
    : `<div class="rpmid"><b>듣고, 마이크를 누르고 따라 말해 보세요</b></div>`;
  return `<div class="gcard2 gmrun rp">${head("따라 말하기", esc(U("Say it after me")) + " · " + RP.lv.ko + " · " + esc(RP.a === "all" ? "전체" : aName(RP.a)[1]), `<b>${RP.at + 1}</b>번째 문장 <button type="button" class="gmx" data-rp="quit" aria-label="Stop">✕</button>`)}
    <div class="rpbody"><div class="rpq${syl(q.ko) > 14 ? " l" : ""}"><b class="ko">${esc(q.ko)}</b><span>${esc(q.lo)}</span></div>
    <div class="rpbt"><button type="button" class="rps" data-rp="say"><span class="gmplay">${spkSvg}</span><small>듣기</small></button><button type="button" class="rps mic${on ? " on" : ""}" data-rp="rec"><span class="gmplay">${on ? '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>' : rpMic}</span><small>${on ? "다 했어요" : sc ? "다시 말하기" : "말하기"}</small></button><button type="button" class="rps" data-rp="both"${sc && !on ? "" : " disabled"}><span class="gmplay">⇄</span><small>번갈아 듣기</small></button></div>
    ${mid}
    <div class="rpnav"><button type="button" class="gmgo big ghost" data-rp="prev"${RP.at ? "" : " disabled"}>← <span class="ko">이전 문장</span></button><button type="button" class="gmgo big rpnx" data-rp="next"><span class="ko">다음 문장</span> →</button></div>
    ${done.length ? `<div class="rplog"><small>지금까지</small>${done.map(([i, x]) => `<button type="button" data-rpat="${i}"${i === RP.at ? ' aria-current="true"' : ""}>${i + 1}번 <b>${x.roll ? "…" : x.sc.tot}</b></button>`).join("")}</div>` : ""}</div></div>`; }
document.addEventListener("click", e => { const t = e.target.closest && e.target.closest("[data-rplv],[data-rpa],[data-rp],[data-rpat],[data-gpsub],.group"); if (!t) return;
  const d = t.dataset; if (d.gpsub != null || t.classList.contains("group")){ if (RP) { rpStop(1); rpHush(); RP.st = ""; } return; } if (!GMq()) return; e.preventDefault(); e.stopPropagation();
  if (d.rplv != null || d.rpa){ if (d.rplv != null) RO.lv = +d.rplv; else RO.a = d.rpa; st.set(GMK + "-rp", RO); const y = scrollY; page(); if (scrollY !== y) scrollTo(0, y); return; }
  if (d.rp === "new") return void rpStart().then(() => { if (window.JC_toBox) JC_toBox(".rp"); fitRun(); });
  if (!RP) return; if (d.rpat != null) return rpGo(+d.rpat - RP.at);
  if (d.rp === "quit"){ rpStop(1); rpHush(); stopPlay(); RP = null; return page(); }
  if (d.rp === "rec") return void rpRec(); if (RP.rec) { if (d.rp === "next" || d.rp === "prev") rpGo(d.rp === "next" ? 1 : -1); return; }
  if (d.rp === "say") return rpSay(); if (d.rp === "me"){ stopPlay(); return void rpMe(); } if (d.rp === "both") return void rpBoth();
  if (d.rp === "next") return rpGo(1); if (d.rp === "prev") return rpGo(-1);
}, true);
/* lectern keys: ← → (and a presenter's PageUp / PageDown) = sentence, space = speak / stop */
window.addEventListener("keydown", e => { if (!RP || !GMq() || PSUB !== 11 || e.metaKey || e.ctrlKey || e.altKey || /input|textarea/i.test((e.target || {}).tagName || "")) return;
  const k = {ArrowLeft: -1, PageUp: -1, ArrowRight: 1, PageDown: 1, " ": 0}[e.key]; if (k == null) return; e.preventDefault(); e.stopImmediatePropagation(); k ? rpGo(k) : rpRec(); }, true);
window.__RP = () => RP;
window.__MG2 = () => ({WB, BG, KM});   // used by test scripts
/* ---- clicks ---- */
document.addEventListener("click", e => { const t = e.target.closest && e.target.closest("[data-gmgo],[data-gmo],[data-gmn],[data-gmx],[data-gmsay],[data-gmkm],[data-gmp],[data-gmb],[data-gmtab],[data-gpsub],[data-gday],[data-gdare]");
  if (!t){ if (GMq() && dockLeaves(e.target)) closeNow(); return; }
  e.preventDefault(); e.stopPropagation(); const d = t.dataset;
  if (d.gmtab){ if (GMq()) { PSUB = 0; drawSubs(); page(); return; } if (P.mode) stopPlay(); location.hash = "game"; return; }
  if (d.gpsub != null){ PSUB = +d.gpsub; if (R && R.daily && R.done) R = null; drawSubs(); page(); if (PSUB === 1) send(true); return; }
  if (d.gdare){ dareClick(d.gdare); return; }
  if (d.gday){ PERR = 0; dailyStart().then(() => { if (window.JC_toBox) JC_toBox(".gmrun"); fitRun(); }); return; }   // v1.180.2: phone, the question comes up to the top
  if (d.gmgo){ const b = bundle(S.code); if (b){ start(d.gmgo, b); if (window.JC_toBox) JC_toBox(".gmrun"); fitRun(); } return; }
  if (d.gmx){ clearInterval(tick); stopPlay(); R = null; draw(); return; }
  if (d.gmsay){ const q = R && R.qs[R.at]; if (q){ stopPlay(); say(++P.tok, q.say); } return; }
  if (d.gmkm){ const q = R && R.qs[R.at]; if (q && q.prev){ stopPlay(); say(++P.tok, q.prev.ko); } return; }
  if (d.gmo != null){ const q = R && R.qs[R.at]; if (q && q.opts) answer(q.opts[+d.gmo]); return; }
  if (d.gmn){ next(); return; }
  if (d.gmp != null){ odTap(+d.gmp, false); return; }
  if (d.gmb != null){ odTap(+d.gmb, true); return; }
}, true);
/* keys while a game is on screen: 1–4 = choice, Enter = next, Space = hear again (before the core keys) */
document.addEventListener("keydown", e => { if (!R || R.done || !(GMq() || S.mode === "game") || e.ctrlKey || e.metaKey || e.altKey) return; const tn = e.target && e.target.tagName; if (tn === "INPUT" || tn === "TEXTAREA" || tn === "SELECT") return;
  const q = R.qs[R.at]; if (!q) return;
  if (/^[1-4]$/.test(e.key) && q.opts && R.pick == null){ e.preventDefault(); e.stopImmediatePropagation(); answer(q.opts[+e.key - 1]); return; }
  if (e.key === "Enter" && R.pick != null && !(R.gid === "ls" && !R.daily)){ e.preventDefault(); e.stopImmediatePropagation(); next(); return; }
  if (e.key === " " && q.k === "ls"){ e.preventDefault(); e.stopImmediatePropagation(); stopPlay(); say(++P.tok, q.say); } }, true);

/* keys (RYU 2026-12-17 "Game에 [G], 묶음 재생은 [M]"): G = 게임 mode, M = 묶음 재생 (again = stop), in front of core keys v1.5 where G was 묶음 재생.
   Same guards as the core keys; Korean keyboard ㅎ / ㅡ too. Phones show no key badges (PC and pad only). */
document.addEventListener("keydown", e => { if (e.ctrlKey || e.metaKey || e.altKey || $("kbhelp") || $("lsets")) return; const t = e.target, tn = t && t.tagName;
  if (tn === "INPUT" || tn === "TEXTAREA" || tn === "SELECT" || (t && t.isContentEditable)) return;
  const k = (e.key || "").toLowerCase(), g = e.code === "KeyG" || k === "g" || k === "ㅎ", m = e.code === "KeyM" || k === "m" || k === "ㅡ"; if (!g && !m) return;
  e.preventDefault(); e.stopImmediatePropagation(); const c = $("controls"); if (!c || c.hidden || GMq()) return;
  if (g){ const b = $("m-game"); if (b && S.mode !== "game") b.click(); return; }
  const r = $("ctlrep"); if (r && !r.hidden) playBundle(false, PL.here()); }, true);
window.__GR = () => R;   // test scripts
window.JC_GAME = {page: () => page(), pkey: () => pkey(), sub: n => { PSUB = n; if (GMq()){ drawSubs(); page(); } }, psub: () => PSUB, clear: () => { if (R && R.dare && R.dare.cls){ clearInterval(tick); R = null; } }, cls: fix => { PERR = 0; R = null; return dailyStart(fix).then(() => { if (window.JC_toBox) JC_toBox(".gmrun"); fitRun(); }); }, open: () => { location.hash = "game"; },
  /* v1.194.0: the 단원 of a challenge menu for the teacher's 겨루기 설정: [[sub code, Korean name, 묶음]] */
  groups: async a => { await loadArea(a); const n = {}; (cache.get(a) || []).filter(b => !b.info && !isRv(b) && !/-99$/.test(b.code)).forEach(b => { const g = subOf(b.code); n[g] = (n[g] || 0) + 1; }); return Object.keys(n).map(g => [g, (SUBS[g] || [g])[0], n[g]]); }, qs: dailyQs, pt: ptOf, start: (g) => { const b = bundle(S.code); if (b) start(g, b); }, state: () => R, draw: () => draw()};
if (GMq()){ drawAll(); drawMine(); } else drawGroups();
})();
