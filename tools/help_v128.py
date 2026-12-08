# v1.128.0 (2026-12-08, RYU "도움말과 포스터 마무리"): help pages HP-B-01 (search, lesson list, my study),
# HP-B-03 (bottom bar ⌂ 🔍 ⚙ ▶ Lesson ▶▶ All ⌄ + ⚙ My learning setup) and HP-B-04 (/ ? = Search · Translate, H = key list)
# match the current screens, in English (data/HP.json) and the 9 explanation languages (src/i18n/<lang>/info).
# Run once from the repo root: python3 tools/help_v128.py   (idempotent: pages already done are skipped)
import json, re, os

def fig(n, cap, w=780, h=None):
    hh = f' height="{h}"' if h else ''
    return (f'<figure class="shot"><img class="hl-l" src="img/help/{n}.jpg?v=128" width="{w}"{hh} loading="lazy" alt="">'
            f'<img class="hl-d" src="img/help/{n}-d.jpg?v=128" width="{w}"{hh} loading="lazy" alt=""><figcaption>{cap}</figcaption></figure>')

K = lambda k: f'<kbd class="kc">{k}</kbd>'

T = {
 'en': dict(
  r3='Tap <b>≡ Other lessons</b> on the right of the lesson title (<b>≡ ▾</b> on a phone) to open the list of lessons in this sub-group. Tap it again to close the list.',
  sth='Search · Translate', std='Tap <b>🔍</b> in the bottom bar (key <b>/</b> on a computer). Type Korean or English to find words and sentences; tap a result to go to that lesson. When the box is empty, <b>Translate</b> appears for anything that is not in the app. Tap ✕ or 🔍 again to go back to your lesson.',
  my='At the top of the page: 🔥 days in a row, how many lessons you have opened (%), today\'s lessons and quizzes, and on a computer or tablet the <b>next new lesson</b> (NEXT). Opened lessons get a ✓ in the lesson list, and a thin line under each sub-group button shows how much of it you have seen.',
  kbs='Search · Translate', kbh='Show the list of shortcuts (the same as the ⌨ H button)',
  h2='How to play audio', capd='Bottom bar: ⌂ Home · 🔍 Search · ⚙ Setup · ▶ Lesson · ▶▶ All · ⌄ (lower bar: while audio plays)',
  spk='Plays that word or sentence as many times as you set. Tap again to stop.',
  rep='Repeat', repd='The button on the right of each word in Sentences: plays that word with its examples.',
  les='Lesson', lesd='Plays every word and sentence in this lesson from start to end.',
  all='All', alld='When this lesson ends, it goes on to the next lesson by itself. Good for listening while you travel.',
  pau='While audio plays, ▶ becomes <b>⏸ pause · resume</b> and <b>■ stop</b>.',
  bar='Bottom bar', barp='Inside a lesson the bar stays at the bottom of the screen on phones, tablets and computers, so you do not have to scroll back up. It is not shown on the first screen.',
  home='Back to the first screen. You can change your language there.', srch='Opens <b>Search · Translate</b>. Tap again to go back to your lesson.',
  setd='Opens <b>My learning setup</b>: repeat, speed, volume, meaning voice, theme and text size.', play='The same as Lesson and All above.',
  mini='Makes the bar a small round button at the bottom right. Tap it to open the bar again.',
  pas='My learning setup', caps='⚙ My learning setup',
  r1='Repeat each line', r1d='How many times each sentence is played: 1–5 or ∞. The same sentence repeats after a short pause.',
  r2='Speed', r2d='×0.7 (slow) to ×2.0 (fast), in steps of 0.1.', r3s='Volume', r3d='How loud the app plays (0–100%).',
  r4='Hear meanings in English', r4d='On: Korean, then the meaning in your language, then Korean again. Off: Korean only.',
  r5='Theme · Text size', r5d='Auto · Light · Dark, and A− · A · A+ · A++.'),
 'zh': dict(
  r3='点击课程标题右边的 <b>≡ 其他课</b>（手机上是 <b>≡ ▾</b>），就会打开这个子组的课程列表。再点一次关闭。',
  sth='搜索 · 翻译', std='点击下方按钮栏的 <b>🔍</b>（电脑上按 <b>/</b> 键）。输入韩语或中文就能找到单词和句子，点击结果就会跳到那一课。搜索框为空时会出现<b>翻译</b>，可以翻译应用里没有的内容。再点 ✕ 或 🔍 回到课程。',
  my='在页面最上方：🔥 连续学习天数、打开过的课程比例（%）、今天学的课和做的测验，电脑和平板上还会显示<b>下一节新课</b>（NEXT）。打开过的课在课程列表里有 ✓，每个子组按钮下的细线表示看了多少。',
  kbs='搜索 · 翻译', kbh='显示快捷键列表（和 ⌨ H 按钮一样）',
  h2='音频播放方法', capd='下方按钮栏：⌂ 首页 · 🔍 搜索 · ⚙ 设置 · ▶ 本课 · ▶▶ 全部 · ⌄（下面一条：播放中）',
  spk='按你设定的次数播放这个单词或句子。再点一次停止。',
  rep='重复', repd='「句子」里每个单词右边的按钮：播放这个单词和它的例句。',
  les='本课', lesd='从头到尾播放本课所有单词和句子。',
  all='全部', alld='本课结束后自动进入下一课。适合在路上听。',
  pau='播放时，▶ 会变成 <b>⏸ 暂停 · 继续</b> 和 <b>■ 停止</b>。',
  bar='下方按钮栏', barp='在课程里，手机、平板和电脑的屏幕下方都一直有这个按钮栏，不用再往上滚动。第一个画面不显示。',
  home='回到第一个画面。也可以在那里换语言。', srch='打开<b>搜索 · 翻译</b>。再点一次回到课程。',
  setd='打开<b>我的学习设置</b>：重复、速度、音量、意思语音、主题和字体大小。', play='和上面的「本课」「全部」一样。',
  mini='把按钮栏变成右下角的小圆按钮。点一下就会重新打开。',
  pas='我的学习设置', caps='⚙ 我的学习设置',
  r1='每句重复', r1d='每个句子播放几次：1–5 或 ∞。同一句子会在短暂停顿后重复。',
  r2='速度', r2d='×0.7（慢）到 ×2.0（快），每次 0.1。', r3s='音量', r3d='应用的音量（0–100%）。',
  r4='用中文听意思', r4d='开：先听韩语，再听中文意思，再听一次韩语。关：只听韩语。',
  r5='主题 · 字体大小', r5d='自动 · 浅色 · 深色，以及 A− · A · A+ · A++。'),
 'vi': dict(
  r3='Chạm <b>≡ Bài khác</b> bên phải tên bài (<b>≡ ▾</b> trên điện thoại) để mở danh sách bài của nhóm nhỏ này. Chạm lần nữa để đóng.',
  sth='Tìm · Dịch', std='Chạm <b>🔍</b> ở thanh nút phía dưới (phím <b>/</b> trên máy tính). Gõ tiếng Hàn hoặc tiếng Việt để tìm từ và câu; chạm kết quả để đến bài đó. Khi ô trống, phần <b>Dịch</b> hiện ra cho những gì không có trong ứng dụng. Chạm ✕ hoặc 🔍 lần nữa để quay lại bài.',
  my='Ở đầu trang: 🔥 số ngày học liên tiếp, phần trăm bài đã mở, bài và bài kiểm tra hôm nay, và trên máy tính hay máy tính bảng là <b>bài mới tiếp theo</b> (NEXT). Bài đã mở có dấu ✓ trong danh sách, và vạch mảnh dưới mỗi nút nhóm nhỏ cho biết bạn đã xem bao nhiêu.',
  kbs='Tìm · Dịch', kbh='Xem danh sách phím tắt (giống nút ⌨ H)',
  h2='Cách nghe âm thanh', capd='Thanh nút dưới: ⌂ Trang đầu · 🔍 Tìm · ⚙ Cài đặt · ▶ Bài · ▶▶ Tất cả · ⌄ (thanh dưới: khi đang phát)',
  spk='Phát từ hoặc câu đó đúng số lần bạn chọn. Chạm lần nữa để dừng.',
  rep='Lặp lại', repd='Nút bên phải mỗi từ trong Câu: phát từ đó cùng các câu ví dụ.',
  les='Bài', lesd='Phát mọi từ và câu trong bài này từ đầu đến cuối.',
  all='Tất cả', alld='Hết bài này sẽ tự sang bài tiếp theo. Tiện để nghe khi đi đường.',
  pau='Khi đang phát, ▶ đổi thành <b>⏸ tạm dừng · tiếp tục</b> và <b>■ dừng</b>.',
  bar='Thanh nút dưới', barp='Trong bài học, thanh này luôn nằm ở cuối màn hình trên điện thoại, máy tính bảng và máy tính, nên không cần cuộn lên. Màn hình đầu tiên không có.',
  home='Về màn hình đầu tiên. Bạn cũng đổi ngôn ngữ ở đó.', srch='Mở <b>Tìm · Dịch</b>. Chạm lần nữa để quay lại bài.',
  setd='Mở <b>Cài đặt học của tôi</b>: lặp lại, tốc độ, âm lượng, giọng đọc nghĩa, giao diện và cỡ chữ.', play='Giống Bài và Tất cả ở trên.',
  mini='Thu thanh thành nút tròn nhỏ ở góc dưới bên phải. Chạm để mở lại.',
  pas='Cài đặt học của tôi', caps='⚙ Cài đặt học của tôi',
  r1='Lặp lại mỗi câu', r1d='Mỗi câu phát mấy lần: 1–5 hoặc ∞. Câu được lặp lại sau một khoảng nghỉ ngắn.',
  r2='Tốc độ', r2d='×0.7 (chậm) đến ×2.0 (nhanh), mỗi bước 0.1.', r3s='Âm lượng', r3d='Độ lớn âm thanh của ứng dụng (0–100%).',
  r4='Nghe nghĩa bằng tiếng Việt', r4d='Bật: tiếng Hàn, rồi nghĩa bằng tiếng Việt, rồi tiếng Hàn lần nữa. Tắt: chỉ tiếng Hàn.',
  r5='Giao diện · Cỡ chữ', r5d='Tự động · Sáng · Tối, và A− · A · A+ · A++.'),
 'my': dict(
  r3='သင်ခန်းစာခေါင်းစဉ်၏ ညာဘက်ရှိ <b>≡ အခြားသင်ခန်းစာများ</b> (ဖုန်းတွင် <b>≡ ▾</b>) ကို နှိပ်ပါက ဤအုပ်စုခွဲ၏ သင်ခန်းစာစာရင်း ပွင့်လာမည်။ ပိတ်ရန် ထပ်နှိပ်ပါ။',
  sth='ရှာရန် · ဘာသာပြန်', std='အောက်ခြေခလုတ်တန်းရှိ <b>🔍</b> ကို နှိပ်ပါ (ကွန်ပျူတာတွင် <b>/</b> ခလုတ်)။ စကားလုံးနှင့် ဝါကျများကို ကိုရီးယား သို့မဟုတ် မြန်မာလို ရိုက်ရှာနိုင်ပြီး ရလဒ်ကို နှိပ်လျှင် ထိုသင်ခန်းစာသို့ ရောက်မည်။ ရှာဖွေရေးဘောက်စ် လွတ်နေလျှင် အက်ပ်ထဲတွင် မပါသော စကားများအတွက် <b>ဘာသာပြန်</b> ပေါ်လာမည်။ သင်ခန်းစာသို့ ပြန်ရန် ✕ သို့မဟုတ် 🔍 ကို ထပ်နှိပ်ပါ။',
  my='စာမျက်နှာ၏ အပေါ်ဆုံးတွင်: 🔥 ဆက်တိုက်လေ့လာသည့်ရက်၊ ဖွင့်ပြီးသော သင်ခန်းစာ ရာခိုင်နှုန်း၊ ယနေ့ သင်ခန်းစာနှင့် ပဟေဠိများ၊ ကွန်ပျူတာနှင့် တက်ဘလက်တွင် <b>နောက်ထပ် သင်ခန်းစာအသစ်</b> (NEXT) ကို ပြသည်။ ဖွင့်ပြီးသော သင်ခန်းစာများတွင် ✓ ပါပြီး အုပ်စုခွဲခလုတ်အောက်ရှိ မျဉ်းပါးက မည်မျှကြည့်ပြီးကြောင်း ပြသည်။',
  kbs='ရှာရန် · ဘာသာပြန်', kbh='ဖြတ်လမ်းခလုတ်စာရင်း ပြရန် (⌨ H ခလုတ်နှင့် တူသည်)',
  h2='အသံဖွင့်နည်း', capd='အောက်ခြေခလုတ်တန်း: ⌂ ပင်မ · 🔍 ရှာရန် · ⚙ ဆက်တင် · ▶ သင်ခန်း · ▶▶ အားလုံး · ⌄ (အောက်တန်း: အသံဖွင့်နေစဉ်)',
  spk='ထိုစကားလုံး သို့မဟုတ် ဝါကျကို သတ်မှတ်ထားသည့် အကြိမ်အရေအတွက်အတိုင်း ဖွင့်သည်။ ရပ်ရန် ထပ်နှိပ်ပါ။',
  rep='ထပ်ခါ', repd='ဝါကျစာမျက်နှာရှိ စကားလုံးတိုင်း၏ ညာဘက်ခလုတ်: ထိုစကားလုံးနှင့် ဥပမာများကို ဖွင့်သည်။',
  les='သင်ခန်း', lesd='ဤသင်ခန်းစာရှိ စကားလုံးနှင့် ဝါကျအားလုံးကို အစမှ အဆုံးထိ ဖွင့်သည်။',
  all='အားလုံး', alld='ဤသင်ခန်းစာ ပြီးလျှင် နောက်သင်ခန်းစာသို့ အလိုအလျောက် ဆက်သွားသည်။ ခရီးသွားရင်း နားထောင်ရန် ကောင်းသည်။',
  pau='အသံဖွင့်နေစဉ် ▶ သည် <b>⏸ ခဏရပ် · ဆက်ဖွင့်</b> နှင့် <b>■ ရပ်</b> ဖြစ်သွားသည်။',
  bar='အောက်ခြေခလုတ်တန်း', barp='သင်ခန်းစာထဲတွင် ဖုန်း၊ တက်ဘလက်နှင့် ကွန်ပျူတာ အားလုံး၌ ဤခလုတ်တန်းသည် မျက်နှာပြင်အောက်ခြေတွင် အမြဲရှိသောကြောင့် အပေါ်သို့ ပြန်ဆွဲစရာ မလိုပါ။ ပထမမျက်နှာပြင်တွင် မပြပါ။',
  home='ပထမမျက်နှာပြင်သို့ ပြန်သွားသည်။ ဘာသာစကားကိုလည်း ထိုနေရာတွင် ပြောင်းနိုင်သည်။', srch='<b>ရှာရန် · ဘာသာပြန်</b> ကို ဖွင့်သည်။ သင်ခန်းစာသို့ ပြန်ရန် ထပ်နှိပ်ပါ။',
  setd='<b>ကျွန်ုပ်ရဲ့ လေ့လာမှု ဆက်တင်</b> ကို ဖွင့်သည်: ထပ်ခါ၊ အမြန်နှုန်း၊ အသံ၊ အဓိပ္ပာယ်အသံ၊ မျက်နှာပြင်နှင့် စာလုံးအရွယ်အစား။', play='အထက်ပါ သင်ခန်း နှင့် အားလုံး တို့နှင့် တူသည်။',
  mini='ခလုတ်တန်းကို ညာဘက်အောက်ထောင့်ရှိ ခလုတ်ဝိုင်းလေး အဖြစ် သေးစေသည်။ ပြန်ဖွင့်ရန် နှိပ်ပါ။',
  pas='ကျွန်ုပ်ရဲ့ လေ့လာမှု ဆက်တင်', caps='⚙ ကျွန်ုပ်ရဲ့ လေ့လာမှု ဆက်တင်',
  r1='စာကြောင်းတိုင်း ထပ်ခါ', r1d='ဝါကျတစ်ခုစီကို ဖွင့်မည့် အကြိမ်: 1–5 သို့မဟုတ် ∞။ ဝါကျတူကို ခဏနားပြီး ထပ်ဖွင့်သည်။',
  r2='အမြန်နှုန်း', r2d='×0.7 (နှေး) မှ ×2.0 (မြန်) အထိ 0.1 စီ။', r3s='အသံ', r3d='အက်ပ်၏ အသံကျယ်မှု (0–100%)။',
  r4='အဓိပ္ပာယ်ကို မြန်မာလို နားထောင်ရန်', r4d='ဖွင့်: ကိုရီးယား၊ ပြီးလျှင် မြန်မာ အဓိပ္ပာယ်၊ ပြီးလျှင် ကိုရီးယား တစ်ခါထပ်။ ပိတ်: ကိုရီးယားသာ။',
  r5='မျက်နှာပြင် · စာလုံးအရွယ်အစား', r5d='အလိုအလျောက် · အလင်း · အမှောင်၊ နှင့် A− · A · A+ · A++။'),
 'uz': dict(
  r3='Dars nomining oʻng tomonidagi <b>≡ Boshqa darslar</b> tugmasini bosing (telefonda <b>≡ ▾</b>) — shu kichik guruhdagi darslar roʻyxati ochiladi. Yopish uchun yana bosing.',
  sth='Qidirish · Tarjima', std='Pastki tugmalar qatoridagi <b>🔍</b> ni bosing (kompyuterda <b>/</b> tugmasi). Soʻz va gaplarni koreyscha yoki oʻzbekcha yozib toping; natijani bossangiz, oʻsha darsga oʻtasiz. Qator boʻsh boʻlsa, ilovada yoʻq soʻzlar uchun <b>Tarjima</b> chiqadi. Darsga qaytish uchun ✕ yoki 🔍 ni yana bosing.',
  my='Sahifaning eng tepasida: 🔥 ketma-ket kunlar, ochilgan darslar foizi, bugungi darslar va testlar, kompyuter va planshetda esa <b>keyingi yangi dars</b> (NEXT). Ochilgan darslar roʻyxatda ✓ bilan belgilanadi, har bir kichik guruh tugmasi ostidagi ingichka chiziq qancha koʻrganingizni koʻrsatadi.',
  kbs='Qidirish · Tarjima', kbh='Tezkor tugmalar roʻyxatini koʻrsatish (⌨ H tugmasi bilan bir xil)',
  h2='Ovozni qanday tinglash', capd='Pastki qator: ⌂ Bosh sahifa · 🔍 Qidirish · ⚙ Sozlamalar · ▶ Dars · ▶▶ Hammasi · ⌄ (pastdagisi: ovoz yangrayotganda)',
  spk='Shu soʻz yoki gapni siz tanlagan marta oʻqiydi. Toʻxtatish uchun yana bosing.',
  rep='Takrorlash', repd='Gaplar sahifasida har bir soʻz oʻng tomonidagi tugma: shu soʻzni misollari bilan oʻqiydi.',
  les='Dars', lesd='Shu darsdagi barcha soʻz va gaplarni boshidan oxirigacha oʻqiydi.',
  all='Hammasi', alld='Dars tugagach, oʻzi keyingi darsga oʻtadi. Yoʻlda tinglash uchun qulay.',
  pau='Ovoz yangrayotganda ▶ oʻrnida <b>⏸ pauza · davom</b> va <b>■ toʻxtatish</b> chiqadi.',
  bar='Pastki qator', barp='Dars ichida bu qator telefon, planshet va kompyuterda ekran pastida doim turadi, shuning uchun yuqoriga qaytib aylantirish shart emas. Birinchi ekranda koʻrinmaydi.',
  home='Birinchi ekranga qaytadi. Tilni ham oʻsha yerda almashtirasiz.', srch='<b>Qidirish · Tarjima</b> ni ochadi. Darsga qaytish uchun yana bosing.',
  setd='<b>Mening oʻqish sozlamalarim</b> ni ochadi: takrorlash, tezlik, ovoz balandligi, maʼno ovozi, mavzu va matn oʻlchami.', play='Yuqoridagi Dars va Hammasi bilan bir xil.',
  mini='Qatorni oʻng pastdagi kichik dumaloq tugmaga aylantiradi. Yana ochish uchun bosing.',
  pas='Mening oʻqish sozlamalarim', caps='⚙ Mening oʻqish sozlamalarim',
  r1='Har bir gapni takrorlash', r1d='Har bir gap necha marta oʻqiladi: 1–5 yoki ∞. Bir xil gap qisqa pauzadan keyin takrorlanadi.',
  r2='Tezlik', r2d='×0.7 (sekin) dan ×2.0 (tez) gacha, 0.1 qadam bilan.', r3s='Ovoz balandligi', r3d='Ilova ovozi (0–100%).',
  r4='Maʼnosini oʻzbekcha tinglash', r4d='Yoqilgan: koreyscha, keyin oʻzbekcha maʼnosi, keyin yana koreyscha. Oʻchirilgan: faqat koreyscha.',
  r5='Mavzu · Matn oʻlchami', r5d='Avto · Yorugʻ · Qorongʻi, va A− · A · A+ · A++.'),
 'bn': dict(
  r3='পাঠের নামের ডানদিকে <b>≡ অন্য পাঠ</b> চাপুন (ফোনে <b>≡ ▾</b>) — এই উপ-গ্রুপের পাঠের তালিকা খুলবে। বন্ধ করতে আবার চাপুন।',
  sth='খুঁজুন · অনুবাদ', std='নিচের বোতাম সারির <b>🔍</b> চাপুন (কম্পিউটারে <b>/</b> কী)। কোরিয়ান বা বাংলায় লিখে শব্দ ও বাক্য খুঁজুন; ফলাফলে চাপলে সেই পাঠে যাবেন। বক্স খালি থাকলে অ্যাপে নেই এমন কথার জন্য <b>অনুবাদ</b> আসে। পাঠে ফিরতে ✕ বা 🔍 আবার চাপুন।',
  my='পাতার একদম উপরে: 🔥 টানা কত দিন, কত শতাংশ পাঠ খুলেছেন, আজকের পাঠ ও কুইজ, আর কম্পিউটার বা ট্যাবলেটে <b>পরের নতুন পাঠ</b> (NEXT)। খোলা পাঠে তালিকায় ✓ থাকে, আর প্রতিটি উপ-গ্রুপ বোতামের নিচের সরু রেখা দেখায় কতটা দেখেছেন।',
  kbs='খুঁজুন · অনুবাদ', kbh='শর্টকাট তালিকা দেখান (⌨ H বোতামের মতো)',
  h2='অডিও শোনার নিয়ম', capd='নিচের বোতাম সারি: ⌂ প্রথম পাতা · 🔍 খুঁজুন · ⚙ সেটিংস · ▶ পাঠ · ▶▶ সব · ⌄ (নিচেরটি: বাজার সময়)',
  spk='ঐ শব্দ বা বাক্য আপনার ঠিক করা সংখ্যায় বাজায়। থামাতে আবার চাপুন।',
  rep='পুনরাবৃত্তি', repd='বাক্য পাতায় প্রতিটি শব্দের ডানদিকের বোতাম: ঐ শব্দ ও তার উদাহরণ বাজায়।',
  les='পাঠ', lesd='এই পাঠের সব শব্দ ও বাক্য শুরু থেকে শেষ পর্যন্ত বাজায়।',
  all='সব', alld='এই পাঠ শেষ হলে নিজে থেকেই পরের পাঠে যায়। পথে শোনার জন্য ভালো।',
  pau='বাজার সময় ▶ বদলে <b>⏸ বিরতি · আবার চালু</b> আর <b>■ থামান</b> হয়।',
  bar='নিচের বোতাম সারি', barp='পাঠের ভেতরে ফোন, ট্যাবলেট ও কম্পিউটারে এই সারি সবসময় পর্দার নিচে থাকে, তাই উপরে ফিরে যেতে হয় না। প্রথম পাতায় দেখা যায় না।',
  home='প্রথম পাতায় ফিরে যায়। সেখানে ভাষাও বদলাতে পারবেন।', srch='<b>খুঁজুন · অনুবাদ</b> খোলে। পাঠে ফিরতে আবার চাপুন।',
  setd='<b>আমার শেখার সেটিংস</b> খোলে: পুনরাবৃত্তি, গতি, শব্দের মাত্রা, অর্থের ভয়েস, থিম ও লেখার আকার।', play='উপরের পাঠ ও সব-এর মতোই।',
  mini='সারিটিকে নিচে ডানদিকে ছোট গোল বোতাম বানায়। আবার খুলতে চাপুন।',
  pas='আমার শেখার সেটিংস', caps='⚙ আমার শেখার সেটিংস',
  r1='প্রতিটি বাক্য পুনরাবৃত্তি', r1d='প্রতিটি বাক্য কতবার বাজবে: ১–৫ বা ∞। একই বাক্য অল্প বিরতির পর আবার বাজে।',
  r2='গতি', r2d='×0.7 (ধীর) থেকে ×2.0 (দ্রুত), 0.1 করে।', r3s='শব্দের মাত্রা', r3d='অ্যাপের আওয়াজ (0–100%)।',
  r4='অর্থ বাংলায় শুনুন', r4d='চালু: কোরিয়ান, তারপর বাংলায় অর্থ, তারপর আবার কোরিয়ান। বন্ধ: শুধু কোরিয়ান।',
  r5='থিম · লেখার আকার', r5d='অটো · আলো · অন্ধকার, আর A− · A · A+ · A++।'),
 'ne': dict(
  r3='पाठको नामको दायाँपट्टि रहेको <b>≡ अन्य पाठ</b> थिच्नुहोस् (फोनमा <b>≡ ▾</b>) — यो उपसमूहका पाठको सूची खुल्छ। बन्द गर्न फेरि थिच्नुहोस्।',
  sth='खोज · अनुवाद', std='तलको बटन पट्टीको <b>🔍</b> थिच्नुहोस् (कम्प्युटरमा <b>/</b> कुञ्जी)। कोरियाली वा नेपालीमा लेखेर शब्द र वाक्य खोज्नुहोस्; नतिजा थिचेमा त्यो पाठमा पुगिन्छ। बाकस खाली हुँदा एपमा नभएका कुराका लागि <b>अनुवाद</b> देखिन्छ। पाठमा फर्कन ✕ वा 🔍 फेरि थिच्नुहोस्।',
  my='पृष्ठको सबैभन्दा माथि: 🔥 लगातार दिन, खोलिएका पाठको प्रतिशत, आजका पाठ र क्विज, र कम्प्युटर वा ट्याब्लेटमा <b>अर्को नयाँ पाठ</b> (NEXT)। खोलिएका पाठमा सूचीमा ✓ हुन्छ, र हरेक उपसमूह बटनमुनिको पातलो रेखाले कति हेर्नुभयो देखाउँछ।',
  kbs='खोज · अनुवाद', kbh='सर्टकटको सूची देखाउने (⌨ H बटन जस्तै)',
  h2='अडियो कसरी सुन्ने', capd='तलको बटन पट्टी: ⌂ सुरु · 🔍 खोज · ⚙ सेटिङ · ▶ पाठ · ▶▶ सबै · ⌄ (तलको: बज्दै गर्दा)',
  spk='त्यो शब्द वा वाक्य तपाईंले राखेको पटकसम्म बजाउँछ। रोक्न फेरि थिच्नुहोस्।',
  rep='दोहोर्याउने', repd='वाक्य पृष्ठमा हरेक शब्दको दायाँको बटन: त्यो शब्द र त्यसका उदाहरण बजाउँछ।',
  les='पाठ', lesd='यो पाठका सबै शब्द र वाक्य सुरुदेखि अन्त्यसम्म बजाउँछ।',
  all='सबै', alld='यो पाठ सकिएपछि आफैं अर्को पाठमा जान्छ। बाटोमा सुन्न राम्रो।',
  pau='बज्दै गर्दा ▶ को ठाउँमा <b>⏸ रोक्ने · फेरि बजाउने</b> र <b>■ बन्द</b> आउँछ।',
  bar='तलको बटन पट्टी', barp='पाठभित्र फोन, ट्याब्लेट र कम्प्युटरमा यो पट्टी सधैं स्क्रिनको तल रहन्छ, त्यसैले माथि फर्केर स्क्रोल गर्नु पर्दैन। पहिलो स्क्रिनमा देखिँदैन।',
  home='पहिलो स्क्रिनमा फर्कन्छ। भाषा पनि त्यहीँ बदल्न सकिन्छ।', srch='<b>खोज · अनुवाद</b> खोल्छ। पाठमा फर्कन फेरि थिच्नुहोस्।',
  setd='<b>मेरो सिकाइ सेटिङ</b> खोल्छ: दोहोर्याउने, गति, आवाज, अर्थको आवाज, थिम र अक्षरको आकार।', play='माथिको पाठ र सबै जस्तै।',
  mini='पट्टीलाई तल दायाँ कुनाको सानो गोलो बटन बनाउँछ। फेरि खोल्न थिच्नुहोस्।',
  pas='मेरो सिकाइ सेटिङ', caps='⚙ मेरो सिकाइ सेटिङ',
  r1='हरेक वाक्य दोहोर्याउने', r1d='हरेक वाक्य कति पटक बज्ने: १–५ वा ∞। उही वाक्य छोटो विरामपछि दोहोरिन्छ।',
  r2='गति', r2d='×0.7 (ढिलो) देखि ×2.0 (छिटो) सम्म, 0.1 को दरले।', r3s='आवाज', r3d='एपको आवाजको मात्रा (0–100%)।',
  r4='अर्थ नेपालीमा सुन्ने', r4d='खुला: कोरियाली, त्यसपछि नेपालीमा अर्थ, फेरि कोरियाली। बन्द: कोरियाली मात्र।',
  r5='थिम · अक्षरको आकार', r5d='स्वतः · उज्यालो · अँध्यारो, र A− · A · A+ · A++।'),
 'mn': dict(
  r3='Хичээлийн нэрний баруун талын <b>≡ Бусад хичээл</b>-ийг дарна уу (утсан дээр <b>≡ ▾</b>) — энэ дэд бүлгийн хичээлийн жагсаалт нээгдэнэ. Хаахын тулд дахин дарна.',
  sth='Хайх · Орчуулах', std='Доод товчны мөрний <b>🔍</b>-г дарна уу (компьютер дээр <b>/</b> товч). Солонгос эсвэл монголоор бичиж үг, өгүүлбэр хайна; үр дүнг дарвал тэр хичээл рүү очно. Нүд хоосон үед апп-д байхгүй үгэнд зориулсан <b>Орчуулга</b> гарч ирнэ. Хичээл рүүгээ буцахын тулд ✕ эсвэл 🔍-г дахин дарна.',
  my='Хуудасны хамгийн дээд хэсэгт: 🔥 тасралтгүй хичээллэсэн өдөр, нээсэн хичээлийн хувь, өнөөдрийн хичээл ба тест, компьютер болон таблет дээр <b>дараагийн шинэ хичээл</b> (NEXT). Нээсэн хичээл жагсаалтад ✓ тэмдэгтэй байх ба дэд бүлгийн товч бүрийн доорх нарийн зураас хэр их үзсэнийг харуулна.',
  kbs='Хайх · Орчуулах', kbh='Товчлолын жагсаалт харуулах (⌨ H товчтой ижил)',
  h2='Дуу хэрхэн сонсох вэ', capd='Доод мөр: ⌂ Эхлэл · 🔍 Хайх · ⚙ Тохиргоо · ▶ Хичээл · ▶▶ Бүгд · ⌄ (доод мөр: тоглож байх үед)',
  spk='Тэр үг эсвэл өгүүлбэрийг таны тохируулсан удаагаар тоглуулна. Зогсоохын тулд дахин дарна.',
  rep='Давтах', repd='Өгүүлбэр хэсэгт үг бүрийн баруун талын товч: тэр үгийг жишээний хамт тоглуулна.',
  les='Хичээл', lesd='Энэ хичээлийн бүх үг, өгүүлбэрийг эхнээс нь дуустал тоглуулна.',
  all='Бүгд', alld='Энэ хичээл дуусмагц дараагийн хичээл рүү өөрөө шилжинэ. Замд сонсоход тохиромжтой.',
  pau='Тоглож байх үед ▶ нь <b>⏸ түр зогсоох · үргэлжлүүлэх</b> ба <b>■ зогсоох</b> болно.',
  bar='Доод товчны мөр', barp='Хичээл дотор утас, таблет, компьютер дээр энэ мөр дэлгэцийн доод хэсэгт байнга байдаг тул дээш буцаж гүйлгэх шаардлагагүй. Эхний дэлгэц дээр харагдахгүй.',
  home='Эхний дэлгэц рүү буцна. Хэлээ тэнд солино.', srch='<b>Хайх · Орчуулах</b>-ыг нээнэ. Хичээл рүүгээ буцахын тулд дахин дарна.',
  setd='<b>Миний сурах тохиргоо</b>-г нээнэ: давталт, хурд, дууны түвшин, утгын дуу, өнгө ба үсгийн хэмжээ.', play='Дээрх Хичээл, Бүгд-тэй ижил.',
  mini='Мөрийг баруун доод буланд жижиг дугуй товч болгоно. Дахин нээхийн тулд дарна.',
  pas='Миний сурах тохиргоо', caps='⚙ Миний сурах тохиргоо',
  r1='Мөр бүрийг давтах', r1d='Өгүүлбэр бүрийг хэдэн удаа тоглуулах: 1–5 эсвэл ∞. Ижил өгүүлбэр богино завсарлагааны дараа давтагдана.',
  r2='Хурд', r2d='×0.7 (удаан)-аас ×2.0 (хурдан) хүртэл, 0.1-ээр.', r3s='Дууны түвшин', r3d='Апп-ын дууны чанга (0–100%).',
  r4='Утгыг монголоор сонсох', r4d='Асаалттай: солонгос, дараа нь монгол утга, дахин солонгос. Унтраалттай: зөвхөн солонгос.',
  r5='Өнгө · Үсгийн хэмжээ', r5d='Автомат · Цайвар · Бараан, мөн A− · A · A+ · A++.'),
 'hi': dict(
  r3='पाठ के नाम के दाईं ओर <b>≡ दूसरे पाठ</b> दबाएँ (फ़ोन पर <b>≡ ▾</b>) — इस उप-समूह के पाठों की सूची खुलेगी। बंद करने के लिए फिर से दबाएँ।',
  sth='खोजें · अनुवाद', std='नीचे की बटन पट्टी में <b>🔍</b> दबाएँ (कंप्यूटर पर <b>/</b> कुंजी)। कोरियाई या हिन्दी में लिखकर शब्द और वाक्य खोजें; नतीजे पर दबाने से उस पाठ पर पहुँचेंगे। बॉक्स खाली हो तो ऐप में न होने वाली बातों के लिए <b>अनुवाद</b> दिखता है। पाठ पर लौटने के लिए ✕ या 🔍 फिर से दबाएँ।',
  my='पेज के सबसे ऊपर: 🔥 लगातार कितने दिन, कितने प्रतिशत पाठ खोले, आज के पाठ और क्विज़, और कंप्यूटर या टैबलेट पर <b>अगला नया पाठ</b> (NEXT)। खोले गए पाठों पर सूची में ✓ होता है, और हर उप-समूह बटन के नीचे की पतली रेखा बताती है कि आपने कितना देखा।',
  kbs='खोजें · अनुवाद', kbh='शॉर्टकट की सूची दिखाएँ (⌨ H बटन जैसा)',
  h2='ऑडियो कैसे सुनें', capd='नीचे की पट्टी: ⌂ शुरुआत · 🔍 खोज · ⚙ सेटिंग · ▶ पाठ · ▶▶ सभी · ⌄ (नीचे वाली: बजते समय)',
  spk='वह शब्द या वाक्य आपकी चुनी गई बार बजाता है। रोकने के लिए फिर से दबाएँ।',
  rep='दोहराएँ', repd='वाक्य पेज में हर शब्द के दाईं ओर का बटन: वह शब्द उसके उदाहरणों के साथ बजाता है।',
  les='पाठ', lesd='इस पाठ के सारे शब्द और वाक्य शुरू से अंत तक बजाता है।',
  all='सभी', alld='यह पाठ खत्म होने पर अपने आप अगले पाठ पर जाता है। रास्ते में सुनने के लिए अच्छा।',
  pau='बजते समय ▶ की जगह <b>⏸ रोकें · फिर चलाएँ</b> और <b>■ बंद</b> आते हैं।',
  bar='नीचे की बटन पट्टी', barp='पाठ के अंदर फ़ोन, टैबलेट और कंप्यूटर पर यह पट्टी हमेशा स्क्रीन के नीचे रहती है, इसलिए ऊपर स्क्रॉल नहीं करना पड़ता। पहली स्क्रीन पर नहीं दिखती।',
  home='पहली स्क्रीन पर लौटता है। भाषा भी वहीं बदलें।', srch='<b>खोजें · अनुवाद</b> खोलता है। पाठ पर लौटने के लिए फिर से दबाएँ।',
  setd='<b>मेरी पढ़ाई की सेटिंग</b> खोलता है: दोहराना, गति, आवाज़, अर्थ की आवाज़, थीम और अक्षरों का आकार।', play='ऊपर के पाठ और सभी जैसा।',
  mini='पट्टी को नीचे दाएँ कोने में छोटा गोल बटन बना देता है। फिर खोलने के लिए दबाएँ।',
  pas='मेरी पढ़ाई की सेटिंग', caps='⚙ मेरी पढ़ाई की सेटिंग',
  r1='हर वाक्य दोहराएँ', r1d='हर वाक्य कितनी बार बजे: 1–5 या ∞। वही वाक्य थोड़ा रुककर दोहराया जाता है।',
  r2='गति', r2d='×0.7 (धीमा) से ×2.0 (तेज़) तक, 0.1 के कदम में।', r3s='आवाज़', r3d='ऐप की आवाज़ (0–100%)।',
  r4='अर्थ हिन्दी में सुनें', r4d='चालू: कोरियाई, फिर हिन्दी में अर्थ, फिर से कोरियाई। बंद: सिर्फ़ कोरियाई।',
  r5='थीम · अक्षरों का आकार', r5d='ऑटो · हल्का · गहरा, और A− · A · A+ · A++।'),
 'lo': dict(
  r3='ແຕະ <b>≡ ບົດອື່ນ</b> ທາງຂວາຂອງຊື່ບົດ (ໃນໂທລະສັບແມ່ນ <b>≡ ▾</b>) ເພື່ອເປີດລາຍຊື່ບົດຮຽນຂອງກຸ່ມຍ່ອຍນີ້. ແຕະອີກເທື່ອໜຶ່ງເພື່ອປິດ.',
  sth='ຊອກຫາ · ແປ', std='ແຕະ <b>🔍</b> ຢູ່ແຖວປຸ່ມລຸ່ມ (ໃນຄອມພິວເຕີແມ່ນປຸ່ມ <b>/</b>). ພິມເປັນພາສາເກົາຫຼີ ຫຼື ພາສາລາວ ເພື່ອຊອກຫາຄຳ ແລະ ປະໂຫຍກ; ແຕະຜົນເພື່ອໄປບົດນັ້ນ. ເມື່ອຊ່ອງຫວ່າງ ຈະມີ <b>ແປ</b> ສຳລັບຄຳທີ່ບໍ່ມີໃນແອັບ. ແຕະ ✕ ຫຼື 🔍 ອີກເທື່ອໜຶ່ງເພື່ອກັບໄປບົດຮຽນ.',
  my='ຢູ່ເທິງສຸດຂອງໜ້າ: 🔥 ຈຳນວນມື້ທີ່ຮຽນຕໍ່ເນື່ອງ, ເປີເຊັນບົດທີ່ເປີດແລ້ວ, ບົດ ແລະ ແບບທົດສອບຂອງມື້ນີ້, ແລະ ໃນຄອມພິວເຕີ ຫຼື ແທັບເລັດແມ່ນ <b>ບົດໃໝ່ຖັດໄປ</b> (NEXT). ບົດທີ່ເປີດແລ້ວມີ ✓ ໃນລາຍຊື່, ແລະ ເສັ້ນບາງໆລຸ່ມປຸ່ມກຸ່ມຍ່ອຍບອກວ່າເບິ່ງໄປຫຼາຍປານໃດ.',
  kbs='ຊອກຫາ · ແປ', kbh='ສະແດງລາຍຊື່ປຸ່ມລັດ (ຄືກັບປຸ່ມ ⌨ H)',
  h2='ວິທີຟັງສຽງ', capd='ແຖວປຸ່ມລຸ່ມ: ⌂ ໜ້າທຳອິດ · 🔍 ຊອກຫາ · ⚙ ຕັ້ງຄ່າ · ▶ ບົດ · ▶▶ ທັງໝົດ · ⌄ (ແຖວລຸ່ມ: ຕອນກຳລັງຫຼິ້ນ)',
  spk='ຫຼິ້ນຄຳ ຫຼື ປະໂຫຍກນັ້ນຕາມຈຳນວນເທື່ອທີ່ຕັ້ງໄວ້. ແຕະອີກເທື່ອໜຶ່ງເພື່ອຢຸດ.',
  rep='ຫຼິ້ນຊ້ຳ', repd='ປຸ່ມທາງຂວາຂອງແຕ່ລະຄຳໃນໜ້າປະໂຫຍກ: ຫຼິ້ນຄຳນັ້ນພ້ອມຕົວຢ່າງ.',
  les='ບົດ', lesd='ຫຼິ້ນທຸກຄຳ ແລະ ປະໂຫຍກໃນບົດນີ້ຕັ້ງແຕ່ຕົ້ນຈົນຈົບ.',
  all='ທັງໝົດ', alld='ເມື່ອບົດນີ້ຈົບ ຈະໄປບົດຕໍ່ໄປເອງ. ເໝາະສຳລັບຟັງລະຫວ່າງເດີນທາງ.',
  pau='ຕອນກຳລັງຫຼິ້ນ ▶ ຈະປ່ຽນເປັນ <b>⏸ ຢຸດຊົ່ວຄາວ · ຫຼິ້ນຕໍ່</b> ແລະ <b>■ ຢຸດ</b>.',
  bar='ແຖວປຸ່ມລຸ່ມ', barp='ໃນບົດຮຽນ ແຖວນີ້ຢູ່ລຸ່ມຈໍສະເໝີ ທັງໃນໂທລະສັບ, ແທັບເລັດ ແລະ ຄອມພິວເຕີ ຈຶ່ງບໍ່ຕ້ອງເລື່ອນຂຶ້ນ. ບໍ່ສະແດງໃນໜ້າທຳອິດ.',
  home='ກັບໄປໜ້າທຳອິດ. ປ່ຽນພາສາໄດ້ຢູ່ທີ່ນັ້ນ.', srch='ເປີດ <b>ຊອກຫາ · ແປ</b>. ແຕະອີກເທື່ອໜຶ່ງເພື່ອກັບໄປບົດຮຽນ.',
  setd='ເປີດ <b>ການຕັ້ງຄ່າການຮຽນຂອງຂ້ອຍ</b>: ຫຼິ້ນຊ້ຳ, ຄວາມໄວ, ລະດັບສຽງ, ສຽງຄວາມໝາຍ, ໜ້າຈໍ ແລະ ຂະໜາດຕົວອັກສອນ.', play='ຄືກັບ ບົດ ແລະ ທັງໝົດ ຂ້າງເທິງ.',
  mini='ຫຍໍ້ແຖວໃຫ້ເປັນປຸ່ມມົນນ້ອຍຢູ່ມຸມຂວາລຸ່ມ. ແຕະເພື່ອເປີດຄືນ.',
  pas='ການຕັ້ງຄ່າການຮຽນຂອງຂ້ອຍ', caps='⚙ ການຕັ້ງຄ່າການຮຽນຂອງຂ້ອຍ',
  r1='ຫຼິ້ນຊ້ຳແຕ່ລະປະໂຫຍກ', r1d='ແຕ່ລະປະໂຫຍກຫຼິ້ນຈັກເທື່ອ: 1–5 ຫຼື ∞. ປະໂຫຍກດຽວກັນຈະຊ້ຳຫຼັງຈາກພັກສັ້ນໆ.',
  r2='ຄວາມໄວ', r2d='×0.7 (ຊ້າ) ຫາ ×2.0 (ໄວ), ເທື່ອລະ 0.1.', r3s='ລະດັບສຽງ', r3d='ຄວາມດັງຂອງແອັບ (0–100%).',
  r4='ຟັງຄວາມໝາຍເປັນພາສາລາວ', r4d='ເປີດ: ພາສາເກົາຫຼີ, ແລ້ວຄວາມໝາຍພາສາລາວ, ແລ້ວພາສາເກົາຫຼີອີກເທື່ອ. ປິດ: ພາສາເກົາຫຼີຢ່າງດຽວ.',
  r5='ໜ້າຈໍ · ຂະໜາດຕົວອັກສອນ', r5d='ອັດຕະໂນມັດ · ແຈ້ງ · ມືດ, ແລະ A− · A · A+ · A++.'),
}

