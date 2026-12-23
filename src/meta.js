// Areas and sub-groups: [code, Korean name, English name]. KOR4ET (English-track version, 2026-11-24).
module.exports = {
 "areas": [["K2", "기초회화", "Basic Conversation"], ["K1", "한글발음", "Hangeul"], ["K6", "문장규칙", "Grammar"], ["K7", "단어공부", "Vocabulary"], ["LS", "듣기연습", "Listening Practice"], ["TP", "TOPIK", "TOPIK"], ["K4", "대학 생활", "University Life"], ["K5", "아르바이트", "Part-time Jobs"], ["K3", "직장생활", "Working Life"], ["JB", "전북생활", "Life in Jeonbuk"], ["KR", "대한민국", "About Korea"], ["HP", "도움말", "Help"]],
 "alias": {"K8": "K7", "K9": "K7"},   // 짝말비교 K7 · 비슷한말 K8 · 단어가족 K9 are one menu 어휘 (RYU 2026-11-25, v1.8); codes kept
 "seps": ["K4", "KR", "HP"],   // 2026-12-01 RYU: 전주생활 moved after 아르바이트, before 대한민국; a | before these menus (RYU 2026-11-25; v1.19.25 TOPIK moved after 듣기연습)
 "hidden": [],
 "hiddenSubs": ["JB-A", "JB-B", "JB-C", "JB-D", "JB-E"],   // RYU 2026-12-11 "9-02를 일단 빼 놓자" hid JB-B; RYU 2026-12-18: back as 전주대캠퍼스 with JB-B-02 only
 "hiddenLessons": ["JB-B-01", "JB-B-03"],   // RYU 2026-12-18 "전북대/군산간호대는 살리지 않음": out of menu, lists and search; data, codes and progress kept; old links open JB-B-02
 "linkTo": {"JB-B-01": "JB-B-02", "JB-B-03": "JB-B-02"},   // an old shared link to a hidden lesson opens this one instead of the last lesson (점검 8번)
 "subAlias": {"K7-B": "K7-A", "K7-C": "K7-A", "K7-E": "K7-D", "K8-D": "K8-C", "K8-H": "K8-G", "K9-B": "K9-A", "K9-D": "K9-C", "K9-E": "K9-C", "K9-G": "K9-F", "K9-H": "K9-F", "K8-Z": "K9-Z", "K8-B": "K8-A", "K7-G": "K7-F", "K5-B": "K5-A", "K5-C": "K5-A", "K5-E": "K5-D", "K5-G": "K5-F", "K5-I": "K5-H", "K5-K": "K5-J", "K4-M": "K4-N", "K4-G": "K4-F"},   // lessons of these subs show under the first sub of their group (v1.10; 2026-12-06 RYU 재배치: K8-F/G, K7-H/I split, 총정리 own sub, K5 11→5, K4 14→12)
 "lessonSub": {"LS-C-03": "LS-B", "LS-E-09": "LS-A", "K6-K-07": "K6-I"},   // single lessons shown in another sub; codes (progress keys) kept (2026-12-06)
 "subArea": {"K8-A": "K6", "K7-F": "K6"},   // vocabulary subs that are really grammar
 "parts": {"K7": "짝말", "K8": "비슷한 말", "K9": "단어 가족"},
 "subs": {
  "K1-A": [
   "모음",
   "Vowels"
  ],
  "K1-B": [
   "자음",
   "Consonants"
  ],
  "K1-C": [
   "받침",
   "Final Consonants"
  ],
  "K1-D": [
   "글자·단어 읽기",
   "Reading Letters"
  ],
  "K1-E": [
   "자음 소리 비교",
   "Consonant Sounds"
  ],
  "K1-F": [
   "모음 소리 비교",
   "Vowel Sounds"
  ],
  "K1-G": [
   "받침 소리 비교",
   "Final Sounds"
  ],
  "K1-H": [
   "소리 변화",
   "Sound Changes"
  ],
  "K1-I": [
   "억양",
   "Intonation"
  ],
  "K1-Z": [
   "발음 총정리",
   "Pronunciation Review"
  ],
  "K2-A": [
   "인사·소개",
   "Greetings"
  ],
  "K2-B": [
   "가족·사람",
   "Family & People"
  ],
  "K2-C": [
   "숫자·날짜·시간",
   "Numbers & Time"
  ],
  "K2-D": [
   "음식·식당",
   "Food & Dining"
  ],
  "K2-E": [
   "쇼핑·시장",
   "Shopping"
  ],
  "K2-F": [
   "교통·길 찾기",
   "Getting Around"
  ],
  "K2-G": [
   "집·숙소",
   "Home & Housing"
  ],
  "K2-H": [
   "병원·건강",
   "Health"
  ],
  "K2-I": [
   "은행·우체국·통신",
   "Bank & Phone"
  ],
  "K2-J": [
   "날씨·계절",
   "Weather & Seasons"
  ],
  "K2-K": [
   "여가·취미·여행",
   "Free Time"
  ],
  "K2-L": [
   "약속·모임",
   "Plans & Meetings"
  ],
  "K2-N": [
   "예절·명절",
   "Manners & Holidays"
  ],
  "K2-O": [
   "인터넷·SNS",
   "Online Life"
  ],
  "K2-P": [
   "미용실·세탁소",
   "Hair & Laundry"
  ],
  "K2-Q": [
   "안전·사기 예방",
   "Safety"
  ],
  "K3-C": [
   "취업 준비·면접",
   "Job Hunting"
  ],
  "K3-B": [
   "직급·호칭·부서",
   "Titles & Teams"
  ],
  "K3-E": [
   "출퇴근·휴가",
   "Hours & Leave"
  ],
  "K3-F": [
   "인사·예절·회식",
   "Office Manners"
  ],
  "K3-G": [
   "동료 관계",
   "Coworkers"
  ],
  "K3-H": [
   "지시·보고",
   "Instructions & Reports"
  ],
  "K3-D": [
   "근로 계약",
   "Contracts"
  ],
  "K3-I": [
   "급여·보험",
   "Pay & Insurance"
  ],
  "K3-Q": [
   "사무실 업무",
   "Office Work"
  ],
  "K3-O": [
   "안전",
   "Safety"
  ],
  "K6-A": [
   "문장의 기본",
   "Sentence Basics"
  ],
  "K6-B": [
   "기본 조사",
   "Basic Particles"
  ],
  "K6-C": [
   "여러 가지 조사",
   "More Particles"
  ],
  "K6-D": [
   "말끝·높임",
   "Endings & Honorifics"
  ],
  "K6-E": [
   "시제·경험",
   "Tense"
  ],
  "K6-F": [
   "부정·가능",
   "Negation & Ability"
  ],
  "K6-G": [
   "바람·의지·제안",
   "Wishes & Suggestions"
  ],
  "K6-H": [
   "부탁·허락·금지·의무",
   "Requests & Rules"
  ],
  "K6-I": [
   "순서·대조 잇기",
   "Linking: Order"
  ],
  "K6-J": [
   "이유·조건·목적 잇기",
   "Linking: Reasons"
  ],
  "K6-K": [
   "꾸미는 말",
   "Modifiers"
  ],
  "K6-L": [
   "느낌·추측·확인",
   "Guessing & Checking"
  ],
  "K6-M": [
   "전하는 말",
   "Reported Speech"
  ],
  "K6-N": [
   "변화·상태",
   "Change & State"
  ],
  "K6-O": [
   "불규칙 활용",
   "Irregular Verbs"
  ],
  "K6-Z": [
   "문법 총정리",
   "Grammar Review"
  ],
  "K7-A": [
   "반대말",
   "Opposites"
  ],
  "K7-B": [
   "동작 반대말",
   "Opposite Actions"
  ],
  "K7-C": [
   "시간·공간 반대말",
   "Time & Space"
  ],
  "K7-D": [
   "세는 말·숫자",
   "Counters and Numbers"
  ],
  "K7-E": [
   "두 가지 숫자",
   "Two Number Systems"
  ],
  "K7-F": [
   "높임말·말씨",
   "Honorifics and Speech Levels"
  ],
  "K7-G": [
   "말씨 세 단계",
   "Speech Levels"
  ],
  "K7-H": [
   "부르는 말",
   "Calling Words"
  ],
  "K7-I": [
   "되는 말·하는 말",
   "Happening vs Doing"
  ],
  "K8-A": [
   "헷갈리는 조사·말끝",
   "Confusing Particles and Endings"
  ],
  "K8-B": [
   "비슷한 말끝",
   "Similar Endings"
  ],
  "K8-C": [
   "헷갈리는 동사",
   "Confusing Verbs"
  ],
  "K8-D": [
   "입고 벗는 말",
   "Wearing Words"
  ],
  "K8-E": [
   "감정·평가",
   "Feelings"
  ],
  "K8-F": [
   "정도·때",
   "Degree & Time"
  ],
  "K8-G": [
   "이음말·묻는 말",
   "Linkers & Question Words"
  ],
  "K8-H": [
   "묻는 말",
   "Question Words"
  ],
  "K8-I": [
   "학교·알바 헷갈리는 말",
   "Campus & Job Words"
  ],
  "K8-Z": [
   "비슷한말 총정리",
   "Similar Words Review"
  ],
  "K9-A": [
   "사람·장소 단어",
   "People and Place Words"
  ],
  "K9-B": [
   "장소 단어",
   "Place Words"
  ],
  "K9-C": [
   "단어 뿌리",
   "Word Roots"
  ],
  "K9-D": [
   "학교·안전 뿌리",
   "School & Safety Roots"
  ],
  "K9-E": [
   "생활의 뿌리",
   "Everyday Roots"
  ],
  "K9-F": [
   "단어 만들기",
   "Making Words"
  ],
  "K9-G": [
   "합쳐 만든 말",
   "Compound Words"
  ],
  "K9-H": [
   "외래어",
   "Loanwords"
  ],
  "K9-Z": [
   "단어공부 총정리",
   "Vocabulary Review"
  ],
  "TP-A": [
   "시험 안내·전략",
   "Test Guide"
  ],
  "TP-B": [
   "TOPIKⅠ 듣기",
   "TOPIKⅠ Listening"
  ],
  "TP-C": [
   "TOPIKⅠ 읽기",
   "TOPIKⅠ Reading"
  ],
  "TP-D": [
   "TOPIKⅡ 듣기",
   "TOPIKⅡ Listening"
  ],
  "TP-E": [
   "TOPIKⅡ 쓰기",
   "TOPIKⅡ Writing"
  ],
  "TP-F": [
   "TOPIKⅡ 읽기",
   "TOPIKⅡ Reading"
  ],
  "TP-G": [
   "어휘·문법",
   "Vocabulary & Grammar"
  ],
  "TP-H": [
   "모의고사",
   "Practice Tests"
  ],
  "TP-I": [
   "말하기",
   "Speaking"
  ],
  "KR-A": [
   "나라 개요",
   "Overview"
  ],
  "KR-B": [
   "땅과 날씨",
   "Land & Climate"
  ],
  "KR-C": [
   "역사",
   "History"
  ],
  "KR-D": [
   "종교와 생각",
   "Religion & Beliefs"
  ],
  "KR-E": [
   "명절과 기념일",
   "Holidays"
  ],
  "KR-F": [
   "음식",
   "Food"
  ],
  "KR-G": [
   "생활과 예절",
   "Life & Manners"
  ],
  "KR-H": [
   "문화와 예술",
   "Culture & Arts"
  ],
  "KR-I": [
   "가 볼 곳",
   "Places to Visit"
  ],
  "JB-A": [
   "전북알아보기",
   "Discover Jeonbuk"
  ],
  "JB-B": [
   "전주대캠퍼스",
   "JJU Campus"
  ],
  "JB-C": [
   "주요명소",
   "Key Places"
  ],
  "JB-D": [
   "맛의 고장",
   "Land of Flavor"
  ],
  "JB-E": [
   "전북에서 살기",
   "Living in Jeonbuk"
  ],
  "LS-A": [
   "캠퍼스 방송",
   "Campus Announcements"
  ],
  "LS-B": [
   "짧은 이야기",
   "Short Stories"
  ],
  "LS-C": [
   "한국 옛이야기",
   "Korean Folktales"
  ],
  "LS-D": [
   "일상 대화 듣기",
   "Daily Conversations"
  ],
  "LS-E": [
   "학교·교실 듣기",
   "School & Class"
  ],
  "LS-F": [
   "안내 방송",
   "Announcements"
  ],
  "LS-G": [
   "라디오·생활",
   "Radio & Daily Life"
  ],
  "LS-H": [
   "뉴스",
   "News"
  ],
  "LS-I": [
   "K-POP",
   "K-POP"
  ],
  "HP-A": [
   "앱 소개",
   "About the App"
  ],
  "HP-B": [
   "앱 사용법",
   "How to Use"
  ],
  "HP-C": [
   "통계·의견",
   "Stats & Feedback"
  ],
  "K4-A": [
   "한국어 수업",
   "Korean Class"
  ],
  "K4-B": [
   "입학과 등록",
   "Admission and Registration"
  ],
  "K4-C": [
   "캠퍼스 시설",
   "Campus Facilities"
  ],
  "K4-D": [
   "학사 일정",
   "Academic Calendar"
  ],
  "K4-E": [
   "강의",
   "Lectures"
  ],
  "K4-F": [
   "과제·시험·성적",
   "Assignments, Exams & Grades"
  ],
  "K4-G": [
   "시험과 성적",
   "Exams and Grades"
  ],
  "K4-H": [
   "교수님과 선배",
   "Professors and Seniors"
  ],
  "K4-I": [
   "주거",
   "Housing"
  ],
  "K4-J": [
   "학비와 일",
   "Fees and Work"
  ],
  "K4-K": [
   "캠퍼스 생활",
   "Campus Life"
  ],
  "K4-L": [
   "졸업과 진로",
   "Graduation and Careers"
  ],
  "K4-M": [
   "교통",
   "Getting Around"
  ],
  "K4-N": [
   "생활 정착",
   "Settling In"
  ],
  "K5-A": [
   "일 시작하기",
   "Getting Started"
  ],
  "K5-B": [
   "일 구하기·면접",
   "Finding a job & interviews"
  ],
  "K5-C": [
   "근로계약·시급",
   "Contracts & pay"
  ],
  "K5-D": [
   "편의점·카페",
   "Convenience store & cafe"
  ],
  "K5-E": [
   "카페",
   "Cafe"
  ],
  "K5-F": [
   "식당·배달",
   "Restaurant & delivery"
  ],
  "K5-G": [
   "배달·물류",
   "Delivery & warehouse"
  ],
  "K5-H": [
   "가르치기·행사",
   "Teaching & events"
  ],
  "K5-I": [
   "행사·통역·안내",
   "Events, interpreting & guiding"
  ],
  "K5-J": [
   "손님 응대·문제 해결",
   "Customers & problems"
  ],
  "K5-K": [
   "문제 해결",
   "Solving problems"
  ]
 }
};
