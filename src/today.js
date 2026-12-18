/* ---------- 오늘 할 일 (RYU 2026-12-18 "1단계를 준비해서 시안을 보여줘", "A2도 모두 적용해봐"), JeyCampus only (SpeakWorld learners are self-motivated, RYU).
   Proposal doc https://claude.ai/artifact/SooW5s7oMuPmqLjzPB7A2Z, phase 1:
   A1 오늘 카드: three things a day, right above the main menu — ① 오늘 묶음 (the study path's next lesson, else NEXT), ② 3분 복습, ③ 오늘의 도전 (게임 tab).
      ① is done once any lesson counted today (1 minute, S.td.l), ② when today's review was finished, ③ when today's challenge was played (kolearn-en-game cl["day|lang"]).
   A2 3분 복습: words of lessons studied on earlier days come back after 1 · 3 · 7 · 14 · 30 days (kolearn-en-srs). Right = next gap, wrong = back to 1 day.
      Words marked ★ (= "I know it", same ★ as 종합정리) never come back. Up to 6 words a day: words that are due first, then new words of the most recent lessons.
   A4 쉬는 날: one missed day a week (Mon–Sun) does not break 연속 학습; MINE.streak is wrapped here, so 내 학습, the side panels and this card agree.
   A5 a small strip after a lesson counts (오늘 n묶음 · 연속 n일 · what is left today), with a Jey sticker at 3 · 7 · 14 · 30 · 50 · 100 days.
   E1/E3 phone: this card takes the place of the three number cards (numbers go on its head line); a new learner sees "처음 오셨네요" + the first lesson.
   A3 ⏰ 매일 알림: a daily event at the chosen time in the phone's own calendar (.ics) or Google Calendar; it opens #today. No server.
   Words: Korean big, the explanation language small (English source, TODAY_TX later like guide-tx). Spliced into app.js's IIFE by build.js, after game.js. */
(() => {
const H = document.documentElement, LK = "kolearn-en-", SK = LK + "srs", DK = LK + "today", AK = LK + "alarm";
const TX = (window.TODAY_TX || {})[LG] || {};
const U = (s, o) => { let v = TX[s] || s; if (o) for (const k in o) v = v.split("{" + k + "}").join(o[k]); return v; };
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]));
const st = {get: (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }};
const today = () => MINE.day(new Date());
const addD = (d, n) => { const x = new Date(d + "T12:00:00"); x.setDate(x.getDate() + n); return MINE.day(x); };
const gapD = (a, b) => Math.round((Date.parse(b + "T12:00:00") - Date.parse(a + "T12:00:00")) / 864e5);
const rowOf = c => IDX[byCode.get(c)];
const isRvC = c => /-99$/.test(c);
const isInfo = c => { const r = rowOf(c); return !r || r[3] === "info"; };
const NF = n => Number(n || 0).toLocaleString("en-US");

/* ---- A4 쉬는 날: one missed day per week (Monday–Sunday) keeps the streak; a rest day is not counted as a study day ---- */
const wk = d => { const x = new Date(d + "T12:00:00"); x.setDate(x.getDate() - (x.getDay() + 6) % 7); return MINE.day(x); };
function streakInfo(days){ const set = new Set(days || []), t = today(); let d = set.has(t) ? t : addD(t, -1), n = 0; const rests = [];
  for (let k = 0; k < 800; k++){
    if (set.has(d)){ n++; d = addD(d, -1); continue; }
    if (n && !rests.some(r => wk(r) === wk(d)) && set.has(addD(d, -1))){ rests.push(d); d = addD(d, -1); continue; }
    if (!n && d !== t && !rests.length && set.has(addD(d, -1)) && !rests.some(r => wk(r) === wk(d))){ rests.push(d); d = addD(d, -1); continue; }   // yesterday missed, the day before studied
    break; }
  if (!n) return {n: 0, rests: [], left: 1};
  return {n, rests, left: rests.some(r => wk(r) === wk(t)) ? 0 : 1}; }
const _streak = MINE.streak; MINE.streak = days => streakInfo(days).n;
const MILE = [3, 7, 14, 30, 50, 100, 200, 365];

