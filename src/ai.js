/* v1.166.0 RYU 2026-12-15 ("이기능을 그대로 Jey에 이식하자. 기능과 버튼 잘 기억해서"): AI에게 묻기 = SpeakWorld v1.181.0–v1.182.0.
   A = third card on the 찾기 · 번역 page (after 번역). C = AI button on every word card head (beside 단어 반복 on PC/pad, under it on phones) → a sheet
   with that word as context. Answer from SpeakWorld's server /api/ask (Cloudflare Workers AI, Mistral Small 3.1; app:"jey" = Jey answers in the
   learner's explanation language). Lines "» 한국어 | romanization | meaning" become sentence rows with 🔊 (app clip first) and a link to the lesson
   that has the sentence. "Ask another AI" opens Google AI Mode / ChatGPT / Copilot with the question. Offline = "You need an internet connection",
   box off. 20 questions a day per device. Phone: the 4 right-wall buttons (lesson list, 💡, 단어 반복, AI) are one pill shape, 56×32 on screen. */
(function(){
  const X = window.JY_AIX; if (!X) return; const R = document.documentElement, U = X.U, esc = X.esc;
  const API = X.srv + "/api/ask", CAP = 20, CK = "jc-aiq";
  const EN = {en: "English", zh: "Chinese (Simplified)", vi: "Vietnamese", my: "Burmese (Myanmar)", uz: "Uzbek (Latin)", bn: "Bengali", ne: "Nepali", mn: "Mongolian (Cyrillic)", hi: "Hindi", lo: "Lao"};
  const I = {spk: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4V5z" fill="currentColor"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>',
    mic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',
    go: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    ai: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/></svg>',
    off: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M2 8.5a15 15 0 0 1 20 0M5 12a10 10 0 0 1 14 0M8.5 15.5a5 5 0 0 1 7 0"/><circle cx="12" cy="19" r="1.2" fill="currentColor"/><path d="M3 3l18 18"/></svg>'};
  const F = (t, o) => U(t).replace(/\{(\w+)\}/g, (m, k) => o[k] != null ? o[k] : m);
  const today = () => { const d = new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); };
  const used = () => { try { const o = JSON.parse(localStorage.getItem(CK) || "null"); return o && o.d === today() ? o.n : 0; } catch (e) { return 0; } };
  const use = () => { try { localStorage.setItem(CK, JSON.stringify({d: today(), n: used() + 1})); } catch (e) {} };
  const left = () => Math.max(0, CAP - used()), online = () => navigator.onLine !== false;
  const ST2 = {page: {q: "", a: null, err: "", busy: false}};
  const chipsA = () => [["Call a waiter", "How do I call a waiter in a Korean restaurant?"], ["More polite", "How do I greet a professor politely in Korean?"],
    ["Korean manners", "What manners should a foreign student know in Korea?"], ["Pronunciation tips", "Which Korean sounds are hard for speakers of my language, and how do I say them?"]].map(c => [U(c[0]), U(c[1])]);
  const chipsC = w => [["When to use it?", "When do I use {w}? Please give an example."], ["More polite", "How do I say {w} more politely?"],
    ["Similar words", "What words are similar to {w}, or opposite?"], ["Gestures · manners", "Are there gestures or manners that go with {w}?"]].map(c => [U(c[0]), F(c[1], {w})]);
  const fold = s => String(s || "").toLowerCase().replace(/[\s.,!?¿¡;:…"“”'’()\[\]—–-]/g, "");
  const dice = (a, b) => { a = fold(a); b = fold(b); if (!a || !b) return 0; if (a === b) return 1; const g = s => { const m = new Map(); for (let i = 0; i < s.length - 1; i++){ const k = s.slice(i, i + 2); m.set(k, (m.get(k) || 0) + 1); } return m; };
    const A = g(a), B = g(b); let n = 0; A.forEach((v, k) => { n += Math.min(v, B.get(k) || 0); }); return 2 * n / Math.max(1, a.length + b.length - 2); };
  const inl = s => esc(s).replace(/\*\*(.+?)\*\*/g, (m, x) => '<b class="ail"' + (/[가-힣]/.test(x) ? ' lang="ko"' : "") + '>' + x + '</b>').replace(/\*/g, "");
  const spkBtn = t => '<button type="button" class="spk xl-jspk aispk2" data-say="' + esc(t) + '" aria-label="' + esc(U("Listen")) + '">' + I.spk + '</button>';
  function rows(a){ const out = []; let par = []; const flush = () => { if (par.length){ out.push("<p>" + par.map(inl).join(" ") + "</p>"); par = []; } };
    String(a).replace(/\r/g, "").split("\n").forEach(l => { const t = l.trim(); if (!t){ flush(); return; }
      const m = t.match(/^(?:»|>>|›)\s*(.+)$/), parts = m ? m[1].split(/\s*[|｜]\s*/).map(x => x.replace(/\*\*/g, "").trim()).filter(Boolean) : null;
      if (!parts || parts.length < 2){ par.push(t.replace(/^(?:»|>>|›)\s*/, "").replace(/^[-*•]\s+/, "").replace(/^#+\s*/, "")); return; }
      flush(); const s = parts[0], rd0 = parts.length > 2 ? parts[1] : "", me = parts[parts.length - 1]; let app = null;
      try { const f = X.find(s, "ko")[0]; if (f && dice(f.t, s) >= .72) app = f; } catch (e) {}
      const rd = app ? app.rd : rd0;
      out.push('<div class="aisay">' + spkBtn(app ? app.t : s) + '<span class="aitx"><span class="t1" lang="ko">' + esc(app ? app.t : s) + '</span>' + (rd ? '<span class="t2">' + esc(rd) + '</span>' : "") +
        '<span class="ko">' + esc(app ? app.ko : me) + '</span>' + (app ? '<button type="button" class="aiapp" data-xgo="' + esc(app.id) + '"><span class="pill">' + esc(app.id) + '</span>' + esc(U("In the app · go to this lesson ›")) + '</button>' : "") + '</span></div>'); });
    flush(); return out.join(""); }
  const ext = q => { const t = /korean|한국/i.test(q) ? q : "(Korean / 한국어) " + q, e = encodeURIComponent(t);
    return '<div class="aimore"><small>' + esc(U("Ask another AI ↗")) + '</small><a href="https://www.google.com/search?udm=50&q=' + e + '" target="_blank" rel="noopener"><i class="gg">G</i>' + esc(U("Google AI Mode")) + '</a><a href="https://chatgpt.com/?q=' + e + '" target="_blank" rel="noopener"><i class="cg">◎</i>ChatGPT</a><a href="https://copilot.microsoft.com/?q=' + e + '" target="_blank" rel="noopener" data-cp="' + esc(t) + '"><i class="cp">✦</i>Copilot</a></div>'; };
  function body(s, ctx){ const off = !online(), n = left(), SR = window.SpeechRecognition || window.webkitSpeechRecognition, dis = off ? " disabled" : "";
    let h = "";
    if (off) h += '<div class="aioff" role="status"><span class="ic">' + I.off + '</span><span><b>' + esc(U("You need an internet connection")) + '</b><span>' + esc(U("AI questions work only when you are online. Turn on Wi-Fi or data and ask right away.")) + (ctx ? "" : " " + esc(U("Meanwhile, use Search above to find words and sentences you learned."))) + '</span></span></div>';
    h += '<div class="aiq' + (off ? " dis" : "") + '"><textarea class="aiin" rows="2" maxlength="300"' + dis + ' placeholder="' + esc(off ? U("You can ask when you are online") : U("Ask in your language")) + '" aria-label="' + esc(U("Question for the AI")) + '">' + esc(s.q) + '</textarea>' +
      '<div class="aiqf"><span class="aicnt">' + (off ? "" : n ? esc(F("{n} questions left today", {n})) : esc(U("No questions left today"))) + '</span>' + (SR && !ctx ? '<button type="button" class="aibtn mic" aria-label="' + esc(U("Speak")) + '"' + dis + '>' + I.mic + '<span>' + esc(U("Speak")) + '</span></button>' : "") +
      '<button type="button" class="aibtn aigo"' + (off || !n || s.busy ? " disabled" : "") + '>' + I.go + '<span>' + esc(s.busy ? U("Asking…") : U("Ask")) + '</span></button></div></div>' +
      '<div class="aichips"><small>' + esc(ctx ? U("Quick questions") : U("Try asking")) + '</small>' + (ctx ? chipsC(ctx.w) : chipsA()).map(c => '<button type="button" class="aichip" data-q="' + esc(c[1]) + '"' + dis + '>' + esc(c[0]) + '</button>').join("") + '</div>';
    const who = '<img src="img/jey/jey.webp" alt="">' + esc(U("Jey AI"));
    if (s.busy) h += '<div class="aians aiwait"><div class="aiwho">' + who + ' <small>· ' + esc(U("thinking…")) + '</small></div><div class="aidots"><i></i><i></i><i></i></div></div>';
    else if (s.err) h += '<div class="aians aierr"><p>' + esc(U({full: "Today's free AI questions for everyone are used up. You can ask again after 9 a.m. (Korea time). Try another AI below.", cap: "You have used today's 20 questions on this device. Please ask again tomorrow, or try another AI below.", off: "The internet connection dropped, so no answer came. Tap again when you are online.", nokey: "The AI server is not connected yet. Please try another AI below."}[s.err] || "No answer came. Please ask again in a moment.")) + '</p>' + (s.why && s.err !== "cap" && s.err !== "off" ? '<p class="aiwhy">' + esc(s.why) + '</p>' : "") + '</div>' + (s.lq ? ext(s.lq) : "");
    else if (s.a) h += '<div class="aians"><div class="aiwho">' + who + ' <small>· ' + esc(s.lq) + '</small></div>' + rows(s.a) + '<p class="ainote">' + esc(U("AI answers can be wrong. For important things (hospital, safety), use the app's sentences or check with a Korean.")) + '</p></div>' + ext(s.lq);
    return h; }
  function draw(el){ const s = el.__ai, b = el.querySelector(".aibody"); if (!b || !s) return; const f = document.activeElement, keep = f && f.classList && f.classList.contains("aiin") && el.contains(f), pos = keep ? f.selectionStart : 0;
    b.innerHTML = body(s, el.__ctx); if (keep){ const t = b.querySelector(".aiin"); if (t){ t.focus({preventScroll: true}); try { t.setSelectionRange(pos, pos); } catch (e) {} } } }
  function ask(el){ const s = el.__ai, q = (s.q || "").trim(); if (!q || s.busy) return; if (!online()){ draw(el); return; } if (!left()){ s.err = "cap"; s.lq = q; draw(el); return; }
    s.busy = true; s.err = ""; s.why = ""; s.a = null; s.lq = q; draw(el); const ctx = el.__ctx;
    fetch(API, {method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify({q, lang: "ko", app: "jey", ui: LG, uiname: EN[LG] || "English", ctx: ctx ? {w: ctx.w, rd: ctx.rd, m: ctx.m} : undefined})})
      .then(r => r.json().then(j => ({r, j})).catch(() => ({r, j: {}}))).then(({r, j}) => { s.busy = false;
        if (j.a){ s.a = j.a; if (j.via !== "cache") use(); } else { s.err = r.status === 429 || j.err === "full" ? "full" : j.err === "nokey" ? "nokey" : "fail"; s.why = String(j.why || j.err || ("HTTP " + r.status)).slice(0, 200); }
        draw(el); try { ST.log("ai", LG, q.length, j.via || j.err || ""); } catch (e) {} })
      .catch(() => { s.busy = false; s.err = online() ? "fail" : "off"; draw(el); }); }
  let REC = null;
  function mic(el, btn){ const SR = window.SpeechRecognition || window.webkitSpeechRecognition; if (!SR) return; if (REC){ try { REC.stop(); } catch (e) {} return; }
    const r = new SR(); REC = r; r.lang = X.tts; r.interimResults = true; r.maxAlternatives = 1; btn.classList.add("on"); const t = el.querySelector(".aiin"), base = t.value ? t.value.trim() + " " : "";
    r.onresult = e => { let x = ""; for (const k of e.results) x += k[0].transcript; t.value = base + x; el.__ai.q = t.value; };
    const end = () => { REC = null; btn.classList.remove("on"); }; r.onend = end; r.onerror = end; const w = setTimeout(() => { try { r.stop(); } catch (e) {} }, 12000); r.addEventListener("end", () => clearTimeout(w)); try { r.start(); } catch (e) { end(); } }
  function wire(el){ el.addEventListener("input", e => { if (e.target.classList.contains("aiin")) el.__ai.q = e.target.value; });
    el.addEventListener("keydown", e => { if (e.target.classList.contains("aiin") && e.key === "Enter" && !e.shiftKey && !e.isComposing){ e.preventDefault(); ask(el); } e.stopPropagation(); });
    el.addEventListener("click", e => { const t = e.target.closest("button,a"); if (!t || !el.contains(t)) return;
      if (t.classList.contains("aigo")){ ask(el); return; }
      if (t.classList.contains("aichip")){ el.__ai.q = t.dataset.q; const i = el.querySelector(".aiin"); if (i) i.value = t.dataset.q; ask(el); return; }
      if (t.classList.contains("mic")){ mic(el, t); return; }
      if (t.dataset.cp){ try { navigator.clipboard.writeText(t.dataset.cp); } catch (x) {} }
      if (t.classList.contains("aiapp") && el.closest(".aish")) closeSheet(); }); }
  const head = () => '<div class="sxh"><span class="mgl ko">AI에게 묻기</span><span class="mgk">' + esc(U("Ask AI")) + '</span><span class="mgw ko" aria-hidden="true">AI</span><span class="aib">' + esc(U("Free")) + '</span></div>';
  /* A: the card on the 찾기 · 번역 page, after the 번역 card (waits for the 번역 card, which takes every other child of .xl when it is made) */
  function wrapA(){ const x = document.querySelector("#view .xl"); if (!x || x.querySelector(".aic") || !x.querySelector(".sxt")) return; const c = document.createElement("div"); c.className = "sxc aic"; c.__ai = ST2.page;
    c.innerHTML = head() + '<div class="sxb"><p class="sxp">' + esc(U("Ask anything the app doesn't have, in your language: expressions, grammar, Korean culture.")) + '</p><div class="aibody"></div></div>'; x.appendChild(c); wire(c); draw(c); }
  try { new MutationObserver(wrapA).observe($("view"), {childList: true, subtree: true}); } catch (e) {} wrapA();
  /* C: AI button on each word card head → sheet */
  const HS = "#view .word.wc>.line.head.wh";
  function addC(){ document.querySelectorAll(HS).forEach(h => { if (h.querySelector(".aiask")) return; const sp = h.querySelector(".wrep"); if (!sp) return;
    const b = document.createElement("button"); b.type = "button"; b.className = "aiask"; b.setAttribute("aria-label", U("Ask AI about this word")); b.innerHTML = I.ai + '<span class="l">' + esc(U("Ask AI")) + '</span><span class="s">AI</span>';
    h.appendChild(b); place(h); [400, 1200].forEach(t => setTimeout(() => place(h), t)); try { RO.observe(h); } catch (e) {} }); }
  const ov = (a, b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
  const tr = e => { try { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect(); } catch (x) { return e.getBoundingClientRect(); } };
  /* phone: the 4 right-wall buttons get one rendered size; parents carry different CSS zoom, so css size = target / that element's zoom (= SW v1.181.8) */
  const WW = 56, WH = 32;
  function wall1(e){ if (!e || !e.isConnected) return; if (e.__aiW){ ["width", "min-width", "max-width", "height", "min-height"].forEach(k => e.style.removeProperty(k)); e.__aiW = 0; } if (innerWidth > 600) return; e.__aiW = 1;
    const w = parseFloat(getComputedStyle(e).width), f = (e.getBoundingClientRect().width / w) || 1; if (!w) return;
    [["width", WW], ["min-width", WW], ["max-width", WW], ["height", WH], ["min-height", WH]].forEach(([k, v]) => e.style.setProperty(k, (v / f) + "px", "important")); }
  function wallTop(){ document.querySelectorAll("#bselBtn .bh-pick, .intro>.tiptog.tipfl>i").forEach(wall1); }
  let WT = 0; const wallSoon = () => { cancelAnimationFrame(WT); WT = requestAnimationFrame(wallTop); };
  try { new MutationObserver(wallSoon).observe($("app") || document.body, {childList: true, subtree: true}); } catch (e) {} addEventListener("resize", wallSoon); wallSoon();
  /* PC/pad: beside 단어 반복 on its row, unless that covers the word; else (and on phones) under 단어 반복, the pair centred in the head */
  /* v1.166.1 (RYU "AI 버튼의 초기 배경 색을 단어 반복 버튼과 같은 색으로"): rest look copied from 단어 반복, again when the theme changes */
  function paint(h){ const a = h.querySelector(".aiask"), sp = h.querySelector(".wrep"); if (!a || !sp || sp.classList.contains("on") || sp.classList.contains("act")) return; const c = getComputedStyle(sp);
    a.style.setProperty("--aibg", c.backgroundColor); a.style.setProperty("--aibi", c.backgroundImage); a.style.setProperty("--aibd", c.borderTopColor); }
  try { new MutationObserver(() => setTimeout(() => document.querySelectorAll(HS).forEach(paint), 80)).observe(R, {attributes: true, attributeFilter: ["data-theme", "class"]}); } catch (e) {}
  function place(h){ place0(h); paint(h); }
  function place0(h){ const a = h.querySelector(".aiask"), sp = h.querySelector(".wrep"); if (!a || !sp || !h.isConnected) return; wall1(sp);
    h.style.removeProperty("padding-bottom"); if (sp.__aiM){ sp.style.removeProperty("translate"); sp.__aiM = 0; } a.classList.remove("below");   // PC/pad margin-top belongs to core align.js (letter-top line-up): never touch it here a.style.cssText = "";
    const hr = h.getBoundingClientRect(), s = sp.getBoundingClientRect(); if (!hr.width || !s.width) return; const z = hr.height / (h.offsetHeight || hr.height) || 1;
    if (innerWidth > 600){ const ic = sp.querySelector("svg"), c = ic ? ic.getBoundingClientRect() : s, cy = (c.top + c.bottom) / 2, ah = s.height / z;
      a.style.top = ((cy - hr.top) / z - ah / 2) + "px"; a.style.height = ah + "px"; a.style.right = ((hr.right - s.left) / z + 8) + "px"; try { const l = sp.querySelector(".wl"); if (l) a.style.fontSize = getComputedStyle(l).fontSize; const i1 = sp.querySelector("svg"), i2 = a.querySelector("svg"); if (i1 && i2){ const w = getComputedStyle(i1).width; i2.style.width = w; i2.style.height = w; } } catch (e) {}   // RYU: same letters and icon as the lesson list / 단어 반복
      const r = a.getBoundingClientRect(); if (![...h.querySelectorAll(".k,.ehs>*")].some(e => ov(r, tr(e)))) return; a.style.cssText = ""; }
    a.classList.add("below"); a.style.top = ((s.bottom - hr.top) / z + 6) + "px";
    if (innerWidth > 600){   // v1.166.2 (RYU "두줄로 내려오는 경우에는 AI글자를 조금 줄여서 단추의 폭과 높이는 맞추어야"): under 단어 반복 = same width and height, letters shrink to fit
      a.style.width = (s.width / z) + "px"; a.style.height = (s.height / z) + "px"; a.style.justifyContent = "center"; a.style.padding = "0 6px 0 8px"; a.style.gap = "4px";
      try { const l = sp.querySelector(".wl"); if (l) a.style.fontSize = getComputedStyle(l).fontSize; const i1 = sp.querySelector("svg"), i2 = a.querySelector("svg"); if (i1 && i2){ const w = getComputedStyle(i1).width; i2.style.width = w; i2.style.height = w; } } catch (e) {}
      let f = parseFloat(getComputedStyle(a).fontSize) || 14; for (let k = 0; k < 16 && a.scrollWidth > a.clientWidth && f > 9; k++){ f -= .5; a.style.fontSize = f + "px"; } }
    if (innerWidth <= 600){ const bh = s.height / z, H = hr.height / z, g = 6, top = Math.max(8, (H - (2 * bh + g)) / 2); a.style.width = (s.width / z) + "px"; a.style.height = bh + "px";
      sp.__aiM = 1; sp.style.setProperty("translate", "0 " + (top - (s.top - hr.top) / z) + "px", "important");   // translate, not margin-top: core align.js clears margin-top when it runs
      const s2 = sp.getBoundingClientRect(); a.style.top = ((s2.bottom - hr.top) / z + g) + "px"; }
    const r = a.getBoundingClientRect(), need = (r.bottom - hr.bottom) / z + 6; if (need > 0){ const pb = parseFloat(getComputedStyle(h).paddingBottom) || 0; h.style.setProperty("padding-bottom", (pb + need) + "px", "important"); } }
  const RO = window.ResizeObserver ? new ResizeObserver(es => es.forEach(e => { const h = e.target; clearTimeout(h.__aiT); h.__aiT = setTimeout(() => place(h), 60); })) : {observe(){}};
  try { new MutationObserver(() => { if (!R.classList.contains("xlon")) addC(); }).observe($("view"), {childList: true, subtree: true}); } catch (e) {} addC();
  let SH = null; function closeSheet(){ if (!SH) return; SH.remove(); SH = null; R.classList.remove("aishon"); }
  function openSheet(h){ closeSheet(); const w = h.dataset.w || ((h.querySelector(".k") || {}).textContent || "").trim(), rd = ((h.querySelector(".ehs .p") || {}).textContent || "").trim(), m = ((h.querySelector(".ehs .m") || {}).textContent || "").trim();
    const k = "w:" + w; if (!ST2[k]) ST2[k] = {q: "", a: null, err: "", busy: false};
    const d = document.createElement("div"); d.className = "aish"; d.innerHTML = '<div class="aishade"></div><div class="aisheet aic" role="dialog" aria-label="' + esc(U("Ask AI about this word")) + '"><div class="aisht">' + I.ai + '<span>' + esc(U("Ask AI about this word")) + '</span><button type="button" class="aix" aria-label="' + esc(U("Close")) + '">✕</button></div><div class="aictx"><b lang="ko">' + esc(w) + '</b>' + esc([rd, m].filter(Boolean).join(" · ")) + '</div><div class="aibody"></div></div>';
    document.body.appendChild(d); SH = d; R.classList.add("aishon"); const c = d.querySelector(".aisheet"); c.__ai = ST2[k]; c.__ctx = {w, rd, m}; wire(c); draw(c);
    d.querySelector(".aishade").onclick = closeSheet; d.querySelector(".aix").onclick = closeSheet;
    if (matchMedia("(hover:hover) and (pointer:fine)").matches) setTimeout(() => { const t = c.querySelector(".aiin"); if (t) t.focus({preventScroll: true}); }, 60); }
  document.addEventListener("click", e => { const b = e.target.closest && e.target.closest(".aiask"); if (!b) return; e.preventDefault(); e.stopImmediatePropagation(); openSheet(b.closest(".line.head")); }, true);
  ["pointerdown", "mousedown", "touchstart"].forEach(t => document.addEventListener(t, e => { if (e.target.closest && e.target.closest(".aiask")) e.stopPropagation(); }, true));
  document.addEventListener("keydown", e => { if (SH && e.key === "Escape"){ e.stopImmediatePropagation(); closeSheet(); } }, true);
  const redraw = () => document.querySelectorAll(".aic").forEach(c => { if (c.__ai) draw(c); }); addEventListener("online", redraw); addEventListener("offline", redraw);
})();
