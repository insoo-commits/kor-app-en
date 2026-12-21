"""Vocabulary and grammar for TOPIK II levels 5~6, v1.203 (RYU 2026-12-21: 어휘·문법 5~6급 보강).
TP-G-05 gets 5~6급 words; TP-G-08 is a new bundle for 5~6급 grammar. New sentences, never copied."""
from common import Q

BLK, BLKL = "(  )에 들어갈 말로 가장 알맞은 것을 고르십시오.", "Choose the best words for the blank (  )."
SIM, SIML = "밑줄 친 부분과 의미가 가장 비슷한 것을 고르십시오.", "Choose the words closest in meaning to the underlined part."


def u(s):
    return s.replace("[", "<u>").replace("]", "</u>")


def V(p, o, x):        # word in context, Korean choices
    return Q(o, 0, x, p=u(p), d=SIM, dl=SIML)


def B(p, o, x):
    return Q(o, 0, x, p=p, d=BLK, dl=BLKL)


NEW = [{
    "code": "TP-G-08", "t": "TOPIK II 5~6급 문법", "lv": 0, "type": "시험",
    "info": '<h2>TOPIK II levels 5~6 grammar</h2><div class="sub2 ko">TOPIK II 5~6급 문법</div>'
            '<h3>How to study</h3><p>These forms appear in reading questions 1~4 and in long texts at levels 5~6. Learn the meaning and the feeling (regret, warning, concession).</p>'
            '<table class="facts">'
            '<tr><th><span class="ko">-기에 망정이지</span></th><td>it is lucky that… (otherwise…)</td></tr>'
            '<tr><th><span class="ko">-(으)ㄹ지언정</span></th><td>even if…, (I will not…)</td></tr>'
            '<tr><th><span class="ko">-는 한이 있더라도</span></th><td>even if the worst happens…</td></tr>'
            '<tr><th><span class="ko">-(으)ㄴ들</span></th><td>even if… (it is no use)</td></tr>'
            '<tr><th><span class="ko">-기 십상이다</span></th><td>it is very likely that… (bad)</td></tr>'
            '<tr><th><span class="ko">-(으)ㄴ 나머지</span></th><td>so much that… (as a result)</td></tr>'
            '<tr><th><span class="ko">-는 마당에</span></th><td>in this situation where…</td></tr>'
            '<tr><th><span class="ko">-기 나름이다</span></th><td>it depends on how…</td></tr>'
            '</table><h3>Words</h3><div class="terms">'
            '<div><span class="ko">문법</span> <span class="r">munbeop</span><span class="m">grammar</span></div>'
            '<div><span class="ko">양보</span> <span class="r">yangbo</span><span class="m">concession</span></div>'
            '<div><span class="ko">후회</span> <span class="r">huhoe</span><span class="m">regret</span></div>'
            '<div><span class="ko">경고</span> <span class="r">gyeonggo</span><span class="m">warning</span></div></div>',
}]

