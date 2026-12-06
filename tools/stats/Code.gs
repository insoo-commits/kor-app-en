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
  var bd0 = null; try { bd0 = JSON.parse(e.postData.contents).board; } catch (err) {}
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
  if (!e || !e.parameter || !e.parameter.stats) return ContentService.createTextOutput('JeyCampus stats endpoint is working.');
  var el = LANGS.indexOf(e.parameter.el) >= 0 ? e.parameter.el : '';
  var cache = CacheService.getScriptCache(), key = 'stats' + (el ? ':' + el : ''), hit = cache.get(key);
  var json = hit || JSON.stringify(stats_(el));
  if (!hit) cache.put(key, json, 60);
  return ContentService.createTextOutput(json).setMimeType(ContentService.MimeType.JSON);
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
  rows.forEach(function (r) {
    var when = r[0] instanceof Date ? r[0] : new Date(r[0]); if (isNaN(when)) return;
    var id = String(r[2]), ev = r[3], code = String(r[4] || ''), day = Utilities.formatDate(when, TZ, 'yyyy-MM-dd'), mon = day.slice(0, 7);
    if (ev === 'open' && LANGS.indexOf(code) >= 0) cur[id] = code;
    var al = cur[id] || firstL[id]; if (al) (langIds[al] || (langIds[al] = {}))[id] = 1;
    if (only && (cur[id] || firstL[id]) !== only) return;
    if (!first || when < first) first = when;
    var d = dev[id] || (dev[id] = {days: {}, dev: '', os: '', pwa: false});
    d.days[day] = 1; if (r[7]) d.dev = r[7]; if (r[8]) d.os = r[8]; if (r[11] === 'yes') d.pwa = true;
    var D = days[day] || (days[day] = {ids: {}, lessons: 0}); D.ids[id] = 1;
    var M = months[mon] || (months[mon] = {ids: {}, lessons: 0}); M.ids[id] = 1;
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
