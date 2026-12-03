/* core lhead v1.0 (from kor-app; copy, do not edit here). Shared by PhasaKAO and JeyCampus.
   RYU 2026-12-03, = SpeakWorld v1.35.0 (B안) + v1.36.0 (C안): the lesson head and the settings bar make one card (#lhead.lh, CSS core design §28).
   Picture (framed) on the left of the title row; number pill + title + "other lessons" on the picture's top edge, the intro under them;
   tips in one strip below, each cell as wide as its text (--g = text length). Phone: intro full width under the title row, tips folded.
   Call lhPost(b) at the end of drawBand(b). Not on info pages (country, help, TOPIK guide) or search: those keep the old look. */
function lhPost(b){
  const bd = document.getElementById("band"), LH = document.getElementById("lhead"), CT = document.getElementById("controls");
  if (!bd || !LH) return;
  if (!lhPost.mo && CT){ lhPost.mo = new MutationObserver(() => LH.classList.toggle("lh", !CT.hidden && !!bd.querySelector(".lhh"))); lhPost.mo.observe(CT, {attributes: true, attributeFilter: ["hidden"]}); }
  const bin = bd.querySelector(".bandin");
  if (!b || b.info || !bin){ LH.classList.remove("lh"); return; }
  const sel = bin.querySelector("#bsel"), pic = bin.querySelector(".bandpic"), it = bin.querySelector("p.intro"), tg = bin.querySelector(".tiptog"), bx = bin.querySelector(".tipbox"), ph = innerWidth <= 600;
  const el = (c, ...k) => { const d = document.createElement("div"); d.className = c; d.append(...k.filter(Boolean)); return d; };
  if (bx) [...bx.children].forEach((p, i) => { p.dataset.n = i + 1; p.style.setProperty("--g", Math.max(20, p.textContent.replace(/\s+/g, " ").trim().length)); });
  { const sv = pic && pic.querySelector("svg"); if (sv) sv.setAttribute("preserveAspectRatio", "xMidYMid slice"); }   // the frame crops the picture, no empty bands
  const col = el("lhc", sel, ph ? null : it), hd = el("lhh", pic, col), tips = (bx || tg) ? el("lht", ph ? tg : null, bx) : null;
  bin.replaceChildren(...[hd, ph ? it : null, tips].filter(Boolean));
  LH.classList.toggle("lh", !!CT && !CT.hidden);
}
