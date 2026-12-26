/* ---------- v1.137.0 (RYU 2026-12-10, = SpeakWorld v1.120–v1.139): PC side panels, ranking, 기기 연결 (connect devices), with the explanation
   language's words (SIDE_TX in src/side-tx.js; English is the key). JeyCampus only (src/side.js, after vc.js in the bundle).
   Left = 나의 순위 (today · 7 days · all) + my study time toward 1,000 h + days · in a row · lessons; right = LCD clock + today's study + last 7 days.
   Study time counts a second only when the page is on screen (no intro over it) AND a click / key / scroll / touch came in the last 60 s,
   or a sentence is playing (not paused) with the last touch under 10 min ago. Kept in kolearn-en-time {t, d: {day: s}, s, since, r}.
   Everyone in JeyCampus learns Korean, so there is ONE ranking board (Code.gs tl = "ko"). The panels sit in the empty sides of a wide
   mouse PC (or a touch tablet held sideways ≥1100 px); the body gets narrower then (html.hasside). */
(() => {
const H = document.documentElement, LK = "kolearn-en-", TL = "ko";
const TXL = (window.SIDE_TX || {})[LG] || {};
const tx = (s, o) => { let v = TXL[s] || s; if (o) for (const k in o) v = v.split("{" + k + "}").join(o[k]); return v; };
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]));
const LOC = {en: "en-US", zh: "zh-CN", vi: "vi-VN", my: "my-MM", uz: "uz-Latn-UZ", bn: "bn-BD", ne: "ne-NP", mn: "mn-MN", hi: "hi-IN", lo: "lo-LA"}[LG] || "en-US";
const NF = n => Number(n || 0).toLocaleString("en-US");
const store = {get: (k, d) => { try { const v = localStorage.getItem(LK + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set: (k, v) => { try { if (v == null) localStorage.removeItem(LK + k); else localStorage.setItem(LK + k, JSON.stringify(v)); } catch (e) {} }};
const day = () => MINE.day(new Date());
const local = () => /^(localhost|127\.)/.test(location.hostname);
const playing = () => !!P.mode && !P.paused;
const lessons = () => IDX.filter(r => r[3] !== "info" || /-99$/.test(r[0]));   // v1.175.0: 종합정리 counts
const today = () => MINE.fresh(S.td, () => ({l: 0, q: 0, s: {}}));
/* "1 h 5 min", "12 min" in the explanation language */
const fmt = s => { s = Math.max(0, Math.round(s)); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60;
  return h ? (m ? tx("{h} h {m} min", {h, m}) : tx("{h} h", {h})) : tx("{m} min", {m: Math.max(m, s > 0 ? 1 : 0)}); };
const p2 = n => String(n).padStart(2, "0");

/* v1.137.4 RYU 2026-12-10 ("한국어 앱이니까 국가 관계없이 한국어로"): the side panels speak Korean in every explanation language */
const KO = {"{h} h {m} min": "{h}시간 {m}분", "{h} h": "{h}시간", "{m} min": "{m}분", "Me": "나", "Today": "오늘", "7 days": "최근 7일", "All": "전체", "Loading the ranking…": "순위를 불러오는 중이에요.", "The ranking shows when you are online.": "인터넷에 연결되면 순위가 보여요.", "The ranking can't be loaded now. It will try again soon.": "지금은 순위를 불러올 수 없어요. 잠시 뒤 다시 불러와요.", "of {n} learners in all languages": "모든 언어 학습자 {n}명 중", "of {n} who studied in the last 7 days": "최근 7일 동안 공부한 {n}명 중", "of {n} who studied today": "오늘 공부한 {n}명 중", "Not ranked yet · study 1 minute to join": "아직 순위에 없어요 · 1분 이상 공부하면 들어가요", "{t} more to reach #{n}": "{t} 더 하면 {n}위", "{t} ahead of #{n}": "{n}위와 {t} 차이", "Others show as Korean animal nicknames, never names.": "이름 대신 동물 별명만 보여요.", "A new count starts at midnight.": "매일 0시에 새로 세요.", "Same days as the 7-day chart on the right.": "오른쪽 최근 7일과 같은 기간이에요.", "My ranking": "나의 순위", "{t} left to pass #{n} today": "오늘 {n}위까지 {t} 남았어요", "You are {b}#1{/b} today": "오늘 {b}1위{/b}예요", "h": "시간", "min": "분", "Today's study": "오늘 공부", "My study time": "나의 공부 시간", "goal 1,000 h": "1천 시간까지", "{p} of 1,000 hours": "1천 시간의 {p}", "about {n} days to {m} h": "{m}시간까지 약 {n}일", "Days studied": "공부한 날", "days": "일", "In a row": "연속", "Lessons": "묶음", "{n} learners studied today": "오늘 {n}명이 함께 공부했어요", "counted from {d}": "{d}부터 센 기록", "(earlier {n} min from usage records)": "(예전 {n}분은 사용 기록으로 계산)", "Time now": "지금 시각", "Today: {n} lessons": "오늘 {n}묶음", "{n} quizzes": "퀴즈 {n}번", "Last 7 days": "최근 7일", "total {t}": "합계 {t}", "studying": "공부 중", "resting": "쉬는 중"};
const tk = (s, o) => { let v = KO[s] || s; if (o) for (const k in o) v = v.split("{" + k + "}").join(o[k]); return v; };
const fk = s => { s = Math.max(0, Math.round(s)); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60;
  return h ? (m ? tk("{h} h {m} min", {h, m}) : tk("{h} h", {h})) : tk("{m} min", {m: Math.max(m, s > 0 ? 1 : 0)}); };
/* ===== study time, ranking and the side panels ===== */
const TK = "time", VK = "visit", IDLE = 60e3, PLAYMAX = 10 * 60e3 /* v1.175.1 (RYU 2026-12-17, = SW v1.204.2): untouched playing counts 10 min, not 30 */, AWAY = 30 * 60e3;
let T = store.get(TK, null); if (!T || typeof T.t !== "number") T = {t: 0, d: {}, s: day(), since: Date.now()};
if (!T.since) T.since = Date.now();
/* the time before this device timed itself, once from the stats sheet (Code.gs ?mytime: this device's own events, sittings under 10 min apart + 2 min) */
function past(){ if (T.pd || !STATS_URL || !navigator.onLine || local()) return; const id = ST.meta().id; if (!id) return;
  fetch(STATS_URL + "?mytime=1&id=" + encodeURIComponent(id) + "&before=" + T.since, {cache: "no-store"}).then(r => r.json()).then(o => { if (!o || !o.ok || T.pd) return;
    const sec = Math.max(0, Math.round(+o.sec || 0)); T.past = sec; T.t += sec; T.pd = 1;
    Object.keys(o.d || {}).forEach(k => { if (/^\d{4}-\d\d-\d\d$/.test(k)){ T.d[k] = (T.d[k] || 0) + (+o.d[k] || 0); if (k < T.s) T.s = k; } });
    dirty++; save(); key = ""; draw(); }).catch(() => {}); }
setTimeout(past, 6000);
/* 나의 순위 (Code.gs rank_): today / last 7 days / all; linked devices = one learner (the record code); others are Korean animal nicknames */
const RKK = "rank", RMK = "rkm", RKMS = {d: "Today", w: "7 days", a: "All"};
let RK = store.get(RKK, null), RM = store.get(RMK, "w"), rkAt = 0, rkBusy = 0, rkFail = 0; const rk0 = Date.now(); if (!RKMS[RM]) RM = "w";
const last7 = () => { const o = []; for (let i = 6; i >= 0; i--){ const x = new Date(); x.setDate(x.getDate() - i); o.push(MINE.day(x)); } return o; };
let O = {t: 0, n: 0, d: {}};   // other linked devices' own time / days / visits (sync below)
/* v1.188.0 (RYU 2026-12-19 "Jey 도 문제 있으면 고쳐줘", = SpeakWorld v1.216.0): a day's seconds = this device + linked devices, and never less than
   the ranking sheet's copy of that day (RK.my: Code.gs keeps the bigger number per day from every linked device). So when another device's
   sync row is late, the 7-day bars, today's ring and the ranking show the same time. */
const svDay = k => { const m = RK && RK.my; return m && +m[k] > 0 ? +m[k] : 0; }, daySec = k => Math.max((T.d[k] || 0) + (O.d[k] || 0), svDay(k));
const allDays = () => { const DD = Object.assign({}, T.d); for (const k in O.d) DD[k] = (DD[k] || 0) + O.d[k]; if (RK && RK.my) for (const k in RK.my) if (/^\d{4}-\d\d-\d\d$/.test(k)) DD[k] = Math.max(DD[k] || 0, +RK.my[k] || 0); return DD; };
const mySec = () => { const td = day(), DD = allDays(), dd = {}; let w = 0; last7().forEach(k => { if (DD[k]){ dd[k] = Math.round(DD[k]); w += DD[k]; } }); return {d: DD[td] || 0, w, a: T.t + O.t, dd}; };
/* v1.180.2 (RYU 2026-12-18, 점검 5번): the stats server unreachable (school wifi, slow server, error) left "순위를 불러오는 중" for ever.
   A failure or 15 s without an answer now says so; the next try (online / page back on screen) clears it. A saved ranking still shows first. */
const rkMsg = () => !navigator.onLine ? "The ranking shows when you are online." : rkFail || !STATS_URL || local() ? "The ranking can't be loaded now. It will try again soon." : "Loading the ranking…";
function rank(f){ if (rkBusy || !STATS_URL || !navigator.onLine || local() || (!f && (!L || L.hidden))) return;
  const id = ST.meta().id, g = syncState(), k = okCode(g.code) ? g.code : id; if (!k) return; const m = mySec(); rkBusy = 1; rkAt = Date.now(); const tmo = setTimeout(() => { if (rkBusy){ rkFail = 1; key = ""; draw(); } }, 15000);
  fetch(STATS_URL + "?rank=1&tl=" + TL + "&k=" + encodeURIComponent(k) + "&id=" + encodeURIComponent(id || "") + "&dk=" + day() + "&ds=" + Math.round(m.d) + "&dd=" + encodeURIComponent(JSON.stringify(m.dd)) + "&t=" + Math.round(m.a), {cache: "no-store"})
    .then(r => r.json()).then(o => { rkBusy = 0; clearTimeout(tmo); if (!o || !o.ok){ rkFail = 1; key = ""; draw(); return; } rkFail = 0; RK = {at: Date.now(), dk: day(), v: 2, d: o.d, w: o.w, a: o.a, my: o.my && typeof o.my === "object" ? o.my : null}; store.set(RKK, RK); key = ""; draw(); document.dispatchEvent(new Event("jcrank")); }).catch(() => { rkBusy = 0; clearTimeout(tmo); rkFail = 1; key = ""; draw(); }); }
/* all JeyCampus learners (the 학습 통계 "All languages" number), asked at most every 6 h */
const CNT = "sidecnt"; let CN = store.get(CNT, null);
function count(){ if (!STATS_URL || !navigator.onLine || local() || (CN && Date.now() - CN.at < 6 * 3600e3)) return;
  CN = Object.assign(CN || {n: 0, td: null}, {at: Date.now()});
  fetch(STATS_URL + "?stats=1", {cache: "no-store"}).then(r => r.json()).then(d => { if (!d || !d.totals) return; const dl = d.daily || [], last = dl[dl.length - 1];
    CN = {at: Date.now(), n: +d.totals.devices || 0, td: last ? [String(last[0]), +last[1] || 0] : null}; store.set(CNT, CN); key = ""; draw(); }).catch(() => {}); }
function rkList(md){ if (!RK || !RK[md]) return null; if ((md === "d" || md === "w") && RK.dk !== day()) return null;
  const me = mySec()[md], o = RK[md]; return {n: o.n, me: o.me, rows: (o.rows || []).map(r => ({no: r[0], nm: r[3] ? tk("Me") : r[1], t: r[3] ? Math.max(me, r[2]) : r[2], me: !!r[3]}))}; }
/* v1.155.0 (RYU 2026-12-12 "통계 그래픽을 jey에게 이식", = SpeakWorld v1.166.0 시안 A "링"): podium 2·1·3 with animal faces, my spot between
   neighbours on a track, rings for study time (goal steps 10·50·100·200…, v1.169.0), days / last 7 days (7 parts) / lessons, today's ring toward a 1-hour goal. */
/* v1.155.1 (RYU 2026-12-12 시안 OK "목표를 1시간으로 확정하지 말고"): today's goal grows — 30 min, then 1 hour, then one more hour each time it is reached */
const goalOf = ts => ts < 1800 ? 1800 : ts < 3600 ? 3600 : (Math.floor(ts / 3600) + 1) * 3600, goalsDone = ts => { const o = []; if (ts >= 1800) o.push(1800); for (let h = 3600; h <= ts; h += 3600) o.push(h); return o; };
const gName = g => g < 3600 ? (g / 60) + "분" : (g / 3600) + "시간";
// v1.155.3 (RYU): last reached goal ✓ + the next goal unchecked, right-aligned
const gChips = ts => goalsDone(ts).slice(-1).map(x => `<i>${gName(x)} ✓</i>`).join("") + `<i class="nx">${gName(goalOf(ts))}</i>`;
const tdSec = () => daySec(day());
const AN = {고래: "🐳", 토끼: "🐰", 사슴: "🦌", 여우: "🦊", 참새: "🐦", 수달: "🦦", 펭귄: "🐧", 판다: "🐼", 거북: "🐢", 오리: "🦆", 나비: "🦋", 하마: "🦛", 기린: "🦒", 사자: "🦁", 곰: "🐻", 다람쥐: "🐿️", 돌고래: "🐬", 부엉이: "🦉", 코끼리: "🐘", 고양이: "🐱", 강아지: "🐶", 햄스터: "🐹", 앵무새: "🦜", 두루미: "🕊️", 반딧불: "✨", 개구리: "🐸", 문어: "🐙", 해마: "🐠", 너구리: "🦝", 오소리: "🦡", 고슴도치: "🦔", 알파카: "🦙"};
const anm = n => String(n || "").split(" ")[0], av = (nm, me, c) => me ? `<span class="sk-av me ${c || ""}">나</span>` : `<span class="sk-av ${c || ""}" title="${esc(nm)}">${AN[anm(nm)] || esc(anm(nm).slice(0, 1))}</span>`;
const SKI = {book: '<path d="M3 5.5h6a2.5 2.5 0 0 1 2.5 2.5v11a2 2 0 0 0-2-2H3z"/><path d="M21 5.5h-6a2.5 2.5 0 0 0-2.5 2.5v11a2 2 0 0 1 2-2H21z"/>', quiz: '<circle cx="12" cy="12" r="8.5"/><path d="M8 12.3l2.7 2.7L16.2 9.5"/>',
  flame: '<path d="M12 3c.6 3.6 5.5 5.6 5.5 10.5a5.5 5.5 0 0 1-11 0c0-2.6 1.4-4 2.3-5.4.7 1.3 1.3 2.2 2.4 2.7.3-2.6.2-5.3.8-7.8z"/>', clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'};
const ski = (k, c) => `<svg class="sk-ic ${c || ""}" viewBox="0 0 24 24" aria-hidden="true">${SKI[k]}</svg>`;
/* ring: p 0..1, o.segs = parts (o.on[i]), o.ticks = [{a, ok}] marks on the ring, o.id = gradient id, o.live = data attribute on the arc */
function ring(p, sz, sw, inner, o){ o = o || {}; const h = sz / 2, r = h - sw / 2, c = 2 * Math.PI * r, id = "skg" + (o.id || "x"); p = Math.max(0, Math.min(1, p || 0));
  const arc = o.segs ? Array.from({length: o.segs}, (_, i) => { const a = c / o.segs; return o.on[i] ? `<circle cx="${h}" cy="${h}" r="${r}" fill="none" stroke-width="${sw}" stroke="url(#${id})" stroke-dasharray="${(a - 3).toFixed(2)} ${(c - a + 3).toFixed(2)}" stroke-dashoffset="${(-i * a).toFixed(2)}" transform="rotate(-90 ${h} ${h})"/>` : ""; }).join("")
    : `<circle${o.live ? ` ${o.live} data-c="${c.toFixed(2)}"` : ""} cx="${h}" cy="${h}" r="${r}" fill="none" stroke="url(#${id})" stroke-width="${sw}" stroke-linecap="round" stroke-dasharray="${(c * p).toFixed(2)} ${c.toFixed(2)}" transform="rotate(-90 ${h} ${h})"${p ? "" : ' opacity="0"'}/>`;
  const tkm = (o.ticks || []).map(t => { const a = t.a * 2 * Math.PI - Math.PI / 2; return `<circle class="tk${t.ok ? " ok" : ""}" cx="${(h + r * Math.cos(a)).toFixed(1)}" cy="${(h + r * Math.sin(a)).toFixed(1)}" r="${sw / 2 + 1.5}"/>`; }).join("");
  return `<span class="sk-ring" style="width:${sz}px;height:${sz}px"><svg viewBox="0 0 ${sz} ${sz}" width="${sz}" height="${sz}" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" class="s0"/><stop offset="1" class="s1"/></linearGradient></defs><circle class="trk" cx="${h}" cy="${h}" r="${r}" stroke-width="${sw}" fill="none"/>${arc}${tkm}</svg><span class="in">${inner || ""}</span></span>`; }
const fmS = s => { const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return h ? `${h}:${p2(m)}` : `${Math.max(m, s > 0 ? 1 : 0)}분`; };
function rkCard(){ const md = RM, x = rkList(md);
  const seg = `<span class="rkseg">${Object.keys(RKMS).map(m => `<button type="button" data-rkm="${m}" class="${m === md ? "on" : ""}" aria-pressed="${m === md}">${esc(tk(RKMS[m]))}</button>`).join("")}</span>`;
  let body;
  if (!x) body = `<div class="s">${esc(tk(rkMsg()))}</div>`;
  else { const ln = Math.max(x.n, CN && CN.n || 0);
    const of = md === "a" ? tk("of {n} learners in all languages", {n: NF(ln)}) : tk(md === "w" ? "of {n} who studied in the last 7 days" : "of {n} who studied today", {n: NF(x.n)});
    const head = x.me ? `<div class="rkh"><span class="big">${x.me}<em>위</em></span><span class="of">${esc(of)}</span></div>` : `<div class="rkh"><span class="of">${esc(tk("Not ranked yet · study 1 minute to join"))}</span></div>`;
    /* podium 2·1·3 (Code.gs top; without it only the neighbour rows) + my place on a track between the one below and the one above */
    const tp = ((RK[md] && RK[md].top) || []).map(r => ({no: r[0], nm: r[3] ? "나" : r[1], t: r[3] ? Math.max(mySec()[md], r[2]) : r[2], me: !!r[3]})), src = tp.length ? tp : x.rows.filter(r => r.no <= 3), by = n => src.find(r => r.no === n);
    const pod = src.length ? `<div class="sk-pod">${[2, 1, 3].map(n => { const r = by(n); return r ? `<div class="pd p${n}${r.me ? " me" : ""}">${av(r.nm, r.me, "m" + n)}<span class="pnm">${r.me ? "나" : esc(anm(r.nm))}</span><span class="pt">${fmS(r.t)}</span><div class="pl"><b>${n}</b></div></div>` : `<div class="pd p${n} empty"><div class="pl"><b>${n}</b></div></div>`; }).join("")}</div>` : "";
    const mi = x.rows.findIndex(r => r.me), me = x.rows[mi], up = mi > 0 ? x.rows[mi - 1] : null, dn = me ? x.rows[mi + 1] : null;
    let trk = ""; if (me){ const lo = dn ? dn.t : 0, hi = up ? up.t : me.t, mp = hi > lo ? Math.max(0, Math.min(100, (me.t - lo) / (hi - lo) * 100)) : 100;
      trk = `<div class="sk-trk"><div class="ln"><i style="width:${mp.toFixed(1)}%"></i></div>${dn ? `<span class="pt" style="left:0">${av(dn.nm, 0, "s")}<small>${dn.no}위</small></span>` : ""}<span class="pt me" style="left:${mp.toFixed(1)}%">${av("", 1, "s")}</span>${up ? `<span class="pt" style="left:100%">${av(up.nm, 0, "s")}<small>${up.no}위</small></span>` : ""}</div>` +
        `<div class="s c">${up ? tk("{t} more to reach #{n}", {t: "<b>" + esc(fk(up.t - me.t + 60)) + "</b>", n: up.no}) : dn ? `1위예요 · ${tk("{t} ahead of #{n}", {t: "<b>" + esc(fk(me.t - dn.t)) + "</b>", n: dn.no})}` : "1위예요"}</div>`; }
    body = pod + `<div class="sk-me">${head}${trk}</div><div class="note">${esc(tk("Others show as Korean animal nicknames, never names."))}${md === "d" ? " " + esc(tk("A new count starts at midnight.")) : md === "w" ? " " + esc(tk("Same days as the 7-day chart on the right.")) : ""}</div>`; }
  return `<div class="sc rkc"><div class="hd">${esc(tk("My ranking"))}${seg}</div>${body}</div>`; }
/* right panel: time left to pass the learner just above today (or the lead over 2nd when 1st) */
function rkNext(){ const x = rkList("d"); if (!x || !x.me) return ""; const i = x.rows.findIndex(r => r.me); if (i < 0) return ""; const me = mySec().d, up = x.rows[i - 1], dn = x.rows[i + 1];
  if (up){ const left = Math.max(0, up.t - me + 60); return left > 0 ? `<div class="nxt">${tk("{t} left to pass #{n} today", {t: `<b>${Math.floor(left / 3600)}:${p2(Math.floor(left / 60) % 60)}:${p2(Math.floor(left % 60))}</b>`, n: up.no})}</div><div class="pbar"><i style="width:${Math.min(100, me / (up.t + 60) * 100).toFixed(1)}%"></i></div>` : ""; }
  return `<div class="nxt">${tk("You are {b}#1{/b} today", {b: "<b>", "/b": "</b>"})}${dn ? " · " + tk("{t} ahead of #{n}", {t: esc(fk(me - dn.t)), n: 2}) : ""}</div>`; }
let VS = store.get(VK, null); if (!VS || typeof VS.n !== "number") VS = {n: 0, at: 0};
let lastIn = Date.now(), dirty = 0, on = false;
const visit = () => { const n = Date.now(); if (n - (VS.at || 0) > AWAY) VS.n++; VS.at = n; store.set(VK, VS); }; visit();
const save = () => { saveB(); if (!dirty) return; dirty = 0; const ks = Object.keys(T.d).sort(); while (ks.length > 60) delete T.d[ks.shift()];
  if (T.r){ const lo = Math.floor(Date.now() / 60e3) - 60 * 1440; T.r = T.r.filter(x => x[1] >= lo).slice(-3000); } store.set(TK, T); store.set(VK, VS); };
["pointerdown", "keydown", "wheel", "scroll", "touchstart"].forEach(t => addEventListener(t, () => { lastIn = Date.now(); }, {passive: true, capture: true}));
document.addEventListener("visibilitychange", () => { if (document.hidden) save(); else { visit(); lastIn = Date.now(); } }); addEventListener("pagehide", save);
/* v1.216.0 (RYU 2026-12-26 "묶음 설명 부분에 그 묶음을 총 몇 분 동안 공부했는지"): the same seconds, also per lesson, kept in kolearn-en-btime {code: s}.
   Counted only while that lesson itself is on screen (not 학습안내, 게임마당, 번역, search or the 3-minute review). New seconds are added to what is
   stored, so two open tabs do not overwrite each other. Linked devices' seconds (O.b, sync below) are added when shown. */
const BK = "btime"; let BT = store.get(BK, null) || {}, BN = {};
const onLesson = () => !["gdon", "gmon", "xlon", "qon", "tdrvon"].some(c => H.classList.contains(c));
const saveB = () => { const ks = Object.keys(BN); if (!ks.length) return; BT = store.get(BK, null) || {}; ks.forEach(k => { BT[k] = (+BT[k] || 0) + BN[k]; }); BN = {}; store.set(BK, BT); };
const bSec = c => (+BT[c] || 0) + (BN[c] || 0) + ((O.b && +O.b[c]) || 0);
/* the line at the end of the lesson's description: "Time on this lesson 12 min 공부한 시간" (always there, so nothing moves when the first minute is reached) */
const bTxt = c => { const s = bSec(c); return s < 60 ? tx("{m} min", {m: 0}) : fmt(s); };
function drawB(){ const e = document.querySelector("#band .btm b"); if (!e) return; const v = bTxt(S.code); if (e.textContent !== v) e.textContent = v; }
function putB(b){ document.querySelectorAll("#band .btm").forEach(x => x.remove()); const it = document.querySelector("#band p.intro"); if (!b || b.info || !it) return;
  const e = document.createElement("span"); e.className = "btm notr"; e.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${SKI.clock}</svg><span>${esc(tx("Time on this lesson"))} <b>${esc(bTxt(S.code))}</b> <span class="ko">공부한 시간</span></span>`; it.append(e); }
if (typeof lhPost === "function"){ const _l = lhPost; lhPost = function(b){ _l(b); try { putB(b); } catch (e) {} }; }
/* v1.216.1 (RYU 2026-12-26 "기존에 공부한 시간을 모두 누적해줘"): the time studied before lessons were timed (v1.216.0), added once per device.
   The stats sheet has this device's own events (which lesson, when: Code.gs ?mylog); this device has its active minutes (T.r, since T.since).
   After T.since: every active minute goes to the lesson that was open then, and a day never gets more than that day's measured time.
   Before T.since: as Code.gs myTime_ (events under 10 min apart = one sitting, + 2 min at its end), each stretch to the lesson open then.
   Not added: a stretch that ended in a 게임마당 game, and time with no lesson known. kolearn-en-btpast {at, old: seconds then, td: that day's
   time then, ok}: what was already timed is not added twice (the bigger of the two counts). Until the sheet's script answers, it asks again at the next start. */
const PK = "btpast"; let BP = store.get(PK, null); if (!BP || !BP.at){ BP = {at: Date.now(), old: Object.assign({}, BT), td: T.d[day()] || 0}; store.set(PK, BP); }
function pastB(o, at, td0){ const to = (META.linkTo || {}), out = {}, C = (o.c || []).map(x => { const k = x[0], c = to[x.slice(1)] || x.slice(1); return {k, c: byCode.has(c) ? c : ""}; }), E = [];
  let t = 0; for (let i = 0; i + 1 < (o.e || []).length; i += 2){ t += +o.e[i] || 0; const x = C[o.e[i + 1]]; if (!x) continue;
    E.push({t: (t - (x.k === "l" ? 60 : x.k === "m" ? 10 : 0)) * 1000, c: x.c, g: x.k === "q" && !x.c}); }   // a lesson is written 60 s (before v1.172.0: 10 s) after it opened
  E.sort((a, b) => a.t - b.t); const EV = E.filter(x => x.t < at); if (!EV.length) return out;
  const add = (c, sec) => { if (c && sec > 0) out[c] = (out[c] || 0) + sec; };
  let cur = (EV.find(x => x.c) || {}).c || ""; EV.forEach((x, i) => { if (x.c) cur = x.c; const n = EV[i + 1]; x.on = n && n.g ? "" : cur; });   // x.on = the lesson from this event to the next
  EV.forEach((x, i) => { if (x.t >= T.since) return; const n = EV[i + 1], g = n ? n.t - x.t : Infinity; add(x.on || (g > 6e5 ? cur : ""), (Math.min(x.t + (g > 6e5 ? 12e4 : g), T.since) - x.t) / 1000); });
  const days = {}; let j = 0; (T.r || []).slice().sort((a, b) => a[0] - b[0]).forEach(w => { for (let m = w[0]; m <= w[1]; m++){ const ms = m * 60e3 + 30e3; if (ms < T.since || ms >= at) continue;
      while (j + 1 < EV.length && EV[j + 1].t <= ms) j++; const k = MINE.day(new Date(ms)), D = days[k] || (days[k] = {n: 0, b: {}}); D.n++; const c = EV[j].on; if (c) D.b[c] = (D.b[c] || 0) + 1; } });
  const atD = MINE.day(new Date(at)); for (const k in days){ const D = days[k], lim = k === atD ? td0 : (T.d[k] || 0), f = Math.min(60, lim / D.n); for (const c in D.b) add(c, D.b[c] * f); }
  return out; }
function pastLes(){ if (BP.ok || !STATS_URL || !navigator.onLine || local()) return; const id = ST.meta().id; if (!id) return;
  fetch(STATS_URL + "?mylog=1&id=" + encodeURIComponent(id) + "&before=" + BP.at, {cache: "no-store"}).then(r => r.json()).then(o => { if (!o || !o.ok || !Array.isArray(o.e) || BP.ok) return;
    const b = pastB(o, BP.at, BP.td || 0), od = BP.old || {}; for (const c in b){ const x = Math.round(b[c] - (+od[c] || 0)); if (x > 0) BN[c] = (BN[c] || 0) + x; }
    BP = {at: BP.at, ok: 1}; store.set(PK, BP); saveB(); drawB(); }).catch(() => {}); }
setTimeout(pastLes, 12000);   // after the events still waiting on this device were sent
const active = () => { if (document.hidden || H.classList.contains("introon") || H.classList.contains("introwait")) return false; const n = Date.now(); return n - lastIn < IDLE || (playing() && n - lastIn < PLAYMAX); };
const hm = s => { const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return h ? `${h}<em>${esc(tk("h"))}</em> ${m}<em>${esc(tk("min"))}</em>` : `${m}<em>${esc(tk("min"))}</em>`; };
/* v1.169.0 (= SW v1.192.x, RYU 2026-12-16 "100시간 단위로"): total-time goals 10 → 50 → 100 → 200 → … → 1천, then +500 (1,500 → 2천 …); ring = total / next goal, dots at reached goals (RYU 2026-12-16 "200시간 목표이면 50%가 넘어야") */
const hGoal = h => h < 10 ? 10 : h < 50 ? 50 : h < 1000 ? (Math.floor(h / 100) + 1) * 100 : (Math.floor(h / 500) + 1) * 500, hPrev = h => { const n = hGoal(h); return n <= 10 ? 0 : n === 50 ? 10 : n === 100 ? 50 : n <= 1000 ? n - 100 : n - 500; }, hDone = h => { const o = []; for (let g = 10; g <= h; g = hGoal(g)) o.push(g); return o; }, hName = g => g % 1000 ? NF(g) : (g / 1000) + "천";
const hChips = h => { const pv = hPrev(h); return (pv ? `<i>${hName(pv)}시간 ✓</i>` : "") + `<i class="nx">${hName(hGoal(h))}시간</i>`; };
const mq = matchMedia("(hover:hover) and (pointer:fine) and (min-width:900px)");
const mqT = matchMedia("(hover:none) and (pointer:coarse) and (orientation:landscape) and (min-width:1100px)");
let L = null, R = null, key = "";
function build(){ if (L) return; L = document.createElement("aside"); R = document.createElement("aside"); L.className = "sidep sidel notr"; R.className = "sidep sider notr";
  L.setAttribute("aria-label", tk("My ranking")); R.setAttribute("aria-label", tk("Today's study")); document.body.append(L, R);
  // v1.155.3 (RYU "오늘·7일 버튼 클릭이 안 돼"): the ranking card moved to the RIGHT panel in layout B, so both panels listen
  const rkClick = e => { const rb = e.target.closest("[data-rkm]"); if (!rb) return; RM = rb.dataset.rkm; store.set(RMK, RM); key = ""; draw(); if (Date.now() - rkAt > 60e3) rank(); };
  L.addEventListener("click", rkClick); R.addEventListener("click", rkClick); }
/* v1.155.2 (RYU 2026-12-12 배치 B, = SW v1.166.2): 오늘 공부 leads the LEFT panel (today → study time → small rings); right = clock → ranking → 최근 7일.
   Reached-goal chips show only the last two so the card keeps its height. */
function todayCard(){ const t = today(), td = day(), nl = Object.keys(t.s || {}).length; return `<div class="sc sk-today"><div class="hd">${esc(tk("Today's study"))}<span class="live" data-slive></span></div><div class="sk-tw">${(() => { const ts = tdSec(), g = goalOf(ts), dn = goalsDone(ts); return ring(ts / g, 120, 12, `<b class="tmr" data-stmr></b><span data-sgoal>목표 ${gName(g)}</span>`, {id: "t", live: "data-sring", ticks: dn.filter(x => x < g).map(x => ({a: x / g, ok: 1}))}); })()}` +
    `<div class="sk-tl sk-ul"><div>${ski("book")}<span>${esc(tk("Lessons"))}</span><b>${nl}</b></div><div>${ski("quiz")}<span>퀴즈</span><b>${t.q || 0}</b></div><div>${ski("clock")}<span>목표까지</span><b data-sleft></b></div><div class="sk-gd" data-sgd>${gChips(tdSec())}</div></div></div><div data-snxt>${rkNext()}</div></div>`; }
function left(){ if (window.GDSIDE && GDSIDE.on()) return GDSIDE.left();   /* 학습안내 (src/guide.js, = SW v1.157.0): a learner new to Jey sees everyone's numbers */
  const Lo = lessons(), seen = S.seen || {}, pr = MINE.prog(Lo, r => seen[r[0]]), TT = T.t + O.t, hrs = TT / 3600;
  const tdn = CN && CN.td && CN.td[0] === day() ? CN.td[1] : null;
  const nx = hGoal(hrs), pv = hPrev(hrs), gp = hrs / nx, gd = hDone(hrs).slice(-4), rs = Math.max(60, Math.ceil((nx * 3600 - TT) / 60) * 60);
  const DD = allDays(), ds = Object.keys(DD).sort().slice(-14), avg = ds.length ? ds.reduce((a, k) => a + DD[k], 0) / ds.length : 0, eta = avg > 60 ? Math.ceil((nx - hrs) * 3600 / avg) : 0;
  const st = MINE.streak(S.days);
  /* v1.155.0 (= SW v1.166.0): study time on a log ring (ticks 1·10·100·1천), then 3 small rings: days since the record began, the last 7 days (7 parts), lessons */
  const DY = S.days || [], d0 = [T.s, DY.slice().sort()[0]].filter(Boolean).sort()[0] || day(), span = Math.max(1, Math.round((Date.parse(day()) - Date.parse(d0)) / 864e5) + 1), nd = Math.min(DY.length, span);
  const w7 = last7().map(k => DY.includes(k)), w7n = w7.filter(Boolean).length;
  return todayCard() + `<div class="sc"><div class="hd">${esc(tk("My study time"))}<small>다음 목표 ${hName(nx)}시간</small></div><div class="sk-tw">${ring(gp, 116, 11, `<b>${NF(Math.floor(hrs))}</b><span>시간 ${Math.floor(TT / 60) % 60}분</span>`, {id: "h", ticks: gd.map(g => ({a: g / nx, ok: 1}))})}` +
    `<div class="sk-tl"><div class="sk-gd sk-hc">${hChips(hrs)}</div><div class="s sk-hl"><b>${rs >= 36000 ? NF(Math.ceil(rs / 3600)) + "시간" : hm(rs).replace(/<\/?em>/g, "")}</b> 남았어요</div><div class="s">${Math.floor(gp * 100)}%${eta ? ` · 약 ${NF(eta)}일` : ""}</div></div></div></div>` +
    `<div class="sc"><div class="sk-r3"><div>${ring(nd / span, 64, 6, `<b>${NF(DY.length)}</b>`, {id: "d"})}<div class="k">${esc(tk("Days studied"))}</div><small>${NF(span)}일 중</small></div>` +
    `<div>${ring(1, 64, 6, `${ski("flame", "fl")}<b>${st}</b>`, {id: "s", segs: 7, on: w7})}<div class="k">${esc(tk("In a row"))}</div><small>최근 7일 ${w7n}/7</small></div>` +
    `<div>${ring(pr.all ? pr.n / pr.all : 0, 64, 6, `<b>${NF(pr.n)}</b>`, {id: "b"})}<div class="k">${esc(tk("Lessons"))}</div><small>/ ${NF(pr.all)}</small></div></div>` +
    `<div class="s w">${tdn ? esc(tk("{n} learners studied today", {n: NF(tdn)})) + " · " : ""}${esc(tk("counted from {d}", {d: new Date(T.s + "T12:00:00").toLocaleDateString("ko-KR", {month: "short", day: "numeric"})}))}${T.past >= 60 ? " " + esc(tk("(earlier {n} min from usage records)", {n: NF(Math.round(T.past / 60))})) : ""}</div></div>`; }
const wd = x => { try { return x.toLocaleDateString("ko-KR", {weekday: "narrow"}); } catch (e) { return "SMTWTFS"[x.getDay()]; } };
function right(){ if (window.GDSIDE && GDSIDE.on()) return `<div class="sc"><div class="hd">${esc(tk("Time now"))}<span class="sdt" data-sdate></span></div>${CK2.html()}</div>` + GDSIDE.right();   /* … and the path they chose */
  const t = today(), td = day(), wk = []; for (let i = 6; i >= 0; i--){ const x = new Date(); x.setDate(x.getDate() - i); const k = MINE.day(x); wk.push([wd(x), daySec(k) / 60, k === td]); }
  const mx = Math.max(10, ...wk.map(w => w[1])), wsum = wk.reduce((a, w) => a + w[1], 0) * 60, nl = Object.keys(t.s || {}).length;
  return `<div class="sc"><div class="hd">${esc(tk("Time now"))}<span class="sdt" data-sdate></span></div>${CK2.html()}</div>` +
    rkCard() +
    `<div class="sc"><div class="hd">${esc(tk("Last 7 days"))}<small>${esc(wsum >= 60 ? tk("total {t}", {t: fk(wsum)}) : tk("min"))}</small></div><div class="wk">${wk.map(w => `<span class="${w[2] ? "td" : ""}" title="${Math.round(w[1])}"><b>${w[1] < 1 ? "" : Math.round(w[1])}</b><i style="height:${Math.max(3, w[1] / mx * 30).toFixed(1)}px"></i>${esc(w[0])}</span>`).join("")}</div></div>`; }
const cls = v => { if (H.classList.contains("hasside") !== v) H.classList.toggle("hasside", v); };
/* sideways tablet (= SpeakWorld v1.123.2): the whole page drawn at 92% (html.tabz) so the narrower body keeps more room and its text is a little smaller */
let PZ = 1; const tz = v => { if (H.classList.contains("tabz") !== v) H.classList.toggle("tabz", v); }, off = () => { cls(false); tz(false); if (L){ L.hidden = R.hidden = true; } };
/* widths in screen px, the same as SpeakWorld's (body at most 1,144 px; no panels when the body would be under 910 px, tablets 590) */
function place(){ const tab = !mq.matches && mqT.matches; if ((!mq.matches && !tab) || H.classList.contains("introon")){ off(); return; }
  tz(tab); const z = parseFloat(getComputedStyle(H).zoom) || 1, vw = (window.visualViewport && visualViewport.width) || innerWidth, side = tab ? Math.max(190, vw * .145) : Math.max(226, vw * .16), appW = Math.min(tab ? 810 : 1144, vw - 2 * side);
  if (appW < (tab ? 590 : 910)){ off(); return; }
  build(); H.style.setProperty("--sidepw", (appW / z) + "px"); cls(true);
  PZ = tab ? .9 : 1; const pz = PZ, sd = (vw - appW) / 2, w = Math.min(290, sd - (tab ? 22 : 36));
  [L, R].forEach(e => { const was = e.hidden; e.hidden = false; if (was) key = ""; e.style.zoom = pz / z; e.style.width = (w / pz) + "px"; e.classList.toggle("nar", w / pz < 240); e.classList.toggle("tb", tab); });
  L.style.left = Math.max(8, sd - w - (tab ? 11 : 18)) / pz + "px"; R.style.left = (vw - sd + (tab ? 11 : 18)) / pz + "px"; pos(); }
function draw(){ if (!L || L.hidden) return; const t = today(); const k = [T.t >> 6, O.t, VS.n, (S.days || []).length, Object.keys(S.seen || {}).length, Object.keys(t.s || {}).length, t.q, CN && CN.at, RK && RK.at, RM, day(), goalOf(tdSec()), window.GDSIDE ? GDSIDE.k() : ""].join(); if (k === key) return; key = k;
  L.innerHTML = left(); R.innerHTML = right(); tick(1); fit(); setTimeout(fit, 400); }
/* at most 2/3 of the screen height: the small notes give way first */
function fit(){ const lim = innerHeight * 2 / 3 - 92, over = () => L.getBoundingClientRect().height > lim; [".sc>.s.w", ".sk-mil", ".sk-r3 small"].forEach(q => { const e = L.querySelector(q); if (e && over()) e.remove(); });
  const e = R.querySelector(".rkc .note"); if (e && R.getBoundingClientRect().height > lim) e.remove();
  /* v1.155.2 (RYU "좌우 높이를 같게"): the taller panel drops its small notes first, then the shorter panel's last card grows to the same bottom */
  const h = x => x.getBoundingClientRect().height, cut = {L: [".sc>.s.w", ".sk-mil"], R: [".rkc .note"]}; [L, R].forEach(x => { const c = x.lastElementChild; if (c) c.style.minHeight = ""; });
  for (let i = 0; i < 3; i++){ const d = h(L) - h(R); if (Math.abs(d) <= 24) break; const big = d > 0 ? L : R, q = cut[d > 0 ? "L" : "R"].find(q => big.querySelector(q)); if (!q) break; big.querySelector(q).remove(); }
  const d = h(L) - h(R), sm = d > 0 ? R : L, c = sm.lastElementChild; if (c && Math.abs(d) > .5 && Math.abs(d) < 90){ const ch = c.getBoundingClientRect().height, z = c.offsetHeight ? ch / c.offsetHeight : 1; c.style.minHeight = (ch + Math.abs(d)) / z + "px"; } }
/* the clock = 7-segment LCD digits (unlit segments faint), as SpeakWorld v1.135.0 */
const SEGS = {0: "abcdef", 1: "bc", 2: "abged", 3: "abgcd", 4: "fgbc", 5: "afgcd", 6: "afgedc", 7: "abc", 8: "abcdefg", 9: "abcdfg"}, SEGP = {a: "M3 1h12l-2 3H5z", b: "M16 2v13l-2.5-2V5z", c: "M16 17v13l-2.5-2v-8z", d: "M3 31h12l-2-3H5z", e: "M2 17v13l2.5-2v-8z", f: "M2 2v13l2.5-2V5z", g: "M3.5 16l2-1.8h7l2 1.8-2 1.8h-7z"};
const SEG = n => `<svg class="sg" viewBox="0 0 18 32">${Object.keys(SEGP).map(k => `<path d="${SEGP[k]}"${SEGS[n].includes(k) ? ' class="on"' : ""}/>`).join("")}</svg>`;
/* v1.154.0 (RYU 2026-12-12, = SpeakWorld v1.163.0 시안 B): two small clocks side by side — left = 고향 (a city where the learner's explanation
   language is spoken; English goes round 4 cities every 8 s, dots), right = 서울 with the time difference from 고향. Flags = img/flag/c/<cc>.svg (flag-icons, MIT). */
const CK2 = (() => { const HOME = {en: [["뉴욕","us","America/New_York","미국"],["런던","gb","Europe/London","영국"],["마닐라","ph","Asia/Manila","필리핀"],["시드니","au","Australia/Sydney","호주"]],
    zh: [["베이징","cn","Asia/Shanghai","중국"]], vi: [["하노이","vn","Asia/Ho_Chi_Minh","베트남"]], my: [["양곤","mm","Asia/Yangon","미얀마"]], uz: [["타슈켄트","uz","Asia/Tashkent","우즈베키스탄"]],
    bn: [["다카","bd","Asia/Dhaka","방글라데시"]], ne: [["카트만두","np","Asia/Kathmandu","네팔"]], mn: [["울란바토르","mn","Asia/Ulaanbaatar","몽골"]], hi: [["뉴델리","in","Asia/Kolkata","인도"]], lo: [["비엔티안","la","Asia/Vientiane","라오스"]]};
  const SEOUL = ["서울", "kr", "Asia/Seoul", "대한민국"]; let ri = 0, rAt = Date.now();
  const P = (tz, d) => { const o = {}; try { new Intl.DateTimeFormat("en-US", {timeZone: tz, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit", weekday: "short"}).formatToParts(d).forEach(x => o[x.type] = x.value); } catch (e) { return null; } if (o.hour === "24") o.hour = "00"; return o; },
    U = o => Date.UTC(+o.year, o.month - 1, +o.day, +o.hour, +o.minute);
  const fl = c => c ? `<img class="cfl" src="img/flag/c/${c}.svg" alt="" width="16" height="16">` : "",
    lcd = (v, dw) => `<span class="lcd ck2l" aria-hidden="true"><span class="hm">${SEG(v[0])}${SEG(v[1])}<svg class="sgc" viewBox="0 0 6 32"><circle cx="3" cy="10" r="1.8" class="on"/><circle cx="3" cy="22" r="1.8" class="on"/></svg>${SEG(v[2])}${SEG(v[3])}</span><i class="dw">${dw}</i></span>`;
  /* Seoul against 고향: "2시간 빠름", plus 내일/어제 when the date differs */
  function gap(a, b){ if (!a || !b) return ""; const m = Math.round((U(a) - U(b)) / 60e3); if (!m) return "같은 시각"; const x = Math.abs(m), h = Math.floor(x / 60), mm = x % 60;
    return `${h ? h + "시간" : ""}${mm ? (h ? " " : "") + mm + "분" : ""} ${m < 0 ? "느림" : "빠름"}${a.day !== b.day ? ` <em class="xd">${m > 0 ? "내일" : "어제"}</em>` : ""}`; }
  return {html: () => `<div class="ck2" data-sclk></div>`,
    draw(c, d){ const L = HOME[LG] || HOME.en; if (L.length > 1 && Date.now() - rAt >= 8e3){ ri = (ri + 1) % L.length; rAt = Date.now(); } if (ri >= L.length) ri = 0; const t = L[ri], ho = P(t[2], d), so = P(SEOUL[2], d);
      const col = (x, o, sub, dots) => o ? `<div class="ck2c" title="${x[3]} · ${x[0]}"><div class="ck2n">${fl(x[1])}<b>${x[0]}</b></div>${lcd(o.hour + o.minute, o.weekday.toUpperCase())}<small>${sub}</small>${dots || ""}</div>` : "";
      const dots = L.length > 1 ? `<span class="rdots">${L.map((_, i) => `<i class="${i === ri ? "on" : ""}"></i>`).join("")}</span>` : "";
      const h = col(t, ho, "고향", dots) + col(SEOUL, so, gap(so, ho));
      if (c.dataset.v !== h){ c.dataset.v = h; c.innerHTML = h; c.setAttribute("aria-label", [ho && `고향 ${t[0]} ${ho.hour}:${ho.minute}`, so && `서울 ${so.hour}:${so.minute}`].filter(Boolean).join(", ")); } }}; })();
function tick(only){ const d = new Date(), h = d.getHours(), m = d.getMinutes(), s = d.getSeconds();
  if (!only){ const a = active(); if (a){ const k = day(); T.d[k] = (T.d[k] || 0) + 1; T.t++; dirty++; if (onLesson()){ BN[S.code] = (BN[S.code] || 0) + 1; drawB(); }
      /* active minutes as ranges T.r [[from, to]] (minute numbers), so linked devices open at the same time count once */
      const mi = Math.floor(Date.now() / 60e3), rr = T.r || (T.r = []), l = rr[rr.length - 1]; if (l && mi - l[1] <= 1 && mi >= l[0]) l[1] = mi; else rr.push([mi, mi]); if (dirty >= 15) save(); }
    if (a !== on){ on = a; if (R){ R.classList.toggle("on", a); L.classList.toggle("on", a); } } }
  if (!R || R.hidden) return; const q = x => R.querySelector(x) || L.querySelector(x);
  const c = q("[data-sclk]"); if (c) CK2.draw(c, d);   /* v1.154.0: 고향 + 서울 (was one clock with seconds) */
  const dt = q("[data-sdate]"); if (dt){ let s2 = ""; try { s2 = `${d.getMonth() + 1}월 ${d.getDate()}일`; } catch (e) { s2 = d.toDateString(); } if (dt.textContent !== s2) dt.textContent = s2; }
  const tm = q("[data-stmr]"), ts = Math.round(daySec(day())); /* v1.161.0 (RYU 2026-12-13, = SpeakWorld v1.174.0): hours:minutes big, seconds small so the time fits the ring past one hour; 2-digit hours one step smaller */ if (tm){ const hh = Math.floor(ts / 3600), v = `${hh}:${p2(Math.floor(ts / 60) % 60)}<small>:${p2(ts % 60)}</small>`; if (tm.innerHTML !== v){ tm.innerHTML = v; tm.classList.toggle("h2", hh >= 10); } }
  { const rg = q("[data-sring]"); if (rg){ const c = +rg.dataset.c, p = Math.min(1, ts / goalOf(ts)); rg.setAttribute("stroke-dasharray", `${(c * p).toFixed(2)} ${c}`); rg.setAttribute("opacity", p > 0 ? "1" : "0"); }
    const lf = q("[data-sleft]"); if (lf){ const m = Math.ceil((goalOf(ts) - ts) / 60), v = m + "분"; if (lf.textContent !== v) lf.textContent = v; lf.classList.toggle("ok", m <= 0); }
    const gl = q("[data-sgoal]"); if (gl){ const v = "목표 " + gName(goalOf(ts)); if (gl.textContent !== v) gl.textContent = v; }
    const gd = q("[data-sgd]"); if (gd){ const v = gChips(ts); if (gd.dataset.v !== v){ gd.dataset.v = v; gd.innerHTML = v; } } }
  const lv = q("[data-slive]"), lh = on ? "<i></i>" + esc(tk("studying")) : esc(tk("resting")); if (lv && lv.innerHTML !== lh) lv.innerHTML = lh;
  const nx = q("[data-snxt]"); if (nx && on){ const x = rkNext(); if (nx.innerHTML !== x) nx.innerHTML = x; }
  if (Date.now() - rkAt > (RK ? 5 * 60e3 : 30e3) && Date.now() - rk0 > 8e3){ rank(); count(); } }
/* on the page top the panels start under the title band, then move up with the page and stay at the sticky-bar place */
let pq = 0; const pos = () => { pq = 0; if (!L || L.hidden) return; const hd = document.querySelector("#app header.top"), hb = hd && hd.offsetParent ? hd.getBoundingClientRect().bottom : 0, t = Math.round(Math.max(PZ < 1 ? 84 : 92, hb + 16) / PZ) + "px"; if (L.style.top !== t){ L.style.top = R.style.top = t; } };
addEventListener("scroll", () => { if (!pq){ pq = 1; requestAnimationFrame(pos); } }, {passive: true});
/* v1.193.2 (RYU 2026-12-19 "화면 분할 후 한개를 삭제하니 전체 화면으로 돌아가지 않네", = SpeakWorld v1.183.2): right after a turn or a split-view change
   iPad Safari still reports the old width for a moment, so the panels were laid out for it and never redone. Every turn/resize lays out again
   once the width has settled (120/400/900 ms), only when the width really differs from the last layout. */
let pw = -1, rT = []; const vwNow = () => (window.visualViewport && visualViewport.width) || innerWidth, re = () => { place(); key = ""; draw(); pos(); pw = vwNow(); },
  later = () => { re(); rT.forEach(clearTimeout); rT = [120, 400, 900].map(t => setTimeout(() => { if (vwNow() !== pw) re(); }, t)); };
place(); pos(); addEventListener("resize", later); addEventListener("orientationchange", later); if (window.visualViewport) visualViewport.addEventListener("resize", later); mq.addEventListener && mq.addEventListener("change", place); mqT.addEventListener && mqT.addEventListener("change", later);
new MutationObserver(place).observe(H, {attributes: true, attributeFilter: ["class"]});
let s5 = 0; setInterval(() => { tick(); if (s5++ % 5 === 0) draw(); }, 1000); draw();
const SIDEP = window.SIDEP = {time: () => T, visits: () => VS, redraw: () => { key = ""; draw(); }, others: o => { O = o || {t: 0, n: 0, d: {}}; key = ""; draw(); drawB(); }, lesson: bSec, btime: () => { saveB(); return BT; }, rec: () => ({t: T.t, d: T.d, n: VS.n, r: T.r || []}), days: () => allDays()};   // v1.192.0: days = study seconds per day incl. linked devices (우리 반)

/* ===== 기기 연결 (connect devices): one learner's PC, tablet and phone share one record (SpeakWorld v1.122.0–v1.124.0, 시안 B: QR + code).
   A device makes a record code (e.g. sagwa-gorae-482: two Korean words in Latin letters, so every keyboard can type it) under
   ⚙ My learning setup › Connect devices; the other device scans its QR (the app opens with ?sync=<code> and asks "Connect this device?") or types it.
   Each device keeps ONE row in the stats sheet's "sync" tab (Code.gs syncGet_ / syncPut_): lessons opened (+ first day), study days, ☆ words
   (with add / remove times), its own study time, days and visits, the lesson it is on and the shared settings. On open (after ~7 s), every 3 min
   while on screen, and when hidden: send this device's row and take the others'. Opened lessons / days / ☆ are joined into this device
   (mistakes stay per device); study time and visits stay per device and are added up for the side panels; a minute two devices share counts once.
   kolearn-en-sync {code, id (this device), devs, at, ok}. No names or e-mails. ===== */
const GK = "sync", SK = "systar", OK = "syo", EVERY = 3 * 60e3;
const WA = "sagwa bada haneul gureum namu noeul baram hosu deulkkot yeonpil usan gicha pungseon moja sigye deungdae gangmul dalbit byeolbit supgil pado nunkkot danpung bori gamja ttalgi subak gyul bam solbang".split(" "),
  WB = "gorae tokki sasum yeou chamsae sudal penguin panda geobuk ori nabi hama girin saja gom daram dolgorae bueong kokkiri goyangi gangaji haemseuteo aengmu durumi bandi gaeguri munoe haema neoguri ossori".split(" ");
const okCode = c => /^[a-z]{2,9}-[a-z]{2,9}-\d{3}$/.test(c || "");
function syncState(){ return store.get(GK, null) || {}; }
if (!STATS_URL){ window.JC_SYNC = null; return; }
const gget = syncState, gput = g => store.set(GK, g);
let G = gget(); if (!G.id){ G.id = (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2)).replace(/-/g, "").slice(0, 16); gput(G); }
const M = ST.meta(), rnd = n => Math.floor(Math.random() * n);
const mkCode = () => WA[rnd(WA.length)] + "-" + WB[rnd(WB.length)] + "-" + (100 + rnd(900));
/* typed codes: "sagwa gorae 482", "SagwaGorae482", "sagwa-gorae-482" → "sagwa-gorae-482" */
function norm(s){ s = String(s || "").toLowerCase(); const d = (s.match(/\d{3}/) || [])[0], w = s.match(/[a-z]+/g) || []; if (!d) return "";
  if (w.length === 2) return w[0] + "-" + w[1] + "-" + d;
  if (w.length === 1){ const x = w[0]; for (let i = 2; i < x.length - 1; i++) if (WA.includes(x.slice(0, i)) && WB.includes(x.slice(i))) return x.slice(0, i) + "-" + x.slice(i) + "-" + d; }
  return ""; }
/* ☆ words with times: SS[k] = +t (starred at t) / −t (removed at t); the newer time wins between devices. The word itself rides along in sd. */
let SS = store.get(SK, {});
function stamp(){ const n = Date.now(), ST0 = S.star || {}; let ch = 0; for (const k in ST0) if (!(SS[k] > 0)){ SS[k] = n; ch = 1; } for (const k in SS) if (SS[k] > 0 && !ST0[k]){ SS[k] = -n; ch = 1; }
  const ks = Object.keys(SS).filter(k => SS[k] < 0); if (ks.length > 1500){ ks.sort((a, b) => SS[b] - SS[a]).slice(1500).forEach(k => delete SS[k]); ch = 1; } if (ch) store.set(SK, SS); }
/* the lesson being studied and the shared settings (times · speed · explanation voice; theme, text size and volume stay per device); newest wins */
const setNow = () => ({rep: String(S.rep), rate: String(S.rate), lo: S.sayLo !== false}), sj = o => JSON.stringify([o.rep, o.rate, o.lo]);
let SET = store.get("syset", null); if (!SET || !SET.at) SET = Object.assign(setNow(), {at: 0}); let setK = sj(setNow());
let PS = store.get("sypos", null); if (!PS || !PS.b) PS = {b: S.code, at: 0}; let lastB = S.code, fresh = 1;
setInterval(() => { const k = sj(setNow()); if (k !== setK){ setK = k; SET = Object.assign(setNow(), {at: Date.now()}); store.set("syset", SET); }
  if (S.code !== lastB){ lastB = S.code; PS = {b: lastB, at: Date.now()}; store.set("sypos", PS); } }, 1500);
function applySet(x){ const sel = (id, v) => { const e = document.getElementById(id); if (e && String(e.value) !== String(v)){ e.value = String(v); e.dispatchEvent(new Event("change", {bubbles: true})); } };
  if (/^[0-5]$/.test(x.rep)) sel("repSel", x.rep); if (+x.rate >= .7 && +x.rate <= 2) sel("rateSel", x.rate); if (typeof x.lo === "boolean" && x.lo !== (S.sayLo !== false)) setSayLo(x.lo);
  SET = Object.assign(setNow(), {at: x.at}); setK = sj(setNow()); store.set("syset", SET); }
function follow(recs, devs){ let best = null; (recs || []).forEach(x => { if (!x || x.id === G.id || !x.d) return; const p = x.d.pos, st = x.d.set;
    if (st && +st.at > SET.at) applySet(st); if (p && byCode.has(p.b) && +p.at > PS.at && (!best || +p.at > +best.p.at)) best = {p, id: x.id}; });
  const go1 = fresh; fresh = 0; if (!best || !go1 || best.p.b === S.code || playing()) return;
  PS = {b: best.p.b, at: +best.p.at}; lastB = best.p.b; store.set("sypos", PS); if (P.mode) stopPlay(); go(best.p.b);
  const d = (devs || []).find(v => v.id === best.id); tip(tx("Opened the lesson you were studying on {d}", {d: d ? dname(d.dev, d.os) : tx("another device")})); }
document.addEventListener("visibilitychange", () => { if (!document.hidden) fresh = 1; });
/* v1.200.0 (= SpeakWorld v1.219.0, RYU 2026-12-21 "이 문제가 jey에도 있니?"): seen and ★ were never trimmed, and every ★ carried its whole word twice
   (time + [ko, reading, meaning, lesson]), so ★ in 종합정리 pushed the row over Code.gs's 45,000 characters again and syncing stopped without a word.
   Now packed (v:2): sn = {day: "code code …"}, sr = {time36: [[lesson, ko, ko…], …]}, sw = {ko: [reading, meaning]} once per word; join() reads both forms.
   If still too big, sw goes first: the other device then fills the reading and meaning from the lesson's own data (fillStar). */
const packSeen = () => { const o = {}; for (const k in S.seen || {}){ const v = S.seen[k]; if (!byCode.has(k) || /\s/.test(k) || !/^\d{4}-\d\d-\d\d$/.test(v)) continue; o[v] = o[v] ? o[v] + " " + k : k; } return o; };
function packStar(m){ const g = {}, sw = {}, ST0 = S.star || {}; for (const k in m){ const v = +m[k], i = k.indexOf("::"); if (!v || i < 0) continue; const c = k.slice(0, i), w = k.slice(i + 2);
    if (v > 0){ const a = ST0[k]; if (!Array.isArray(a)) continue; if (a[0] === w && a[3] === c){ if (!sw[w]) sw[w] = [a[1] || "", a[2] || ""]; } else continue; }
    const t = (v < 0 ? "-" : "") + Math.abs(v).toString(36), x = g[t] || (g[t] = {}); (x[c] || (x[c] = [])).push(w); }
  const sr = {}; for (const t in g) sr[t] = Object.keys(g[t]).map(c => [c].concat(g[t][c])); return {sr, sw}; }
function unStar(d){ if (d.star) return {star: d.star, sd: d.sd || {}}; const star = {}, sd = {}, sw = d.sw || {};
  for (const t in d.sr || {}){ const v = (t[0] === "-" ? -1 : 1) * parseInt(t.replace("-", ""), 36); if (!v || !Array.isArray(d.sr[t])) continue;
    d.sr[t].forEach(a => { if (!Array.isArray(a)) return; for (let i = 1; i < a.length; i++){ const k = a[0] + "::" + a[i]; star[k] = v; if (v > 0) sd[k] = Array.isArray(sw[a[i]]) ? [a[i], sw[a[i]][0], sw[a[i]][1], a[0]] : [a[i], "", "", a[0]]; } }); }
  return {star, sd}; }
/* ★ that came without reading / meaning: take them from the lesson (its area file loads once) */
function fillStar(){ const need = new Set(); for (const k in S.star || {}){ const a = S.star[k]; if (Array.isArray(a) && !a[2] && byCode.has(a[3])) need.add(areaOf(a[3])); }
  need.forEach(ar => loadArea(ar).then(() => { let ch = 0; for (const k in S.star || {}){ const a = S.star[k]; if (!Array.isArray(a) || a[2] || areaOf(a[3]) !== ar) continue; const b = bundle(a[3]);
      const w = b && [].concat(b.w || [], b.f || []).find(x => x[0] === a[0]); if (w){ a[1] = w[1] || ""; a[2] = w[2] || ""; ch = 1; } } if (ch){ save0(); try { drawMine(); } catch (e) {} } }).catch(() => {})); }
function unSeen(d){ if (d.seen) return d.seen; const o = {}; for (const v in d.sn || {}) String(d.sn[v]).split(" ").forEach(k => { if (k) o[k] = v; }); return o; }
/* v1.216.0: seconds per lesson, packed by group: {"K2-A": "01:3c 02:1a"} (base 36), about 6 letters a lesson */
const packB = () => { const o = {}, B = SIDEP.btime(); for (const c in B){ const s = Math.round(+B[c]), sb = c.slice(0, c.lastIndexOf("-")); if (!(s > 0) || !byCode.has(c)) continue; const x = c.slice(sb.length + 1) + ":" + s.toString(36); o[sb] = o[sb] ? o[sb] + " " + x : x; } return o; };
const addB = (to, bt) => { for (const sb in bt || {}) String(bt[sb]).split(" ").forEach(x => { const i = x.indexOf(":"), c = sb + "-" + x.slice(0, i), s = parseInt(x.slice(i + 1), 36); if (i > 0 && s > 0 && byCode.has(c)) to[c] = (to[c] || 0) + s; }); };
function mine(){ stamp(); const r = SIDEP.rec();
  /* v1.188.0 (= SpeakWorld v1.216.0, RYU 2026-12-19): Code.gs refuses a row over 45,000 characters and the post is no-cors, so a big record
     silently stopped reaching the other devices. Minute ranges only for the last 8 days (older overlap stays in "syov"), removed ★ only for
     60 days, and if still too big: fewer ranges, then no removed ★ — study time (t, td) always goes. */
  const lo = Math.floor(Date.now() / 60e3) - 8 * 1440, rs = (r.r || []).filter(x => x[1] >= lo), old = Date.now() - 60 * 864e5, st = {}; for (const k in SS) if (SS[k] > 0 || -SS[k] > old) st[k] = SS[k];
  const ps = packStar(st), o = {v: 2, sn: packSeen(), days: S.days || [], sr: ps.sr, sw: ps.sw, t: Math.round(r.t || 0), td: r.d || {}, n: r.n || 0, bt: packB(), r: rs.slice(-1200), pos: PS, set: SET, gd: store.get("guide", null), gk: store.get("guideck", {}), gt: store.get("guidet", {})};   /* 학습안내 choices + path ticks travel too (= SW v1.157.13) */
  const big = () => JSON.stringify(o).length > 42000;
  if (big()) o.sw = {}; if (big()) o.r = rs.slice(-400); if (big()) o.r = rs.slice(-100); if (big()){ const p = {}; for (const k in st) if (st[k] > 0) p[k] = st[k]; o.sr = packStar(p).sr; } if (big()) o.gt = {}; if (big()) o.bt = {}; if (big()) o.r = []; return o; }   /* 학습안내 choices + path ticks travel too (= SW v1.157.13) */
/* join other devices' rows into this one; O = their own time / days / visits */
function join(recs){ let ch = 0, sc = 0; const O2 = {t: 0, n: 0, d: {}, b: {}}, dd = new Set(S.days || []); S.seen = S.seen || {}; S.star = S.star || {};
  (recs || []).forEach(x => { if (!x || x.id === G.id || !x.d) return; const d = x.d;
    const sn = unSeen(d), us = unStar(d);
    for (const k in sn){ const v = String(sn[k]); if (!byCode.has(k) || !/^\d{4}-\d\d-\d\d$/.test(v)) continue; if (!S.seen[k] || v < S.seen[k]){ S.seen[k] = v; ch = 1; } }
    (d.days || []).forEach(v => { if (/^\d{4}-\d\d-\d\d$/.test(v) && !dd.has(v)){ dd.add(v); ch = 1; } });
    for (const k in us.star){ const v = +us.star[k]; if (v && Math.abs(v) > Math.abs(SS[k] || 0)){
        if (v > 0){ const w = us.sd[k]; if (!Array.isArray(w)) continue; S.star[k] = w; } else delete S.star[k]; SS[k] = v; sc = 1; } }
    addB(O2.b, d.bt); O2.t += Math.max(0, +d.t || 0); O2.n += Math.max(0, +d.n || 0); for (const k in d.td || {}) if (/^\d{4}-\d\d-\d\d$/.test(k)) O2.d[k] = (O2.d[k] || 0) + Math.max(0, +d.td[k] || 0); });
  /* a minute that 2+ devices were studying in counts once; overlap per day is kept in kolearn-en-syov (it stays off after the ranges age out) */
  { const OV = Object.assign(store.get("syov", {}), overlap(recs, O2.d)); store.set("syov", OV); let tot = 0; for (const k in OV){ tot += OV[k]; if (O2.d[k]) O2.d[k] = Math.max(0, O2.d[k] - OV[k]); } O2.t = Math.max(0, O2.t - tot); }
  /* 학습안내 (= SW v1.157.13): the newer choices win; each tick / untick carries its time (kolearn-en-guidet), the newer one wins per lesson */
  { let gc = 0; const GD = store.get("guide", null), GK = store.get("guideck", {}), GT = store.get("guidet", {});
    (recs || []).forEach(x => { if (!x || x.id === G.id || !x.d) return; const d = x.d;
      if (d.gd && d.gd.o && (!GD || +d.gd.at > +GD.at)){ store.set("guide", d.gd); gc = 1; }
      const rk = d.gk || {}, rt = d.gt || {}; new Set(Object.keys(rk).concat(Object.keys(rt))).forEach(b => { if (!byCode.has(b)) return; const r = +rt[b] || 0, l = +GT[b] || 0;
        if (r > l){ if (rk[b]) GK[b] = rk[b]; else delete GK[b]; GT[b] = r; gc = 1; } else if (!r && !l && rk[b] && !GK[b]){ GK[b] = rk[b]; gc = 1; } }); });
    if (gc){ store.set("guideck", GK); store.set("guidet", GT); try { window.GDSYNC && GDSYNC(); } catch (e) {} } }
  if (ch) S.days = [...dd].sort().slice(-400); if (sc) store.set(SK, SS); if (ch || sc){ save0(); try { drawMine(); drawAll(); } catch (e) {} } if (sc) fillStar();
  store.set(OK, O2); SIDEP.others(O2); return O2; }
const save0 = () => { try { localStorage.setItem("kolearn-en-v1", JSON.stringify(S)); } catch (e) {} };
/* seconds per day that 2+ devices were studying in the same minute (counted once): {day: seconds}, at most the others' time that day */
function overlap(recs, od){ const per = {}, self = SIDEP.rec().r, out = {}, add = (rs, i) => (Array.isArray(rs) ? rs : []).slice(-3000).forEach(x => { const a = Math.floor(+x[0]), b = Math.min(Math.floor(+x[1]), a + 1440); if (!(a > 0) || !(b >= a)) return;
    for (let m = a; m <= b; m++){ const k = MINE.day(new Date(m * 60e3)), o = per[k] || (per[k] = new Map()); o.set(m, (o.get(m) || 0) | (1 << i)); } });
  add(self, 0); (recs || []).filter(x => x && x.id !== G.id && x.d).slice(0, 20).forEach((x, i) => add(x.d.r, i + 1));
  for (const k in per){ let ov = 0; per[k].forEach(v => { let c = 0; while (v){ c += v & 1; v >>>= 1; } if (c > 1) ov += (c - 1) * 60; }); out[k] = Math.min(ov, od[k] || 0); } return out; }
const body = d => JSON.stringify({sync: d});
function push(beacon){ if (!okCode(G.code) || !navigator.onLine) return; const b = body({code: G.code, id: G.id, tl: TL, dev: M.dev, os: M.os, d: mine()});
  if (beacon && navigator.sendBeacon){ navigator.sendBeacon(STATS_URL, new Blob([b], {type: "text/plain"})); return; }
  return fetch(STATS_URL, {method: "POST", mode: "no-cors", body: b, keepalive: b.length < 60000, signal: tmo(30e3)}).then(() => 1, () => 0); }
/* v1.200.0 (= SW v1.219.0): a request that never answers (phone asleep, network change) used to hold every later sync in line until the app reopened */
const tmo = ms => { try { return AbortSignal.timeout(ms); } catch (e) { const a = new AbortController(); setTimeout(() => a.abort(), ms); return a.signal; } };
const get = c => fetch(STATS_URL + "?sync=1&code=" + encodeURIComponent(c) + "&tl=" + TL, {cache: "no-store", signal: tmo(30e3)}).then(r => r.json()).then(o => { if (!o || !o.ok) throw 0; return o; });
/* one at a time; a call while one runs waits for it and then runs again */
let cur = null;
function sync(){ if (cur) return cur.then(() => sync()); if (!okCode(G.code) || !navigator.onLine) return Promise.resolve();
  return cur = get(G.code).then(o => { /* this device was taken off the list on another device (Remove) → stop syncing here (its record stays) */
      if (G.ok && !(o.devs || []).some(d => d.id === G.id)){ G = Object.assign(gget(), {code: "", devs: [], at: 0, ok: 0}); gput(G); store.set(OK, null); store.set("syov", {}); SIDEP.others(null); if (box) sheet(); return; }
      join(o.recs); try { follow(o.recs, o.devs); } catch (e) {} const dv = (o.devs || []).filter(d => d.id !== G.id).concat([{id: G.id, dev: M.dev, os: M.os, at: Date.now()}]); G = Object.assign(gget(), {devs: dv, at: Date.now()}); gput(G); return push(); })
    .then(r => { if (r && !G.ok){ G = Object.assign(gget(), {ok: 1}); gput(G); } }).catch(() => {}).then(() => { cur = null; redraw(); }); }
if (okCode(G.code)){ const o = store.get(OK, null); if (o) SIDEP.others(o); setTimeout(sync, 7000); }
setInterval(() => { if (!document.hidden) sync(); }, EVERY);
document.addEventListener("visibilitychange", () => { if (document.hidden) push(true); else if (okCode(G.code) && Date.now() - (G.at || 0) > 60e3) sync(); });
addEventListener("online", () => sync());
/* ---- the sheet ---- */
const QRJ = "lib/qrcode.js?v=2.0.4"; let qrP = null;
const loadQR = () => qrP || (qrP = new Promise((ok, no) => { if (window.qrcode) return ok(); const s = document.createElement("script"); s.src = QRJ; s.onload = ok; s.onerror = () => { qrP = null; no(); }; document.head.appendChild(s); }));
const link = c => location.origin + location.pathname + "?sync=" + encodeURIComponent(c);
function qrSvg(t){ const q = qrcode(0, "M"); q.addData(t); q.make(); const n = q.getModuleCount(); let p = ""; for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) p += `M${c} ${r}h1v1h-1z`;
  return `<svg viewBox="-2 -2 ${n + 4} ${n + 4}" shape-rendering="crispEdges" aria-label="QR"><rect x="-2" y="-2" width="${n + 4}" height="${n + 4}" fill="#fff"/><path d="${p}" fill="#111"/></svg>`; }
const IC = {computer: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>', phone: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>', tablet: '<rect x="4" y="2.5" width="16" height="19" rx="2.5"/><path d="M11 18.5h2"/>'};
const svg = (p, s = 20) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const LINK = '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>';
const dname = (dev, os) => os === "iOS" ? (dev === "tablet" ? "iPad" : "iPhone") : dev === "phone" ? tx(os === "Android" ? "Android phone" : "phone") : dev === "tablet" ? tx(os === "Android" ? "Android tablet" : "tablet") : (os === "Mac" ? "Mac" : os === "Windows" ? tx("Windows PC") : tx("computer"));
const ago = t => { if (!t) return ""; const s = (Date.now() - t) / 1000; if (s < 90) return tx("now"); if (s < 3600) return tx("{n} min ago", {n: Math.round(s / 60)}); const a = new Date(t), n = new Date();
  if (a.toDateString() === n.toDateString()) return tx("{n} h ago", {n: Math.round(s / 3600)}); const y = new Date(n); y.setDate(n.getDate() - 1); if (a.toDateString() === y.toDateString()) return tx("yesterday {t}", {t: p2(a.getHours()) + ":" + p2(a.getMinutes())});
  try { return a.toLocaleDateString(LOC, {month: "short", day: "numeric"}); } catch (e) { return a.toDateString(); } };
function sums(extra){ /* lessons, time, days after joining (extra = rows not joined yet, for the "Connect this device?" preview) */
  const seen = new Set(Object.keys(S.seen || {})), dd = new Set(S.days || []); let t = SIDEP.rec().t + (extra ? 0 : ((store.get(OK, {}) || {}).t || 0));
  (extra || []).forEach(x => { if (!x || x.id === G.id || !x.d) return; Object.keys(unSeen(x.d)).forEach(k => { if (byCode.has(k)) seen.add(k); }); (x.d.days || []).forEach(v => dd.add(v)); t += Math.max(0, +x.d.t || 0); });
  if (extra){ const od = {}; extra.forEach(x => { if (x && x.id !== G.id && x.d) for (const k in x.d.td || {}) od[k] = (od[k] || 0) + Math.max(0, +x.d.td[k] || 0); }); const ov = overlap(extra, od); for (const k in ov) t -= ov[k]; }
  const LL = new Set(lessons().map(r => r[0])); return {b: [...seen].filter(k => LL.has(k)).length, t, d: dd.size}; }
const sumH = s => `<div class="sy-sum"><div><b>${NF(s.b)}</b><span>${esc(tx("lessons studied"))}</span></div><div><b>${esc(fmt(s.t))}</b><span>${esc(tx("study time"))}</span></div><div><b>${NF(s.d)}</b><span>${esc(tx("days studied"))}</span></div></div>`;
/* an iPhone camera opens the QR link in Safari, and a home-screen app on iPhone / iPad keeps its own storage apart from Safari → say so there */
const IOSWEB = M.os === "iOS" && !M.pwa;
let box = null, view = "";
/* while the sheet shows the QR / code (no other device yet), look every 5 s; once the other device has joined, take its record */
let wT = 0; const wait = () => { clearInterval(wT); wT = setInterval(() => { if (!box || !okCode(G.code) || (G.devs || []).some(d => d.id !== G.id) || document.hidden){ if (!box) clearInterval(wT); return; }
  get(G.code).then(o => { if ((o.devs || []).some(d => d.id !== G.id)){ clearInterval(wT); sync(); } }, () => {}); }, 5000); };
function close(){ clearInterval(wT); if (box){ box.remove(); box = null; } H.classList.remove("syon"); }
function open(v, arg){ if (window.LSETS) LSETS.close();
  if (!box){ box = document.createElement("div"); box.id = "sysh"; box.className = "notr"; box.innerHTML = '<div class="sybg" data-syx></div><div class="syp" role="dialog" aria-modal="true"></div>'; document.body.appendChild(box);
    box.querySelector(".syp").setAttribute("aria-label", tx("Connect devices"));
    box.addEventListener("click", click); box.addEventListener("keydown", e => { e.stopPropagation(); if (e.key === "Escape") close(); if (e.key === "Enter" && e.target.matches(".sy-in input")) enter(); }); box.addEventListener("keyup", e => e.stopPropagation()); }
  H.classList.add("syon"); view = v; sheet(arg); if (v !== "ask") wait(); }
const head = (t, s) => `<div class="syh"><span class="syi">${svg(LINK, 26)}</span><div><b>${esc(t)}</b>${s ? `<small>${esc(s)}</small>` : ""}<small class="ko">기기 연결</small></div></div>`;
const codeH = (c, cp) => `<div class="sy-code"><b>${esc(c)}</b>${cp ? `<button type="button" class="sy-btn" data-sycp>${esc(tx("Copy"))}</button>` : ""}</div>`;
const inBox = () => `<div class="sy-in"><input type="text" inputmode="text" autocapitalize="off" autocomplete="off" spellcheck="false" placeholder="${esc(tx("e.g. {c}", {c: "sagwa-gorae-482"}))}" aria-label="${esc(tx("Record code"))}"><button type="button" class="sy-btn" data-syin>${esc(tx("Connect"))}</button></div><p class="sy-err" hidden></p>`;
const NOTE = () => `<p class="sy-note">${esc(tx("No name or e-mail is collected. Only devices that know the code can see this record, so do not share it."))}</p>`;
const foot = () => `<div class="syf"><button type="button" class="sy-x" data-syx>${esc(tx("Close"))}</button></div>`;
const isDk = () => H.dataset.theme === "dark" || (H.dataset.theme !== "light" && matchMedia("(prefers-color-scheme:dark)").matches);
function sheet(arg){ if (!box) return; const p = box.querySelector(".syp"); box.classList.toggle("dk", isDk());
  const devs = (G.devs || []).slice().sort((a, b) => (b.id === G.id) - (a.id === G.id) || b.at - a.at), con = okCode(G.code) && devs.filter(d => d.id !== G.id).length > 0;
  if (view === "ask"){ const c = arg.code, o = arg.o; p.innerHTML = head(tx("Connect this device?"), tx("The record code joins your devices")) + codeH(c, false) +
      `<p class="sy-note sy-n0">${esc(o ? tx("It joins the record of {n} other device(s). This device keeps its own record too.", {n: Math.max(1, (o.devs || []).filter(d => d.id !== G.id).length)}) : tx("Connecting joins the records of both devices."))}</p>` +
      (o ? `<div class="sy-h">${esc(tx("Your record after joining"))}</div>` + sumH(sums(o.recs)) : "") +
      (G.code && G.code !== c && con ? `<p class="sy-note">${esc(tx("It leaves the code {c} it is connected to now.", {c: G.code}))}</p>` : "") +
      (IOSWEB ? `<p class="sy-note sy-ios">${esc(tx("If you study in the app on your home screen: on iPhone and iPad the installed app and Safari keep separate records. Open the installed app and enter this code under ⚙ My learning setup › Connect devices."))}</p>` : "") +
      `<button type="button" class="sy-main" data-syok="${esc(c)}">${esc(tx("Connect"))}</button><div class="sy-c"><button type="button" class="sy-link" data-syx>${esc(tx("Later"))}</button></div>`; return; }
  if (!okCode(G.code)){ G.code = mkCode(); G.devs = []; G.ok = 0; gput(G); push(); }
  const v0 = view, qr = window.qrcode ? qrSvg(link(G.code)) : '<i class="sy-qw"></i>'; if (!window.qrcode) loadQR().then(() => { if (box && view === v0) sheet(); }, () => {});
  const qrH = `<div class="sy-qr"><div class="sy-qi">${qr}</div><div><div class="big">${esc(tx("Scan with the other device's camera"))}</div><div class="sm">${esc(tx("The app opens and asks “Connect this device?”. Do it once; after that the devices keep in step by themselves."))}</div></div></div>`;
  const sub = tx("One record for PC, tablet and phone");
  if (con && view !== "add"){ p.innerHTML = head(tx("Connect devices"), sub) +
      `<div class="sy-h">${esc(tx("Connected devices: {n}", {n: devs.length}))}${G.at ? ` <span class="sy-ok">· ${esc(tx("synced {t}", {t: ago(G.at)}))}</span>` : ""}</div><ul class="sy-dev">` +
      devs.map(d => `<li><div class="ic">${svg(IC[d.dev] || IC.computer)}</div><span>${esc(d.id === G.id ? tx(M.dev === "computer" ? "this computer" : M.dev === "tablet" ? "this tablet" : "this phone") : dname(d.dev, d.os))}<small>${esc(d.id === G.id ? dname(M.dev, M.os) + " · " + tx("now") : ago(d.at))}</small></span>${d.id === G.id ? `<em>${esc(tx("This device"))}</em>` : `<button type="button" class="sy-rm" data-syrm="${esc(d.id)}">${esc(tx("Remove"))}</button>`}</li>`).join("") + "</ul>" +
      `<div class="sy-h">${esc(tx("Combined record"))}</div>` + sumH(sums()) +
      `<div class="sy-h">${esc(tx("Record code"))}</div>` + codeH(G.code, true) +
      `<div class="sy-row2"><button type="button" class="sy-btn" data-syadd>${esc(tx("Connect another device"))}</button><button type="button" class="sy-link" data-syoff>${esc(tx("Disconnect this device"))}</button></div>` + foot(); return; }
  /* on iPhone / iPad the camera opens the QR link in Safari, and a home-screen app keeps its own record → the installed app shows the code box FIRST */
  if (M.os === "iOS" && M.pwa && view !== "add"){ p.innerHTML = head(tx("Connect devices"), sub) +
      `<div class="sy-h">${esc(tx("Enter the other device's code"))}</div>` + inBox() +
      `<p class="sy-note sy-ios">${esc(tx("In the home-screen app, a QR photo opens Safari, not this app. Enter here the code shown on your PC under ⚙ My learning setup › Connect devices."))}</p>` +
      `<div class="sy-or">${esc(tx("To connect this device first"))}</div>` + qrH + codeH(G.code, true) + NOTE() + foot(); return; }
  p.innerHTML = head(tx("Connect devices"), sub) + qrH + `<div class="sy-h">${esc(tx("Or enter this code"))}</div>` + codeH(G.code, true) +
    `<p class="sy-note sy-n0">${esc(tx("On the other device, open the app and enter it under ⚙ My learning setup › Connect devices."))}</p>` +
    (view === "add" ? "" : `<div class="sy-or">${esc(tx("If you have a code from another device"))}</div>` + inBox()) + NOTE() + foot(); }
function err(t){ const e = box && box.querySelector(".sy-err"); if (e){ e.hidden = !t; e.textContent = t || ""; } }
function enter(){ const i = box.querySelector(".sy-in input"), c = norm(i && i.value); if (!c){ err(tx("Check the code. e.g. {c}", {c: "sagwa-gorae-482"})); return; } if (c === G.code){ err(tx("This is this device's code. Enter it on the other device.")); return; } ask(c); }
function ask(c){ const b = box && box.querySelector("[data-syin]"); if (b){ b.disabled = true; b.textContent = tx("Checking…"); }
  get(c).then(o => { if (!(o.devs || []).some(d => d.id !== G.id)){ if (box && view !== "ask"){ err(tx("No device uses this code. Please check it.")); if (b){ b.disabled = false; b.textContent = tx("Connect"); } return; } open("ask", {code: c, o: null}); return; } open("ask", {code: c, o}); },
    () => { if (b){ b.disabled = false; b.textContent = tx("Connect"); } if (box && view !== "ask") err(tx("Please try again when you are online.")); else open("ask", {code: c, o: null}); }); }
function connect(c){ const old = G.code; if (old && old !== c) fetch(STATS_URL, {method: "POST", mode: "no-cors", body: body({code: old, id: G.id, del: 1})}).catch(() => {});
  G = Object.assign(gget(), {code: c, devs: [], at: 0, ok: 0}); gput(G); view = ""; if (box) box.querySelector(".syp").innerHTML = head(tx("Connecting…"), tx("Please wait a moment"));
  sync().then(() => { if (!box) open(""); else sheet(); }); }
function offDev(){ if (!okCode(G.code)) return; fetch(STATS_URL, {method: "POST", mode: "no-cors", body: body({code: G.code, id: G.id, del: 1})}).catch(() => {});
  G = Object.assign(gget(), {code: "", devs: [], at: 0, ok: 0}); gput(G); store.set(OK, null); store.set("syov", {}); SIDEP.others(null); close(); tip(tx("This device is disconnected. The joined record stays on this device.")); }
function click(e){ const t = e.target.closest("button,[data-syx]"); if (!t) return;
  if (t.hasAttribute("data-syx")){ close(); return; }
  if (t.hasAttribute("data-sycp")){ const c = G.code; (navigator.clipboard ? navigator.clipboard.writeText(c) : Promise.reject()).then(() => { t.textContent = tx("Copied"); }, () => { const r = document.createRange(), b = box.querySelector(".sy-code b"); r.selectNodeContents(b); const s = getSelection(); s.removeAllRanges(); s.addRange(r); }); return; }
  if (t.hasAttribute("data-syin")){ enter(); return; }
  if (t.hasAttribute("data-syok")){ connect(t.dataset.syok); return; }
  if (t.hasAttribute("data-syadd")){ view = "add"; sheet(); return; }
  /* take another device off the code (e.g. the Safari copy on an iPhone): press twice */
  if (t.hasAttribute("data-syrm")){ if (!t.dataset.sure){ t.dataset.sure = 1; t.textContent = tx("Tap again to remove"); return; } const id = t.dataset.syrm;
    fetch(STATS_URL, {method: "POST", mode: "no-cors", body: body({code: G.code, id, del: 1})}).catch(() => {}).then(() => setTimeout(sync, 1500));
    G = Object.assign(gget(), {devs: (G.devs || []).filter(d => d.id !== id)}); gput(G); sheet(); redraw(); return; }
  if (t.hasAttribute("data-syoff")){ if (t.dataset.sure){ offDev(); return; } t.dataset.sure = 1; t.textContent = tx("Tap again to disconnect"); } }
function tip(t){ const d = document.createElement("div"); d.className = "sytip notr"; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.classList.add("out"), 2600); setTimeout(() => d.remove(), 3000); }
function redraw(){ document.querySelectorAll("[data-syst]").forEach(b => { const x = stTxt(); if (b.innerHTML !== x) b.innerHTML = x; }); if (box && view === "") sheet(); }
const stTxt = () => { const n = okCode(G.code) ? (G.devs || []).length : 0; return n >= 2 ? `<span class="ok">${esc(tx("Connected · {n}", {n}))}</span> <i>›</i>` : `${esc(tx("Not connected"))} <i>›</i>`; };
/* the ⚙ sheet and the intro's settings card get the row "Connect devices" before the sample row; both redraw their card, so it is put back each time */
const ROW = () => `<div class="row syrow"><div class="lab">${esc(tx("Connect devices"))}<small>기기 연결</small></div><button type="button" class="sy-st" data-syst>${stTxt()}</button></div>`;
new MutationObserver(() => { document.querySelectorAll("#lsets .passbody,#intro .pass .passbody").forEach(b => { if (b.querySelector(".syrow")) return; const sm = b.querySelector(":scope>.sample"); if (sm) sm.insertAdjacentHTML("beforebegin", ROW()); else b.insertAdjacentHTML("beforeend", ROW()); }); }).observe(document.body, {childList: true, subtree: true});
document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-syst]"); if (!b) return; e.preventDefault(); e.stopPropagation(); open(""); }, true);
/* opened from a QR / link: ?sync=<code> (waits until the intro / wait screen is gone) */
{ const m = /[?&]sync=([^&#]*)/.exec(location.search); if (m){ let c = ""; try { c = norm(decodeURIComponent(m[1])); } catch (e) {}
  try { history.replaceState(null, "", location.pathname + location.search.replace(/[?&]sync=[^&#]*/, "").replace(/^&/, "?") + location.hash); } catch (e) {}
  if (okCode(c)){ const go2 = () => { if (c === G.code){ open(""); return; } open("ask", {code: c, o: null}); get(c).then(o => { if (box && view === "ask") sheet({code: c, o}); }, () => {}); };
    const w = () => H.classList.contains("introwait") || H.classList.contains("introon") || document.getElementById("boot"); const t0 = Date.now(), iv = setInterval(() => { if (!w() || Date.now() - t0 > 8000){ clearInterval(iv); go2(); } }, 200); } } }
window.JC_SYNC = {open: () => open(""), sync, state: () => G, join, mine};
/* ---------- v1.148.0 (RYU 2026-12-11, = SpeakWorld v1.156.0–v1.156.2, chose A 시상대): 학습 통계 grouped into titled cards (lit head, no left line;
   explanation-language title + Korean small, like the page's cards) and a 학습 시간 순위 card on top: podium 1·2·3 + my rank + my numbers.
   The core stats page (src/core/stats.js) is shared with PhasaKAO, so the regrouping happens here, after core draws (#statsPage gets a fresh .stwrap).
   The ranking card speaks Korean like the side panels (RYU 2026-12-10). The page asks for the ranking itself (rank(1)), so phones get it too. */
(() => {
  const GR = [["who", "Learners", "학습자", ["학습자", "다시 온 학습자"], ["설명 언어", "날마다", "달마다", "공부하는 시간"]],
    ["what", "What people study", "무엇을 공부하나", ["묶음 열람", "1인당 묶음", "음성 재생", "말하기 연습"], ["많이 본 묶음", "영역별 열람"]],
    ["quiz", "Quizzes & TOPIK", "퀴즈·TOPIK", ["퀴즈 완료", "퀴즈 평균", "TOPIK 연습"], ["퀴즈 점수 분포"]],
    ["dev", "Devices", "기기", [], ["기기", "운영체제"]],
    ["sv", "Satisfaction survey", "만족도 설문", [], ["만족도 설문", "가장 도움 된 메뉴", "응답자 구성", "한국어 수준별 도움 됐다", "학습자 한마디"]]];
  const RKN = {d: "오늘", w: "최근 7일", a: "전체"};
  const ko = e => { const k = e && e.querySelector(":scope > h3 > .ko, :scope > .ko"); return k ? k.textContent.trim() : ""; };
  const head = (en, k) => `<div class="stgh"><b>${esc(tx(en))}</b>${tx(en) === k ? "" : `<span>${esc(k)}</span>`}</div>`;
  const mk = (id, en, k) => { const g = document.createElement("section"); g.className = "stgrp"; g.dataset.g = id; g.innerHTML = head(en, k) + `<div class="stgb"></div>`; return g; };
  const hm = s => fk(s);
  function rankBody(){ const R = RK, md = RM, md0 = md;
    let o = R && R[md]; if (o && (md === "d" || md === "w") && R.dk !== day()) o = null;
    const seg = `<div class="strkhd"><span class="strkseg" role="group" aria-label="순위 기간">${Object.keys(RKN).map(m => `<button type="button" data-strk="${m}" class="${m === md0 ? "on" : ""}" aria-pressed="${m === md0}">${RKN[m]}</button>`).join("")}</span></div>`;
    let b;
    if (!o) b = `<p class="stnote">${esc(tk(rkMsg()))}</p>`;
    else { const me = mySec()[md], fix = r => r[3] ? [r[0], "나", Math.max(me, r[2]), 1] : r, near = (o.rows || []).map(fix), top = (o.top || near.filter(r => r[0] <= 3)).map(fix), mine = near.find(r => r[3]), by = n => top.find(r => r[0] === n);
      const med = n => `<i class="stmd m${n}">${n}</i>`, ln = md === "a" ? Math.max(o.n, CN && CN.n || 0) : o.n;
      const of = md === "a" ? tk("of {n} learners in all languages", {n: NF(ln)}) : tk(md === "w" ? "of {n} who studied in the last 7 days" : "of {n} who studied today", {n: NF(o.n)});
      const up = mine && o.me > 1 ? near.find(r => r[0] === o.me - 1) : null;
      b = (top.length ? `<div class="stpod">${[2, 1, 3].map(n => { const r = by(n); return r ? `<div class="pd p${n}${r[3] ? " me" : ""}">${med(n)}<span class="nm">${esc(r[1])}</span><span class="t">${esc(hm(r[2]))}</span><span class="st"></span></div>` : `<div class="pd p${n} empty"><span class="st"></span></div>`; }).join("")}</div>` : "") +
        (mine ? `<div class="strkme"><span class="no"><b>${o.me}</b>위</span><span class="of">${esc(of)}</span><span class="tm">${esc(hm(mine[2]))}</span>${up ? `<span class="stgap">${tk("{t} more to reach #{n}", {t: "<b>" + esc(hm(up[2] - mine[2] + 60)) + "</b>", n: up[0]})}</span>` : ""}</div>`
          : `<p class="stnote">${esc(tk("Not ranked yet · study 1 minute to join"))}</p>`); }
    const my = mySec(), t = my.a;
    return seg + b + `<div class="sttiles stmy">${[[t >= 36000 ? Math.floor(t / 3600) + "시간" : hm(t), "내 공부 시간"], [NF((S.days || []).length), "공부한 날"], [NF(VS.n + (O.n || 0)), "접속 횟수"]].map(x => `<div class="sttile"><b>${esc(x[0])}</b><span>${x[1]}</span></div>`).join("")}</div>`; }
  function regroup(box){ const w = box.querySelector(":scope > .stwrap"); if (!w || w.classList.contains("stg")) return; w.classList.add("stg");
    const kids = [...w.children], tiles = kids.find(e => e.classList.contains("sttiles")), cards = kids.filter(e => e.classList.contains("stcard")), notes = kids.filter(e => e.tagName === "P");
    const rg = mk("rank", "Study time ranking", "학습 시간 순위"); rg.querySelector(".stgb").innerHTML = rankBody();
    const out = [rg], used = new Set();
    GR.forEach(([id, en, k, tl, cl]) => { const g = mk(id, en, k), gb = g.querySelector(".stgb");
      const ts = tiles ? [...tiles.children].filter(t => tl.includes(ko(t))) : [];
      if (ts.length){ const tw = document.createElement("div"); tw.className = "sttiles"; ts.forEach(t => { tw.append(t); used.add(t); }); gb.append(tw); }
      cards.filter(c => cl.includes(ko(c))).forEach(c => { c.classList.add("stsub"); gb.append(c); used.add(c); });
      if (gb.children.length) out.push(g); });
    const rest = cards.filter(c => !used.has(c)), restT = tiles ? [...tiles.children] : [];
    if (rest.length || restT.length){ const g = mk("etc", "More", "기타"), gb = g.querySelector(".stgb"); if (restT.length){ const tw = document.createElement("div"); tw.className = "sttiles"; tw.append(...restT); gb.append(tw); } rest.forEach(c => { c.classList.add("stsub"); gb.append(c); }); out.push(g); }
    if (tiles) tiles.remove(); w.replaceChildren(...notes.filter(p => p.classList.contains("stlang")), ...out, ...notes.filter(p => !p.classList.contains("stlang"))); }
  const redo = () => { const w = document.querySelector("#statsPage .stwrap.stg .stgrp[data-g=rank] .stgb"); if (w) w.innerHTML = rankBody(); };
  document.addEventListener("jcrank", redo);
  document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("#statsPage [data-strk]"); if (!b || b.dataset.strk === RM) return; RM = b.dataset.strk; store.set(RMK, RM); key = ""; draw(); redo(); });
  let seen = null;
  const look = () => { const box = document.getElementById("statsPage"); if (!box){ seen = null; return; } regroup(box);
    if (box !== seen){ seen = box; try { new MutationObserver(() => regroup(box)).observe(box, {childList: true}); } catch (e) {} if (window.__RANK_DEMO){ RK = window.__RANK_DEMO; redo(); } else if (Date.now() - rkAt > 60e3) rank(1); } };
  const v = document.getElementById("view"); if (v) try { new MutationObserver(look).observe(v, {childList: true, subtree: true}); } catch (e) {}
  look();
})();
})();

/* v1.137.0 (= SpeakWorld v1.135.1): with the PC side panels the page menu box is narrower than the sticky bar's inner box, so the sticky tab
   row takes the page tab row's left and right edges */
(() => { const H = document.documentElement; let raf = 0;
  const fit = () => { raf = 0; const si = document.querySelector("#stick .stin"), g = document.querySelector("#stickG"), mb = document.querySelector("#app .menubox #groups"); if (!si || !g || !mb) return;
    if (!H.classList.contains("hasside")){ if (si.style.paddingLeft){ si.style.removeProperty("padding-left"); si.style.removeProperty("padding-right"); } return; }
    for (let i = 0; i < 3; i++){ const a = mb.getBoundingClientRect(), b = g.getBoundingClientRect(); if (!a.width || !b.width) return; const dl = a.left - b.left, dr = b.right - a.right; if (Math.abs(dl) < .6 && Math.abs(dr) < .6) return;
      const cs = getComputedStyle(si), pl = parseFloat(cs.paddingLeft), pr = parseFloat(cs.paddingRight), z = (si.getBoundingClientRect().width / (parseFloat(cs.width) || 1)) || 1;
      si.style.setProperty("padding-left", Math.max(0, pl + dl / z) + "px", "important"); si.style.setProperty("padding-right", Math.max(0, pr + dr / z) + "px", "important"); } };
  const go = () => { if (!raf) raf = requestAnimationFrame(fit); };
  addEventListener("scroll", go, {passive: true}); addEventListener("resize", () => { const si = document.querySelector("#stick .stin"); if (si){ si.style.removeProperty("padding-left"); si.style.removeProperty("padding-right"); } go(); });
  new MutationObserver(go).observe(H, {attributes: true, attributeFilter: ["class"]}); })();
/* v1.137.0 (= SpeakWorld v1.135.2): when the tab row or the sub row changes size (side panels, zoom, fonts), the chosen one is brought into view again */
(() => { if (!window.ResizeObserver) return; let t = 0; const again = () => { clearTimeout(t); t = setTimeout(() => { try { showIn(document.querySelector('#groups [aria-pressed="true"]')); showIn(document.querySelector('#subs [aria-selected="true"]')); } catch (e) {} }, 60); };
  const ro = new ResizeObserver(again); ["groups", "subs"].forEach(s => { const e = document.getElementById(s); if (e) ro.observe(e); }); if (document.fonts && document.fonts.ready) document.fonts.ready.then(again); })();
/* v1.137.0 (= SpeakWorld v1.139.0): on PC the notes panel of an example / dialogue line starts level with the Korean sentence.
   v1.203.0 (RYU 2026-12-21 "우측에 쓰는 종이테이프는 SW처럼 해당블록의 세로 가운데 정렬", = SpeakWorld v1.181.3): off, fam.css centres the tape on the block (align-self:center); this only clears old marks */
(() => { let q = 0; function run(){ q = 0; const on = false; document.querySelectorAll("#view :is(.word.wc,.dlg.dc) .line.cl>.gl.chips").forEach(n => { n.style.removeProperty("margin-top"); if (!on) return;
    const t = n.parentElement.querySelector(".lm>.k"); if (!t) return; const nr = n.getBoundingClientRect(), z = (nr.height / (n.offsetHeight || 1)) || 1, d = (t.getBoundingClientRect().top - nr.top) / z;
    if (Math.abs(d) > .5) n.style.setProperty("margin-top", (parseFloat(getComputedStyle(n).marginTop) + d).toFixed(1) + "px", "important"); }); }
  function sched(){ if (!q) q = requestAnimationFrame(() => setTimeout(run, 60)); }
  const v = document.getElementById("view"); if (v) new MutationObserver(sched).observe(v, {childList: true, subtree: true}); addEventListener("resize", sched); if (document.fonts && document.fonts.ready) document.fonts.ready.then(sched); sched(); })();
/* v1.137.5 RYU 2026-12-10 (= SpeakWorld v1.139.3): the sticky band's end | lines sit the same distance from the first and last tab TEXT as the
   inner | lines (tab buttons are equal width, so 4-letter 기초회화 vs 3-letter 도움말 looked uneven). When the row is wider than the band (› arrow; Jey PC today) only the left line moves, and only while the row is at its start. */
(() => { let q = 0;
  const txt = b => { for (const n of b.childNodes){ if (n.nodeType === 3 && n.textContent.trim()){ const r = document.createRange(); r.selectNodeContents(n); const R = r.getBoundingClientRect(); if (R.width) return R; } }
    const s = b.querySelector("span,b"); return (s || b).getBoundingClientRect(); };
  function run(){ q = 0; const hs = document.querySelector("#stick .hs"), G = document.getElementById("stickG"), g = [...document.querySelectorAll("#stickG .group")].filter(x => x.offsetWidth);
    if (!hs || !G || g.length < 2) return; const off = () => { hs.style.removeProperty("--hsl"); hs.style.removeProperty("--hsr"); };
    const ov = G.scrollWidth > G.clientWidth + 1; if (ov && G.scrollLeft > 1) return off();
    const R = hs.getBoundingClientRect(); if (!R.width || !hs.offsetWidth) return; const z = R.width / hs.offsetWidth, a = txt(g[0]), b = txt(g[g.length - 1]), d = g[1].getBoundingClientRect().left - a.right;
    if (!(d > 0)) return off(); hs.style.setProperty("--hsl", ((a.left - d - R.left) / z).toFixed(1) + "px"); if (ov) hs.style.removeProperty("--hsr"); else hs.style.setProperty("--hsr", ((R.right - b.right - d) / z).toFixed(1) + "px"); }
  function sched(){ if (!q) q = requestAnimationFrame(() => { run(); setTimeout(run, 400); }); }
  addEventListener("scroll", sched, {passive: true, capture: true}); addEventListener("resize", sched); if (document.fonts && document.fonts.ready) document.fonts.ready.then(sched); })();
/* v1.139.0 (RYU 2026-12-11): 묶음 목록 height = room left on screen below the button, above the dock (min 220 px) */
(() => { const fit = () => { const l = document.getElementById("bselList"); if (!l || l.hidden) return; l.style.maxHeight = "";
    const r = l.getBoundingClientRect(), z = r.height && l.offsetHeight ? r.height / l.offsetHeight : 1, dk = document.querySelector(".dock,#dock"), dt = dk && dk.getBoundingClientRect().top > innerHeight / 2 ? dk.getBoundingClientRect().top : innerHeight;
    const room = Math.max(220, dt - r.top - 12) / z; if (l.scrollHeight > room) l.style.setProperty("max-height", room.toFixed(0) + "px", "important");
    const on = l.querySelector('[aria-selected="true"]'); if (on) l.scrollTop = on.offsetTop - l.clientHeight / 2 + on.offsetHeight / 2; };
  (function w(n){ const l = document.getElementById("bselList"); if (!l){ if (n < 60) setTimeout(() => w(n + 1), 200); return; }
    new MutationObserver(() => requestAnimationFrame(fit)).observe(l, {attributes: true, attributeFilter: ["hidden"]}); addEventListener("resize", fit); })(0); })();

/* = SW v1.151.4 (RYU 2026-12-11): the page ends 14 px under the privacy note, just above the dock, on every device
   (PC scrolled ~120 px past it with the fixed 130 px padding). padding-bottom = cur + (dock room + 14 − space under the note) / zoom ratio. */
(function(){
  let tm = 0;
  function fit(){
    const d = document.querySelector("#dock .dkbar"), n = [...document.querySelectorAll(".foot.jcpriv")].filter(e => e.offsetParent).pop();
    if (!d || !n) return; const dr = d.getBoundingClientRect(); if (!dr.height || dr.top < innerHeight / 2) return;
    const b = document.body, br = b.getBoundingClientRect(), nr = n.getBoundingClientRect(), ratio = (nr.height / n.offsetHeight) || 1;
    const cur = parseFloat(getComputedStyle(b).paddingBottom) || 0, v = Math.max(0, cur + ((innerHeight - dr.top + 14) - (br.bottom - nr.bottom)) / ratio);
    if (Math.abs(v - cur) > 1) b.style.setProperty("padding-bottom", v.toFixed(1) + "px", "important");
  }
  const go = () => { clearTimeout(tm); tm = setTimeout(fit, 120); };
  addEventListener("resize", go); if (window.visualViewport) visualViewport.addEventListener("resize", go);
  try { new MutationObserver(go).observe(document.body, {childList: true, subtree: true}); } catch (e) {}
  go();
})();

/* v1.144.0 = SW v1.151.5: faint big Korean watermark in the section card heads (짝말 / 대화 / 확인 문제 / 관련 묶음) */
(function(){
  let tm = 0;
  function mark(){
    document.querySelectorAll("#view .sec>h3, #view .relbox>.relhd").forEach(h => {
      const nx = h.nextElementSibling; if (!h.classList.contains("relhd") && !(nx && nx.matches(".pairs,.dlg,.qa"))) return;
      if (h.querySelector(".mgw")) return; const k = h.querySelector(".kosm"); if (!k) return;
      const w = document.createElement("span"); w.className = "mgw"; w.setAttribute("aria-hidden", "true"); w.textContent = k.textContent; h.appendChild(w);
    });
  }
  const v = document.getElementById("view"); if (!v) return;
  try { new MutationObserver(() => { clearTimeout(tm); tm = setTimeout(mark, 60); }).observe(v, {childList: true, subtree: true}); } catch (e) {}
  mark();
})();

