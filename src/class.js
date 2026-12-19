/* ---------- 우리 반 (반 코드) + 모둠 대항 + 수업 중 겨루기 (RYU 2026-12-19 "반코드는 모둠간 경쟁에서도 필요한데 시안 보여줘" → "좋아 진행해"), JeyCampus only.
   One class code does two jobs:
   1) the teacher sees the class's study (today's challenge, study time and bundles this week, days in a row, last seen) — proposal D1;
   2) 모둠 대항: the class is split into 모둠 (teams)
      - every day: 모둠 점수 = members' first 오늘의 도전 scores ÷ members (not played = 0), Monday–Sunday added up (rule "ch");
        the teacher may pick study minutes (max 60 a day each) or both instead;
      - in class: the teacher presses 수업 중 겨루기 → everyone gets the very same 10 questions (one menu + seed, like the friend dare link),
        live board by 모둠 on the teacher's screen (projector), result on each phone; the winning 모둠 gets +20 that day.
   Where: 게임 tab › 03 우리 반 (game.js draws window.JC_CLASS.html()). Link #class/KOR-472 opens it with the code filled in.
   Server: Code.gs GET ?cls=1&a=… (see cls_ there; sheets class, classmem, classlive). The student's player key = 기기 연결 code or device id
   (same as 오늘의 도전); the teacher never sees it. The teacher's 4-digit PIN goes to Code.gs, which keeps only a hash; this device keeps
   it in localStorage so the teacher screen opens again (another device: 내 반 열기 with code + PIN).
   Texts: student screens Korean title + explanation language (CLASS_TX in src/class-tx.js from tools/class-tx.txt); teacher screens Korean only.
   v1.194.0 (RYU 2026-12-19 "그래 1,3,5 해줘"): 1) 겨루기 설정 — 모둠전/개인전, 문제 종류 (섞어서 · 듣고 고르기 · 조사 빈칸 · 문장 조립), 범위 (메뉴 › 단원), 시간;
   3) 모둠 다시 짜기 — same students, n 모둠, 뒤섞기 or 고르게, this week's 모둠 대항 starts again that day; 5) 반 닫기 → 보관함 → 완전 삭제
   (closed: no joining, students see "the class has ended", the teacher still reads the records and CSV, can open it again, or delete it for good).
   Spliced after game.js by build.js. */
(() => {
const CK = "kolearn-en-class";
const CX = Object.assign({}, (window.GAME_TX || {})[LG] || {}, (window.CLASS_TX || {})[LG] || {});   // words the 게임 page already has come from GAME_TX
const U = (s, o) => { let v = CX[s] || s; if (o) for (const k in o) v = v.split("{" + k + "}").join(o[k]); return v; };
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]));
const NF = n => Number(n || 0).toLocaleString("en-US");
const st = {get: (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }};
const head = (ko, sm, side) => `<div class="gmh"><div class="tt"><span class="mgl ko">${esc(ko)}</span><span class="mgk">${sm}</span></div>${side ? `<span class="side">${side}</span>` : ""}</div>`;
const flag = l => l ? `<img class="gfl" src="img/flag/${esc(l)}.svg" alt="" loading="lazy">` : `<span class="gfl nof"></span>`;
const URL0 = () => window.__CLASS_URL || (typeof STATS_URL !== "undefined" && STATS_URL) || "";
const TCOL = ["#E8833A", "#2F8FD8", "#C8553D", "#5B7F3A", "#B8860B", "#C2185B", "#6D4C41", "#455A64"];
const tcol = id => TCOL[(id - 1) % TCOL.length];
const codeOk = c => /^[A-Z]{3}-\d{3}$/.test(c || "");
const normCode = v => { const c = String(v || "").toUpperCase().replace(/[^A-Z0-9]/g, ""); return /^[A-Z]{3}\d{3}$/.test(c) ? c.slice(0, 3) + "-" + c.slice(3) : ""; };

/* C = {s: {code, nm} student membership, tc: [{code, pin, nm}] teacher classes on this device, v: "s"|"t" which side is shown, tci: chosen teacher class} */
let C = Object.assign({s: null, tc: [], v: "s", tci: 0}, st.get(CK, {}));
const save = () => st.set(CK, C);
let D = st.get(CK + "-me", null), T = null, BUSY = 0, ERR = "", MODE = "", SORT = 3, LEAVE = 0, POLL = 0, MK = {n: 4, tn: "an", rule: "ch", pick: "self"}, PEND = "", PEEK = null, SURE = "";
/* 겨루기 설정 (kept on this device): ind 0 모둠전 / 1 개인전, q kind, am menu ("" = 아무거나), g 단원 ("" = 메뉴 전체), min */
let LQ = Object.assign({ind: 0, q: "mix", am: "", g: "", min: 5}, st.get(CK + "-lq", {})), SH = {n: 0, how: "rand"}, GR = {};
const CLMENU = ["K2", "K4", "K6", "K5", "K7", "LS"], areaNm = a => ((typeof AREAS !== "undefined" ? AREAS : []).find(x => x[0] === a) || [a, a])[1];
const QK = [["mix", "섞어서", "듣기 4 · 조사 4 · 조립 2"], ["ls", "듣고 고르기", "소리 듣고 뜻 고르기"], ["pt", "조사 빈칸", "알맞은 조사 고르기"], ["od", "문장 조립", "낱말 순서 맞추기"]];
const qkNm = q => (QK.find(x => x[0] === q) || QK[0])[1];
/* press twice: the first press arms the button for 4 s */
const sure = k => { if (SURE === k){ SURE = ""; return true; } SURE = k; redraw(); setTimeout(() => { if (SURE === k){ SURE = ""; if (onPage()) redraw(); } }, 4000); return false; };
if (D && (!C.s || !D.c || D.c.code !== C.s.code)) D = null;

/* ---- server ---- */
/* v1.192.1: Apps Script reserves the URL parameter names "c" and "sid" (Google answers 400 before the script runs), so the class code goes as "cd" */
async function call(a, o){ if (o && o.c != null){ o = Object.assign({}, o, {cd: o.c}); delete o.c; } const u = URL0(); if (!u || !navigator.onLine){ const e = new Error("offline"); e.code = "offline"; throw e; }
  const q = Object.entries(Object.assign({cls: 1, a}, o)).filter(([, v]) => v != null && v !== "").map(([k, v]) => k + "=" + encodeURIComponent(typeof v === "object" ? JSON.stringify(v) : v)).join("&");
  const r = await fetch(u + (u.includes("?") ? "&" : "?") + q, {cache: "no-store"}); const j = await r.json(); if (!j || !j.ok){ const e = new Error((j && j.err) || "bad"); e.code = (j && j.err) || "bad"; e.j = j; throw e; } return j; }
const pk = () => window.JC_GAME && JC_GAME.pkey ? JC_GAME.pkey() : (ST.meta().id || "");
/* my own numbers for the class (last 14 days): [study seconds, bundles first opened that day, first 오늘의 도전 score or -1] + days in a row */
function stats(){ let days = {}; try { days = window.SIDEP ? (SIDEP.days ? SIDEP.days() : SIDEP.time().d) || {} : {}; } catch (e) {}
  const seen = S.seen || {}, G = st.get("kolearn-en-game", {}) || {}, ch = G.ch || {}, d = {};
  for (let i = 13; i >= 0; i--){ const x = new Date(); x.setDate(x.getDate() - i); const k = MINE.day(x); let b = 0; for (const c in seen) if (seen[c] === k) b++;
    const sec = Math.round(days[k] || 0), s = ch[k] ? Math.round(ch[k].s || 0) : -1; if (sec || b || s >= 0) d[k] = [sec, b, s]; }
  let s = 0; try { s = MINE.streak(S.days) || 0; } catch (e) {}
  return {d, s}; }
