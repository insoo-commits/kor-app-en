/* 종합정리 (group review lesson <sub>-99, = SpeakWorld v1.152.0–v1.153.2, RYU 2026-12-11 "같은 방법으로"). Data: b.rv from tools/review.js
   [[ko, romanization, meaning, level 0/1/2, [lesson codes], key sentence [ko, rom, meaning] | null, related [[sym, ko, meaning]…]], …].
   Spliced into app.js's IIFE by build.js (uses S, h, ico, spk, save, drawMine, render, nbKey, hlWord, pnRow, playSingle).
   Rules (RYU, as SpeakWorld): ★ = "a word I now know" — the same ★ as on the word cards (S.star; every lesson of the group that has the word);
   하/중/상/전체 pill + "아는 낱말 숨기기" switch in the controls row (study-mode buttons hidden here); PC/pad word column = word / romanization / meaning;
   related words max 3 (one line each, small); key sentence with romanization + meaning and its own 🔊; phone rows fold to one line, tap opens.
   The dock ▶ Lesson (Play lesson) plays the key sentences shown; ▶▶ All goes on to the next 종합정리 (v1.170.0). Jey labels: Korean big, explanation language small (ui.tsv). */
var RVK = ["하", "중", "상", "전체"], RVE = ["Easy", "Medium", "Hard", "All"], RVOPEN = new Set(), RVALL = 1, RVTAPE = 1;   // v1.186.0: RVALL = 모두 펴기 (default) / 접기, RVOPEN = rows tapped the other way; var / function: render() runs before this part of the IIFE is reached
function isRv(b){ return !!(b && b.type === "review"); }
function rvKeys(r){ return r[4].map(c => nbKey(c, r[0])); }
function rvKnown(r){ return rvKeys(r).some(k => (S.star || {})[k]); }
/* v1.171.1 (RYU 2026-12-17, = SW v1.202.1): ★ (click or V) changes the button, the row and the counts in place — no redraw, so 묶음/연속 keeps its playing
   line and shade, and with "Hide known words" a ★ row stays (faded) until the next redraw / next visit (RYU "곧바로 사라지지 않도록") */
var RVSUMF = null;
/* v1.215.0 (RYU 2026-12-24 "종합정리 뒤에 몇 개의 단어 중 몇 개가 별표 처리되었는지 숫자로", = SW v1.236.0): "★ known/all" of a group review, from the ★ list and the word counts in META.rvn (no area data needed) */
function rvLv(code){ const [k, n] = rvTag(code).slice(2).split("/").map(Number); return !k ? "r0" : k < n ? "r1" : "r2"; }   // r2 every word ★ = green, r1 some = orange, r0 none = purple (RYU)
function rvTag(code){ const N = (META.rvn || {})[code] || 0, sb = subOf(code), W = new Set(); for (const k in S.star || {}){ const c = k.split("::")[0]; if (byCode.has(c) && subOf(c) === sb) W.add(k.slice(c.length + 2)); } return "★ " + Math.min(W.size, N) + "/" + N; }
function rvStar(r, btn){ const on = rvKnown(r); S.star = S.star || {}; rvKeys(r).forEach((k, i) => { if (on) delete S.star[k]; else S.star[k] = [r[0], r[1], r[2], r[4][i]]; }); save(); drawMine();
  if (!btn){ render(); return; }
  btn.classList.toggle("on", !on); btn.textContent = on ? "☆" : "★"; btn.setAttribute("aria-pressed", on ? "false" : "true"); const rr = btn.closest(".rr"); if (rr) rr.classList.toggle("known", !on);
  if (RVSUMF) RVSUMF(); }
function rvIntro(b){ const n = b.rv.length, nl = b.nl || 0;
  b.i = ["이 분류 " + nl + "묶음에서 배운 낱말 " + n + "개를 난이도별로 다시 봐요. 알게 된 낱말에 ★ 하면 숨기고, 아직 모르는 낱말만 볼 수 있어요.",
    "Review the " + n + " words from the " + nl + " lessons of this group, by level. Mark ★ on the words you now know, then hide them to see only the ones you don't know yet."]; }
