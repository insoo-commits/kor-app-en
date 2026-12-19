/* ---------- 우리 반 (반 코드) — MOCKUP (RYU 2026-12-19 "반코드는 모둠간 경쟁에서도 필요한데 시안 보여줘"), JeyCampus only.
   One class code serves two jobs:
   1) the teacher sees the class's study (time this week, bundles, days in a row, today's challenge) — proposal D1 (jeycampus-daily);
   2) 모둠 대항: the class is split into 모둠 (teams) that compete
      - every day: each member's FIRST 오늘의 도전 score (same rule as 나라별 대항) → 모둠 점수 = sum ÷ members, so a member who does not play counts 0
        (the whole team has to take part; a big team gets no edge), added up Mon–Sun → this week's 모둠 순위;
      - in class: the teacher presses 수업 중 겨루기 → every student gets the very same 10 questions (one seed, like the friend dare link),
        live board by 모둠 on the teacher's screen (projector), result card on each phone.
   Class code = 3 letters + 3 digits (KOR-472), Latin only so every keyboard can type it; join by code, QR or link #class/KOR-472.
   The teacher sees only the name a student typed for the class, never the record code. A student can leave the class.
   This mockup uses demo data only (DEMO below); nothing is sent. A real version needs Code.gs sheets "class" + "classlive".
   Spliced after game.js by build.js; game.js draws this as 게임 › 03 우리 반 (window.JC_CLASS.html()). */
(() => {
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]));
const NF = n => Number(n || 0).toLocaleString("en-US");
const head = (ko, sm, side) => `<div class="gmh"><div class="tt"><span class="mgl ko">${esc(ko)}</span><span class="mgk">${sm}</span></div>${side ? `<span class="side">${side}</span>` : ""}</div>`;
const flag = l => `<img class="gfl" src="img/flag/${esc(l)}.svg" alt="" loading="lazy">`;
const CK = "kolearn-en-class";
let V = "room"; try { V = sessionStorage.getItem(CK + "-v") || "room"; } catch (e) {}
const setV = v => { V = v; try { sessionStorage.setItem(CK + "-v", v); } catch (e) {} };

/* ---- demo class ---- */
const TEAMS = [{id: 1, em: "🐯", ko: "호랑이", c: "#E8833A"}, {id: 2, em: "🐬", ko: "돌고래", c: "#2F8FD8"}, {id: 3, em: "🦊", ko: "여우", c: "#C8553D"}, {id: 4, em: "🐼", ko: "판다", c: "#5B7F3A"}];
/* [name, lang, team, today's first challenge score (null = not yet), minutes this week, bundles this week, days in a row, last seen] */
const ST = [
  ["Minh", "vi", 1, 128, 96, 14, 9, "방금"], ["Aziz", "uz", 1, 141, 74, 11, 5, "12분 전"], ["Rina", "en", 1, null, 22, 3, 0, "2일 전"], ["Wei", "zh", 1, 117, 61, 9, 3, "1시간 전"], ["나", "en", 1, 132, 58, 8, 4, "지금", 1],
  ["Lan", "vi", 2, 136, 88, 12, 7, "5분 전"], ["Bat", "mn", 2, 122, 70, 10, 6, "30분 전"], ["Hao", "zh", 2, 109, 51, 7, 2, "어제"], ["Sita", "ne", 2, 131, 66, 9, 4, "20분 전"], ["Joy", "en", 2, 119, 43, 6, 3, "1시간 전"],
  ["Nodir", "uz", 3, 144, 102, 16, 12, "방금"], ["Thu", "vi", 3, 126, 57, 8, 4, "40분 전"], ["Ko Ko", "my", 3, null, 12, 1, 0, "5일 전"], ["Li", "zh", 3, 121, 48, 7, 2, "어제"], ["Arif", "bn", 3, 113, 39, 5, 1, "2시간 전"],
  ["Tuya", "mn", 4, 138, 81, 12, 8, "10분 전"], ["Priya", "hi", 4, 124, 62, 9, 5, "1시간 전"], ["Anh", "vi", 4, 130, 70, 10, 6, "25분 전"], ["Zaw", "my", 4, 115, 44, 6, 2, "어제"], ["Mei", "zh", 4, null, 30, 4, 1, "3일 전"]];