const errTx = e => { const c = e && (e.code || e.message); return c === "offline" ? U("You are offline. Try again when you are online.") : c === "nocls" || c === "code" ? U("No class with this code. Check the code with your teacher.") : c === "pin" ? "PIN이 맞지 않아요." : c === "closed" ? U("This class has ended.") : c === "live" ? "겨루기가 끝난 뒤에 할 수 있어요." : U("Could not connect. Try again in a moment."); };

/* ---- student ---- */
async function meLoad(force){ if (!C.s || BUSY) return; if (!force && D && D.at && Date.now() - D.at < 20e3) return;
  BUSY = 1; try { const j = await call("me", {c: C.s.code, k: pk(), st: stats()}); D = Object.assign(j, {at: Date.now()}); st.set(CK + "-me", D); ERR = ""; }
  catch (e) { if (e.code === "closed"){ D = {closed: 1, c: e.j && e.j.c, at: Date.now()}; st.set(CK + "-me", D); BUSY = 0; ERR = ""; return redraw(); }
    if (e.code === "notin" || e.code === "nocls"){ C.s = null; save(); D = null; } ERR = errTx(e); if (D) D.at = Date.now(); }
  BUSY = 0; redraw(); }
/* sent after today's first 오늘의 도전 and ~10 s after the app opens (at most every 10 min), so the class sees today's numbers */
let pingAt = 0;
function ping(now){ if (!C.s || !URL0()) return; if (!now && Date.now() - pingAt < 10 * 60e3) return; pingAt = Date.now();
  call("me", {c: C.s.code, k: pk(), st: stats()}).then(j => { D = Object.assign(j, {at: Date.now()}); st.set(CK + "-me", D); if (onPage()) redraw(); }).catch(e => { if (e.code === "closed"){ D = {closed: 1, c: e.j && e.j.c, at: Date.now()}; st.set(CK + "-me", D); if (onPage()) redraw(); } }); }
async function join(f){ const code = normCode(f.code), nm = String(f.nm || "").replace(/[<>]/g, "").trim().slice(0, 16);
  if (!code){ ERR = U("Type the class code, like KOR-472."); return redraw(); } if (!nm){ ERR = U("Type your name for the class."); return redraw(); }
  BUSY = 1; ERR = ""; redraw();
  try { const j = await call("join", {c: code, k: pk(), nm, t: f.t || 0, el: LG, st: stats()}); C.s = {code, nm}; C.v = "s"; MODE = ""; save(); D = Object.assign(j, {at: Date.now()}); st.set(CK + "-me", D); PEND = ""; try { ST.log("class", "join", 1); } catch (e) {} }
  catch (e) { ERR = errTx(e); }
  BUSY = 0; redraw(); }
/* the join form shows the class's name and teams as soon as a full code is typed (a=me with a key that is not a member answers "notin"; a=lboard tells if the class exists) */
async function peek(code){ code = normCode(code); if (!code || (PEEK && PEEK.code === code)) return; PEEK = {code};
  try { const j = await call("lboard", {c: code, info: 1}); PEEK = {code, c: j.c || null}; } catch (e) { PEEK = {code, err: e.code}; if (e.code === "nocls" || e.code === "closed") ERR = errTx(e); }
  redraw(); }

/* ---- teacher ---- */
const TC = () => C.tc[C.tci] || C.tc[0] || null;
async function tLoad(op, o){ const t = TC(); if (!t || BUSY) return; BUSY = 1;
  try { const j = await call(op || "teach", Object.assign({c: t.code, pin: t.pin}, o || {}));
    if (j.deleted){ C.tc.splice(C.tci, 1); C.tci = 0; T = null; MODE = ""; save(); BUSY = 0; redraw(); return; }
    T = Object.assign(j, {at: Date.now()}); t.nm = j.c.name; t.cl = j.c.closed ? 1 : 0; save(); ERR = ""; }
  catch (e) { ERR = errTx(e); if (e.code === "nocls"){ C.tc.splice(C.tci, 1); C.tci = 0; save(); T = null; } }
  BUSY = 0; redraw(); }
async function make(f){ const pin = String(f.pin || ""); if (!/^\d{4}$/.test(pin)){ ERR = "PIN은 숫자 4자리로 정해 주세요."; return redraw(); }
  BUSY = 1; ERR = ""; redraw(); const nm = String(f.nm || "").trim() || "우리 반";
  try { const j = await call("make", {nm, n: MK.n, tn: MK.tn, rule: MK.rule, pick: MK.pick, pin, id: ST.meta().id || ""}); C.tc.unshift({code: j.code, pin, nm}); C.tci = 0; C.v = "t"; save(); try { ST.log("class", "make", 1); } catch (e) {} BUSY = 0; await tLoad(); return true; }
  catch (e) { ERR = errTx(e); }
  BUSY = 0; redraw(); return false; }
async function openT(f){ const code = normCode(f.code), pin = String(f.pin || ""); if (!code || !/^\d{4}$/.test(pin)){ ERR = "반 코드와 PIN 4자리를 넣어 주세요."; redraw(); return false; }
  const old = C.tc.slice(), i = C.tc.findIndex(x => x.code === code); if (i >= 0) C.tc.splice(i, 1); C.tc.unshift({code, pin, nm: ""}); C.tci = 0; C.v = "t"; T = null; await tLoad();
  if (!T){ C.tc = old; C.tci = 0; save(); redraw(); return false; } save(); return true; }

/* ---- live contest: poll while it runs (teacher board every 4 s, student every 6 s) ---- */
const onPage = () => location.hash === "#game" && window.JC_GAME && JC_GAME.psub && JC_GAME.psub() === 2;
function livePoll(){ clearTimeout(POLL); if (!onPage() || document.hidden) return;
  const teacher = C.v === "t", lv = teacher ? T && T.live : D && D.live, board = teacher && MODE === "board";
  if (teacher ? !(board && lv && !lv.done) : !(C.s && lv && !lv.done)) return;
  POLL = setTimeout(async () => { if (!onPage()) return;
    if (teacher){ await tLoad(); livePoll(); return; }
    try { const j = await call("lboard", {c: C.s.code, k: pk()}); if (D) D.live = j.live; } catch (e) {}
    redraw(); }, teacher ? 4000 : 6000); }
const mmss = s => Math.floor(s / 60) + ":" + String(Math.max(0, s % 60)).padStart(2, "0");
let TICK = 0;
const tick = () => { clearInterval(TICK); if (!document.querySelector("#gmp [data-clend]")) return; TICK = setInterval(() => { const L = document.querySelectorAll("#gmp [data-clend]"); if (!L.length) return clearInterval(TICK);
  L.forEach(el => { const s = Math.max(0, Math.round((+el.dataset.clend - Date.now()) / 1000)); el.textContent = mmss(s); }); }, 1000); };

/* ---- drawing ---- */
function redraw(){ if (onPage() && window.JC_GAME) JC_GAME.page(); }
const teamOf = (c, id) => (c && c.teams || []).find(t => t[0] === id) || [id, "", String(id)];
const tbadge = (c, id) => { const t = teamOf(c, id); return `<span class="clt" style="--tc:${tcol(id)}"><span aria-hidden="true">${esc(t[1])}</span><b class="ko">${esc(t[2])}</b></span>`; };
const medal = i => ["🥇", "🥈", "🥉"][i] || String(i + 1);
const ago = t => { if (!t) return "—"; const s = (Date.now() - t) / 1000; if (s < 120) return "방금"; if (s < 3600) return Math.round(s / 60) + "분 전"; if (s < 86400) return Math.round(s / 3600) + "시간 전"; return Math.floor(s / 86400) + "일 전"; };
const md = k => k.slice(5).replace("-", "/");
const wdN = ["월", "화", "수", "목", "금", "토", "일"];
const RULE = {ch: ["도전 점수", "매일 오늘의 도전 첫 점수 (모둠원 수로 나눔)"], tm: ["공부 시간", "공부한 분 (한 사람 하루 60분까지, 모둠원 수로 나눔)"], both: ["둘 다", "도전 점수 + 공부 시간 1분당 1점"]};
const RULE_U = {ch: "Team score each day = everyone's first 오늘의 도전 score ÷ team size. A member who doesn't play counts 0, so play every day!",
  tm: "Team score each day = minutes studied (up to 60 each) ÷ team size. Study a little every day!", both: "Team score each day = 오늘의 도전 score + minutes studied, ÷ team size."};
