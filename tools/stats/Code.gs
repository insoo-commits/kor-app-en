/**
 * JeyCampus usage statistics: receives the app's anonymous events and writes them to this Google Sheet.
 * Setup (once): paste this file into Extensions > Apps Script, run setup(), then Deploy > New deployment >
 * Web app (Execute as: Me, Who has access: Anyone). Put the web app URL into STATS_URL in src/stats.js.
 *
 * Sheet "events": one row per event.
 *   received (server time) | device time | device id | event | lesson | value 1 | value 2 | device | OS | app version | language | installed
 *   events: open (value 1 = phone/tablet/computer, value 2 = installed/browser) · lesson (lesson opened)
 *           speak (value 1 = % match of a spoken sentence, v1.13)
 *           quiz (value 1 = right, value 2 = questions) · topik (same, TOPIK practice set) · play (value 1 = lesson/all)
 * Sheet "summary": totals and tables made with formulas from "events".
 * Sheet "survey" (v1.11): one row per answer of the in-app satisfaction survey.
 *   received | device id | stars (1-5) | most helpful menu | recommend (yes/maybe/no) | comment | app version | device | OS | language
 * v1.173.0 (RYU 2026-12-18): 나의 순위 ranks only learners (learnerIds_), same count as 학습자.
 * v1.37.5 (RYU 2026-11-30): GET ?stats=1&el=en gives only the learners who use that explanation language (intro "Learners" and 도움말 > 사용 통계).
 *   The language is the code column of "open" (app v1.31.20+). Each event goes to the language of the device's latest "open" before it
 *   (events before its first such "open": that first language). Devices that never sent a language are only in the all-languages numbers.
 *   The "Explanation language" chart and allDevices always cover every learner.
 * 2026-12-06 (RYU "힌디어 넣고 통계도 문제 없게"): 'hi' (Hindi, app v1.108.0) added to LANGS at the same time as the app, so its numbers count from day one.
 * 2026-12-05 (RYU "몽골어 통계가 계속 0명"): 'mn' (app v1.86.0) was missing from LANGS, so its "open" rows were ignored and ?el=mn
 *   fell back to all languages. Rows already in the sheet count as soon as this version is deployed.
 * 2026-12-03 (RYU, same as SpeakWorld): the "Explanation language" numbers (intro list "· 6명" and the 도움말 chart) count every device that
 *   used that language at least once, by the same rule as ?el=. A device that switched languages counts in each, so the sum can exceed allDevices.
 * Survey v2 (app v1.115.0, RYU 2026-12-06): 9 questions; new columns after 'language' (helped, 성별, 연령대, 신분, 한국어 수준,
 *   comment (Korean) = automatic translation, 공개 (한마디) checkbox, explanation language, survey version 2). Old rows stay as they are.
 * Sheet "제안" (v1.39, RYU 2026-11-30): the public 제안·신청하기 board on the intro page (one row per post), same as SpeakWorld.
 *   번호 | 올린 때 | 종류 | 제목 | 내용 | 별명 | 운영자 답변 | 숨김 | 고친 때 | 설명 언어 | 앱 버전 | 기기 id | 비밀번호(암호)
 *   RYU: write an answer in "운영자 답변" and it shows under the post; tick "숨김" and the post disappears from the app.
 * v1.137.0 (RYU 2026-12-10, = SpeakWorld v1.121–v1.126): GET ?mytime=1 (one device's past study time, see myTime_), 기기 연결 sheet "sync"
 *   (GET ?sync=1 / POST {sync}, see syncGet_ / syncPut_; record code like sagwa-gorae-482), 나의 순위 sheet "rank" (GET ?rank=1, see rank_;
 *   one board for everyone, study language column = 'ko'; the first request seeds everyone's past time from "events", script property rankSeed=3).
 * 게임 (app v1.179.0, RYU 2026-12-17): sheet "game" (GET ?game=1, see game_): one row per player per day per explanation language (RYU 2026-12-17, v1.179.1) = the first 오늘의 도전 score
 *   of that day (later tries are practice and are not sent). The app shows 나라별 대항 (average by explanation language) and the top 10 of today.
 * 우리 반 (app v1.192.0, RYU 2026-12-19): sheets "class", "classmem", "classlive" (GET ?cls=1, see cls_ at the end of this file).
 * v1.216.1 (RYU 2026-12-26): GET ?mylog=1 (one device's own past lesson log, see myLog_), so the time per lesson includes earlier study.
 * After changing this file: Deploy > Manage deployments > edit (pencil) > Version: New version > Deploy (the URL stays the same).
 */
var EVENTS = 'events', SUMMARY = 'summary';
var HEAD = ['received', 'device time', 'device id', 'event', 'lesson', 'value 1', 'value 2', 'device', 'OS', 'app version', 'language', 'installed'];
var OK_EVENTS = {open: 1, lesson: 1, quiz: 1, topik: 1, play: 1, speak: 1, tr: 1};  // tr = 번역 page sentence (lesson = en>ko, value 1 = chars, value 2 = engine), v1.99.0 2026-12-05
var LANGS = ['en', 'zh', 'vi', 'my', 'uz', 'bn', 'ne', 'mn', 'hi', 'lo'];   // explanation languages (src/app-config.js stats.langs)
var SURVEY = 'survey', SHEAD = ['received', 'device id', 'stars', 'most helpful menu', 'recommend', 'comment', 'app version', 'device', 'OS', 'language',
  'helped (1-5)', '성별', '연령대', '신분', '한국어 수준', 'comment (Korean)', '공개 (한마디)', 'explanation language', 'survey version'];
/* survey v2 (app v1.115.0, RYU 2026-12-06): the app sends codes, the sheet keeps Korean words. Same codes as src/app-config.js stats.survey2.
   RYU: tick "공개 (한마디)" on a row and its comment shows, with no name, under 학습자 한마디 on the 학습 통계 page (within 1 minute). */
var SV2 = {
  g: {m: '남', f: '여', x: '응답 안 함'},
  a: {u20: '19세 이하', '20': '20–24', '25': '25–29', '30': '30–39', '40': '40+'},
  s: {lc: '어학연수', ug: '학부', gr: '대학원', ex: '교환학생', ot: '기타'},
  t: {'0': 'TOPIK 없음', '12': 'TOPIK 1–2', '34': 'TOPIK 3–4', '56': 'TOPIK 5–6'}
};
var SV2_ORDER = {g: ['m', 'f', 'x'], a: ['u20', '20', '25', '30', '40'], s: ['lc', 'ug', 'gr', 'ex', 'ot'], t: ['0', '12', '34', '56']};   // display order (number-like keys would sort first)
var SV2_KEYS = ['g', 'a', 's', 't'], SV2_MIN = 5;   // a question or a group with fewer answers than SV2_MIN is not shown in the app

function doPost(e) {
  var bd0 = null, sy0 = null; try { var p0 = JSON.parse(e.postData.contents); bd0 = p0.board; sy0 = p0.sync; } catch (err) {}
  if (sy0) { try { return json_(syncPut_(sy0)); } catch (err) { return json_({ok: false}); } }   // 기기 연결 (app v1.137.0): its own lock
  if (bd0) { try { return json_(board_(bd0)); } catch (err) { return json_({ok: false, err: 'bad'}); } }   // 제안 board: its own lock
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var d = JSON.parse(e.postData.contents);
    var id = clean_(d.id, 40), now = new Date(), rows = [];
    (d.ev || []).slice(0, 200).forEach(function (x) {
      if (!x || !OK_EVENTS[x[1]]) return;
      rows.push([now, clean_(x[0], 30), id, x[1], clean_(x[2], 20), num_(x[3]), num_(x[4]),
        clean_(d.dev, 12), clean_(d.os, 12), clean_(d.v, 30), clean_(d.lang, 12), d.pwa ? 'yes' : '']);
    });
    if (rows.length) {
      var sh = sheet_(EVENTS);
      sh.getRange(sh.getLastRow() + 1, 1, rows.length, HEAD.length).setValues(rows);
    }
    var sv = d.survey;
    if (sv && sv.stars >= 1 && sv.stars <= 5) {
      var ss = sheet_(SURVEY);
      if (ss.getLastRow() === 0) ss.getRange(1, 1, 1, SHEAD.length).setValues([SHEAD]).setFontWeight('bold');
      var row = [now, id, Math.round(sv.stars), clean_(sv.menu, 10), clean_(sv.rec, 10), clean_(sv.text, 300), clean_(d.v, 30), clean_(d.dev, 12), clean_(d.os, 12), clean_(d.lang, 12)];
      if (sv.v === 2) {
        if (ss.getLastColumn() < SHEAD.length) ss.getRange(1, 1, 1, SHEAD.length).setValues([SHEAD]).setFontWeight('bold');
        var bg = sv.bg || {}, h = Math.round(Number(sv.h));
        row = row.concat([h >= 1 && h <= 5 ? h : '']).concat(SV2_KEYS.map(function (k) { return SV2[k][String(bg[k])] || ''; }))
          .concat([koText_(String(sv.text || '').slice(0, 300)), false, clean_(d.el, 8), 2]);
      }
      ss.appendRow(row);
      if (sv.v === 2) ss.getRange(ss.getLastRow(), SHEAD.indexOf('공개 (한마디)') + 1).insertCheckboxes();
      CacheService.getScriptCache().removeAll(['stats'].concat(LANGS.map(function (l) { return 'stats:' + l; })));
    }
    return ContentService.createTextOutput('ok ' + rows.length);
  } catch (err) {
    return ContentService.createTextOutput('error');
  } finally {
    lock.releaseLock();
  }
}

/** GET ?stats=1: totals only (no device ids, no single scores) for the app's public 학습 통계 page. Cached 1 minute (RYU 2026-12-06: was 10 minutes). */
function doGet(e) {
  if (e && e.parameter && e.parameter.board) return json_(boardList_());
  if (e && e.parameter && e.parameter.tr) {  // 번역 page counter (v1.99.0, 2026-12-05): cached 5 minutes
    var c0 = CacheService.getScriptCache(), h0 = c0.get('trc'), j0 = h0 || JSON.stringify(trCount_());
    if (!h0) c0.put('trc', j0, 300);
    return ContentService.createTextOutput(j0).setMimeType(ContentService.MimeType.JSON);
  }
  if (e && e.parameter && e.parameter.sync) return json_(syncGet_(e.parameter));     // app v1.137.0: 기기 연결 records of one code
  if (e && e.parameter && e.parameter.rank) { try { return json_(rank_(e.parameter)); } catch (err) { return json_({ok: false}); } }   // app v1.137.0: 나의 순위
  if (e && e.parameter && e.parameter.cls) { try { return json_(cls_(e.parameter)); } catch (err) { return json_({ok: false, err: 'server'}); } }   // app v1.192.0: 우리 반 (반 코드, 모둠 대항)
  if (e && e.parameter && e.parameter.game) { try { return json_(game_(e.parameter)); } catch (err) { return json_({ok: false}); } }   // app v1.179.0: 게임 오늘의 도전
  if (e && e.parameter && e.parameter.mytime) return json_(myTime_(e.parameter));   // app v1.137.0: this device's past study time
  if (e && e.parameter && e.parameter.mylog) return json_(myLog_(e.parameter));   // app v1.216.1: this device's own past events, for the time per lesson
  if (!e || !e.parameter || !e.parameter.stats) return ContentService.createTextOutput('JeyCampus stats endpoint is working.');
  var el = LANGS.indexOf(e.parameter.el) >= 0 ? e.parameter.el : '';
  var cache = CacheService.getScriptCache(), key = 'stats' + (el ? ':' + el : ''), hit = cache.get(key);
  var json = hit || JSON.stringify(stats_(el));
  if (!hit) cache.put(key, json, 60);
  return ContentService.createTextOutput(json).setMimeType(ContentService.MimeType.JSON);
}

