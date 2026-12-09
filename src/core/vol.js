/* core vol v1.4 (from kor-app; copy, do not edit here). Shared by PhasaKAO, JeyCampus, PhasaLAO.
   Edit only this master, raise the version, then run  node tools/core-copy.js  to copy it to the other apps.
   Per-app values come from window.APPCFG (src/app-config.js, loaded first): APPCFG.vol.sub = the small second label.
   No app names, labels, keys or colours are written here (the slider colour is the app's own CSS). */
/* app volume (2026-11-27, RYU): one level for every sound the app makes, saved per app.
   iPhone/iPad ignore audio.volume, so there the <audio> elements are routed through a Web Audio GainNode
   (only once the level is set below 100%, so normal playback stays untouched). Elsewhere audio.volume is used.
   Spoken TTS fallback gets utterance.volume. API: window.AVOL.get() 0..1, AVOL.set(v), AVOL.pct(), AVOL.row(label) = slider HTML;
   any <input data-vol> is wired here. Saved under "vol:<first path part>" (unchanged since 2026-11-27, so saved levels stay). */
(function(){
  if (window.AVOL) return;
  var CFG = (window.APPCFG && window.APPCFG.vol) || {};
  var KEY = "vol:" + (location.pathname.split("/")[1] || "app"), V = 1;
  try { var s = localStorage.getItem(KEY); if (s !== null && !isNaN(+s)) V = Math.max(0, Math.min(1, +s)); } catch (e) {}
  var FIXED = false;                       /* true where element volume is read-only (iOS) */
  try { var t = document.createElement("audio"); t.volume = 0.5; FIXED = Math.abs(t.volume - 0.5) > 0.01; } catch (e) {}
  /* v2 (RYU: no change on phones): newer iPhones read back the value they ignore, so detect iPhone/iPad by name too */
  try { var ua = navigator.userAgent || ""; if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) FIXED = true; } catch (e) {}
  var ctx = null, gain = null, routed = [], seen = [];
  /* v1.1 (RYU 2026-11-30, same as SpeakWorld v1.11.3): on iPhone, Web Audio follows the ring/silent switch, so the clips routed through
     the volume control (level below 100%) went silent while the switch was on. "playback" = sound like a music app. Playback itself is unchanged. */
  /* v1.4 RYU 2026-12-09 (iPad, voice commands on: no reaction while a sentence played at full volume; after some repeats the volume halved and only
     then it heard): "playback" set here on each play/tap took the mic away from the recogniser until iOS switched back. While the app's voice
     commands are on (window.VC_REC) the session is "play-and-record" from the start (sound a little quieter on iPhone/iPad, but steady). */
  function stype(){ return window.VC_REC ? "play-and-record" : "playback"; }
  function session(){ try { var t = stype(); if (navigator.audioSession && navigator.audioSession.type !== t) navigator.audioSession.type = t; } catch (e) {} }
  session();
  function ensureCtx(){
    if (ctx) return ctx;
    try { var C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
      ctx = new C(); gain = ctx.createGain(); gain.gain.value = V; gain.connect(ctx.destination);
      /* v1.2: the iPhone mic, a call or Siri stops Web Audio ("interrupted"); start it again as soon as that ends */
      ctx.onstatechange = function(){ if (!ctx) return; if (ctx.state === "interrupted") hurt = true; if (ctx.state !== "running" && !document.hidden) setTimeout(wake, 300); }; } catch (e) { ctx = null; }
    return ctx;
  }
  function wake(){ session(); try { if (ctx && ctx.state !== "running") ctx.resume(); } catch (e) {} }
  function route(el){
    if (!FIXED || routed.indexOf(el) >= 0 || V >= 0.999) return;
    if (!ensureCtx()) return;
    try { var src = ctx.createMediaElementSource(el); src.connect(gain); routed.push(el); } catch (e) {}
    wake();
  }
  function apply(el){
    if (!(el instanceof HTMLAudioElement)) return;
    if (seen.indexOf(el) < 0) seen.push(el);
    if (FIXED) route(el); else { try { el.volume = V; } catch (e) {} }
  }
  var play0 = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function(){ try { apply(this); if (routed.indexOf(this) >= 0) wake(); } catch (e) {} return play0.apply(this, arguments); };
  try {
    var ss = window.speechSynthesis, speak0 = ss && ss.speak;
    if (speak0) ss.speak = function(u){ try { if (u && !u._av){ u._av = 1; u.volume = (u.volume == null ? 1 : u.volume) * V; } } catch (e) {} return speak0.apply(ss, arguments); };
  } catch (e) {}
  ["touchend", "click", "keydown"].forEach(function(n){ document.addEventListener(n, wake, true); });
  /* v1.2 (RYU 2026-12-04, iPhone: after using the mic elsewhere and coming back, the app played on without sound): the mic leaves
     the phone in record mode, so on coming back the session is set again (auto, then playback) before waking the sound */
  var away = false;
  /* v1.3 (RYU 2026-12-05, iPhone: a phone call came in while a lesson played; after the call no sound at all until the app was
     closed and opened again): a call (or another app, Siri, the mic) can leave the app's audio element and Web Audio dead for good,
     and they stay dead however often play is pressed. So after any such break (the app was hidden, Web Audio or the audio session
     said "interrupted", or the player found its sound stopped) the next play that the learner starts with a tap gets a new audio
     element (app side, AVOL.fresh()) and a new Web Audio context here. Only on a tap, in sight, because iPhone lets a new element
     sound only then; playing on in the background keeps the old one. */
  var hurt = false;
  try { var as0 = navigator.audioSession; if (as0 && as0.addEventListener) as0.addEventListener("statechange", function(){ if (as0.state === "interrupted") hurt = true; }); } catch (e) {}
  function renew(){
    if (ctx){ try { ctx.onstatechange = null; ctx.close(); } catch (e) {} }
    ctx = null; gain = null; routed = []; seen = [];
  }
  document.addEventListener("visibilitychange", function(){ if (document.hidden){ away = true; hurt = true; return; }
    if (away){ away = false; try { var as = navigator.audioSession; if (as){ as.type = "auto"; as.type = stype(); } } catch (e) {} } wake(); });
  window.AVOL = {
    get: function(){ return V; },
    /* v1.2: ok() = false while the routed sound (level below 100%) is stopped by the system; wake() tries to start it again */
    ok: function(){ return !ctx || !routed.length || ctx.state === "running"; },
    wake: function(){ wake(); },
    /* v1.3: hurt() = the player saw its sound stop; fresh() = true when the app should drop its old audio element now (a break
       happened and this is a tap in sight); Web Audio is made again with the next routed play */
    hurt: function(){ hurt = true; },
    fresh: function(){
      if (!hurt || document.hidden) return false;
      try { var ua = navigator.userActivation; if (ua && !ua.isActive) return false; } catch (e) {}
      hurt = false; renew(); session(); return true;
    },
    pct: function(){ return Math.round(V * 100); },
    set: function(v){
      V = Math.max(0, Math.min(1, +v || 0));
      try { localStorage.setItem(KEY, String(V)); } catch (e) {}
      if (FIXED && V < 0.999) ensureCtx();   /* made during the slider touch, so iOS lets it run */
      if (gain) try { gain.gain.value = V; } catch (e) {}
      wake();
      seen.forEach(apply);
    },
    /* the slider row (intro settings card): label in the learner's language + CFG.sub under it */
    row: function(label){
      var p = Math.round(V * 100), l = esc(label);
      return '<div class="rate vol"><div class="lab">' + l + '<small>' + esc(CFG.sub || "") + '</small></div><div class="rtrack"><input type="range" min="0" max="100" step="5" value="' + p + '" data-vol aria-label="' + l + '"><div class="ticks" aria-hidden="true">' + [0, 50, 100].map(function(v){ return '<span style="left:' + v + '%">' + v + '</span>'; }).join("") + '</div></div><output>' + p + '%</output></div>';
    }
  };
  function esc(s){ return String(s).replace(/[&<>"]/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); }
  document.addEventListener("input", function(ev){
    var t = ev.target; if (!t || !t.matches || !t.matches("[data-vol]")) return;
    var v = +t.value; window.AVOL.set(v / 100);
    var o = t.closest(".rate") && t.closest(".rate").querySelector("output"); if (o) o.textContent = v + "%";
  });
})();