const PICK = [["self", "학생이 고름"], ["auto", "자동으로 고르게"], ["teacher", "선생님이 정함"]];
function weekBars(t, wk, td){ return `<span class="clwk">${t.days.map((v, j) => `<i class="${wk[j] === td ? "td" : ""}${v == null ? " fu" : ""}" style="height:${v == null ? 4 : Math.max(6, Math.round(Math.min(1, v / 150) * 100))}%" title="${wdN[j]} ${v == null ? "" : v}"></i>`).join("")}</span>`; }
function rankList(c, teams, wk, td, my, ko){ const R = teams.slice().sort((a, b) => b.wk - a.wk || a.id - b.id);
  return `<ol class="clrank">${R.map((t, i) => `<li class="${t.id === my ? "me" : ""}"><span class="rk">${t.wk ? medal(i) : "–"}</span>${tbadge(c, t.id)}${weekBars(t, wk, td)}<span class="pt"><b>${NF(Math.round(t.wk))}</b><small>${ko ? `오늘 ${t.played}/${t.n}명` : esc(U("{a}/{b} played today", {a: t.played, b: t.n}))}</small></span></li>`).join("")}</ol>`; }
const liveTeams = (c, lv, my) => { const L = (lv.teams || []).slice().sort((a, b) => b[3] - a[3]), have = new Set(L.map(x => x[0]));
  (c.teams || []).forEach(t => { if (!have.has(t[0])) L.push([t[0], 0, 0, 0]); });
  return `<ol class="clrank big">${L.map((x, i) => `<li class="${x[0] === my ? "me" : ""}"><span class="rk">${x[1] ? medal(i) : "–"}</span>${tbadge(c, x[0])}<span class="gbar"><i style="width:${Math.round(x[3] / 150 * 100)}%;background:${tcol(x[0])}"></i></span><span class="pt"><b>${x[1] ? x[3].toFixed(1) : "–"}</b><small>${esc(U("{n} finished", {n: x[1]}))}</small></span></li>`).join("")}</ol>`; };

/* v1.194.0 개인전 board: [name, score, team, seconds, me] */
const pplList = (c, lv, cls) => !(lv.ppl || []).length ? `<p class="gmempty">${esc(U("No one has finished yet."))}</p>`
  : `<ol class="clrank clppl${cls ? " " + cls : ""}">${lv.ppl.map((x, i) => `<li class="${x[4] ? "me" : ""}"><span class="rk">${medal(i)}</span><span class="nm"><b>${esc(x[0])}</b></span>${tbadge(c, x[2])}<span class="pt"><b>${NF(x[1])}</b><small>${mmss(x[3])}</small></span></li>`).join("")}</ol>`;
const lvTag = lv => (lv.ind ? "개인전" : "모둠전") + " · " + qkNm(lv.q) + " · " + areaNm(lv.a) + (lv.g ? " › " + ((typeof SUBS !== "undefined" && SUBS[lv.g]) || [lv.g])[0] : "");
function grp(a){ if (!a) return null; if (GR[a]) return GR[a] === 1 ? null : GR[a]; GR[a] = 1;
  if (window.JC_GAME && JC_GAME.groups) JC_GAME.groups(a).then(x => { GR[a] = x || []; redraw(); }).catch(() => { GR[a] = []; redraw(); }); return null; }

/* 학생 · 반 들어가기 */
function joinCard(){ const pre = PEND || (PEEK && PEEK.code) || "", c = PEEK && PEEK.code === pre ? PEEK.c : null, nm = st.get(CK + "-nm", "") || st.get("kolearn-en-game-dname", "") || "";
  return `<div class="gcard2 cljoin">${head("우리 반", esc(U("Join your class")))}<div class="clbd">
   <img class="clpic" src="img/jey/friends.webp" alt="">
   <form class="clf" data-clform="join" autocomplete="off"><p class="cllead"><b>${esc(U("Type the class code your teacher gave you."))}</b><br>${esc(U("Your class sees your study time and your team's score. You can leave the class any time."))}</p>
    <label class="clin"><span>${esc(U("Class code"))}</span><input name="code" class="clcodein" type="text" value="${esc(pre)}" maxlength="7" placeholder="KOR-472" autocapitalize="characters" spellcheck="false" data-clpeek="1"></label>
    ${c ? `<p class="clfound">🏫 <b class="ko">${esc(c.name)}</b></p>` : ""}
    <label class="clin"><span>${esc(U("Your name in class"))}</span><input name="nm" type="text" value="${esc(nm)}" maxlength="16" placeholder="${esc(U("e.g. Minh"))}"></label>
    ${c && c.pick === "self" ? `<div class="clin"><span>${esc(U("My team (모둠)"))}</span><div class="cltp" data-clpick="1">${c.teams.map((t, i) => `<button type="button" data-clt="${t[0]}" aria-pressed="${i === 0}" style="--tc:${tcol(t[0])}"><span aria-hidden="true">${esc(t[1])}</span><b class="ko">${esc(t[2])}</b></button>`).join("")}</div></div>`
      : c ? `<p class="gmnote">${esc(U("Your teacher will put you in a team."))}</p>` : ""}
    ${ERR ? `<p class="clerr">${esc(ERR)}</p>` : ""}
    <button type="submit" class="gmgo big gdy"${BUSY ? " disabled" : ""}>${BUSY ? "…" : "✓ " + esc(c ? U("Join {name}", {name: c.name}) : U("Join the class"))}</button>
    <p class="gmnote">${esc(U("No sign-in. Only your name in class and your study numbers go to the class."))}</p></form></div></div>
  <button type="button" class="clteach" data-clv="t"><span aria-hidden="true">🧑‍🏫</span><span class="t"><b class="ko">선생님이세요?</b> <small>반 만들기 · 내 반 열기</small></span><span class="go">→</span></button>`; }

