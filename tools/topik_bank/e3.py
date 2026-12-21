"""Writing (TP-E) extra questions, v1.203 (RYU 2026-12-21: 쓰기 보강, modeled on the 91st·96th TOPIK II papers; new texts, never copied)."""
from common import Q, notice

D1, L1 = "㉠에 들어갈 가장 알맞은 말을 고르십시오.", "Choose the best words for ㉠."
D2, L2 = "㉡에 들어갈 가장 알맞은 말을 고르십시오.", "Choose the best words for ㉡."
BEST = "다음 그래프를 바르게 설명한 문장을 고르십시오."


def board(title, writer, *lines):
    return f'<div class="notice"><b>{title}</b> · {writer}<br>' + "<br>".join(lines) + "</div>"


def bars(title, rows, note=""):
    mx = max(v for _, v, _ in rows)
    cells = "".join(f'<div><b>{lab}</b><i style="height:{max(14, round(110 * v / mx))}px"></i><span class="ko">{y}</span></div>' for y, v, lab in rows)
    return f'<div class="bars"><div class="bt ko">{title}</div><div class="bw">{cells}</div>' + (f'<div class="bn">{note}</div>' if note else "") + "</div>"


ADD = {
    # 51: practical texts (board, email, notice, message)
    "TP-E-01": [
        Q(["자전거를 사려고 합니다", "자전거를 팔려고 합니다", "자전거를 타지 않으려고 합니다", "자전거를 버리려고 합니다"], 0,
          "학교가 멀어서 → wants to buy a bike: 사려고 합니다. ㉡ model: 싸게 살 수 있는지",
          p=board("중고 자전거를 어디에서 살까요?", "카피오", "안녕하세요. 외국인 유학생입니다.", "기숙사에서 학교까지 멀어서 자전거를 ( ㉠ ).", "그런데 어디에서 ( ㉡ ) 잘 모르겠습니다.", "좋은 곳을 아시면 알려 주세요.")),
        Q(["싸게 살 수 있는지", "자전거를 잘 타는지", "학교가 어디에 있는지", "언제 샀는지"], 0,
          "어디에서 + -(으)ㄹ 수 있는지 모르겠다. Asking where to buy → 싸게 살 수 있는지.",
          p=board("중고 자전거를 어디에서 살까요?", "카피오", "…자전거를 사려고 합니다.", "그런데 어디에서 ( ㉡ ) 잘 모르겠습니다.", "좋은 곳을 아시면 알려 주세요."), d=D2, dl=L2),
        Q(["분실물 센터에 맡겨 두었습니다", "가방을 잃어버렸습니다", "도서관이 문을 닫았습니다", "가방을 새로 샀습니다"], 0,
          "Someone found a bag → it was left at the lost-and-found. ㉡ model: 찾아가시기 바랍니다.",
          p=notice("<b>가방을 찾아가세요</b>", "어제 오후 도서관 3층에서 검은색 가방을 발견했습니다.", "가방은 1층 ( ㉠ ).", "가방의 주인은 학생증을 가지고 오셔서 ( ㉡ ).")),
        Q(["가방을 찾아가시기 바랍니다", "가방을 버리시기 바랍니다", "도서관에 오지 마십시오", "학생증을 만드십시오"], 0,
          "A notice asks the owner to come and take it → 찾아가시기 바랍니다 (formal request).",
          p=notice("<b>가방을 찾아가세요</b>", "…가방은 1층 분실물 센터에 맡겨 두었습니다.", "가방의 주인은 학생증을 가지고 오셔서 ( ㉡ )."), d=D2, dl=L2),
        Q(["수업에 참석하지 못할 것 같습니다", "수업을 열심히 듣겠습니다", "병원에서 일하고 있습니다", "과제를 벌써 냈습니다"], 0,
          "감기 + 병원 → cannot attend. ㉡ model: 어떻게 하면 되는지 알려 주시면 감사하겠습니다.",
          p=notice("받는 사람: 안세길 교수님", "교수님, 저는 경영학과 1학년 진하입니다.", "감기가 심해서 오늘 병원에 가야 하기 때문에 ( ㉠ ).", "결석한 수업의 과제는 ( ㉡ ) 알려 주시면 감사하겠습니다.")),
        Q(["어떻게 하면 되는지", "언제 끝났는지", "누가 가르치는지", "왜 어려운지"], 0,
          "Asking what to do about the homework → 어떻게 하면 되는지 알려 주시면 감사하겠습니다.",
          p=notice("받는 사람: 안세길 교수님", "…오늘 수업에 참석하지 못할 것 같습니다.", "결석한 수업의 과제는 ( ㉡ ) 알려 주시면 감사하겠습니다."), d=D2, dl=L2),
        Q(["함께 참가할 사람을 모집합니다", "대회가 취소되었습니다", "혼자 연습하겠습니다", "대회 결과를 알려 드립니다"], 0,
          "참가하고 싶은 사람은… follows → recruiting members: 모집합니다.",
          p=board("한국어 말하기 대회 팀원 구함", "토드", "다음 달에 학교에서 한국어 말하기 대회가 열립니다.", "두 명이 한 팀이 되어야 해서 ( ㉠ ).", "참가하고 싶은 사람은 이번 주 금요일까지 ( ㉡ ).")),
        Q(["저에게 메일을 보내 주세요", "대회에 오지 마세요", "팀을 바꾸세요", "결과를 기다리세요"], 0,
          "A deadline (금요일까지) + asking to apply → 메일을 보내 주세요 / 연락해 주세요.",
          p=board("한국어 말하기 대회 팀원 구함", "토드", "…두 명이 한 팀이 되어야 해서 함께 참가할 사람을 모집합니다.", "참가하고 싶은 사람은 이번 주 금요일까지 ( ㉡ )."), d=D2, dl=L2),
        Q(["이용하실 수 없습니다", "무료로 이용하실 수 있습니다", "늦게까지 엽니다", "새로 문을 엽니다"], 0,
          "공사 때문에 → the gym cannot be used. ㉡ model: 이용하시기 바랍니다 (use the other place).",
          p=notice("<b>체육관 이용 안내</b>", "체육관 공사 때문에 다음 주 월요일부터 금요일까지 체육관을 ( ㉠ ).", "그동안 운동을 하실 분들은 스타센터 지하 1층 운동실을 ( ㉡ ).")),
    ],
    # 52: explanatory paragraph with two blanks
    "TP-E-02": [
        Q(["이동하는 것은 아니다", "이동하는 것이다", "이동하기 때문이다", "이동하려고 한다"], 0,
          "그런데 + 모든 → not every bird: 모든 새가 이동하는 것은 아니다. The next sentence gives the sparrow example.",
          p="철새는 겨울이 되면 따뜻한 곳으로 먼 길을 이동한다. 그런데 모든 새가 ( ㉠ ). 참새처럼 한곳에서 일 년 내내 사는 새도 많다."),
        Q(["구하기 쉬운 곳을 찾아가기 때문이다", "구하지 않기 때문이다", "추위를 좋아하기 때문이다", "날지 못하기 때문이다"], 0,
          "왜냐하면 … -기 때문이다. Winter has little food, so birds go where food is easy to find.",
          p="철새가 먼 길을 이동하는 이유는 무엇일까? 겨울이 되면 먹이가 줄어든다. 왜냐하면 철새는 먹이를 ( ㉡ ). 그래서 계절에 따라 사는 곳을 바꾼다.", d=D2, dl=L2),
        Q(["오히려 피곤해질 수 있다", "건강해진다", "잠이 잘 온다", "기분이 좋아진다"], 0,
          "그러나 changes direction: too long a nap → you can get even more tired (오히려).",
          p="낮잠을 짧게 자면 오후에 집중력이 높아진다. 그러나 낮잠을 너무 오래 자면 ( ㉠ ). 따라서 낮잠은 20분 정도만 자는 것이 좋다."),
        Q(["버리는 경우가 많다", "아껴 쓰는 경우가 많다", "다시 사용하는 경우가 많다", "선물하는 경우가 많다"], 0,
          "Cheap and easy to buy → many people throw clothes away quickly; 이 때문에 (environment problem) follows.",
          p="요즘은 옷을 싸고 쉽게 살 수 있다. 그래서 사람들은 옷을 몇 번 입고 ( ㉠ ). 이 때문에 버려지는 옷이 환경 문제가 되고 있다."),
        Q(["빨리 잊어버리게 된다", "더 오래 기억하게 된다", "공부가 쉬워진다", "시험을 잘 보게 된다"], 0,
          "Reading once only → you forget fast. 반면에 (on the other hand) → reviewing helps you remember.",
          p="새로운 내용을 한 번만 읽으면 ( ㉠ ). 반면에 여러 번 나누어 복습하면 더 오래 기억할 수 있다. 그러므로 시험 전날에 한꺼번에 공부하는 것보다 매일 조금씩 복습하는 것이 좋다."),
        Q(["매일 조금씩 복습하는 것이 좋다", "시험 전날에 공부하는 것이 좋다", "한 번만 읽는 것이 좋다", "복습을 하지 않는 것이 좋다"], 0,
          "그러므로 (therefore) → the conclusion from the reason: review a little every day.",
          p="여러 번 나누어 복습하면 더 오래 기억할 수 있다. 그러므로 시험 전날에 한꺼번에 공부하는 것보다 ( ㉡ ).", d=D2, dl=L2),
        Q(["건강에 좋지 않다", "건강에 도움이 된다", "음식이 맛있어진다", "배가 빨리 부르다"], 0,
          "급하게 먹으면 (eating fast) → bad for your health; 따라서 천천히 먹어야 한다.",
          p="음식을 빨리 먹으면 뇌가 배가 부르다는 신호를 늦게 받는다. 그래서 필요한 양보다 더 많이 먹게 되어 ( ㉠ ). 따라서 음식은 천천히 꼭꼭 씹어 먹어야 한다."),
        Q(["주변 사람들에게 쉽게 전해진다", "혼자만 느낀다", "곧 사라진다", "사람들을 화나게 한다"], 0,
          "웃음 spreads (전염) → 주변 사람들에게 쉽게 전해진다. The example (다른 사람도 따라 웃는다) follows.",
          p="웃음은 ( ㉠ ). 한 사람이 크게 웃으면 그 소리를 들은 다른 사람도 따라 웃게 되는 경우가 많기 때문이다."),
        Q(["불을 끄는 것이 좋다", "불을 켜 두는 것이 좋다", "음악을 듣는 것이 좋다", "휴대 전화를 보는 것이 좋다"], 0,
          "Light disturbs the sleep hormone → turn off the light when you sleep.",
          p="밤에 빛이 있으면 잠을 잘 자게 해 주는 호르몬이 잘 나오지 않는다. 그래서 잠을 잘 때는 ( ㉠ ). 또한 자기 전에 휴대 전화를 오래 보는 것도 피해야 한다."),
    ],
    # 53: describing a graph (choose correct sentences, the right order, the right ending)
    "TP-E-03": [
        Q(["참가자 수는 10년 동안 30만 명에서 75만 명으로 2.5배 증가했다.", "참가자 수는 10년 동안 절반으로 줄었다.", "40~50대 참가자가 가장 크게 늘었다.", "참가자 수는 2014년에 가장 많았다."], 0,
          "30만 → 75만 = 2.5배 증가. The 20~30s grew most (3배).", d=BEST, dl="Which sentence describes the graph correctly?",
          p=bars("전주시 자전거 대회 참가자 수", [("2014년", 30, "30만"), ("2024년", 75, "75만")], "Made-up data for practice · 20~30대 3배, 40~50대 1.5배 증가")),
        Q(["건강 관리에 대한 관심이 높아졌기 때문이다", "자전거 대회가 없어졌기 때문이다", "사람들이 운동을 싫어하기 때문이다", "40~50대가 줄었기 때문이다"], 0,
          "원인 (cause) sentence: 이렇게 증가한 원인은 -기 때문이다.", d="'원인'을 설명하는 문장으로 알맞은 것을 고르십시오.", dl="Which sentence explains the cause?",
          p=notice("<b>전주시 자전거 대회 참가자 수</b>", "2014년 30만 명 → 2024년 75만 명", "원인: 건강 관리에 대한 관심↑, 자전거 동호회 활성화")),
        Q(["연령별로 보면 20~30대는 3배, 40~50대는 1.5배 증가하였다.", "연령별로 보면 모든 연령이 줄었다.", "20~30대는 1.5배, 40~50대는 3배 늘었다.", "40~50대는 변화가 없었다."], 0,
          "연령별로 보면 = by age group. Put the bigger change first.", d=BEST, dl="Which sentence describes the graph correctly?",
          p=bars("연령별 자전거 대회 참가자 증가", [("20~30대", 3, "3배"), ("40~50대", 1.5, "1.5배")], "2014년 → 2024년 · Made-up data")),
        Q(["배달 앱 이용률은 2020년 이후 크게 늘었다가 2024년에 조금 줄었다.", "배달 앱 이용률은 꾸준히 줄었다.", "배달 앱 이용률은 변화가 없었다.", "배달 앱 이용률은 2018년에 가장 높았다."], 0,
          "25% → 60% → 55%: a big rise, then a small fall (늘었다가 줄었다).", d=BEST, dl="Which sentence describes the graph correctly?",
          p=bars("배달 앱 이용률", [("2018년", 25, "25%"), ("2022년", 60, "60%"), ("2024년", 55, "55%")], "Made-up data for practice")),
        Q(["반면", "그래서", "예를 들면", "왜냐하면"], 0,
          "Contrasting two results (increase vs decrease) → 반면 / 반면에.", d="빈칸에 들어갈 말로 알맞은 것을 고르십시오.", dl="Choose the best word for the blank.",
          p="조사 결과 온라인 수업을 선호하는 학생은 30%에서 45%로 증가하였다. ( ) 대면 수업을 선호하는 학생은 70%에서 55%로 감소하였다."),
        Q(["앞으로도 이러한 현상은 계속될 것으로 보인다.", "나는 배달 음식을 좋아한다.", "배달 음식은 맛이 없다.", "여러분도 배달 앱을 써 보십시오."], 0,
          "The last sentence of 53 = the outlook (전망), no personal opinion: -(으)ㄹ 것으로 보인다/예상된다.", d="53번 글의 마지막 문장으로 가장 알맞은 것을 고르십시오.", dl="Which sentence is best as the last sentence of Q53?"),
        Q(["조사 기관 → 결과(변화) → 원인 → 전망", "전망 → 원인 → 나의 의견", "나의 경험 → 결과", "원인 → 나의 의견 → 제목"], 0,
          "53: who surveyed → results (numbers) → causes → outlook. No title, no personal opinion.", d="53번 글을 쓰는 순서로 가장 알맞은 것을 고르십시오.", dl="Which order is best for a Q53 answer?"),
        Q(["1인 가구 수는 2005년 300만 가구에서 2025년 800만 가구로 크게 증가하였다.", "1인 가구 수는 20년 동안 줄었다.", "1인 가구 수는 2025년에 300만 가구였다.", "1인 가구 수는 2015년에 가장 많았다."], 0,
          "300만 → 500만 → 800만: a steady, big increase (크게 증가하였다).", d=BEST, dl="Which sentence describes the graph correctly?",
          p=bars("1인 가구 수", [("2005년", 300, "300만"), ("2015년", 500, "500만"), ("2025년", 800, "800만")], "Made-up data for practice")),
        Q(["외국인 관광객이 전주를 찾는 이유로는 '음식'이 42%로 가장 많았고, '한옥 마을'이 35%로 그 뒤를 이었다.", "'한옥 마을'이 가장 많았다.", "'쇼핑'이 가장 많았다.", "'음식'이 가장 적었다."], 0,
          "가장 많았고, …(으)로 그 뒤를 이었다 = the 1st and the 2nd answers.", d=BEST, dl="Which sentence describes the graph correctly?",
          p=bars("외국인 관광객이 전주를 찾는 이유", [("음식", 42, "42%"), ("한옥 마을", 35, "35%"), ("쇼핑", 23, "23%")], "Made-up data for practice")),
        Q(["2019년에는 20대가 1위였으나 2024년에는 40대가 1위로 올라섰다.", "두 해 모두 20대가 1위였다.", "2024년에는 20대가 1위로 올라섰다.", "40대는 두 해 모두 2위였다."], 0,
          "A ranking change (순위 변화): -았/었으나 …(으)로 올라섰다 / 1위를 차지했다.", d=BEST, dl="Which sentence describes the graph correctly?",
          p=notice("<b>연령별 전통 시장 이용 순위</b>", "2019년: 1위 20대, 2위 40대", "2024년: 1위 40대, 2위 20대", "Made-up data for practice")),
    ],
    # 54: opinion essay
    "TP-E-05": [
        Q(["조별 과제를 하면 다른 사람의 생각을 들으며 더 좋은 아이디어를 얻을 수 있다.", "나는 조별 과제를 하기 싫다.", "조별 과제는 영어로 team project이다.", "교수님은 과제를 많이 내신다."], 0,
          "The first question asks for the merits (장점) → a sentence about what is good.", d="다음 질문에 대한 대답으로 가장 알맞은 것을 고르십시오.", dl="Which sentence best answers the question?",
          p=notice("<b>주제: 대학의 조별 과제</b>", "· 조별 과제를 할 때의 장점은 무엇인가?")),
        Q(["일을 하지 않고 점수만 받으려는 사람이 생기면 갈등이 생긴다.", "조별 과제는 항상 좋다.", "학교에 가지 않아도 된다.", "점수가 모두 높아진다."], 0,
          "The second question asks for problems → conflict when someone does not do their part.", d="다음 질문에 대한 대답으로 가장 알맞은 것을 고르십시오.", dl="Which sentence best answers the question?",
          p=notice("<b>주제: 대학의 조별 과제</b>", "· 조별 과제를 할 때 생길 수 있는 문제는 무엇인가?")),
        Q(["처음에 역할을 분명하게 나누고 진행 상황을 자주 공유해야 한다.", "조별 과제를 모두 없애야 한다.", "혼자 모든 일을 해야 한다.", "수업을 그만 들어야 한다."], 0,
          "The solution keeps the merits and solves the problem: clear roles + sharing progress.", d="다음 질문에 대한 대답으로 가장 알맞은 것을 고르십시오.", dl="Which sentence best answers the question?",
          p=notice("<b>주제: 대학의 조별 과제</b>", "· 이런 문제를 해결하기 위해서는 어떻게 해야 하는가?")),
        Q(["오늘날 많은 대학 수업에서 여러 학생이 함께 하는 조별 과제를 낸다.", "저는 조별 과제가 싫어요.", "조별 과제란 무엇일까요? 잘 모르겠어요.", "다음은 제 이야기입니다."], 0,
          "A good introduction raises the topic in the -다 style, without copying the prompt and without -아요/-습니다.", d="54번 글의 서론 첫 문장으로 가장 알맞은 것을 고르십시오.", dl="Which is the best first sentence of the introduction?"),
        Q(["문제를 그대로 옮겨 쓰면 글자 수에 넣지 않는다.", "문제를 그대로 옮겨 써도 점수를 받는다.", "글자 수는 상관없다.", "제목을 꼭 써야 한다."], 0,
          "Copying the prompt sentences is not counted. Write in your own words, 600~700 characters, no title.", d="54번에 대한 설명으로 맞는 것을 고르십시오.", dl="Which statement about Q54 is correct?"),
        Q(["이처럼", "예를 들어", "첫째", "그런데도"], 0,
          "이처럼 / 이와 같이 (like this) starts a summary or conclusion.", d="결론을 시작할 때 쓰기 좋은 말을 고르십시오.", dl="Which word is good for starting the conclusion?"),
        Q(["-는다/-ㄴ다", "-아요/-어요", "-습니다", "-지요"], 0,
          "51·52 can use the style of the text, but 53·54 must use the written -는다/-ㄴ다 style.", d="54번 글의 문장 끝으로 알맞은 것을 고르십시오.", dl="Which sentence ending should Q54 use?"),
        Q(["외국어를 배우면 다른 문화를 깊이 이해할 수 있다.", "외국어는 너무 어렵다.", "나는 영어를 잘한다.", "외국어 학원은 비싸다."], 0,
          "Question: what is the value (가치) of learning a foreign language → a general merit, not a personal complaint.", d="다음 질문에 대한 대답으로 가장 알맞은 것을 고르십시오.", dl="Which sentence best answers the question?",
          p=notice("<b>주제: 외국어 교육의 필요성</b>", "· 외국어를 배우는 것은 어떤 가치가 있는가?")),
        Q(["AI가 쓴 글을 그대로 제출하면 스스로 생각하는 힘이 약해질 수 있다.", "AI는 아주 편리하다.", "AI는 비싸다.", "AI는 사람보다 빠르다."], 0,
          "The question asks for problems → a sentence about a problem (스스로 생각하는 힘이 약해진다).", d="다음 질문에 대한 대답으로 가장 알맞은 것을 고르십시오.", dl="Which sentence best answers the question?",
          p=notice("<b>주제: 대학 과제와 인공지능</b>", "· 인공지능으로 과제를 할 때 생길 수 있는 문제는 무엇인가?")),
    ],
}
