/* ---------- 학습안내 (study guide), = SpeakWorld v1.157.0–v1.157.13 (RYU 2026-12-11 "이거 그대로 Jey에 반영해줘. 빠짐없이"), JeyCampus only.
   The first main tab. A learner with no lesson opened yet lands here after the intro (address #guide).
   D: a ready 기본 길 (basic path) at once + a sentence with tappable blanks (choice pills open right under the blank);
   C: "Set it up with Jey" asks the same 4 questions one per screen. Sub tabs: 내 공부 길 · 추천 코스 · 공부 요령.
   The path is made on the device from Jey's own lessons (GE below: lesson codes per scene, stage by stage, each stage closing with its group review -99).
   Its length = days × minutes a day ÷ 10 min a lesson: after the purpose's stages, unused groups are added one stage each until the time is filled (v1.157.13).
   Progress = the learner's own tick per lesson (kolearn-en-guideck {code: day}, -guidet {code: ms} for 기기 연결), not "opened".
   NEXT on 내 학습 follows the path (on this page: the first unticked lesson; in a path lesson: the next unticked one after it).
   Words: Korean for menus, stage names and the side panels (RYU: "한국어 앱이니까 한국어로"); advice and buttons in the explanation language
   (English source, GUIDE_TX in src/guide-tx.js made by tools/guide-tx.js from tools/guide-tx.txt, machine-made). Spliced into app.js's IIFE by build.js. */
(() => {
const H = document.documentElement, LK = "kolearn-en-", GK = LK + "guide", CK = LK + "guideck", TK = LK + "guidet";
const GTX = (window.GUIDE_TX || {})[LG] || {};
const U = (s, o) => { let v = GTX[s] || s; if (o) for (const k in o) v = v.split("{" + k + "}").join(o[k]); return v; };
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]));
const st = {get: (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }};
const qs = s => document.querySelector(s);
const DEF = {who: "study", lv: 0, time: "m1", daily: 20, how: "listen"};
const row = c => IDX[byCode.get(c)];
const isRv = c => /-99$/.test(c);
const ok = c => byCode.has(c) && !isRv(c);
const bko = c => { const r = row(c); return r ? r[1] : c; };
const btr = c => { const r = row(c); return r && r[4] && r[4] !== r[1] && LG !== "ko" ? r[4] : ""; };

