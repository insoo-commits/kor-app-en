/* core phone v1.4 (from kor-app; copy, do not edit here) — RYU 2026-12-08 (= SpeakWorld v1.107.0–v1.107.9): the phone lesson screen (≤600px) as a phone app.
   CSS: core design §82. iPad/PC: nothing changes (every new button is hidden above 600px, every move is undone there).
   - Dock: ⌂ · 🔍 · ⚙ · ▶ "lesson" · ▶▶ "all" · ⌄ (no back, no times/speed chips). ⚙ = window.LSETS.open() (the app's intro.js: its
     learning-setup card in a sheet). ▶ / ▶▶ press the lesson's own Play lesson (.wrepB) / Play all buttons, which the phone no longer shows.
   - Lesson head: the 💡 tips button moves into the top right of the lesson intro (the tips open under it); the title shows Korean + the other
     language on one line when they fit.
   - 찾기 · 번역 (apps with window.XLATE): the main top's search box moves to the top of the page card, shown while the 번역 page is open or a
     search is typed; emptying the box goes back to 번역 (not while a Hangul syllable is still being put together). Apps without 번역 (PhasaKAO):
     the dock gets a 🔍 that opens the same box at the top of the page card (title + line), focused; it goes away when left empty.
     v1.2 (RYU 2026-12-08, = SpeakWorld v1.107.10): ✕ beside the title, or 🔍 again, goes back to the lesson (window.APP_LEAVE if the app
     has 번역, else the box is emptied); 🔍 shows filled while open; no 번역 icon in the phone box (번역 is right below).
   - The lesson list (#bselList) dims the page around it while it is open.
   Labels: APPCFG.phone.labels {set, lesson, all, sq, sqp, sqdiv}; JeyCampus's label swapper (ui.tsv) translates the English ones. */