/* ---- A2 3분 복습 ---- */
const GAPS = [1, 3, 7, 14, 30], PER = 6;
let SR = st.get(SK, null); if (!SR || typeof SR !== "object" || !SR.w) SR = {w: {}};
const ssave = () => st.set(SK, SR);
const known = () => new Set(Object.keys(S.star || {}).map(k => k.split("::").slice(1).join("::")));
const clean = w => String(w || "").replace(/\(.*?\)|[①-⑩]/g, "").trim();
/* words of a lesson: its word list first, then the words under its sentences (grammar lessons have few headwords) */
function wordsOf(b){ const o = [], seen = new Set(), add = w => { const ko = clean(w[0]); if (ko && w[2] && !seen.has(ko) && ko.length <= 12){ seen.add(ko); o.push({ko, pr: w[1] || "", lo: String(w[2]).replace(/\s*\(.*?\)\s*$/, ""), b: b.code}); } };
  [].concat(b.w || [], b.f || []).forEach(add); [].concat(b.w || [], b.f || []).forEach(w => (w[3] || []).forEach(e => (e[3] || []).forEach(add))); return o; }
/* lessons studied before today, newest first */
const earlier = () => Object.entries(S.seen || {}).filter(([c, d]) => d < today() && byCode.has(c) && !isRvC(c) && !isInfo(c)).sort((a, b) => a[1] < b[1] ? 1 : a[1] > b[1] ? -1 : 0).map(x => x[0]);
const dueList = () => { const t = today(), K = known(); return Object.entries(SR.w).filter(([k, v]) => v.s < GAPS.length && v.due <= t && !K.has(k)).sort((a, b) => a[1].due < b[1].due ? -1 : 1); };
/* how many words today's review will have (without loading lesson data: new words are only promised when there are earlier lessons) */
function rvCount(){ const d = dueList().length; return Math.min(PER, d + (earlier().length ? PER : 0)); }
async function pickWords(){ const t = today(), K = known(), out = [], used = new Set(), pool = [];
  const need = async c => { const a = areaOf(c); try { await loadArea(a); } catch (e) {} return bundle(c); };
  for (const [ko, v] of dueList()){ if (out.length >= PER) break; const b = await need(v.b), w = b && wordsOf(b).find(x => x.ko === ko);
    if (w){ out.push(w); used.add(ko); pool.push(...wordsOf(b)); } else if (v.lo){ out.push({ko, pr: v.pr || "", lo: v.lo, b: v.b}); used.add(ko); } }
  for (const c of earlier().slice(0, 8)){ const b = await need(c); if (!b) continue; const W = wordsOf(b); pool.push(...W);
    let k = 0; for (const w of W){ if (out.length >= PER || k >= 3) break; if (!used.has(w.ko) && !SR.w[w.ko] && !K.has(w.ko)){ out.push(w); used.add(w.ko); k++; } } }   // up to 3 new words a lesson, so a few lessons mix
  return {words: out, pool}; }
function mkQs(words, pool){ const r = Math.random, mix = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--){ const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  return mix(words).map(w => { const seen = new Set([w.lo, w.ko]), wr = [];
    for (const o of mix(pool)){ if (wr.length === 3) break; if (!seen.has(o.lo) && !seen.has(o.ko)){ seen.add(o.lo); seen.add(o.ko); wr.push(o.lo); } }
    return Object.assign({}, w, {opts: mix([w.lo].concat(wr))}); }).filter(q => q.opts.length === 4); }
let RV = null;   // the running review: {qs, at, pick, right, res: [[ko, ok, nextDay]]}
async function rvStart(){ stopPlay(); RV = {load: 1}; rvDraw(); const {words, pool} = await pickWords(); const qs = mkQs(words, pool);
  if (!qs.length){ RV = {empty: 1}; rvDraw(); return; }
  RV = {qs, at: 0, pick: null, right: 0, res: [], t0: Date.now()}; rvDraw(); rvHear(); }
function rvHear(){ const q = RV && RV.qs && RV.qs[RV.at]; if (!q) return; stopPlay(); const tok = ++P.tok; setTimeout(() => { if (RV && RV.qs && RV.qs[RV.at] === q) say(tok, q.ko); }, 150); }
function rvAnswer(v){ const q = RV.qs[RV.at]; if (!q || RV.pick != null) return; RV.pick = v; const ok = v === q.lo, t = today(), o = SR.w[q.ko];
  /* s = the gap now in use (GAPS[s] days): a new word right → 3 days, then 7, 14, 30, then learned; wrong → back to 1 day */
  const s = ok ? (o ? o.s + 1 : 1) : 0, nx = s >= GAPS.length ? "" : addD(t, GAPS[s]);
  SR.w[q.ko] = {b: q.b, s: Math.min(s, GAPS.length), due: nx || "9999", pr: q.pr, lo: q.lo, at: t}; ssave(); if (ok) RV.right++; RV.res.push([q, ok, nx]);
  rvDraw(); if (ok) setTimeout(() => { if (RV && RV.pick === v && RV.qs[RV.at] === q) rvNext(); }, 900); }