/* ---- the path engine ---- */
const GE = (function(){
  const L = (sub, ns) => ns.map(n => sub + "-" + String(n).padStart(2, "0")).filter(ok);
  const K = {
    basics: [L("K2-A", [1, 2, 5, 7]), L("K2-C", [1, 2])],
    intro: [L("K2-A", [3, 4])],
    hangul: [L("K1-A", [1, 2]), L("K1-B", [1, 2, 3]), L("K1-C", [1, 2]), L("K1-D", [1, 3])],
    sound: [L("K1-E", [1, 2, 3]), L("K1-H", [1, 2])],
    arrive: [L("K4-B", [1, 2, 3, 4])],
    settle: [L("K4-N", [1, 2, 3]), L("K4-M", [1])],
    dorm: [L("K4-I", [1, 2, 3]), L("K2-G", [4, 5])],
    klass: [L("K4-A", [1, 2, 3]), L("K4-E", [1, 3]), L("K4-C", [4])],
    campus: [L("K4-C", [1, 2, 3, 5])],
    sched: [L("K4-D", [1, 3, 5])],
    tasks: [L("K4-F", [1, 2, 3]), L("K4-G", [1, 2])],
    prof: [L("K4-H", [1, 4, 3])],
    eat: [L("K2-D", [1, 3, 5]), L("K2-E", [1, 2])],
    move: [L("K2-F", [1, 3, 4])],
    bank: [L("K2-I", [1, 2, 4])],
    sick: [L("K2-H", [2, 3, 4])],
    friends: [L("K2-L", [1, 2]), L("K4-K", [3, 4])],
    hobby: [L("K2-K", [1, 2, 3, 4, 5])],
    jobstart: [L("K5-A", [1, 2, 3]), L("K5-B", [1, 2, 3]), L("K5-C", [1, 2])],
    shop: [L("K5-D", [1, 2, 3]), L("K5-E", [1, 2]), L("K5-F", [1, 2])],
    serve: [L("K5-J", [1, 2, 3])],
    trouble: [L("K5-K", [1, 2, 3, 4])],
    polite: [L("K7-F", [1, 2]), L("K7-G", [1, 3])],
    gram: [L("K6-A", [1, 4, 5, 6]), L("K6-B", [1, 2, 3]), L("K6-D", [1])],
    gram2: [L("K6-E", [1, 2, 3]), L("K6-G", [1, 4]), L("K6-H", [1, 2, 4]), L("K6-I", [1, 8]), L("K6-J", [1, 2, 4])],
    tpinfo: [L("TP-A", [1, 2, 3, 5, 6])],
    tp1w: [L("TP-G", [1, 2])],
    tp1l: [L("TP-B", [1, 2, 3, 4, 5, 6])],
    tp1r: [L("TP-C", [1, 2, 3, 4, 5])],
    tp1m: [L("TP-H", [0, 1])],
    tp2: [L("TP-G", [3, 4]), L("TP-D", [1, 2, 3, 4]), L("TP-F", [1, 2, 3, 4]), L("TP-E", [1, 3]), L("TP-H", [2, 3])],
    kclass: [L("K4-A", [1, 2, 3, 4])], dorm2: [L("K4-I", [1, 2])], campus2: [L("K4-K", [1, 2, 3])],
    career: [L("K4-L", [2])],
    meet: [L("K2-A", [3, 4]), L("K3-C", [1, 2, 3, 5])], office: [L("K2-I", [5]), L("K3-Q", [2, 4]), L("K2-L", [1, 3])], worktalk: [L("K3-F", [1]), L("K3-H", [1, 2, 3, 5]), L("K3-B", [1, 2])], when: [L("K2-C", [3, 4, 5])], tpbasic: [L("TP-A", [1, 6])],
    trip: [L("K2-J", [1]), L("K2-K", [4]), L("K2-G", [6])], Lf: [L("LS-F", [1, 2, 3, 6])],
    Ld: [L("LS-D", [1, 2, 3, 4, 5])], Ldw: [L("LS-D", [2, 8])], Le: [L("LS-E", [1, 2, 3, 4]), L("LS-A", [1, 5])], Lb: [L("LS-B", [1, 2, 3, 4])], Lk: [L("LS-I", [1, 2, 3])], Lh: [L("LS-H", [1, 2, 3, 4, 5])]};
  const ST = (t, keys, note) => ({t, keys, note});
  function recipe(o){ const S = [], base = o.lv >= 3 ? null : ["basics"], hg = o.lv <= 1;
    if (o.lv >= 3) S.push(ST("아는 말 빠르게 확인", ["@K2-A", "@K2-C"], "In the group review, mark ★ on the words you know and review only the rest."));
    const first = extra => { if (base) S.push(ST("첫인사·숫자", base.concat(extra || []))); if (hg) S.push(ST("한글 첫걸음", ["hangul"], "Hangeul has 24 letters. Learn them in a few days; you will need the romanization less and less.")); };
    const W = {
      study: () => { first(["intro"]); S.push(ST("입학과 등록", ["arrive"])); S.push(ST("강의실에서", ["klass"])); S.push(ST("수강 신청과 출석", ["sched"])); S.push(ST("과제와 시험", ["tasks"])); S.push(ST("교수님과 선배", ["prof"]));
        S.push(ST("학교 듣기", ["Le"], "Listen to the whole talk once, then replay only the sentences you missed.")); S.push(ST("문장의 뼈대", ["gram"], "Before adding more words, sort out word order and sentence endings once.")); },
      life: () => { first(["intro"]); S.push(ST("도착과 정착", ["settle"])); S.push(ST("기숙사와 집", ["dorm"])); S.push(ST("먹고·사고·타기", ["eat", "move"])); S.push(ST("은행·병원", ["bank", "sick"])); S.push(ST("친구와 약속", ["friends"])); S.push(ST("귀 열기", ["Ld"], "Listen to the short dialogues to the end, then replay only the sentences you missed.")); },
      lang: () => { first(["intro"]); S.push(ST("한국어 수업", ["kclass"])); S.push(ST("입학과 등록", ["arrive"])); S.push(ST("기숙사", ["dorm2"])); S.push(ST("먹고·사고·타기", ["eat", "move"])); S.push(ST("문장의 뼈대", ["gram"], "Before adding more words, sort out word order and sentence endings once.")); S.push(ST("귀 열기", ["Le"])); S.push(ST("캠퍼스 생활", ["campus2"])); },
      kjob: () => { first(); S.push(ST("자기소개와 면접", ["meet"])); S.push(ST("회사 높임말", ["polite"], "At a Korean company, use polite speech with everyone older or above you.")); S.push(ST("숫자·날짜·시간", ["when"])); S.push(ST("전화와 약속", ["office"])); S.push(ST("일할 때 쓰는 말", ["worktalk", "career"])); S.push(ST("TOPIK 알아보기", ["tpbasic"], "Many Korean companies ask for a TOPIK level.")); S.push(ST("귀 열기", ["Ld"])); },
      travel: () => { first(); S.push(ST("먹고·사고·타기", ["eat", "move"])); S.push(ST("날씨와 여행", ["trip"])); S.push(ST("아플 때", ["sick"])); S.push(ST("안내 방송 듣기", ["Lf"], "Station and airport announcements: catch the place names and numbers first.")); },
      work: () => { first(); S.push(ST("알바 시작하기", ["jobstart"])); S.push(ST("가게에서 일하기", ["shop"])); S.push(ST("손님 응대", ["serve"])); S.push(ST("높임말", ["polite"], "Use polite speech (-요, -습니다) with customers and your boss.")); S.push(ST("문제가 생기면", ["trouble"])); S.push(ST("귀 열기", ["Ldw"])); S.push(ST("진로와 취업", ["career"])); },
      topik: () => { first(); S.push(ST("TOPIK 알아보기", ["tpinfo"])); S.push(ST("문장의 뼈대", ["gram"])); S.push(ST("TOPIK I 어휘·문법", ["tp1w"])); S.push(ST("TOPIK I 듣기", ["tp1l"])); S.push(ST("TOPIK I 읽기", ["tp1r"])); S.push(ST("모의고사", ["tp1m"], "Try a mini mock test early to see your level, then fill the gaps."));
        if (o.lv >= 3) S.push(ST("TOPIK II", ["tp2"])); },
      free: () => { first(); S.push(ST("생활 장면", ["eat", "move"])); S.push(ST("취미와 여가", ["hobby"])); S.push(ST("이야기와 K-POP", ["Lb", "Lk"])); S.push(ST("문장의 뼈대", ["gram"])); }};
    (W[o.who] || W.study)();
    if (o.lv === 2) S.splice(Math.min(2, S.length), 0, ST("발음 다듬기", ["sound"], "You can read Hangeul: turn off the romanization now and then and read the letters."));
    if (o.lv >= 3 && o.who !== "topik") S.push(ST("문장 넓히기", ["gram2"]));
    if (o.lv >= 3 && o.who !== "work") S.push(ST("높임말·말씨", ["polite"]));
    if (o.lv === 4) S.push(ST("뉴스 듣기", ["Lh"]));
    return S; }
  const DAYS = {w1: 7, m1: 30, m3: 90, here: 30, none: 30};
  /* groups for filling the time, in this order (TOPIK, 전북생활, 대한민국 and 도움말 are pages, not lessons) */
  const FILL = () => { const out = [], seen = new Set(); ["K2", "K4", "LS", "K6", "K7", "K5", "K1"].forEach(a => IDX.forEach(r => { const s = subOf(r[0]); if (areaOf(r[0]) === a && !seen.has(s)){ seen.add(s); out.push(s); } })); return out; };
  function plan(o){ const used = new Set(), S = [];
    recipe(o).forEach(s => { const b = [];
      s.keys.forEach(k => { if (k[0] === "@"){ const r = k.slice(1) + "-99"; if (byCode.has(r) && !used.has(r)){ used.add(r); b.push(r); } return; }
        (K[k] || []).forEach(list => list.forEach(x => { if (!used.has(x)){ used.add(x); b.push(x); } })); });
      if (!b.length) return;
      S.push({t: s.t, note: s.note || "", b, rv: null}); });
    const budget = Math.round(DAYS[o.time] * o.daily / 10);
    { let n = S.reduce((a, s) => a + s.b.length + (s.rv ? 1 : 0), 0);
      for (const sb of FILL()){ if (n >= budget) break;
        const b = IDX.filter(r => subOf(r[0]) === sb && ok(r[0]) && r[3] !== "info" && !used.has(r[0])).map(r => r[0]); if (!b.length) continue; b.forEach(x => used.add(x));
        const r = byCode.has(sb + "-99") && !used.has(sb + "-99") ? sb + "-99" : null;
        S.push({t: ((SUBS[sb] || [sb])[0]), note: "", b, rv: null, more: 1}); n += b.length + (r ? 1 : 0); } }
    /* = SpeakWorld v1.211.2 (RYU 2026-12-18 "소분류의 모든 항목과 종합정리를 끝내야 해당 소분류가 끝나는 것"): a group's review (-99) comes only once every lesson of that group is in the path,
       at the end of the stage that holds its last lesson (a stage can end with more than one); a group the path covers only in part gets no review; groups without one end with their lessons */
    { const inP = new Map(); S.forEach((s, i) => s.b.forEach(x => inP.set(x, i))); const subs = new Set(IDX.map(r => subOf(r[0])));
      subs.forEach(sb => { const r = sb + "-99"; if (!byCode.has(r) || inP.has(r)) return; const all = IDX.filter(x => subOf(x[0]) === sb && ok(x[0]) && x[3] !== "info").map(x => x[0]);
        if (!all.length || !all.every(x => inP.has(x))) return; const at = Math.max(...all.map(x => inP.get(x))); S[at].b.push(r); inP.set(r, at); }); }
    let c = 0; S.forEach(s => { s.in = c < budget; c += s.b.length + (s.rv ? 1 : 0); });
    const prep = (o.who === "travel" ? ["KR-I-01", "KR-I-02"] : o.who === "kjob" ? ["KR-G-01", "KR-D-02", "KR-G-02"] : o.time === "here" ? ["KR-G-04", "KR-G-01", "KR-F-03"] : ["KR-G-01", "KR-G-04", "KR-F-03"]).filter(x => byCode.has(x));
    return {S, prep, n: c, budget}; }
  return {plan};
})();

/* ---- choices: [key, emoji, label, small, Korean label (side panel)] ---- */
/* RYU 2026-12-11: "Jey는 외국인을 위한 것이라서 목적이 많이 다를 수 있어", "현지 한국인 회사 취업도 있을 수 있어" → 8 purposes of Jey's own */
const WHO = [["study", "🎓", "University study", "Classes, assignments, professors", "유학·대학 생활"], ["lang", "🏫", "Korean language course", "Language school, exchange", "어학연수"], ["life", "🏠", "Living in Korea", "Dorm, bank, hospital, friends", "한국 생활"], ["work", "💼", "Part-time job", "Find a job and work in Korean", "아르바이트"],
  ["kjob", "🏢", "Job at a Korean company", "In Korea or in my country", "한국 회사 취업"], ["topik", "📝", "TOPIK exam", "Get a TOPIK level", "TOPIK 시험"], ["travel", "✈️", "Travel in Korea", "Food, transport, places to see", "한국 여행"], ["free", "🌱", "Just for fun", "K-pop, dramas, culture", "그냥 재미로"]];