/* 학생 · 우리 반 */
function roomCard(){ if (D && D.closed) return `<div class="gcard2 clended">${head("우리 반", esc(U("This class has ended.")))}<div class="clrow pad"><span class="clic" aria-hidden="true">🏁</span><span class="clnm"><b class="ko">${esc(D.c ? D.c.name : C.s.code)}</b><small>${esc(U("Your teacher closed this class. Your own study records stay on this device."))}</small></span></div>
   <div class="gmeb pad"><button type="button" class="gmgo gdy" data-clgo="endok">✓ ${esc(U("OK"))}</button></div></div>`;
  if (!D || !D.c) return `<div class="gcard2"><p class="gmempty">${esc(ERR || U("Loading…"))}</p></div>`;
  const c = D.c, my = D.me.t, mates = D.mates || [], lv = D.live, notYet = mates.filter(m => m[2] == null && !m[5]), mine = (D.teams || []).find(t => t.id === my) || {played: 0, n: mates.length}, tm = teamOf(c, my);
  const liveB = !lv ? "" : lv.done ? `<button type="button" class="cllive done" data-clgo="lres"><span aria-hidden="true">🏁</span><span class="t"><b class="ko">수업 중 겨루기 결과</b><small>${esc(U("The class contest has ended. See the result."))}</small></span><span class="gmgo">→</span></button>`
    : lv.mine != null ? `<button type="button" class="cllive" data-clgo="lres"><span class="dot" aria-hidden="true"></span><span class="t"><b class="ko">수업 중 겨루기</b><small>${esc(U("Your score: {s}. See how the teams are doing.", {s: lv.mine}))}</small></span><span class="gmgo">→</span></button>`
    : `<button type="button" class="cllive" data-clgo="play"><span class="dot" aria-hidden="true"></span><span class="t"><b class="ko">수업 중 겨루기가 열렸어요! <span class="cltag">${esc(lvTag(lv))}</span></b><small>${esc(U("Your teacher started a contest: the same 10 questions for the whole class."))} ⏱ <span data-clend="${lv.t1}">${mmss(lv.left)}</span></small></span><span class="gmgo gdy">▶ ${esc(U("Join"))}</span></button>`;
  return `<div class="gcard2 clhead"><div class="clrow"><span class="clic" aria-hidden="true">🏫</span><span class="clnm"><b class="ko">${esc(c.name)}</b><small><span class="mono">${esc(c.code)}</span> · ${esc(U("{n} students", {n: D.n}))} · ${esc(D.me.nm)}</small></span>${tbadge(c, my)}
    <button type="button" class="gmgo ghost sm" data-clgo="leave">${LEAVE ? esc(U("Press again to leave")) : esc(U("Leave"))}</button></div></div>
  ${liveB}
  <div class="g2c"><div class="gcard2">${head("모둠 대항", esc(U("This week")) + " · " + esc(md(D.wk[0])) + "–" + esc(md(D.wk[6])), `<button type="button" class="clref" data-clgo="ref" aria-label="${esc(U("Refresh"))}">↻</button>`)}${rankList(c, D.teams, D.wk, D.td, my)}
   <p class="gmnote">${esc(U(RULE_U[c.rule] || RULE_U.ch))}</p></div>
  <div class="gcard2">${head("우리 모둠", esc(tm[1] + " " + tm[2]) + " · " + esc(U("today")), esc(U("{a}/{b} played", {a: mine.played, b: mine.n})))}<ol class="clmem">${mates.map(m => `<li class="${m[5] ? "me" : ""}">${flag(m[1])}<span class="nm"><b>${esc(m[0])}${m[5] ? ` <small class="ko">(나)</small>` : ""}</b><small>${m[4] ? "🔥 " + esc(U("{n} days", {n: m[4]})) + " · " : ""}${esc(U("{n} min this week", {n: m[3]}))}</small></span>${m[2] == null ? `<span class="clno">${esc(U("not yet"))}</span>` : `<span class="pt"><b>${m[2]}</b></span>`}</li>`).join("")}</ol>
   ${mates.some(m => m[5] && m[2] == null) ? `<button type="button" class="clnudge go" data-clgo="day"><span aria-hidden="true">🏁</span><span>${esc(U("Play today's challenge for your team!"))}</span><span class="gmgo sm gdy">▶</span></button>`
     : notYet.length ? `<div class="clnudge"><span aria-hidden="true">📣</span><span>${esc(U("{names} hasn't played today's challenge yet.", {names: notYet.slice(0, 3).map(m => m[0]).join(", ") + (notYet.length > 3 ? " …" : "")}))}</span><button type="button" class="gmgo sm" data-clgo="remind">📨 ${esc(U("Remind"))}</button></div>` : ""}</div></div>
  ${ERR ? `<p class="clerr">${esc(ERR)}</p>` : ""}
  <button type="button" class="clteach sm" data-clv="t"><span aria-hidden="true">🧑‍🏫</span><span class="t"><b class="ko">선생님이세요?</b> <small>반 만들기 · 내 반 열기</small></span><span class="go">→</span></button>`; }

/* 학생 · 수업 중 겨루기 result (after the 10 questions, or from the banner) */
function liveCard(R){ const c = D && D.c, lv = D && D.live; if (!c || !lv) return `<div class="gcard2"><p class="gmempty">${esc(U("Loading…"))}</p><div class="gmeb"><button type="button" class="gmgo" data-clgo="back">← ${esc(U("Back to my class"))}</button></div></div>`;
  const s = R ? R.sc : lv.mine;
  return `<div class="gcard2 clcon">${head("수업 중 겨루기", esc(U("Class contest")) + " · " + esc(c.name), lv.done ? esc(U("ended")) : `⏱ <span data-clend="${lv.t1}">${mmss(lv.left)}</span>`)}
   <p class="cltagl"><span class="cltag">${esc(lvTag(lv))}</span></p>
   ${s != null ? `<div class="clme"><img src="img/jey/${s >= 100 ? "jey" : "byeori"}.webp" alt=""><div><div class="gmsc"><b>${NF(s)}</b><span>${esc(U("/ {m} points", {m: 150}))}</span></div>${R ? `<p class="gmst">${esc(U("{r} of {n} right", {r: R.right, n: R.qs.length}))} · ${esc(U("{s} s", {s: R.sec || 0}))}</p>` : ""}${lv.ind ? (lv.rank ? `<p class="gmmsg">🏅 ${esc(U("You are number {r} of {n}.", {r: lv.rank, n: lv.fin || lv.rank}))}</p>` : "") : `<p class="gmmsg">✓ ${esc(U("Your score went to your team"))} ${tbadge(c, D.me.t)}</p>`}</div></div>` : ""}
   ${lv.ind ? (lv.done && lv.wn ? `<p class="clwin">🏆 <b>${esc(lv.wn)}</b></p>` : "") : lv.done && lv.win ? `<p class="clwin">🏆 ${tbadge(c, lv.win)} +20</p>` : ""}
   ${lv.ind ? pplList(c, lv) : liveTeams(c, lv, D.me.t)}
   <p class="gmnote">${esc(U(lv.ind ? "Individual contest: the best score wins. If scores are the same, the faster one wins." : lv.done ? "The winning team gets +20 points in this week's 모둠 대항." : "Team score = average of the members who finished. The board changes until the teacher ends the contest."))} ${esc(U("Does not count for 나라별 대항."))}</p>
   <div class="gmeb"><button type="button" class="gmgo" data-clgo="back">← ${esc(U("Back to my class"))}</button></div></div>`; }