def page3(t):
    tr = lambda th, td: f'<tr><th>{th}</th><td>{td}</td></tr>'
    return (f'<h2>{t["h2"]}</h2><div class="sub2 ko">재생 방법</div>' + fig('dock', t['capd']) +
            '<table class="facts">' + tr('🔊', t['spk']) + tr(f'⇄ {t["rep"]}', t['repd']) +
            tr(f'▶ {t["les"]} <span class="ko">묶음</span> {K("G")}', t['lesd']) + tr(f'▶▶ {t["all"]} <span class="ko">연속</span> {K("C")}', t['alld']) +
            tr('⏸ · ■', t['pau']) + '</table>' +
            f'<h3>{t["bar"]} <span class="ko">아래 단추 줄</span></h3><p>{t["barp"]}</p><table class="facts">' +
            tr('⌂', t['home']) + tr(f'🔍 {K("/")}', t['srch']) + tr('⚙', t['setd']) + tr(f'▶ {t["les"]} · ▶▶ {t["all"]}', t['play']) + tr('⌄', t['mini']) + '</table>' +
            f'<h3>⚙ {t["pas"]} <span class="ko">학습 설정</span></h3>' + fig('sets', t['caps']) + '<table class="facts">' +
            tr(t['r1'], t['r1d']) + tr(t['r2'], t['r2d']) + tr(t['r3s'], t['r3d']) + tr(t['r4'], t['r4d']) + tr(t['r5'], t['r5d']) + '</table>')