function rvNext(){ RV.at++; RV.pick = null; if (RV.at >= RV.qs.length){ RV.done = 1; const d = st.get(DK, {}); d[today()] = Object.assign(d[today()] || {}, {rv: RV.right + "/" + RV.qs.length}); st.set(DK, d); try { ST.log("review", "srs", RV.right); } catch (e) {} draw(); }
  rvDraw(); if (!RV.done) rvHear(); }
const when = d => { if (!d) return U("learned!"); const n = gapD(today(), d); return n <= 1 ? "내일" : n + "일 뒤"; };
function rvDraw(){ let ov = $("tdrv"); if (!RV){ if (ov) ov.remove(); H.classList.remove("tdrvon"); return; }
  if (!ov){ ov = document.createElement("div"); ov.id = "tdrv"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); document.body.appendChild(ov); }
  H.classList.add("tdrvon"); const N = RV.qs ? RV.qs.length : 0;
  const top = `<div class="rvh"><div class="tt"><span class="mgl ko">3분 복습</span><span class="mgk">${esc(U("3-minute review"))}${N ? " · " + (RV.done ? N : RV.at + 1) + "/" + N : ""}</span></div><button type="button" class="rvx" data-tdrv="x" aria-label="${esc(U("Close"))}">✕</button></div>`;
  let body = "";
  if (RV.load) body = `<p class="rvmsg">${esc(U("Getting your words…"))}</p>`;
  else if (RV.empty) body = `<div class="rvend"><img src="img/jey/jey.webp" alt=""><p class="rvmsg"><b>${esc(U("Nothing to review yet."))}</b><br>${esc(U("Words of the lessons you study today come back here tomorrow."))}</p><button type="button" class="tdgo" data-tdrv="x">${esc(U("OK"))}</button></div>`;
  else if (RV.done){ const ok = RV.right, all = N;
    body = `<div class="rvend"><img src="img/jey/${ok >= all * .7 ? "jey" : "byeori"}.webp" alt=""><div class="rvsc"><b>${ok}</b><span>/ ${all}</span></div><p class="rvmsg">${esc(U(ok === all ? "All right! These words come back later, a little further apart." : "The words you missed come back tomorrow."))}</p>
      <ul class="rvres">${RV.res.map(([q, o, nx]) => `<li class="${o ? "ok" : "no"}"><span class="mk" aria-hidden="true">${o ? "✓" : "✗"}</span><b class="ko">${esc(q.ko)}</b><span class="m">${esc(q.lo)}</span><span class="nx ko">${esc(when(nx))}</span></li>`).join("")}</ul>
      <button type="button" class="tdgo" data-tdrv="x">${esc(U("Back to today"))}</button></div>`; }
  else { const q = RV.qs[RV.at];
    body = `<div class="rvbar"><i style="width:${Math.round(RV.at / N * 100)}%"></i></div><div class="rvq"><button type="button" class="rvspk" data-tdrv="say" aria-label="${esc(U("Listen again"))}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/></svg></button>
      <div class="rvw"><b class="ko">${esc(q.ko)}</b><small${RV.pick != null && q.pr ? "" : ' class="hold" aria-hidden="true"'}>${esc(q.pr || "") || "&nbsp;"}</small></div><p class="rvfrom ko">${esc(rowOf(q.b) ? rowOf(q.b)[1] : "")}${SR.w[q.ko] && RV.pick == null ? ` · ${esc(U("review"))}` : ""}</p><button type="button" class="tdgo rvnx${RV.pick != null && RV.pick !== q.lo ? "" : " hold"}" data-tdrv="next"${RV.pick != null && RV.pick !== q.lo ? "" : ' tabindex="-1" aria-hidden="true"'} aria-label="${esc(U("Next"))}"><span class="nxt">${esc(U("Next"))} </span>→</button></div>
      <div class="rvo">${q.opts.map(o => `<button type="button" class="rvc${RV.pick == null ? "" : o === q.lo ? " right" : o === RV.pick ? " wrong" : " dim"}" data-tdpick="${esc(o)}">${esc(o)}</button>`).join("")}</div>`; }
  ov.innerHTML = `<div class="rvbg" data-tdrv="x"></div><div class="rvcard">${top}${body}</div>`; }