const LVL = [[0, "🐣", "Total beginner", "I can't read Hangeul yet", "처음이에요"], [1, "👋", "A few words", "Hello, thank you", "몇 마디 알아요"], [2, "📖", "I can read Hangeul", "Even if slowly", "한글을 읽어요"], [3, "💬", "Simple conversation", "About TOPIK 1–2", "간단한 대화"], [4, "🎧", "Intermediate or higher", "TOPIK 3 or higher", "중급 이상"]];
const HOWS = [["listen", "🔁", "Listen and repeat", "Ears first", "듣고 따라 하기"], ["words", "🃏", "Words first", "See the words first", "단어부터"], ["quiz", "✅", "With quizzes", "Learn by solving", "문제 풀면서"], ["read", "📝", "Reading", "See and read aloud", "읽으며"], ["story", "📻", "Listening to stories", "Whole dialogues", "이야기 듣기"], ["auto", "✨", "Not sure", "Jey will choose", "제이가 정해요"]];
const TIME = [["w1", "within a week", "1주 안"], ["m1", "in about a month", "한 달쯤"], ["m3", "in 3 months or more", "석 달 이상"], ["here", "I'm already in Korea", "이미 한국"], ["none", "I'm not planning to come to Korea", "안 가요"]];
const DAILY = [[10, "{n} min", "10분"], [20, "{n} min", "20분"], [30, "{n} min", "30분"], [60, "{n} min", "60분"], [90, "{n}+ min", "90분 이상"]];
const dl = r => U(r[1], {n: r[0]});
const lab = (A, k) => { const r = A.find(x => x[0] === k); return r ? (A === DAILY ? dl(r) : U(A === TIME ? r[1] : r[2])) : ""; };
const kol = (A, k) => { const r = A.find(x => x[0] === k); return r ? r[r.length - 1] : ""; };
const WHOS = {study: "university study", lang: "a Korean language course", life: "life in Korea", work: "a part-time job", kjob: "a job at a Korean company", topik: "the TOPIK exam", travel: "travel in Korea", free: "fun"};
const HOWW = {listen: "listening and repeating", words: "starting with words", quiz: "solving quizzes", read: "reading aloud", story: "listening to stories", auto: "listening and repeating"};
let GD = st.get(GK, null); if (GD && GD.o && GD.o.daily === 40) GD.o.daily = 60;
/* RYU 2026-12-18 "학습안내를 선택하지 않은 경우, 기존에 수강했던 묶음들을 보고 내 공부길을 자동으로 설정, 본인이 설정하면 그것이 우선":
   until the learner picks anything (GD.cust), purpose / level / minutes a day come from the lessons studied (S.seen) and the last 7 days' study time. */
function auto(){ const seen = Object.keys(S.seen || {}).filter(c => !/^HP-/.test(c)), n = seen.length; if (!n) return null;
  const by = {}; seen.forEach(c => { const a = c.split("-")[0]; by[a] = (by[a] || 0) + 1; }); const sh = a => (by[a] || 0) / n;
  const who = sh("TP") >= .25 ? "topik" : sh("K3") >= .2 ? "kjob" : sh("K5") >= .2 ? "work" : sh("K4") >= .2 ? "study" : sh("JB") >= .2 ? "life" : sh("KR") >= .3 ? "travel" : DEF.who;
  const lv = n <= 3 || sh("K1") >= .4 ? 1 : n < 25 ? 2 : n < 80 ? 3 : 4;
  let daily = DEF.daily; try { const T = (st.get(LK + "time", {}) || {}).d || {}, ds = Object.keys(T).sort().slice(-7).map(k => T[k] / 60).filter(m => m >= 1);
    if (ds.length){ const m = ds.reduce((a, b) => a + b, 0) / ds.length; daily = m <= 15 ? 10 : m <= 25 ? 20 : m <= 45 ? 30 : 60; } } catch (e) {}
  return {who, lv, daily}; }
const isAuto = () => !(GD && GD.cust) && !!auto();
const O = () => Object.assign({}, DEF, GD && GD.cust ? GD.o : (auto() || GD && GD.o || {}));
const saveGD = (o, cust) => { GD = {o: Object.assign({}, DEF, o), cust: cust != null ? cust : !!(GD && GD.cust), at: Date.now()}; st.set(GK, GD); try { drawMine(); } catch (e) {} try { window.SIDEP && SIDEP.redraw(); } catch (e) {} };
let GSUB = Math.min(4, Math.max(0, +st.get(LK + "gsub", 0) || 0)), WZ = 0, WA = {}, POP = "", OPEN = new Set(innerWidth > 760 ? [0] : []);
const GOq = () => location.hash === "#guide";
const isNew = () => !Object.keys(S.seen || {}).length;
let GCK = st.get(CK, {});
/* v1.178.0 (RYU 2026-12-17, = SW v1.206.0 "수강한 묶음을 자동으로 체크"): a lesson studied over 1 minute (S.seen) gets a pale ✓ by itself; the learner's own tick stays the dark ✓.
   ck(b): 2 = own tick (GCK = day), 1 = auto (studied, no own mark), 0 = none; GCK "x" = the learner turned an auto ✓ off. Tap: pale → dark → off → dark … */
const ck = b => { const v = GCK[b]; return v === "x" ? 0 : v ? 2 : (S.seen && S.seen[b]) ? 1 : 0; }, pSeen = b => ck(b) > 0, tday = b => { const k = ck(b); return k === 2 ? GCK[b] : k === 1 ? S.seen[b] : ""; };
const MODE = {listen: "learn", words: "cards", quiz: "quiz", read: "learn", story: "learn", auto: "learn"};
function seqOf(R){ const q = []; R.S.forEach(s => { s.b.forEach(b => q.push(b)); if (s.rv) q.push(s.rv); }); return q; }
function wordsOf(o, R){ const inn = R.S.filter(s => s.in).reduce((a, s) => a + s.b.length + (s.rv ? 1 : 0), 0);
  const d = U({w1: "1 week until you come", m1: "1 month until you come", m3: "3 months until you come", here: "One month in Korea", none: "One month of study"}[o.time]);
  const lv = U(["Learn Hangeul first (it takes only a few days), then sounds and greetings", "Skip what you know quickly and spend your time on new words", "You read Hangeul: turn off the romanization now and then and read the letters", "Just check greetings and numbers; spend your time on longer sentences", "Just check daily scenes; widen your ears with news and lectures"][o.lv]);
  const how = U({listen: "Listen to each sentence 3 times and say it aloud", words: "Look at the word cards first and mark ★ on words you know", quiz: "Do the quiz first, then review only the sentences you missed", read: "Read the pairs and dialogues aloud", story: "Listen to the whole dialogue, then replay only the hard sentences", auto: "Listen to each sentence 3 times and say it aloud"}[o.how]);
  return {lead: U("{d}, {m} min a day: about {n} lessons.", {d, m: o.daily, n: Math.min(inn, R.budget)}), body: lv + ". " + how + "."}; }
const TIPS = o => [o.lv <= 1 ? ["Hangeul first", "Hangeul has 24 letters. Learn them in a few days; you will need the romanization less and less."] : ["Read the letters", "Turn off the romanization now and then and read only Hangeul."],
  o.time === "w1" ? ["Only what you need", "In one week, greetings, numbers, ordering and asking the way are enough."] : ["Group review at each stage end", "At the end of each stage, review only the words without ★ in the group review."],
  ({study: ["Classroom Korean", "Learn 10 classroom expressions first: what professors say and how to ask."], life: ["Daily problems first", "Start with what you face right away: dorm, bank, phone, hospital."], work: ["Polite speech", "Use polite speech (-요, -습니다) with customers and your boss."], topik: ["Mock tests early", "Try a mini mock test early to see your level, then fill the gaps."], lang: ["Use it in class", "Say one new sentence from the app to your teacher or classmates every day."], kjob: ["Polite speech first", "At work, polite speech (-요, -습니다) and titles (팀장님, 선배님) matter most."], travel: ["Point and say", "Learn the sentences for ordering, prices and asking the way; say them with a smile."], free: ["A little every day", "Even 10 minutes at the same time every day works best."]})[o.who]].map(x => [U(x[0]), U(x[1])]);
const SETS = {listen: ["3", .8], words: ["2", 1], quiz: ["2", 1], read: ["1", 1], story: ["1", 1], auto: ["3", .9]};