def page1(s, t):
    if 'data-v128' in s: return s
    tb = re.search(r'<table class="facts">(.*?)</table>', s, re.S)
    rows = re.findall(r'<tr>.*?</tr>', tb.group(1), re.S)
    assert len(rows) == 6, len(rows)
    th3 = re.match(r'<tr><th>(.*?)</th>', rows[2]).group(1)
    rows[2] = f'<tr><th>{th3}</th><td>{t["r3"]}</td></tr>'
    rows[5] = f'<tr data-v128><th>{t["sth"]} <span class="ko">찾기 · 번역</span></th><td>{t["std"]}</td></tr>'
    s = s[:tb.start(1)] + ''.join(rows) + s[tb.end(1):]
    s, n = re.subn(r'(<h3>[^<]*<span class="ko">내 학습</span></h3><p>).*?(</p>)', lambda m: m.group(1) + t['my'] + m.group(2), s, count=1)
    assert n == 1
    return s.replace('img/help/menu.jpg"', 'img/help/menu.jpg?v=128"').replace('img/help/menu-d.jpg"', 'img/help/menu-d.jpg?v=128"').replace('img/help/lessons.jpg"', 'img/help/lessons.jpg?v=128"').replace('img/help/lessons-d.jpg"', 'img/help/lessons-d.jpg?v=128"')

