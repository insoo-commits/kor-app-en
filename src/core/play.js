/* core play v1.20 (from kor-app; copy, do not edit here). Shared by PhasaKAO and JeyCampus (PhasaLAO keeps its own player:
   it fills the pauses with silent clips so the lock screen keeps playing, and counts repeats in another way). Edit only this
   master, raise the version, then run  node tools/core-copy.js ../kor-app-en.
   Playback (RYU's rules; 2026-11-28 moved here unchanged from PhasaKAO app.js, JeyCampus had the same code):
   one 🔊 / a tapped card: that line over and over · bundle / all-bundle repeat (G / C) · word, dialogue and section repeat ·
   횟수 (S.rep) and speed (S.rate) · Enter = this line ∞ ·
   v1.2 (RYU 2026-11-30, as SpeakWorld v1.3.0): 횟수 1–5 or ∞ (S.rep "0"). One 🔊 / a tapped card plays the chosen count, then stops
   (∞ = until tapped again); the list plays (bundle, all, word, dialogue, section) take ∞ as 5 and go on. Every pause halved. ·
   v1.3 (RYU 2026-11-30, as SpeakWorld v1.3.6): a sentence started by a tap / click (or by its 🔊, or ← → to the line before / after)
   also comes to the middle of the visible space, the same place the list plays use · ← → line before / after · pause · lock-screen buttons.
   v1.6 (RYU 2026-12-03, as SpeakWorld v1.51.0): a new 횟수 works at once while playing, like the speed (the count is read
   again before every repeat, so the line now playing follows it too).
   v1.7 (RYU 2026-12-04, as SpeakWorld v1.51.1): after the iPhone mic (or a call, Siri) stops the sound, the player starts it again;
   if it cannot, it shows the resume button so one tap brings the sound back (no more playing on in silence).
   v1.8 (RYU 2026-12-05, iPhone: after a phone call no sound until the app was opened again): after such a break the next play
   started by a tap uses a new audio element (core vol v1.3 AVOL.fresh()), so the dead one is never used again.
   The app gives once:  const PL = makePlay({$, h, ico, T, S, IDX, byCode, AP, lg, ordParts, loadArea, areaOf, drawAll, save,
   snapLater, flipCard, log})  and takes the functions it uses from PL (P, playSingle, playBundle, stopPlay …).
   Kept in the app: the audio pack (AP), flipCard (the card look),
   lg = the meaning language's clip / voice code ("lo"; JeyCampus: the chosen explanation language).
   Per-app value from window.APPCFG.play (app-config.js): title = the lock-screen title. 
   v1.9 (RYU 2026-12-06, as SpeakWorld v1.94): while a Korean clip plays, a soft highlighter glow follows the part being read in
   the Korean text (.k) of the playing line (.now): the clip is decoded once to find where the voice is, and the voiced time is spread
   over the letters. Colour only (CSS background with --kx/--ky/--ka, core design §76), the letters never move. 
   v1.10 (RYU 2026-12-06, as SpeakWorld v1.96.0): the glow moves word by word (words = spaces; punctuation joins the word before):
   it sits on the middle of the word being read and slides to the next one in about 0.15 s (ease); --kw = half the word width.
   v1.11 (RYU 2026-12-08, as SpeakWorld v1.111.0): a line tapped during a list play (묶음 · 연속 · 단어 반복 · 대화 · 묶음 반복) is
   repeated the chosen count there (∞ = until tapped again) and the list goes on from the next line; ← → move that repeat to the
   line before / after; tapping the held line again lets the list go on at once. The word's own head line plays like a sentence
   (the app no longer turns a head tap into 단어 반복).
   v1.12 (RYU 2026-12-09, JeyCampus voice commands "시작" = SpeakWorld v1.117.3): playBundle(chain, from) — the first round starts at the
   line / card "from" (an element of the list) instead of the first one; later rounds start at the top as before.
   v1.20 (RYU 2026-12-22): optional A.onMark(el), called just before a line is marked as playing; when it says true (JeyCampus: the recorder box
   above was closed, so the page changed) the line is put at its height again. Apps without it work as before.
   v1.19 (RYU 2026-12-22, with APPCFG.play.top only): the playing block also goes to its height on ▶ again after a pause, on coming back to the app,
   and when a smooth scroll got lost (looked at again up to 1.8 s and at each new round of one line), never after the page was moved by hand.
   v1.18 (RYU 2026-12-22, = SpeakWorld v1.226.0): PL.here() = the block ▶ Lesson / ▶▶ All start from (playing now, played last, or on
   screen; see below). The app passes it: playBundle(chain, PL.here()). A dialogue line may be "from" too: the first round then goes
   through the rest of the dialogue; later rounds are the usual list. Apps that do not pass it start at the first line as before.
   v1.17 (RYU 2026-12-22, = SpeakWorld v1.224.0): with APPCFG.play.top = true the TOP EDGE of the playing block always sits at the same
   height (startY below), whatever the block's height; apps without it keep the "about 1/3" rule of v1.4.
   v1.16 (RYU 2026-12-17, = SpeakWorld v1.208.0): → on the last line goes back to the first (one-line repeat, and a held line in a list play)
   v1.15 (RYU 2026-12-17, JeyCampus 종합정리 = SpeakWorld v1.199.0/v1.201.0): optional A.chainNext(code) — when it gives a code, 연속 goes there next
   (JeyCampus: from a group review to the next group review, which the normal chain skips as "info"); ← → while one line repeats also step
   through visible group-review key sentences (.rvs[data-say]). Apps without them work as before. */
