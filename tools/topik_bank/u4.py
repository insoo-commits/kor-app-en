"""More questions for the small writing-skill pages, v1.205.2 (RYU 2026-12-21: pages with a "새 문제" button need a bank bigger than one sheet)."""
from common import Q

WS, WSL = "문어체로 바꾼 것은?", "Change it into the written style."
LK, LKL = "빈칸에 알맞은 연결어를 고르십시오.", "Choose the linking word."
WHY, WHYL = "왜 틀렸는지 고르십시오.", "Why is this choice wrong?"


def trap(text, choice):
    return f"본문: {text}<br>선택지: <b>{choice}</b>"


ADD = {
    "TP-E-04": [
        Q(["세 배로 늘었다", "절반으로 줄었다", "두 배로 늘었다", "변화가 없었다"], 0, "10 → 30 = 3 times: 세 배로 늘었다.",
          d="'10만 명에서 30만 명이 되었다'를 바르게 쓴 것은?", dl="How do you write 100,000 → 300,000?"),
        Q(["꾸준히 증가하였다", "급격히 감소하였다", "변화가 없었다", "절반으로 줄었다"], 0, "꾸준히 증가하다 = to rise steadily, every year.",
          d="'매년 조금씩 계속 늘었다'를 53번 표현으로 바꾼 것은?", dl="Change it into a written expression."),
        Q(["급격히 감소하였다", "꾸준히 증가하였다", "소폭 증가하였다", "1위를 차지했다"], 0, "급격히 감소하다 = to fall sharply.",
          d="'짧은 기간에 아주 많이 줄었다'를 53번 표현으로 바꾼 것은?", dl="Change it into a written expression."),
        Q(["20대가 30대보다 두 배 높게 나타났다.", "20대가 30대의 절반이었다.", "20대와 30대가 같았다.", "30대가 가장 높게 나타났다."], 0, "40% is 2 times 20%: A이/가 B보다 두 배 높게 나타났다.",
          d="20대는 40%, 30대는 20%입니다. 알맞은 문장은?", dl="People in their 20s: 40%, 30s: 20%."),
        Q(["남자는 운동이, 여자는 여행이 가장 많았다.", "남자와 여자 모두 운동이 가장 많았다.", "남자는 여행을 싫어했다.", "여자는 운동을 하지 않았다."], 0, "Compare two groups: A은/는 …, B은/는 … 가장 많았다.",
          d="남자 1위는 '운동', 여자 1위는 '여행'입니다. 알맞은 문장은?", dl="Men's 1st: exercise, women's 1st: travel."),
        Q(["소폭 증가하였다", "크게 증가하였다", "절반으로 줄었다", "급격히 감소하였다"], 0, "50% → 52% is a small rise: 소폭 증가하였다.",
          d="'50%에서 52%가 되었다'를 바르게 쓴 것은?", dl="How do you write 50% → 52%?"),
        Q(["이러한 변화는 1인 가구가 늘어난 데 따른 것으로 보인다.", "1인 가구가 늘어서 그런 것 같아요.", "1인 가구가 좋다고 생각한다.", "변화가 재미있다."], 0, "A cause in the written style: -(으)ㄴ 데 따른 것으로 보인다.",
          d="원인을 53번에 맞게 쓴 문장은?", dl="How do you write the cause?"),
    ],
    "TP-E-06": [
        Q(["따라서", "반면에", "예를 들면", "그러나"], 0, "Reason → result: 따라서 (therefore).",
          d=LK, dl=LKL, p="청소년기는 습관이 만들어지는 시기이다. (  ) 이 시기에 좋은 독서 습관을 기르는 것이 중요하다."),
        Q(["예를 들면", "따라서", "반면에", "이처럼"], 0, "An example follows: 예를 들면 (for example).",
          d=LK, dl=LKL, p="작은 실천으로도 환경을 지킬 수 있다. (  ) 일회용 컵 대신 개인 컵을 사용하는 것이다."),
        Q(["그러나", "그뿐만 아니라", "따라서", "예를 들면"], 0, "Good point → problem: 그러나 (however).",
          d=LK, dl=LKL, p="인터넷으로 많은 정보를 쉽게 얻을 수 있다. (  ) 그 정보가 모두 믿을 만한 것은 아니다."),
        Q(["첫째", "따라서", "결론적으로", "반면에"], 0, "Listing reasons: 첫째 …, 둘째 ….",
          d=LK, dl=LKL, p="조기 교육에는 다음과 같은 문제가 있다. (  ), 아이가 공부에 흥미를 잃을 수 있다. 둘째, 가정의 경제적 부담이 커진다."),
        Q(["많은 사람들이 건강에 관심을 가지고 있다.", "사람들이 건강에 관심이 많아요.", "다들 건강 엄청 챙겨.", "사람들이 건강에 관심이 많습니다."], 0, "-다 style + written words: 관심을 가지고 있다.",
          d="'요즘 사람들이 건강에 관심이 많아요'를 54번 문장으로 바꾼 것은?", dl="Change it into the written style."),
        Q(["부정적인 영향을 미칠 수 있다", "나쁠 수 있어요", "별로 안 좋아", "나쁜 것 같습니다"], 0, "Written expression: 부정적인 영향을 미치다 (to have a bad effect).",
          d="'지나친 경쟁은 아이들에게 (  ).'", dl="Choose the right word."),
        Q(["노력해야 할 것이다", "노력하면 좋겠어요", "노력해 주세요", "노력할게요"], 0, "A conclusion in the -다 style: -아/어야 할 것이다.",
          d="'우리 모두가 에너지를 아끼기 위해 (  ).'", dl="Choose the right word."),
        Q(["물론 편리하다는 장점도 있다.", "근데 편리하긴 해요.", "편리하잖아.", "편리해서 진짜 좋습니다."], 0, "물론 …도 있다 admits the other side before your own point.",
          d="반대 의견을 먼저 인정하는 문장으로 알맞은 것은?", dl="Choose the right sentence."),
    ],
    "TP-E-07": [
        Q(["나는 매일 운동을 한다.", "나는 매일 운동을 하다.", "저는 매일 운동을 해요.", "나는 매일 운동을 하는다."], 0, "하다 → 한다. Use 나, not 저, in the -다 style.",
          d="'저는 매일 운동을 해요'를 " + WS, dl=WSL),
        Q(["어제 비가 많이 왔다.", "어제 비가 많이 온다.", "어제 비가 많이 왔는다.", "어제 비가 많이 왔어."], 0, "Past: -았/었다 (왔다). No -는다 after -았/었-.",
          d="'어제 비가 많이 왔어요'를 " + WS, dl=WSL),
        Q(["이 문제는 쉽지 않다.", "이 문제는 쉽지 않는다.", "이 문제는 쉽지 않아.", "이 문제는 안 쉬워요."], 0, "Adjective + 지 않다 (쉽지 않다); verb + 지 않는다.",
          d="'이 문제는 쉽지 않아요'를 " + WS, dl=WSL),
        Q(["그것은 사실이 아니다.", "그건 사실이 아니는다.", "그건 사실 아니야.", "그것은 사실이 아니에요."], 0, "아니에요 → 아니다; 그건 → 그것은.",
          d="'그건 사실이 아니에요'를 " + WS, dl=WSL),
        Q(["엄청", "매우", "상당히", "대단히"], 0, "엄청 = spoken language. Use 매우, 상당히 or 대단히 in writing.",
          d="글에 쓰기에 알맞지 않은 말은?", dl="Which word is NOT right in written text?"),
        Q(["친구와 함께 영화를 보았다.", "친구랑 같이 영화를 봤다.", "친구하고 영화 봤음.", "친구랑 영화를 보았어요."], 0, "랑/하고 → 와/과, 같이 → 함께, 봤다 → 보았다.",
          d="'친구랑 같이 영화를 봤어요'를 " + WS, dl=WSL),
    ],
    "TP-H-04": [
        Q(["Place changed", "Person changed", "Too strong", "Numbers changed"], 0, "학교 앞 → 집 앞: place changed.", d=WHY, dl=WHYL, lo=True,
          p=trap("두 사람은 학교 앞 카페에서 만나기로 했다.", "두 사람은 집 앞 카페에서 만나기로 했다.")),
        Q(["Numbers changed", "Person changed", "Time changed", "Place changed"], 0, "5,000원 → 15,000원: numbers changed.", d=WHY, dl=WHYL, lo=True,
          p=trap("입장료는 어른 5,000원, 학생 3,000원이다.", "어른의 입장료는 15,000원이다.")),
        Q(["Too strong", "Person changed", "Place changed", "Numbers changed"], 0, "도움이 될 수 있다 → 반드시 성공한다: too strong.", d=WHY, dl=WHYL, lo=True,
          p=trap("운동은 다이어트에 도움이 될 수 있다.", "운동을 하면 반드시 다이어트에 성공한다.")),
        Q(["Time changed", "Person changed", "Place changed", "Partly true"], 0, "다음 달에 열 예정 → 지난달에 열었다: time changed.", d=WHY, dl=WHYL, lo=True,
          p=trap("이 식당은 다음 달에 문을 열 예정이다.", "이 식당은 지난달에 문을 열었다.")),
        Q(["Partly true", "Person changed", "Time changed", "Place changed"], 0, "넓다 is right, 가깝다 is wrong: only half true.", d=WHY, dl=WHYL, lo=True,
          p=trap("새 기숙사는 방이 넓지만 학교에서 멀다.", "새 기숙사는 방이 넓고 학교에서 가깝다.")),
        Q(["Person changed", "Time changed", "Too strong", "Numbers changed"], 0, "교수님이 추천했다 → 학생이 추천했다: person changed.", d=WHY, dl=WHYL, lo=True,
          p=trap("교수님이 학생에게 책을 추천해 주셨다.", "학생이 교수님께 책을 추천해 드렸다.")),
    ],
}