def page4(s, t):
    if 'data-v128' in s: return s
    s, n = re.subn(r'<tr><th>\?</th><td>[^<]*</td></tr>', f'<tr data-v128><th>/ ?</th><td>{t["kbs"]}</td></tr><tr><th>H</th><td>{t["kbh"]}</td></tr>', s, count=1)
    assert n == 1
    return s.replace('img/help/keyboard.jpg"', 'img/help/keyboard.jpg?v=128"').replace('img/help/keyboard-d.jpg"', 'img/help/keyboard-d.jpg?v=128"')

def page2(s):
    for n in ('sentences', 'cards', 'quiz'):
        s = s.replace(f'img/help/{n}.jpg"', f'img/help/{n}.jpg?v=128"').replace(f'img/help/{n}-d.jpg"', f'img/help/{n}-d.jpg?v=128"')
    return s

# English: data/HP.json
d = json.load(open('data/HP.json'))
for b in d:
    if b['code'] == 'HP-B-01': b['info'] = page1(b['info'], T['en'])
    if b['code'] == 'HP-B-02': b['info'] = page2(b['info'])
    if b['code'] == 'HP-B-03': b['info'] = page3(T['en'])
    if b['code'] == 'HP-B-04': b['info'] = page4(b['info'], T['en'])
open('data/HP.json', 'w').write(json.dumps(d, ensure_ascii=False, separators=(',', ':')))