ADD = {
    # 5~6급 words in context
    "TP-G-05": [
        V("정부는 물가를 잡기 위한 대책을 [내놓았다].", ["발표했다", "숨겼다", "취소했다", "미루었다"], "내놓다 (a plan) = 발표하다 (to announce)."),
        V("두 회사의 협상이 마침내 [타결되었다].", ["합의되었다", "중단되었다", "연기되었다", "거절되었다"], "타결되다 = 합의되다 (to be agreed)."),
        V("이번 사고의 원인을 [규명하기] 위해 조사가 시작되었다.", ["밝히기", "감추기", "줄이기", "잊기"], "규명하다 = to make clear (밝히다)."),
        V("그 정책은 국민들의 [반발을 샀다].", ["반대에 부딪혔다", "칭찬을 받았다", "관심을 끌지 못했다", "지지를 얻었다"], "반발을 사다 = to meet opposition."),
        V("인구가 줄면서 지방 대학들이 [존폐의 기로에] 서 있다.", ["사라질지 남을지 결정해야 하는 상황에", "크게 발전하는 시기에", "새로 생기는 단계에", "학생이 넘치는 때에"], "존폐의 기로 = at the crossroads of survival."),
        V("그는 어려운 환경을 [극복하고] 꿈을 이루었다.", ["이겨 내고", "피하고", "만들고", "잊고"], "극복하다 = 이겨 내다 (to overcome)."),
        V("최근 1인 가구가 늘면서 소비 형태도 [달라지고] 있다.", ["변화하고", "고정되고", "멈추고", "사라지고"], "달라지다 = 변화하다."),
        V("그의 주장은 [설득력이 떨어진다].", ["믿고 따르기 어렵다", "매우 논리적이다", "아주 길다", "새롭다"], "설득력이 떨어지다 = not convincing."),
        V("회사는 경영 악화로 인원을 [감축하기로] 했다.", ["줄이기로", "늘리기로", "뽑기로", "옮기기로"], "감축하다 = 줄이다 (to cut down)."),
        V("새 제도가 [정착하려면] 시간이 필요하다.", ["자리를 잡으려면", "없어지려면", "바뀌려면", "시작되려면"], "정착하다 = 자리를 잡다 (to settle in)."),
        V("전문가들은 경기가 곧 [회복될] 것으로 내다보았다.", ["좋아질", "나빠질", "멈출", "끝날"], "회복되다 = to recover (좋아지다). 내다보다 = 전망하다."),
        V("이 문제에 대해서는 의견이 [분분하다].", ["여러 가지로 갈린다", "하나로 모인다", "전혀 없다", "아주 분명하다"], "분분하다 = opinions are divided."),
        V("그 배우는 데뷔하자마자 [두각을 나타냈다].", ["눈에 띄게 뛰어났다", "실수를 많이 했다", "인기가 떨어졌다", "활동을 멈췄다"], "두각을 나타내다 = to stand out."),
        V("그 선수는 부상에도 불구하고 경기를 [강행했다].", ["무리해서 계속했다", "바로 그만두었다", "다음으로 미뤘다", "다른 사람에게 맡겼다"], "강행하다 = to push ahead despite difficulty."),
        V("두 나라는 경제 분야에서 [긴밀하게] 협력하고 있다.", ["아주 가깝게", "조금씩", "형식적으로", "드물게"], "긴밀하다 = close, tight."),
        V("이번 조사는 지난해에 비해 [대폭] 늘어났다.", ["크게", "조금", "그대로", "천천히"], "대폭 = by a large amount."),
        B("기업은 사회적 책임을 다하라는 요구가 높아지자 환경 보호에 대한 투자를 (  ).", ["확대했다", "축소했다", "방해했다", "포기했다"], "요구가 높아지자 → expanded investment: 확대하다."),
        B("이 박물관은 지역의 역사를 (  ) 자료를 많이 가지고 있다.", ["엿볼 수 있는", "숨길 수 있는", "버릴 수 있는", "잃을 수 있는"], "엿보다 = to get a glimpse of."),
        B("경찰은 사고 현장 주변의 교통을 (  ).", ["통제했다", "개방했다", "허락했다", "장려했다"], "통제하다 = to control, restrict traffic."),
        B("그는 회의에서 새로운 방안을 (  ) 큰 호응을 얻었다.", ["제시해", "철회해", "은폐해", "거부해"], "제시하다 = to propose; 호응 = positive response."),
        B("전문가들은 이번 결정이 시장에 미칠 영향을 (  ) 있다.", ["주시하고", "무시하고", "포기하고", "자랑하고"], "주시하다 = to watch closely."),
        B("관광객이 몰리면서 주민들의 생활이 (  ) 받고 있다.", ["침해를", "혜택을", "칭찬을", "선물을"], "침해를 받다 = to be infringed upon."),
        B("이번 대회는 선수들의 안전을 (  ) 일정을 하루 줄였다.", ["고려해", "무시해", "방해해", "비판해"], "고려하다 = to take into account."),
        B("최근 집값이 (  ) 오르면서 젊은 세대의 부담이 커지고 있다.", ["가파르게", "느긋하게", "얌전하게", "가늘게"], "가파르게 오르다 = to rise steeply."),
        B("연구진은 실험 결과를 바탕으로 새로운 이론을 (  ).", ["정립했다", "망각했다", "낭비했다", "포장했다"], "정립하다 = to establish (a theory)."),
        B("두 사람은 서로의 입장 차이를 좁히지 못하고 (  ).", ["평행선을 달렸다", "손을 잡았다", "한배를 탔다", "발을 맞췄다"], "평행선을 달리다 = to stay apart (no agreement)."),
        B("작은 실수가 (  ) 큰 사고로 이어질 수 있다.", ["자칫", "마침", "도리어 기쁘게", "비로소"], "자칫 = if you are not careful, (it may) …"),
        B("정부는 피해 지역에 대한 지원을 (  ) 하겠다고 밝혔다.", ["아끼지 않겠다고", "멈추겠다고", "줄이겠다고", "숨기겠다고"], "지원을 아끼지 않다 = to spare no support."),
        B("그 작가의 소설은 인간의 내면을 (  ) 그려 냈다는 평가를 받는다.", ["섬세하게", "거칠게", "무관심하게", "엉성하게"], "섬세하게 = delicately, in fine detail."),
        B("노인 인구가 늘면서 돌봄 문제가 사회적 (  )로 떠올랐다.", ["화두", "취미", "손님", "선물"], "화두 = a hot topic, an issue."),
        B("이 제품은 출시되자마자 품절될 만큼 (  ) 인기를 끌었다.", ["폭발적인", "미미한", "평범한", "부족한"], "폭발적인 인기 = explosive popularity."),
        B("그는 자신의 실수를 (  ) 인정하고 사과했다.", ["순순히", "억지로 숨기며", "끝까지 부정하며", "몰래"], "순순히 = readily, without resistance."),
    ],
    # new bundle: 5~6급 grammar
    "TP-G-08": [
        B("우산을 (  ) 비를 다 맞을 뻔했다.", ["가져왔기에 망정이지", "가져왔을지언정", "가져온 나머지", "가져오기 십상이라"], "-기에 망정이지 = luckily I did…, otherwise…"),
        B("굶어 죽을지언정 남의 물건을 (  ).", ["훔치지는 않겠다", "훔치겠다", "훔친 셈이다", "훔칠 법하다"], "-(으)ㄹ지언정 + negative will: even if…, I will not…"),
        B("밤을 새우는 한이 있더라도 오늘 안에 이 보고서를 (  ).", ["끝내겠다", "끝낼 뻔했다", "끝내지 않았다", "끝낼 리가 없다"], "-는 한이 있더라도 + strong will: even if I have to…, I will…"),
        B("지금 후회한들 (  ).", ["무슨 소용이 있겠어요?", "다행이에요.", "열심히 하세요.", "잘됐네요."], "-(으)ㄴ들 + no use: even if you regret now, what's the use?"),
        B("이렇게 급하게 일을 처리하면 실수하기 (  ).", ["십상이다", "그지없다", "따름이다", "나름이다"], "-기 십상이다 = it's very likely (something bad)."),
        B("그는 너무 (  ) 나머지 말을 잇지 못했다.", ["감격한", "감격할", "감격하는데", "감격하고"], "-(으)ㄴ 나머지 = so much that, as a result."),
        B("회사가 문을 닫느냐 마느냐 하는 (  ) 휴가 얘기를 할 때가 아니다.", ["마당에", "바람에", "탓으로", "김에"], "-는 마당에 = in a situation like this."),
        B("성공하고 못 하고는 본인이 (  ).", ["노력하기 나름이다", "노력할 따름이다", "노력하기 십상이다", "노력하는 셈이다"], "-기 나름이다 = it depends on (how much you try)."),
        B("저는 제가 할 일을 했을 (  ).", ["따름입니다", "나름입니다", "십상입니다", "마련입니다"], "-(으)ㄹ 따름이다 = I only…, nothing more."),
        B("그를 보자 너무 반가워서 눈물이 날 (  ).", ["지경이었다", "마당이었다", "망정이었다", "나름이었다"], "-(으)ㄹ 지경이다 = to the point of…"),
        B("그는 수업 시간에 졸기 (  ).", ["일쑤였다", "따름이었다", "망정이었다", "나름이었다"], "-기 일쑤이다 = often (does something bad)."),
        B("그 일은 나이를 (  ) 누구나 참여할 수 있다.", ["막론하고", "비롯해", "불구하고", "통해"], "-을/를 막론하고 = regardless of."),
        B("그것은 소문에 (  ) 사실이 아니다.", ["불과할 뿐", "비해", "따라", "의해서만"], "-에 불과하다 = it is only, nothing but."),
        B("이 식당은 음식이 맛있을 (  ) 가격도 저렴하다.", ["뿐더러", "망정", "지언정", "나머지"], "-(으)ㄹ뿐더러 = not only… but also."),
        B("약속을 (  ) 이상 끝까지 지켜야 한다.", ["한", "할", "하던", "하기"], "-(으)ㄴ 이상 = since (you have done it), you must…"),
        B("그 사람이라면 그런 말을 (  ).", ["하고도 남는다", "할 리가 있다", "하기 마련이 아니다", "할 따름이 없다"], "-고도 남다 = more than capable of (doing that)."),
        B("아이가 (  ) 조심조심 방문을 닫았다.", ["깰세라", "깨는 김에", "깬 나머지", "깨기 십상으로"], "-(으)ㄹ세라 = for fear that…"),
        B("열심히 일하다 (  ) 언젠가 좋은 날이 오겠지요.", ["보면", "보니까 망정", "보는 한", "본 나머지"], "-다(가) 보면 = if you keep doing… (you will see)."),
        B("그 사람은 밥을 먹는 (  ) 마는 (  ) 하고 나가 버렸다.", ["둥, 둥", "척, 척", "체, 체", "듯, 듯"], "-는 둥 마는 둥 = half-heartedly, barely."),
        B("그 사람이 아무리 부자라 (  ) 행복하지 않다면 무슨 의미가 있을까?", ["한들", "해서", "하니까", "하려고"], "-(이)라 한들 = even if (someone) is…"),
        B("사정이 (  ) 미리 연락은 했어야지요.", ["있었다손 치더라도", "있었기에 망정이지", "있은 나머지", "있을 따름이지"], "-다손 치더라도 = even granting that…"),
        B("시험이 끝난 기쁨에 (  ) 친구들과 밤새 놀았다.", ["겨워", "비해", "따라", "의해"], "-에 겹다 / 기쁨에 겨워 = overwhelmed with joy."),
        B("이 자리를 빌려 그동안 도와주신 분들께 감사의 말씀을 (  ).", ["드리고자 합니다", "드릴 뻔했습니다", "드릴 리가 없습니다", "드리기 일쑤입니다"], "-고자 하다 = formal 'I intend to…'"),
        B("그는 날씨가 (  ) 등산을 강행했다.", ["궂은데도", "궂기에 망정이지", "궂은 김에", "궂을세라"], "-는데도 = even though (despite)."),
        Q(["-더라도", "-더니", "-자마자", "-느라고"], 0, "-(으)ㄹ지언정 ≈ -더라도 (even if).", p=u("가난하게 [살지언정] 비겁하게 살고 싶지는 않다."), d=SIM, dl=SIML),
        Q(["-는 것이 당연하다", "-는 척한다", "-(으)ㄹ 리가 없다", "-기로 했다"], 0, "-기 마련이다 ≈ it is natural that.", p=u("누구나 처음에는 실수를 [하기 마련이다]."), d=SIM, dl=SIML),
        Q(["-기 쉽다", "-기 어렵다", "-기로 했다", "-기 위해서이다"], 0, "-기 십상이다 ≈ -기 쉽다 (likely to; bad result).", p=u("밤늦게 혼자 다니면 위험한 일을 [당하기 십상이다]."), d=SIM, dl=SIML),
        Q(["-(으)ㄹ 뿐이다", "-(으)ㄹ 뻔하다", "-(으)ㄹ 만하다", "-(으)ㄹ 것 같다"], 0, "-(으)ㄹ 따름이다 ≈ -(으)ㄹ 뿐이다 (only).", p=u("이렇게 상을 받게 되어 [감사할 따름입니다]."), d=SIM, dl=SIML),
        Q(["-는 바람에", "-는 대신에", "-는 김에", "-는 동안"], 0, "-는 탓에 ≈ -는 바람에 (because of; bad result).", p=u("길이 [막히는 탓에] 회의에 늦었다."), d=SIM, dl=SIML),
        Q(["-는 것과 같다", "-는 척하다", "-는 편이다", "-는 중이다"], 0, "-는 셈이다 ≈ it is practically the same as.", p=u("10문제 중 9문제를 맞혔으니 거의 다 [맞힌 셈이다]."), d=SIM, dl=SIML),
        Q(["-는 데다가", "-는 대신에", "-는 반면에", "-는 탓에"], 0, "-(으)ㄹ뿐더러 ≈ -는 데다가 (on top of that).", p=u("그 방은 [넓을뿐더러] 햇빛도 잘 든다."), d=SIM, dl=SIML),
        Q(["-(으)ㄹ 정도이다", "-(으)ㄹ 리가 없다", "-(으)ㄹ 만하다", "-(으)ㄹ 뿐이다"], 0, "-(으)ㄹ 지경이다 ≈ -(으)ㄹ 정도이다 (to the point of).", p=u("배가 고파서 [쓰러질 지경이다]."), d=SIM, dl=SIML),
    ],
}