/** GET ?mytime=1&id=<device id>&tl=<study language>&before=<ms> (app v1.121.0, RYU 2026-12-09): the study time of ONE device before the app
 *  started timing it itself, estimated from that device's own events (device time). Events less than 10 minutes apart are one sitting;
 *  a sitting lasts from its first to its last event plus 2 minutes. Only the device that knows its random id asks for it; no other numbers go out.
 *  Answer: {ok, sec, d: {day: seconds}, n: sittings}. Cached 10 minutes per device + language. */
function myTime_(p) {
  var id = clean_(p.id, 40), tl = 'ko', before = Number(p.before) || Date.now();
  if (!id || !tl) return {ok: false};
  var cache = CacheService.getScriptCache(), key = 'mt:' + id + ':' + tl, hit = cache.get(key);
  if (hit) return JSON.parse(hit);
  var sh = sheet_(EVENTS), n = sh.getLastRow(), ts = [];
  if (n >= 2) sh.getRange(2, 1, n - 1, HEAD.length).getValues().forEach(function (r) {
    if (String(r[2]) !== id || r[3] === 'tr') return;   // JeyCampus: everyone learns Korean, no study-language column
    var m = /^(\d{4})-(\d\d)-(\d\d) (\d\d):(\d\d):(\d\d)([+-])(\d\d):(\d\d)$/.exec(String(r[1])), t;
    if (m) { t = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +m[6]) - (m[7] === '-' ? -1 : 1) * (+m[8] * 60 + +m[9]) * 60000; }
    else { t = (r[0] instanceof Date ? r[0] : new Date(r[0])).getTime(); }
    if (!isNaN(t) && t < before) ts.push([t, m ? m[1] + '-' + m[2] + '-' + m[3] : '']);
  });
  ts.sort(function (a, b) { return a[0] - b[0]; });
  var GAP = 10 * 60000, TAIL = 2 * 60000, sec = 0, d = {}, k = 0, s0 = null, prev = null, day0 = '';
  var close = function () { if (s0 === null) return; var add = Math.round((Math.min(prev + TAIL, before) - s0) / 1000); sec += add; d[day0] = (d[day0] || 0) + add; k++; };
  ts.forEach(function (x) {
    if (s0 === null || x[0] - prev > GAP) { close(); s0 = x[0]; day0 = x[1] || Utilities.formatDate(new Date(x[0]), 'Asia/Seoul', 'yyyy-MM-dd'); }
    prev = x[0];
  });
  close();
  var out = {ok: true, sec: sec, d: d, n: k};
  cache.put(key, JSON.stringify(out), 600);
  return out;
}

/** GET ?mylog=1&id=<device id>&before=<ms> (app v1.216.1, RYU 2026-12-26 "기존에 공부한 시간을 모두 누적해줘"): which lesson ONE device had open and when,
 *  from its own events (device time), so the app can add the time studied before v1.216.0 to each lesson. Asked once per device; only the device
 *  that knows its random id can ask, and no other device's events go out.
 *  Answer: {ok, c: [kind + lesson code], e: [seconds since the event before, index in c, ...]}. Kinds: l = lesson written after 60 s,
 *  m = lesson written after 10 s (app before v1.172.0), q = quiz / topik (at its end), p = play / speak, o = open. Newest 6,000 events. */
function myLog_(p) {
  var id = clean_(p.id, 40), before = Number(p.before) || Date.now();
  if (!id) return {ok: false};
  var sh = sheet_(EVENTS), n = sh.getLastRow(), a = [];
  if (n >= 2) sh.getRange(2, 1, n - 1, HEAD.length).getValues().forEach(function (r) {
    if (String(r[2]) !== id || r[3] === 'tr') return;
    var m = /^(\d{4})-(\d\d)-(\d\d) (\d\d):(\d\d):(\d\d)([+-])(\d\d):(\d\d)$/.exec(String(r[1])), t;
    if (m) t = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +m[6]) - (m[7] === '-' ? -1 : 1) * (+m[8] * 60 + +m[9]) * 60000;
    else t = (r[0] instanceof Date ? r[0] : new Date(r[0])).getTime();
    if (isNaN(t) || t >= before + 60000) return;
    var v = /v(\d+)\.(\d+)/.exec(String(r[9] || '')), old = v && (+v[1]) * 1000 + (+v[2]) < 1172;
    var k = r[3] === 'lesson' ? (old ? 'm' : 'l') : r[3] === 'quiz' || r[3] === 'topik' ? 'q' : r[3] === 'open' ? 'o' : 'p';
    a.push([Math.round(t / 1000), k + (k === 'o' ? '' : String(r[4]))]);
  });
  a.sort(function (x, y) { return x[0] - y[0]; }); a = a.slice(-6000);
  var c = [], at = {}, e = [], prev = 0;
  a.forEach(function (x) { if (at[x[1]] == null) { at[x[1]] = c.length; c.push(x[1]); } e.push(x[0] - prev, at[x[1]]); prev = x[0]; });
  return {ok: true, c: c, e: e};
}

/* ===== 기기 연결 (app v1.122.0, RYU 2026-12-09 시안 B: QR + 코드) =====
   One learner's devices share a record code (e.g. sagwa-gorae-482, made on the device). Each device keeps ONE row per study language
   in sheet "sync" with its own record (bundles seen/done, study days, stars, its own study time and visits) as JSON. No names or e-mails.
   GET  ?sync=1&code=&tl=  -> {ok, devs:[{id, dev, os, at}], recs:[{id, d}]}  (devs = every device on the code, recs = rows of this language)
   POST {sync:{code, id, tl, dev, os, d}}  -> upsert this device's row;  {sync:{code, id, del:1}} -> remove this device from the code.
   Only someone who knows the code can read its rows. */
var SYNC = 'sync', SYHEAD = ['code', 'device id', 'study language', 'device', 'OS', 'updated', 'record (json)'];
function syCode_(c) { c = String(c || '').replace(/\s+/g, '').toLowerCase().slice(0, 30); return /^[a-z]{2,9}-[a-z]{2,9}-\d{3}$/.test(c) ? c : ''; }
function sySheet_() { var sh = sheet_(SYNC); if (sh.getLastRow() === 0) sh.getRange(1, 1, 1, SYHEAD.length).setValues([SYHEAD]).setFontWeight('bold'); return sh; }
function syncGet_(p) {
  var code = syCode_(p.code), tl = /^[a-z]{2,3}$/.test(p.tl || '') ? p.tl : '';
  if (!code) return {ok: false, err: 'code'};
  var sh = sySheet_(), n = sh.getLastRow(), devs = {}, recs = [];
  if (n >= 2) sh.getRange(2, 1, n - 1, SYHEAD.length).getValues().forEach(function (r) {
    if (String(r[0]) !== code) return;
    var id = String(r[1]), at = r[5] instanceof Date ? r[5].getTime() : Number(r[5]) || 0;
    if (!devs[id] || devs[id].at < at) devs[id] = {id: id, dev: String(r[3]), os: String(r[4]), at: at};
    if (tl && String(r[2]) === tl) { try { recs.push({id: id, d: JSON.parse(String(r[6]))}); } catch (err) {} }
  });
  return {ok: true, devs: Object.keys(devs).map(function (k) { return devs[k]; }), recs: recs};
}
function syncPut_(b) {
  var code = syCode_(b.code), id = clean_(b.id, 40);
  if (!code || !id) return {ok: false, err: 'code'};
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    var sh = sySheet_(), n = sh.getLastRow(), rows = n >= 2 ? sh.getRange(2, 1, n - 1, 3).getValues() : [];
    if (b.del) { for (var i = rows.length - 1; i >= 0; i--) if (String(rows[i][0]) === code && String(rows[i][1]) === id) sh.deleteRow(i + 2); return {ok: true}; }
    var tl = /^[a-z]{2,3}$/.test(b.tl || '') ? b.tl : '', d = JSON.stringify(b.d || {});
    if (!tl || d.length > 45000) return {ok: false, err: 'big'};
    var row = [code, id, tl, clean_(b.dev, 12), clean_(b.os, 12), new Date(), d];
    for (var j = 0; j < rows.length; j++) if (String(rows[j][0]) === code && String(rows[j][1]) === id && String(rows[j][2]) === tl) { sh.getRange(j + 2, 1, 1, SYHEAD.length).setValues([row]); return {ok: true}; }
    sh.appendRow(row); return {ok: true};
  } finally { lock.releaseLock(); }
}

/** 나의 순위 (app v1.125.0, RYU 2026-12-10 "내가 5등이면 4, 5, 6등 … 바로 위는 몇 시간", "등수는 매일 셀 수 없니"): study time ranking per study language.
   v1.126.0 (RYU 2026-12-10 "좌측은 이번주 우측은 최근 7일이라서 숫자가 다른 것이 바람직하지 않다" → 둘 다 최근 7일): the week ranking is now the last 7 days.
   GET ?rank=1&tl=<lang>&k=<record code, or this device's id>&id=<device id>&dk=<today yyyy-MM-dd>&dd=<json {day: seconds} of the last 7 days>&t=<seconds in all>
   -> keeps one row per learner (k) and language: linked devices send the record code, so they are ONE learner; a device that joins a code
   drops its own old row. Per day the bigger number stays (a device that has not seen the others' time yet cannot lower it); days older than 8 are dropped.
   Answers {ok, d, w, a} (today, the last 7 days up to today, all time), each {n, me, rows}; rows = [rank, nickname ('' = me), seconds, 1 if me] around me
   (me ±1; 1st → 1·2·3; last → the two above; not ranked yet → top 3). Only 1 minute or more counts. Days are the device's own calendar.
   Codes and ids never leave the sheet: others are shown by an animal nickname made from a hash. */
