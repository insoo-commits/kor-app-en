/* core stats v1.7 (from kor-app; copy, do not edit here). Shared by PhasaKAO and JeyCampus (PhasaLAO keeps its own, RYU 2026-11-28,
   so its sheet's columns stay as they are). Edit only this master, raise the version, then run  node tools/core-copy.js ../kor-app-en.
   Three parts: ST = anonymous usage events sent to the app's Google Sheet, STP = the public 학습 통계 page, SV = the short survey.
   What is sent (rows [time, event, code, a, b] and the batch fields id, v, dev, os, pwa, lang) must not change: the sheet's
   Apps Script (tools/stats/Code.gs) reads them by position.
   Per-app values from window.APPCFG.stats (src/app-config.js): url (empty = nothing recorded), key (storage prefix, e.g. kolearn-lo),
   openCode() (what goes in the code column of "open"), AC (menu colours), langs (names of explanation languages, or none),
   img {done, head} (survey pictures, or none), t (all words shown on the page and survey).
   build.js shows the 학습 통계 page only when app-config.js has  statsPublic: true.
   v1.2 (RYU 2026-11-30): optional lang() = the explanation language now in use; the page then asks Code.gs for that language only
   (?stats=1&el=en) and keeps it under -statspage-en. Without lang() (PhasaKAO) nothing changes.
   v1.3 (RYU 2026-11-30): with one language, the "Explanation language" chart (it covers every learner) is gone, and each card's
   title carries that language's name, so it is clear that 많이 본 묶음, 영역별, 기기, 운영체제, 공부하는 시간 are its learners only. */
var STATS_C = (window.APPCFG && window.APPCFG.stats) || {}, STATS_T = STATS_C.t || {};
var STATS_URL = STATS_C.url || "";
var ST = (() => {
  const QK = STATS_C.key + "-stats", IK = STATS_C.key + "-id", MAX = 400;
  const get = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const put = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  let id = get(IK);
  if (!id){ id = (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2)).replace(/-/g, "").slice(0, 16); put(IK, id); }
  const ua = navigator.userAgent;
  const os = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) ? "iOS" : /Android/.test(ua) ? "Android" : /Windows/.test(ua) ? "Windows" : /Mac OS/.test(ua) ? "Mac" : /CrOS/.test(ua) ? "ChromeOS" : /Linux/.test(ua) ? "Linux" : "other";
  const dev = /iPad/.test(ua) || (os === "iOS" && !/iPhone|iPod/.test(ua)) || (os === "Android" && !/Mobile/.test(ua)) ? "tablet" : /iPhone|iPod|Mobile/.test(ua) ? "phone" : "computer";
  const pwa = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  const load = () => { try { const q = JSON.parse(get(QK) || "[]"); return Array.isArray(q) ? q : []; } catch (e) { return []; } };
  const stamp = () => { const d = new Date(), z = -d.getTimezoneOffset(), p = n => String(Math.abs(n)).padStart(2, "0");
    return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()) + " " + p(d.getHours()) + ":" + p(d.getMinutes()) + ":" + p(d.getSeconds()) + (z < 0 ? "-" : "+") + p(z / 60 | 0) + ":" + p(z % 60); };
  let busy = false;
  function log(ev, code, a, b){
    if (!STATS_URL) return;
    const q = load(); q.push([stamp(), ev, code || "", a == null ? "" : a, b == null ? "" : b]);
    put(QK, JSON.stringify(q.slice(-MAX)));
  }
  function send(beacon){
    if (!STATS_URL || busy || !navigator.onLine) return;
    const q = load(); if (!q.length) return;
    const n = Math.min(q.length, 100), body = JSON.stringify({id, v: (window.KO_META || {}).ver || "", dev, os, pwa, lang: navigator.language || "", ev: q.slice(0, n)});
    const done = () => { const r = load(); put(QK, JSON.stringify(r.slice(n))); };
    if (beacon && navigator.sendBeacon){ if (navigator.sendBeacon(STATS_URL, new Blob([body], {type: "text/plain"}))) done(); return; }
    busy = true;   // text/plain + no-cors: no preflight; the answer cannot be read, a network error rejects
    fetch(STATS_URL, {method: "POST", mode: "no-cors", body, keepalive: body.length < 60000}).then(() => { done(); busy = false; if (load().length) setTimeout(send, 2000); }, () => { busy = false; });
  }
  if (STATS_URL){
    log("open", STATS_C.openCode ? STATS_C.openCode() : "", dev, pwa ? "installed" : "browser");
    setTimeout(send, 4000); setInterval(send, 60000);
    addEventListener("online", () => send());
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") send(true); });
  }
  /* v1.1 (RYU 2026-11-28): "lesson" is sent only after the lesson has been on screen DWELL seconds, so the lesson that
     shows by itself when the app opens (first visit: the first lesson; later: the last one) and lessons only passed through
     are not counted. Seconds count only while the page is visible and the intro (html.introon) does not cover it.
     10 s: a lesson read even briefly passes it; paging through lessons takes 2–3 s each. The same lesson twice in a row = once.
     lesson(code, done): done() runs at the same moment, so the app can write its 내 학습 record (seen, days, today) then too. */
  /* v1.6 (RYU 2026-12-17 "최소 1분 이상 걸리니까 1분으로", JeyCampus): APPCFG.stats.dwell = seconds before a lesson counts (default 10,
     PhasaKAO unchanged; JeyCampus 60 = SpeakWorld v1.203.0).
     v1.7 (RYU 2026-12-17 "KAO 도 같이"): PhasaKAO 60 too; the Korean note under the stats follows STATS_C.dwell. */
  const DWELL = +(STATS_C.dwell) > 0 ? +STATS_C.dwell : 10, root = document.documentElement;
  let last = "", pend = "", fn = null, sec = 0, tick = 0;
  const shown = () => document.visibilityState === "visible" && !root.classList.contains("introon");
  function lesson(code, done){
    if (!code) return;
    if (code === pend){ if (done) fn = done; return; }
    if (code === last){ pend = ""; fn = null; return; }
    pend = code; fn = done || null; sec = 0;
    if (!tick) tick = setInterval(() => {
      if (!pend){ clearInterval(tick); tick = 0; return; }
      if (shown() && ++sec >= DWELL){ const f = fn; last = pend; pend = ""; fn = null; log("lesson", last); if (f) try { f(last); } catch (e) {} }
    }, 1000);
  }
  return {log, send, lesson, meta: () => ({id, v: (window.KO_META || {}).ver || "", dev, os, pwa, lang: navigator.language || ""})};
})();

