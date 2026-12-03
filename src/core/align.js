/* core align v1.0 (from kor-app; copy, do not edit here). Shared by PhasaKAO and JeyCampus.
   Edit only this master, raise the version, then run  node tools/core-copy.js  to copy it to the other apps.
   = SpeakWorld v1.52.1/v1.52.2 (RYU 2026-12-04):
   - the word card's repeat button (.wrep): on iPad and PC its top lines up with the top of the headword's letters
     (baseline from a 0-size probe, letter height from canvas measureText with combining marks left out); if the word would
     run under the button it keeps its centred place. Phones (<600px) use the narrow tab of core design §47 instead.
   - phones and iPads (<900px): the word-note text after the square bullet starts at the same left edge as the sentence text above.
   Runs by itself after each lesson render (MutationObserver on #view), on resize, after fonts load and after a text-size change. */
(function(){
  if (typeof document === "undefined") return;
  var cx = null, T = 0, OB = null;
  function x0(el){ var pb = document.createElement("span"); pb.style.cssText = "display:inline-block;width:0;height:0"; el.insertBefore(pb, el.firstChild); var x = pb.getBoundingClientRect().left; pb.remove(); return x; }
  function rep(){
    document.querySelectorAll("#view .word.wc>.line.head").forEach(function(hd){
      var w = hd.querySelector(".whb>.k"), b = hd.querySelector(".wrep"); if (!w || !b) return;
      b.style.removeProperty("margin-top"); b.style.removeProperty("align-self");
      if (innerWidth < 600 || !w.offsetWidth || !b.offsetWidth) return;
      var t = (w.textContent || "").replace(/\p{M}/gu, "").trim(); if (!t) return;
      var pe = document.createElement("span"); pe.style.cssText = "display:inline-block;width:0;height:0"; w.appendChild(pe);
      var xe = pe.getBoundingClientRect().left; pe.remove();
      if (xe > b.getBoundingClientRect().left - 8) return;   // long word: keep the centred place
      var cs = getComputedStyle(w); cx = cx || document.createElement("canvas").getContext("2d");
      cx.font = cs.fontStyle + " " + cs.fontWeight + " " + cs.fontSize + " " + cs.fontFamily;
      var asc = cx.measureText(t).actualBoundingBoxAscent, pb = document.createElement("span");
      pb.style.cssText = "display:inline-block;width:0;height:0;vertical-align:baseline"; w.insertBefore(pb, w.firstChild);
      var py = pb.getBoundingClientRect().top; pb.remove();
      b.style.setProperty("align-self", "start", "important");
      var wr = w.getBoundingClientRect(), br = b.getBoundingClientRect(), rw = wr.width / w.offsetWidth, rb = br.width / b.offsetWidth;
      var d = (py - asc * rw - br.top) / rb; if (d > 0) b.style.setProperty("margin-top", Math.round(d) + "px", "important");
    });
  }
  function notes(){
    var ph = innerWidth < 900;
    document.querySelectorAll("#view .line.cl>.gl.chips").forEach(function(g){
      g.style.removeProperty("padding-left"); if (!ph || !g.offsetWidth) return;
      var t = g.parentNode.querySelector(".lm>.k"), n = g.querySelector(".ni>.ko"); if (!t || !n) return;
      var r = g.getBoundingClientRect().width / g.offsetWidth, d = (x0(t) - x0(n)) / r; if (Math.abs(d) < .5) return;
      var pl = parseFloat(getComputedStyle(g).paddingLeft) || 0; g.style.setProperty("padding-left", Math.max(0, pl + d).toFixed(1) + "px", "important");
    });
  }
  function run(){ try { rep(); notes(); } catch (e) {} if (OB) OB.takeRecords(); }   // drop the records of our own probes, or this would loop
  function soon(){ clearTimeout(T); T = setTimeout(run, 60); }
  function start(){
    var v = document.getElementById("view"); if (!v) return setTimeout(start, 300);
    OB = new MutationObserver(soon); OB.observe(v, {childList: true, subtree: true});
    new MutationObserver(soon).observe(document.documentElement, {attributes: true, attributeFilter: ["data-fz"]});
    addEventListener("resize", soon);
    try { document.fonts.ready.then(soon); } catch (e) {}
    soon();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