/* v1.185.0 = SW v1.214.0 (RYU 2026-12-18 "단어 순서는 묶음순서로 하되 비교나 관련되는 사항들은 서로 가까이"): words keep lesson order (b.rv is built in lesson order);
   a word is followed at once by the later words linked to it (related words ↔ ≈ + ≠ either way, one built from the other, same first meaning), and those by their
   own links (2 steps), then the list goes on in lesson order. Levels only filter this one list. (v1.170.0 = SW v1.198.0 sorted each level by difficulty first.) */
function rvOrder(b){ if (b._ord) return b._ord; const rows = b.rv, at = new Map(rows.map(r => [r[0], r])), ix = new Map(rows.map((r, i) => [r, i])), ln = new Map(rows.map(r => [r, new Set()]));
  const mk = r => String(r[2] || "").split(/[,;(]/)[0].trim().toLowerCase(), lk = (x, y) => { if (x && y && x !== y){ ln.get(x).add(y); ln.get(y).add(x); } };
  rows.forEach(r => { for (const e of r[6] || []) lk(r, at.get(e[1])); const m = mk(r); for (const o of rows){ if (o === r) continue; if ((r[0].length > 1 && o[0].length > r[0].length && o[0].includes(r[0])) || (m && mk(o) === m)) lk(r, o); } });
  const out = [], done = new Set(), put = (r, d) => { if (done.has(r)) return; done.add(r); out.push(r); if (d < 2) [...ln.get(r)].filter(o => !done.has(o)).sort((x, y) => ix.get(x) - ix.get(y)).forEach(o => put(o, d + 1)); };
  rows.forEach(r => put(r, 0)); return b._ord = out; }
/* v1.170.0 = SW v1.176.1/v1.199.0: 묶음 · 연속 play opens every folded phone row first (the key sentences are inside), also on the next 종합정리 of 연속 */
function rvOpenAll(){ if (!document.documentElement.classList.contains("rvon")) return; RVALL = 1; RVOPEN.clear(); const sw = document.querySelector("#view .rvw"); if (sw) sw.classList.add("rvall"); const fb = document.querySelector("#controls .rvfold"); if (fb) fb.replaceChildren(...rvFoldLbl()); document.querySelectorAll("#view .rvw .rr:not(.rh)").forEach(r => r.classList.add("open")); }
/* v1.186.0 (RYU 2026-12-18 "스피크월드처럼 모두 접기/펴기 단추, 기본값은 모두 열림"): phone rows start open; one button folds / opens them all */
function rvFoldLbl(){ return [dual(RVTAPE ? "설명 숨기기" : "설명 보이기", RVTAPE ? "Hide notes" : "Show notes"), RVTAPE ? " ▴" : " ▾"]; }
/* v1.187.0 (RYU 2026-12-18 "모두 접기 대신 설명 숨기기·보이기, 아래 종이띠만"): the button hides / shows only the two paper tapes (관련 낱말 + 문장 설명), every device; shown at first. Rows stay open. */
function rvListPlay(){ const m = ($("ctlrep") || {}).dataset; return !!(m && (m.on === "bundle" || m.on === "chain")); }
try { new MutationObserver(() => { if (rvListPlay()) rvOpenAll(); }).observe(document.body, {subtree: true, attributes: true, attributeFilter: ["data-on"]}); } catch (e) {}
/* v1.170.0 = SW v1.199.0: 연속 from a 종합정리 goes on to the next 종합정리 (core play v1.15 A.chainNext) */
function rvChainNext(code){ if (!/-99$/.test(code)) return null; let i = byCode.get(code); if (i == null) return null; for (let k = 1; k < IDX.length; k++){ const r = IDX[(i + k) % IDX.length]; if (/-99$/.test(r[0])) return r[0]; } return null; }
function rvOff(){ const o = document.getElementById("rvsum"); if (o) o.remove(); const c = $("controls"); document.documentElement.classList.remove("rvon"); if (c) c.querySelectorAll(".rvseg,.rvctl").forEach(x => x.remove()); }
function dual(ko, en, cls){ return h("span", {class: "dual" + (cls ? " " + cls : "")}, h("span", {class: "dk ko"}, ko), en ? h("span", {class: "de"}, en) : null); }
function rvRender(b){
  const view = $("view"), c = $("controls"), rows = b.rv, R = S.rv = Object.assign({lv: 0, hide: 0}, S.rv || {}), lv = R.lv >= 0 && R.lv <= 3 ? R.lv : 0;
  if (S.mode !== "learn"){ S.mode = "learn"; save(); }
  document.documentElement.classList.add("rvon");
  $("kbinfo").hidden = true; $("ctlrep").hidden = false;
  $("ctlrep").replaceChildren(h("button", {class: "wrep tbtn", type: "button", onclick: () => playBundle(true, PL.here())}, ico("rep"), T.repAll, h("kbd", {class: "kc"}, "C")),
    h("button", {class: "wrep wrepB tbtn", type: "button", onclick: () => playBundle(false, PL.here())}, ico("rep"), T.repBundle, h("kbd", {class: "kc"}, "M")));   // v1.170.0 (= SW v1.199.0): ▶▶ All too, on to the next 종합정리
  const cnt = l => l === 3 ? rows.length : rows.filter(r => r[3] === l).length, kn = l => rows.filter(r => (l === 3 || r[3] === l) && rvKnown(r)).length;
  const sum = h("div", {class: "rvsum", id: "rvsum"}, [0, 1, 2, 3].map(l => { const n = cnt(l), k = kn(l);
    return h("div", {class: "st"}, h("span", {class: "lb"}, h("span", {class: "ko"}, RVK[l]), l < 3 ? h("em", null, " · " + RVE[l]) : null), h("b", null, String(n), h("small", null, " ", h("span", {class: "ko"}, "낱말"))),
      h("span", {class: "kn"}, "★ " + k), h("i", {style: "--p:" + (n ? Math.round(k / n * 100) : 0) + "%"})); }));
  c.before(sum);
  RVSUMF = () => { const o = document.getElementById("rvsum"); if (!o) return; o.querySelectorAll(".st").forEach((d, l) => { const n = cnt(l), k = kn(l), x = d.querySelector(".kn"), i = d.querySelector("i"); if (x) x.textContent = "★ " + k; if (i) i.style.setProperty("--p", (n ? Math.round(k / n * 100) : 0) + "%"); }); };
  const sg = c.querySelector(".seg");
  if (sg) sg.after(h("div", {class: "seg rvseg", role: "group", "aria-label": "Level"}, [0, 1, 2, 3].map(l => h("button", {type: "button", "aria-pressed": l === lv ? "true" : "false",
    onclick: () => { stopPlay(); R.lv = l; save(); render(); }}, h("span", {class: "rk ko"}, RVK[l]), l < 3 ? h("span", {class: "re"}, RVE[l]) : null))));
  c.append(h("button", {type: "button", class: "rvctl rvfold", onclick: ev => { RVTAPE = RVTAPE ? 0 : 1; const sw = document.querySelector("#view .rvw"); if (sw) sw.classList.toggle("notape", !RVTAPE); ev.currentTarget.replaceChildren(...rvFoldLbl()); }}, ...rvFoldLbl()));
  c.append(h("button", {type: "button", class: "rvctl", "aria-pressed": R.hide ? "true" : "false", onclick: () => { stopPlay(); R.hide = R.hide ? 0 : 1; save(); render(); }},
    h("span", {class: "sw", "aria-hidden": "true"}), dual("아는 낱말 숨기기", "Hide known words")));
  const ord = rvOrder(b); let list = lv === 3 ? ord : ord.filter(r => r[3] === lv); if (R.hide) list = list.filter(r => !rvKnown(r));
  const row = (r, i) => { const on = rvKnown(r), s = r[5];
    const sl = s ? h("span", {class: "sl ko"}, ...(hlWord(s[0], r[0]) || [s[0]])) : null;
    return h("div", {class: "rr" + (on ? " known" : "") + " open", "data-rvw": r[0]},
      h("span", {class: "no"}, String(i + 1)),
      h("span", {class: "wd"}, h("button", {type: "button", class: "w ko", "data-ps": r[0], "data-lo": r[2], onclick: pairPlay}, r[0]), h("span", {class: "rd"}, r[1]), h("span", {class: "mm"}, r[2])),
      h("span", {class: "rl"}, r[6].map(x => h("span", {class: "ri"}, h("s", x[0] === "↔" ? {class: "ar"} : null, x[0]), h("span", {class: "l ko"}, x[1]), h("span", {class: "k"}, x[2])))),
      /* v1.187.0 (RYU 2026-12-18 "Jey 도 sw 와 같은 형식으로", = SW v1.215.0): 2nd paper tape = the key sentence's ※ notes, exactly as in its lesson (example g) */
      s && s[3] && s[3].length ? h("span", {class: "rl rn"}, s[3].map(x => h("span", {class: "ri"}, h("s", {class: "nb"}), h("span", {class: "l ko"}, x[0]), x[1] ? h("span", {class: "k nr"}, x[1]) : null, h("span", {class: "k"}, x[2])))) : null,
      s ? h("span", {class: "s rvs", "data-say": s[0], "data-lo": s[2]}, (() => { const b = spk(); b.classList.add("rvsp"); b.setAttribute("aria-label", "Listen"); return b; })(),
        h("span", {class: "sx"}, sl, s[1] ? h("span", {class: "srd"}, s[1]) : null, h("span", {class: "sk"}, s[2]))) : h("span", {class: "s"}),
      h("span", {class: "cv", "aria-hidden": "true"}, "▾"),
      h("span", {class: "sr"}, h("button", {type: "button", class: "star rvstar" + (on ? " on" : ""), "aria-pressed": on ? "true" : "false", "aria-label": "I know this word (★)", title: "I know this word (★)",
        onclick: ev => { ev.stopPropagation(); rvStar(r, ev.currentTarget); }}, on ? "★" : "☆")));
  };
  const head = h("div", {class: "rvhead"}, h("div", {class: "rr rh"}, h("span", {class: "no ko"}, "번호"), dual("낱말", "Word"), dual("관련 낱말", "Related words"), dual("핵심 문장", "Key sentence"),
    h("span", {class: "sr"}, dual("아는 낱말", "Known")), h("span", {class: "phh"}, dual("낱말 · 뜻", "Word · meaning"))));
  const leg = h("div", {class: "rvleg"}, [["↔", "반대말", "Opposite"], ["≈", "비슷한 말", "Similar"], ["+", "함께 쓰는 말", "Goes with"], ["≠", "헷갈리는 말", "Easy to confuse"]].map(x => h("span", null, h("s", null, x[0]), dual(x[1], x[2]))),
    h("span", null, h("s", {class: "nb"}), dual("핵심 문장 속 낱말 (본 묶음 설명과 같아요)", "Words in the key sentence (as in the lesson)")), h("span", null, dual("관련 낱말은 중요한 것부터", "Most important first")), h("span", null, "★ ", dual("알게 된 낱말 (단어카드 별표와 같아요)", "a word you now know (same star as on the word cards)")));
  const body = h("div", {class: "rvbody"}, list.length ? list.map(row) : h("p", {class: "rvnone"}, R.hide ? dual("이 난이도의 낱말은 모두 ★ 아는 낱말이에요.", "You know all the words of this level (★).") : "—"), leg);
  const sec = h("section", {class: "rvw" + (RVALL ? " rvall" : "") + (RVTAPE ? "" : " notape")}, head, body);
  /* tap on a key sentence = its 🔊; phone: tap on a row opens / folds it */
  sec.addEventListener("click", e => { if (e.target.closest("button,a")) return; const rs = e.target.closest(".rvs"); if (rs){ playSingle(rs); return; }
    /* v1.191.0 RYU 2026-12-19 "폰에 개별적으로 열고 닫는 거 삭제, 전체적으로만": rows always open, 설명 숨기기/보이기 only */ });
  view.replaceChildren(sec, pnRow(b.code));
  if (rvListPlay()) rvOpenAll();
}
/* v1.171.0 (RYU 2026-12-17, = SpeakWorld v1.202.0): V (ㅍ) = ★ on / off for the word card or 종합정리 row that is playing, or else the one tapped last.
   Kept by a selector, because ★ in 종합정리 redraws the table. Capture phase: runs before core keys (which closes an open H list on any key). */
var STSEL = null;
function stHost(el){ return el && el.closest ? (el.closest("#view .wcard") || el.closest("#view .rvw .rr:not(.rh)")) : null; }
function stSel(c){ return c.classList.contains("rr") ? '#view .rvw .rr[data-rvw="' + CSS.escape(c.dataset.rvw || "") + '"]' : '#view .wcard[data-say="' + CSS.escape(c.dataset.say || "") + '"]'; }
function stBtn(){ let hst = null; document.querySelectorAll("#view .playing, #view .now").forEach(el => { if (!hst) hst = stHost(el); });   // Jey marks the playing line .now
  if (!hst && STSEL){ try { hst = document.querySelector(STSEL); } catch (e) {} }
  if (hst) STSEL = stSel(hst); return hst && hst.querySelector(".star"); }
document.addEventListener("click", e => { const c = stHost(e.target); if (c) STSEL = stSel(c); }, true);
document.addEventListener("keydown", e => {
  if (e.ctrlKey || e.metaKey || e.altKey || !(e.code === "KeyV" || /^[vVㅍ]$/.test(e.key || ""))) return;
  const t = e.target, tn = t && t.tagName; if (tn === "INPUT" || tn === "TEXTAREA" || tn === "SELECT" || (t && t.isContentEditable)) return;
  if (document.getElementById("kbhelp") || document.getElementById("lsets") || document.querySelector("#intro:not([hidden])")) return;
  const b = stBtn(); if (!b) return; e.preventDefault(); b.click();
  requestAnimationFrame(() => { const n = stBtn(); if (!n) return; n.classList.remove("vpop"); void n.offsetWidth; n.classList.add("vpop"); setTimeout(() => n.classList.remove("vpop"), 600); });
}, true);
/* v1.189.0 (RYU 2026-12-18 "[] 로 하자", = SpeakWorld v1.216.0): [ ] = previous / next 종합정리 (-99), wraps; from any other lesson both keys go to the 종합정리
   of that lesson's own group first. e.code, so it works with the Korean IME on. < > stay lesson steps (core keys). */
document.addEventListener("keydown", e => {
  if (e.ctrlKey || e.metaKey || e.altKey || !(e.code === "BracketLeft" || e.code === "BracketRight")) return;
  const t = e.target, tn = t && t.tagName; if (tn === "INPUT" || tn === "TEXTAREA" || tn === "SELECT" || (t && t.isContentEditable)) return;
  if (document.getElementById("kbhelp") || document.getElementById("lsets") || document.querySelector("#intro:not([hidden])")) return;
  const cur = S.code, i = byCode.get(cur); if (i == null) return;
  const nx = e.code === "BracketRight"; let to = null;
  if (!/-99$/.test(cur)){ const own = cur.replace(/-[^-]+$/, "") + "-99"; if (byCode.has(own)) to = own; }
  if (!to){ for (let k = 1; k < IDX.length; k++){ const r = IDX[(i + (nx ? k : -k) + IDX.length * 2) % IDX.length]; if (/-99$/.test(r[0])){ to = r[0]; break; } } }
  if (!to || to === cur) return; e.preventDefault(); e.stopPropagation(); try { stopPlay(); } catch (x) {} goKeep(to); window.scrollTo(0, 0);
}, true);