window.makePlay = function(A){
  const C = (window.APPCFG && window.APPCFG.play) || {}, LG = A.lg;
  const {$, h, ico, T, S, IDX, byCode, AP, ordParts, loadArea, areaOf, drawAll, save, snapLater, flipCard} = A, ST = {log: A.log};
  const synth = window.speechSynthesis || null;
  let koVoice = null, loVoice = null;
  const P = {tok: 0, mode: "", paused: false, round: 1, nav: false};
  function markMode(){ const c = document.getElementById("ctlrep"); if (c) c.dataset.on = P.mode; }   // bar repeat button shown in reverse while it plays (v1.94)
  function pickVoice(){
    if (!synth) return;
    const all = synth.getVoices(), vs = all.filter(v => /^ko/i.test(v.lang));
    koVoice = vs.find(v => /Google|Yuna|SunHi|InJoon|Natural/i.test(v.name)) || vs[0] || null;
    loVoice = all.find(v => new RegExp("^" + LG, "i").test(v.lang)) || null;
    $("voiceNote").textContent = all.length && !koVoice && !window.AUDIO_INDEX ? T.noVoice : "";
  }
  if (synth){ pickVoice(); try { synth.addEventListener("voiceschanged", pickVoice); } catch (e) {} } else if (!window.AUDIO_INDEX) $("voiceNote").textContent = T.noVoice;
  let AEL = null;
  const hasClip = (lang, text) => AP.has(clipKey(lang === "lo" ? LG : lang, lang === "lo" ? cleanLo(text) : cleanKo(text)));   // "lo" = the meaning language (LG)
  /* a ready-made clip when there is one, the device's voice otherwise */
  /* v1.9 highlighter glow (see the note at the top) */
  const KENV = {}; let KCTX = null, KGEN = 0;
  const KSEG = (() => { try { return new Intl.Segmenter(undefined, {granularity: "grapheme"}); } catch (e) { return null; } })();
  function kenv(key, url){ if (KENV[key]) return KENV[key];
    KENV[key] = fetch(url).then(r => r.arrayBuffer()).then(b => new Promise((ok, no) => { if (!KCTX){ const C = window.OfflineAudioContext || window.webkitOfflineAudioContext; KCTX = new C(1, 1, 24000); } const pr = KCTX.decodeAudioData(b, ok, no); if (pr && pr.then) pr.then(ok, no); })).then(ab => {
      const d = ab.getChannelData(0), fl = Math.round(ab.sampleRate * .01), n = Math.floor(d.length / fl), e = new Float32Array(n); let mx = 0;
      for (let i = 0; i < n; i++){ let s2 = 0; for (let j = i * fl, J = j + fl; j < J; j++) s2 += d[j] * d[j]; e[i] = Math.sqrt(s2 / fl); if (e[i] > mx) mx = e[i]; }
      const v = new Uint8Array(n); for (let i = 0; i < n; i++) v[i] = e[i] > mx * .1 ? 1 : 0;
      for (let i = 0; i < n;){ if (v[i]){ i++; continue; } let j = i; while (j < n && !v[j]) j++; if (i > 0 && j < n && j - i < 9) for (let q = i; q < j; q++) v[q] = 1; i = j; }   // gaps under 90 ms count as voice
      const cum = new Float32Array(n + 1); for (let i = 0; i < n; i++) cum[i + 1] = cum[i] + v[i]; return {cum, tot: cum[n] || 1, n};
    }).catch(() => null);
    return KENV[key]; }
  function karaEl(){ const n = document.querySelector(".now"); return n ? (n.classList.contains("k") ? n : n.querySelector(".k")) : null; }
  function karaMap(t){ if (t._km && t._kmt === t.textContent) return t._km; const g = [], W = []; let tot = 0, cur = null; const w = document.createTreeWalker(t, NodeFilter.SHOW_TEXT);
    for (let nd; (nd = w.nextNode());){ const s = nd.nodeValue, parts = KSEG ? [...KSEG.segment(s)].map(x => [x.index, x.segment]) : [...s].map((c, i) => [i, c]);
      for (const [i, c] of parts){ const sp = /^\s+$/.test(c), pu = /^[\p{P}\p{S}]+$/u.test(c), wt = sp ? .35 : pu ? .15 : 1, q = {nd, i, l: c.length, a: tot, b: tot + wt}; g.push(q);
        if (sp) cur = null; else if (!cur){ cur = {s: q, e: q, a: q.a}; W.push(cur); } else cur.e = q;
        tot += wt; } }
    for (let k = 0; k < W.length; k++) W[k].b2 = k + 1 < W.length ? W[k + 1].a : tot;   // the space after a word counts as its time
    t._km = {g, W, tot: tot || 1}; t._kmt = t.textContent; return t._km; }
  function karaOff(t){ if (!t) return; t.classList.remove("kara"); t.style.removeProperty("--kx"); t.style.removeProperty("--ky"); t.style.removeProperty("--ka"); t.style.removeProperty("--kw"); }
  function kara(key, url, a, alive){ const gen = ++KGEN; document.querySelectorAll(".kara").forEach(karaOff);
    let env = null, x = null, y = null, kw = 0, mv = null, al = 0, last = null; kenv(key, url).then(r => { env = r; }); const rng = document.createRange();
    const step = () => { if (gen !== KGEN){ if (last && last !== karaEl()) karaOff(last); return; }
      const t = karaEl(); if (last && last !== t) karaOff(last); last = t;
      if (!alive() || a.ended){ karaOff(t); return; }
      if (t && a.duration){ const ct = a.currentTime; let p;
        if (env){ const f = Math.min(env.n, Math.max(0, Math.floor(ct * 100))); p = env.cum[f] / env.tot; } else p = Math.min(1, Math.max(0, (ct - .22) / Math.max(.3, a.duration - .95)));
        al += ((p > 0 && p < 1 && !a.paused ? 1 : 0) - al) * .18;
        const m = karaMap(t), pos = p * m.tot, wd = m.W.find(q => q.b2 > pos) || m.W[m.W.length - 1];
          if (wd){ try { rng.setStart(wd.s.nd, wd.s.i); rng.setEnd(wd.e.nd, wd.e.i + wd.e.l);
            const rs = rng.getClientRects(), r = rs[0] || rng.getBoundingClientRect(), tr = t.getBoundingClientRect(), sc = t.offsetWidth && tr.width ? t.offsetWidth / tr.width : 1;
            let L = r.left, R = r.right; for (const q of rs) if (Math.abs(q.top - r.top) < 2){ L = Math.min(L, q.left); R = Math.max(R, q.right); }
            const tx = ((L + R) / 2 - tr.left) * sc, ty = (r.top + r.height / 2 - tr.top) * sc, tw = (R - L) * sc, now = performance.now();
            if (x === null){ x = tx; y = ty; kw = tw; mv = null; } else if (!mv || mv.w !== wd) mv = {w: wd, t0: now, x0: x, y0: y, w0: kw};
            if (mv){ const u = Math.min(1, (now - mv.t0) / 150), e = u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2; x = mv.x0 + (tx - mv.x0) * e; y = mv.y0 + (ty - mv.y0) * e; kw = mv.w0 + (tw - mv.w0) * e; }
            t.classList.add("kara"); t.style.setProperty("--kx", x.toFixed(1) + "px"); t.style.setProperty("--ky", y.toFixed(1) + "px"); t.style.setProperty("--kw", (kw / 2).toFixed(1) + "px"); t.style.setProperty("--ka", al.toFixed(3)); } catch (e) {} } }
      requestAnimationFrame(step); };
    requestAnimationFrame(step); }
  function speakOne(text, lao, male){   // male: TOPIK listening lines of 남자 (own clips "km", RYU 2026-11-21)
    return new Promise(res => {
      const t = lao ? cleanLo(text) : cleanKo(text);
      if (!t) return res();
      let fin = false; const end = () => { if (!fin){ fin = true; CLIP = false; if (CUR_END === end) CUR_END = null; res(); } };
      CUR_END = end;   // quiet() ends the piece at once, so a pause does not leave it hanging until the safety timer (RYU 2026-11-16 resume bug)
      const tts = () => { CLIP = false;
        if (!synth || (lao && !loVoice)) return end();
        const u = new SpeechSynthesisUtterance(t);
        if (lao){ u.lang = loVoice.lang; u.voice = loVoice; } else { u.lang = "ko-KR"; if (koVoice) u.voice = koVoice; }
        u.rate = +S.rate || 1; u.onend = end; u.onerror = end; setTimeout(end, 4000 + t.length * 450);
        try { synth.speak(u); } catch (e) { end(); }
      };
      const key = clipKey(lao ? LG : male ? "km" : "ko", t);
      if (!AP.has(key)) return tts();
      const go = url => {
        if (fin) return; if (!url) return tts();
        try {
          AEL.onended = end; AEL.onerror = () => { if (!fin) tts(); };
          AEL.src = url; AEL.playbackRate = +S.rate || 1; CLIP = true;
          const pr = AEL.play(); if (pr && pr.catch) pr.catch(() => { if (!fin) tts(); });
          if (!lao) kara(key, url, AEL, () => !fin);
          setTimeout(end, 8000 + t.length * 600);
        } catch (e) { tts(); }
      };
      if (AEL && window.AVOL && AVOL.fresh && AVOL.fresh()){ try { AEL.onended = AEL.onerror = null; AEL.pause(); AEL.removeAttribute("src"); AEL.load(); } catch (e) {} AEL = null; }   // v1.8
      if (!AEL){ AEL = new Audio(); AEL.setAttribute("playsinline", ""); }
      const now = AP.now(key);
      if (now) return go(now);
      /* the lesson's pack is not in memory yet: start the player now, while this is still the tap (iPhone allows sound only then), then play when it arrives */
      try { AEL.onended = AEL.onerror = null; AEL.src = SILENT; const pr = AEL.play(); if (pr && pr.catch) pr.catch(() => {}); } catch (e) {}
      AP.url(key).then(go, () => go(null));
    });
  }
  let CUR_END = null, CLIP = false;
  /* v1.7: every second while a clip plays: stopped half-way by the system (not ended), or the volume route (core vol) stopped →
     wake it and play on; if it does not start within about 2 s, pause so the resume button shows */
  { let bad = 0; setInterval(() => {
      if (!P.mode || P.paused || document.hidden || !AEL || !CLIP){ bad = 0; return; }
      const stuck = AEL.paused && !AEL.ended && !!AEL.src, ok = !window.AVOL || !AVOL.ok || AVOL.ok();
      if (!stuck && ok){ bad = 0; return; }
      if (++bad === 2){ try { if (window.AVOL && AVOL.hurt) AVOL.hurt(); if (window.AVOL && AVOL.wake) AVOL.wake(); } catch (e) {} if (stuck) try { const pr = AEL.play(); if (pr && pr.catch) pr.catch(() => {}); } catch (e) {} }
      else if (bad >= 4){ bad = 0; togglePause(); }
    }, 1000); }
  const SILENT = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=";
  function quiet(){ if (synth) try { synth.cancel(); } catch (e) {} if (AEL) try { AEL.onended = AEL.onerror = null; AEL.pause(); } catch (e) {} const f = CUR_END; CUR_END = null; if (f) f(); }
  const gap = ms => new Promise(r => setTimeout(r, ms));
  const repN = one => +S.rep || (one ? Infinity : 5);   // v1.2: "0" = ∞ (one line: no end; a list: 5 times)
  const cnt = (k, n) => n === Infinity ? "∞ · " + k : k + "/" + n;
  /* keep the playing line in view. v1.4 (RYU 2026-12-03, as SpeakWorld v1.44.0): the playing line sits about 1/3 from the top of the
     space between the bottom of the sticky menu bar and the top of the player bar (was: the middle); a tall line shows its top just
     under the menu bar. Word cards (.wcards): when the whole word list fits on one screen it is only kept fully in view, never moved
     for each word; v1.5 (RYU 2026-12-03, as SpeakWorld v1.45.1): a longer list moves only when the playing / tapped word is
     (partly) off screen. (play v1.1 had it centred.) */
  let STH = 0;
  /* v1.17: 15% from the top on phone and upright tablet, 18% on PC and sideways tablet, at least 28px under the sticky menu bar
     (measured even while the bar is still hidden, so the first line lands at the same place too) */
  function stickH(){ const k = $("stick"); if (!k) return 0; const hid = k.hidden; if (hid && STH) return STH; if (hid) k.hidden = false;
    const b = Math.max(0, k.getBoundingClientRect().bottom); if (hid) k.hidden = true; if (b) STH = b; return STH; }
  function startY(){ const vh = document.documentElement.clientHeight || innerHeight; return Math.round(Math.max(vh * (innerWidth > vh ? .18 : .15), stickH() + 28)); }
  function follow(el){
    if (C.top && !(el.closest && el.closest(".wcards"))){ const b = el.closest(".rvw .rr") || el, d = b.getBoundingClientRect().top - startY();   // 종합정리: the whole tinted row
      if (Math.abs(d) > 2) window.scrollBy({top: d, behavior: "smooth"}); return; }
    const r = el.getBoundingClientRect(), pl = $("player"), ph = pl && !pl.hidden ? pl.getBoundingClientRect().height + 16 : 0, H = innerHeight - ph;
    const sk = $("stick"); let t0 = 0; if (sk && !sk.hidden){ t0 = Math.max(0, sk.getBoundingClientRect().bottom); if (t0) STH = t0; }
    const go = d => { if (Math.abs(d) > 12) window.scrollBy({top: d, behavior: "smooth"}); };
    const wl = el.closest && el.closest(".wcards");
    if (wl){ const w = wl.getBoundingClientRect(), tw = t0 || STH; if (w.height <= H - tw - 16){ go(w.top < tw + 8 ? w.top - tw - 8 : w.bottom > H - 8 ? w.bottom - H + 8 : 0); return; }
      if (r.top >= t0 + 4 && r.bottom <= H - 4) return; if (C.top){ go(r.top - startY()); return; } }   // v1.5: a longer word list moves only when the word is (partly) off screen
    if (!t0 && STH && r.top + r.height / 2 > H / 3) t0 = STH;   // the menu bar shows once the page moves down: leave room for it
    let d = r.top + r.height / 2 - (t0 + (H - t0) / 3); if (r.top - d < t0 + 8) d = r.top - t0 - 8;
    go(d);
  }
  /* v1.3: the player bar shows a moment after the tap, so place the line once now and once more when the bar is there */
  /* v1.19: HAND = last time the reader moved the page by hand, PT0 = last time a playing block was placed */
  let HAND = 0, PT0 = 0;
  if (C.top){ ["touchmove", "wheel"].forEach(n => addEventListener(n, () => { HAND = Date.now(); }, {passive: true, capture: true}));
    document.addEventListener("visibilitychange", () => { if (!document.hidden) setTimeout(placeNow, 300); }); }
  function placeNow(){ if (!C.top || !P.mode || P.paused) return; const el = document.querySelector("#view .now"); if (el) ctrSoon(el); }
  function placeAgain(el){ if (C.top && PT0 && HAND < PT0 && el.isConnected && el.classList.contains("now")) follow(el); }
  function ctrSoon(el){
    if (C.top){ const t = PT0 = Date.now(); requestAnimationFrame(() => { if (el.isConnected) follow(el); });
      [400, 1000, 1800].forEach(ms => setTimeout(() => { if (PT0 === t && HAND < t) placeAgain(el); }, ms)); return; }
    requestAnimationFrame(() => { if (el.isConnected) follow(el); }); setTimeout(() => { if (el.isConnected && el.classList.contains("now")) follow(el); }, 400); }
  function mark(el){
    const moved = !!(el && A.onMark && A.onMark(el));
    document.querySelectorAll(".now").forEach(x => x.classList.remove("now"));
    document.querySelectorAll(".kara").forEach(k => { if (!el || !el.contains(k)) karaOff(k); });
    if (el && el.isConnected){ P.last = el; el.classList.add("now"); if (P.mode !== "single") follow(el); if (moved) ctrSoon(el); }
  }
  function showPlayer(text){
    $("player").hidden = !P.mode;
    const t = text || "", m = t.match(/^(🔊|🔁)\s*/);
    /* lesson number right after the speaker mark (RYU 2026-11-16, v1.74) */
    const on = t && byCode.has(S.code) ? "[" + ordParts(S.code).join("") + "] " : "";
    $("pt").replaceChildren(...(m ? [ico(m[1] === "🔊" ? "spk" : "rep"), on + t.slice(m[0].length)] : [on + t]));
    $("ppause").replaceChildren(ico(P.paused ? "play" : "pause"), h("span", {class: "bt"}, P.paused ? T.resume : T.pause));   // same kind of mark on all three (RYU 2026-11-16)
    msSync(on + t.replace(/^(🔊|🔁)\s*/, ""));
  }
  /* phone lock screen / headset buttons: pause, resume, stop, next and previous line (like lao-app, RYU 2026-11-18, v1.80) */
  function msSync(title){
    const ms = navigator.mediaSession; if (!ms) return;
    try {
      if (!P.mode){ ms.playbackState = "none"; ms.metadata = null; return; }
      if (window.MediaMetadata) ms.metadata = new MediaMetadata({title: title || C.title, artist: C.title, album: (IDX[byCode.get(S.code)] || [])[1] || ""});
      ms.playbackState = P.paused ? "paused" : "playing";
      if (!msSync.done){ msSync.done = true;
        ms.setActionHandler("pause", () => { if (P.mode && !P.paused) togglePause(); });
        ms.setActionHandler("play", () => { if (P.mode && P.paused) togglePause(); });
        try { ms.setActionHandler("stop", () => stopPlay()); } catch (e) {}
        const jump = d => skipBy(d);
        try { ms.setActionHandler("nexttrack", () => jump(1)); } catch (e) {}
        try { ms.setActionHandler("previoustrack", () => jump(-1)); } catch (e) {}
      }
    } catch (e) {}
  }
  /* previous / next line during a repeat (lock screen, ← →); a single 🔊 loop has nothing to move to */
  function skipBy(d){ if (!P.mode) return;
    /* v2.86 (RYU): while one line repeats (🔊 or a tap), ← → move to the line before / after and repeat that one */
    if (P.mode === "single"){ const cur = document.querySelector("#view .now"); if (!cur) return;
      const all = [...document.querySelectorAll("#view .line[data-say], #view .wcard[data-say], #view .rvs[data-say]")].filter(x => x === cur || !x.classList.contains("rvs") || x.offsetParent), i = all.indexOf(cur), nx = all[i + d] || (d > 0 ? all[0] : null);   // v1.16 (RYU 2026-12-17): → on the last line goes back to the first (v1.15: .rvs)
      if (i < 0 || !nx) return; if (nx.classList.contains("wcard")) playCard(nx); else playSingle(nx); return; }
    P.hold = false; P.skip = d; if (P.paused) togglePause(); quiet(); }
  /* v1.11: where a list play goes after a stop: P.jumpEl (a tapped line) or P.skip lines on; a held line (P.tap) follows the arrows */
  function moveI(q, i){ const d = P.skip, at = x => x && (x.el || x); P.skip = 0;
    if (P.jumpEl){ const j = q.findIndex(x => at(x) === P.jumpEl); P.jumpEl = null; if (j >= 0) return j - 1; }
    let ni = Math.max(-1, i + d - 1); if (P.tap && d > 0 && ni + 1 >= q.length) ni = -1;   // v1.16: a held line on the last one → back to the first
    if (P.tap){ P.tap = at(q[ni + 1]) || null; markTap(); } return ni; }
  function markTap(){ document.querySelectorAll("#view .tapheld").forEach(e => e.classList.remove("tapheld")); if (P.tap) P.tap.classList.add("tapheld"); }
  async function hold(tok){ while (P.paused && tok === P.tok) await gap(150); return tok === P.tok; }
  /* says one piece; if paused in the middle, says it again after resuming */
  /* v1.13 RYU 2026-12-09 (voice commands: after a long sentence repeated many times "제이야" needed several calls): when the app sets
     window.APP_XGAP(ms of the line just said), that many ms are added between repeats of the same line (JeyCampus: only while voice commands are on) */
  const xg = () => { try { return window.APP_XGAP ? Math.max(0, +window.APP_XGAP(P.lastDur || 0) || 0) : 0; } catch (e) { return 0; } };
  async function sayT(tok, text, lao, male){ const t0 = Date.now(), r = await say(tok, text, lao, male); P.lastDur = Date.now() - t0; return r; }
  async function say(tok, text, lao, male){
    for (;;){
      if (!(await hold(tok))) return false;
      if (P.skip) return false;   // v1.11: a tap / ← → during a pause between lines moves at once
      await speakOne(text, lao, male);
      if (tok !== P.tok || P.skip) return false;
      if (!P.paused) return true;
    }
  }
  async function sayItem(tok, it, label, noLo){
    mark(it.el);
    
    showPlayer(label + " · " + it.ko);
    let st = 0; const face = () => { if (it.card) flipCard(it.card, st++ % 2 === 1); };   // word cards: odd plays Korean side, even plays Lao side (RYU 2026-11-16)
    /* Korean as many times as the count box says, with Lao once right after the first Korean (RYU 2026-11-19, v2.14) */
    const withLo = !noLo && S.sayLo !== false && it.lo && (loVoice || hasClip("lo", it.lo));   // K turns the Lao voice off (v2.25)
    P.held = false;
    const rn = () => repN(P.tap === it.el);   // v1.11: a tapped line counts like a single play (∞ = until tapped again)
    for (let k = 0; k < rn() || P.hold; k++){   // v1.6: S.rep read again each time
      const n = rn(); if (P.hold) P.held = true;
      showPlayer(label + " · " + (P.hold ? "∞ " + (k + 1) : cnt(k + 1, n)) + " · " + it.ko);   // Enter: this item over and over (∞) until Enter again (RYU 2026-11-20, v2.23)
      face(); if (!(await sayT(tok, it.ko, false, it.male))) return false; await gap(k === 0 && withLo ? 150 : 125 + xg());   // the same line again: short pause (v2.25; halved v1.2)
      if (k === 0 && withLo){ face(); if (!(await say(tok, it.lo, true))) return false; await gap(150); }
    }
    if (it.card) flipCard(it.card, false);
    if (P.tap === it.el){ P.tap = null; markTap(); }   // v1.11: the tapped line's count is done, the list goes on
    await gap(125);
    return tok === P.tok;
  }
  /* bundle / all-bundle repeat: everything above the dialogue (the dialogue has its own repeat button) */
  const queue = () => { const lis = document.querySelector("#view .dlg.lis");   // 듣기연습: the bundle button plays the text itself (v2.45)
    return [...document.querySelectorAll(lis ? "#view .dlg.lis [data-say]" : "#view [data-say]")].filter(el => lis || !el.closest(".dlg")).map(el => ({el, ko: el.dataset.say, lo: el.dataset.lo || "", head: el.dataset.head === "1", male: el.dataset.m === "1"})); };
  const cardQ = () => [...document.querySelectorAll("#view .wcard")].map(c => ({el: c, card: c, ko: c.dataset.say, lo: c.dataset.lo || ""}));
  /* the list with the dialogue's own lines after it (they are not part of 묶음 재생, but the reader may be there) */
  const queueDlg = () => { const q = queue(); return document.querySelector("#view .dlg.lis") ? q : q.concat([...document.querySelectorAll("#view .dlg [data-say]")].map(el => ({el, ko: el.dataset.say, lo: b_lis(el), male: el.dataset.m === "1"}))); };
  /* v1.18: 1) the block playing or paused now, while on screen, 2) the block played last, while it still sits where it was played (word
     cards, page end: while in view), 3) the first block that starts on screen, else the one cut at the top, 4) between blocks: the next one
     on screen, else the last one above; at the page top = the first block */
  function here(){ const cards = S.mode === "cards", els = (cards ? cardQ() : queueDlg()).map(x => x.el), sk = $("stick"), T0 = sk && !sk.hidden ? Math.max(0, sk.getBoundingClientRect().bottom) : 0, H = innerHeight;
    const rs = els.map(e => { const x = e.offsetParent ? e : e.closest(".rvw .rr"); return x && x.offsetParent ? x.getBoundingClientRect() : null; });
    const at = f => rs.findIndex(r => r && f(r)), seen = r => r && r.bottom > T0 + 24 && r.top < H - 60;
    let j = els.indexOf(P.mode ? document.querySelector("#view .now") : P.last); const r = rs[j];
    if (j >= 0 && seen(r) && (P.mode || cards || (r.top >= T0 - 8 && r.top <= startY() + H * .1) || scrollY + H >= document.documentElement.scrollHeight - 4)) return els[j];
    j = at(r => r.top >= T0 - 8 && r.top < H * .75); if (j < 0) j = at(r => r.bottom > T0 + 24 && r.top < H * .75); if (j < 0) j = at(r => r.top >= T0 && r.top < H - 60);
    if (j < 0) rs.forEach((r, i) => { if (r && r.bottom <= T0 + 24) j = i; });
    return els[Math.max(0, j)] || null; }
  async function playSingle(el){
    /* v1.11: during a list play a tapped line of that list is held there (the list stays alive) */
    if (P.mode && P.mode !== "single" && P.q && P.q.some(x => (x.el || x) === el)){
      if (P.tap === el){ P.tap = null; P.skip = 1; } else { P.tap = el; P.jumpEl = el; P.skip = 1; }
      markTap(); if (P.paused) togglePause(); quiet(); if (el.classList.contains("line") || (C.top && el.classList.contains("rvs"))) ctrSoon(el); return; }
    if (P.mode === "single" && el.classList.contains("now")) return stopPlay();
    stopPlay();
    const tok = ++P.tok; P.mode = "single"; markMode(); P.paused = false;
    mark(el);
    if (el.classList.contains("line") || (C.top && el.classList.contains("rvs"))) ctrSoon(el);   // v1.3
    const ko = el.dataset.say, lo = el.dataset.lo || "", male = el.dataset.m === "1";
    const withLo = S.sayLo !== false && lo && (loVoice || hasClip("lo", lo));   // word or sentence: Korean, Lao once, then Korean over and over (RYU 2026-11-16)   // a headword: Korean, Lao, then Korean over and over
    for (let k = 1, n = repN(true); tok === P.tok && k <= (n = repN(true)); k++){   // v1.6: S.rep read again each time
      if (k > 1) placeAgain(el);
      showPlayer("🔊 " + cnt(k, n) + " · " + ko);
      if (!(await sayT(tok, ko, false, male))) return;
      if (withLo && k === 1){ await gap(150); if (!(await say(tok, lo, true))) return; }
      if (k < repN(true)) await gap(250 + xg());
    }
    if (tok === P.tok) stopPlay();   // v1.2: the chosen count is done
  }
  async function playBundle(chain, from){ ST.log("play", S.code, chain ? "all" : "lesson");   // usage statistics (src/stats.js, v2.68)
    if (P.mode === (chain ? "chain" : "bundle")) return stopPlay();   // same button again stops it (RYU 2026-11-19, v2.15)
    stopPlay();
    const tok = ++P.tok; P.mode = chain ? "chain" : "bundle"; markMode(); P.paused = false; P.round = 1;
    /* in the word-card tab the same two buttons go card by card, showing each card with its meaning (RYU 2026-11-16, v1.67) */
    const cards = S.mode === "cards";
    for (;;){
      let q = cards ? cardQ() : queue(); if (from && !cards && !q.some(x => x.el === from)){ const d = queueDlg(); if (d.some(x => x.el === from)) q = d; }   // v1.18: from a dialogue line
      if (!q.length && !chain) return stopPlay();
      P.q = q;
      let i0 = 0; if (from){ i0 = Math.max(0, q.findIndex(x => x.el === from)); if (C.top && i0 > 0) ctrSoon(from); from = null; }   // v1.12
      for (let i = i0; i < q.length; i++){
        const label = chain ? "🔁 " + (i + 1) + "/" + q.length : "🔁 " + (i + 1) + "/" + q.length + " · ↻" + P.round;
        if (!(await sayItem(tok, q[i], label))){
          /* lock-screen next / previous: jump within the lesson (v1.80) */
          if (tok === P.tok && P.skip){ i = moveI(q, i); if (cards) document.querySelectorAll(".wcard.back").forEach(c => c.classList.remove("back")); continue; }
          return;
        }
      }
      if (chain){
        let next = A.chainNext ? A.chainNext(S.code) : null;   // v1.15
        if (!next){ let ni = byCode.get(S.code); do ni = (ni + 1) % IDX.length; while (IDX[ni][3] === "info"); next = IDX[ni][0]; }   // info pages skipped
        P.nav = true; S.code = next; S.mode = cards ? "cards" : "learn";
        try { await loadArea(areaOf(next)); } catch (e) { P.nav = false; return stopPlay(); }
        if (tok !== P.tok){ P.nav = false; return; }
        if (location.hash === "#" + next){ P.nav = false; save(); drawAll(); } else { location.hash = next; await gap(60); }
        window.scrollTo(0, 0);
      } else P.round++;
      await gap(200);
      if (tok !== P.tok) return;
    }
  }
  /* word repeat: the word and its example sentences, each played the way the bundle repeat plays it (same 횟수), round and round until stopped */
  async function playWord(box){
    if (P.mode === "word" && P.box === box) return stopPlay();
    stopPlay();
    const tok = ++P.tok; P.mode = "word"; markMode(); P.box = box; P.paused = false; P.round = 1;
    box.classList.add("playing");
    for (;;){
      const q = [...box.querySelectorAll("[data-say]")].map(el => ({el, ko: el.dataset.say, lo: el.dataset.lo || "", head: el.dataset.head === "1"})); P.q = q;
      for (let i = 0; i < q.length; i++) if (!(await sayItem(tok, q[i], "🔁 " + (i + 1) + "/" + q.length + " · ↻" + P.round, P.round > 1))){
        if (tok === P.tok && P.skip){ i = moveI(q, i); continue; }
        box.classList.remove("playing"); return; }
      P.round++; await gap(200);
      if (tok !== P.tok){ box.classList.remove("playing"); return; }
    }
  }
  /* dialogue repeat: each dialogue line S.rep times, in order, round and round until stopped */
  const b_lis = el => el.closest(".dlg.lis") ? el.dataset.lo || "" : "";   // 듣기연습 lines say their Lao too (K turns it off)
  async function playDialogue(box){
    if (P.mode === "dialog") return stopPlay();
    stopPlay();
    const tok = ++P.tok; P.mode = "dialog"; markMode(); P.paused = false; P.round = 1;
    for (;;){
      const q = [...box.querySelectorAll("[data-say]")]; P.q = q;
      if (!q.length) return stopPlay();
      for (let i = 0; i < q.length; i++){
        if (!(await sayItem(tok, {el: q[i], ko: q[i].dataset.say, lo: b_lis(q[i]), male: q[i].dataset.m === "1"}, "🔊 " + (i + 1) + "/" + q.length + " · ↻" + P.round))){
          if (tok === P.tok && P.skip){ i = moveI(q, i); continue; } return; }
        await gap(175);
      }
      P.round++; await gap(450);
      if (tok !== P.tok) return;
    }
  }
  /* section repeat (word and expression sections), RYU 2026-11-14: for each word in turn, the word in Korean, its Lao
     meaning, then the word in Korean as many times as 횟수 says; after that each of its example sentences in Korean
     that many times; then the next word. Round and round until stopped; the same button stops it */
  async function playSents(box){
    if (P.mode === "sents" && P.box === box) return stopPlay();
    stopPlay();
    const tok = ++P.tok; P.mode = "sents"; markMode(); P.box = box; P.paused = false; P.round = 1;
    box.classList.add("playing");
    for (;;){
      const q = [...box.querySelectorAll("[data-say]")].map(el => ({el, ko: el.dataset.say, lo: el.dataset.lo || "", head: el.dataset.head === "1"})); P.q = q;
      if (!q.length) return stopPlay();
      for (let i = 0; i < q.length; i++)
        if (!(await sayItem(tok, q[i], "🔁 " + (i + 1) + "/" + q.length + " · ↻" + P.round))){
          if (tok === P.tok && P.skip){ i = moveI(q, i); continue; } return; }
      P.round++; await gap(300);
      if (tok !== P.tok) return;
    }
  }
  function stopPlay(){
    P.tok++; P.skip = 0; P.hold = false; P.tap = P.jumpEl = P.q = null; P.mode = ""; markTap(); markMode(); P.paused = false; if (P.box){ P.box.classList.remove("playing"); P.box = null; }
    quiet();
    mark(null); showPlayer(""); document.querySelectorAll(".wcard.back").forEach(c => c.classList.remove("back"));
    snapLater();   // the clean screen after a play (v2.99)
  }
  function togglePause(){
    if (!P.mode) return;
    P.paused = !P.paused;
    if (P.paused) quiet(); else setTimeout(placeNow, 60);   // v1.19
    $("ppause").replaceChildren(ico(P.paused ? "play" : "pause"), h("span", {class: "bt"}, P.paused ? T.resume : T.pause));   // same kind of mark on all three (RYU 2026-11-16)
    try { if (navigator.mediaSession) navigator.mediaSession.playbackState = P.paused ? "paused" : "playing"; } catch (e) {}
  }

  async function playCard(c){
    if (P.mode === "single" && c.classList.contains("now")) return stopPlay();
    stopPlay();
    const tok = ++P.tok; P.mode = "single"; markMode(); P.paused = false;
    mark(c); ctrSoon(c);   // v1.5 (RYU 2026-12-03): a tapped card that is cut off comes into view
    const ko = c.dataset.say, lo = c.dataset.lo || "", withLo = lo && (loVoice || hasClip("lo", lo));
    for (let k = 1, n = repN(true); tok === P.tok && k <= (n = repN(true)); k++){   // v1.6: S.rep read again each time
      showPlayer("🔊 " + cnt(k, n) + " · " + ko);
      flipCard(c, false); if (!(await say(tok, ko))) return; await gap(150);
      if (withLo && k === 1){ flipCard(c, true); if (!(await say(tok, lo, true))) return; await gap(150); }
      else { flipCard(c, true); await gap(1200); if (tok !== P.tok) return; }
      if (k < repN(true)) await gap(100);
    }
    if (tok === P.tok) stopPlay();   // v1.2: the chosen count is done
  }
  /* v1.14 RYU 2026-12-09 (JeyCampus voice commands on phone/iPad: "한번도 재생하지 않은 상태에서 처음, 계속 등을 하면 … 소리가 안나"): a sound element
     plays there only after a tap started it once, and a spoken command is not a tap. The app calls prime() on a tap: the player element is
     made and started once with a silent clip (nothing happens while something plays or once it is done) */
  const SIL = "data:audio/mpeg;base64,SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjYwLjE2LjEwMAAAAAAAAAAAAAAA//OEwAAAAAAAAAAAAEluZm8AAAAPAAAABwAAA2AAVVVVVVVVVVVVVVVVVVVxcXFxcXFxcXFxcXFxcY6Ojo6Ojo6Ojo6Ojo6Oqqqqqqqqqqqqqqqqqqqqx8fHx8fHx8fHx8fHx8fj4+Pj4+Pj4+Pj4+Pj4///////////////////AAAAAExhdmM2MC4zMQAAAAAAAAAAAAAAACQEIAAAAAAAAANgmVBi7QAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//NExAAAAANIAAAAAExBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMu//NExFMAAANIAAAAADEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMu//NExKYAAANIAAAAADEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMu//NExKwAAANIAAAAADEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMu//NExKwAAANIAAAAADEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//NExKwAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//NExKwAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV";
  function prime(){ if (P.mode) return; if (!AEL){ AEL = new Audio(); AEL.setAttribute("playsinline", ""); } if (AEL._u) return; AEL._u = 1;
    try { AEL.onended = AEL.onerror = null; AEL.src = SIL; const p = AEL.play(); if (p && p.catch) p.catch(() => { AEL._u = 0; }); } catch (e) { AEL._u = 0; } }
  return {P, synth, prime, aud: () => AEL, voices: () => ({ko: koVoice, lo: loVoice}), markMode, hasClip, speakOne, quiet, gap, mark, showPlayer, skipBy, say, sayItem,
    here, playSingle, playBundle, playWord, playDialogue, playSents, playCard, stopPlay, togglePause};
};
