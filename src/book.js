/* ---------- 교재 PDF (textbook PDF), v1.214.0 (RYU 2026-12-24 "묶음 또는 소그룹별로 pdf(교재형식)를 다운받을 수 있도록", chose A+D), JeyCampus.
   The PDFs: one per sub-group and explanation language, made by tools/book/make.js in GitHub Actions (.github/workflows/textbook-pdf.yml)
   whenever the lessons change, kept on the branch "textbooks" and put at /book/<lang>/<sub>.pdf by tools/cf-build.js.
   data/book/<lang>.json lists them: {books: {sub: {p: pages, b: bytes, h: file hash, at: {lesson code: first page}}}}.
   A: a PDF button on the lesson head card (phone: under the Tips button at the right edge; pad and PC: in the controls row, left of ⌨).
      It opens a small card: this lesson (its pages are cut out of the group's PDF here, with pdf-lib loaded only then) · the whole group · all textbooks.
   D: 학습안내 05 교재 PDF = the shelf of every book (src/guide.js calls JC_BOOK.shelf()).
   No list for the language (not made yet, or offline at the first visit) → no button; the shelf says the books are being prepared.
   Words: BOOK_TX (src/book-tx.js from tools/book-tx.txt). Spliced into app.js's IIFE by build.js. */
(() => {
const BTX = (window.BOOK_TX || {})[LG] || {};
const U = (s, o) => { let v = BTX[s] || s; if (o) for (const k in o) v = v.split("{" + k + "}").join(o[k]); return v; };
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]));
const BK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5M12 11.5v6M9.5 15l2.5 2.5 2.5-2.5"/></svg>',
  DL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7.5 11l4.5 4.5 4.5-4.5M5 20h14"/></svg>';
const PH = matchMedia("(max-width:600px)");
let BI = null, ASKED = false, POP = null;
const mb = b => b >= 1048576 ? (b / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(b / 1024)) + " KB";
const pg = n => U(n === 1 ? "{n} page" : "{n} pages", {n});
const url = sb => "book/" + LG + "/" + sb + ".pdf?h=" + BI[sb].h;
const subNo = sb => { const r = IDX.find(x => subOf(x[0]) === sb); return r ? ordParts(r[0])[0].replace(/-$/, "") : sb; };
const fname = (no, t) => ("JeyCampus " + no + " " + t).replace(/[\\/:*?"<>|]+/g, " ").replace(/\s+/g, " ").trim() + (LG === "en" ? "" : " (" + LG + ")") + ".pdf";
/* the pages of one lesson inside its book: [first, last] (1-based), or null */
function span(code){ const b = BI && BI[subOf(code)]; if (!b || !b.at || !b.at[code]) return null;
  const ks = Object.keys(b.at), i = ks.indexOf(code), a = b.at[code], z = i + 1 < ks.length ? b.at[ks[i + 1]] - 1 : b.p; return z >= a ? [a, z] : null; }
function load(){ if (ASKED) return; ASKED = true;
  fetch("data/book/" + LG + ".json", {cache: "no-cache"}).then(r => r.ok ? r.json() : null).then(j => { BI = j && j.books && Object.keys(j.books).length ? j.books : null; place();
    if (location.hash === "#guide" && document.querySelector("#guide .bks")) try { window.JC_GUIDE.redraw(); } catch (e) {} }).catch(() => { ASKED = false; }); }

/* ---- A: the button on the lesson head ---- */
function place(){ shut(); document.querySelectorAll(".bkbtn").forEach(x => x.remove());
  const bd = $("band"), LH = $("lhead"), CT = $("controls"); if (!BI || !bd || !LH || !LH.classList.contains("lh") || !BI[subOf(S.code)]) return;
  const b = document.createElement("button"); b.type = "button"; b.className = "bkbtn notr"; b.title = U("Textbook PDF"); b.setAttribute("aria-label", U("Textbook PDF")); b.setAttribute("aria-haspopup", "dialog"); b.setAttribute("aria-expanded", "false");
  b.innerHTML = BK + '<span class="bkl">PDF</span>'; b.addEventListener("click", e => { e.stopPropagation(); POP ? shut() : openPop(b); });
  if (PH.matches){ const it = bd.querySelector("p.intro"), tg = it && it.querySelector(".tiptog"); if (!it) return; b.classList.add("bkfl"); if (tg) tg.after(b); else it.prepend(b); }
  else { const kb = $("kbinfo"); if (!CT || CT.hidden) return; if (kb && kb.parentNode === CT) kb.before(b); else CT.append(b); } }
function shut(){ if (!POP) return; POP.remove(); POP = null; document.querySelectorAll(".bkbtn").forEach(x => x.setAttribute("aria-expanded", "false")); }
function openPop(btn){ const code = S.code, sb = subOf(code), bk = BI[sb], sp = span(code), r0 = IDX[byCode.get(code)], sn = SUBS[sb] || [sb], o = ordParts(code);
  const n = Object.keys(bk.at || {}).length, row = (k, t, sm, s) => `<button type="button" class="bkr" data-bk="${k}"><span class="bkt"><b class="ko">${esc(t)}</b><small>${esc(sm)}</small>${s ? `<small class="bks2">${esc(s)}</small>` : ""}</span><span class="bkd">${DL}</span></button>`;
  const m = document.createElement("div"); m.className = "bkpop notr"; m.setAttribute("role", "dialog"); m.setAttribute("aria-label", U("Textbook PDF"));
  m.innerHTML = (sp ? row("one", o[0] + o[1] + " " + (r0 ? r0[1] : code), U("This lesson") + " · " + pg(sp[1] - sp[0] + 1)) : "") +
    row("all", subNo(sb) + " " + sn[0], U("Whole group") + " · " + U("{n} lessons", {n}) + " · " + pg(bk.p) + " · " + mb(bk.b)) +
    `<button type="button" class="bka" data-bk="shelf">${esc(U("All textbooks"))} <span class="ko">전체 교재</span> ›</button><p class="bkm" role="status" hidden></p>`;
  document.body.append(m); POP = m; btn.setAttribute("aria-expanded", "true");
  /* rects are zoomed on PC (html zoom), left / top are not */
  const z = +getComputedStyle(document.documentElement).zoom || 1, r = btn.getBoundingClientRect(), vw = innerWidth / z, w = Math.min(370, vw - 24); m.style.width = w + "px";
  m.style.left = Math.max(12, Math.min(r.right / z, vw - 12) - w) + "px"; m.style.top = (r.bottom + scrollY) / z + 8 + "px";
  m.addEventListener("click", e => { const t = e.target.closest("[data-bk]"); if (!t) return; e.stopPropagation(); const k = t.dataset.bk;
    if (k === "shelf"){ shut(); try { window.JC_GUIDE.book(); } catch (e2) {} }
    else if (k === "all"){ give(url(sb), fname(subNo(sb), sn[0])); shut(); }
    else cut(code, sb, sp, fname(o[0] + o[1], r0 ? r0[1] : code), m); });
  const f = m.querySelector(".bkr"); if (f) try { f.focus({preventScroll: true}); } catch (e) {} }
function give(href, name){ const a = document.createElement("a"); a.href = href; a.download = name; a.rel = "noopener"; document.body.append(a); a.click(); setTimeout(() => a.remove(), 0); }
let LIB = null;
const lib = () => LIB || (LIB = new Promise((ok, no) => { if (window.PDFLib) return ok(); const s = document.createElement("script"); s.src = "lib/pdf-lib.min.js?v=1.17.1"; s.onload = () => ok(); s.onerror = () => { LIB = null; no(new Error("lib")); }; document.head.append(s); }));
function cut(code, sb, sp, name, m){ const msg = m.querySelector(".bkm"), say = t => { if (msg && msg.isConnected){ msg.hidden = !t; msg.textContent = t; } }; if (m.dataset.busy) return; m.dataset.busy = 1; say(U("Making the PDF…"));
  Promise.all([lib(), fetch(url(sb)).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })]).then(async ([, buf]) => {
    const src = await PDFLib.PDFDocument.load(buf), out = await PDFLib.PDFDocument.create(), idx = []; for (let i = sp[0]; i <= Math.min(sp[1], src.getPageCount()); i++) idx.push(i - 1);
    (await out.copyPages(src, idx)).forEach(p => out.addPage(p)); out.setTitle(name.replace(/\.pdf$/, "")); out.setCreator("JeyCampus");
    const u = URL.createObjectURL(new Blob([await out.save()], {type: "application/pdf"})); give(u, name); setTimeout(() => URL.revokeObjectURL(u), 60000); if (POP === m) shut(); })
  .catch(() => { delete m.dataset.busy; say(U("Could not get the PDF. Check the internet and try again.")); }); }