var RANK = 'rank', RKHEAD = ['learner (code or device id)', 'study language', 'last day', 'that day (s)', 'days (json)', '7 days (s)', 'total (s)', 'updated', 'device id'];
var RKAN = '고래 토끼 사슴 여우 참새 수달 펭귄 판다 거북 오리 나비 하마 기린 사자 곰 다람쥐 돌고래 부엉이 코끼리 고양이 강아지 햄스터 앵무새 두루미 반딧불 개구리 문어 해마 너구리 오소리 고슴도치 알파카'.split(' ');
function rkSheet_() { var sh = sheet_(RANK); if (sh.getLastRow() === 0) sh.getRange(1, 1, 1, RKHEAD.length).setValues([RKHEAD]).setFontWeight('bold'); return sh; }
function rkNick_(k, tl) {
  var b = Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, 'jcrank|' + tl + '|' + k), a = ((b[0] & 255) << 8) | (b[1] & 255), c = ((b[2] & 255) << 8) | (b[3] & 255);
  return RKAN[a % RKAN.length] + ' ' + ('000' + (c % 10000)).slice(-4);
}
function rkDay_(v) { return v instanceof Date ? Utilities.formatDate(v, 'Asia/Seoul', 'yyyy-MM-dd') : String(v).replace(/^'/, ''); }
/* the 7 dates ending with dk, oldest first */
function rkWin_(dk) { var t = Date.UTC(+dk.slice(0, 4), +dk.slice(5, 7) - 1, +dk.slice(8, 10)), out = []; for (var i = 6; i >= 0; i--) out.push(new Date(t - i * 86400000).toISOString().slice(0, 10)); return out; }
function rkDays_(v) { var s = String(v || ''); if (s.charAt(0) !== '{') return {}; try { var o = JSON.parse(s); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } }
/* merge two {day: seconds} maps (bigger wins per day), keep only days from `from` on */
function rkMerge_(a, b, from) { var o = {}; [a, b].forEach(function (m) { for (var k in m) if (/^\d{4}-\d\d-\d\d$/.test(k) && k >= from) o[k] = Math.max(o[k] || 0, Math.max(0, Math.min(86400, Math.round(Number(m[k]) || 0)))); }); return o; }
function rkRow_(k, tl, days, t, id, dk) {
  var last = Object.keys(days).sort().pop() || dk, sum = 0, w = rkWin_(dk); w.forEach(function (d) { sum += days[d] || 0; });
  return [k, tl, "'" + last, days[last] || 0, JSON.stringify(days), sum, t, new Date(), id];
}
function rank_(p) {
  var re = /^\d{4}-\d\d-\d\d$/, tl = /^[a-z]{2,3}$/.test(p.tl || '') ? p.tl : '', k = syCode_(p.k) || clean_(p.k, 40), id = clean_(p.id, 40),
    dk = re.test(p.dk || '') ? p.dk : '';
  if (!tl || !k || !dk) return {ok: false, err: 'bad'};
  var dd = {}; try { dd = JSON.parse(String(p.dd || '{}').slice(0, 2000)) || {}; } catch (e) { dd = {}; }
  if (p.ds && !dd[dk]) dd[dk] = Number(p.ds) || 0;   // an app from before v1.126.0 sends only today's seconds
  var t = Math.max(0, Math.min(20000 * 3600, Math.round(Number(p.t) || 0))), win = rkWin_(dk), from = rkWin_(win[0])[0];
  var sh = rkSheet_(), lock = LockService.getScriptLock(), rows;
  lock.waitLock(25000);
  try {
    if (PropertiesService.getScriptProperties().getProperty('rankSeed') !== '3') { rankSeed_(sh); PropertiesService.getScriptProperties().setProperty('rankSeed', '3'); }
    var n = sh.getLastRow(); rows = n >= 2 ? sh.getRange(2, 1, n - 1, RKHEAD.length).getValues() : [];
    var mine = -1, drop = [];
    rows.forEach(function (r, i) { if (String(r[1]) !== tl) return; if (String(r[0]) === k) mine = i; else if (id && k !== id && String(r[0]) === id) drop.push(i); });
    var o = mine >= 0 ? rows[mine] : null, row = rkRow_(k, tl, rkMerge_(o ? rkDays_(o[4]) : {}, dd, from), Math.max(t, o ? Number(o[6]) || 0 : 0), id, dk);
    if (o) sh.getRange(mine + 2, 1, 1, RKHEAD.length).setValues([row]); else sh.appendRow(row);
    if (o) rows[mine] = row; else rows.push(row);
    for (var j = drop.length - 1; j >= 0; j--) { sh.deleteRow(drop[j] + 2); rows.splice(drop[j], 1); }
  } finally { lock.releaseLock(); }
  /* v1.173.0 (RYU 2026-12-18 "인트로 학습자 수와 순위 인원이 다름", = SpeakWorld v1.210.0): only learners are ranked — the same rule as the
     학습자 count (a device that studied at least one lesson for 1 minute, see learnerIds_). A record code counts when any of its devices is one. */
  var lrn = learnerIds_(), cdev = null;
  var isL = function (r) {
    var k0 = String(r[0]); if (lrn[k0] || lrn[String(r[8] || '')]) return true;
    if (!syCode_(k0)) return false;
    if (!cdev) { cdev = {}; var sy = sheet_(SYNC), sn = sy.getLastRow();
      if (sn >= 2) sy.getRange(2, 1, sn - 1, 2).getValues().forEach(function (x) { var c = syCode_(x[0]); if (c) (cdev[c] || (cdev[c] = [])).push(String(x[1])); }); }
    return (cdev[k0] || []).some(function (d) { return lrn[d]; });
  };
  var okR = rows.map(function (r) { return String(r[1]) === tl && isL(r); });
  var list = function (val) {
    var L = [];
    rows.forEach(function (r, i) { if (!okR[i]) return; var v = val(r); if (v >= 60) L.push({k: String(r[0]), v: v, at: r[7] instanceof Date ? r[7].getTime() : 0}); });
    L.sort(function (a, b) { return b.v - a.v || a.at - b.at; });
    var me = -1; for (var i = 0; i < L.length; i++) if (L[i].k === k) { me = i; break; }
    var from = me < 0 ? 0 : Math.max(0, Math.min(me - 1, L.length - 3)), out = [];
    for (var x = from; x < Math.min(L.length, from + 3); x++) out.push([x + 1, L[x].k === k ? '' : rkNick_(L[x].k, tl), L[x].v, L[x].k === k ? 1 : 0]);
    /* v1.148.0 (RYU 2026-12-11): the 학습 통계 page shows the top 3 too (nicknames only) */
    var top = []; for (var y = 0; y < Math.min(3, L.length); y++) top.push([y + 1, L[y].k === k ? '' : rkNick_(L[y].k, tl), L[y].v, L[y].k === k ? 1 : 0]);
    return {n: L.length, me: me + 1, rows: out, top: top};
  };
  return {ok: true, d: list(function (r) { return rkDays_(r[4])[dk] || 0; }), w: list(function (r) { var m = rkDays_(r[4]), s = 0; win.forEach(function (d) { s += m[d] || 0; }); return s; }),
    a: list(function (r) { return Number(r[6]) || 0; }),
    /* v1.188.0 (RYU 2026-12-19, = SpeakWorld v1.216.0): my own merged day map (bigger number per day from every linked device),
       so the app's 7-day bars and today ring never show less than the ranking does */
    my: (function () { var m = rkDays_(row[4]), o = {}; win.forEach(function (d) { if (m[d]) o[d] = m[d]; }); return o; })()};
}

/* v1.126.0: the seed runs once more (rankSeed=3) and turns every row into a day map for the last-7-days ranking.
   v1.125.2 (RYU 2026-12-10 "기존에 접속한 기록을 가져올 수는 없니?"): once, on the first ranking request, every device's past study time
   is worked out from "events" (same rule as myTime_: sittings = events under 10 min apart + 2 min) and written into "rank".
   Devices linked by a record code (sheet "sync") become one learner under that code. A learner who already has a row keeps the bigger total
   and their own today / week numbers. To run it again: delete the script property rankSeed (Project Settings > Script properties). */
function rankSeed_(sh) {
  var ev = sheet_(EVENTS), n = ev.getLastRow(), by = {}, now = Date.now();
  var code = {}, sy = sheet_(SYNC), sn = sy.getLastRow();
  if (sn >= 2) sy.getRange(2, 1, sn - 1, 3).getValues().forEach(function (r) { var c = syCode_(r[0]); if (c) code[String(r[1])] = c; });
  var ghost = {};   // JeyCampus: no ghost devices (that SpeakWorld first-visit bug never happened here)
  var all = n >= 2 ? ev.getRange(2, 1, n - 1, HEAD.length).getValues() : [];
  var tlOf = function () { return 'ko'; };   // one board: everyone learns Korean
  all.forEach(function (r) {
    var id = String(r[2]), tl = tlOf(r);
    if (!id || !/^[a-z]{2,3}$/.test(tl) || r[3] === 'tr') return;
    if (ghost[id + '|' + tl] && ghost[id + '|' + tl].only) return;
    var m = /^(\d{4})-(\d\d)-(\d\d) (\d\d):(\d\d):(\d\d)([+-])(\d\d):(\d\d)$/.exec(String(r[1])), t;
    if (m) t = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +m[6]) - (m[7] === '-' ? -1 : 1) * (+m[8] * 60 + +m[9]) * 60000;
    else t = (r[0] instanceof Date ? r[0] : new Date(r[0])).getTime();
    if (isNaN(t) || t > now) return;
    (by[id + '|' + tl] || (by[id + '|' + tl] = [])).push([t, m ? m[1] + '-' + m[2] + '-' + m[3] : '']);
  });
  var today = Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd'), from = rkWin_(rkWin_(today)[0])[0], L = {};
  Object.keys(by).forEach(function (key) {
    var id = key.split('|')[0], tl = key.split('|')[1], ts = by[key].sort(function (a, b) { return a[0] - b[0]; });
    var GAP = 10 * 60000, TAIL = 2 * 60000, sec = 0, d = {}, s0 = null, prev = null, day0 = '';
    var close = function () { if (s0 === null) return; var add = Math.round((Math.min(prev + TAIL, now) - s0) / 1000); sec += add; d[day0] = (d[day0] || 0) + add; };
    ts.forEach(function (x) { if (s0 === null || x[0] - prev > GAP) { close(); s0 = x[0]; day0 = x[1] || Utilities.formatDate(new Date(x[0]), 'Asia/Seoul', 'yyyy-MM-dd'); } prev = x[0]; });
    close();
    if (sec < 60) return;
    var k = (code[id] || id) + '|' + tl, o = L[k] || (L[k] = {k: code[id] || id, tl: tl, t: 0, days: {}, id: id});
    o.t += sec; for (var dd in d) if (dd >= from) o.days[dd] = (o.days[dd] || 0) + d[dd];
  });
  var sn2 = sh.getLastRow(), rows = sn2 >= 2 ? sh.getRange(2, 1, sn2 - 1, RKHEAD.length).getValues() : [], at = {};
  for (var gi = rows.length - 1; gi >= 0; gi--) { var gk = String(rows[gi][0]) + '|' + String(rows[gi][1]); if (ghost[gk] && ghost[gk].only) { sh.deleteRow(gi + 2); rows.splice(gi, 1); } }
  rows.forEach(function (r, i) { at[String(r[0]) + '|' + String(r[1])] = i; });
  /* v1.126.0: rows from before (week columns) become day maps: the events' days, merged with what the row already had (bigger wins) */
  var out = rows.map(function (r) { var k = String(r[0]) + '|' + String(r[1]), o = L[k], m = rkDays_(r[4]);
    if (!String(r[4] || '').match(/^\{/) && rkDay_(r[2]) >= from) m[rkDay_(r[2])] = Number(r[3]) || 0;
    return rkRow_(String(r[0]), String(r[1]), rkMerge_(m, o ? o.days : {}, from), Math.max(Number(r[6]) || 0, o ? o.t : 0), String(r[8] || ''), today); });
  Object.keys(L).forEach(function (k) { if (at[k] == null) { var o = L[k]; out.push(rkRow_(o.k, o.tl, rkMerge_({}, o.days, from), o.t, o.id, today)); } });
  if (out.length) sh.getRange(2, 1, out.length, RKHEAD.length).setValues(out);
  sh.getRange(1, 1, 1, RKHEAD.length).setValues([RKHEAD]);
}

/** translated sentences (event tr): total and this month (Korea time) */
function trCount_() {
  var sh = sheet_(EVENTS), n = sh.getLastRow(), mon = Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM'), t = 0, m = 0;
  if (n < 2) return {total: 0, month: 0, mon: mon};
  sh.getRange(2, 1, n - 1, 4).getValues().forEach(function (r) {
    if (r[3] !== 'tr') return; t++;
    var w = r[0] instanceof Date ? r[0] : new Date(r[0]);
    if (!isNaN(w) && Utilities.formatDate(w, 'Asia/Seoul', 'yyyy-MM') === mon) m++;
  });
  return {total: t, month: m, mon: mon};
}

/* v1.172.0 (RYU 2026-12-17 "그전의 것도 1분 이상으로 다시 카운트", = SpeakWorld Code.gs lessonOk_): which "lesson" rows count as a lesson
   studied for 1 minute. App v1.172.0+ sends "lesson" only after 1 minute: always kept. Older apps sent it after 10 s, so the time on the lesson
   is estimated from the device's own clock (device time; the received time is per batch): a lesson is written at the 10 s mark, so the gap to
   the same device's next "lesson" = the time spent on that lesson. Kept when that gap is 60 s or more. When no next lesson comes within
   30 minutes, it is kept only if another event of that sitting (quiz, topik, play, speak, not open) came 50 s or more after it.
   Rows whose device time cannot be read are kept. */
function lessonOk_(rows) {
  var ok = {}, by = {}, NEW = 1172000, GAP = 30 * 60000;
  var ver = function (v) { var m = /v(\d+)\.(\d+)(?:\.(\d+))?/.exec(String(v || '')); return m ? (+m[1]) * 1e6 + (+m[2]) * 1e3 + (+(m[3] || 0)) : 0; };
  var tms = function (s) { var m = /^(\d{4})-(\d\d)-(\d\d) (\d\d):(\d\d):(\d\d)([+-])(\d\d):(\d\d)$/.exec(String(s || '')); if (!m) return NaN;
    return Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +m[6]) - (m[7] === '-' ? -1 : 1) * (+m[8] * 60 + +m[9]) * 60000; };
  rows.forEach(function (r, i) {
    var ev = r[3]; if (ev === 'open') return;
    if (ev === 'lesson' && ver(r[9]) >= NEW) { ok[i] = 1; return; }
    var t = tms(r[1]); if (isNaN(t)) { if (ev === 'lesson') ok[i] = 1; return; }
    var k = String(r[2]); (by[k] || (by[k] = [])).push([t, i, ev === 'lesson']);
  });
  Object.keys(by).forEach(function (k) {
    var a = by[k].sort(function (x, y) { return x[0] - y[0] || x[1] - y[1]; });
    for (var j = 0; j < a.length; j++) {
      if (!a[j][2]) continue;
      var t0 = a[j][0], keep = false, far = 0;
      for (var n = j + 1; n < a.length && a[n][0] - t0 <= GAP; n++) {
        if (a[n][2]) { keep = a[n][0] - t0 >= 60000; far = -1; break; }
        far = Math.max(far, a[n][0] - t0);
      }
      if (far >= 0 && !keep) keep = far >= 50000;
      if (keep) ok[a[j][1]] = 1;
    }
  });
  return ok;
}

/* v1.173.0: device ids that are learners (>= 1 lesson studied for 1 minute, same as stats_ totals.devices). Cached 2 minutes. */
function learnerIds_() {
  var c = CacheService.getScriptCache(), hit = c.get('lrn');
  if (hit) { try { return JSON.parse(hit); } catch (e) {} }
  var sh = sheet_(EVENTS), n = sh.getLastRow() - 1, rows = n > 0 ? sh.getRange(2, 1, n, HEAD.length).getValues() : [], o = {}, ok = lessonOk_(rows);
  rows.forEach(function (r, i) { if (r[3] === 'lesson' && ok[i]) o[String(r[2])] = 1; });
  var j = JSON.stringify(o); if (j.length < 90000) c.put('lrn', j, 120);
  return o;
}

function stats_(only) {
  var TZ = 'Asia/Seoul', sh = sheet_(EVENTS), n = sh.getLastRow() - 1;
  var rows = n > 0 ? sh.getRange(2, 1, n, HEAD.length).getValues() : [];
  var firstL = {}, lastL = {}, cur = {}, all = {};   // explanation language of each device (from "open" rows)
  rows.forEach(function (r) { var id = String(r[2]), c = String(r[4] || ''); all[id] = 1; if (r[3] === 'open' && LANGS.indexOf(c) >= 0) { if (!firstL[id]) firstL[id] = c; lastL[id] = c; } });
  var langIds = {};   // v1.77.3 (RYU 2026-12-03, = SpeakWorld): a language counts every device that used it at least once (same rule as ?el=), so the list and the intro number agree
  var dev = {}, days = {}, months = {}, lessons = {}, areas = {}, hours = [], hist = [0, 0, 0, 0, 0];
  for (var i = 0; i < 24; i++) hours.push(0);
  var t = {devices: 0, returning: 0, lessons: 0, quizzes: 0, quizAvg: null, topik: 0, topikAvg: null, plays: 0, opens: 0, installed: 0, perLearner: null};
  var qR = 0, qN = 0, tR = 0, tN = 0, spS = 0, first = null;
  /* v1.172.0 (RYU 2026-12-17, same as SpeakWorld v1.203.0/1): a learner = a device that studied at least one lesson for 1 minute
     (lessonOk_ re-counts the older 10 s "lesson" rows from the device clock). Devices that only opened the app still count in opens,
     quizzes etc. and in visitors, not as learners. */
  var okL = lessonOk_(rows), studied = {};
  rows.forEach(function (r, i) { if (r[3] === 'lesson' && okL[i]) studied[String(r[2])] = 1; });
  Object.keys(all).forEach(function (id) { if (!studied[id]) delete all[id]; });
  t.visitors = 0; var seen = {};
  rows.forEach(function (r, i) {
    var when = r[0] instanceof Date ? r[0] : new Date(r[0]); if (isNaN(when)) return;
    if (r[3] === 'lesson' && !okL[i]) return;   // a lesson seen for less than 1 minute
    var id = String(r[2]), ev = r[3], code = String(r[4] || ''), day = Utilities.formatDate(when, TZ, 'yyyy-MM-dd'), mon = day.slice(0, 7);
    if (ev === 'open' && LANGS.indexOf(code) >= 0) cur[id] = code;
    var lrn = studied[id];
    var al = cur[id] || firstL[id]; if (al && lrn) (langIds[al] || (langIds[al] = {}))[id] = 1;
    if (only && (cur[id] || firstL[id]) !== only) return;
    if (!first || when < first) first = when;
    if (!seen[id]) { seen[id] = 1; t.visitors++; }
    var D = days[day] || (days[day] = {ids: {}, lessons: 0});
    var M = months[mon] || (months[mon] = {ids: {}, lessons: 0});
    if (lrn) { var d = dev[id] || (dev[id] = {days: {}, dev: '', os: '', pwa: false});
      d.days[day] = 1; if (r[7]) d.dev = r[7]; if (r[8]) d.os = r[8]; if (r[11] === 'yes') d.pwa = true;
      D.ids[id] = 1; M.ids[id] = 1; }
    hours[+Utilities.formatDate(when, TZ, 'H')]++;
    if (ev === 'open') t.opens++;   // app v1.31.20+: explanation language in the lesson column
    else if (ev === 'lesson') { t.lessons++; D.lessons++; M.lessons++; lessons[code] = (lessons[code] || 0) + 1; var a = code.split('-')[0]; areas[a] = (areas[a] || 0) + 1; }
    else if (ev === 'quiz') { var R = +r[5], N = +r[6]; if (N > 0) { t.quizzes++; qR += R; qN += N; hist[Math.min(4, Math.floor(5 * R / N))]++; } }
    else if (ev === 'topik') { var R2 = +r[5], N2 = +r[6]; if (N2 > 0) { t.topik++; tR += R2; tN += N2; } }
    else if (ev === 'play') t.plays++;
    else if (ev === 'speak') { var sp = +r[5]; if (sp >= 0) { t.speaks = (t.speaks || 0) + 1; spS += sp; } }
  });
  var langs = {}; Object.keys(langIds).forEach(function (c) { langs[c] = Object.keys(langIds[c]).length; });
  var devs = {}, oss = {};
  Object.keys(dev).forEach(function (id) {
    var d = dev[id]; t.devices++; if (Object.keys(d.days).length > 1) t.returning++; if (d.pwa) t.installed++;
    var dv = d.dev || 'other', os = d.os || 'other'; devs[dv] = (devs[dv] || 0) + 1; oss[os] = (oss[os] || 0) + 1;
  });
  /* v1.182.0 (RYU 2026-12-18, Jey 오늘 할 일 1단계 E5): 다시 온 비율. Of the learners whose first study day is far enough back:
     d1 = studied again the next day, d7 = studied again within 7 days, d30 = studied on day 30 or later. wau = learners who studied in the last 7 days.
     weeks = the same by the week of the first study day (Monday), newest last, to compare before and after a change: [week, learners, d1 %, d7 %]. */
  var tdy = Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd'), dd_ = function (a, b) { return Math.round((Date.parse(b + 'T12:00:00Z') - Date.parse(a + 'T12:00:00Z')) / 864e5); };
  var ret = {d1: [0, 0], d7: [0, 0], d30: [0, 0], wau: 0}, cw = {};
  Object.keys(dev).forEach(function (id) {
    var ds = Object.keys(dev[id].days).sort(), f = ds[0], age = dd_(f, tdy), g = ds.map(function (x) { return dd_(f, x); });
    var x = new Date(f + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() - (x.getUTCDay() + 6) % 7); var w = Utilities.formatDate(x, 'UTC', 'yyyy-MM-dd');
    var W = cw[w] || (cw[w] = {n: 0, a1: 0, b1: 0, a7: 0, b7: 0}); W.n++;
    var r1 = g.indexOf(1) >= 0, r7 = g.some(function (k) { return k >= 1 && k <= 7; });
    if (age >= 1) { ret.d1[1]++; W.b1++; if (r1) { ret.d1[0]++; W.a1++; } }
    if (age >= 7) { ret.d7[1]++; W.b7++; if (r7) { ret.d7[0]++; W.a7++; } }
    if (age >= 30) { ret.d30[1]++; if (g.some(function (k) { return k >= 30; })) ret.d30[0]++; }
    if (dd_(ds[ds.length - 1], tdy) <= 6) ret.wau++;
  });
  var pc_ = function (a, b) { return b ? Math.round(100 * a / b) : null; };
  ret.weeks = Object.keys(cw).sort().slice(-10).map(function (w) { var W = cw[w]; return [w, W.n, pc_(W.a1, W.b1), pc_(W.a7, W.b7)]; });
  t.ret = ret;
  if (qN) t.quizAvg = Math.round(1000 * qR / qN) / 10;
  if (tN) t.topikAvg = Math.round(1000 * tR / tN) / 10;
  if (t.speaks) t.speakAvg = Math.round(spS / t.speaks);
  if (t.devices) t.perLearner = Math.round(10 * t.lessons / t.devices) / 10;
  var pairs = function (o) { return Object.keys(o).map(function (k) { return [k, o[k]]; }).sort(function (a, b) { return b[1] - a[1]; }); };
  var dayList = Object.keys(days).sort().slice(-60).map(function (k) { return [k, Object.keys(days[k].ids).length, days[k].lessons]; });
  var monList = Object.keys(months).sort().map(function (k) { return [k, Object.keys(months[k].ids).length, months[k].lessons]; });
  return {el: only || '', allDevices: Object.keys(all).length, updated: Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd HH:mm') + ' KST', first: first ? Utilities.formatDate(first, TZ, 'yyyy-MM-dd') : '',
    survey: survey_(only, lastL), totals: t, daily: dayList, monthly: monList, top: pairs(lessons).slice(0, 15), areas: pairs(areas), devices: pairs(devs), os: pairs(oss), langs: pairs(langs), quizHist: hist, hours: hours};
}

/** survey totals for the public page: no device ids; comments only where RYU ticked 공개 (한마디).
 *  v2 (app v1.115.0): helpedPct, menus, mix (who answered), by (helped by Korean level), quotes. Under SV2_MIN answers: left out / null. */
function survey_(only, lastL) {   // with only: answers of devices whose latest explanation language is that one
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SURVEY), out = {v2: true, n: 0, avg: null, dist: [0, 0, 0, 0, 0], recPct: null, helpedPct: null, menus: [], mix: {}, by: [], quotes: []};
  if (!sh || sh.getLastRow() < 2) return out;
  var nc = Math.min(sh.getLastColumn(), SHEAD.length), rows = sh.getRange(2, 1, sh.getLastRow() - 1, nc).getValues(), sum = 0, rec = 0, recN = 0, hp = 0, hN = 0, menus = {};
  var C = function (name) { return SHEAD.indexOf(name); }, back = {}, cnt = {}, by = {};
  SV2_KEYS.forEach(function (k) { back[k] = {}; cnt[k] = {}; for (var c in SV2[k]) back[k][SV2[k][c]] = c; });
  for (var c in SV2.t) by[c] = [0, 0];
  rows.forEach(function (r) {
    var st = Number(r[2]); if (!(st >= 1 && st <= 5)) return; if (only && lastL[String(r[1])] !== only) return;
    out.n++; sum += st; out.dist[st - 1]++;
    if (r[4]) { recN++; if (r[4] === 'yes') rec++; }
    if (r[3]) menus[r[3]] = (menus[r[3]] || 0) + 1;
    if (nc < SHEAD.length || Number(r[C('survey version')]) !== 2) return;
    var h = Number(r[C('helped (1-5)')]), good = h >= 4;
    if (h >= 1 && h <= 5) { hN++; if (good) hp++; }
    var col = {g: '성별', a: '연령대', s: '신분', t: '한국어 수준'};
    SV2_KEYS.forEach(function (k) { var code = back[k][String(r[C(col[k])])]; if (code != null) cnt[k][code] = (cnt[k][code] || 0) + 1; });
    var tc = back.t[String(r[C('한국어 수준')])]; if (tc != null && h >= 1 && h <= 5) { by[tc][0]++; if (good) by[tc][1]++; }
    if (r[C('공개 (한마디)')] === true && r[5]) out.quotes.push({t: String(r[5]).slice(0, 300), ko: String(r[C('comment (Korean)')] || ''), l: String(r[C('explanation language')] || ''), s: back.s[String(r[C('신분')])] || ''});
  });
  if (out.n) out.avg = Math.round(10 * sum / out.n) / 10;
  if (recN) out.recPct = Math.round(100 * rec / recN);
  if (hN >= SV2_MIN) out.helpedPct = Math.round(100 * hp / hN);
  out.menus = Object.keys(menus).map(function (k) { return [k, menus[k]]; }).sort(function (a, b) { return b[1] - a[1]; });
  SV2_KEYS.forEach(function (k) { var list = SV2_ORDER[k].filter(function (c) { return cnt[k][c]; }).map(function (c) { return [c, cnt[k][c]]; });
    var tot = list.reduce(function (t, x) { return t + x[1]; }, 0); if (tot >= SV2_MIN) out.mix[k] = list; });
  out.by = SV2_ORDER.t.map(function (c) { return [c, by[c][0] >= SV2_MIN ? Math.round(100 * by[c][1] / by[c][0]) : null, by[c][0] >= SV2_MIN ? by[c][0] : null]; });
  out.quotes = out.quotes.reverse().slice(0, 6);   // newest first
  return out;
}
/** Korean translation of a survey comment (Google Translate in Apps Script); Korean text stays as it is */
function koText_(t) {
  if (!t) return '';
  var hg = (t.match(/[\uAC00-\uD7A3]/g) || []).length;
  if (hg * 2 >= t.replace(/\s/g, '').length) return clean_(t, 300);
  try { return clean_(LanguageApp.translate(t, '', 'ko'), 400); } catch (e) { return ''; }
}