const WEEK = {1: [118, 126, 121, 131, 104], 2: [124, 119, 130, 127, 123], 3: [112, 129, 118, 120, 90], 4: [121, 117, 125, 129, 101]};   // Mon–Fri 모둠 점수 (today = last)
const DAYS = ["월", "화", "수", "목", "금"];
const CLS = {code: "KOR-472", name: "한국어 초급 1반", by: "한국어교육원", rule: "도전 점수", week: "12/15 – 12/21"};
const teamOf = id => TEAMS.find(t => t.id === id);
const members = id => ST.filter(s => s[2] === id);
const todayScore = id => { const m = members(id); return m.reduce((a, s) => a + (s[3] || 0), 0) / m.length; };
const weekOf = id => WEEK[id].reduce((a, b) => a + b, 0);
const ranked = () => TEAMS.slice().sort((a, b) => weekOf(b.id) - weekOf(a.id));
const tbadge = t => `<span class="clt" style="--tc:${t.c}"><span aria-hidden="true">${t.em}</span><b class="ko">${t.ko}</b></span>`;
const ME = ST.find(s => s[8]);

/* ---- mockup switch (RYU sees every screen) ---- */
const VIEWS = [["join", "학생 · 반 들어가기"], ["room", "학생 · 우리 반"], ["live", "학생 · 수업 중 겨루기"], ["make", "선생님 · 반 만들기"], ["teach", "선생님 · 반 현황"], ["board", "선생님 · 겨루기 화면"]];
const bar = () => `<div class="clmock"><span class="lb">시안</span>${VIEWS.map(([k, n]) => `<button type="button" data-clv="${k}" aria-pressed="${V === k}">${n}</button>`).join("")}</div>`;

/* 학생: 반 들어가기 */
function join(){ return `<div class="gcard2 cljoin">${head("우리 반", "Join your class")}<div class="clbd">
  <img class="clpic" src="img/jey/friends.webp" alt="">
  <div class="clf"><p class="cllead"><b>Type the class code your teacher gave you.</b><br>Your class sees your study time and your team's score. You can leave the class any time.</p>
   <label class="clin"><span>Class code</span><input type="text" value="KOR-472" maxlength="7" inputmode="latin" autocapitalize="characters" spellcheck="false"></label>
   <label class="clin"><span>Your name in class</span><input type="text" value="Daniel" maxlength="16"></label>
   <div class="clin"><span>My team (모둠)</span><div class="cltp">${TEAMS.map(t => `<button type="button" aria-pressed="${t.id === 1}" style="--tc:${t.c}"><span aria-hidden="true">${t.em}</span><b class="ko">${t.ko}</b><small>${members(t.id).length - (t.id === 1 ? 1 : 0)}명</small></button>`).join("")}</div></div>
   <button type="button" class="gmgo big gdy" data-clv="room">✓ Join 한국어 초급 1반</button>
   <p class="gmnote">Or scan the teacher's QR code. Your teacher can also move you to another team.</p></div></div></div>`; }

