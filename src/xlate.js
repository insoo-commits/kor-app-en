/* core xlate v1.7 (RYU 2026-12-05; v1.1 server voice for 듣기, v1.2 reading of machine output, v1.3 C.log per machine call for stats, v1.4 C.say app clips first, v1.5 count a sentence after 3 s, v1.6 말하기 one recognizer, always ends, v1.7 words show while speaking). Translation page: Korean <-> the app's other language, made in SpeakWorld first and shared with PhasaKAO and JeyCampus
   (they copy this file unchanged; when ported, the master moves to kor-app src/core like the other core parts).
   Shows sentences the app already has (offline, native voice, link to the lesson) and a machine translation from the shared server
   (Cloudflare Pages Function /api/tr of SpeakWorld, Microsoft Translator; the key stays on the server). No app names, data or colours here:
   everything app-specific comes from XLATE.init(cfg):
     a, b      the two languages {code, name, tag, tts}: a = the language typed first (SpeakWorld: Korean; KAO/Jey: the learner's language)
     find(q, code)  -> [{t, rd, ko, id, where}] app sentences like the text q written in language code (t = study-language text, ko = Korean)
     spk(t, rd)     -> HTML of the app's own speaker button for an app sentence (native clip)
     go(id)         -> attributes of a button that opens that lesson (e.g. data-goto="1-03-05")
     voice     address of the voice server ("/api/tts"): 듣기 plays its mp3, the device voice only if it fails
     read(t, code)  -> Korean reading (한글 독음) of a machine translation into the study language, or "" (optional)
     api       server address ("/api/tr" or "https://speakworld.pages.dev/api/tr")
     open()    the app shows the page (its own render), then calls XLATE.mount(el)
     L         labels (Korean defaults below)
   Look: core xlate CSS (classes .xl-*), shared tokens only (--accent, --sheet, --line, --muted, --ink, --ts-*, --tzn). */