/* ---- drawing ---- */
const no = b => { try { return ordParts(b).join(""); } catch (e) { return b; } };
const hd = (ko, sm, side) => `<div class="ghd"><div class="tt row"><span class="mgl ko">${esc(ko)}</span><span class="mgk">${sm}</span></div><span class="mgw ko" aria-hidden="true">${esc(ko)}</span>${side ? `<span class="side">${side}</span>` : ""}</div>`;
const mins = n => U("{n} min", {n});
const brow = b => { const k = ck(b), sn = k > 0, rv = isRv(b), tr = btr(b), lb = k === 1 ? U("Studied over 1 minute (tap to tick)") : sn ? U("Done (tap to undo)") : U("Tick when done");
  return `<div class="gbr${sn ? " done" : ""}${rv ? " rv" : ""}"><button type="button" class="gck${k === 1 ? " auto" : ""}" data-gck="${esc(b)}" aria-pressed="${sn}" aria-label="${esc(lb)}" title="${esc(lb)}"><i aria-hidden="true">✓</i></button><button type="button" class="gbgo" data-gst="${esc(b)}"><span class="no">${esc(no(b))}</span><span class="tx"><b class="ko">${esc(bko(b))}</b>${tr ? `<small>${esc(tr)}</small>` : ""}</span><span class="st">${esc(k === 2 ? U("Done") : k === 1 ? U("Studied") : rv ? U("Stage check") : mins(10))}</span></button></div>`; };
function pathCard(o, R, q){ const L = R.S;
  return `<div class="gcard gpath">${hd("내 공부 길", esc(U("My study path")) + " · " + esc(U("{s} stages · {n} lessons", {s: L.length, n: q.length})))}<ol class="stl">${L.map((s, i) => { const all = s.b.concat(s.rv ? [s.rv] : []), d = all.filter(pSeen).length, op = OPEN.has(i);
    return `<li class="${op ? "op" : ""}${d === all.length ? " fin" : ""}"><button type="button" class="sth" data-gstg="${i}" aria-expanded="${op}"><i>${d === all.length ? "✓" : i + 1}</i><span class="stt"><b class="ko">${esc(s.t)}</b><small> · ${esc(U("{n} lessons", {n: all.length}))}${s.in ? "" : " · " + esc(U("extra"))}</small></span><span class="gpb"><i style="width:${Math.round(d / all.length * 100)}%"></i></span><em aria-hidden="true">▾</em></button>${op ? `<div class="gstb">${all.map(brow).join("")}${s.note ? `<p class="snote"><span class="se" aria-hidden="true">💡</span><span>${esc(U(s.note))}</span></p>` : ""}</div>` : ""}</li>`; }).join("")}</ol>
   ${R.prep.length ? `<p class="snote prep"><span class="se" aria-hidden="true">🧳</span><span>${esc(U(o.time === "here" ? "Also read these pages:" : "Before you come, also read these pages:"))} ${R.prep.map(b => `<button type="button" class="glink ko" data-gst="${esc(b)}">${esc(bko(b))}</button>`).join(" · ")}</span></p>` : ""}</div>`; }
let TDO = false;
function todayCard(o, q){ const per = o.daily / 10, td = MINE.day(new Date()), done = q.filter(b => tday(b) === td), todo = q.filter(b => !pSeen(b)).slice(0, per), nx = todo, started = q.some(pSeen);
  /* SW v1.211.0 (RYU 2026-12-18 "체크했는데 자동으로 앞으로 이동하지 않음" → chose 이어지는 목록): always the next <per> unticked lessons, so each tick brings the next one up; today's ticks fold into "✓ 오늘 한 것 n ▾" (tap opens) */
  if (!nx.length && !done.length) return `<div class="gcard gtoday">${hd("다 했어요!", esc(U("All done!")))}<p class="gdone">🎉 ${esc(U("You've ticked every lesson on this path. Make a new path with another purpose or level."))}</p></div>`;
  const how = U({listen: "Listen to each sentence 3 times and say it aloud", words: "Word cards first; mark ★ on words you know", quiz: "Quiz first, then only the sentences you missed", read: "Read the pairs and dialogues aloud", story: "Listen to the whole dialogue, then only the hard sentences", auto: "Listen to each sentence 3 times and say it aloud"}[o.how]);
  const [hk, hs] = done.length >= per ? ["오늘 할 일 끝! 🎉", "Done for today!"] : started ? ["오늘 할 일", "Today's lessons"] : ["오늘은 이것부터", "Start with these today"];
  return `<div class="gcard gtoday">${hd(hk, esc(U(hs)), `${done.length ? `${Math.min(done.length, per)}/${per} · ` : ""}${esc(U("about {n} min", {n: o.daily}))}`)}<div class="tlist">${nx.map(brow).join("")}${nx.length ? "" : `<p class="gdone">🎉 ${esc(U("You've ticked every lesson on this path."))}</p>`}</div>${done.length ? `<button type="button" class="gdol" data-gdol="1" aria-expanded="${TDO}"><span>✓ 오늘 한 것 <b>${done.length}</b><small>${esc(U("Done today"))}</small></span><em aria-hidden="true">▾</em></button>${TDO ? `<div class="tlist tdone">${done.map(brow).join("")}</div>` : ""}` : ""}<p class="gckh">☑ ${esc(U("A lesson studied over 1 minute gets a pale ✓ by itself. When you finish it, tap the box on the left for a dark tick. A ticked lesson moves down to “Done today” and the next one comes up."))}</p>
   <div class="startbar"><span>💡 ${esc(how)}</span>${todo.length ? `<button type="button" class="gstart" data-gst="${esc(todo[0])}">▶ ${esc(U(started ? (done.length >= per ? "One more lesson" : "Continue") : "Start the first lesson"))}</button>` : ""}</div></div>`; }
const curSet = () => { const r = $("repSel"), a = $("rateSel"); return [r ? r.value : S.rep, a ? +a.value : +S.rate]; };
const repT = v => v === "0" ? "∞" : v + "×";
function tipsCard(o){ const s = SETS[o.how], [cr, ca] = curSet(), eqR = cr === s[0], eqA = Math.abs(ca - s[1]) < .01;
  const rw = (k, cur, rec, eq) => `<dt>${esc(k)}</dt><dd>${cur}${eq ? "" : `<small class="rec">${esc(U("suggested {v}", {v: rec}))}</small>`}</dd>`;
  return `<div class="g2c"><div class="gcard">${hd("핵심 3가지", esc(U("3 key points")))}<ul class="tips">${TIPS(o).map((x, i) => `<li><i>${i + 1}</i><b>${esc(x[0])}</b><span>${esc(x[1])}</span></li>`).join("")}</ul></div>
   <div class="gcard gsetc">${hd("추천 설정", esc(U("Suggested settings")))}<div class="gbody"><dl class="sets">${rw(U("Repeat"), repT(cr), repT(s[0]), eqR)}${rw(U("Speed"), "x " + ca.toFixed(1), "x " + s[1].toFixed(1), eqA)}<dt>${esc(U("Start screen"))}</dt><dd>${esc(U({learn: "Sentences", cards: "Word cards", quiz: "Quiz"}[MODE[o.how]]))}</dd></dl>
   ${eqR && eqA ? `<p class="gsame">✓ ${esc(U("Same as suggested"))}</p>` : `<button type="button" class="gbtn" data-gset="1">⚙ ${esc(U("Use the suggested settings"))}</button>`}${o.lv <= 1 ? `<p class="later"><b>${esc(U("You can leave these for later:"))}</b> <span class="ko">단어공부 · TOPIK</span>. ${esc(U("It's fine to do them after the path."))}</p>` : ""}
   <div class="gsetf"><button type="button" class="glink" data-gsets="1">⚙ ${esc(U("Change settings"))} →</button></div></div></div></div>`; }
/* v1.164.0 (RYU 2026-12-15, 개선 14): a span, not a <button>, so a long blank wraps with the sentence (a button never breaks across lines);
   role=button + tabindex + Enter/Space below keep it a button for keyboards and screen readers */