/* 학생: 우리 반 (this week's 모둠 대항 + my team) */
function room(){ const R = ranked(), mx = Math.max(...R.map(t => weekOf(t.id))), my = teamOf(ME[2]), mm = members(my.id), done = mm.filter(s => s[3] != null).length;
  return `<div class="gcard2 clhead"><div class="clrow"><span class="clic" aria-hidden="true">🏫</span><span class="clnm"><b class="ko">${CLS.name}</b><small>${CLS.by} · <span class="mono">${CLS.code}</span> · ${ST.length}명</small></span>${tbadge(my)}<button type="button" class="gmgo ghost sm">Leave</button></div></div>
  <div class="cllive" data-clv="live"><span class="dot" aria-hidden="true"></span><span class="t"><b class="ko">수업 중 겨루기가 열렸어요!</b><small>Your teacher started a contest: the same 10 questions for the whole class.</small></span><span class="gmgo gdy">▶ 참가</span></div>
  <div class="g2c"><div class="gcard2">${head("모둠 대항", "This week · " + CLS.week, "Mon–Sun")}<ol class="clrank">${R.map((t, i) => `<li class="${t.id === my.id ? "me" : ""}"><span class="rk">${["🥇", "🥈", "🥉"][i] || i + 1}</span>${tbadge(t)}<span class="clwk">${WEEK[t.id].map((v, j) => `<i style="height:${Math.round(v / 150 * 100)}%" title="${DAYS[j]} ${v}"></i>`).join("")}</span><span class="pt"><b>${NF(weekOf(t.id))}</b><small>+${Math.round(todayScore(t.id))} today</small></span></li>`).join("")}</ol>
   <p class="gmnote">Team score each day = everyone's first 오늘의 도전 score ÷ team size. A member who doesn't play counts 0, so play every day!</p></div>
  <div class="gcard2">${head("우리 모둠", my.em + " " + my.ko + " · today", `${done}/${mm.length} played`)}<ol class="clmem">${mm.map(s => `<li class="${s[8] ? "me" : ""}">${flag(s[1])}<span class="nm"><b>${esc(s[8] ? "Daniel (나)" : s[0])}</b><small>${s[6] ? "🔥 " + s[6] + " days" : "—"} · ${s[4]} min this week</small></span>${s[3] == null ? `<span class="clno">not yet</span>` : `<span class="pt"><b>${s[3]}</b></span>`}</li>`).join("")}</ol>
   <div class="clnudge"><span aria-hidden="true">📣</span><span><b>Rina</b> hasn't played today. Your team gets ${Math.round(todayScore(my.id))} now, about ${Math.round((todayScore(my.id) * mm.length + 120) / mm.length)} if Rina plays.</span><button type="button" class="gmgo sm">📨 Remind</button></div></div></div>`; }

/* 학생: 수업 중 겨루기 result (after the 10 questions) */
function live(){ const L = [[2, 5, 5, 128.4], [1, 4, 5, 124.0], [4, 5, 5, 121.8], [3, 3, 5, 117.3]], mx = 150;
  return `<div class="gcard2 clcon">${head("수업 중 겨루기", "Class contest · 3rd period · same 10 questions", "⏱ 2:41 left")}
   <div class="clme"><img src="img/jey/jey.webp" alt=""><div><div class="gmsc"><b>132</b><span>/ 150 points</span></div><p class="gmst">9 of 10 right · 71 s</p><p class="gmmsg">✓ Your score went to team ${tbadge(teamOf(1))}</p></div></div>
   <ol class="clrank big">${L.map(([id, n, of, av], i) => { const t = teamOf(id); return `<li class="${id === 1 ? "me" : ""}"><span class="rk">${["🥇", "🥈", "🥉"][i] || i + 1}</span>${tbadge(t)}<span class="gbar"><i style="width:${Math.round(av / mx * 100)}%;background:${t.c}"></i></span><span class="pt"><b>${av.toFixed(1)}</b><small>${n}/${of} done</small></span></li>`; }).join("")}</ol>
   <p class="gmnote">Team score = average of the members who finished. The board changes until the teacher closes the contest. Does not count for 나라별 대항.</p></div>`; }

/* 선생님: 반 만들기 → code */
function make(){ return `<div class="g2c clmk"><div class="gcard2">${head("반 만들기", "Make a class")}<div class="clf pad">
   <label class="clin"><span>반 이름</span><input type="text" value="${CLS.name}"></label>
   <div class="clin"><span>모둠 수</span><div class="clseg">${[2, 3, 4, 5, 6].map(n => `<button type="button" aria-pressed="${n === 4}">${n}</button>`).join("")}</div></div>
   <div class="clin"><span>모둠 이름</span><div class="clseg">${["동물 🐯🐬", "색 🔴🔵", "숫자 1·2", "직접 입력"].map((n, i) => `<button type="button" aria-pressed="${i === 0}">${n}</button>`).join("")}</div></div>
   <div class="clin"><span>모둠 대항 기준</span><div class="clseg col">${[["도전 점수", "매일 오늘의 도전 첫 점수 (모둠원 수로 나눔)"], ["공부 시간", "이번 주 공부한 시간 (한 사람 하루 60분까지)"], ["둘 다", "도전 점수 + 공부 시간 1분당 1점"]].map(([n, d], i) => `<button type="button" aria-pressed="${i === 0}"><b>${n}</b><small>${d}</small></button>`).join("")}</div></div>
   <div class="clin"><span>학생 모둠 정하기</span><div class="clseg">${["학생이 고름", "자동으로 고르게", "선생님이 정함"].map((n, i) => `<button type="button" aria-pressed="${i === 0}">${n}</button>`).join("")}</div></div></div></div>
  <div class="gcard2 clcode">${head("반 코드", "Share with your students")}<div class="clcbd"><div class="clbig mono">${CLS.code}</div>
   <div class="clqr" aria-label="QR">${qr()}</div><div class="cllnk">🔗 <b>jeycampus.pages.dev/#class/${CLS.code}</b></div>
   <div class="gmeb"><button type="button" class="gmgo gdy">📋 링크 복사</button><button type="button" class="gmgo ghost">🖥 크게 보기 (프로젝터)</button></div>
   <p class="gmnote">학생은 앱의 게임 › 우리 반에서 코드를 넣거나 QR을 찍어요. 로그인은 필요 없어요. 선생님 화면은 이 기기에만 열려요 (선생님 비밀번호 4자리).</p></div></div></div>`; }
