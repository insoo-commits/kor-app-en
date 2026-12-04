/* core ipin v1.0 (from kor-app; copy, do not edit here). Shared by PhasaKAO and JeyCampus. = SpeakWorld v1.74.0 (RYU 2026-12-04): intro top band fixed while scrolling (CSS: core design §71) */
/* core ipin v1.0 (RYU 2026-12-04): the intro's top band (.tband) stays put while the intro scrolls. It becomes position:fixed (.pin, CSS core design §71). It moves out of the hero
   into an empty div.hero.tbhost just before it (the hero is its own stacking layer, which would keep the band under the first section that overlaps the photo;
   the host keeps the .hero rules for the band's text), and a spacer .tbsp of the same height and bottom margin keeps its place in the hero.
   --isb = the intro's scrollbar width so the band does not cover the scrollbar; .sc once scrolled */
(function(){
  const pin = () => { const I = document.getElementById("intro"); if (!I) return; const t = I.querySelector(".hero:not(.tbhost) > .tband"); if (!t) return; const H = t.parentNode;
    const sp = document.createElement("div"); sp.className = "tbsp"; sp.setAttribute("aria-hidden", "true"); sp.style.marginBottom = getComputedStyle(t).marginBottom;
    const host = document.createElement("div"); host.className = "hero tbhost";
    const fit = () => { sp.style.height = t.offsetHeight + "px"; I.style.setProperty("--isb", Math.max(0, I.offsetWidth - I.clientWidth) + "px"); };
    H.insertBefore(sp, t); H.parentNode.insertBefore(host, H); host.appendChild(t); t.classList.add("pin"); fit();
    if (window.ResizeObserver) new ResizeObserver(fit).observe(t);
    t.classList.toggle("sc", I.scrollTop > 4);
    if (!I.dataset.pinsc){ I.dataset.pinsc = "1"; I.addEventListener("scroll", () => { const b = I.querySelector(".tband.pin"); if (b) b.classList.toggle("sc", I.scrollTop > 4); }, {passive: true}); } };
  new MutationObserver(pin).observe(document.body, {childList: true, subtree: true}); pin();
})();
