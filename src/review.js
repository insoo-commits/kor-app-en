/* 종합정리 (group review lesson <sub>-99, = SpeakWorld v1.152.0–v1.153.2, RYU 2026-12-11 "같은 방법으로"). Data: b.rv from tools/review.js
   [[ko, romanization, meaning, level 0/1/2, [lesson codes], key sentence [ko, rom, meaning] | null, related [[sym, ko, meaning]…]], …].
   Spliced into app.js's IIFE by build.js (uses S, h, ico, spk, save, drawMine, render, nbKey, hlWord, pnRow, playSingle).
   Rules (RYU, as SpeakWorld): ★ = "a word I now know" — the same ★ as on the word cards (S.star; every lesson of the group that has the word);
   하/중/상/전체 pill + "아는 낱말 숨기기" switch in the controls row (study-mode buttons hidden here); PC/pad word column = word / romanization / meaning;
   related words max 3 (one line each, small); key sentence with romanization + meaning and its own 🔊; phone rows fold to one line, tap opens.
   The dock ▶ Lesson (Play lesson) plays the key sentences shown; ▶▶ All is hidden. Jey labels: Korean big, explanation language small (ui.tsv). */
var RVK = ["하", "중", "상", "전체"], RVE = ["Easy", "Medium", "Hard", "All"], RVOPEN = new Set();   // var / function: render() runs before this part of the IIFE is reached
function isRv(b){ return !!(b && b.type === "review"); }
function rvKeys(r){ return r[4].map(c => nbKey(c, r[0])); }
function rvKnown(r){ return rvKeys(r).some(k => (S.star || {})[k]); }
function rvStar(r){ const on = rvKnown(r); S.star = S.star || {}; rvKeys(r).forEach((k, i) => { if (on) delete S.star[k]; else S.star[k] = [r[0], r[1], r[2], r[4][i]]; }); save(); drawMine(); render(); }
function rvIntro(b){ const n = b.rv.length, nl = b.nl || 0;
  b.i = ["이 분류 " + nl + "묶음에서 배운 낱말 " + n + "개를 난이도별로 다시 봐요. 알게 된 낱말에 ★ 하면 숨기고, 아직 모르는 낱말만 볼 수 있어요.",
    "Review the " + n + " words from the " + nl + " lessons of this group, by level. Mark ★ on the words you now know, then hide them to see only the ones you don't know yet."]; }