/* 선생님 · 반 만들기 / 내 반 열기 */
function makeCard(){ const seg = (k, opts) => `<div class="clseg${k === "rule" ? " col" : ""}" data-clmk="${k}">${opts.map(([v, n, d]) => `<button type="button" data-v="${v}" aria-pressed="${String(MK[k]) === String(v)}">${d ? `<b>${n}</b><small>${d}</small>` : n}</button>`).join("")}</div>`;
  return `<div class="g2c clmk"><div class="gcard2">${head("반 만들기", "선생님")}<form class="clf pad" data-clform="make" autocomplete="off">
   <label class="clin"><span>반 이름</span><input name="nm" type="text" maxlength="30" placeholder="예) 한국어 초급 1반"></label>
   <div class="clin"><span>모둠 수</span>${seg("n", [2, 3, 4, 5, 6, 7, 8].map(n => [n, n]))}</div>
   <div class="clin"><span>모둠 이름</span>${seg("tn", [["an", "동물 🐯🐬"], ["co", "색 🔴🔵"], ["nu", "숫자 1·2"]])}</div>
   <div class="clin"><span>모둠 대항 기준</span>${seg("rule", Object.entries(RULE).map(([k, [n, d]]) => [k, n, d]))}</div>
   <div class="clin"><span>학생 모둠 정하기</span>${seg("pick", PICK)}</div>
   <label class="clin"><span>선생님 PIN (숫자 4자리)</span><input name="pin" type="password" inputmode="numeric" maxlength="4" placeholder="••••"><small class="clhint">다른 기기에서 선생님 화면을 열 때 반 코드와 함께 넣어요.</small></label>
   ${ERR && MODE === "make" ? `<p class="clerr">${esc(ERR)}</p>` : ""}
   <button type="submit" class="gmgo big gdy"${BUSY ? " disabled" : ""}>${BUSY ? "…" : "✓ 반 만들기"}</button></form></div>
  <div class="gcard2">${head("내 반 열기", "다른 기기에서 만든 반")}<form class="clf pad" data-clform="open" autocomplete="off">
   <label class="clin"><span>반 코드</span><input name="code" class="clcodein" type="text" maxlength="7" placeholder="KOR-472" autocapitalize="characters" spellcheck="false"></label>
   <label class="clin"><span>PIN</span><input name="pin" type="password" inputmode="numeric" maxlength="4" placeholder="••••"></label>
   ${ERR && MODE === "open" ? `<p class="clerr">${esc(ERR)}</p>` : ""}
   <button type="submit" class="gmgo"${BUSY ? " disabled" : ""}>선생님 화면 열기</button>
   <p class="gmnote">선생님 화면에는 학생이 반에서 쓰는 이름과 공부 숫자만 보여요. 기록 코드나 기기 정보는 보이지 않아요.</p></form>
   ${C.tc.length ? `<div class="gmeb pad"><button type="button" class="gmgo ghost" data-clgo="dash">← 반 현황</button></div>` : ""}</div></div>`; }

/* 선생님 · 반 코드 (QR) + 반 설정 */
const clLink = code => location.origin + location.pathname + "#class/" + code;
const QRS = {};
function qr(code){ if (QRS[code]) return QRS[code];
  const go = () => { try { const q = qrcode(0, "M"); q.addData(clLink(code)); q.make(); const n = q.getModuleCount(); let p = ""; for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) p += `M${c} ${r}h1v1h-1z`;
    QRS[code] = `<svg viewBox="-2 -2 ${n + 4} ${n + 4}" shape-rendering="crispEdges" aria-label="QR"><rect x="-2" y="-2" width="${n + 4}" height="${n + 4}" fill="#fff"/><path d="${p}" fill="#111"/></svg>`; redraw(); } catch (e) {} };
  if (window.qrcode) setTimeout(go, 0); else if (!qr.ld){ qr.ld = 1; const s = document.createElement("script"); s.src = "lib/qrcode.js?v=2.0.4"; s.onload = go; s.onerror = () => { qr.ld = 0; }; document.head.appendChild(s); }
  return ""; }
function codeCard(){ const t = TC(), c = T && T.c; if (!t) return makeCard();
  return `<div class="g2c clmk"><div class="gcard2 clcode">${head("반 코드", esc(c ? c.name : t.nm || ""))}<div class="clcbd"><div class="clbig mono">${esc(t.code)}</div>
   <div class="clqr">${qr(t.code)}</div><div class="cllnk">🔗 <b>${esc(clLink(t.code).replace(/^https?:\/\//, ""))}</b></div>
   <div class="gmeb"><button type="button" class="gmgo gdy" data-clgo="copy">📋 링크 복사</button><button type="button" class="gmgo ghost" data-clgo="big">🖥 크게 보기</button></div>
   <p class="gmnote">학생은 JeyCampus › 게임마당 › 우리 반에서 코드를 넣거나, QR을 찍어 들어와요. 로그인은 필요 없어요. PIN은 이 기기에 저장돼 있어요.</p></div></div>
  <div class="gcard2">${head("반 설정", "선생님")}${c && c.closed ? `<p class="gmempty">닫은 반이에요. 반 현황에서 다시 열거나 완전히 지울 수 있어요.</p><div class="gmeb pad"><button type="button" class="gmgo ghost" data-clgo="dash">← 반 현황</button><button type="button" class="gmgo ghost" data-clgo="new">+ 새 반</button></div>` : c ? `<div class="clf pad" data-clset="1">
   <label class="clin"><span>반 이름</span><input name="nm" type="text" maxlength="30" value="${esc(c.name)}"></label>
   <div class="clin"><span>모둠 대항 기준</span><div class="clseg col" data-clsv="rule">${Object.entries(RULE).map(([k, [n, d]]) => `<button type="button" data-v="${k}" aria-pressed="${c.rule === k}"><b>${n}</b><small>${d}</small></button>`).join("")}</div></div>
   <div class="clin"><span>학생 모둠 정하기</span><div class="clseg" data-clsv="pick">${PICK.map(([k, n]) => `<button type="button" data-v="${k}" aria-pressed="${c.pick === k}">${n}</button>`).join("")}</div></div>
   <div class="clin"><span>모둠</span><div class="cltms">${c.teams.map(x => tbadge(c, x[0])).join("")}</div></div>
   <div class="gmeb"><button type="button" class="gmgo gdy" data-clgo="setsave">저장</button><button type="button" class="gmgo ghost" data-clgo="dash">← 반 현황</button><button type="button" class="gmgo ghost" data-clgo="new">+ 새 반</button></div>
   <div class="cldanger"><span class="t"><b>🔒 반 닫기</b><small>수업이 끝난 반을 보관함으로 옮겨요. 학생은 더 들어올 수 없고, 기록과 CSV는 그대로 볼 수 있어요. 다시 열 수도 있어요.</small></span><button type="button" class="gmgo ghost${SURE === "close" ? " sure" : ""}" data-clgo="close">${SURE === "close" ? "한 번 더 누르면 닫아요" : "반 닫기"}</button></div></div>` : `<p class="gmempty">불러오는 중…</p>`}</div></div>`; }