/** Run once from the editor: makes the two sheets with headers and summary formulas. */
function setup() {
  var ev = sheet_(EVENTS);
  ev.getRange(1, 1, 1, HEAD.length).setValues([HEAD]).setFontWeight('bold');
  ev.setFrozenRows(1);
  var s = sheet_(SUMMARY);
  s.clear();
  var E = EVENTS + '!';
  var rows = [
    ['JeyCampus usage', ''],
    ['Devices (users)', '=COUNTUNIQUE(' + E + 'C2:C)'],
    ['App opens', '=COUNTIF(' + E + 'D2:D,"open")'],
    ['Lessons opened', '=COUNTIF(' + E + 'D2:D,"lesson")'],
    ['Quizzes finished', '=COUNTIF(' + E + 'D2:D,"quiz")'],
    ['Quiz average (%)', '=IFERROR(ROUND(100*SUMIF(' + E + 'D2:D,"quiz",' + E + 'F2:F)/SUMIF(' + E + 'D2:D,"quiz",' + E + 'G2:G),1),"")'],
    ['TOPIK sets finished', '=COUNTIF(' + E + 'D2:D,"topik")'],
    ['TOPIK average (%)', '=IFERROR(ROUND(100*SUMIF(' + E + 'D2:D,"topik",' + E + 'F2:F)/SUMIF(' + E + 'D2:D,"topik",' + E + 'G2:G),1),"")'],
    ['Audio plays', '=COUNTIF(' + E + 'D2:D,"play")'],
    ['First event', '=IFERROR(MIN(' + E + 'A2:A),"")'],
    ['Last event', '=IFERROR(MAX(' + E + 'A2:A),"")']
  ];
  s.getRange(1, 1, rows.length, 2).setValues(rows);
  s.getRange('A1').setFontWeight('bold').setFontSize(13);
  s.getRange('B10:B11').setNumberFormat('yyyy-mm-dd hh:mm');
  s.getRange('D1').setValue('By day').setFontWeight('bold');
  s.getRange('D2').setFormula('=IFERROR(QUERY(' + E + 'A2:D,"select toDate(A), count(D) where A is not null group by toDate(A) order by toDate(A) desc label toDate(A) \'day\', count(D) \'events\'",0),"")');
  s.getRange('G1').setValue('Lessons opened most').setFontWeight('bold');
  s.getRange('G2').setFormula('=IFERROR(QUERY(' + E + 'D2:E,"select E, count(D) where D = \'lesson\' group by E order by count(D) desc limit 30 label E \'lesson\', count(D) \'opens\'",0),"")');
  s.getRange('J1').setValue('Devices').setFontWeight('bold');
  s.getRange('J2').setFormula('=IFERROR(QUERY(' + E + 'D2:I,"select H, I, count(D) where D = \'open\' group by H, I order by count(D) desc label H \'device\', I \'OS\', count(D) \'opens\'",0),"")');
  s.setColumnWidth(1, 170);
}