for l in ('zh', 'vi', 'my', 'uz', 'bn', 'ne', 'mn', 'hi', 'lo'):
    base = f'src/i18n/{l}/info/'
    f1 = base + 'HP-B-01.html'; x = page1(open(f1).read(), T[l]); open(f1, 'w').write(x)
    f2 = base + 'HP-B-02.html'; x = page2(open(f2).read()); open(f2, 'w').write(x)
    open(base + 'HP-B-03.html', 'w').write(page3(T[l]))
    f4 = base + 'HP-B-04.html'; x = page4(open(f4).read(), T[l]); open(f4, 'w').write(x)
print('ok')

# HP-B-06: audio save is on the first screen (Install → Save all audio), theme / text size in ⚙
T6 = {
 'en': ('On the first screen, open <b>Install</b> at the bottom → <b>Save all audio</b> → <b>Save</b>. The first time takes a little while (use Wi‑Fi). After that, you can listen without the internet.', 'Tap <b>⚙</b> in the bottom bar: Auto / Light / Dark, and A− to A++ for bigger text.', 'First screen → Install: ⤓ Save all audio'),
 'zh': ('在第一个画面打开下方的<b>安装</b> → <b>保存全部音频</b> → <b>保存</b>。第一次需要一点时间（请用 Wi‑Fi）。之后没有网络也能听。', '点下方按钮栏的 <b>⚙</b>：自动 / 浅色 / 深色，以及 A− 到 A++ 调大字号。', '第一个画面 → 安装：⤓ 保存全部音频'),
 'vi': ('Ở màn hình đầu tiên, mở <b>Cài đặt</b> ở phía dưới → <b>Lưu toàn bộ âm thanh</b> → <b>Lưu</b>. Lần đầu mất một chút thời gian (hãy dùng Wi‑Fi). Sau đó bạn nghe được cả khi không có mạng.', 'Chạm <b>⚙</b> ở thanh nút dưới: Tự động / Sáng / Tối, và A− đến A++ để chữ to hơn.', 'Màn hình đầu → Cài đặt: ⤓ Lưu toàn bộ âm thanh'),
 'my': ('ပထမမျက်နှာပြင်၏ အောက်ခြေရှိ <b>ထည့်သွင်းရန်</b> ကိုဖွင့်ပြီး → <b>အသံအားလုံး သိမ်းရန်</b> → <b>သိမ်းရန်</b> ကို နှိပ်ပါ။ ပထမအကြိမ် အချိန်အနည်းငယ် ကြာသည် (Wi‑Fi သုံးပါ)။ ထို့နောက် အင်တာနက်မရှိဘဲ နားထောင်နိုင်သည်။', 'အောက်ခြေခလုတ်တန်းရှိ <b>⚙</b> ကို နှိပ်ပါ: အလိုအလျောက် / အလင်း / အမှောင်၊ စာလုံးကြီးရန် A− မှ A++ အထိ။', 'ပထမမျက်နှာပြင် → ထည့်သွင်းရန်: ⤓ အသံအားလုံး သိမ်းရန်'),
 'uz': ('Birinchi ekranda pastdagi <b>Oʻrnatish</b> ni oching → <b>Barcha audioni saqlash</b> → <b>Saqlash</b>. Birinchi marta biroz vaqt oladi (Wi‑Fi dan foydalaning). Keyin internetsiz ham tinglay olasiz.', 'Pastki qatordagi <b>⚙</b> ni bosing: Avto / Yorugʻ / Qorongʻi, va harflarni kattalashtirish uchun A− dan A++ gacha.', 'Birinchi ekran → Oʻrnatish: ⤓ Barcha audioni saqlash'),
 'bn': ('প্রথম পাতায় নিচের <b>ইনস্টল</b> খুলুন → <b>সব অডিও সংরক্ষণ করুন</b> → <b>সংরক্ষণ</b>। প্রথমবার একটু সময় লাগে (Wi‑Fi ব্যবহার করুন)। এরপর ইন্টারনেট ছাড়াও শুনতে পারবেন।', 'নিচের বোতাম সারির <b>⚙</b> চাপুন: অটো / আলো / অন্ধকার, আর লেখা বড় করতে A− থেকে A++।', 'প্রথম পাতা → ইনস্টল: ⤓ সব অডিও সংরক্ষণ'),
 'ne': ('पहिलो स्क्रिनको तलको <b>इन्स्टल</b> खोल्नुहोस् → <b>सबै अडियो सेभ गर्नुहोस्</b> → <b>सेभ</b>। पहिलो पटक अलि समय लाग्छ (Wi‑Fi प्रयोग गर्नुहोस्)। त्यसपछि इन्टरनेटबिना पनि सुन्न सकिन्छ।', 'तलको बटन पट्टीको <b>⚙</b> थिच्नुहोस्: स्वतः / उज्यालो / अँध्यारो, र अक्षर ठूलो बनाउन A− देखि A++।', 'पहिलो स्क्रिन → इन्स्टल: ⤓ सबै अडियो सेभ'),
 'mn': ('Эхний дэлгэцийн доод хэсгийн <b>Суулгах</b>-ыг нээгээд → <b>Бүх дууг хадгалах</b> → <b>Хадгалах</b>. Эхний удаа бага зэрэг хугацаа шаардана (Wi‑Fi ашиглана уу). Үүний дараа интернетгүй сонсож болно.', 'Доод мөрний <b>⚙</b>-г дарна уу: Автомат / Цайвар / Бараан, мөн үсгийг томруулах A−-аас A++.', 'Эхний дэлгэц → Суулгах: ⤓ Бүх дууг хадгалах'),
 'hi': ('पहली स्क्रीन पर नीचे <b>इंस्टॉल</b> खोलें → <b>सारा ऑडियो सेव करें</b> → <b>सेव</b>। पहली बार थोड़ा समय लगता है (Wi‑Fi इस्तेमाल करें)। उसके बाद बिना इंटरनेट के भी सुन सकते हैं।', 'नीचे की बटन पट्टी में <b>⚙</b> दबाएँ: ऑटो / हल्का / गहरा, और बड़े अक्षरों के लिए A− से A++।', 'पहली स्क्रीन → इंस्टॉल: ⤓ सारा ऑडियो सेव करें'),
 'lo': ('ຢູ່ໜ້າທຳອິດ ເປີດ <b>ຕິດຕັ້ງ</b> ຢູ່ລຸ່ມ → <b>ບັນທຶກສຽງທັງໝົດ</b> → <b>ບັນທຶກ</b>. ເທື່ອທຳອິດໃຊ້ເວລາໜ້ອຍໜຶ່ງ (ໃຊ້ Wi‑Fi). ຫຼັງຈາກນັ້ນຟັງໄດ້ໂດຍບໍ່ຕ້ອງມີອິນເຕີເນັດ.', 'ແຕະ <b>⚙</b> ຢູ່ແຖວປຸ່ມລຸ່ມ: ອັດຕະໂນມັດ / ແຈ້ງ / ມືດ, ແລະ A− ຫາ A++ ເພື່ອໃຫ້ຕົວອັກສອນໃຫຍ່ຂຶ້ນ.', 'ໜ້າທຳອິດ → ຕິດຕັ້ງ: ⤓ ບັນທຶກສຽງທັງໝົດ'),
}
def page6(s, t):
    if 'data-v128' in s: return s
    tb = re.search(r'<table class="facts">(.*?)</table>', s, re.S)
    rows = re.findall(r'<tr>.*?</tr>', tb.group(1), re.S)
    def settd(r, td): return re.sub(r'<td>.*</td>', lambda m: '<td>' + td + '</td>', r, flags=re.S)
    rows[0] = settd(rows[0], t[0]).replace('<tr>', '<tr data-v128>', 1)
    i = next(i for i, r in enumerate(rows) if '화면 · 글자 크기' in r or '⚙' in r or i == 3)
    rows[3] = settd(rows[3], t[1])
    s = s[:tb.start(1)] + ''.join(rows) + s[tb.end(1):]
    s = re.sub(r'(<figure class="shot"><img class="hl-l" src="img/help/save\.jpg)"(.*?<figcaption>).*?(</figcaption>)', lambda m: m.group(1) + '?v=128"' + m.group(2).replace('save-d.jpg"', 'save-d.jpg?v=128"') + t[2] + ' <span class="ko">첫 화면 → 설치: 음성 전체 저장</span>' + m.group(3), s, flags=re.S)
    return s