/* ---------- public statistics page (도움말 > 학습 통계, RYU 2026-11-25) ----------
   Only totals that the sheet's Apps Script adds up (doGet ?stats=1): no device ids, no single person's scores.
   Charts are drawn here as SVG (works offline, follows the light / dark colors). The last numbers are kept on the device. */
var STP = (() => {
  /* v1.4 (RYU 2026-12-06): with lang(), a switch at the top picks "this language" or "all languages" (saved on the device) */
  let MODE = "one"; try { MODE = localStorage.getItem(STATS_C.key + "-statsmode") === "all" ? "all" : "one"; } catch (e) {}
  const EL0 = () => { try { return STATS_C.lang ? String(STATS_C.lang() || "") : ""; } catch (e) { return ""; } };
  const EL = () => MODE === "all" ? "" : EL0();
  const ckey = () => STATS_C.key + "-statspage" + (EL() ? "-" + EL() : (EL0() ? "-all" : "")), TX = STATS_T, NS = "http://www.w3.org/2000/svg";
  const AC = STATS_C.AC || {};
  const PAL = ["var(--k1)", "var(--k2)", "var(--k3)", "var(--k4)", "var(--k6)", "var(--k7)", "var(--k5)", "var(--k8)"];
  const fmt = n => n == null || n === "" ? "–" : Number(n).toLocaleString("en-US");
  function el(tag, at, ...k){ const e = document.createElement(tag);   // own small builder: app.js keeps its h() inside its own scope
    for (const n in at || {}) e.setAttribute(n, at[n]);
    for (const c of k.flat(9)) if (c != null && c !== false) e.append(c.nodeType ? c : String(c));
    return e; }
  function svg(w, hgt, kids){ const s = document.createElementNS(NS, "svg"); s.setAttribute("viewBox", "0 0 " + w + " " + hgt); s.setAttribute("class", "stsvg"); s.setAttribute("role", "img");
    for (const k of kids.flat()) if (k) s.appendChild(k); return s; }
  function sv(tag, at, text){ const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); if (text != null) e.textContent = text; return e; }
  let TAG = "";   // v1.3: the chosen language's own name on every card title (set by draw)
  const card = (title, ko, body, wide) => el("section", {class: "stcard" + (wide ? " wide" : "")}, el("h3", null, title, " ", el("span", {class: "ko"}, ko), TAG ? el("small", {class: "sttag", style: "margin-left:6px;padding:1px 8px;border-radius:9px;font-size:11.5px;font-weight:600;vertical-align:2px;white-space:nowrap;background:color-mix(in srgb,var(--k1) 14%,transparent);color:var(--k1)"}, TAG) : null), body);
  /* bars over time + a line (two series), labels every few columns */
  function timeChart(rows, aName, bName){
    const W = CW, H = Math.round(Math.min(260, Math.max(200, CW * .3))), L = 34, B = 26, T = 12, n = rows.length || 1, bw = (W - L - 8) / n;
    const maxA = Math.max(1, ...rows.map(r => r[1])), maxB = Math.max(1, ...rows.map(r => r[2]));
    const y = (v, m) => T + (H - T - B) * (1 - v / m), k = [];
    for (let g = 0; g <= 4; g++){ const v = Math.round(maxA * g / 4), yy = y(v, maxA); k.push(sv("line", {x1: L, x2: W - 4, y1: yy, y2: yy, class: "stgrid"}), sv("text", {x: L - 6, y: yy + 4, class: "stax", "text-anchor": "end"}, fmt(v))); }
    rows.forEach((r, i) => { const x = L + i * bw, hh = H - B - y(r[1], maxA);
      k.push(sv("rect", {x: x + bw * .15, y: y(r[1], maxA), width: Math.max(1, bw * .7), height: Math.max(0, hh), rx: 2, style: "fill:var(--k1)"}, null));
      k[k.length - 1].appendChild(sv("title", {}, r[0] + " · " + aName + " " + r[1] + " · " + bName + " " + r[2]));
      const step = Math.ceil(n / Math.max(3, Math.floor(CW / 70))); if (i % step === 0 || i === n - 1) k.push(sv("text", {x: x + bw / 2, y: H - 8, class: "stax", "text-anchor": "middle"}, r[0].length > 7 ? r[0].slice(5) : r[0])); });
    const pts = rows.map((r, i) => (L + i * bw + bw / 2) + "," + y(r[2], maxB)).join(" ");
    if (rows.length > 1) k.push(sv("polyline", {points: pts, class: "stline"}));
    rows.forEach((r, i) => k.push(sv("circle", {cx: L + i * bw + bw / 2, cy: y(r[2], maxB), r: rows.length > 40 ? 1.5 : 3, class: "stdot"})));
    return el("div", null, svg(W, H, k), el("div", {class: "stleg"}, el("span", {class: "sw", style: "background:var(--k1)"}), aName, el("span", {class: "sw ln"}), bName + " (" + TX.scale + " " + fmt(maxB) + ")"));
  }
  /* horizontal bars: [label, value, color?, sub-label?] */
  function hbars(rows, unit){
    const max = Math.max(1, ...rows.map(r => r[1]));
    return el("div", {class: "sthb"}, rows.map((r, i) => el("div", {class: "sthr"},
      el("div", {class: "sthl"}, el("span", {class: "ko"}, r[0]), r[3] ? el("small", null, r[3]) : null),
      el("div", {class: "stht"}, el("i", {style: "width:" + (100 * r[1] / max).toFixed(1) + "%;background:" + (r[2] || PAL[i % PAL.length])})),
      el("b", null, fmt(r[1]) + (unit || "")))));
  }
  function donut(rows){
    const tot = rows.reduce((s, r) => s + r[1], 0) || 1, R = 70, C = 2 * Math.PI * R, k = []; let off = 0;
    rows.forEach((r, i) => { const len = C * r[1] / tot; k.push(sv("circle", {cx: 100, cy: 100, r: R, class: "stdn", style: "stroke:" + PAL[i % PAL.length], "stroke-dasharray": len + " " + (C - len), "stroke-dashoffset": -off, transform: "rotate(-90 100 100)"})); off += len; });
    k.push(sv("text", {x: 100, y: 98, class: "stdc", "text-anchor": "middle"}, fmt(tot)), sv("text", {x: 100, y: 118, class: "stax", "text-anchor": "middle"}, TX.learners));
    return el("div", {class: "stdnw"}, svg(200, 200, k), el("ul", {class: "stdl"}, rows.map((r, i) => el("li", null, el("span", {class: "sw", style: "background:" + PAL[i % PAL.length]}), r[0] + " ", el("b", null, Math.round(100 * r[1] / tot) + "%"), " (" + fmt(r[1]) + ")"))));
  }
  function vbars(rows, color){
    const W = CW, H = 170, B = 24, T = 16, n = rows.length, bw = (W - 8) / n, max = Math.max(1, ...rows.map(r => r[1])), k = [];
    rows.forEach((r, i) => { const hh = (H - B - T) * r[1] / max, x = 4 + i * bw;
      k.push(sv("rect", {x: x + bw * .12, y: H - B - hh, width: bw * .76, height: hh, rx: 3, style: "fill:" + (color || "var(--k2)")}));
      if (r[1] && n <= 12) k.push(sv("text", {x: x + bw / 2, y: H - B - hh - 4, class: "stax", "text-anchor": "middle"}, fmt(r[1])));
      if (n <= 12 || i % 3 === 0) k.push(sv("text", {x: x + bw / 2, y: H - 7, class: "stax", "text-anchor": "middle"}, r[0])); });
    return svg(W, H, k);
  }
  /* v1.5 (RYU 2026-12-06): survey v2 results (only with APPCFG.stats.survey2 and a v2 answer from Code.gs).
     Code.gs leaves out a question with fewer than 5 answers and any group under 5 (null), and sends only comments RYU ticked. */
  function sv2Cards(s, areaName, tile){
    const C2 = STATS_C.survey2, Q = {}; for (const q of C2.bg || []) Q[q.k] = q;
    const lab = (q, c) => { const o = (q.o || []).find(x => x[0] === c); return o ? o : [c, c, ""]; };
    const pct = (n, t) => t ? Math.round(100 * n / t) : 0;
    const out = [card(TX.survey, "만족도 설문", el("div", null, el("div", {class: "sttiles"},
      tile(fmt(s.n), TX.sAnswers, "응답"), tile(s.avg == null ? "–" : s.avg + " ★", TX.sAvg, "평균 별점"),
      tile(s.helpedPct == null ? "–" : s.helpedPct + "%", TX.sHelped, "도움 됐다 (4–5)"), tile(s.recPct == null ? "–" : s.recPct + "%", TX.sRec, "추천 의향")),
      vbars(["★1", "★2", "★3", "★4", "★5"].map((l, i) => [l, s.dist[i] || 0]), "var(--k5)")), true)];
    if (s.menus && s.menus.length){ const t = s.menus.reduce((a, r) => a + r[1], 0);
      out.push(card(TX.sMenu, "가장 도움 된 메뉴", hbars(s.menus.slice(0, 8).map(r => [areaName.get(r[0]) || r[0], pct(r[1], t), AC[r[0]]]), "%"))); }
    const mix = s.mix || {}, keys = Object.keys(Q).filter(k => mix[k] && mix[k].length);
    if (keys.length) out.push(card(TX.sWho, "응답자 구성", el("div", {class: "stmix"}, keys.map(k => { const q = Q[k], rows = mix[k], t = rows.reduce((a, r) => a + r[1], 0);
      const col = (c, i) => /^(x|ot)$/.test(c) ? "color-mix(in srgb,var(--muted) 40%,var(--sheet))" : PAL[i % PAL.length];
      return el("div", {class: "stmq"}, el("div", {class: "stmql"}, q.q, " ", el("span", {class: "ko"}, q.ko)),
        el("div", {class: "stmbar"}, rows.map((r, i) => el("i", {style: "width:" + (100 * r[1] / t).toFixed(1) + "%;background:" + col(r[0], i), title: lab(q, r[0])[1] + " " + pct(r[1], t) + "%"}))),
        el("div", {class: "stleg stmleg"}, rows.map((r, i) => { const o = lab(q, r[0]); return el("span", null, el("span", {class: "sw", style: "background:" + col(r[0], i)}), o[1], o[2] ? el("span", {class: "ko"}, " " + o[2]) : null, " " + pct(r[1], t) + "%"); }))); }))));
    const BY = C2.by && Q[C2.by];
    if (BY && s.by && s.by.some(r => r[1] != null)) out.push(card(TX.sBy, "한국어 수준별 도움 됐다", el("div", null,
      el("div", {class: "sthb"}, s.by.map(r => { const o = lab(BY, r[0]); return el("div", {class: "sthr"},
        el("div", {class: "sthl"}, el("span", null, o[1]), o[2] ? el("small", {class: "ko"}, o[2]) : null),
        el("div", {class: "stht"}, el("i", {style: "width:" + (r[1] == null ? 0 : r[1]) + "%;background:var(--k1)"})),
        el("b", null, r[1] == null ? "–" : r[1] + "%")); })),
      el("p", {class: "stnote"}, TX.sFew, " ", el("span", {class: "ko"}, "5명 미만인 집단은 –로 숨겨요.")))));
    if (s.quotes && s.quotes.length) out.push(card(TX.sWords, "학습자 한마디", el("div", {class: "stqs"}, s.quotes.slice(0, 6).map(x => el("blockquote", {class: "stq"},
      el("p", {class: "notr"}, "“" + x.t + "”"), x.ko && x.ko !== x.t ? el("p", {class: "ko"}, x.ko) : null,
      el("small", {class: "notr"}, [x.l && STATS_C.langs ? String(STATS_C.langs[x.l] || x.l).split(" ")[0] : "", x.s && Q.s ? lab(Q.s, x.s)[2] || lab(Q.s, x.s)[1] : ""].filter(Boolean).join(" · "))))), true));
    return out;
  }
  let CW = 640;   // chart width in px = the card width, so text keeps its size on a computer
  function draw(box, d){
    CW = Math.max(300, Math.min(1100, (box.clientWidth || 640) - 30));
    const t = d.totals || {}, KM = window.KO_META, titles = new Map(KM.idx.map(r => [r[0], [r[1], r[4]]])), areaName = new Map(KM.areas.map(a => [a[0], a[1]])), AL = KM.alias || {};
    if (d.areas){ const m = new Map(); for (const [k, v] of d.areas){ const a = AL[k] || k; m.set(a, (m.get(a) || 0) + v); } d.areas = [...m].sort((x, y) => y[1] - x[1]); }
    const tile = (v, en, ko, sub) => el("div", {class: "sttile"}, el("b", null, v), el("span", null, en), el("span", {class: "ko"}, ko), sub ? el("small", null, sub) : null);
    const LN = d.el && STATS_C.langs ? String(STATS_C.langs[d.el] || d.el) : "";   // v1.2: one explanation language's numbers
    TAG = LN ? LN.split(" ").slice(0, -1).join(" ") || LN : "";
    const kids = [
      LN ? el("p", {class: "stnote stlang"}, (TX.onlyLang || "Learners who use") + " " + LN + (d.allDevices ? " · " + (TX.allLangs || "all languages") + " " + fmt(d.allDevices) : "") + " ",
        el("span", {class: "ko"}, LN.split(" ").pop() + "로 공부하는 학습자만" + (d.allDevices ? " · 전체 " + fmt(d.allDevices) + "명" : ""))) : null,
      el("div", {class: "sttiles"},
        tile(fmt(t.devices), TX.tDevices, "학습자", TX.tDevicesSub), tile(fmt(t.returning), TX.tBack, "다시 온 학습자", TX.tBackSub),
        tile(fmt(t.lessons), TX.tLessons, "묶음 열람"), tile(t.perLearner == null ? "–" : t.perLearner, TX.tPer, "1인당 묶음"),
        tile(fmt(t.quizzes), TX.tQuiz, "퀴즈 완료"), tile(t.quizAvg == null ? "–" : t.quizAvg + "%", TX.tQuizAvg, "퀴즈 평균"),
        tile(fmt(t.topik), TX.tTopik, "TOPIK 연습"), tile(fmt(t.plays), TX.tPlays, "음성 재생"),
        t.speaks ? tile(fmt(t.speaks), TX.tSpeak, "말하기 연습", t.speakAvg == null ? null : TX.avg + " " + t.speakAvg + "%") : null),
      STATS_C.langs && !LN && d.langs && d.langs.length ? card(TX.langs, "설명 언어", hbars(d.langs.map(r => [STATS_C.langs[r[0]] || r[0], r[1]])), true) : null,
      /* JeyCampus v1.182.0 (RYU 2026-12-18, 1단계 E5): 다시 온 비율, only when Code.gs sends totals.ret */
      t.ret && t.ret.d1 ? card(TX.ret || "Coming back", "다시 온 비율", el("div", null,
        el("div", {class: "sttiles"}, ...[["d1", TX.rD1 || "Next day", "다음 날 다시"], ["d7", TX.rD7 || "Within 7 days", "7일 안에 다시"], ["d30", TX.rD30 || "After 30 days", "30일 뒤에도"]].map(([k, en, ko]) => { const a = t.ret[k] || [0, 0];
          return tile(a[1] ? Math.round(100 * a[0] / a[1]) + "%" : "–", en, ko, fmt(a[0]) + " / " + fmt(a[1])); }), tile(fmt(t.ret.wau), TX.rWau || "Studied this week", "최근 7일 학습자")),
        t.ret.weeks && t.ret.weeks.length ? el("table", {class: "stret", style: "width:100%;border-collapse:collapse;margin-top:12px;font-size:13.5px;text-align:right"},
          el("tr", {style: "color:var(--muted)"}, el("th", {style: "text-align:left;font-weight:600;padding:4px 6px"}, TX.rWeek || "First week", " ", el("span", {class: "ko"}, "처음 온 주")), el("th", {style: "padding:4px 6px"}, el("span", {class: "ko"}, "학습자")), el("th", {style: "padding:4px 6px"}, el("span", {class: "ko"}, "다음 날")), el("th", {style: "padding:4px 6px"}, el("span", {class: "ko"}, "7일 안"))),
          ...t.ret.weeks.slice().reverse().map(r => el("tr", {style: "border-top:1px solid var(--line)"}, el("td", {style: "text-align:left;padding:5px 6px"}, r[0].slice(5).replace("-", "/") + " ~"), el("td", {style: "padding:5px 6px"}, fmt(r[1])), el("td", {style: "padding:5px 6px;font-weight:700"}, r[2] == null ? "–" : r[2] + "%"), el("td", {style: "padding:5px 6px;font-weight:700"}, r[3] == null ? "–" : r[3] + "%")))) : null,
        el("p", {class: "stnote"}, TX.rNote || "Learners who studied at least one lesson for 1 minute. A week's numbers show only once enough days have passed.", " ", el("span", {class: "ko"}, "1분 이상 공부한 학습자 기준. 날짜가 충분히 지난 사람만 셉니다."))), true) : null,
      d.daily && d.daily.length ? card(TX.daily, "날마다", timeChart(d.daily, TX.cLearners, TX.cLessons), true) : null,
      d.monthly && d.monthly.length > 1 ? card(TX.monthly, "달마다", timeChart(d.monthly, TX.cLearners, TX.cLessons), true) : null,
      d.top && d.top.length ? card(TX.top, "많이 본 묶음", hbars(d.top.slice(0, 10).map(r => { const ti = titles.get(r[0]); return [ti ? ti[0] : r[0], r[1], AC[r[0].split("-")[0]], (ti && ti[1] ? ti[1] + " · " : "") + r[0]]; })), true) : null,
      d.areas && d.areas.length ? card(TX.areas, "영역별 열람", hbars(d.areas.map(r => [areaName.get(r[0]) || r[0], r[1], AC[r[0]]]))) : null,
      d.devices && d.devices.length ? card(TX.devices, "기기", donut(d.devices)) : null,
      d.os && d.os.length ? card(TX.os, "운영체제", hbars(d.os)) : null,
      ...(STATS_C.survey2 && d.survey && d.survey.v2 && d.survey.n ? sv2Cards(d.survey, areaName, tile) : [d.survey && d.survey.n ? card(TX.survey, "만족도 설문", el("div", null, el("div", {class: "sttiles"}, tile(fmt(d.survey.n), TX.sAnswers, "응답"), tile(d.survey.avg == null ? "–" : d.survey.avg + " ★", TX.sAvg, "평균 별점"), tile(d.survey.recPct == null ? "–" : d.survey.recPct + "%", TX.sRec, "추천 의향")), vbars(["★1", "★2", "★3", "★4", "★5"].map((l, i) => [l, d.survey.dist[i] || 0]), "var(--k5)"))) : null]),
      d.quizHist && d.quizHist.some(Boolean) ? card(TX.quizHist, "퀴즈 점수 분포", vbars(["0–19%", "20–39%", "40–59%", "60–79%", "80–100%"].map((l, i) => [l, d.quizHist[i] || 0]), "var(--good)")) : null,
      d.hours && d.hours.some(Boolean) ? card(TX.hours, "공부하는 시간", vbars(d.hours.map((v, i) => [String(i), v]), "var(--k6)"), true) : null,
      el("p", {class: "stnote"}, TX.updated + " " + (d.updated || "–") + (d.first ? " · " + TX.since + " " + d.first : "") + ". " + TX.totals + " ", el("span", {class: "ko"}, "이름 없이 모은 전체 합계입니다."), TX.dwell ? " " + TX.dwell + " " : " ", el("span", {class: "ko"}, +(STATS_C.dwell) >= 60 ? "묶음 열람·학습자는 1분 넘게 본 묶음만 셉니다(2026-12-17 전 기록은 다음 기록까지 걸린 시간으로 다시 셈)." : "2026-11-28부터 묶음 열람은 10초 넘게 본 묶음만 셉니다(그 전보다 적게 나와요)."))];
    box.replaceChildren(el("div", {class: "stwrap"}, kids));
  }
  function page(box){ requestAnimationFrame(() => page2(box)); }   // after the page is on screen, so the cards have their width
  function sw(box){ const l0 = EL0(); if (!l0) return; let w = box.previousElementSibling; if (!w || w.id !== "stsw"){ w = el("div", {id: "stsw", role: "group", "aria-label": "Statistics scope"}); box.parentNode.insertBefore(w, box);
      w.addEventListener("click", e => { const b = e.target.closest("[data-stm]"); if (!b || b.dataset.stm === MODE) return; MODE = b.dataset.stm; try { localStorage.setItem(STATS_C.key + "-statsmode", MODE); } catch (_) {} page2(box); }); }
    const LN = String(STATS_C.langs && STATS_C.langs[l0] || l0), nm = LN.split(" ").slice(0, -1).join(" ") || LN, ko = LN.split(" ").pop();
    const b = (m, kids) => el("button", {type: "button", "data-stm": m, class: "stb" + (MODE === m ? " on" : ""), "aria-pressed": String(MODE === m)}, kids);
    w.className = "stsw";
    w.replaceChildren(b("one", [nm, " ", el("span", {class: "ko"}, ko)]), b("all", ["🌐 ", TX.allBtn || "All languages", " ", el("span", {class: "ko"}, "모든 언어")])); }
  function page2(box){
    const CK = ckey(), lg = EL(); let old = null; try { old = JSON.parse(localStorage.getItem(CK) || "null"); } catch (e) {}
    sw(box);
    if (window.__STATS_DEMO){ draw(box, window.__STATS_DEMO[MODE] || window.__STATS_DEMO); return; }   // screenshots and tests only
    if (old) draw(box, old); else box.replaceChildren(el("p", {class: "empty"}, TX.loading));
    if (!STATS_URL) return;
    fetch(STATS_URL + "?stats=1" + (lg ? "&el=" + lg : ""), {cache: "no-store"}).then(r => r.json()).then(d => { if (!d || !d.totals) throw 0; try { localStorage.setItem(CK, JSON.stringify(d)); } catch (e) {} if (box.isConnected && EL() === lg) draw(box, d); })
      .catch(() => { if (!old && box.isConnected && EL() === lg) box.replaceChildren(el("p", {class: "empty"}, TX.loadFail)); });
  }
  return {page};
})();