/* ---- A1 오늘 카드 ---- */
const gameDone = () => { const g = st.get(LK + "game", {}); return !!(g.cl && g.cl[today() + "|" + LG]); };
const rvDone = () => { const d = st.get(DK, {}); return d[today()] && d[today()].rv; };
const tdL = () => { const td = MINE.fresh(S.td, () => ({l: 0, q: 0})); return td.l || 0; };
function nextLesson(){ const L = IDX.filter(r => r[3] !== "info" || /-99$/.test(r[0])), seen = S.seen || {}, isS = r => seen[r[0]];
  const GD = st.get(LK + "guide", null), ck = st.get(LK + "guideck", {});
  if (GD && window.JC_GUIDE && JC_GUIDE.next){ const nx = JC_GUIDE.next(); if (nx) return [nx, 1]; }   // RYU 2026-12-18 "학습안내 좌측과 서로 달라": the same lesson as 학습안내 오늘 할 일
  if (GD && window.JC_GUIDE){ try { const q = JC_GUIDE.seq(GD.o || {}); const nx = q.find(c => !(ck[c] && ck[c] !== "x") && !seen[c]) || q.find(c => !(ck[c] && ck[c] !== "x")); if (nx) return [nx, 1]; } catch (e) {} }
  if (!seen[S.code] && !isInfo(S.code)) return [S.code, 0];   // the lesson on screen, when it is new
  const r = MINE.next(L, L.findIndex(x => x[0] === S.code), isS); return r ? [r[0], 0] : [S.code, 0]; }