/* 선생님 · 반 현황 */
function teachCard(){ if (!T || !T.c) return `<div class="gcard2"><p class="gmempty">${esc(ERR || "불러오는 중…")}</p>${ERR ? `<div class="gmeb pad"><button type="button" class="gmgo" data-clgo="new">반 만들기 · 내 반 열기</button></div>` : ""}</div>`;
  const c = T.c, rows = T.rows || [], n = rows.length, played = rows.filter(r => r[2] != null).length, avg = n ? Math.round(rows.reduce((a, r) => a + r[3], 0) / n) : 0, isQ = r => !r[6] || Date.now() - r[6] > 2 * 864e5, quiet = rows.filter(isQ).length;
  const key = [0, 7, 2, 3, 4, 5, 6][SORT], srt = rows.slice().sort((a, b) => key === 0 ? String(a[0]).localeCompare(b[0]) : key === 7 ? a[7] - b[7] || b[3] - a[3] : ((b[key] == null ? -1 : b[key]) - (a[key] == null ? -1 : a[key])));
  const th = (i, nm) => `<button type="button" data-cls="${i}" aria-pressed="${SORT === i}">${nm}${SORT === i ? " ▾" : ""}</button>`, lv = T.live;
  const opt = (x, i) => `<option value="${i}"${i === C.tci ? " selected" : ""}>${esc(x.nm || x.code)} · ${esc(x.code)}</option>`, op = C.tc.map((x, i) => [x, i]).filter(([x]) => !x.cl), cl = C.tc.map((x, i) => [x, i]).filter(([x]) => x.cl);
  const many = C.tc.length > 1 ? `<select class="clpickc" data-clpickc="1" aria-label="반 고르기">${op.map(([x, i]) => opt(x, i)).join("")}${cl.length ? `<optgroup label="보관함 (닫은 반)">${cl.map(([x, i]) => opt(x, i)).join("")}</optgroup>` : ""}</select>` : "";
  const shut = !!c.closed, lq = (k, opts, col) => `<div class="clseg${col ? " col" : ""}" data-cllq="${k}">${opts.map(([v, n, d]) => `<button type="button" data-v="${v}" aria-pressed="${String(LQ[k]) === String(v)}">${d ? `<b>${n}</b><small>${d}</small>` : n}</button>`).join("")}</div>`, gs = grp(LQ.am);
  return `<div class="gcard2 clhead"><div class="clrow"><span class="clic" aria-hidden="true">🏫</span><span class="clnm"><b class="ko">${esc(c.name)}</b><small>${shut ? "🔒 닫은 반" : "선생님 화면"} · <span class="mono">${esc(c.code)}</span> · 이번 주 ${esc(md(T.wk[0]))}–${esc(md(T.wk[6]))}</small>${many}</span>
    ${shut ? "" : lv && !lv.done ? `<button type="button" class="gmgo gdy" data-clgo="board">🏁 겨루기 진행 중 · <span data-clend="${lv.t1}">${mmss(lv.left)}</span></button>` : `<button type="button" class="gmgo gdy" data-clgo="startq">🏁 수업 중 겨루기</button>`}
    <button type="button" class="gmgo ghost sm" data-clgo="code">⚙ 코드·설정</button><button type="button" class="gmgo ghost sm" data-clgo="tref" aria-label="새로고침">↻</button></div>
    ${MODE === "startq" && !shut ? `<div class="clstart2"><div class="clin"><span>방식</span>${lq("ind", [[0, "모둠전", "모둠 평균 점수 · 1등 모둠 +20점"], [1, "개인전", "한 사람씩 순위 · 모둠 점수는 그대로"]], 1)}</div>
     <div class="clin"><span>문제 (10개)</span>${lq("q", QK, 1)}</div>
     <div class="clin"><span>범위</span><div class="clsel"><select data-cllqs="am" aria-label="메뉴"><option value="">아무 메뉴 (자동)</option>${CLMENU.map(a => `<option value="${a}"${LQ.am === a ? " selected" : ""}>${esc(areaNm(a))}</option>`).join("")}</select>
       <select data-cllqs="g" aria-label="단원"${LQ.am && gs ? "" : " disabled"}><option value="">${LQ.am ? (gs ? "메뉴 전체" : "단원 불러오는 중…") : "메뉴를 먼저 고르세요"}</option>${(gs || []).map(g => `<option value="${esc(g[0])}"${LQ.g === g[0] ? " selected" : ""}>${esc(g[1])} (${g[2]}묶음)</option>`).join("")}</select></div></div>
     <div class="clin"><span>시간</span>${lq("min", [3, 5, 10, 15].map(m => [m, m + "분"]))}</div>
     <div class="gmeb"><button type="button" class="gmgo gdy big" data-clstart="1">▶ 겨루기 시작</button><button type="button" class="gmgo ghost" data-clgo="dash">취소</button></div>
     <small class="clhint">모두 같은 10문제를 풀어요. 단원을 고르면 그 단원 묶음에서만 나와요. 설정은 이 기기에 기억돼요.</small></div>` : ""}</div>
  ${shut ? `<div class="gcard2 clshut"><div class="clrow"><span class="clic" aria-hidden="true">🔒</span><span class="clnm"><b class="ko">보관함에 있는 반이에요</b><small>${c.closed > 1 ? esc(new Date(c.closed).toLocaleDateString("ko-KR")) + "에 닫았어요. " : ""}학생은 더 들어올 수 없고, 아래 기록과 CSV는 계속 볼 수 있어요.</small></span>
    <button type="button" class="gmgo" data-clgo="reopen">🔓 다시 열기</button><button type="button" class="gmgo ghost${SURE === "del" ? " sure" : ""}" data-clgo="del">${SURE === "del" ? "한 번 더 누르면 완전히 지워요" : "🗑 완전 삭제"}</button></div>
    <p class="gmnote">완전 삭제하면 반, 학생 명단, 겨루기 기록이 서버에서 모두 지워지고 되돌릴 수 없어요. 필요하면 먼저 CSV를 받아 두세요. 학생 앱의 공부 기록은 지워지지 않아요.</p></div>` : ""}
  <div class="clsum"><div><b>${n}</b><small>학생</small></div><div><b>${played}<span>/${n}</span></b><small>오늘 도전한 학생</small></div><div><b>${avg}<span>분</span></b><small>이번 주 평균 공부</small></div><div class="${quiet ? "warn" : ""}"><b>${quiet}</b><small>2일 넘게 안 들어옴</small></div></div>
  <div class="gcard2">${head("학생별 공부", "이번 주", n ? `<button type="button" class="clref" data-clgo="csv">CSV</button>` : "")}${n ? `<div class="cltbl"><div class="clth">${th(0, "이름")}${th(1, "모둠")}${th(2, "오늘 도전")}${th(3, "공부 시간")}${th(4, "묶음")}${th(5, "연속")}${th(6, "마지막")}</div>
   ${srt.map(r => `<div class="cltr${isQ(r) ? " quiet" : ""}"><span class="clwho">${flag(r[1])}<b>${esc(r[0])}</b></span><span><select class="cltsel" data-clmove="${esc(r[8])}" aria-label="모둠 바꾸기" style="--tc:${tcol(r[7])}"${shut ? " disabled" : ""}>${c.teams.map(x => `<option value="${x[0]}"${x[0] === r[7] ? " selected" : ""}>${esc(x[1] + " " + x[2])}</option>`).join("")}</select></span><span class="n">${r[2] == null ? `<em>—</em>` : r[2]}</span><span class="n"><i class="clmb"><i style="width:${Math.min(100, Math.round(r[3] / 1.5))}%"></i></i>${r[3]}분</span><span class="n">${r[4]}</span><span class="n">${r[5] ? "🔥" + r[5] : "—"}</span><span class="ls">${ago(r[6])}</span></div>`).join("")}</div>`
    : `<p class="gmempty">아직 들어온 학생이 없어요. 반 코드 <b class="mono">${esc(c.code)}</b>를 알려 주세요.</p>`}
   <p class="gmnote">학생이 반에서 쓰는 이름만 보여요 (기록 코드·기기 정보는 안 보여요). 모둠 칸을 눌러 학생의 모둠을 바꿀 수 있어요. 숫자는 학생 앱이 열릴 때 바뀌어요.</p></div>
  <div class="gcard2">${head("모둠 대항", "이번 주 · " + esc((RULE[c.rule] || RULE.ch)[0]) + " 기준" + (c.since && c.since > T.wk[0] ? " · " + esc(md(c.since)) + "부터" : ""), shut || MODE === "shuf" ? "" : `<button type="button" class="clref" data-clgo="shuf">🔀 모둠 다시 짜기</button>`)}
   ${MODE === "shuf" && !shut ? shufBox(c, n) : ""}${rankList(c, T.teams, T.wk, T.td, 0, 1)}</div>
  ${ERR ? `<p class="clerr">${esc(ERR)}</p>` : ""}`; }

/* 선생님 · 모둠 다시 짜기 */
function shufBox(c, n){ const k = SH.n || c.teams.length, live = T.live && !T.live.done;
  return `<div class="clshuf"><div class="clin"><span>모둠 수</span><div class="clseg" data-clsh="n">${[2, 3, 4, 5, 6, 7, 8].map(v => `<button type="button" data-v="${v}" aria-pressed="${v === k}">${v}</button>`).join("")}</div></div>
   <div class="clin"><span>나누는 방법</span><div class="clseg col" data-clsh="how"><button type="button" data-v="rand" aria-pressed="${SH.how !== "even"}"><b>뒤섞기</b><small>무작위로, 인원은 고르게</small></button><button type="button" data-v="even" aria-pressed="${SH.how === "even"}"><b>실력 고르게</b><small>이번 주 도전 점수와 공부 시간이 모둠마다 비슷하게</small></button></div></div>
   <p class="gmnote">학생 ${n}명을 ${k}모둠으로 나눠요 (모둠마다 ${Math.floor(n / k)}~${Math.ceil(n / k)}명). 이번 주 모둠 대항 점수는 오늘부터 새로 시작해요. 학생 화면에도 바로 바뀌어요.${live ? " <b>겨루기가 끝난 뒤에 할 수 있어요.</b>" : ""}</p>
   <div class="gmeb"><button type="button" class="gmgo gdy${SURE === "shuf" ? " sure" : ""}" data-clgo="shufgo"${live || !n ? " disabled" : ""}>${SURE === "shuf" ? "한 번 더 누르면 바꿔요" : "🔀 모둠 다시 짜기"}</button><button type="button" class="gmgo ghost" data-clgo="dash">취소</button></div></div>`; }