/* v1.180.2 (점검 9번): "in about a month" (16) broke inside and left "month ▾." alone on PC; a blank of up to 20 letters stays on one line */
const blank = (k, txt) => `<span role="button" tabindex="0" class="gbl${POP === k ? " open" : ""}${String(txt).length <= 20 ? " nw" : ""}" data-gbl="${k}" aria-expanded="${POP === k}">${esc(txt)}<i aria-hidden="true">▾</i></span>`;
document.addEventListener("keydown", e => { const t = e.target; if ((e.key === "Enter" || e.key === " ") && t && t.matches && t.matches("#guide .gbl[data-gbl]")){ e.preventDefault(); t.click(); } });
function popHTML(o){ const ch = (A, k, v, f) => `<div class="gchs">${A.map(r => `<button type="button" class="gch${r[0] === v ? " on" : ""}" data-gpick="${k}:${r[0]}" aria-pressed="${r[0] === v}">${esc(f(r))}</button>`).join("")}</div>`;
  const t4 = r => r[1] + " " + U(r[2]);
  return {who: ch(WHO, "who", o.who, t4), time: ch(TIME, "time", o.time, r => U(r[1])), lv: ch(LVL, "lv", o.lv, t4), d: ch(DAILY, "daily", o.daily, dl), how: ch(HOWS.filter(h => h[0] !== "auto"), "how", o.how, t4)}[POP] || ""; }
/* the sentence with blanks: the template comes whole from the translation (word order differs), the blanks go in at {who} {time} {lv} {d} {how} */
const fill = (t, m) => esc(t).replace(/\{(who|time|lv|d|how)\}/g, (x, k) => m[k]);
function welcome(o, R, q){ const W = wordsOf(o, R), stt = q.some(pSeen);
  const msg = !GD || !GD.cust ? (isAuto() ? `<b>${esc(U("Welcome back!"))}</b><br>${esc(U("Jey set this path from the lessons you have studied. Tap the underlined words to change it."))}` : stt ? `<b>${esc(U("Welcome back!"))}</b><br>${esc(W.lead)}` : `<b>${esc(U("Welcome! Nice to meet you."))}</b><br>${esc(U("Jey has picked the most common basic path. Start as it is, or tap the underlined words to make it yours."))}`)
    : `<b>${esc(U("Your path for {who}!", {who: U(WHOS[o.who])}))}</b><br>${esc(W.lead)} ${esc(W.body)}`;
  const m = {who: blank("who", U(WHOS[o.who])), time: blank("time", lab(TIME, o.time)), lv: blank("lv", lab(LVL, o.lv)), d: blank("d", lab(DAILY, o.daily)), how: blank("how", U(HOWW[o.how]))};
  return `<div class="gcard wz welcome"><div class="wzh"><img src="img/jey/${GD && GD.cust ? "byeori" : "jey"}.webp" alt=""><div class="bub2">${msg}</div></div>
   <div class="gsent"><div class="gqn">✎ ${esc(U("Make it mine"))} <small>${esc(U("Tap the underlined words"))}</small></div>
   <div class="sp">${fill(U(o.time === "here" || o.time === "none" ? "I'm learning Korean for {who}, and {time}." : "I'm learning Korean for {who}, and I come to Korea {time}."), m)}<br>${fill(U("My Korean: {lv}. I'll study {d} a day by {how}."), m)}</div>
   ${POP ? `<div class="gpop" role="dialog">${popHTML(o)}</div>` : ""}
   <div class="wzgo"><button type="button" class="glink" data-gwz="1">${esc(U("Set it up with Jey, one question at a time"))} →</button></div></div></div>`; }
function wizard(){ const tiles = (A, k) => `<div class="tiles">${A.map(r => `<button type="button" class="tile${WA[k] === r[0] ? " on" : ""}" data-gw="${k}:${r[0]}" aria-pressed="${WA[k] === r[0]}"><span class="em" aria-hidden="true">${r[1]}</span><b>${esc(U(r[2]))}</b><small>${esc(U(r[3]))}</small></button>`).join("")}</div>`,
    chips = (A, k, f) => `<div class="gchs">${A.map(r => `<button type="button" class="gch${WA[k] === r[0] ? " on" : ""}" data-gw="${k}:${r[0]}" aria-pressed="${WA[k] === r[0]}">${esc(f(r))}</button>`).join("")}</div>`;
  const Q = {1: [U("Why are you learning Korean?"), tiles(WHO, "who")], 2: [U("How much Korean do you know?"), tiles(LVL, "lv")], 3: [U("When do you come to Korea? How long each day?"), `<div class="gsub2">${esc(U("Coming to Korea"))}</div>${chips(TIME, "time", r => U(r[1]))}<div class="gsub2">${esc(U("Each day"))}</div>${chips(DAILY, "daily", dl)}`], 4: [U("How do you like to study?"), tiles(HOWS, "how")]}[WZ];
  const bub = {1: `${esc(U("Hi! I'm Jey."))}<br>${esc(U("I'll ask just four questions and make a study path for you. It takes 30 seconds."))}`, 2: esc(U("{who}! Great.", {who: lab(WHO, WA.who)})), 3: esc(U(WA.lv <= 1 ? "It's fine to be a beginner. We'll start with Hangeul and sounds." : "Great, we'll move fast through what you know.")), 4: esc(U("Last question!"))}[WZ];
  const done = [["who", WHO], ["lv", LVL], ["time", TIME], ["daily", DAILY]].filter(([k]) => WA[k] != null).map(([k, A]) => `<span class="gtag">✓ ${esc(lab(A, WA[k]))}</span>`).join("");
  return `<div class="gcard wz"><div class="wzh"><img src="img/jey/${WZ === 1 ? "jey" : "jey_side"}.webp" alt=""><div class="bub2">${bub}</div></div>${done ? `<div class="gdn">${done}</div>` : ""}
   <div class="wzq"><div class="gqn">${esc(U("Question {n} / 4", {n: WZ}))}</div><h3>${esc(Q[0])}</h3>${Q[1]}</div>
   <div class="wzf"><span class="gdots" aria-hidden="true">${[1, 2, 3, 4].map(i => `<i class="${i < WZ ? "d" : i === WZ ? "n" : ""}"></i>`).join("")}</span>${WZ > 1 ? `<button type="button" class="gbtn ghost" data-gwn="prev">← ${esc(U("Back"))}</button>` : ""}${WZ === 3 && WA.time != null && WA.daily != null ? `<button type="button" class="gbtn" data-gwn="next">${esc(U("Next"))} →</button>` : ""}<button type="button" class="glink" data-gwn="skip">${esc(U(WZ === 1 ? "Skip to the basic path" : "Make my path with these"))} →</button></div></div>`; }
const COURSE = [["🎓", "First semester", "Classes, campus and professors", {who: "study", lv: 0, time: "m1", daily: 20, how: "listen"}], ["🏠", "Settling in Korea", "Dorm, bank, phone, hospital", {who: "life", lv: 1, time: "here", daily: 30, how: "listen"}], ["💼", "Ready for a part-time job", "Interview, work words, polite speech", {who: "work", lv: 2, time: "here", daily: 20, how: "words"}],
  ["📝", "TOPIK I in 3 months", "Grammar, listening, reading, mock tests", {who: "topik", lv: 1, time: "m3", daily: 60, how: "quiz"}], ["🏢", "Korean company job", "Interview, polite speech, phone calls", {who: "kjob", lv: 2, time: "none", daily: 30, how: "listen"}], ["✈️", "One week in Korea", "Food, transport, places to see", {who: "travel", lv: 0, time: "w1", daily: 30, how: "listen"}], ["💬", "One step further", "If you can chat: longer sentences and news", {who: "study", lv: 3, time: "here", daily: 30, how: "story"}], ["🌱", "Slowly from the start", "Hangeul, daily scenes and K-pop", {who: "free", lv: 0, time: "m3", daily: 10, how: "read"}]];