const ordNo = c => { try { return ordParts(c).join(""); } catch (e) { return c; } };
const isNew = () => !Object.keys(S.seen || {}).length;
const IC = {
  l: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5V5a2 2 0 0 1 2-2h13v16H6.5A2.5 2.5 0 0 0 4 21.5"/><path d="M8 7h7M8 11h5"/></svg>',
  r: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/><path d="M12 8v4l3 2"/></svg>',
  g: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/></svg>',
  ok: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>'};
/* RYU 2026-12-18 18:36 "너무 두껍지 않게 컴팩트하게": one row of three small tiles (icon + Korean name + one short line); 매일 알림 = ⏰ in the head (opens a small row);
   the rest day = 🛌 beside 🔥; all three done = the head says so (no extra banner) */
let ALO = false;
function item(k, done, ko, sub, dis, tip){ return `<button type="button" class="tdi${done ? " done" : ""}${dis ? " dis" : ""}" data-td="${k}"${dis ? " disabled" : ""}${tip ? ` title="${esc(tip)}"` : ""}><span class="tdic" aria-hidden="true">${done ? IC.ok : IC[k]}</span><span class="tdtx"><b class="ko">${esc(ko)}</b><span class="tds">${sub}</span></span><span class="tdgo2" aria-hidden="true">${dis ? "" : "›"}</span></button>`; }
function card(){ const nw = isNew(), l = tdL(), [nx, onPath] = nextLesson(), r = rowOf(nx), rv = rvDone(), gd = gameDone(), n = rvCount(), si = streakInfo(S.days);
  const done = [l > 0, !!rv, gd], k = done.filter(Boolean).length, all = k === 3;
  const pr = (() => { const L = IDX.filter(x => x[3] !== "info" || /-99$/.test(x[0])), s = S.seen || {}; return MINE.prog(L, x => s[x[0]]).pct; })();
  /* RYU 2026-12-18: always the NEXT lesson (= 학습안내 오늘 할 일 first line); after studying, today's count shows small as ✓n */
  const lc = r ? nx : "";
  const lsub = lc ? `${l > 0 ? `<em class="tdn">✓${l}</em>` : ""}<span class="tdno">${esc(ordNo(lc))}</span><span class="ko">${esc(rowOf(lc)[1])}</span>` : "";
  const rest = !nw && si.n && si.rests.length && si.rests[0] >= addD(today(), -6) ? si.rests[0] : "";
  const items = [
    item("l", l > 0, nw ? "첫 묶음" : l > 0 ? "다음 묶음" : "오늘 묶음", lsub, false, U(nw ? "Your first lesson" : l > 0 ? "Next lesson" : "Today's lesson") + (onPath ? " · " + U("my path") : "")),
    item("r", !!rv, "3분 복습", rv ? `<span>✓ ${esc(rv)}</span>` : n && !nw ? `<span>${esc(U("{n} words", {n}))}</span>` : `<span>${esc(U("from tomorrow"))}</span>`, !rv && (!n || nw), U("3-minute review: words of earlier days come back")),
    item("g", gd, "오늘의 도전", `<span>${esc(U(gd ? "see the rank" : "10 Qs"))}</span>`, false, U("Today's challenge: 10 questions, your country's score"))];
  const hk = nw ? "처음 오셨네요" : all ? "오늘 할 일 끝!" : "오늘 할 일", hs = nw ? U("Start with one lesson") : all ? U("See you tomorrow") + " 🎉" : U("Today") + ` · ${k}/3`;
  const A = st.get(AK, null), tm = A && A.t || "21:00";
  const opts = ["07:30", "08:00", "12:00", "18:00", "20:00", "21:00", "22:00"].map(x => `<option${x === tm ? " selected" : ""}>${x}</option>`).join("");
  const alrow = ALO ? `<div class="tdfoot"><span class="tdal"><b class="ko">매일 알림</b><small>${esc(U("A daily reminder in your calendar"))}</small></span><select id="tdtime" aria-label="${esc(U("Time"))}">${opts}</select><button type="button" class="tdcal" data-tdcal="ics">📅 ${esc(U("Calendar"))}</button><button type="button" class="tdcal" data-tdcal="g">Google</button></div>` : "";
  const side = `<span class="tdst${si.n ? " on" : ""}" title="${esc(U("{n} days in a row", {n: si.n}))}"><span aria-hidden="true">🔥</span><b>${si.n}</b>일</span>${rest ? `<span class="tdrs" title="${esc(U("{d} was your rest day. Streak kept.", {d: rest.slice(5).replace("-", "/")}))}" aria-label="${esc(U("Rest day used this week"))}">🛌</span>` : ""}<span class="tdpr ko">진도 <b>${pr}%</b></span><button type="button" class="tdalb${A ? " set" : ""}" data-tdal="1" aria-expanded="${ALO}" title="${esc(U("Daily reminder"))}"><span aria-hidden="true">⏰</span>${A ? `<small>${esc(A.t)}</small>` : ""}</button>`;
  return `<div class="tdh"><div class="tt"><span class="mgl ko">${hk}</span><span class="mgk">${esc(hs)}</span></div><span class="side">${side}</span><span class="mgw ko" aria-hidden="true">${hk}</span></div>${alrow}<div class="tdl">${items.join("")}</div>`; }
const dueTomorrow = () => { const t = addD(today(), 1), K = known(); return Math.min(PER, Object.entries(SR.w).filter(([k, v]) => v.s < GAPS.length && v.due <= t && !K.has(k)).length + (tdL() ? 3 : 0)); };
function draw(){ let box = $("today"); const mb = document.querySelector("#app .menubox"); if (!mb) return;
  if (!box){ box = document.createElement("section"); box.id = "today"; box.className = "today"; box.setAttribute("aria-label", "오늘 할 일"); }
  if (box.nextElementSibling !== mb) mb.parentNode.insertBefore(box, mb);   // src/side.js wraps the top of the page after start, so place it again
  box.innerHTML = card(); H.classList.add("hastoday"); H.classList.toggle("tdnew", isNew()); pillFit(); }
/* RYU 2026-12-18 "칸이 부족하면 1-01-05 알약을 떼도": when the lesson name would be cut, the number pill goes away first */
function pillFit(){ const t = document.querySelector('#today [data-td="l"]'); if (!t) return; t.classList.remove("nopill"); const k = t.querySelector(".tds .ko");
  if (k && k.scrollWidth > k.clientWidth + 1) t.classList.add("nopill"); }
addEventListener("resize", () => { clearTimeout(pillFit.t); pillFit.t = setTimeout(pillFit, 150); });

/* ---- A3 ⏰ 매일 알림: the phone's calendar (.ics, repeats daily) or Google Calendar ---- */
const URL0 = "https://jeycampus.pages.dev/#today";
function calAdd(kind){ const t = ($("tdtime") || {}).value || "21:00", [hh, mm] = t.split(":"), d0 = new Date(); d0.setDate(d0.getDate() + (d0.getHours() * 60 + d0.getMinutes() >= +hh * 60 + +mm ? 1 : 0));
  const ymd = MINE.day(d0).replace(/-/g, ""), st0 = ymd + "T" + hh + mm + "00", e = new Date(d0); e.setHours(+hh, +mm + 10, 0, 0);
  const en = MINE.day(e).replace(/-/g, "") + "T" + String(e.getHours()).padStart(2, "0") + String(e.getMinutes()).padStart(2, "0") + "00";
  const title = "JeyCampus · 오늘의 한국어 10분", desc = U("Today's lesson, a 3-minute review and today's challenge.") + " " + URL0;
  st.set(AK, {t, at: Date.now(), k: kind}); ALO = false; draw();
  if (kind === "g"){ open("https://calendar.google.com/calendar/render?action=TEMPLATE&text=" + encodeURIComponent(title) + "&dates=" + st0 + "/" + en + "&recur=" + encodeURIComponent("RRULE:FREQ=DAILY;COUNT=30") + "&details=" + encodeURIComponent(desc), "_blank", "noopener"); return; }
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
  const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//JeyCampus//Daily//KO", "CALSCALE:GREGORIAN", "BEGIN:VEVENT", "UID:jc-daily-" + Date.now() + "@jeycampus", "DTSTAMP:" + stamp, "DTSTART:" + st0, "DTEND:" + en,
    "RRULE:FREQ=DAILY;COUNT=30", "SUMMARY:" + title, "DESCRIPTION:" + desc.replace(/,/g, "\\,"), "URL:" + URL0, "BEGIN:VALARM", "TRIGGER:PT0M", "ACTION:DISPLAY", "DESCRIPTION:" + title, "END:VALARM", "END:VEVENT", "END:VCALENDAR"].join("\r\n");
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([ics], {type: "text/calendar"})); a.download = "jeycampus-daily.ics"; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000); }