d = json.load(open('data/HP.json'))
for b in d:
    if b['code'] == 'HP-B-06': b['info'] = page6(b['info'], T6['en'])
open('data/HP.json', 'w').write(json.dumps(d, ensure_ascii=False, separators=(',', ':')))
for l in ('zh', 'vi', 'my', 'uz', 'bn', 'ne', 'mn', 'hi', 'lo'):
    f6 = f'src/i18n/{l}/info/HP-B-06.html'; x = page6(open(f6).read(), T6[l]); open(f6, 'w').write(x)
print('ok6')

# width/height of every help screenshot = the real picture (shots were retaken with new sizes)
from PIL import Image
def fixsize(s):
    def f(m):
        n = m.group(1); w, h = Image.open(f'img/help/{n}.jpg').size
        return f'src="img/help/{n}.jpg{m.group(2)}" width="{w}" height="{h}"'
    s = re.sub(r'src="img/help/([a-z]+(?:-d)?)\.jpg(\?v=\d+)?" width="\d+"(?: height="\d+")?', f, s)
    return s
d = json.load(open('data/HP.json'))
for b in d: b['info'] = fixsize(b['info'])
open('data/HP.json', 'w').write(json.dumps(d, ensure_ascii=False, separators=(',', ':')))
import glob
for fn in glob.glob('src/i18n/*/info/HP-*.html'):
    x = fixsize(open(fn).read()); open(fn, 'w').write(x)
print('sizes ok')