function sheet_(name) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  return ss.getSheetByName(name) || ss.insertSheet(name);
}
function clean_(v, max) {  // plain short text; a leading = + - @ would make a formula
  var s = String(v == null ? '' : v).slice(0, max);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}
function num_(v) {
  if (typeof v === 'number' && isFinite(v)) return v;
  return clean_(v, 12);
}

/* ===== 제안·신청하기 board (JeyCampus v1.39, RYU 2026-11-30; same as SpeakWorld v1.4.0) =====
   GET ?board=1 -> {ok, posts:[{id, t, ed, cat, ti, bd, nk, ans, tl}]} (newest first, hidden rows left out; cached 2 minutes)
   POST {board:{op:'add'|'edit'|'del'|'check', id, cat, ti, bd, nk, pw, dev, tl, v, hp}} -> {ok:true, id} or {ok:false, err}
   err: pw (wrong password), lock (too many wrong passwords), wait (one post a minute), busy (too many posts right now),
        spam (links or the hidden field), short, gone (no such post), bad */
var BOARD = '제안', BCACHE = 'board';
var BHEAD = ['번호', '올린 때', '종류', '제목', '내용', '별명', '운영자 답변', '숨김', '고친 때', '설명 언어', '앱 버전', '기기 id', '비밀번호(암호)'];
/* RYU 2026-11-30: a new post sends a mail to this address (empty = no mail). The address is not kept in this public repo:
   RYU's own copy of this file has it filled in. MailApp asks for permission once when the new version is deployed. */
var NOTIFY = '';
var BCATS = {lang: '언어 신청', idea: '기능 제안', bug: '오류 신고', etc: '기타'};

function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function boardSheet_() {
  var sh = sheet_(BOARD);
  if (sh.getLastRow() === 0) {
    sh.getRange(1, 1, 1, BHEAD.length).setValues([BHEAD]).setFontWeight('bold');
    sh.setFrozenRows(1);
    sh.setColumnWidth(4, 200); sh.setColumnWidth(5, 360); sh.setColumnWidth(7, 260);
  }
  return sh;
}
function plain_(v, max) { return clean_(String(v == null ? '' : v).replace(/\r\n?/g, '\n').replace(/[\u0000-\u0009\u000B-\u001F]/g, '').trim(), max); }
function hash_(salt, pw) {
  var h = salt + '|' + pw;
  for (var i = 0; i < 300; i++) {
    h = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, h, Utilities.Charset.UTF_8)
      .map(function (b) { return ('0' + (b & 255).toString(16)).slice(-2); }).join('');
  }
  return h;
}
function pwOk_(stored, pw) { var p = String(stored || '').split(':'); return p.length === 2 && hash_(p[0], pw) === p[1]; }
function catName_(c) { return BCATS[c] || BCATS.etc; }
function catKey_(name) { for (var k in BCATS) if (BCATS[k] === name) return k; return 'etc'; }