/* a fake QR picture (mockup only; the real one would use lib/qrcode.js like 기기 연결) */
function qr(){ let a = 7, s = ""; const N = 25, r = () => (a = (a * 1103515245 + 12345) & 0x7fffffff) % 100;
  const fin = (x, y) => [[0, 0], [N - 7, 0], [0, N - 7]].some(([X, Y]) => x >= X && x < X + 7 && y >= Y && y < Y + 7);
  const fon = (x, y) => { for (const [X, Y] of [[0, 0], [N - 7, 0], [0, N - 7]]){ const i = x - X, j = y - Y; if (i >= 0 && i < 7 && j >= 0 && j < 7) return i === 0 || i === 6 || j === 0 || j === 6 || (i > 1 && i < 5 && j > 1 && j < 5); } return false; };
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++){ const on = fin(x, y) ? fon(x, y) : r() < 47; if (on) s += `<rect x="${x}" y="${y}" width="1" height="1"/>`; }
  return `<svg viewBox="-2 -2 ${N + 4} ${N + 4}" shape-rendering="crispEdges"><rect x="-2" y="-2" width="${N + 4}" height="${N + 4}" fill="#fff"/><g fill="#1b1b1b">${s}</g></svg>`; }

/* 선생님: 반 현황 */
let SORT = 4;
function teach(){ const today = ST.filter(s => s[3] != null).length, mins = Math.round(ST.reduce((a, s) => a + s[4], 0) / ST.length), quiet = ST.filter(s => /일 전/.test(s[7]));
  const rows = ST.slice().sort((a, b) => SORT === 2 ? a[2] - b[2] || b[4] - a[4] : (b[SORT] == null ? -1 : b[SORT]) - (a[SORT] == null ? -1 : a[SORT]));
  const th = (i, n) => `<button type="button" data-cls="${i}" aria-pressed="${SORT === i}">${n}${SORT === i ? " ▾" : ""}</button>`;
  return `<div class="gcard2 clhead"><div class="clrow"><span class="clic" aria-hidden="true">🏫</span><span class="clnm"><b class="ko">${CLS.name}</b><small>선생님 화면 · <span class="mono">${CLS.code}</span> · 이번 주 ${CLS.week}</small></span><button type="button" class="gmgo gdy" data-clv="board">🏁 수업 중 겨루기 시작</button><button type="button" class="gmgo ghost sm" data-clv="make">⚙ 반 설정</button></div></div>
  <div class="clsum"><div><b>${ST.length}</b><small>학생</small></div><div><b>${today}<span>/${ST.length}</span></b><small>오늘 도전한 학생</small></div><div><b>${mins}<span>분</span></b><small>이번 주 평균 공부</small></div><div class="warn"><b>${quiet.length}</b><small>2일 넘게 안 들어옴</small></div></div>
  <div class="gcard2">${head("학생별 공부", "Students · this week")}<div class="cltbl"><div class="clth"><span>이름</span>${th(2, "모둠")}${th(3, "오늘 도전")}${th(4, "공부 시간")}${th(5, "묶음")}${th(6, "연속")}<span>마지막</span></div>
   ${rows.map(s => `<div class="cltr${/일 전/.test(s[7]) ? " quiet" : ""}"><span class="clwho">${flag(s[1])}<b>${esc(s[8] ? "Daniel" : s[0])}</b></span><span>${tbadge(teamOf(s[2]))}</span><span class="n">${s[3] == null ? `<em>—</em>` : s[3]}</span><span class="n"><i class="clmb"><i style="width:${Math.min(100, s[4])}%"></i></i>${s[4]}분</span><span class="n">${s[5]}</span><span class="n">${s[6] ? "🔥" + s[6] : "—"}</span><span class="ls">${s[7]}</span></div>`).join("")}</div>
   <p class="gmnote">학생이 반에서 쓰는 이름만 보여요 (기록 코드·기기 정보는 안 보여요). 줄을 누르면 그 학생이 이번 주 공부한 묶음이 보여요. CSV로 내려받기.</p></div>
  <div class="gcard2">${head("모둠 대항", "이번 주 · 도전 점수 기준")}<ol class="clrank">${ranked().map((t, i) => `<li><span class="rk">${["🥇", "🥈", "🥉"][i] || i + 1}</span>${tbadge(t)}<span class="clwk">${WEEK[t.id].map((v, j) => `<i style="height:${Math.round(v / 150 * 100)}%"></i>`).join("")}</span><span class="pt"><b>${NF(weekOf(t.id))}</b><small>오늘 ${members(t.id).filter(s => s[3] != null).length}/${members(t.id).length}명</small></span></li>`).join("")}</ol></div>`; }