/* 선생님 · 수업 중 겨루기 board (projector) */
function boardCard(){ if (!T || !T.c) return teachCard(); const c = T.c, lv = T.live;
  if (!lv) return `<div class="gcard2 clboard">${head("수업 중 겨루기", esc(c.name))}<p class="gmempty">진행 중인 겨루기가 없어요.</p><div class="gmeb"><button type="button" class="gmgo gdy" data-clgo="startq">🏁 새 겨루기</button><button type="button" class="gmgo ghost" data-clgo="dash">← 반 현황</button></div></div>`;
  const L = (lv.teams || []).slice(), have = new Set(L.map(x => x[0])); c.teams.forEach(t => { if (!have.has(t[0])) L.push([t[0], 0, (T.teams.find(x => x.id === t[0]) || {n: 0}).n, 0]); });
  L.sort((a, b) => b[3] - a[3]); const sc = L.filter(x => x[1]).map(x => x[3]), hi = Math.max(1, ...sc), lo = Math.min(hi, ...sc), ht = v => Math.round(hi === lo ? 85 : 30 + 70 * (v - lo) / (hi - lo));   /* the bars spread from the lowest to the best 모둠, so small gaps show */
  return `<div class="gcard2 clboard">${head("수업 중 겨루기", esc(c.name) + " · 같은 10문제", lv.done ? "끝" : `⏱ <span data-clend="${lv.t1}">${mmss(lv.left)}</span>`)}
   <div class="clbq"><span class="mono">${esc(c.code)}</span><span>JeyCampus › <b>게임마당 › 우리 반 › ▶ 참가</b></span><span class="cltag">${esc(lvTag(lv))}</span><span class="cnt"><b>${lv.fin || 0}</b>/${T.n}명 끝남</span></div>
   ${lv.ind ? (lv.done && lv.wn ? `<p class="clwin">🏆 <b>${esc(lv.wn)}</b> 1등!</p>` : "") + pplList(c, lv, "board") : `${lv.done && lv.win ? `<p class="clwin">🏆 ${tbadge(c, lv.win)} 모둠 1등! 이번 주 모둠 대항에 +20점</p>` : ""}
   <div class="clcols" style="--cols:${Math.min(L.length, 8)}">${L.map((x, i) => `<div class="clcol${lv.done && x[0] === lv.win ? " win" : ""}" style="--tc:${tcol(x[0])}"><span class="rk">${x[1] ? medal(i) : "–"}</span><div class="clpole"><i style="height:${x[1] ? ht(x[3]) : 0}%"></i></div><b class="av">${x[1] ? x[3].toFixed(1) : "–"}</b><span class="tn">${esc(teamOf(c, x[0])[1])} <b class="ko">${esc(teamOf(c, x[0])[2])}</b></span><span class="dn">${x[1]}/${x[2]}명</span></div>`).join("")}</div>`}
   <div class="gmeb">${lv.done ? `<button type="button" class="gmgo gdy" data-clgo="startq">🏁 새 겨루기</button>` : `<button type="button" class="gmgo gdy" data-clgo="lend">⏹ 겨루기 끝내기</button><button type="button" class="gmgo ghost" data-clgo="ladd">+1분</button>`}<button type="button" class="gmgo ghost" data-clgo="dash">← 반 현황</button></div>
   <p class="gmnote">${lv.ind ? "개인전: 점수가 높은 순서, 같으면 빨리 끝낸 사람이 앞이에요. 모둠 대항 점수에는 들어가지 않아요." : "모둠 점수 = 끝낸 모둠원 점수의 평균. 끝내기를 누르면 1등 모둠에 이번 주 모둠 대항 +20점이 들어가요."} 시간이 지나면 학생은 더 낼 수 없어요.</p></div>`; }

/* which screen */
function html(){ const sw = C.tc.length ? `<div class="clside" role="tablist"><button type="button" data-clv="s" aria-pressed="${C.v !== "t"}">🎒 ${esc(U("Student"))}${C.s ? " · " + esc(C.s.code) : ""}</button><button type="button" data-clv="t" aria-pressed="${C.v === "t"}">🧑‍🏫 선생님${TC() ? " · " + esc(TC().code) : ""}</button></div>` : "";
  let body;
  if (C.v === "t"){ if (!TC() || MODE === "make" || MODE === "open") body = makeCard(); else if (MODE === "code") body = codeCard(); else if (MODE === "board") body = boardCard(); else body = teachCard();
    if (TC() && !T && !BUSY && MODE !== "make" && MODE !== "open") setTimeout(() => tLoad(), 0); }
  else if (!C.s) body = joinCard();
  else if (MODE === "lres") body = liveCard(null);
  else { body = roomCard(); setTimeout(() => meLoad(), 0); }
  setTimeout(() => { tick(); livePoll(); }, 0);
  return `<div class="cl">${sw}${body}</div>`; }

/* ---- clicks / forms ---- */
function remind(){ const c = D && D.c; if (!c) return; const url = location.origin + location.pathname + "#game", txt = `🏁 JeyCampus · ${c.name}\n${U("Let's play today's challenge for our team! It takes 3 minutes.")}\n오늘의 도전 → ${url}`;
  if (navigator.share) navigator.share({title: "JeyCampus", text: txt}).catch(() => {}); else if (navigator.clipboard) navigator.clipboard.writeText(txt).then(() => { ERR = U("Copied. Paste it in your class chat."); redraw(); }).catch(() => {});
  try { ST.log("class", "remind", 1); } catch (e) {} }