function courses(){
  return `<div class="gcard wz"><div class="wzh"><img src="img/jey/byeori.webp" alt=""><div class="bub2"><b>${esc(U("Suggested courses"))}</b><br>${esc(U("Popular paths. Tap a course to change your study path to it."))}</div></div></div>
   <div class="gcs">${COURSE.map(([em, t, d, o], i) => { const R = GE.plan(o), q = seqOf(R); return `<div class="gcard gc"><div class="ghd"><div class="tt"><b class="gct">${em} ${esc(U(t))}</b><span class="mgk">${esc(U(d))}</span></div></div><ol class="gcl">${R.S.slice(0, 4).map(s => `<li><b class="ko">${esc(s.t)}</b><small>${esc(U("{n} lessons", {n: s.b.length + (s.rv ? 1 : 0)}))}</small></li>`).join("")}</ol><div class="gcf"><span>${esc(U("{s} stages · {n} lessons", {s: R.S.length, n: q.length}))}</span><button type="button" class="gbtn" data-gcourse="${i}">${esc(U("Use this course"))}</button></div></div>`; }).join("")}</div>`; }
function howto(){ const T2 = [["🔁", "Sentences", "Tap a sentence to hear it and say it after. Change repeat (1–5, ∞) and speed with ⚙ in the bar below."], ["🃏", "Word cards", "Flip through the words. Mark ★ on words you know; they leave the group review."], ["✅", "Quiz", "Choose 1 of 4. See your score, then try only the wrong ones again."], ["🧾", "Group review 99", "The last lesson of each group: the words you learned, by level. See only the ones without ★."], ["▶▶", "Play all", "After one lesson it goes on to the next. Good for listening on the go."], ["🔍", "Search · Translate", "Find words and sentences, and translate what the app doesn't have."]];
  return `<div class="gcard wz"><div class="wzh"><img src="img/jey/jate.webp" alt=""><div class="bub2"><b>${esc(U("Study tips"))}</b><br>${esc(U("App features that help you learn Korean faster."))}</div></div></div><div class="gcs">${T2.map(t => `<div class="gcard gtip"><span class="em" aria-hidden="true">${t[0]}</span><b>${esc(U(t[1]))}</b><p>${esc(U(t[2]))}</p></div>`).join("")}</div>`; }
/* v1.164.0 (RYU 2026-12-15, 개선 13): 학습안내 → 도움말 (HP-B-01 처음 시작하기); HP-B-01 has the line back to #guide */
const HELPROW = () => `<a class="gdhelp" href="#HP-B-01"><span aria-hidden="true">📘</span><span class="gdt">${esc(U("How to use the app: buttons, playback, saving audio"))}</span><span class="gdgo">→ <span class="ko">도움말</span></span></a>`;
/* v1.206.0 (RYU 2026-12-21 "Jey에도 반영해줘", = SpeakWorld v1.223.0 B안): 04 수강 현황 = every study menu (not the hidden help menu, not info-only groups) → its groups →
   one small numbered square per lesson in one row per group. Studied = the path's own rule (pSeen: over 1 minute or ticked) → ✓; the group review -99 = dashed 🧾, not counted.
   Top card: total + per-menu bars (tap = scroll to that menu's card) + Continue. A square tap goes straight to that lesson (data-sgo); its title shows on hover. */
function status(){ const cur = S.code, pct = (a, b) => b ? Math.round(a * 100 / b) : 0, HID = META.hidden || [], pad = n => String(n).padStart(2, "0");
  const ps = AREAS.filter(a => !HID.includes(a[0])).map(a => { const subs = [...new Set(IDX.filter(r => areaOf(r[0]) === a[0]).map(r => subOf(r[0])))];
    const ss = subs.map((sb, k) => { const all = IDX.filter(r => subOf(r[0]) === sb && (isRv(r[0]) || r[3] !== "info")).map(r => r[0]), bs = all.filter(c => !isRv(c));
      return {sb, k, all, n: bs.filter(pSeen).length, t: bs.length}; }).filter(x => x.t);
    return {a, ss, n: ss.reduce((x, y) => x + y.n, 0), t: ss.reduce((x, y) => x + y.t, 0)}; }).filter(x => x.t);
  const N = ps.reduce((a, x) => a + x.n, 0), T2 = ps.reduce((a, x) => a + x.t, 0), bar = (n, t) => `<span class="gpb" aria-hidden="true"><i style="width:${pct(n, t)}%"></i></span>`, no = a => pad(areaNo(a[0]));
  const tip = c => { const o = ordParts(c), tr = btr(c); return `${o[0]}${o[1]} ${bko(c)}${tr ? " · " + tr : ""}${isRv(c) ? " · " + rvTag(c) : ""}`; };
  /* v1.215.0 (RYU 2026-12-24, = SW v1.236.0): a group review shows ★ known / all words only (no ✓, RYU "별표만 넣고 체크는 빼자"), box colour r2 / r1 / r0; still not in the n/N of this page */
  const sq = c => `<button type="button" class="gpq${isRv(c) ? " rv " + rvLv(c) : ""}${!isRv(c) && pSeen(c) ? " dn" : ""}${c === cur ? " cur" : ""}" data-sgo="${esc(c)}" title="${esc(tip(c))}" aria-label="${esc(tip(c))}">${isRv(c) ? `<small>${rvTag(c)}</small>` : pSeen(c) ? "✓" : esc(ordParts(c)[1])}</button>`;
  const subRow = x => `<div class="gps${x.n === x.t ? " fin" : ""}"><div class="gpsh"><span class="code">${pad(x.k + 1)}</span><b class="ko">${esc((SUBS[x.sb] || [x.sb])[0])}</b><small>${x.n}/${x.t}</small></div><div class="gpqs">${x.all.map(sq).join("")}</div></div>`;
  const head = `<div class="gcard gpsum"><div class="gpsl"><div class="gpbig"><b>${N}</b><span>${esc(U("/ {t} lessons studied", {t: T2}))}</span><em>${pct(N, T2)}%</em></div>${bar(N, T2)}
    <div class="gplg"><span><i class="lg dn">✓</i>${esc(U("Studied (over 1 minute, or ticked)"))}</span><span><i class="lg cur"></i>${esc(U("Lesson you were on"))}</span><span><i class="lg rv">★</i>${esc(U("Group review 99"))} · ${esc(U("Known"))}</span><span class="rvk"><i class="lg r2"></i>★ 100%<i class="lg r1"></i>★ 1–99%<i class="lg r0"></i>★ 0</span></div></div>
    <div class="gpmn">${ps.map(x => `<button type="button" class="gpmb" data-gpjump="${esc(x.a[0])}"><span class="no">${no(x.a)}</span><b class="ko">${esc(x.a[1])}</b>${bar(x.n, x.t)}<small>${pct(x.n, x.t)}%</small></button>`).join("")}</div>
    ${row(cur) ? `<button type="button" class="gbtn gpgo" data-sgo="${esc(cur)}">${esc(U("Continue"))} · <span class="ko">${esc(bko(cur))}</span> →</button>` : ""}</div>`;
  return head + ps.map(x => `<div class="gcard gpm" id="gpm-${esc(x.a[0])}"><div class="ghd"><div class="tt row"><b class="gct ko">${no(x.a)} ${esc(x.a[1])}</b><span class="mgk">${esc(U("{n} / {t} lessons", {n: x.n, t: x.t}))}</span></div><span class="side">${pct(x.n, x.t)}%</span></div><div class="gbody">${x.ss.map(subRow).join("")}</div></div>`).join(""); }
function view(){ const v = $("view"); if (!v || !GOq()) return; const o = O(); let h2;
  if (GSUB === 1) h2 = courses(); else if (GSUB === 2) h2 = howto() + HELPROW(); else if (GSUB === 3) h2 = status();
  else if (GSUB === 4) h2 = window.JC_BOOK ? JC_BOOK.shelf() : "";   /* v1.214.0: 05 교재 PDF (src/book.js) */
  else if (WZ) h2 = wizard();
  else { const R = GE.plan(o), q = seqOf(R); h2 = welcome(o, R, q) + `<div class="gcols">${todayCard(o, q)}${pathCard(o, R, q)}</div>` + tipsCard(o) + HELPROW(); }
  v.innerHTML = `<div id="guide" class="g2v">${h2}</div>`; if (POP) placePop(); }