function boardList_() {
  var cache = CacheService.getScriptCache(), hit = cache.get(BCACHE);
  if (hit) return JSON.parse(hit);
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(BOARD), posts = [];
  if (sh && sh.getLastRow() > 1) {
    var rows = sh.getRange(2, 1, sh.getLastRow() - 1, 11).getValues();
    rows.forEach(function (r) {
      if (!r[0] || r[7] === true || String(r[7]).toUpperCase() === 'TRUE') return;
      var t = r[1] instanceof Date ? r[1].getTime() : 0, ed = r[8] instanceof Date ? r[8].getTime() : 0;
      posts.push({id: String(r[0]), t: t, ed: ed, cat: catKey_(String(r[2])), ti: String(r[3]).replace(/^'/, ''), bd: String(r[4]).replace(/^'/, ''),
        nk: String(r[5]).replace(/^'/, ''), ans: String(r[6] || ''), tl: String(r[9] || '')});
    });
  }
  posts.sort(function (a, b) { return b.t - a.t; });
  var out = {ok: true, posts: posts.slice(0, 300)}, s = JSON.stringify(out);
  if (s.length < 95000) cache.put(BCACHE, s, 120);
  return out;
}

function board_(b) {
  var op = b.op, cache = CacheService.getScriptCache();
  if (b.hp) return {ok: false, err: 'spam'};                       // the hidden field only robots fill in
  var pw = String(b.pw || '');
  if (pw.length < 4 || pw.length > 40) return {ok: false, err: 'pw'};
  var ti = plain_(b.ti, 60), bd = plain_(b.bd, 1000), nk = plain_(b.nk, 16), cat = catName_(b.cat), dev = plain_(b.dev, 40);
  if (op === 'add' || op === 'edit') {
    if (ti.replace(/^'/, '').length < 2 || bd.replace(/^'/, '').length < 2) return {ok: false, err: 'short'};
    if (((ti + ' ' + bd).match(/https?:\/\/|www\.|\.(com|net|org|xyz|ru|top|info)\b/gi) || []).length > 2) return {ok: false, err: 'spam'};
  }
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var sh = boardSheet_();
    if (op === 'add') {
      if (dev && cache.get('bw:' + dev)) return {ok: false, err: 'wait'};
      var n = +(cache.get('bn') || 0);
      if (n >= 30) return {ok: false, err: 'busy'};                  // at most 30 new posts in 10 minutes for everyone together
      cache.put('bn', String(n + 1), 600);
      var id = Utilities.getUuid().replace(/-/g, '').slice(0, 10), salt = Utilities.getUuid().replace(/-/g, '').slice(0, 16);
      sh.appendRow([id, new Date(), cat, ti, bd, nk, '', false, '', plain_(b.tl, 6), plain_(b.v, 30), dev, salt + ':' + hash_(salt, pw)]);
      sh.getRange(sh.getLastRow(), 8).insertCheckboxes();
      if (dev) cache.put('bw:' + dev, '1', 60);
      cache.remove(BCACHE);
      notify_(cat, ti, bd, nk, plain_(b.tl, 6));
      return {ok: true, id: id};
    }
    if (op !== 'edit' && op !== 'del' && op !== 'check') return {ok: false, err: 'bad'};
    var want = String(b.id || ''), last = sh.getLastRow(), row = 0;
    if (!want || last < 2) return {ok: false, err: 'gone'};
    var ids = sh.getRange(2, 1, last - 1, 1).getValues();
    for (var i = 0; i < ids.length; i++) if (String(ids[i][0]) === want) { row = i + 2; break; }
    if (!row) return {ok: false, err: 'gone'};
    var tries = +(cache.get('bt:' + want) || 0);
    if (tries >= 5) return {ok: false, err: 'lock'};                 // 5 wrong passwords: that post is locked for 15 minutes
    if (!pwOk_(sh.getRange(row, 13).getValue(), pw)) { cache.put('bt:' + want, String(tries + 1), 900); return {ok: false, err: 'pw'}; }
    if (op === 'check') return {ok: true, id: want};
    if (op === 'del') sh.deleteRow(row);
    else { sh.getRange(row, 3, 1, 4).setValues([[cat, ti, bd, nk]]); sh.getRange(row, 9).setValue(new Date()); }
    cache.remove(BCACHE);
    return {ok: true, id: want};
  } finally {
    lock.releaseLock();
  }
}

function notify_(cat, ti, bd, nk, tl) {
  if (!NOTIFY) return;
  var un = function (v) { return String(v).replace(/^'/, ''); };
  try {
    MailApp.sendEmail(NOTIFY, '[JeyCampus 제안] ' + cat + ' · ' + un(ti),
      '새 글이 올라왔어요.\n\n종류: ' + cat + '\n제목: ' + un(ti) + '\n별명: ' + (un(nk) || '익명') + (tl ? '\n설명 언어: ' + tl : '') + '\n\n' + un(bd) +
      '\n\n답변하거나 숨기려면 시트의 "제안" 탭을 열어 주세요:\n' + SpreadsheetApp.getActiveSpreadsheet().getUrl());
  } catch (err) {}   // a mail problem never stops the post
}

/** RYU's own edits in the sheet (an answer, 숨김) show in the app at once instead of after the 2-minute cache. */
function onEdit(e) {
  try { if (e && e.range && e.range.getSheet().getName() === BOARD) CacheService.getScriptCache().remove(BCACHE); } catch (err) {}
}

/* ===== 게임 오늘의 도전 (app v1.179.0, RYU 2026-12-17) =====
   GET ?game=1&dk=<yyyy-MM-dd>&el=<explanation language>&k=<record code, or device id>&id=<device id>[&s=<score>&r=<right>&sec=<seconds>]
   With s: writes the player's first score of that day in that explanation language (a second one for the same day, player and language is ignored).
   Answer: {ok, n: players today, me: my rank (0 = not played), langs: [[el, players, average]], top: [[rank, nickname, score, me 1/0, el]] (top 10)}.
   Nicknames = the same animal names as 나의 순위 (rkNick_). Only today's rows are read (from the bottom of the sheet up). */
var GAME = 'game', GMHEAD = ['day', 'player', 'explanation language', 'score', 'right', 'seconds', 'received', 'device id'];
function game_(p) {
  var dk = /^\d{4}-\d\d-\d\d$/.test(p.dk || '') ? p.dk : '', el = LANGS.indexOf(p.el) >= 0 ? p.el : '', k = syCode_(p.k) || clean_(p.k, 40), id = clean_(p.id, 40);
  if (!dk || !k) return {ok: false, err: 'bad'};
  var sh = sheet_(GAME);
  if (sh.getLastRow() === 0) sh.getRange(1, 1, 1, GMHEAD.length).setValues([GMHEAD]).setFontWeight('bold');
  var read = function () {
    var n = sh.getLastRow(), out = [], step = 500;
    for (var end = n; end >= 2; end -= step) {
      var from = Math.max(2, end - step + 1), rows = sh.getRange(from, 1, end - from + 1, GMHEAD.length).getValues(), older = false;
      for (var i = rows.length - 1; i >= 0; i--) { var d = rkDay_(rows[i][0]); if (d === dk) out.push(rows[i]); else if (d < dk) older = true; }
      if (older) break;
    }
    return out;
  };
  var rows = read();
  if (p.s != null && p.s !== '') {
    var sc = Math.max(0, Math.min(200, Math.round(Number(p.s) || 0))), r = Math.max(0, Math.min(10, Math.round(Number(p.r) || 0))), sec = Math.max(0, Math.min(36000, Math.round(Number(p.sec) || 0)));
    var lock = LockService.getScriptLock(); lock.waitLock(20000);
    try {
      rows = read();
      if (!rows.some(function (x) { return String(x[1]) === k && String(x[2] || '') === el; })) { var row = ["'" + dk, k, el, sc, r, sec, new Date(), id]; sh.appendRow(row); rows.push(row); }
    } finally { lock.releaseLock(); }
  }
  var L = rows.map(function (x) { return {k: String(x[1]), el: String(x[2] || ''), s: Number(x[3]) || 0, sec: Number(x[5]) || 0, at: x[6] instanceof Date ? x[6].getTime() : 0}; });
  L.sort(function (a, b) { return b.s - a.s || a.sec - b.sec || a.at - b.at; });
  var by = {}, me = 0;
  L.forEach(function (x, i) { if (x.k === k && x.el === el) me = i + 1; if (!x.el) return; var o = by[x.el] || (by[x.el] = [0, 0]); o[0]++; o[1] += x.s; });
  var langs = Object.keys(by).map(function (l) { return [l, by[l][0], Math.round(by[l][1] / by[l][0] * 10) / 10]; });
  var top = L.slice(0, 10).map(function (x, i) { return [i + 1, x.k === k ? '' : rkNick_(x.k, 'ko'), x.s, x.k === k && x.el === el ? 1 : 0, x.el]; });
  return {ok: true, n: L.length, me: me, langs: langs, top: top};
}

/* ===== 우리 반 (반 코드) + 모둠 대항 + 수업 중 겨루기 (app v1.192.0, RYU 2026-12-19 "반코드는 모둠간 경쟁에서도 필요" → "좋아 진행해") =====
   GET ?cls=1&a=<action>&… (one endpoint; every answer is {ok, …} or {ok:false, err}). The class code param is cd, NOT c:
   Apps Script reserves the names c and sid (a request with c=… gets Google's 400 page before doGet runs; app v1.192.1).
   Sheets: "class" (one row per class), "classmem" (one row per student in a class), "classlive" (first score of each student in each 수업 중 겨루기).
   Class code = 3 letters + 3 digits (KOR-472; no I, O, Q so nothing looks like 1/0). The teacher's 4-digit PIN is kept only as a hash.
   Students (c below = the cd param): a=join (c, k, nm, t, el) · a=me (c, k[, st]) · a=leave (c, k) · a=lsend (c, k, r, s, rt, sec) · a=lboard (c[, k])
   Teacher (needs pin): a=make (nm, n, tn, rule, pick, pin, id) · a=teach (c, pin) · a=move (c, pin, m, t) · a=set (c, pin[, nm, rule, pick])
                        a=live (c, pin, op=start|end|add[, min]) · a=kick (c, pin, m)
   k = the student's player key (기기 연결 code, else device id). The teacher never gets k: members are named by m = a short hash of k.
   st = the student's own numbers, sent by the app: {d: {"yyyy-MM-dd": [study seconds, bundles first opened that day, first 오늘의 도전 score or -1]}, s: days in a row}
   (last 14 days). 모둠 점수 of a day (rule ch) = sum of members' first 오늘의 도전 scores ÷ members (not played = 0);
   rule tm = study minutes (max 60 a day each) ÷ members; rule both = the two added. Week = Monday–Sunday (Asia/Seoul).
   수업 중 겨루기: the teacher starts it → live = {r: round, a: menu, s: seed, t1: end ms}; every student plays the same 10 questions;
   team = average of the members who finished. When it ends, the winning 모둠 gets +20 for that day (bonus column). */
var CLS = 'class', CLHEAD = ['code', 'name', 'teams', 'rule', 'pick', 'pin', 'created', 'teacher device', 'live', 'bonus', 'closed', 'since'];
var CLM = 'classmem', CMHEAD = ['code', 'player', 'name', 'team', 'explanation language', 'joined', 'last seen', 'stats', 'left'];
var CLL = 'classlive', CLLHEAD = ['code', 'round', 'player', 'team', 'score', 'right', 'seconds', 'received'];
var CL_TEAMS = {an: [['🐯', '호랑이'], ['🐬', '돌고래'], ['🦊', '여우'], ['🐼', '판다'], ['🦁', '사자'], ['🐰', '토끼'], ['🐻', '곰'], ['🐧', '펭귄']],
  co: [['🔴', '빨강'], ['🔵', '파랑'], ['🟢', '초록'], ['🟡', '노랑'], ['🟣', '보라'], ['🟠', '주황'], ['⚫', '검정'], ['⚪', '하양']],
  nu: [['1', '1모둠'], ['2', '2모둠'], ['3', '3모둠'], ['4', '4모둠'], ['5', '5모둠'], ['6', '6모둠'], ['7', '7모둠'], ['8', '8모둠']]};
var CL_MENUS = ['K2', 'K4', 'K6', 'K5', 'K7', 'LS'];   // same menus as the app's 오늘의 도전 (game.js DAREAS)
function clSheet_(name, head) { var sh = sheet_(name); if (sh.getLastRow() === 0) sh.getRange(1, 1, 1, head.length).setValues([head]).setFontWeight('bold'); return sh; }
function clCode_(c) { c = String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); return /^[A-Z]{3}\d{3}$/.test(c) ? c.slice(0, 3) + '-' + c.slice(3) : ''; }
function clHash_(s) { return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(s)).map(function (b) { return ((b + 256) % 256).toString(16); }).join('').slice(0, 24); }
function clM_(k) { return clHash_('m|' + k).slice(0, 10); }
function clJ_(v, d) { try { return v ? JSON.parse(v) : d; } catch (e) { return d; } }
function clDay_(t) { return Utilities.formatDate(t ? new Date(t) : new Date(), 'Asia/Seoul', 'yyyy-MM-dd'); }
function clWeek_() {   // Monday … Sunday of this week (Asia/Seoul) as yyyy-MM-dd
  var td = clDay_(), d = new Date(td + 'T12:00:00Z'), wd = (d.getUTCDay() + 6) % 7, out = [];
  for (var i = 0; i < 7; i++) out.push(Utilities.formatDate(new Date(d.getTime() + (i - wd) * 864e5), 'UTC', 'yyyy-MM-dd'));
  return out;
}
function clFind_(code) {
  var sh = clSheet_(CLS, CLHEAD), n = sh.getLastRow(); if (n < 2) return null;
  var rows = sh.getRange(2, 1, n - 1, CLHEAD.length).getValues();
  for (var i = 0; i < rows.length; i++) if (String(rows[i][0]) === code) return {sh: sh, row: i + 2, v: rows[i], closed: rows[i][10] instanceof Date ? rows[i][10].getTime() : rows[i][10] ? 1 : 0};
  return null;
}
/* v1.194.0: since = the day the 모둠 were made again (모둠 다시 짜기) — this week's team scores count from that day */
function clSince_(f) { var v = f.v[11]; return v instanceof Date ? Utilities.formatDate(v, 'Asia/Seoul', 'yyyy-MM-dd') : String(v || '').replace(/^'/, ''); }
function clInfo_(f) { return {code: f.v[0], name: String(f.v[1]), teams: clJ_(f.v[2], []), rule: String(f.v[3] || 'ch'), pick: String(f.v[4] || 'self'), closed: f.closed || 0, since: clSince_(f)}; }
/* v1.194.0 반 완전 삭제: every row of this class in one sheet (bottom up, in runs) */
function clDel_(name, head, code) {
  var sh = clSheet_(name, head), n = sh.getLastRow(); if (n < 2) return 0;
  var col = sh.getRange(2, 1, n - 1, 1).getValues(), del = 0, end = -1;
  for (var i = col.length - 1; i >= -1; i--) {
    var hit = i >= 0 && String(col[i][0]) === code;
    if (hit && end < 0) end = i;
    if (!hit && end >= 0) { sh.deleteRows(i + 3, end - i); del += end - i; end = -1; }
  }
  return del;
}
function clMembers_(code) {
  var sh = clSheet_(CLM, CMHEAD), n = sh.getLastRow(), out = [];
  if (n >= 2) sh.getRange(2, 1, n - 1, CMHEAD.length).getValues().forEach(function (r, i) {
    if (String(r[0]) === code && !r[8]) out.push({row: i + 2, k: String(r[1]), nm: String(r[2]), t: Number(r[3]) || 0, el: String(r[4] || ''), seen: r[6] instanceof Date ? r[6].getTime() : 0, st: clJ_(r[7], {})});
  });
  return out;
}
function clPin_(f, pin) { return f && /^\d{4}$/.test(String(pin || '')) && String(f.v[5]) === clHash_(f.v[0] + '|' + pin); }
/* per team and per day of this week: the 모둠 점수 (see the rule above) */
function clScores_(c, mem, f) {
  var wk = clWeek_(), td = clDay_(), bonus = clJ_(f.v[9], {}), rule = c.rule, since = clSince_(f);
  return c.teams.map(function (t) {
    var ms = mem.filter(function (m) { return m.t === t[0]; }), n = Math.max(1, ms.length);
    var days = wk.map(function (dk) {
      if (dk > td || (since && dk < since)) return null;
      var sum = 0; ms.forEach(function (m) { var x = (m.st.d || {})[dk] || [];
        var ch = Number(x[2]) >= 0 ? Number(x[2]) || 0 : 0, mn = Math.min(60, Math.round((Number(x[0]) || 0) / 60));
        sum += rule === 'tm' ? mn : rule === 'both' ? ch + mn : ch; });
      return Math.round(sum / n * 10) / 10 + ((bonus[dk] || {})[t[0]] || 0);
    });
    var played = ms.filter(function (m) { var x = (m.st.d || {})[td]; return x && Number(x[2]) >= 0; }).length;
    return {id: t[0], days: days, wk: Math.round(days.reduce(function (a, b) { return a + (b || 0); }, 0) * 10) / 10, played: played, n: ms.length};
  });
}
function clRow_(m, td, wk) {   // one student's numbers: [name, el, today's challenge or null, minutes this week, bundles this week, days in a row, last seen ms, team, m]
  var d = m.st.d || {}, x = d[td] || [], sec = 0, b = 0;
  wk.forEach(function (k) { var y = d[k]; if (y) { sec += Number(y[0]) || 0; b += Number(y[1]) || 0; } });
  return [m.nm, m.el, Number(x[2]) >= 0 ? Number(x[2]) : null, Math.round(sec / 60), b, Number(m.st.s) || 0, m.seen, m.t, clM_(m.k)];
}
function clLive_(f, k) {
  var lv = clJ_(f.v[8], null); if (!lv) return null;
  var now = Date.now(), out = {r: lv.r, a: lv.a, s: lv.s, q: lv.q || 'mix', g: lv.g || '', ind: lv.ind ? 1 : 0, t1: lv.t1, left: Math.max(0, Math.round((lv.t1 - now) / 1000)), done: lv.done || now > lv.t1 ? 1 : 0, win: lv.win || 0, wn: lv.wn || ''};
  if (out.done && now - lv.t1 > 30 * 60000) return null;   // an old contest is gone from the screens after 30 minutes
  return out;
}
function clBoard_(code, lv, mem) {   // live board: per team [id, finished, members, average]
  var sh = clSheet_(CLL, CLLHEAD), n = sh.getLastRow(), by = {}, mine = {}, ppl = [];
  if (n >= 2) { var from = Math.max(2, n - 1999); sh.getRange(from, 1, n - from + 1, CLLHEAD.length).getValues().forEach(function (r) {
    if (String(r[0]) !== code || String(r[1]) !== String(lv.r)) return; var t = Number(r[3]) || 0, o = by[t] || (by[t] = [0, 0]); o[0]++; o[1] += Number(r[4]) || 0; mine[String(r[2])] = Number(r[4]) || 0;
    ppl.push({k: String(r[2]), t: t, s: Number(r[4]) || 0, sec: Number(r[6]) || 0}); }); }
  /* v1.194.0 개인전: everyone who finished, best score first (ties: faster first) */
  ppl.sort(function (x, y) { return y.s - x.s || x.sec - y.sec; });
  var nm = {}; mem.forEach(function (m) { nm[m.k] = m.nm; });
  return {mine: mine, ppl: ppl.map(function (x) { return [nm[x.k] || 'Student', x.s, x.t, x.sec, x.k]; }), teams: Object.keys(by).map(Number).map(function (t) { return [t, by[t][0], mem.filter(function (m) { return m.t === t; }).length, Math.round(by[t][1] / by[t][0] * 10) / 10]; })};
}
function clEnd_(f, code, mem, td) {   // ends a contest (teacher's 끝내기, or 1 minute after its time ran out): the best 모둠 gets +20 that day
  var lv0 = clJ_(f.v[8], null); if (!lv0 || lv0.done) return f;
  lv0.done = 1; lv0.t1 = Math.min(lv0.t1, Date.now());
  var bd0 = clBoard_(code, lv0, mem), bd2 = bd0.teams.sort(function (x, y) { return y[3] - x[3]; });
  if (lv0.ind) { if (bd0.ppl.length) lv0.wn = bd0.ppl[0][0]; }   // 개인전: no 모둠 bonus, the best student is named
  else if (bd2.length) { var bo = clJ_(f.v[9], {}), dd = bo[td] || (bo[td] = {}); dd[bd2[0][0]] = (dd[bd2[0][0]] || 0) + 20; f.sh.getRange(f.row, 10).setValue(JSON.stringify(bo)); lv0.win = bd2[0][0]; }
  f.sh.getRange(f.row, 9).setValue(JSON.stringify(lv0));
  return clFind_(code);
}
function clPplOut_(lv, b, k, top) {   // 개인전 board: [name, score, team, seconds, me]; my rank among those who finished
  if (!lv.ind) return; var r = 0;
  lv.ppl = b.ppl.slice(0, top).map(function (x) { return [x[0], x[1], x[2], x[3], k && x[4] === k ? 1 : 0]; });
  b.ppl.forEach(function (x, i) { if (k && x[4] === k) r = i + 1; }); lv.rank = r; lv.fin = b.ppl.length;
}
var CL_Q = ['mix', 'ls', 'pt', 'od'];
function cls_(p) {
  var a = String(p.a || ''), code = clCode_(p.cd || p.c), k = syCode_(p.k) || clean_(p.k, 40), lock;
  if (a === 'make') {
    var pin = String(p.pin || ''); if (!/^\d{4}$/.test(pin)) return {ok: false, err: 'pin'};
    var nT = Math.max(2, Math.min(8, Math.round(Number(p.n) || 4))), style = CL_TEAMS[p.tn] ? p.tn : 'an';
    var teams = CL_TEAMS[style].slice(0, nT).map(function (x, i) { return [i + 1, x[0], x[1]]; });
    lock = LockService.getScriptLock(); lock.waitLock(20000);
    try {
      var sh = clSheet_(CLS, CLHEAD), n = sh.getLastRow(), used = {}, L = 'ABCDEFGHJKLMNPRSTUVWXYZ', c = '';
      if (n >= 2) sh.getRange(2, 1, n - 1, 1).getValues().forEach(function (r) { used[r[0]] = 1; });
      for (var i = 0; i < 50 && (!c || used[c]); i++) { c = ''; for (var j = 0; j < 3; j++) c += L.charAt(Math.floor(Math.random() * L.length)); c += '-' + String(Math.floor(Math.random() * 900) + 100); }
      sh.appendRow([c, clean_(p.nm, 30) || '우리 반', JSON.stringify(teams), ['ch', 'tm', 'both'].indexOf(p.rule) >= 0 ? p.rule : 'ch', ['self', 'auto', 'teacher'].indexOf(p.pick) >= 0 ? p.pick : 'self',
        "'" + clHash_(c + '|' + pin), new Date(), clean_(p.id, 40), '', '', '']);
      return {ok: true, code: c};
    } finally { lock.releaseLock(); }
  }
  if (!code) return {ok: false, err: 'code'};
  var f = clFind_(code); if (!f) return {ok: false, err: 'nocls'};
  var c0 = clInfo_(f), td = clDay_(), wk = clWeek_();
  if (f.closed && (a === 'join' || a === 'me' || a === 'lsend' || a === 'lboard')) return {ok: false, err: 'closed', c: c0};   // v1.194.0 반 닫기: no joining, students see "the class has ended"
  if (a === 'join' || a === 'me' || a === 'leave' || a === 'lsend') {
    if (!k) return {ok: false, err: 'bad'};
    lock = LockService.getScriptLock(); lock.waitLock(20000);
    try {
      var mem = clMembers_(code), me = mem.filter(function (m) { return m.k === k; })[0], msh = clSheet_(CLM, CMHEAD);
      var lz = clJ_(f.v[8], null); if (lz && !lz.done && Date.now() > lz.t1 + 60000) f = clEnd_(f, code, mem, td);
      if (a === 'leave') { if (me) msh.getRange(me.row, 9).setValue(new Date()); return {ok: true}; }
      if (a === 'join' && !me) {
        var t = Math.round(Number(p.t) || 0), ids = c0.teams.map(function (x) { return x[0]; });
        if (c0.pick !== 'self' || ids.indexOf(t) < 0) {   // auto / teacher: the smallest team (the teacher can move the student later)
          t = ids.slice().sort(function (x, y) { return mem.filter(function (m) { return m.t === x; }).length - mem.filter(function (m) { return m.t === y; }).length || x - y; })[0];
        }
        msh.appendRow([code, "'" + k, clean_(p.nm, 16) || 'Student', t, LANGS.indexOf(p.el) >= 0 ? p.el : '', new Date(), new Date(), '', '']);
        mem = clMembers_(code); me = mem.filter(function (m) { return m.k === k; })[0];
      } else if (a === 'join' && me && p.nm) { msh.getRange(me.row, 3).setValue(clean_(p.nm, 16)); me.nm = clean_(p.nm, 16); }
      if (!me) return {ok: false, err: 'notin'};
      var st = clJ_(p.st, null);
      if (st && st.d) { var d2 = {}; Object.keys(st.d).sort().slice(-14).forEach(function (x) { if (/^\d{4}-\d\d-\d\d$/.test(x) && Array.isArray(st.d[x])) d2[x] = st.d[x].slice(0, 3).map(Number); });
        me.st = {d: d2, s: Math.max(0, Math.min(999, Number(st.s) || 0))}; msh.getRange(me.row, 7, 1, 2).setValues([[new Date(), JSON.stringify(me.st)]]); me.seen = Date.now(); }
      else msh.getRange(me.row, 7).setValue(new Date());
      var lv = clLive_(f, k);
      if (a === 'lsend' && lv && String(p.r) === String(lv.r) && Date.now() < lv.t1 + 60000) {
        var lsh = clSheet_(CLL, CLLHEAD), bd = clBoard_(code, lv, mem);
        if (bd.mine[k] == null) lsh.appendRow([code, "'" + lv.r, "'" + k, me.t, Math.max(0, Math.min(200, Math.round(Number(p.s) || 0))), Math.max(0, Math.min(10, Math.round(Number(p.rt) || 0))), Math.max(0, Math.min(3600, Math.round(Number(p.sec) || 0))), new Date()]);
      }
      if (lv) { var b2 = clBoard_(code, lv, mem); lv.mine = b2.mine[k] == null ? null : b2.mine[k]; lv.teams = b2.teams; clPplOut_(lv, b2, k, 10); }
      var mates = mem.filter(function (m) { return m.t === me.t; }).map(function (m) { var r = clRow_(m, td, wk); return [r[0], r[1], r[2], r[3], r[5], m.k === k ? 1 : 0]; });
      return {ok: true, c: c0, me: {t: me.t, nm: me.nm}, n: mem.length, wk: wk, td: td, teams: clScores_(c0, mem, f), mates: mates, live: lv};
    } finally { lock.releaseLock(); }
  }
  if (a === 'lboard' && p.info) return {ok: true, c: c0};   // join form: the class's name and teams (no student data)
  if (a === 'lboard') { var mm = clMembers_(code), l2 = clLive_(f, k); if (l2) { var b3 = clBoard_(code, l2, mm); l2.teams = b3.teams; l2.fin = Object.keys(b3.mine).length; l2.mine = k && b3.mine[k] != null ? b3.mine[k] : null; clPplOut_(l2, b3, k, 10); } return {ok: true, live: l2, n: mm.length}; }
  /* teacher */
  if (!clPin_(f, p.pin)) return {ok: false, err: 'pin'};
  if (f.closed && a !== 'teach' && a !== 'reopen' && a !== 'del') return {ok: false, err: 'closed'};
  lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    /* v1.194.0 반 닫기 → (보관) → 완전 삭제. Delete only a closed class: the class, its students and its contest rows are gone for good. */
    if (a === 'del') {
      if (!f.closed) return {ok: false, err: 'open'};
      var dn = clDel_(CLM, CMHEAD, code) + clDel_(CLL, CLLHEAD, code); clDel_(CLS, CLHEAD, code);
      return {ok: true, deleted: code, rows: dn};
    }
    if (a === 'close' || a === 'reopen') {
      if (a === 'close') { var lc = clJ_(f.v[8], null); if (lc && !lc.done) clEnd_(f, code, clMembers_(code), td); }
      f = clFind_(code); f.sh.getRange(f.row, 11).setValue(a === 'close' ? new Date() : ''); f = clFind_(code); c0 = clInfo_(f);
    }
    var mem2 = clMembers_(code), msh2 = clSheet_(CLM, CMHEAD);
    var lz2 = clJ_(f.v[8], null); if (lz2 && !lz2.done && Date.now() > lz2.t1 + 60000) f = clEnd_(f, code, mem2, td);
    if (a === 'move' || a === 'kick') {
      var who = mem2.filter(function (m) { return clM_(m.k) === String(p.m); })[0]; if (!who) return {ok: false, err: 'nomem'};
      if (a === 'kick') msh2.getRange(who.row, 9).setValue(new Date());
      else { var t2 = Math.round(Number(p.t) || 0); if (!c0.teams.some(function (x) { return x[0] === t2; })) return {ok: false, err: 'bad'}; msh2.getRange(who.row, 4).setValue(t2); }
      mem2 = clMembers_(code);
    }
    /* v1.194.0 모둠 다시 짜기: n 모둠 (2–8), how = rand (뒤섞기) or even (이번 주 공부가 고르게: snake order by this week's numbers); this week's 모둠 대항 starts again today */
    if (a === 'shuffle') {
      var lsh0 = clJ_(f.v[8], null); if (lsh0 && !lsh0.done) return {ok: false, err: 'live'};   // not while a contest runs
      var nT2 = Math.max(2, Math.min(8, Math.round(Number(p.n) || c0.teams.length))), em = (c0.teams[0] || [])[1], sty = 'an';
      Object.keys(CL_TEAMS).forEach(function (x) { if (CL_TEAMS[x][0][0] === em) sty = x; });
      var tms = nT2 === c0.teams.length ? c0.teams : CL_TEAMS[sty].slice(0, nT2).map(function (x, i) { return [i + 1, x[0], x[1]]; });
      var order;
      if (p.how === 'even') { var wsc = function (m) { var r = clRow_(m, td, wk), ch = 0, nd = 0; wk.forEach(function (d) { var x = (m.st.d || {})[d]; if (x && Number(x[2]) >= 0) { ch += Number(x[2]); nd++; } }); return (nd ? ch / nd : 0) + r[3]; };
        order = mem2.slice().sort(function (x, y) { return wsc(y) - wsc(x); }); }
      else { order = mem2.slice(); for (var si = order.length - 1; si > 0; si--) { var sj = Math.floor(Math.random() * (si + 1)), tmp = order[si]; order[si] = order[sj]; order[sj] = tmp; } }
      order.forEach(function (m, i) { var rd = Math.floor(i / nT2), pos = i % nT2, ti = rd % 2 && p.how === 'even' ? nT2 - 1 - pos : pos; msh2.getRange(m.row, 4).setValue(tms[ti][0]); });
      if (!f.sh.getRange(1, 12).getValue()) f.sh.getRange(1, 12).setValue('since');
      f.sh.getRange(f.row, 3).setValue(JSON.stringify(tms)); f.sh.getRange(f.row, 12).setValue("'" + td);
      f = clFind_(code); c0 = clInfo_(f); mem2 = clMembers_(code);
    }
    if (a === 'set') {
      if (p.nm) f.sh.getRange(f.row, 2).setValue(clean_(p.nm, 30));
      if (['ch', 'tm', 'both'].indexOf(p.rule) >= 0) f.sh.getRange(f.row, 4).setValue(p.rule);
      if (['self', 'auto', 'teacher'].indexOf(p.pick) >= 0) f.sh.getRange(f.row, 5).setValue(p.pick);
      f = clFind_(code); c0 = clInfo_(f);
    }
    if (a === 'live') {
      var lv0 = clJ_(f.v[8], null), now = Date.now();
      if (p.op === 'start') { var mins = Math.max(2, Math.min(20, Math.round(Number(p.min) || 5)));
        /* v1.194.0 겨루기 설정: a = menu (or random), q = kind (mix · ls 듣고 고르기 · pt 조사 빈칸 · od 문장 조립), g = one 단원 of that menu, ind = 개인전 */
        var am = CL_MENUS.indexOf(p.am) >= 0 ? p.am : CL_MENUS[Math.floor(Math.random() * CL_MENUS.length)], gq = /^[A-Z][A-Z0-9]-[A-Z]$/.test(String(p.g || '')) ? String(p.g) : '';
        lv0 = {r: String(now).slice(-7), a: am, s: 'jcclass|' + code + '|' + now.toString(36), q: CL_Q.indexOf(p.q) >= 0 ? p.q : 'mix', g: gq, ind: p.ind === '1' || p.ind === 1 ? 1 : 0, t0: now, t1: now + mins * 60000}; }
      else if (lv0 && p.op === 'add' && !lv0.done) lv0.t1 = Math.max(lv0.t1, now) + 60000;
      if (lv0 && p.op === 'end') f = clEnd_(f, code, mem2, td);
      else { f.sh.getRange(f.row, 9).setValue(lv0 ? JSON.stringify(lv0) : ''); f = clFind_(code); }
    }
    var lv3 = clLive_(f, ''); if (lv3) { var b4 = clBoard_(code, lv3, mem2); lv3.teams = b4.teams; lv3.fin = Object.keys(b4.mine).length; clPplOut_(lv3, b4, '', 40); }
    return {ok: true, c: c0, wk: wk, td: td, n: mem2.length, teams: clScores_(c0, mem2, f), rows: mem2.map(function (m) { return clRow_(m, td, wk); }), live: lv3};
  } finally { lock.releaseLock(); }
}