document.addEventListener("click", e => { if (POP && !e.target.closest(".bkpop,.bkbtn")) shut(); });
document.addEventListener("keydown", e => { if (POP && e.key === "Escape"){ shut(); const b = document.querySelector(".bkbtn"); if (b) b.focus(); } });
addEventListener("hashchange", shut); addEventListener("resize", () => { if (POP) shut(); });
try { PH.addEventListener("change", () => setTimeout(place, 0)); } catch (e) {}
if (typeof lhPost === "function"){ const _l = lhPost; lhPost = function(b){ _l(b); try { place(); } catch (e) {} }; }
{ const CT = $("controls"), LH = $("lhead"); if (CT) new MutationObserver(() => setTimeout(place, 0)).observe(CT, {attributes: true, attributeFilter: ["hidden"]});
  if (LH) new MutationObserver(() => { if (!document.querySelector(".bkbtn") === LH.classList.contains("lh")) setTimeout(place, 0); }).observe(LH, {attributes: true, attributeFilter: ["class"]}); }

/* ---- D: 학습안내 05 교재 PDF ---- */
function shelf(){ load(); const HID = META.hidden || [], pad = n => String(n).padStart(2, "0");
  if (!BI) return `<div class="bks"><p class="bkp">${esc(U("Textbooks in this language are being prepared."))}</p></div>`;
  const as = AREAS.filter(a => !HID.includes(a[0])).map(a => { const subs = [...new Set(IDX.filter(r => areaOf(r[0]) === a[0]).map(r => subOf(r[0])))].filter(sb => BI[sb]); return {a, subs}; }).filter(x => x.subs.length);
  return `<div class="bks"><p class="bkp">${esc(U("Print or read each group of lessons as a textbook. The PDFs are renewed when the lessons change."))}</p>` + as.map(x =>
    `<div class="gcard bksa"><div class="ghd"><div class="tt row"><b class="gct ko">${pad(areaNo(x.a[0]))} ${esc(x.a[1])}</b></div></div><div class="gbody"><div class="bkg">` + x.subs.map(sb => { const b = BI[sb], sn = SUBS[sb] || [sb], no = subNo(sb), t2 = sn[1] && sn[1] !== sn[0] ? sn[1] : "";
      return `<a class="bkb" href="${esc(url(sb))}" download="${esc(fname(no, sn[0]))}"><i>${esc(no)}</i><span class="bkt"><b class="ko">${esc(sn[0])}</b><small>${t2 ? esc(t2) + " · " : ""}${esc(pg(b.p))} · ${mb(b.b)}</small></span>${DL}</a>`; }).join("") + "</div></div></div>").join("") + "</div>"; }
window.JC_BOOK = {shelf, place, has: () => !!BI};
load();
})();