/* ---- A5 끝났을 때: a strip above the dock when a lesson counts (1 minute) ---- */
let lastL = tdL(), tT = 0;
function toast(){ const l = tdL(), si = streakInfo(S.days), d = [l > 0, !!rvDone(), gameDone()], k = d.filter(Boolean).length, mile = l === 1 && MILE.includes(si.n);
  const nx = !d[1] && rvCount() ? ["r", "3분 복습"] : !d[2] ? ["g", "오늘의 도전"] : ["l", "다음 묶음"];
  let t = $("tdtoast"); if (!t){ t = document.createElement("div"); t.id = "tdtoast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
  t.innerHTML = `${mile ? `<img src="img/jey/jey.webp" alt="">` : `<span class="tk" aria-hidden="true">✓</span>`}<span class="tx"><b class="ko">${mile ? `연속 ${si.n}일 달성!` : `오늘 ${l}묶음`}</b><small class="ko">🔥 연속 ${si.n}일 · 오늘 할 일 ${k}/3</small></span><button type="button" data-td="${nx[0]}" class="ko">${nx[1]} ›</button><button type="button" class="x" data-tdx="1" aria-label="${esc(U("Close"))}">✕</button>`;
  t.className = "on" + (mile ? " mile" : ""); clearTimeout(tT); tT = setTimeout(() => t.classList.remove("on"), 7000); }
const _dm = drawMine; drawMine = function(){ _dm(); const l = tdL(); if (l > lastL){ lastL = l; toast(); } else lastL = l; draw(); };

/* ---- clicks ---- */
document.addEventListener("click", e => { const t = e.target.closest && e.target.closest("[data-td],[data-tdrv],[data-tdpick],[data-tdcal],[data-tdx],[data-tdal]"); if (!t) return; const d = t.dataset;
  e.preventDefault(); e.stopPropagation();
  if (d.tdx){ const x = $("tdtoast"); if (x) x.classList.remove("on"); return; }
  if (d.tdcal){ calAdd(d.tdcal); return; }
  if (d.tdal){ ALO = !ALO; draw(); return; }
  if (d.tdpick != null){ rvAnswer(d.tdpick); return; }
  if (d.tdrv === "x"){ RV = null; stopPlay(); rvDraw(); draw(); return; }
  if (d.tdrv === "say"){ rvHear(); return; }
  if (d.tdrv === "next"){ rvNext(); return; }
  if (d.td === "r"){ const x = $("tdtoast"); if (x) x.classList.remove("on"); rvStart(); return; }
  if (d.td === "g"){ location.hash = "game"; scrollTo({top: 0}); return; }
  if (d.td === "l"){ const [nx] = nextLesson(); go(nx); const mb = document.querySelector("#app #lhead"); if (mb) setTimeout(() => scrollTo({top: Math.max(0, mb.getBoundingClientRect().top + scrollY - 70), behavior: "smooth"}), 60); return; }
}, true);
document.addEventListener("keydown", e => { if (RV && e.key === "Escape"){ RV = null; stopPlay(); rvDraw(); draw(); } else if (RV && RV.qs && !RV.done && /^[1-4]$/.test(e.key)){ const q = RV.qs[RV.at]; if (q && RV.pick == null){ e.preventDefault(); e.stopPropagation(); rvAnswer(q.opts[+e.key - 1]); } } else if (RV && RV.pick != null && !RV.done && e.key === "Enter"){ e.preventDefault(); rvNext(); } }, true);
addEventListener("storage", e => { if (e.key && e.key.indexOf(LK + "game") === 0) draw(); });
addEventListener("hashchange", () => setTimeout(draw, 50));
/* RYU 2026-12-18 18:46 "PC에서 스크롤 업할 때 이 부분에서 좀 애매": a wheel/key scroll that stops between the page top and the main menu (the card half cut)
   slides on to the page top (scrolling up) or to the menu (scrolling down). PC/mouse only; scrolls made by the app (playback) are left alone. */
{ let dir = 0, lastY = scrollY, userAt = 0, tm = 0, busy = 0;
  const pc = () => matchMedia("(min-width:901px) and (pointer:fine)").matches;
  const mark = () => { userAt = Date.now(); };
  addEventListener("wheel", mark, {passive: true}); addEventListener("keydown", e => { if (/^(ArrowUp|ArrowDown|PageUp|PageDown|Home|End| )$/.test(e.key)) mark(); });
  const settle = () => { if (busy || !pc() || RV || Date.now() - userAt > 900 || H.classList.contains("gmon")) return;
    const mb = document.querySelector("#app .menubox"), bx = $("today"); if (!mb || !bx) return;
    const y1 = Math.round(mb.getBoundingClientRect().top + scrollY - 8), y = scrollY;
    if (y <= 2 || y >= y1 - 2) return;
    const to = dir < 0 ? 0 : dir > 0 ? y1 : (y < y1 / 2 ? 0 : y1);
    busy = 1; scrollTo({top: to, behavior: "smooth"}); setTimeout(() => { busy = 0; }, 600); };
  addEventListener("scroll", () => { const y = scrollY; if (y !== lastY) dir = y < lastY ? -1 : 1; lastY = y; clearTimeout(tm); tm = setTimeout(settle, 160); }, {passive: true}); }
/* RYU 2026-12-18 "1-03-99 … 1이 어느 것인지 … 주메뉴에 살짝 보여지도록 숫자": each main menu tab shows its number (the first digit of lesson numbers), faint */
{ const _dgN = drawGroups; drawGroups = function(){ _dgN(); const g = $("groups"); if (!g) return;
    const put = (b, n) => { if (b && !b.querySelector(".gno")){ const e = document.createElement("span"); e.className = "gno"; e.setAttribute("aria-hidden", "true"); e.textContent = n; b.prepend(e); } };
    AREAS.forEach(a => { if (!(META.hidden || []).includes(a[0])) put(g.querySelector(`.group[data-g="${a[0]}"]`), areaNo(a[0])); });
    const t = AREAS.findIndex(x => x[0] === "TP"); if (t >= 0){ put(g.querySelector(".gdtab"), t + 2); put(g.querySelector(".gmtab"), t + 3); } };
  try { drawGroups(); } catch (e) {} }
window.JC_TODAY = {draw, review: rvStart, streak: streakInfo, srs: () => SR, toast};
try { drawMine(); } catch (e) { draw(); }   // 내 학습 again, now with the rest-day streak
[300, 1500].forEach(ms => setTimeout(draw, ms));
/* the calendar event opens #today: show the card at the top, then the address goes back to the lesson */
if (location.hash === "#today"){ try { history.replaceState(null, "", "#" + S.code); } catch (e) {} setTimeout(() => { const b = $("today"); if (b) scrollTo({top: Math.max(0, b.getBoundingClientRect().top + scrollY - 12)}); }, 400); }
})();
