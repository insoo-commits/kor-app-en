/* core keys v1.5 (from kor-app; copy, do not edit here). Shared by PhasaKAO and JeyCampus (PhasaLAO keeps its own: its
   player works differently). Edit only this master, raise the version, then run  node tools/core-copy.js ../kor-app-en.
   PC keyboard (same keys in all apps, RYU 2026-11-26/27):
   Space pause / resume (idle: 묶음 재생) · C 연속 재생 · G 묶음 재생 (again = stop) · Esc stop · ← → previous / next line
   , . (< >) previous / next lesson · K meaning voice on / off · 1-5 횟수 · - = 속도
   S W Q 예문 · 단어 · 퀴즈 (E until v1.2, RYU 2026-11-30) · O 학습 설정 sheet (v1.5 RYU 2026-12-08: window.LSETS from the app's intro.js; O again / Esc closes, other keys wait while it is open) · H list of keys (v1.4 RYU 2026-12-08: ? sits on the / key, so ? and / open 🔍 찾기 in core phone.js). Keys go by e.code too, so they work with the Korean or Lao keyboard on; ↑ ↓ still scroll.
   Needs in the page: #controls, #ctlrep, #m-learn, #m-cards, #m-quiz, #repSel, #rateSel.
   The app gives what only it knows, once:  KBD.init({busy, playing, stop, voice, lesson(d), play(chain), pause, hold, skip(d)}).
   Help-card words from window.APPCFG.keys (app-config.js): title, rows = [[key, words, Korean], …]. */
(function(){
  if (window.KBD) return;
  var C = (window.APPCFG && window.APPCFG.keys) || {}, A = null, $ = function(id){ return document.getElementById(id); };
  var mk = function(tag, cls, kids){ var e = document.createElement(tag); if (cls) e.className = cls; (kids || []).forEach(function(k){ e.append(k); }); return e; };
  function help(){
    var box = mk("div", null, [mk("div", "kbcard", [mk("b", null, [(C.title || "Keyboard shortcuts") + " ", mk("span", "ko", ["키보드 단축키"])]),
      mk("table", null, (C.rows || []).map(function(r){ return mk("tr", null, [mk("td", null, [mk("kbd", null, [r[0]])]), mk("td", null, [r[1], " ", mk("span", "ko m", [r[2]])])]); }))])]);
    box.id = "kbhelp"; box.addEventListener("click", function(){ box.remove(); });
    document.body.appendChild(box);
  }
  function setSel(id, i){ var r = $(id); if (!r || i < 0 || i >= r.options.length || i === r.selectedIndex) return; r.selectedIndex = i; r.dispatchEvent(new Event("change", {bubbles: true})); }
  /* v1.5: while the ⚙ sheet (#lsets) is open: O or Esc closes it; Tab, and Enter / Space on its own controls, still work; other keys wait */
  document.addEventListener("keydown", function(e){
    if (!$("lsets")) return;
    var o = !e.ctrlKey && !e.metaKey && !e.altKey && (e.code === "KeyO" || /^[oOㅐ]$/.test(e.key || ""));
    if (e.key === "Escape" || o){ e.preventDefault(); e.stopImmediatePropagation(); if (window.LSETS) LSETS.close(); return; }
    if (e.key === "Tab" || ((e.key === "Enter" || e.key === " ") && e.target.closest && e.target.closest("#lsets"))) return;
    e.stopImmediatePropagation();
  }, true);
  document.addEventListener("keydown", function(e){
    if (!A) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    var t = e.target, tn = t && t.tagName;
    if (tn === "INPUT" || tn === "TEXTAREA" || tn === "SELECT" || (t && t.isContentEditable)) return;
    var hp = $("kbhelp"); if (hp){ hp.remove(); e.preventDefault(); return; }
    var c = e.code, k = (e.key || "").toLowerCase();
    var is = function(code){ return c === code || [].slice.call(arguments, 1).indexOf(k) >= 0; };
    if (is("KeyH", "h", "ㅗ")){ e.preventDefault(); help(); return; }
    if (A.busy()) return;
    if (is("KeyO", "o", "ㅐ")){ if (window.LSETS){ e.preventDefault(); LSETS.open(); } return; }
    if (e.key === "Escape"){ if (A.playing()){ e.preventDefault(); A.stop(); } return; }
    if (is("KeyK", "k", "ㅏ")){ e.preventDefault(); A.voice(); return; }
    if (is("Comma", ",", "<") || is("Period", ".", ">")){ e.preventDefault(); A.lesson(is("Period", ".", ">") ? 1 : -1); return; }
    var ctl = !$("controls").hidden, rep = ctl && !$("ctlrep").hidden;
    if (is("KeyS", "s", "ㄴ") || is("KeyW", "w", "ㅈ") || is("KeyQ", "q", "ㅂ")){
      if (!ctl) return; e.preventDefault(); var b = $(is("KeyS", "s", "ㄴ") ? "m-learn" : is("KeyW", "w", "ㅈ") ? "m-cards" : "m-quiz"); if (b) b.click(); return; }
    if (is("KeyC", "c", "ㅊ")){ if (rep){ e.preventDefault(); A.play(true); } return; }
    if (is("KeyG", "g", "ㅎ")){ if (rep){ e.preventDefault(); A.play(false); } return; }
    if (/^Digit[0-5]$/.test(c) || /^[0-5]$/.test(e.key)){ if (ctl){ e.preventDefault(); var d = +(e.key.match(/[0-5]/) || c.slice(-1))[0]; setSel("repSel", d ? d - 1 : 5); } return; }   // v1.1: 0 = ∞ (the 6th option)
    if (is("Minus", "-", "_") || is("Equal", "=", "+")){ if (ctl){ e.preventDefault(); var r = $("rateSel"); setSel("rateSel", r.selectedIndex + (is("Equal", "=", "+") ? 1 : -1)); } return; }
    if (c === "Space" || e.key === " "){
      if (A.playing()){ e.preventDefault(); A.pause(); return; }
      if (rep && tn !== "BUTTON" && tn !== "A"){ e.preventDefault(); A.play(false); } return; }
    if (!A.playing()) return;
    /* v1.2 (RYU 2026-11-30): Enter (this line without end) removed; 횟수 ∞ does it */
    if (e.key === "ArrowRight" || e.key === "ArrowLeft"){ e.preventDefault(); A.skip(e.key === "ArrowRight" ? 1 : -1); }
  });
  window.KBD = {init: function(a){ A = a; }, help: help};
})();