function csv(){ if (!T) return; const c = T.c, L = [["이름", "모둠", "오늘 도전", "이번 주 공부(분)", "이번 주 묶음", "연속", "마지막"]].concat((T.rows || []).map(r => [r[0], teamOf(c, r[7])[2], r[2] == null ? "" : r[2], r[3], r[4], r[5], r[6] ? new Date(r[6]).toLocaleString("ko-KR") : ""]));
  const s = "\uFEFF" + L.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n"), a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([s], {type: "text/csv"})); a.download = `${c.name}-${T.td}.csv`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
document.addEventListener("click", e => { const t = e.target.closest && e.target.closest("#gmp [data-clv],#gmp [data-cls],#gmp [data-clgo],#gmp [data-clstart],#gmp [data-clpick] button,#gmp [data-clmk] button,#gmp [data-clsv] button,#gmp [data-clsh] button,#gmp [data-cllq] button"); if (!t) return;
  e.preventDefault(); e.stopPropagation(); const d = t.dataset;
  const p = t.parentElement; if (p && (p.dataset.clpick || p.dataset.clmk || p.dataset.clsv || p.dataset.clsh || p.dataset.cllq)){ p.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", String(b === t))); const v = /^\d+$/.test(d.v) ? +d.v : d.v;
    if (p.dataset.clmk) MK[p.dataset.clmk] = v; if (p.dataset.cllq){ LQ[p.dataset.cllq] = v; st.set(CK + "-lq", LQ); } if (p.dataset.clsh){ SH[p.dataset.clsh] = v; SURE = ""; redraw(); } return; }
  ERR = "";
  if (d.clv){ C.v = d.clv; MODE = ""; LEAVE = 0; save(); if (window.JC_GAME) JC_GAME.clear(); return redraw(); }
  if (d.cls != null){ SORT = +d.cls; return redraw(); }
  if (d.clstart){ MODE = "board"; st.set(CK + "-lq", LQ); return tLoad("live", {op: "start", min: LQ.min, am: LQ.am, q: LQ.q, g: LQ.am ? LQ.g : "", ind: LQ.ind ? 1 : 0}); }
  const g = d.clgo;
  if (g === "leave"){ if (!LEAVE){ LEAVE = 1; redraw(); setTimeout(() => { LEAVE = 0; if (onPage()) redraw(); }, 4000); return; } call("leave", {c: C.s.code, k: pk()}).catch(() => {}); try { ST.log("class", "leave", 1); } catch (e) {} C.s = null; D = null; LEAVE = 0; PEEK = null; PEND = ""; save(); st.set(CK + "-me", null); return redraw(); }
  if (g === "ref") return meLoad(true);
  if (g === "remind") return remind();
  if (g === "day"){ if (window.JC_GAME) JC_GAME.sub(0); return; }
  if (g === "play"){ const lv = D && D.live; if (!lv) return; MODE = ""; JC_GAME.cls({a: lv.a, s: lv.s, q: lv.q, g: lv.g, cls: {c: D.c.code, r: lv.r, name: D.c.name}}); return; }
  if (g === "lres"){ MODE = "lres"; return redraw(); }
  if (g === "back"){ MODE = ""; if (window.JC_GAME) JC_GAME.clear(); meLoad(true); return redraw(); }
  if (g === "startq"){ MODE = T && T.live && !T.live.done ? "board" : "startq"; if (MODE === "startq" && document.querySelector("#gmp .clboard")){ MODE = "startq"; } return redraw(); }
  if (g === "board"){ MODE = "board"; return tLoad(); }
  if (g === "lend") return tLoad("live", {op: "end"});
  if (g === "ladd") return tLoad("live", {op: "add"});
  if (g === "dash"){ MODE = ""; SURE = ""; return tLoad(); }
  if (g === "endok"){ C.s = null; D = null; PEEK = null; PEND = ""; save(); st.set(CK + "-me", null); return redraw(); }
  if (g === "shuf"){ MODE = "shuf"; SH = {n: T && T.c ? T.c.teams.length : 4, how: SH.how || "rand"}; return redraw(); }
  if (g === "shufgo"){ if (!sure("shuf")) return; MODE = ""; try { ST.log("class", "shuffle", 1); } catch (e) {} return tLoad("shuffle", {n: SH.n, how: SH.how}); }
  if (g === "close"){ if (!sure("close")) return; MODE = ""; try { ST.log("class", "close", 1); } catch (e) {} return tLoad("close"); }
  if (g === "reopen") return tLoad("reopen");
  if (g === "del"){ if (!sure("del")) return; try { ST.log("class", "delete", 1); } catch (e) {} return tLoad("del"); }
  if (g === "new"){ MODE = "make"; return redraw(); }
  if (g === "code"){ MODE = "code"; return redraw(); }
  if (g === "tref") return tLoad();
  if (g === "csv") return csv();
  if (g === "copy"){ const tc = TC(); if (tc && navigator.clipboard) navigator.clipboard.writeText(clLink(tc.code)).then(() => { t.textContent = "✓ 복사했어요"; }).catch(() => {}); return; }
  if (g === "big"){ const el = document.querySelector("#gmp .clcode"); if (el) el.classList.toggle("huge"); return; }
  if (g === "setsave"){ const box = document.querySelector("#gmp [data-clset]"); if (!box) return; const v = k => { const b = box.querySelector(`[data-clsv="${k}"] [aria-pressed="true"]`); return b ? b.dataset.v : ""; };
    MODE = ""; return tLoad("set", {nm: box.querySelector('input[name="nm"]').value.trim(), rule: v("rule"), pick: v("pick")}); }
}, true);
document.addEventListener("submit", e => { const f = e.target.closest && e.target.closest("#gmp [data-clform]"); if (!f) return; e.preventDefault(); const fd = Object.fromEntries(new FormData(f)); ERR = "";
  if (f.dataset.clform === "join"){ const tb = f.querySelector("[data-clpick] [aria-pressed='true']"); st.set(CK + "-nm", fd.nm || ""); return join({code: fd.code, nm: fd.nm, t: tb ? +tb.dataset.clt : 0}); }
  if (f.dataset.clform === "make"){ MODE = "make"; return make(fd).then(ok => { if (ok){ MODE = "code"; redraw(); } }); }
  if (f.dataset.clform === "open"){ MODE = "open"; return openT(fd).then(ok => { if (ok){ MODE = ""; redraw(); } }); } }, true);
document.addEventListener("input", e => { const t = e.target; if (!t.closest || !t.closest("#gmp")) return;
  if (t.classList.contains("clcodein")){ const raw = t.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6), v = raw.length > 3 ? raw.slice(0, 3) + "-" + raw.slice(3) : raw; if (t.value !== v) t.value = v;
    if (t.dataset.clpeek && codeOk(v)){ PEND = v; ERR = ""; if (t.form && t.form.nm) st.set(CK + "-nm", t.form.nm.value); peek(v); } } }, true);
document.addEventListener("change", e => { const t = e.target; if (!t.closest || !t.closest("#gmp")) return;
  if (t.dataset.clmove){ tLoad("move", {m: t.dataset.clmove, t: t.value}); return; }
  if (t.dataset.clpickc){ C.tci = +t.value; MODE = ""; T = null; save(); tLoad(); }
  if (t.dataset.cllqs){ LQ[t.dataset.cllqs] = t.value; if (t.dataset.cllqs === "am") LQ.g = ""; st.set(CK + "-lq", LQ); redraw(); } }, true);

/* ---- link #class/KOR-472 → 게임마당 › 우리 반 with the code filled in ---- */
function linkRead(){ const m = /^#class\/([A-Za-z]{3}-?\d{3})$/.exec(location.hash); if (!m) return false; PEND = normCode(m[1]); MODE = "";
  C.v = C.v === "t" && TC() && TC().code === PEND ? "t" : "s"; save();
  try { history.replaceState(null, "", "#game"); } catch (e) {}
  if (!C.s) peek(PEND); try { ST.log("class", "link", 1); } catch (e) {} return true; }
const firstLink = /^#class\//.test(location.hash) && linkRead();
addEventListener("hashchange", () => { if (linkRead()){ if (window.JC_GAME) JC_GAME.sub(2); try { drawAll(); drawMine(); } catch (e) {} } }, true);
if (firstLink && window.JC_GAME) JC_GAME.sub(2);

/* the game round of 수업 중 겨루기 has ended (game.js dailyDone) */
function liveDone(R){ const x = R.dare.cls; if (!C.s || !x) return; if (D && D.live) D.live.mine = R.sc;
  call("lsend", {c: x.c, k: pk(), r: x.r, s: R.sc, rt: R.right, sec: R.sec || 0, st: stats()}).then(j => { D = Object.assign(j, {at: Date.now()}); st.set(CK + "-me", D); redraw(); }).catch(() => {}); }

setTimeout(() => ping(), 10e3);
document.addEventListener("visibilitychange", () => { if (!document.hidden){ ping(); livePoll(); } else clearTimeout(POLL); });
window.JC_CLASS = {html, liveCard: R => { setTimeout(() => { tick(); livePoll(); }, 0); return `<div class="cl">${liveCard(R)}</div>`; }, liveDone, ping, state: () => ({C, D, T})};
})();