/* the choice pills open right under the tapped blank, inside the sentence box (rects are zoomed on PC, top / left are not) */
function placePop(){ const g = $("guide"), bl = g && g.querySelector(`[data-gbl="${POP}"]`), pp = g && g.querySelector(".gpop"), bx = g && g.querySelector(".gsent"); if (!bl || !pp || !bx) return;
  const B0 = bx.getBoundingClientRect(), r = bl.getBoundingClientRect(), z = B0.width / (bx.offsetWidth || 1) || 1;
  pp.style.top = Math.round((r.bottom - B0.top) / z + 4) + "px"; const w = pp.offsetWidth, room = bx.clientWidth - 8; pp.style.left = Math.round(Math.max(8, Math.min((r.left - B0.left) / z, room - w))) + "px"; }

/* ---- menu tab, sub tabs, page ---- */
const _dg = drawGroups; drawGroups = function(){ _dg(); const g = $("groups"); if (!g) return; const on = GOq();
  /* v1.178.0 (RYU 2026-12-17, = SW v1.206.0): the tab sits at the end of the study tabs, right after TOPIK (before 대학생활) */
  if (!g.querySelector(".gdtab")){ const t = `<button class="group gdtab" type="button" data-gd="1" aria-pressed="false"><span class="gn ko">학습안내</span></button>`, tp = g.querySelector('[data-g="TP"]'); if (tp) tp.insertAdjacentHTML("afterend", t); else g.insertAdjacentHTML("afterbegin", t); }
  g.querySelectorAll(".group").forEach(b => { if (b.classList.contains("gdtab")) b.setAttribute("aria-pressed", String(on)); else if (on) b.setAttribute("aria-pressed", "false"); });
  if (on) showIn(g.querySelector(".gdtab")); };
const _ds = drawSubs; drawSubs = function(){ if (!GOq()) return _ds();
  $("subs").innerHTML = [["01", "내 공부 길"], ["02", "추천 코스"], ["03", "공부 요령"], ["04", "수강 현황"], ["05", "교재 PDF"]].map((x, i) => `<button class="sub" role="tab" type="button" data-gsub="${i}" aria-selected="${i === GSUB}"><span class="code">${x[0]}</span><span class="name ko">${x[1]}</span></button>`).join("");
  const si = $("sinfo"); if (si) si.replaceChildren(); };
const _sl = snapLater; snapLater = function(){ if (!GOq()) _sl(); };
const _r = render; render = function(){ const on = GOq(); H.classList.toggle("gdon", on); 
  if (!on || query) return _r();
  try { rvOff(); } catch (e) {} H.classList.remove("qon"); const cr = $("ctlrep"); if (cr) cr.hidden = true; view(); try { bootDone(); } catch (e) {} };
/* a lesson does not count as opened (내 진도, 10 s) while the guide is on screen */
if (window.ST && ST.lesson){ const _l = ST.lesson; ST.lesson = function(c, f){ if (GOq()) return; return _l.apply(this, arguments); }; }
/* v1.208.0 (RYU 2026-12-22, = SpeakWorld v1.225.0): 수강 현황 opened by a tap (the 학습안내 tab or its 04 chip) scrolls to the square of the current lesson,
   about 2/5 down the screen, and the square blinks twice. The page is drawn after the hash changes, so wait for the square (up to ~1 s). */
function toCur(n){ if (GSUB !== 3) return; requestAnimationFrame(() => { const c = GOq() && qs("#guide .gpq.cur"); if (!c || (n || 0) < 3){ if ((n || 0) < 60) toCur((n || 0) + 1); return; }
  const r = c.getBoundingClientRect(), still = matchMedia("(prefers-reduced-motion:reduce)").matches;
  scrollTo({top: Math.max(0, r.top + r.height / 2 + scrollY - innerHeight * .4), behavior: still ? "auto" : "smooth"}); c.classList.add("here"); }); }
function open(sub){ if (P.mode) stopPlay(); if (sub != null){ GSUB = sub; st.set(LK + "gsub", GSUB); } WZ = 0; POP = "";
  if (!GOq()){ location.hash = "guide"; const mb = qs("#app .menubox"); if (mb){ const y = mb.getBoundingClientRect().top + scrollY - 8; if (scrollY > y + 40) scrollTo({top: Math.max(0, y)}); } }
  else { drawSubs(); view(); }
  toCur(); }
/* leave the page at once without a hashchange (so a play button pressed in the dock is not stopped by route()) */
function closeNow(){ if (!GOq()) return; try { history.replaceState(null, "", "#" + S.code); } catch (e) {} H.classList.remove("gdon"); drawAll(); drawMine(); }
function start(id){ const o = O(); if (!GD) saveGD(o, false); const m = MODE[o.how], r = row(id);
  if (r && r[3] !== "info" && !isRv(id)){ S.mode = m; save(); }
  if (location.hash === "#" + id) route(); else location.hash = id; scrollTo({top: 0}); }
function setTo(o, cust){ saveGD(o, cust); OPEN = new Set(innerWidth > 760 ? [0] : []); view(); }
function finish(){ const o = Object.assign({}, O(), WA); if (o.how === "auto") o.how = "listen"; const any = Object.keys(WA).length; WZ = 0; WA = {}; if (any) setTo(o, true); else view(); }
/* RYU 2026-12-18 "설정하기 버튼을 누르면 자동으로 오늘 묶음으로 이동": only dock buttons that need a lesson (⌂, 🔍, ▶ lesson, ▶▶ all, play/speed…) leave this page;
   ⚙ settings, the install button and the dock size buttons keep it. */
const dockLeaves = el => { const b = el.closest && el.closest("#dock button"); return !!b && !b.closest(".dkset,.dkkey,.dkinst,.dkmin,.dkmx"); };
document.addEventListener("click", e => { const t = e.target.closest && e.target.closest("[data-gd],[data-gsub],[data-gst],[data-gstg],[data-gbl],[data-gpick],[data-gw],[data-gwn],[data-gwz],[data-gset],[data-gcourse],[data-sgo],[data-gck],[data-gsets],[data-gdol],[data-gpjump]");
  if (!t){ if (GOq()){ if (dockLeaves(e.target)) closeNow(); else if (POP && !(e.target.closest && e.target.closest(".gpop"))){ POP = ""; view(); } } return; }
  e.preventDefault(); e.stopPropagation(); const d = t.dataset;
  /* v1.206.1 (RYU 2026-12-21 "학습안내 메뉴를 선택하면 … 기존에 선택했던 소분류로", = SW v1.223.1): the tab opens the sub last chosen (LK+"gsub"); on the page itself it does nothing */
  if (d.gd){ if (GOq() && !WZ) return; open(); return; }
  if (d.gsub != null){ GSUB = +d.gsub; st.set(LK + "gsub", GSUB); WZ = 0; POP = ""; drawSubs(); view(); toCur(); return; }
  if (d.gck){ const b = d.gck; if (ck(b) === 2){ if (S.seen && S.seen[b]) GCK[b] = "x"; else delete GCK[b]; } else GCK[b] = MINE.day(new Date()); st.set(CK, GCK); { const tt = st.get(TK, {}); tt[b] = Date.now(); st.set(TK, tt); } if (!GD) saveGD(O(), false); view(); try { drawMine(); } catch (e2) {} try { SIDEP.redraw(); } catch (e2) {} return; }
  if (d.gdol){ TDO = !TDO; view(); return; }
  if (d.gpjump){ const c = $("gpm-" + d.gpjump); if (c){ const sk = $("stick"), hh = sk && !sk.hidden ? sk.offsetHeight : 0; scrollTo({top: Math.max(0, c.getBoundingClientRect().top + scrollY - hh - 12), behavior: "smooth"}); } return; }
  if (d.gst){ start(d.gst); return; }
  if (d.sgo){ start(d.sgo); return; }
  if (d.gstg != null){ const i = +d.gstg, y0 = t.getBoundingClientRect().top; OPEN = new Set(OPEN.has(i) ? [] : [i]); view(); const hh = qs(`#guide [data-gstg="${i}"]`); if (hh){ const dy = hh.getBoundingClientRect().top - y0; if (Math.abs(dy) > 1) scrollBy(0, dy); } return; }
  if (d.gbl){ POP = POP === d.gbl ? "" : d.gbl; view(); return; }
  if (d.gpick){ const [k, v] = d.gpick.split(":"), o = O(); o[k] = k === "lv" || k === "daily" ? +v : v; POP = ""; setTo(o, true); return; }
  if (d.gwz){ WZ = 1; WA = {}; view(); const g = $("guide"); if (g){ const y = g.getBoundingClientRect().top + scrollY - 90; if (scrollY > y) scrollTo({top: Math.max(0, y)}); } return; }
  if (d.gw){ const [k, v] = d.gw.split(":"); WA[k] = k === "lv" || k === "daily" ? +v : v; if (WZ === 3 && (WA.time == null || WA.daily == null)){ view(); return; } WZ++; if (WZ > 4) finish(); else view(); return; }
  if (d.gwn === "prev"){ WZ = Math.max(1, WZ - 1); view(); return; }
  if (d.gwn === "next"){ WZ = 4; view(); return; }
  if (d.gwn === "skip"){ finish(); return; }
  if (d.gset){ const s = SETS[O().how], rs = $("repSel"), ra = $("rateSel");
    if (rs){ rs.value = s[0]; rs.dispatchEvent(new Event("change", {bubbles: true})); } if (ra){ ra.value = String(s[1]); ra.dispatchEvent(new Event("change", {bubbles: true})); } view(); return; }
  if (d.gsets){ if (window.LSETS) LSETS.open(); return; }
  if (d.gcourse != null){ GSUB = 0; st.set(LK + "gsub", 0); drawSubs(); setTo(Object.assign({}, COURSE[+d.gcourse][3]), true); const mb = qs("#app .menubox"); scrollTo({top: Math.max(0, (mb || document.body).getBoundingClientRect().top + scrollY - 8)}); return; }
}, true);
document.addEventListener("keydown", e => { if (GOq() && e.key === "Escape" && POP){ POP = ""; view(); } });
document.addEventListener("change", e => { if (GOq() && !GSUB && !WZ && e.target && /^(repSel|rateSel)$/.test(e.target.id)) setTimeout(view, 0); });

