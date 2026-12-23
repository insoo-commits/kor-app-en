/* app-config (JeyCampus): the values that differ between apps. The shared parts in src/core/ read only this.
   The shared parts come from kor-app (PhasaKAO): run  node tools/core-copy.js  there, never edit src/core here. */
window.APPCFG = {
  app: "JeyCampus",
  store: "jc-",                 /* this app's storage prefix (jc-intro …); core parts that save new things use it */
  statsPublic: true,            /* build.js: show 도움말 > 사용 통계 (RYU 2026-11-25) */
  snap: { key: "jc-snap" },     /* core snap: the last screen; build.js reads the same key in index.html */
  stats: {                      /* core stats: usage statistics, the stats page and the survey */
    url: "https://script.google.com/macros/s/AKfycbzvzWxwoiKKui7T0CPud3mNIoTLaBNLEmjZTJlgqQTCtfrT4SHWZOhJOW0H3c8B_skQeQ/exec",   // RYU 2026-11-25
    dwell: 60,                  /* v1.172.0 (RYU 2026-12-17): a lesson counts after 1 minute on screen (core stats v1.6; was 10 s) */
    key: "kolearn-en",          /* storage: kolearn-en-stats, -id, -statspage, -survey, -svq (unchanged) */
    /* v1.31.20 (RYU): the explanation language picked in the app goes in the code column of "open" */
    /* v1.37.5 (RYU 2026-11-30): 사용 통계 shows only the learners of the explanation language in use (core stats v1.2, Code.gs &el=) */
    lang: function(){ try { return String(JSON.parse(localStorage.getItem("kolearn-en-v1") || "{}").lang || "en"); } catch (e) { return "en"; } },
    openCode: function(){ try { return String(JSON.parse(localStorage.getItem("kolearn-en-v1") || "{}").lang || ""); } catch (e) { return ""; } },
    AC: {K1: "var(--k1)", K2: "var(--k2)", K4: "var(--k4)", K5: "var(--k5)", K3: "var(--k3)", K6: "var(--k6)", K7: "var(--k7)", K8: "var(--k8)", K9: "var(--k9)", LS: "var(--k7)", TP: "var(--k3)", KR: "var(--k5)", JB: "var(--k4)", HP: "var(--muted)"},
    langs: {en: "English 영어", zh: "中文 중국어", vi: "Tiếng Việt 베트남어", my: "မြန်မာ 미얀마어", uz: "Oʻzbekcha 우즈베크어", bn: "বাংলা 벵골어", ne: "नेपाली 네팔어", mn: "Монгол 몽골어", hi: "हिन्दी 힌디어", lo: "ລາວ 라오스어"},
    img: { done: "img/jey/jey.webp", head: "img/jey/jey_side.webp" },
    t: { scale: "right scale, max", learners: "learners", tDevices: "Learners", tDevicesSub: "devices", tBack: "Came back", tBackSub: "2+ days",
      tLessons: "Lessons opened", tPer: "Lessons per learner", tQuiz: "Quizzes finished", tQuizAvg: "Quiz average", tTopik: "TOPIK sets", tPlays: "Audio plays",
      tSpeak: "Sentences spoken", avg: "average", daily: "Every day", monthly: "Every month", cLearners: "learners", cLessons: "lessons opened", top: "Most opened lessons",
      areas: "By area", onlyLang: "Learners who use", allLangs: "all languages", allBtn: "All languages", devices: "Devices", os: "Systems", langs: "Explanation language", survey: "Satisfaction", sAnswers: "Answers", sAvg: "Average", sRec: "Would recommend",
      quizHist: "Quiz scores", hours: "Time of day (Korea)", updated: "Updated", since: "counting since", dwell: "A lesson counts only after 1 minute on screen (10 seconds before 2026-12-17; older records are re-counted by the time to the next one), so numbers are lower than before.", totals: "Totals only: no names and no single person's results.",
      loading: "Loading statistics…", loadFail: "The statistics could not be loaded. Please try again with the internet on.",
      thanks: "Thank you for your answer!", stars: "Stars", nStars: "stars", yes: "Yes", maybe: "Maybe", no: "No", wish: "Anything to make the app better? (optional)",
      qMenu: "Which menu helped you most?", qRec: "Would you recommend JeyCampus to a friend?", send: "Send", later: "Later", how: "How do you like JeyCampus?", howKo: "제이캠퍼스 어때요?",
      /* survey v2 (core stats v1.5, RYU 2026-12-06) */
      s2min: "About 1 minute · no name, no e-mail", secApp: "Your view of JeyCampus", secYou: "About you", optional: "Optional", secMore: "One more thing",
      qHelp: "Did it help your life and study in Korea?", notAt: "Not at all", very: "Very much", anyLang: "Write in any language.", needStar: "Please choose the stars first.",
      s2note: "Only totals are shown in Learning statistics. Comments are shown only if we pick them, with no name.",
      sHelped: "Helped (4–5)", sMenu: "Most helpful menu", sWho: "Who answered", sBy: "Helped, by Korean level", sFew: "Groups with fewer than 5 answers show –.", sWords: "Learners' words" },
    /* survey v2 (RYU 2026-12-06): 9 questions; the "about you" choices below (codes go to the sheet; Code.gs SV2 has the same codes) */
    survey2: { by: "t", bg: [
      {k: "g", q: "Gender", ko: "성별", o: [["m", "Male", "남"], ["f", "Female", "여"], ["x", "Prefer not to say", "응답 안 함"]]},
      {k: "a", q: "Age", ko: "연령대", o: [["u20", "Under 20", "19세 이하"], ["20", "20–24", ""], ["25", "25–29", ""], ["30", "30–39", ""], ["40", "40+", ""]]},
      {k: "s", q: "You are…", ko: "신분", o: [["lc", "Language course", "어학연수"], ["ug", "Undergraduate", "학부"], ["gr", "Graduate", "대학원"], ["ex", "Exchange", "교환학생"], ["ot", "Other", "기타"]]},
      {k: "t", q: "Your Korean level", ko: "한국어 수준", o: [["0", "No TOPIK", "없음"], ["12", "TOPIK 1–2", ""], ["34", "TOPIK 3–4", ""], ["56", "TOPIK 5–6", ""]]}
    ] }
  },
  keys: { title: "Keyboard shortcuts",          /* core keys: the H help card */
    rows: [["Space", "Pause · Resume (idle: play lesson)", "일시정지 · 재개"], ["C", "Play all lessons", "연속 재생"], ["M", "Play lesson", "묶음 재생"],
          ["Esc", "Stop", "정지"], ["← →", "Previous · next line", "이전 · 다음 문장"], ["< >  (, .)", "Previous · next lesson", "이전 · 다음 묶음"], ["[  ]", "Previous · next group review", "이전 · 다음 종합정리"],
          ["K", "English voice on · off", "영어 음성 켜기 · 끄기"], ["1 ~ 5, 0", "Times (0 = ∞)", "반복 횟수 (0 = ∞)"], ["-  =", "Slower · faster", "배속"],
          ["S W Q G", "Sentences · Words · Quiz · Game", "문장 · 단어 · 퀴즈 · 게임"], ["V", "Star ★ on · off (playing or tapped word)", "별표 켜기 · 끄기"], ["O", "Settings (⚙) · open · close", "학습 설정"], ["/  ?", "Search · Translate", "찾기 · 번역"], ["H", "Show · hide this list", "단축키 목록"]] },
  menu: { follow: true },       /* core menu: the row scrolls to show the pressed button */
  prefs: { theme: "Theme 화면", themes: ["Auto", "☀ Light", "☾ Dark"], fz: "Text size 글자 크기" },   /* core prefs: labels (other languages come from ui.tsv) */
  ptr: { bg: "rgba(40,44,52,.88)", go: "rgba(26,115,232,.95)" },   /* core ptr: pull-to-refresh button colour, and once far enough */
  pband: { name: "JeyCampus", sub: "Korean for JJ Campus Life",   /* core pband: phone main top = intro band (RYU 2026-12-07); pill = language → intro language list */
           right: function(){ var J = window.JC || {}, L = (J.LANG_LIST || []).filter(function(x){ return x[0] === J.LG; })[0];
             return '<button type="button" class="ppill" aria-label="Choose your language"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 3 2.5 15 0 18M12 3c-2.5 3-2.5 15 0 18"/></svg>' + (L ? L[1].replace(/[<&]/g, "") : "Language") + ' <span aria-hidden="true">▾</span></button>'; },
           home: function(){ if (window.JC && JC.intro) JC.intro(); },
           pill: function(){ try { sessionStorage.setItem("jc-tolangs", "1"); } catch (e) {} if (window.JC && JC.intro) JC.intro(); } },
  stick: { title: function(){ var B = document.getElementById("bselBtn"), q = function(c){ return (B.querySelector(c) || {}).textContent || ""; };
            return B.querySelector(".ddk") ? (q(".ddn") + " " + q(".ddk") + (q(".ddo") ? " (" + q(".ddo") + ")" : "")).trim() : B.textContent.trim(); },
           watch: ["bselBtn"] },   /* core stick: the bar's lesson line = the lesson picker's text */
  play: { title: "JeyCampus", top: true },   /* core play: the lock-screen title while playing; top = the playing block's top edge stays at one height (RYU 2026-12-22) */
  vol: { sub: "음량" }          /* core vol: small Korean label under the volume slider's title */
};