/* 선생님: 수업 중 겨루기 live board (projector) */
function board(){ const L = [[2, 5, 5, 128.4], [1, 4, 5, 124.0], [4, 5, 5, 121.8], [3, 3, 5, 117.3]];
  return `<div class="gcard2 clboard">${head("수업 중 겨루기", "한국어 초급 1반 · 같은 10문제 · 오늘의 도전 메뉴: 기초회화", "⏱ 2:41")}
   <div class="clbq"><span class="mono">${CLS.code}</span><span>코드로 들어와서 <b>게임 › 우리 반 › ▶ 참가</b></span><span class="cnt"><b>17</b>/20명 끝남</span></div>
   <div class="clcols">${L.map(([id, n, of, av], i) => { const t = teamOf(id); return `<div class="clcol" style="--tc:${t.c}"><span class="rk">${["🥇", "🥈", "🥉", "4"][i]}</span><div class="clpole"><i style="height:${Math.round((av - 80) / 70 * 100)}%"></i></div><b class="av">${av.toFixed(1)}</b><span class="tn">${t.em} <b class="ko">${t.ko}</b></span><span class="dn">${members(id).map((s, j) => `<i class="${j < n ? "on" : ""}" title="${esc(s[0])}"></i>`).join("")} ${n}/${of}</span></div>`; }).join("")}</div>
   <div class="gmeb"><button type="button" class="gmgo gdy">⏹ 겨루기 끝내기</button><button type="button" class="gmgo ghost">+1분</button><button type="button" class="gmgo ghost">문제 다시 보기</button></div>
   <p class="gmnote">모둠 점수 = 끝낸 모둠원 점수의 평균. 끝내면 결과가 학생 폰에 뜨고, 이 겨루기는 이번 주 모둠 대항에 보너스 +20 (1등 모둠).</p></div>`; }

window.JC_CLASS = {html: () => `<div class="cl">${bar()}${({join, room, live, make, teach, board}[V] || room)()}</div>`, view: v => { setV(v); }};
document.addEventListener("click", e => { const t = e.target.closest && e.target.closest("#gmp [data-clv],#gmp [data-cls],#gmp .cltp button,#gmp .clseg button"); if (!t) return;
  e.preventDefault(); e.stopPropagation();
  if (t.dataset.clv) setV(t.dataset.clv);
  else if (t.dataset.cls) SORT = +t.dataset.cls;
  else { const p = t.parentElement; p.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", String(b === t))); return; }
  if (window.JC_GAME && JC_GAME.page) JC_GAME.page(); }, true);
})();