/* NEXT on 내 학습: on this page the first unticked lesson of the path (the top of 오늘 할 일); in a path lesson the next unticked one after it; elsewhere the usual NEXT */
const _dm = drawMine; drawMine = function(){ _dm(); if (!GD) return; const b = qs("#mine .mn-nx"); let q; try { q = seqOf(GE.plan(O())); } catch (e) { return; }
  let nx; if (GOq()) nx = q.find(x => !pSeen(x)); else { const i = q.indexOf(S.code); if (i < 0) return; nx = q.slice(i + 1).find(x => !pSeen(x)); } if (!nx) return;
  if (b){ const nb = b.cloneNode(true); nb.addEventListener("click", () => start(nx)); const sp = nb.querySelector("span.ko"); if (sp) sp.textContent = bko(nx); const sm = nb.querySelector("small"); if (sm){ sm.classList.add("gdnx"); sm.innerHTML = "NEXT<span>" + esc(U("my path") + " " + (q.indexOf(nx) + 1) + "/" + q.length) + "</span>"; }   /* two lines (= SW v1.157.14, RYU "두줄로 내리는 것 검토") */ b.replaceWith(nb); } };

/* side panels of a learner who has not opened a lesson yet: everyone's numbers + the path they chose (always Korean, like the other panels) */
const NF = n => Number(n || 0).toLocaleString("en-US");
const SKEY = LK + "gdstats";
/* v1.178.0 (RYU 2026-12-17, = SW v1.206.0 "값이 0이더라도 그대로"): side panels always show the learner's own record, from 0; the new-learner view below is kept but off */
window.GDSIDE = {on: () => false, k: () => (isNew() ? "n" : "o") + (GD ? GD.at : 0) + ":" + Object.keys(GCK).length + ":" + (GOq() ? 1 : 0),
  left: () => { const d = st.get(SKEY, null), t = d && d.totals || {}, top = (d && d.top || []).map(r => [String(r[0]).replace(/^[a-z]+:/, ""), r[1]]).filter(r => ok(r[0]) && row(r[0])[3] !== "info").slice(0, 5);
    const td = d && d.daily && d.daily.length ? d.daily[d.daily.length - 1] : null;
    return `<div class="sc gsd"><div class="hd">함께 배우는 사람들</div>${d ? `<div class="n">${NF(t.devices)}<em>명</em></div><div class="s">한국어를 배운 사람${td ? ` · 최근 하루 ${NF(td[1])}명` : ""}</div><div class="s">묶음 ${NF(t.lessons)}번 공부 · 음성 ${NF(t.plays)}번 재생</div>` : `<div class="s">${navigator.onLine ? "통계를 불러오는 중이에요." : "인터넷에 연결되면 보여요."}</div>`}</div>` +
      (top.length ? `<div class="sc gsd"><div class="hd">많이 본 묶음</div><ol class="gtop">${top.map((r, i) => `<li data-sgo="${esc(r[0])}"><span class="no">${i + 1}</span><span class="nm">${esc(bko(r[0]))}</span></li>`).join("")}</ol></div>` : ""); },
  right: () => { const o = O(), R = GE.plan(o), q = seqOf(R), nx = q.filter(b => !pSeen(b)).slice(0, o.daily / 10);
    return `<div class="sc gsd"><div class="hd">내가 고른 길</div><ul class="gmy"><li><em>목적</em>${esc(kol(WHO, o.who))}</li><li><em>지금</em>${esc(kol(LVL, o.lv))}</li><li><em>한국</em>${esc(kol(TIME, o.time))} · 하루 ${o.daily}분</li><li><em>방법</em>${esc(kol(HOWS, o.how))}</li></ul><div class="s">${R.S.length}단계 ${q.length}묶음${GD && GD.cust ? "" : " · 기본 길"}</div><button type="button" class="glink" data-gd="1">✎ 바꾸기</button></div>` +
      `<div class="sc gsd"><div class="hd">오늘은 이것부터</div><ol class="gtop">${nx.map((b, i) => `<li data-sgo="${esc(b)}"><span class="no">${i + 1}</span><span class="nm">${esc(bko(b))}</span></li>`).join("")}</ol></div>`; }};
/* 기기 연결 (src/side.js mine / join): the choices and ticks of another device came in */
window.GDSYNC = () => { GCK = st.get(CK, {}); GD = st.get(GK, null); if (GOq()) view(); try { drawMine(); } catch (e) {} try { SIDEP.redraw(); } catch (e) {} };
window.JC_GUIDE = {open: () => open(0), book: () => open(4), redraw: () => view(), next: () => { try { return seqOf(GE.plan(O())).find(b => !pSeen(b)) || ""; } catch (e) { return ""; } },   /* today card (today.js) = the first lesson of 오늘 할 일 here */
   plan: o => GE.plan(Object.assign({}, DEF, o)), seq: o => seqOf(GE.plan(Object.assign({}, DEF, o)))};

/* first time: open here (not when the address names a lesson) */
const fromLink = byCode.has(decodeURIComponent(location.hash.replace(/^#/, "")));
/* v1.163.0 (2026-12-14): the address had no hash before this line → the intro (src/intro.js, runs after this file) still opens for a first visit */
window.JC_GDAUTO = location.hash.length <= 1;
/* v1.178.0 (RYU 2026-12-17, = SW v1.206.0 "호기심에 접속한 사람은 학습안내가 처음에 뜨면 부담"): no longer opens by itself for a new learner, only from its tab or #guide */
if (GOq()){ try { history.replaceState(null, "", "#guide"); } catch (e) {} drawAll(); drawMine(); }
else { drawGroups(); }
/* everyone's numbers for the side panels of a new learner, once a day */
if (false && isNew() && STATS_URL && navigator.onLine && !/^(localhost|127\.)/.test(location.hostname)){ const c = st.get(SKEY, null);
  if (!c || Date.now() - (c.at || 0) > 864e5) setTimeout(() => fetch(STATS_URL + "?stats=1", {cache: "no-store"}).then(r => r.json()).then(d => { if (d && d.totals){ d.at = Date.now(); st.set(SKEY, d); try { SIDEP.redraw(); } catch (e) {} } }).catch(() => {}), 3000); }
})();