/* ---------- short satisfaction survey (RYU 2026-11-25, v1.11) ----------
   Four questions: stars, most helpful menu, recommend to a friend, a free comment. Sent once per device to the same
   Apps Script (sheet "survey"); the public stats page shows only the totals (number of answers, average stars).
   Offered under the 내 학습 card after 5 lessons on 2 different days; "Later" asks again in 3 days; always open in 도움말. */
var SV = (() => {
  const DK = STATS_C.key + "-survey", PK = STATS_C.key + "-svq", TX = STATS_T, IMG = STATS_C.img || {};
  const get = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const put = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  function el(tag, at, ...k){ const e = document.createElement(tag);
    for (const a in at || {}) if (at[a] != null){ if (a.startsWith("on")) e.addEventListener(a.slice(2), at[a]); else e.setAttribute(a, at[a]); }
    for (const x of k.flat(9)) if (x != null && x !== false) e.append(x.nodeType ? x : String(x)); return e; }
  const state = () => { try { return JSON.parse(get(DK) || "{}"); } catch (e) { return {}; } };
  const today = () => new Date().toISOString().slice(0, 10);
  function flush(){
    const p = get(PK); if (!p || !STATS_URL || !navigator.onLine) return;
    fetch(STATS_URL, {method: "POST", mode: "no-cors", body: p, keepalive: true}).then(() => put(PK, ""), () => {});
  }
  function form(box, inPage){
    if (STATS_C.survey2) return form2(box);
    const st = state();
    if (st.done){ box.replaceChildren(el("div", {class: "svcard svdone"}, IMG.done ? el("img", {src: IMG.done, alt: "", class: "svjey"}) : null,
      el("p", null, el("b", null, TX.thanks + " "), el("span", {class: "ko"}, "의견 고마워요!")))); return; }
    const a = {stars: 0, menu: "", rec: "", text: ""};
    const menus = ((window.KO_META || {}).areas || []).filter(x => x[0] !== "HP");
    const stars = el("div", {class: "svstars", role: "radiogroup", "aria-label": TX.stars});
    const more = el("div", {class: "svmore", hidden: ""});
    const chip = (grp, key, val, label) => el("button", {type: "button", class: "svchip", "data-v": val, onclick: ev => { a[key] = val;
      for (const b of grp.querySelectorAll(".svchip")) b.classList.toggle("on", b.dataset.v === val); }}, label);
    for (let i = 1; i <= 5; i++) stars.append(el("button", {type: "button", class: "svstar", "aria-label": i + " " + TX.nStars, onclick: () => { a.stars = i;
      stars.querySelectorAll(".svstar").forEach((b, k) => b.classList.toggle("on", k < i)); more.hidden = false; }}, "★"));
    const mg = el("div", {class: "svchips"}); menus.forEach(m => mg.append(chip(mg, "menu", m[0], m[1])));
    const rg = el("div", {class: "svchips"}); [["yes", TX.yes + " 네"], ["maybe", TX.maybe + " 글쎄요"], ["no", TX.no + " 아니요"]].forEach(r => rg.append(chip(rg, "rec", r[0], r[1])));
    const ta = el("textarea", {class: "svtext", maxlength: "300", rows: "3", placeholder: TX.wish + " 바라는 점 (선택)"});
    const send = () => {
      if (!a.stars) return;
      a.text = ta.value.trim().slice(0, 300);
      const m = ST.meta(); put(PK, JSON.stringify(Object.assign(m, {survey: a})));
      put(DK, JSON.stringify({done: today()})); flush(); form(box, inPage); if (!inPage) setTimeout(() => box.replaceChildren(), 4000);
    };
    more.append(
      el("p", {class: "svq"}, TX.qMenu + " ", el("span", {class: "ko"}, "가장 도움이 된 메뉴")), mg,
      el("p", {class: "svq"}, TX.qRec + " ", el("span", {class: "ko"}, "친구에게 추천할래요?")), rg,
      ta, el("div", {class: "svbtns"}, el("button", {type: "button", class: "btn primary", onclick: send}, TX.send + " ", el("span", {class: "ko"}, "보내기"))));
    box.replaceChildren(el("div", {class: "svcard"},
      inPage ? null : el("button", {type: "button", class: "svx", "aria-label": TX.later, title: TX.later + " 나중에", onclick: () => {
        const d = new Date(); d.setDate(d.getDate() + 3); put(DK, JSON.stringify({later: d.toISOString().slice(0, 10)})); box.replaceChildren(); }}, "×"),
      el("div", {class: "svhead"}, IMG.head ? el("img", {src: IMG.head, alt: "", class: "svjey"}) : null,
        el("p", {class: "svq"}, el("b", null, TX.how + " "), el("span", {class: "ko"}, TX.howKo))), stars, more));
  }
  /* v1.5 (RYU 2026-12-06): survey v2 = 9 questions in 3 parts (only with APPCFG.stats.survey2; PhasaKAO keeps the 4 questions).
     Part 1 about the app: stars, helped 1–5, most helpful menu, recommend. Part 2 about you (optional): the choices in survey2.bg.
     Part 3: a wish in any language (Code.gs adds a Korean translation). Own storage key, so people who answered v1 can answer once more.
     Only on the 의견 보내기 page: the card under 내 학습 is gone (RYU: no survey popping up while studying). */
  const DK2 = STATS_C.key + "-survey2";
  function form2(box){
    let st = {}; try { st = JSON.parse(get(DK2) || "{}"); } catch (e) {}
    if (st.done){ box.replaceChildren(el("div", {class: "svcard svdone"}, IMG.done ? el("img", {src: IMG.done, alt: "", class: "svjey"}) : null,
      el("p", null, el("b", null, TX.thanks), " ", el("span", {class: "ko"}, "의견 고마워요!")))); return; }
    const C2 = STATS_C.survey2, a = {v: 2, stars: 0, h: 0, menu: "", rec: "", text: "", bg: {}};
    const menus = ((window.KO_META || {}).areas || []).filter(x => x[0] !== "HP");
    const pick = (grp, set, val) => { set(val); for (const b of grp.querySelectorAll("[data-v]")) b.classList.toggle("on", b.dataset.v === String(val)); };
    const chips = (opts, set) => { const g = el("div", {class: "svchips"});
      for (const o of opts) g.append(el("button", {type: "button", class: "svchip", "data-v": o[0], onclick: () => pick(g, set, o[0])}, o[1], o[2] ? el("span", {class: "ko"}, " " + o[2]) : null)); return g; };
    let n = 0;
    const q = (en, ko, body) => el("div", {class: "sv2q"}, el("p", {class: "svq"}, el("span", {class: "sv2n"}, String(++n)), el("span", null, en), " ", el("span", {class: "ko"}, ko)), body);
    const sec = (en, ko, nums, sub) => el("h4", {class: "sv2sec"}, el("span", {class: "sv2t"}, el("span", null, en), " ", el("span", {class: "ko"}, ko)), sub ? el("small", null, sub) : null, el("em", {class: "sv2cnt"}, nums));
    const stars = el("div", {class: "svstars", role: "radiogroup", "aria-label": TX.stars});
    for (let i = 1; i <= 5; i++) stars.append(el("button", {type: "button", class: "svstar", "aria-label": i + " " + TX.nStars, onclick: () => { a.stars = i; warn.hidden = true;
      stars.querySelectorAll(".svstar").forEach((b, k) => b.classList.toggle("on", k < i)); }}, "★"));
    const sc = el("div", {class: "sv2scale"}); for (let i = 1; i <= 5; i++) sc.append(el("button", {type: "button", "data-v": i, onclick: () => pick(sc, v => a.h = v, i)}, String(i)));
    const ta = el("textarea", {class: "svtext", maxlength: "300", rows: "3", placeholder: TX.anyLang});
    const warn = el("p", {class: "sv2warn", hidden: ""}, TX.needStar, " ", el("span", {class: "ko"}, "별점을 먼저 골라 주세요."));
    const send = () => {
      if (!a.stars){ warn.hidden = false; stars.scrollIntoView({block: "center", behavior: "smooth"}); return; }
      a.text = ta.value.trim().slice(0, 300);
      const m = ST.meta(); m.el = STATS_C.lang ? String(STATS_C.lang() || "") : ""; put(PK, JSON.stringify(Object.assign(m, {survey: a})));
      put(DK2, JSON.stringify({done: today()})); flush(); form2(box); box.scrollIntoView({block: "start", behavior: "smooth"});
    };
    const part = (head, ...k) => el("section", {class: "sv2box"}, head, el("div", {class: "sv2body"}, k));
    box.replaceChildren(el("div", {class: "sv2"},
      el("div", {class: "svhead sv2head"}, IMG.head ? el("img", {src: IMG.head, alt: "", class: "svjey"}) : null,
        el("p", {class: "svq"}, el("b", null, TX.s2min), " ", el("span", {class: "ko"}, "1분 · 이름·이메일 없음"))),
      part(sec(TX.secApp, "앱 평가", "1–4"), el("div", {class: "sv2grid"},
        q(TX.how, "전체 만족도", [stars, warn]),
        q(TX.qHelp, "생활·공부에 도움", [sc, el("div", {class: "sv2ends"}, el("span", null, el("span", null, TX.notAt), el("span", {class: "ko"}, " 전혀")), el("span", null, el("span", null, TX.very), el("span", {class: "ko"}, " 매우")))]),
        q(TX.qMenu, "가장 도움 된 메뉴", chips(menus.map(x => [x[0], x[1]]), v => a.menu = v)),
        q(TX.qRec, "친구에게 추천", chips([["yes", TX.yes, "네"], ["maybe", TX.maybe, "글쎄요"], ["no", TX.no, "아니요"]], v => a.rec = v)))),
      part(sec(TX.secYou, "나에 대해", "5–8", el("span", null, el("span", null, TX.optional), el("span", {class: "ko"}, " 고르지 않아도 돼요"))),
        el("div", {class: "sv2grid"}, (C2.bg || []).map(b => q(b.q, b.ko, chips(b.o, v => a.bg[b.k] = v))))),
      part(sec(TX.secMore, "바라는 점", "9"),
        q(TX.wish, "바라는 점 (선택) · 어느 언어로 써도 돼요", ta),
        el("div", {class: "sv2foot"}, el("p", {class: "sv2note"}, el("span", null, TX.s2note), " ", el("span", {class: "ko"}, "합계만 공개하고, 글은 고른 것만 이름 없이 보여요.")),
          el("button", {type: "button", class: "btn primary", onclick: send}, TX.send, " ", el("span", {class: "ko"}, "보내기"))))));
  }
  /* offer it under the 내 학습 card: seen = lessons opened, days = study days */
  function offer(box, seen, days){
    if (!box || !STATS_URL) return; const st = state();
    if (st.done || (st.later && st.later > today()) || seen < 5 || days < 2){ if (!box.querySelector(".svmore:not([hidden])")) box.replaceChildren(); return; }
    if (!box.firstChild) form(box, false);
  }
  if (STATS_URL){ setTimeout(flush, 5000); addEventListener("online", flush); }
  return {form, offer};
})();