(function(){
  const PH = matchMedia("(max-width:600px)"), R = document.documentElement, CF = (window.APPCFG && APPCFG.phone) || {};
  const L = Object.assign({set: "Settings", lesson: "Lesson", all: "All", sq: "Search · Translate", close: "Close", sqp: "Find words and sentences you learned. Translate anything else below.", sqdiv: "Not in the app? Translate it"}, CF.labels || {});
  const GEAR = '<span class="ico" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg></span>';
  const PLAY = '<span class="ico" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M7 4.5v15l12.5-7.5z" fill="currentColor"/></svg></span>';
  const DBL = '<span class="ico" aria-hidden="true"><svg viewBox="0 0 30 24"><path d="M2 4.5v15l13-7.5z" fill="currentColor" opacity=".42"/><path d="M11 4.5v15l13-7.5z" fill="currentColor" stroke="var(--dkpb,#fff)" stroke-width="1.8" stroke-linejoin="round"/></svg></span>';
  const btn = (cls, aria, html, on) => { const b = document.createElement("button"); b.type = "button"; b.className = cls; b.setAttribute("aria-label", aria); b.innerHTML = html; b.onclick = on; return b; };
  const press = sel => { const b = document.querySelector(sel); if (b) b.click(); };
  /* dock */
  (function dk(n){ const bar = document.querySelector("#dock .dkbar"), hm = bar && bar.querySelector(".dkhome"); if (!hm){ if (n < 60) setTimeout(() => dk(n + 1), 200); return; }
    if (bar.querySelector(".dkset")) return;
    (bar.querySelector(".dksrch") || hm).after(btn("dkset", L.set, GEAR, () => window.LSETS && LSETS.open()));
    const pr = document.createElement("span"); pr.className = "dkpair";
    pr.append(btn("dkgo1", L.lesson, PLAY + '<span class="lb">' + L.lesson + "</span>", () => press("#ctlrep .wrepB")),
      btn("dkch", L.all, DBL + '<span class="lb">' + L.all + "</span>", () => press("#ctlrep .wrep:not(.wrepB)")));
    const go = bar.querySelector(".dkgo"); if (go) go.before(pr); else bar.append(pr);
    /* 🔍 sits right after ⌂ (an app may add it later, after ⌂) */
    new MutationObserver(() => { const s = bar.querySelector(".dksrch"), g = bar.querySelector(".dkset"); if (s && g && s.nextElementSibling !== g) s.after(g); }).observe(bar, {childList: true});
  })(0);
  /* lesson head */
  function head(){ const bd = document.getElementById("band"); if (!bd) return;
    const it = bd.querySelector("p.intro"), tg = bd.querySelector(".tiptog");
    if (PH.matches && it && tg){ if (tg.parentNode !== it){ tg.classList.add("tipfl"); it.prepend(tg); } }
    else if (tg && tg.classList.contains("tipfl")){ tg.classList.remove("tipfl"); const t = bd.querySelector(".lht"); if (t) t.prepend(tg); }
    const tt = bd.querySelector("#bselBtn .bh-tt");
    if (tt){ tt.classList.remove("one"); if (PH.matches){ tt.classList.add("one"); const k = tt.firstElementChild, o = tt.lastElementChild;
      if (!k || !o || k === o || o.getBoundingClientRect().top >= k.getBoundingClientRect().bottom - 2 || tt.scrollWidth > tt.clientWidth + 1 || o.scrollWidth > o.clientWidth + 1 || o.getBoundingClientRect().right > tt.getBoundingClientRect().right + 1) tt.classList.remove("one"); } } }
  if (typeof lhPost === "function"){ const _l = lhPost; lhPost = function(b){ _l(b); try { head(); } catch (e) {} }; }
  try { PH.addEventListener("change", head); } catch (e) {}
  /* the lesson list dims the page */
  (function ls(n){ const l = document.getElementById("bselList"); if (!l){ if (n < 60) setTimeout(() => ls(n + 1), 200); return; }
    const up = () => R.classList.toggle("lsopen2", !l.hidden); new MutationObserver(up).observe(l, {attributes: true, attributeFilter: ["hidden"]}); up(); })(0);
  /* 찾기 · 번역 — v1.3: at every width (RYU 2026-12-08, = SpeakWorld v1.108.0) */
  const SQ = {matches: true};
  
  const start = () => {
    const lab = document.querySelector("#app header label.search"), sheet = document.getElementById("sheet"), q = document.getElementById("q"); if (!lab || !sheet || !q) return;
    const hd = lab.parentNode, nx = lab.nextSibling, host = document.createElement("div"); host.id = "sqhost";
    host.innerHTML = '<h2 class="sqh"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><span></span><button type="button" class="sqx"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></h2><p class="sqp"></p><div class="sqbox"></div><div class="sqdiv"><span></span></div>';
    host.querySelector(".sqh span").textContent = L.sq; host.querySelector(".sqp").textContent = L.sqp; host.querySelector(".sqdiv span").textContent = L.sqdiv;
    host.querySelector(".sqx").setAttribute("aria-label", L.close || "Close"); sheet.prepend(host); const box = host.querySelector(".sqbox");
    let comp = false, ct = 0, pg = false;
    const place = () => { if (SQ.matches){ if (lab.parentNode !== box) box.appendChild(lab); } else if (lab.parentNode !== hd) hd.insertBefore(lab, nx && nx.parentNode === hd ? nx : null); };
    const sync = () => { place(); if (pg && (!SQ.matches || q.value.trim())) pg = false; if (R.classList.contains("sqpage") !== pg) R.classList.toggle("sqpage", pg);
      const on = SQ.matches && (pg || R.classList.contains("xlon") || !!q.value.trim() || comp || document.activeElement === q); if (R.classList.contains("sqon") !== on) R.classList.toggle("sqon", on); };
    new MutationObserver(sync).observe(R, {attributes: true, attributeFilter: ["class"]});
    { const v = document.getElementById("view"); if (v) new MutationObserver(sync).observe(v, {childList: true}); }
    q.addEventListener("compositionstart", () => { comp = true; }); q.addEventListener("compositionend", () => { comp = false; sync(); });
    q.addEventListener("focus", sync); q.addEventListener("blur", () => setTimeout(sync, 0));
    q.addEventListener("input", e => { sync(); if (!SQ.matches || !window.XLATE) return; clearTimeout(ct); if (e.isComposing || comp || q.value.trim()) return;
      ct = setTimeout(() => { if (!comp && !q.value.trim()) XLATE.open(); }, 400); });
    document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("#sqhost .xl-hbtn"); if (!b) return; const t = q.value.trim(); if (!t) return;
      setTimeout(() => { const i = document.querySelector("#view .xl .xl-in"); if (i){ i.value = t; i.dispatchEvent(new Event("input", {bubbles: true})); } }, 60); }, true);
    
    const leave = () => { pg = false; clearTimeout(ct);
      if (window.APP_LEAVE) APP_LEAVE(); else if (q.value){ q.value = ""; q.dispatchEvent(new Event("input", {bubbles: true})); }
      clearTimeout(ct); try { q.blur(); } catch (e) {} sync();
      requestAnimationFrame(() => { const h = document.getElementById("lhead") || sheet; const y = h.getBoundingClientRect().top + scrollY - 70; scrollTo({top: Math.max(0, y)}); }); };
    host.querySelector(".sqx").addEventListener("click", e => { e.preventDefault(); leave(); });
    document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("#dock .dksrch"); if (!b || !SQ.matches || !R.classList.contains("sqon")) return; e.preventDefault(); e.stopPropagation(); leave(); }, true);
    if (!window.XLATE){
      q.addEventListener("blur", () => setTimeout(() => { if (pg && !q.value.trim() && document.activeElement !== q){ pg = false; sync(); } }, 250));
      (function ds(n){ const hm = document.querySelector("#dock .dkhome"); if (!hm){ if (n < 60) setTimeout(() => ds(n + 1), 200); return; } if (hm.parentNode.querySelector(".dksrch")) return;
        const b = btn("dksrch dksq", L.sq, '<span class="ico" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg></span>',
          () => { pg = true; sync(); const y = host.getBoundingClientRect().top + scrollY - 70; scrollTo({top: Math.max(0, y)}); try { q.focus({preventScroll: true}); } catch (e) { q.focus(); } });
        hm.after(b); })(0); }
    /* "/" and "?" (same key, v1.4) open 🔍 (the top search box is gone at every width) */
    document.addEventListener("keydown", e => { if ((e.key !== "/" && e.key !== "?") || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return; const t = e.target; if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      const b = document.querySelector("#dock .dksrch"); if (!b || R.classList.contains("sqon")) return; e.preventDefault(); b.click(); setTimeout(() => { try { q.focus(); } catch (x) {} }, 120); });
    sync(); };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else setTimeout(start, 0);
})();
