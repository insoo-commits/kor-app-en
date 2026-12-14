/* core pband v1.1 (from kor-app; copy, do not edit here) — RYU 2026-12-07 (= SpeakWorld v1.106.0, chose A + 디지털 지구): on phones the main page top
   is the intro top band (logo, app name + small line, right pill) with the search box right under it, in one block that scrolls with the page.
   Logo/name → intro, right pill: APPCFG.pband.pill() if given (JeyCampus: language), else a plain label. CSS: core design §81.
   APPCFG.pband = {name, sub, right: "<html>" or function returning it, home(), pill()}; runs after the app's own scripts (DOMContentLoaded). */
(function(){ function go(){ var C = window.APPCFG && APPCFG.pband, h = document.querySelector("#app header.top"), sc = h && h.querySelector(".pband.pbsnap"); if (sc) sc.remove();   /* v1.1: the copy from the saved last screen (core snap v1.1) */
  if (!C || !h || h.querySelector(".pband")) return;
  var b = document.createElement("div"); b.className = "pband";
  b.innerHTML = '<div class="pbr" role="link" tabindex="0"><img src="icon-192.png" alt="" width="38" height="38"><span><b></b><small></small></span></div>' + ((typeof C.right === "function" ? C.right() : C.right) || "");
  b.querySelector(".pbr b").textContent = C.name || ""; b.querySelector(".pbr small").textContent = C.sub || "";
  var home = function(e){ if (e) e.stopPropagation(); if (C.home) C.home(); }, r = b.querySelector(".pbr");
  r.addEventListener("click", home); r.addEventListener("keydown", function(e){ if (e.key === "Enter") home(e); });
  var p = b.querySelector(".ppill"); if (p && C.pill) p.addEventListener("click", function(e){ e.stopPropagation(); C.pill(); });
  h.insertBefore(b, h.firstChild); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", go); else setTimeout(go, 0);
})();