(function(){
  if (window.XLATE) return;
  var C = {}, st = {dir: 0, text: "", out: null, err: "", busy: false}, cache = {}, tmr = 0, seq = 0, root = null;
  var D = {title: "번역", lead: "앱에 있는 문장을 먼저 찾고, 없으면 기계 번역으로 바꿔 드려요.", swap: "방향 바꾸기", clear: "지우기", mic: "말하기",
    ph: "번역할 말을 쓰세요", wait: "번역 중…", empty: "번역이 여기에 나와요", mt: "기계 번역", back: "다시 {a}로:", listen: "듣기", copy: "복사", copied: "복사했어요",
    big: "크게 보여 주기", bigS: "크게", same: "앱에 있는 비슷한 문장", sameS: "원어민 음성으로 들을 수 있어요", n: "{n}개", none: "앱에 비슷한 문장이 없어요.",
    nokey: "기계 번역은 아직 준비 중이에요. 앱에 있는 문장만 보여요.", off: "인터넷에 연결되지 않아 앱에 있는 문장만 보여요.", fail: "번역 서버가 답하지 않아요. 잠시 뒤 다시 해 보세요.",
    show: "{b} · 현지 분께 보여 주세요", reply: "답 받기", close: "닫기", btn: "번역",
    note: "기계 번역은 틀릴 수 있어요. 병원·안전처럼 중요한 말은 위의 앱 문장을 쓰거나 현지 분께 한 번 더 확인하세요. 번역할 글은 번역 서버로 보내지고 저장되지 않아요."};
  var I = {tr: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 8 6 6"/><path d="m4 14 6-6 2-3"/><path d="M2 5h12"/><path d="M7 2h1"/><path d="m22 22-5-10-5 10"/><path d="M14 18h6"/></svg>',
    sw: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 4 3 8l4 4"/><path d="M3 8h18"/><path d="m17 20 4-4-4-4"/><path d="M21 16H3"/></svg>',
    spk: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 8.5a5 5 0 0 1 0 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    cp: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg>',
    big: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h6v6"/><path d="M9 21H3v-6"/><path d="M21 3l-7 7"/><path d="M3 21l7-7"/></svg>',
    mic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0"/><path d="M12 18v3"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5h.01"/></svg>'};
  var MAX = 300;
  function L(k, o){ var s = (C.L && C.L[k]) || D[k]; for (var x in o || {}) s = s.split("{" + x + "}").join(o[x]); return s; }
  function esc(s){ return String(s == null ? "" : s).replace(/[&<>"]/g, function(c){ return {"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]; }); }
  function src(){ return st.dir ? C.b : C.a; } function dst(){ return st.dir ? C.a : C.b; }
  function q(s){ return root && root.querySelector(s); }
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  function page(){
    var a = src(), b = dst();
    return '<section class="xl" aria-label="' + esc(L("title")) + '">' +
      '<div class="xl-head"><div><h2>' + I.tr + esc(L("title")) + '</h2><p>' + esc(L("lead")) + '</p></div>' +
      '<div class="xl-pair"><span class="xl-lang"><em>' + esc(a.tag) + '</em>' + esc(a.name) + '</span><button type="button" class="xl-swap" aria-label="' + esc(L("swap")) + '" title="' + esc(L("swap")) + '">' + I.sw + '</button><span class="xl-lang"><em>' + esc(b.tag) + '</em>' + esc(b.name) + '</span></div></div>' +
      '<div class="xl-grid"><div class="xl-card"><div class="xl-lab"><span>' + esc(a.name) + '</span><button type="button" class="xl-b ic gh xl-clr" aria-label="' + esc(L("clear")) + '">' + I.x + '</button></div>' +
      '<textarea class="xl-in" rows="3" maxlength="' + MAX + '" lang="' + esc(a.code) + '" placeholder="' + esc(L("ph")) + '"></textarea>' +
      '<div class="xl-foot"><span class="cnt"></span>' + (SR ? '<button type="button" class="xl-b gh xl-mic">' + I.mic + '<span>' + esc(L("mic")) + '</span></button>' : '') + '</div></div>' +
      '<div class="xl-card out" aria-live="polite"><div class="xl-lab"><span class="xl-ol"></span></div><div class="xl-o"></div><div class="xl-foot xl-acts"></div></div></div>' +
      '<div class="xl-from"></div>' +
      '<p class="xl-note">' + I.info + '<span>' + esc(L("note")) + '</span></p></section>';
  }
  function exact(t){ var f = function(s){ return String(s || "").toLowerCase().replace(/[\s.,!?¿¡。、，！？…"'“”‘’·-]/g, ""); }; var k = f(t); if (!k) return null;
    var r = (st.hits || []).filter(function(h){ return f(st.dir ? h.ko : h.t) === k || f(st.dir ? h.t : h.ko) === k; }); return r[0] || null; }
  function drawOut(){
    if (!root) return; var b = dst(), o = q(".xl-o"), acts = q(".xl-acts"), lab = q(".xl-ol"), t = st.text.trim();
    var hit = !st.dir && t ? exact(t) : null;   /* typed Korean that is exactly an app sentence: show the app's own text, reading and voice */
    var res = hit ? {t: hit.t, rd: hit.rd, app: hit} : st.out;
    if (res && !res.app && !res.rd && C.read && !st.dir) try{ res.rd = C.read(res.t, b.code) || ""; }catch(e){}   /* v1.2: Korean reading of a machine translation (app words, then spelling rules) */
    lab.textContent = b.name.toUpperCase() + (res && !res.app ? " · " + L("mt") : "");
    if (!t){ o.innerHTML = '<div class="xl-ph">' + esc(L("empty")) + '</div>'; acts.innerHTML = ""; return; }
    if (!res){ o.innerHTML = '<div class="xl-ph">' + esc(st.busy ? L("wait") : (st.err ? L(st.err) : L("empty"))) + '</div>'; acts.innerHTML = ""; return; }
    o.innerHTML = '<div class="t" lang="' + esc(b.code) + '">' + esc(res.t) + '</div>' + (res.rd ? '<div class="r">' + esc(res.rd) + '</div>' : '') +
      (res.back && !res.app ? '<div class="bk">' + esc(L("back", {a: src().name})) + ' <b>' + esc(res.back) + '</b></div>' : '');
    var say = res.app ? C.spk(res.app.t, res.app.rd).replace(/^<button /, '<button data-xl="1" ') : ((C.voice || window.speechSynthesis) && b.tts ? '<button type="button" class="xl-b xl-say">' + I.spk + '<span>' + esc(L("listen")) + '</span></button>' : '');
    if (res.app) say = '<span class="xl-appsay">' + say + '<span>' + esc(L("listen")) + '</span></span>';
    acts.innerHTML = say + '<button type="button" class="xl-b xl-cp">' + I.cp + '<span>' + esc(L("copy")) + '</span></button><button type="button" class="xl-b xl-bigb">' + I.big + '<span class="lg">' + esc(L("big")) + '</span><span class="sm">' + esc(L("bigS")) + '</span></button>';
    st.res = res;
  }
  function drawFrom(){
    var f = q(".xl-from"); if (!f) return; var h = st.hits || [];
    if (!st.text.trim()){ f.hidden = true; return; } f.hidden = false;
    f.innerHTML = '<div class="fh"><b>' + esc(L("same")) + '</b><span>' + (h.length ? esc(L("sameS")) + ' · ' + esc(L("n", {n: h.length})) : esc(L("none"))) + '</span></div>' +
      h.map(function(r){ return '<div class="xl-row">' + C.spk(r.t, r.rd) + '<div class="xl-tx"><div class="t1">' + esc(r.t) + '</div>' + (r.rd ? '<div class="rd">' + esc(r.rd) + '</div>' : '') + '<div class="ko">' + esc(r.ko) + '</div></div>' +
        '<button type="button" class="xl-go" ' + C.go(r.id) + '>' + esc(r.where || r.id) + ' <i aria-hidden="true">→</i></button></div>'; }).join("");
  }
  function count(){ var c = q(".cnt"); if (c) c.textContent = st.text.length + " / " + MAX; }
  /* v1.5 (RYU 2026-12-05: fixing a typo counted again): one count per sentence = a machine result that stays 3 s with the
     text unchanged, once per text per visit (C.log) */
  var logged = {}, ltmr = 0;
  function logLater(key, t, from, to, via){ if (!C.log) return; clearTimeout(ltmr);
    ltmr = setTimeout(function(){ if (logged[key] || st.text.trim() !== t || !root || !root.isConnected) return; logged[key] = 1; try{ C.log({from: from, to: to, n: t.length, via: via}); }catch(e){} }, 3000); }
  function run(){
    var t = st.text.trim(); st.out = null; st.err = ""; st.hits = t ? (C.find(t, src().code) || []).slice(0, 5) : [];
    drawFrom(); count();
    if (!t || (!st.dir && exact(t))){ st.busy = false; drawOut(); return; }
    var key = src().code + ">" + dst().code + ":" + t;
    if (cache[key]){ st.out = cache[key]; drawOut(); return; }
    if (!C.api){ st.err = "nokey"; drawOut(); return; }
    if (navigator.onLine === false){ st.err = "off"; drawOut(); return; }
    st.busy = true; drawOut(); var my = ++seq; var src0 = src().code, dst0 = dst().code;
    fetch(C.api, {method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify({text: t, from: src().code, to: dst().code, back: 1})})
      .then(function(r){ return r.json().catch(function(){ return {}; }).then(function(j){ j.status = r.status; return j; }); })
      .then(function(j){ /* v1.5: counted later by logLater (3 s on screen) */ if (j.t && my === seq) logLater(key, t, src0, dst0, j.via || "");
        if (my !== seq) return; st.busy = false;
        if (j.t){ st.out = cache[key] = {t: j.t, back: j.back || ""}; } else st.err = j.status === 503 ? "nokey" : "fail"; drawOut(); })
      .catch(function(){ if (my !== seq) return; st.busy = false; st.err = navigator.onLine === false ? "off" : "fail"; drawOut(); });
  }
  function later(){ clearTimeout(tmr); st.text = q(".xl-in").value; count(); tmr = setTimeout(run, 450); }
  /* v1.1: the server's voice first (C.voice, e.g. "/api/tts"; many devices have no Swahili/Khmer voice), then the device voice */
  var VA = null;
  function devVoice(t, code){ try{ var s = window.speechSynthesis; s.cancel(); var u = new SpeechSynthesisUtterance(t); u.lang = code; var v = s.getVoices().filter(function(v){ return v.lang.replace("_", "-").toLowerCase().indexOf(code.split("-")[0].toLowerCase()) === 0; })[0]; if (v) u.voice = v; s.speak(u); }catch(e){} }
  function tts(t, code){
    var L2 = dst(); /* v1.4: the app's own clips first (C.say returns true when it plays them) */ try{ if (C.say && C.say(t, L2.code)) return; }catch(e){}
    if (!C.voice){ devVoice(t, code); return; }
    try{ if (VA){ VA.pause(); } VA = new Audio(C.voice + (C.voice.indexOf("?") < 0 ? "?" : "&") + "l=" + encodeURIComponent(L2.code) + "&t=" + encodeURIComponent(t)); VA.setAttribute("playsinline", "");
      var a = VA, done = false, fb = function(){ if (done) return; done = true; devVoice(t, code); };
      a.onerror = fb; var p = a.play(); if (p && p.catch) p.catch(fb); }catch(e){ devVoice(t, code); }
  }
  function showBig(){
    var r = st.res; if (!r) return; var d = document.createElement("div"), b = dst();
    d.className = "xl-big"; d.setAttribute("role", "dialog");
    d.innerHTML = '<div class="top"><span>' + esc(L("show", {b: b.name})) + '</span><button type="button" class="xl-b ic gh xl-bx" aria-label="' + esc(L("close")) + '">' + I.x + '</button></div>' +
      '<div class="t" lang="' + esc(b.code) + '">' + esc(r.t) + '</div>' + (r.rd ? '<div class="r">' + esc(r.rd) + '</div>' : '') + '<div class="ko">' + esc(st.text.trim()) + '</div>' +
      '<div class="bot">' + (r.app ? '<span class="xl-appsay">' + C.spk(r.app.t, r.app.rd) + '<span>' + esc(L("listen")) + '</span></span>' : ((C.voice || window.speechSynthesis) && b.tts ? '<button type="button" class="xl-b xl-say">' + I.spk + '<span>' + esc(L("listen")) + '</span></button>' : '')) +
      '<button type="button" class="xl-b xl-rep">' + I.sw + '<span>' + esc(L("reply")) + '</span></button></div>';
    try{ var z = parseFloat(getComputedStyle(document.documentElement).zoom) || 1; if (z !== 1) d.style.zoom = String(1 / z); }catch(e){}
    d.addEventListener("click", function(e){ var t = e.target.closest("button"); if (!t) return;
      if (t.classList.contains("xl-bx")){ d.remove(); return; }
      if (t.classList.contains("xl-say")){ tts(r.t, dst().tts); return; }
      if (t.classList.contains("xl-rep")){ d.remove(); swap(true); } });
    (root.closest("#app") || document.body).appendChild(d);
  }
  function swap(clear){
    micOff();
    var o = st.res && st.res.t; st.dir = st.dir ? 0 : 1; st.text = clear ? "" : (o || st.text); st.out = null; st.res = null;
    root.innerHTML = page(); bind(); q(".xl-in").value = st.text; run(); if (clear) q(".xl-in").focus();
  }
  /* v1.6 (RYU 2026-12-05 "말하기 단추가 한 번 쓰면 꺼지지 않고 말도 못 받음"): one recognizer at a time. A press while listening stops it;
     every way it can end (result, error, no speech, end, 12 s watchdog) clears the button, and a new press always starts from a fresh one */
  var REC = null, RTM = 0;
  function micOff(btn){ clearTimeout(RTM); var r = REC; REC = null; if (r){ r.onresult = r.onerror = r.onend = null; try{ r.abort(); }catch(e){} } if (btn) btn.classList.remove("on"); var b = q(".xl-mic"); if (b) b.classList.remove("on"); }
  function mic(btn, inp){
    if (REC){ var r0 = REC; try{ r0.stop(); }catch(e){ micOff(btn); } RTM = setTimeout(function(){ micOff(btn); }, 1500); return; }
    var r; try{ r = new SR(); }catch(e){ return; } REC = r;
    /* v1.7 (RYU 2026-12-05 "폰은 느리거나 안 받아주는 느낌"): words show while speaking (interim results); the translation starts on the final text */
    var base = inp.value ? inp.value.replace(/\s+$/, "") + " " : "";
    r.lang = src().tts || src().code; r.interimResults = true; r.continuous = false; r.maxAlternatives = 1;
    r.onresult = function(ev){ var fin = "", tmp = ""; for (var i = 0; i < ev.results.length; i++){ var x = ev.results[i], t0 = x && x[0] ? x[0].transcript : ""; if (x.isFinal) fin += t0; else tmp += t0; }
      inp.value = (base + fin + tmp).slice(0, MAX); st.text = inp.value; count(); if (fin && !tmp){ base = inp.value.replace(/\s+$/, "") + " "; later(); } };
    r.onerror = function(){ if (REC === r) micOff(btn); };
    r.onend = function(){ if (REC === r){ micOff(btn); later(); } };
    btn.classList.add("on"); RTM = setTimeout(function(){ if (REC === r) micOff(btn); }, 12000);
    try{ r.start(); }catch(e){ micOff(btn); }
  }
  function bind(){
    var inp = q(".xl-in");
    inp.addEventListener("input", later);
    root.querySelector(".xl").addEventListener("click", function(e){
      var t = e.target.closest("button"); if (!t) return;
      if (t.classList.contains("xl-swap")){ swap(false); return; }
      if (t.classList.contains("xl-clr")){ inp.value = ""; later(); inp.focus(); return; }
      if (t.classList.contains("xl-say")){ tts(st.res.t, dst().tts); return; }
      if (t.classList.contains("xl-cp")){ try{ navigator.clipboard.writeText(st.res.t); }catch(x){} var s = t.querySelector("span"), o = s.textContent; s.textContent = L("copied"); setTimeout(function(){ s.textContent = o; }, 1400); return; }
      if (t.classList.contains("xl-bigb")){ showBig(); return; }
      if (t.classList.contains("xl-mic") && SR){ mic(t, inp); return; }
    });
  }
  window.XLATE = {
    init: function(cfg){ C = cfg || {}; },
    /* the page inside el; keeps what was typed when the app draws it again */
    mount: function(el){ micOff(); root = el; el.innerHTML = page(); bind(); q(".xl-in").value = st.text; count(); run(); },
    open: function(){ C.open && C.open(); },
    /* the 번역 button at the right end of the app's search box (RYU 2026-12-05: B) */
    button: function(box){ if (!box || box.querySelector(".xl-hbtn")) return; var b = document.createElement("button"); b.type = "button"; b.className = "xl-hbtn"; b.title = L("title");
      b.innerHTML = I.tr + '<span>' + esc(L("btn")) + '</span>'; b.addEventListener("click", function(e){ e.preventDefault(); e.stopPropagation(); C.open && C.open(); }); box.appendChild(b); box.classList.add("xl-has"); },
    /* the same as an icon beside the sticky bar's search icon */
    stickButton: function(after){ if (!after || after.parentNode.querySelector(".xl-sbtn")) return; var b = document.createElement("button"); b.type = "button"; b.className = "xl-sbtn"; b.setAttribute("aria-label", L("title")); b.title = L("title");
      b.innerHTML = I.tr; b.addEventListener("click", function(e){ e.stopPropagation(); C.open && C.open(); }); after.parentNode.insertBefore(b, after.nextSibling); },
    focus: function(){ var i = q(".xl-in"); if (i) try{ i.focus({preventScroll: true}); }catch(e){} }
  };
})();