function rvOff(){ const o = document.getElementById("rvsum"); if (o) o.remove(); const c = $("controls"); document.documentElement.classList.remove("rvon"); if (c) c.querySelectorAll(".rvseg,.rvctl").forEach(x => x.remove()); }
function dual(ko, en, cls){ return h("span", {class: "dual" + (cls ? " " + cls : "")}, h("span", {class: "dk ko"}, ko), en ? h("span", {class: "de"}, en) : null); }
function rvRender(b){
  const view = $("view"), c = $("controls"), rows = b.rv, R = S.rv = Object.assign({lv: 0, hide: 0}, S.rv || {}), lv = R.lv >= 0 && R.lv <= 3 ? R.lv : 0;
  if (S.mode !== "learn"){ S.mode = "learn"; save(); }
  document.documentElement.classList.add("rvon");
  $("kbinfo").hidden = true; $("ctlrep").hidden = false;
  $("ctlrep").replaceChildren(h("button", {class: "wrep wrepB tbtn", type: "button", onclick: () => playBundle(false)}, ico("rep"), T.repBundle, h("kbd", {class: "kc"}, "G")));
  const cnt = l => l === 3 ? rows.length : rows.filter(r => r[3] === l).length, kn = l => rows.filter(r => (l === 3 || r[3] === l) && rvKnown(r)).length;
  const sum = h("div", {class: "rvsum", id: "rvsum"}, [0, 1, 2, 3].map(l => { const n = cnt(l), k = kn(l);
    return h("div", {class: "st"}, h("span", {class: "lb"}, h("span", {class: "ko"}, RVK[l]), l < 3 ? h("em", null, " · " + RVE[l]) : null), h("b", null, String(n), h("small", null, " ", h("span", {class: "ko"}, "낱말"))),
      h("span", {class: "kn"}, "★ " + k), h("i", {style: "--p:" + (n ? Math.round(k / n * 100) : 0) + "%"})); }));
  c.before(sum);
  const sg = c.querySelector(".seg");
  if (sg) sg.after(h("div", {class: "seg rvseg", role: "group", "aria-label": "Level"}, [0, 1, 2, 3].map(l => h("button", {type: "button", "aria-pressed": l === lv ? "true" : "false",
    onclick: () => { stopPlay(); R.lv = l; save(); render(); }}, h("span", {class: "rk ko"}, RVK[l]), l < 3 ? h("span", {class: "re"}, RVE[l]) : null))));
  c.append(h("button", {type: "button", class: "rvctl", "aria-pressed": R.hide ? "true" : "false", onclick: () => { stopPlay(); R.hide = R.hide ? 0 : 1; save(); render(); }},
    h("span", {class: "sw", "aria-hidden": "true"}), dual("아는 낱말 숨기기", "Hide known words")));
  let list = lv === 3 ? rows : rows.filter(r => r[3] === lv); if (R.hide) list = list.filter(r => !rvKnown(r));
  const row = (r, i) => { const on = rvKnown(r), s = r[5];
    const sl = s ? h("span", {class: "sl ko"}, ...(hlWord(s[0], r[0]) || [s[0]])) : null;
    return h("div", {class: "rr" + (on ? " known" : "") + (RVOPEN.has(r[0]) ? " open" : ""), "data-rvw": r[0]},
      h("span", {class: "no"}, String(i + 1)),
      h("span", {class: "wd"}, h("button", {type: "button", class: "w ko", "data-ps": r[0], "data-lo": r[2], onclick: pairPlay}, r[0]), h("span", {class: "rd"}, r[1]), h("span", {class: "mm"}, r[2])),
      h("span", {class: "rl"}, r[6].map(x => h("span", {class: "ri"}, h("s", null, x[0]), h("span", {class: "l ko"}, x[1]), h("span", {class: "k"}, x[2])))),
      s ? h("span", {class: "s rvs", "data-say": s[0], "data-lo": s[2]}, (() => { const b = spk(); b.classList.add("rvsp"); b.setAttribute("aria-label", "Listen"); return b; })(),
        h("span", {class: "sx"}, sl, s[1] ? h("span", {class: "srd"}, s[1]) : null, h("span", {class: "sk"}, s[2]))) : h("span", {class: "s"}),
      h("span", {class: "cv", "aria-hidden": "true"}, "▾"),
      h("span", {class: "sr"}, h("button", {type: "button", class: "star rvstar" + (on ? " on" : ""), "aria-pressed": on ? "true" : "false", "aria-label": "I know this word (★)", title: "I know this word (★)",
        onclick: ev => { ev.stopPropagation(); rvStar(r); }}, on ? "★" : "☆")));
  };
  const head = h("div", {class: "rvhead"}, h("div", {class: "rr rh"}, h("span", {class: "no ko"}, "번호"), dual("낱말", "Word"), dual("관련 낱말", "Related words"), dual("핵심 문장", "Key sentence"),
    h("span", {class: "sr"}, dual("아는 낱말", "Known")), h("span", {class: "phh"}, dual("낱말 · 뜻", "Word · meaning"))));
  const leg = h("div", {class: "rvleg"}, [["↔", "반대말", "Opposite"], ["≈", "비슷한 말", "Similar"], ["+", "함께 쓰는 말", "Goes with"], ["≠", "헷갈리는 말", "Easy to confuse"]].map(x => h("span", null, h("s", null, x[0]), dual(x[1], x[2]))),
    h("span", null, dual("관련 낱말은 중요한 것부터", "Most important first")), h("span", null, "★ ", dual("알게 된 낱말 (단어카드 별표와 같아요)", "a word you now know (same star as on the word cards)")));
  const body = h("div", {class: "rvbody"}, list.length ? list.map(row) : h("p", {class: "rvnone"}, R.hide ? dual("이 난이도의 낱말은 모두 ★ 아는 낱말이에요.", "You know all the words of this level (★).") : "—"), leg);
  const sec = h("section", {class: "rvw"}, head, body);
  /* tap on a key sentence = its 🔊; phone: tap on a row opens / folds it */
  sec.addEventListener("click", e => { if (e.target.closest("button,a")) return; const rs = e.target.closest(".rvs"); if (rs){ playSingle(rs); return; }
    const rr = e.target.closest(".rr:not(.rh)"); if (rr && matchMedia("(max-width:600px)").matches){ const w = rr.dataset.rvw; if (RVOPEN.has(w)) RVOPEN.delete(w); else RVOPEN.add(w); rr.classList.toggle("open"); } });
  view.replaceChildren(sec, pnRow(b.code));
}
