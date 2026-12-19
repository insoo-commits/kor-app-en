// JeyCampus A4 posters, one per explanation language: img/help/poster-<lang>.webp (1240 x 1754).
// v1.128.0 (2026-12-08, RYU "도움말과 포스터 마무리"): new source (the old posters had none). Matches the current screens:
// bottom bar ⌂ 🔍 ⚙ ▶ Lesson ▶▶ All ⌄, audio save on the first screen, 11 menu tabs, 10 languages.
// v1.150.0 (2026-12-11, RYU "Jey 도움말, 포스터 갱신"): title 한국어 배우기, 학습안내 tab first (12 tabs), save audio = Downloads, quiz without saved mistakes, ⚙ voice commands · connect devices.
// v1.193.0 (2026-12-19, RYU "도움말과 포스터 수정"): menu in app order with numbers (13 tabs, 게임 added, 학습안내 after TOPIK), new card 7 = 오늘 할 일 · 게임 · 녹음 비교 · AI에게 묻기 (texts tools/poster-new.json).
// Run from the repo root after the help screenshots: node tools/poster.js [lang ...]
const {chromium} = require("playwright"), fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, ".."), img = f => "data:image/" + (f.endsWith(".png") ? "png" : f.endsWith(".jpg") ? "jpeg" : "webp") + ";base64," + fs.readFileSync(path.join(ROOT, f)).toString("base64");
const LANGS = [["en", "English", "영어"], ["zh", "中文", "중국어"], ["vi", "Tiếng Việt", "베트남어"], ["my", "မြန်မာ", "미얀마어"], ["uz", "Oʻzbekcha", "우즈베크어"], ["bn", "বাংলা", "벵골어"], ["ne", "नेपाली", "네팔어"], ["mn", "Монгол", "몽골어"], ["hi", "हिन्दी", "힌디어"], ["lo", "ລາວ", "라오스어"]];
const GD = {"en": "Study guide", "zh": "学习指南", "vi": "Hướng dẫn học", "my": "လေ့လာရေး လမ်းညွှန်", "uz": "Oʻqish yoʻriqnomasi", "bn": "পড়ার নির্দেশিকা", "ne": "अध्ययन निर्देशिका", "mn": "Сурах заавар", "hi": "पढ़ाई की गाइड", "lo": "ຄູ່ມືການຮຽນ"};
const TABS = [["K2", "기초회화"], ["K1", "한글발음"], ["K6", "문장규칙"], ["K7", "단어공부"], ["LS", "듣기연습"], ["TP", "TOPIK"], ["GD", "학습안내"], ["GM", "게임마당"], ["K4", "대학생활"], ["K5", "아르바이트"], ["JB", "전북생활"], ["KR", "대한민국"], ["HP", "도움말"]];
/* menu names = intro.js MENUS */
const MENU = {};
{ const s = fs.readFileSync(path.join(ROOT, "src/intro.js"), "utf8"), all = [...s.matchAll(/\{K2:"[^}]*\}/g)].map(m => Function("return " + m[0])()), order = ["en", "zh", "uz", "bn", "vi", "ne", "mn", "hi", "my", "lo"]; order.forEach((l, i) => MENU[l] = all[i]); }
const T = {
 en: {sub: "A free Korean app for international students at Jeonju University.", lessons: "lessons", audio: "Korean audio", addr: "Address", free: "Free · no sign-up · works offline", scan: "Scan to open",
  s1: "Install on your phone", ip: "Open in <b>Safari</b> → Share ⬆ →", ipb: "Add to Home Screen", an: "Open in <b>Chrome</b> → menu ⋮ →", anb: "Install app", pc: "Computer", pcd: "Chrome · Edge → install icon at the right of the address bar",
  s2: "Choose your language", s2d: "Tap <span class=k>🌐 English ▾</span> at the top, or choose on the first screen. Korean stays Korean; meanings, tips and help change.",
  s3: "Save audio once", s3a: "First screen → <span class=k>Downloads</span> → <span class=k>Save all audio</span> → Save", s3b: "Then listen without the internet. Use Wi‑Fi.", s3c: "<b>No sound?</b> Turn off silent mode and turn up the volume.",
  s4: "Pick a menu → a group → a lesson", s4d: "<b>New?</b> Open <b>학습안내</b> first: Jey makes your own study path, day by day. Or start with <b>한글발음</b>, then <b>기초회화 → 인사·소개</b>. On a phone, swipe sideways for the next lesson.",
  s5: "Each lesson has 3 tabs", t1: "Sentences", t1d: "Words, examples and conversations. Tap 🔊 to listen.", t2: "Words", t2d: "Word cards: tap to listen, flip for the meaning.", t3: "Quiz", t3d: "Choose 1 of 4. See your score, then try only the wrong ones again.",
  s6: "The bottom bar", b1: "<b>▶ Lesson</b> plays this lesson; <b>▶▶ All</b> goes on to the next lessons.", b2: "<b>⚙</b> repeat 1–5 · ∞, speed, volume, meaning voice, voice commands (“제이야!”), connect devices, text size.", b3: "<b>🔍</b> search words and sentences, or translate.", b4: "<b>⌂</b> first screen · <b>⌄</b> make the bar small."},
 zh: {sub: "为全州大学留学生准备的免费韩语学习应用。", lessons: "课", audio: "韩语语音", addr: "网址", free: "免费 · 无需注册 · 离线可用", scan: "扫码打开",
  s1: "在手机上安装", ip: "用 <b>Safari</b> 打开 → 分享 ⬆ →", ipb: "添加到主屏幕", an: "用 <b>Chrome</b> 打开 → 菜单 ⋮ →", anb: "安装应用", pc: "电脑", pcd: "Chrome · Edge → 地址栏右侧的安装图标",
  s2: "选择你的语言", s2d: "点上方的 <span class=k>🌐 中文 ▾</span>，或在第一个画面选择。韩语保持韩语；意思、提示和帮助会变成中文。",
  s3: "保存一次音频", s3a: "第一个画面 → <span class=k>下载</span> → <span class=k>保存全部音频</span> → 保存", s3b: "之后没有网络也能听。请使用 Wi‑Fi。", s3c: "<b>没有声音？</b>关掉静音模式，调大音量。",
  s4: "选菜单 → 小组 → 课", s4d: "<b>刚开始？</b>先打开 <b>학습안내</b>：Jey 会为你制定每天的学习路线。也可以先学 <b>한글발음</b>，再学 <b>기초회화 → 인사·소개</b>。在手机上左右滑动进入下一课。",
  s5: "每课有 3 个标签", t1: "句子", t1d: "单词、例句和对话。点 🔊 听。", t2: "单词", t2d: "单词卡：点一下听，翻过来看意思。", t3: "测验", t3d: "四选一。看分数，再只重做答错的题。",
  s6: "下方按钮栏", b1: "<b>▶ 本课</b> 播放这一课；<b>▶▶ 全部</b> 接着播放后面的课。", b2: "<b>⚙</b> 重复 1–5 · ∞、速度、音量、意思语音、语音指令（“제이야!”）、连接设备、字号。", b3: "<b>🔍</b> 搜索单词和句子，或翻译。", b4: "<b>⌂</b> 第一个画面 · <b>⌄</b> 把按钮栏变小。"},
 vi: {sub: "Ứng dụng học tiếng Hàn miễn phí cho du học sinh Đại học Jeonju.", lessons: "bài", audio: "Giọng tiếng Hàn", addr: "Địa chỉ", free: "Miễn phí · không cần đăng ký · dùng ngoại tuyến", scan: "Quét để mở",
  s1: "Cài trên điện thoại", ip: "Mở bằng <b>Safari</b> → Chia sẻ ⬆ →", ipb: "Thêm vào MH chính", an: "Mở bằng <b>Chrome</b> → menu ⋮ →", anb: "Cài đặt ứng dụng", pc: "Máy tính", pcd: "Chrome · Edge → biểu tượng cài đặt bên phải thanh địa chỉ",
  s2: "Chọn ngôn ngữ", s2d: "Chạm <span class=k>🌐 Tiếng Việt ▾</span> ở trên cùng, hoặc chọn ở màn hình đầu. Tiếng Hàn giữ nguyên; nghĩa, mẹo và hướng dẫn đổi sang tiếng Việt.",
  s3: "Lưu âm thanh một lần", s3a: "Màn hình đầu → <span class=k>Tải về</span> → <span class=k>Lưu toàn bộ âm thanh</span> → Lưu", s3b: "Sau đó nghe được cả khi không có mạng. Hãy dùng Wi‑Fi.", s3c: "<b>Không có tiếng?</b> Tắt chế độ im lặng và tăng âm lượng.",
  s4: "Chọn menu → nhóm → bài", s4d: "<b>Mới bắt đầu?</b> Mở <b>학습안내</b> trước: Jey lập lộ trình học riêng cho bạn theo từng ngày. Hoặc học <b>한글발음</b> trước, rồi <b>기초회화 → 인사·소개</b>. Trên điện thoại, vuốt ngang để sang bài tiếp.",
  s5: "Mỗi bài có 3 thẻ", t1: "Câu", t1d: "Từ, câu ví dụ và hội thoại. Chạm 🔊 để nghe.", t2: "Từ", t2d: "Thẻ từ: chạm để nghe, lật để xem nghĩa.", t3: "Kiểm tra", t3d: "Chọn 1 trong 4. Xem điểm, rồi làm lại chỉ những câu sai.",
  s6: "Thanh nút phía dưới", b1: "<b>▶ Bài</b> phát bài này; <b>▶▶ Tất cả</b> phát tiếp các bài sau.", b2: "<b>⚙</b> lặp 1–5 · ∞, tốc độ, âm lượng, giọng đọc nghĩa, lệnh bằng giọng nói (“제이야!”), kết nối thiết bị, cỡ chữ.", b3: "<b>🔍</b> tìm từ và câu, hoặc dịch.", b4: "<b>⌂</b> màn hình đầu · <b>⌄</b> thu nhỏ thanh nút."},
 my: {sub: "ဂျွန်ဂျူတက္ကသိုလ် နိုင်ငံခြားကျောင်းသားများအတွက် အခမဲ့ ကိုရီးယားဘာသာ အက်ပ်။", lessons: "သင်ခန်း", audio: "ကိုရီးယား အသံ", addr: "လိပ်စာ", free: "အခမဲ့ · စာရင်းသွင်းစရာမလို · အော့ဖ်လိုင်း သုံးနိုင်", scan: "စကင်ဖတ်၍ ဖွင့်ပါ",
  s1: "ဖုန်းတွင် ထည့်သွင်းရန်", ip: "<b>Safari</b> ဖြင့်ဖွင့် → မျှဝေ ⬆ →", ipb: "Home Screen သို့ ထည့်", an: "<b>Chrome</b> ဖြင့်ဖွင့် → မီနူး ⋮ →", anb: "အက်ပ် ထည့်သွင်း", pc: "ကွန်ပျူတာ", pcd: "Chrome · Edge → လိပ်စာဘား ညာဘက်ရှိ ထည့်သွင်းရန် အိုင်ကွန်",
  s2: "ဘာသာစကား ရွေးရန်", s2d: "အပေါ်ရှိ <span class=k>🌐 မြန်မာ ▾</span> ကိုနှိပ်ပါ (သို့) ပထမမျက်နှာပြင်တွင် ရွေးပါ။ ကိုရီးယားစာ မပြောင်းပါ၊ အဓိပ္ပာယ်၊ အကြံပြုချက်နှင့် အကူအညီ ပြောင်းသည်။",
  s3: "အသံကို တစ်ကြိမ် သိမ်းပါ", s3a: "ပထမမျက်နှာပြင် → <span class=k>ဒေါင်းလုဒ်</span> → <span class=k>အသံအားလုံး သိမ်းရန်</span> → သိမ်းရန်", s3b: "ထို့နောက် အင်တာနက်မရှိဘဲ နားထောင်နိုင်သည်။ Wi‑Fi သုံးပါ။", s3c: "<b>အသံမထွက်ဘူးလား?</b> အသံပိတ်မုဒ်ကို ပိတ်ပြီး အသံချဲ့ပါ။",
  s4: "မီနူး → အုပ်စု → သင်ခန်းစာ ရွေးပါ", s4d: "<b>အသစ်လား?</b> <b>학습안내</b> ကို အရင်ဖွင့်ပါ — Jey က သင့်အတွက် နေ့စဉ် လေ့လာမည့်လမ်း စီစဉ်ပေးသည်။ သို့မဟုတ် <b>한글발음</b> မှ စပြီး <b>기초회화 → 인사·소개</b>။ ဖုန်းတွင် ဘေးသို့ ပွတ်ဆွဲလျှင် နောက်သင်ခန်းစာ။",
  s5: "သင်ခန်းစာတိုင်းတွင် တဘ် ၃ ခု", t1: "ဝါကျ", t1d: "စကားလုံး၊ ဥပမာ၊ စကားပြော။ 🔊 နှိပ်၍ နားထောင်ပါ။", t2: "စကားလုံး", t2d: "စကားလုံးကတ်: နှိပ်၍ နားထောင်၊ လှန်၍ အဓိပ္ပာယ်ကြည့်။", t3: "ပဟေဠိ", t3d: "၄ ခုမှ ၁ ခုရွေး။ ရမှတ်ကြည့်ပြီး မှားသည်များကိုသာ ပြန်ဖြေပါ။",
  s6: "အောက်ခြေ ခလုတ်တန်း", b1: "<b>▶ သင်ခန်း</b> ဤသင်ခန်းစာကို ဖွင့်; <b>▶▶ အားလုံး</b> နောက်သင်ခန်းစာများ ဆက်ဖွင့်။", b2: "<b>⚙</b> ထပ်ခါ 1–5 · ∞၊ အမြန်နှုန်း၊ အသံ၊ အဓိပ္ပာယ်အသံ၊ အသံဖြင့် ညွှန်ကြားချက် (“제이야!”)၊ စက်များ ချိတ်ဆက်ရန်၊ စာလုံးအရွယ်။", b3: "<b>🔍</b> စကားလုံး၊ ဝါကျ ရှာရန် (သို့) ဘာသာပြန်ရန်။", b4: "<b>⌂</b> ပထမမျက်နှာပြင် · <b>⌄</b> ခလုတ်တန်း သေးစေရန်။"},
 uz: {sub: "Jeonju universiteti xorijiy talabalari uchun bepul koreys tili ilovasi.", lessons: "dars", audio: "Koreyscha ovoz", addr: "Manzil", free: "Bepul · roʻyxatdan oʻtish shart emas · oflayn ishlaydi", scan: "Skanerlab oching",
  s1: "Telefonga oʻrnatish", ip: "<b>Safari</b> da oching → Ulashish ⬆ →", ipb: "Bosh ekranga qoʻshish", an: "<b>Chrome</b> da oching → menyu ⋮ →", anb: "Ilovani oʻrnatish", pc: "Kompyuter", pcd: "Chrome · Edge → manzil qatori oʻngidagi oʻrnatish belgisi",
  s2: "Tilingizni tanlang", s2d: "Tepadagi <span class=k>🌐 Oʻzbekcha ▾</span> ni bosing yoki birinchi ekranda tanlang. Koreyscha oʻzgarmaydi; maʼno, maslahat va yordam oʻzbekchaga oʻtadi.",
  s3: "Ovozni bir marta saqlang", s3a: "Birinchi ekran → <span class=k>Yuklab olish</span> → <span class=k>Barcha audioni saqlash</span> → Saqlash", s3b: "Keyin internetsiz ham tinglaysiz. Wi‑Fi dan foydalaning.", s3c: "<b>Ovoz yoʻqmi?</b> Ovozsiz rejimni oʻchiring va ovozni balandlating.",
  s4: "Menyu → guruh → dars tanlang", s4d: "<b>Yangimisiz?</b> Avval <b>학습안내</b> ni oching: Jey siz uchun kunma-kun oʻqish yoʻlini tuzadi. Yoki <b>한글발음</b> dan boshlang, keyin <b>기초회화 → 인사·소개</b>. Telefonda yonga suring — keyingi dars.",
  s5: "Har bir darsda 3 ta boʻlim", t1: "Gaplar", t1d: "Soʻzlar, misollar va suhbatlar. 🔊 ni bosib tinglang.", t2: "Soʻzlar", t2d: "Soʻz kartalari: bosib tinglang, aylantirib maʼnosini koʻring.", t3: "Test", t3d: "4 tadan 1 tasini tanlang. Ballni koʻring, keyin faqat xatolarni qayta yeching.",
  s6: "Pastki tugmalar qatori", b1: "<b>▶ Dars</b> shu darsni oʻqiydi; <b>▶▶ Hammasi</b> keyingi darslarga oʻtadi.", b2: "<b>⚙</b> takrorlash 1–5 · ∞, tezlik, ovoz, maʼno ovozi, ovozli buyruqlar (“제이야!”), qurilmalarni ulash, harf oʻlchami.", b3: "<b>🔍</b> soʻz va gaplarni qidirish yoki tarjima.", b4: "<b>⌂</b> birinchi ekran · <b>⌄</b> qatorni kichraytirish."},
 bn: {sub: "জনজু বিশ্ববিদ্যালয়ের আন্তর্জাতিক শিক্ষার্থীদের জন্য বিনামূল্যের কোরিয়ান অ্যাপ।", lessons: "পাঠ", audio: "কোরিয়ান অডিও", addr: "ঠিকানা", free: "বিনামূল্যে · সাইন-আপ লাগে না · অফলাইনে চলে", scan: "স্ক্যান করে খুলুন",
  s1: "ফোনে ইনস্টল করুন", ip: "<b>Safari</b>-তে খুলুন → শেয়ার ⬆ →", ipb: "হোম স্ক্রিনে যোগ করুন", an: "<b>Chrome</b>-এ খুলুন → মেনু ⋮ →", anb: "অ্যাপ ইনস্টল করুন", pc: "কম্পিউটার", pcd: "Chrome · Edge → ঠিকানা বারের ডানদিকের ইনস্টল আইকন",
  s2: "আপনার ভাষা বেছে নিন", s2d: "উপরের <span class=k>🌐 বাংলা ▾</span> চাপুন, বা প্রথম পাতায় বেছে নিন। কোরিয়ান কোরিয়ানই থাকে; অর্থ, টিপস ও সাহায্য বাংলায় হয়।",
  s3: "একবার অডিও সংরক্ষণ করুন", s3a: "প্রথম পাতা → <span class=k>ডাউনলোড</span> → <span class=k>সব অডিও সংরক্ষণ করুন</span> → সংরক্ষণ", s3b: "এরপর ইন্টারনেট ছাড়াও শুনুন। Wi‑Fi ব্যবহার করুন।", s3c: "<b>শব্দ নেই?</b> সাইলেন্ট মোড বন্ধ করে আওয়াজ বাড়ান।",
  s4: "মেনু → গ্রুপ → পাঠ বেছে নিন", s4d: "<b>নতুন?</b> আগে <b>학습안내</b> খুলুন: Jey আপনার জন্য দিনে দিনে পড়ার পথ বানিয়ে দেয়। অথবা <b>한글발음</b> দিয়ে শুরু করে <b>기초회화 → 인사·소개</b>। ফোনে পাশে সোয়াইপ করলে পরের পাঠ।",
  s5: "প্রতিটি পাঠে ৩টি ট্যাব", t1: "বাক্য", t1d: "শব্দ, উদাহরণ ও কথোপকথন। শুনতে 🔊 চাপুন।", t2: "শব্দ", t2d: "শব্দ কার্ড: চাপলে শোনা যায়, উল্টালে অর্থ।", t3: "কুইজ", t3d: "৪টির মধ্যে ১টি বেছে নিন। স্কোর দেখে শুধু ভুলগুলো আবার করুন।",
  s6: "নিচের বোতাম সারি", b1: "<b>▶ পাঠ</b> এই পাঠ বাজায়; <b>▶▶ সব</b> পরের পাঠগুলোতে চলে যায়।", b2: "<b>⚙</b> পুনরাবৃত্তি ১–৫ · ∞, গতি, আওয়াজ, অর্থের ভয়েস, ভয়েস কমান্ড (“제이야!”), ডিভাইস সংযোগ, লেখার আকার।", b3: "<b>🔍</b> শব্দ ও বাক্য খুঁজুন, বা অনুবাদ করুন।", b4: "<b>⌂</b> প্রথম পাতা · <b>⌄</b> সারি ছোট করুন।"},
 ne: {sub: "जोन्जु विश्वविद्यालयका अन्तर्राष्ट्रिय विद्यार्थीका लागि निःशुल्क कोरियाली एप।", lessons: "पाठ", audio: "कोरियाली आवाज", addr: "ठेगाना", free: "निःशुल्क · साइन-अप चाहिँदैन · अफलाइनमा चल्छ", scan: "स्क्यान गरेर खोल्नुहोस्",
  s1: "फोनमा इन्स्टल गर्नुहोस्", ip: "<b>Safari</b> मा खोल्नुहोस् → सेयर ⬆ →", ipb: "होम स्क्रिनमा थप्नुहोस्", an: "<b>Chrome</b> मा खोल्नुहोस् → मेनु ⋮ →", anb: "एप इन्स्टल गर्नुहोस्", pc: "कम्प्युटर", pcd: "Chrome · Edge → ठेगाना पट्टीको दायाँपट्टिको इन्स्टल आइकन",
  s2: "आफ्नो भाषा छान्नुहोस्", s2d: "माथिको <span class=k>🌐 नेपाली ▾</span> थिच्नुहोस्, वा पहिलो स्क्रिनमा छान्नुहोस्। कोरियाली उस्तै रहन्छ; अर्थ, सुझाव र सहायता नेपालीमा बदलिन्छ।",
  s3: "एक पटक अडियो सेभ गर्नुहोस्", s3a: "पहिलो स्क्रिन → <span class=k>डाउनलोड</span> → <span class=k>सबै अडियो सेभ गर्नुहोस्</span> → सेभ", s3b: "त्यसपछि इन्टरनेटबिना पनि सुन्नुहोस्। Wi‑Fi प्रयोग गर्नुहोस्।", s3c: "<b>आवाज आएन?</b> साइलेन्ट मोड बन्द गरी आवाज बढाउनुहोस्।",
  s4: "मेनु → समूह → पाठ छान्नुहोस्", s4d: "<b>नयाँ हुनुहुन्छ?</b> पहिले <b>학습안내</b> खोल्नुहोस्: Jey ले तपाईंका लागि दिनदिनैको अध्ययन बाटो बनाइदिन्छ। वा <b>한글발음</b> बाट सुरु गरी <b>기초회화 → 인사·소개</b>। फोनमा छेउतिर स्वाइप गर्दा अर्को पाठ।",
  s5: "हरेक पाठमा ३ ट्याब", t1: "वाक्य", t1d: "शब्द, उदाहरण र कुराकानी। सुन्न 🔊 थिच्नुहोस्।", t2: "शब्द", t2d: "शब्द कार्ड: थिचेर सुन्नुहोस्, पल्टाएर अर्थ हेर्नुहोस्।", t3: "क्विज", t3d: "४ मध्ये १ छान्नुहोस्। अंक हेरेर गलत भएका मात्र फेरि गर्नुहोस्।",
  s6: "तलको बटन पट्टी", b1: "<b>▶ पाठ</b> यो पाठ बजाउँछ; <b>▶▶ सबै</b> अर्को पाठहरूमा जान्छ।", b2: "<b>⚙</b> दोहोर्याउने १–५ · ∞, गति, आवाज, अर्थको आवाज, आवाज आदेश (“제이야!”), उपकरण जोड्ने, अक्षरको आकार।", b3: "<b>🔍</b> शब्द र वाक्य खोज्नुहोस्, वा अनुवाद गर्नुहोस्।", b4: "<b>⌂</b> पहिलो स्क्रिन · <b>⌄</b> पट्टी सानो बनाउने।"},
 mn: {sub: "Жонжу их сургуулийн гадаад оюутнуудад зориулсан үнэгүй солонгос хэлний апп.", lessons: "хичээл", audio: "Солонгос дуу", addr: "Хаяг", free: "Үнэгүй · бүртгэлгүй · офлайн ажиллана", scan: "Скан хийж нээх",
  s1: "Утсандаа суулгах", ip: "<b>Safari</b>-д нээх → Хуваалцах ⬆ →", ipb: "Нүүр дэлгэцэнд нэмэх", an: "<b>Chrome</b>-д нээх → цэс ⋮ →", anb: "Апп суулгах", pc: "Компьютер", pcd: "Chrome · Edge → хаягийн мөрний баруун талын суулгах дүрс",
  s2: "Хэлээ сонгох", s2d: "Дээд талын <span class=k>🌐 Монгол ▾</span>-г дарах эсвэл эхний дэлгэц дээр сонгоно. Солонгос хэл хэвээр; утга, зөвлөгөө, тусламж монголоор гарна.",
  s3: "Дууг нэг удаа хадгалах", s3a: "Эхний дэлгэц → <span class=k>Татах</span> → <span class=k>Бүх дууг хадгалах</span> → Хадгалах", s3b: "Дараа нь интернетгүй сонсоно. Wi‑Fi ашиглана уу.", s3c: "<b>Дуу гарахгүй байна уу?</b> Чимээгүй горимыг унтрааж, дууг чангалаарай.",
  s4: "Цэс → бүлэг → хичээл сонгох", s4d: "<b>Шинэ үү?</b> Эхлээд <b>학습안내</b>-г нээ: Jey танд өдөр бүрийн сурах замыг гаргаж өгнө. Эсвэл <b>한글발음</b>-ээс эхлээд <b>기초회화 → 인사·소개</b>. Утсан дээр хажуу тийш шудрахад дараагийн хичээл.",
  s5: "Хичээл бүр 3 хэсэгтэй", t1: "Өгүүлбэр", t1d: "Үг, жишээ, яриа. Сонсохдоо 🔊 дарна.", t2: "Үг", t2d: "Үгийн карт: дарж сонсох, эргүүлж утгыг харах.", t3: "Тест", t3d: "4-өөс 1-ийг сонго. Оноогоо хараад зөвхөн буруугаа дахин хий.",
  s6: "Доод товчны мөр", b1: "<b>▶ Хичээл</b> энэ хичээлийг тоглуулна; <b>▶▶ Бүгд</b> дараагийн хичээлүүд рүү үргэлжилнэ.", b2: "<b>⚙</b> давталт 1–5 · ∞, хурд, дууны хэмжээ, утгын дуу, дуут тушаал (“제이야!”), төхөөрөмж холбох, үсгийн хэмжээ.", b3: "<b>🔍</b> үг, өгүүлбэр хайх эсвэл орчуулах.", b4: "<b>⌂</b> эхний дэлгэц · <b>⌄</b> мөрийг жижигрүүлэх."},
 hi: {sub: "जॉनजू विश्वविद्यालय के अंतरराष्ट्रीय छात्रों के लिए मुफ़्त कोरियाई ऐप।", lessons: "पाठ", audio: "कोरियाई आवाज़", addr: "पता", free: "मुफ़्त · साइन-अप नहीं · ऑफ़लाइन चलता है", scan: "स्कैन करके खोलें",
  s1: "फ़ोन में इंस्टॉल करें", ip: "<b>Safari</b> में खोलें → शेयर ⬆ →", ipb: "होम स्क्रीन में जोड़ें", an: "<b>Chrome</b> में खोलें → मेनू ⋮ →", anb: "ऐप इंस्टॉल करें", pc: "कंप्यूटर", pcd: "Chrome · Edge → पता बार के दाईं ओर का इंस्टॉल आइकन",
  s2: "अपनी भाषा चुनें", s2d: "ऊपर <span class=k>🌐 हिन्दी ▾</span> दबाएँ, या पहली स्क्रीन पर चुनें। कोरियाई वैसी ही रहती है; अर्थ, सुझाव और मदद हिन्दी में बदलते हैं।",
  s3: "एक बार ऑडियो सेव करें", s3a: "पहली स्क्रीन → <span class=k>डाउनलोड</span> → <span class=k>सारा ऑडियो सेव करें</span> → सेव", s3b: "फिर बिना इंटरनेट के सुनें। Wi‑Fi इस्तेमाल करें।", s3c: "<b>आवाज़ नहीं?</b> साइलेंट मोड बंद करके आवाज़ बढ़ाएँ।",
  s4: "मेनू → समूह → पाठ चुनें", s4d: "<b>नए हैं?</b> पहले <b>학습안내</b> खोलें: Jey आपके लिए दिन-ब-दिन पढ़ाई का रास्ता बनाता है। या <b>한글발음</b> से शुरू करके <b>기초회화 → 인사·소개</b>। फ़ोन पर बगल में स्वाइप करें — अगला पाठ।",
  s5: "हर पाठ में 3 टैब", t1: "वाक्य", t1d: "शब्द, उदाहरण और बातचीत। सुनने के लिए 🔊 दबाएँ।", t2: "शब्द", t2d: "शब्द कार्ड: दबाकर सुनें, पलटकर अर्थ देखें।", t3: "क्विज़", t3d: "4 में से 1 चुनें। स्कोर देखें, फिर सिर्फ़ गलत वाले दोबारा करें।",
  s6: "नीचे की बटन पट्टी", b1: "<b>▶ पाठ</b> यह पाठ बजाता है; <b>▶▶ सभी</b> अगले पाठों पर जाता है।", b2: "<b>⚙</b> दोहराना 1–5 · ∞, गति, आवाज़, अर्थ की आवाज़, आवाज़ कमांड (“제이야!”), डिवाइस जोड़ें, अक्षर का आकार।", b3: "<b>🔍</b> शब्द और वाक्य खोजें, या अनुवाद करें।", b4: "<b>⌂</b> पहली स्क्रीन · <b>⌄</b> पट्टी छोटी करें।"},
 lo: {sub: "ແອັບຮຽນພາສາເກົາຫຼີຟຣີ ສຳລັບນັກສຶກສາຕ່າງປະເທດ ມະຫາວິທະຍາໄລຈອນຈູ.", lessons: "ບົດ", audio: "ສຽງພາສາເກົາຫຼີ", addr: "ທີ່ຢູ່", free: "ຟຣີ · ບໍ່ຕ້ອງລົງທະບຽນ · ໃຊ້ອອບລາຍໄດ້", scan: "ສະແກນເພື່ອເປີດ",
  s1: "ຕິດຕັ້ງໃນໂທລະສັບ", ip: "ເປີດໃນ <b>Safari</b> → ແບ່ງປັນ ⬆ →", ipb: "ເພີ່ມໃສ່ໜ້າຈໍຫຼັກ", an: "ເປີດໃນ <b>Chrome</b> → ເມນູ ⋮ →", anb: "ຕິດຕັ້ງແອັບ", pc: "ຄອມພິວເຕີ", pcd: "Chrome · Edge → ໄອຄອນຕິດຕັ້ງ ທາງຂວາຂອງແຖບທີ່ຢູ່",
  s2: "ເລືອກພາສາຂອງເຈົ້າ", s2d: "ແຕະ <span class=k>🌐 ລາວ ▾</span> ຢູ່ເທິງ, ຫຼື ເລືອກໃນໜ້າທຳອິດ. ພາສາເກົາຫຼີຄືເກົ່າ; ຄວາມໝາຍ, ຄຳແນະນຳ ແລະ ຄູ່ມື ປ່ຽນເປັນພາສາລາວ.",
  s3: "ບັນທຶກສຽງເທື່ອດຽວ", s3a: "ໜ້າທຳອິດ → <span class=k>ດາວໂຫຼດ</span> → <span class=k>ບັນທຶກສຽງທັງໝົດ</span> → ບັນທຶກ", s3b: "ຫຼັງຈາກນັ້ນຟັງໄດ້ໂດຍບໍ່ມີອິນເຕີເນັດ. ໃຊ້ Wi‑Fi.", s3c: "<b>ບໍ່ມີສຽງ?</b> ປິດໂໝດງຽບ ແລະ ເພີ່ມສຽງ.",
  s4: "ເລືອກເມນູ → ກຸ່ມ → ບົດ", s4d: "<b>ເລີ່ມໃໝ່ບໍ?</b> ເປີດ <b>학습안내</b> ກ່ອນ: Jey ຈະວາງເສັ້ນທາງການຮຽນໃຫ້ເຈົ້າແຕ່ລະມື້. ຫຼື ເລີ່ມ <b>한글발음</b> ແລ້ວ <b>기초회화 → 인사·소개</b>. ໃນໂທລະສັບ ປັດຂ້າງເພື່ອໄປບົດຕໍ່ໄປ.",
  s5: "ແຕ່ລະບົດມີ 3 ແຖບ", t1: "ປະໂຫຍກ", t1d: "ຄຳ, ຕົວຢ່າງ ແລະ ບົດສົນທະນາ. ແຕະ 🔊 ເພື່ອຟັງ.", t2: "ຄຳສັບ", t2d: "ບັດຄຳ: ແຕະເພື່ອຟັງ, ພິກເພື່ອເບິ່ງຄວາມໝາຍ.", t3: "ແບບທົດສອບ", t3d: "ເລືອກ 1 ໃນ 4. ເບິ່ງຄະແນນ ແລ້ວເຮັດຄືນສະເພາະຂໍ້ທີ່ຜິດ.",
  s6: "ແຖວປຸ່ມລຸ່ມ", b1: "<b>▶ ບົດ</b> ຫຼິ້ນບົດນີ້; <b>▶▶ ທັງໝົດ</b> ຫຼິ້ນຕໍ່ບົດຕໍ່ໄປ.", b2: "<b>⚙</b> ຫຼິ້ນຊ້ຳ 1–5 · ∞, ຄວາມໄວ, ລະດັບສຽງ, ສຽງຄວາມໝາຍ, ຄຳສັ່ງດ້ວຍສຽງ (“제이야!”), ເຊື່ອມອຸປະກອນ, ຂະໜາດຕົວໜັງສື.", b3: "<b>🔍</b> ຊອກຫາຄຳ ແລະ ປະໂຫຍກ, ຫຼື ແປ.", b4: "<b>⌂</b> ໜ້າທຳອິດ · <b>⌄</b> ຫຍໍ້ແຖວປຸ່ມ."},
};
const NEW = JSON.parse(fs.readFileSync(path.join(__dirname, "poster-new.json"), "utf8"));
const KO = {sub: "제이와 함께하는 한국어와 대학생활 · 유학생을 위한 무료 한국어 앱", s1: "앱 설치하기", s2: "설명 언어", s3: "음성 저장", s4: "메뉴 → 소그룹 → 묶음", s5: "문장 · 단어 · 퀴즈", s6: "아래 단추 줄", free: "무료 · 회원가입 없음 · 오프라인 사용"};
function html(l, n){
  const t = T[l], m = MENU[l] || MENU.en, crop = (f, h) => `<div class="shot" style="background-image:url(${img("img/help/" + f + ".jpg")});height:${h}px"></div>`;
  return `<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans:wght@400;700&family=Noto+Sans+KR:wght@400;500;700&family=Noto+Sans+Myanmar:wght@400;700&family=Noto+Sans+Bengali:wght@400;700&family=Noto+Sans+Devanagari:wght@400;700&family=Noto+Sans+Lao:wght@400;700&display=block"><style>
@font-face{font-family:K;src:local("Noto Sans CJK KR"),local("Noto Sans KR")}
*{box-sizing:border-box}body{margin:0;width:1240px;height:1754px;background:#EEF3F8;font-family:"Noto Sans","Noto Sans KR","Noto Sans CJK KR","Noto Sans Myanmar","Noto Sans Bengali","Noto Sans Devanagari","Noto Sans Lao",sans-serif;color:#13263A;padding:28px 46px 22px;display:flex;flex-direction:column;gap:12px}
body>*{flex-shrink:0}
.hd{position:relative;border-radius:30px;background:linear-gradient(120deg,#0B3E79,#0F5FAF 70%,#2A7BC8);color:#fff;padding:24px 36px 26px;min-height:270px;overflow:hidden}
.pill{display:inline-flex;align-items:center;gap:14px}.pill b{background:#fff;color:#0B3E79;border-radius:12px;padding:3px 16px;font-size:30px;letter-spacing:.02em}.pill span{font-size:21px;opacity:.95}
h1{font-size:62px;margin:10px 0 6px;letter-spacing:-.01em;line-height:1.1}
.sub{font-size:21px;margin:0;max-width:540px;line-height:1.35}.sub2{font-size:18px;opacity:.85;margin:4px 0 14px}
.chips{display:flex;gap:8px;flex-wrap:wrap;max-width:640px}.chip{background:rgba(255,255,255,.16);border:1px solid rgba(255,255,255,.35);border-radius:99px;padding:4px 14px;font-size:17px}
.fr{position:absolute;right:232px;top:70px;width:250px}
.qr{position:absolute;right:30px;top:52px;background:#fff;border-radius:22px;padding:14px 14px 10px;text-align:center;color:#0B3E79;font-weight:700;font-size:16px;line-height:1.3}.qr img{width:166px;height:166px;display:block}.qr small{display:block;font-weight:500;color:#456}
.addr{background:#fff;border:2px solid #0F5FAF;border-radius:20px;padding:12px 22px;display:flex;align-items:center;gap:16px}
.addr b{background:#0F5FAF;color:#fff;border-radius:10px;padding:4px 12px;font-size:19px}.addr .u{font:700 34px sans-serif;color:#0F5FAF}.addr small{margin-left:auto;text-align:right;color:#4A5B6C;font-size:15px;line-height:1.4}
.card{background:#fff;border-radius:24px;padding:12px 22px 14px;border-top:6px solid var(--c,#0F5FAF)}
.h{display:flex;align-items:center;gap:12px;margin-bottom:8px}.h .n{width:38px;height:38px;border-radius:50%;background:var(--c,#0F5FAF);color:#fff;display:grid;place-items:center;font-weight:700;font-size:21px;flex:none}.h h2{margin:0;font-size:27px}.h small{color:#5A6B7C;font-size:17px}
.g3{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}.box{background:#E8F1FA;border-radius:16px;padding:12px 16px;font-size:17px;line-height:1.45}.box b.t{display:block;color:#0F5FAF;font-size:19px;margin-bottom:2px}
.k{display:inline-block;border:2px solid #0F5FAF;color:#0F5FAF;border-radius:10px;padding:0 9px;font-weight:700;background:#fff;white-space:nowrap}
.two{display:grid;grid-template-columns:1fr 1fr;gap:16px}
p{margin:0 0 8px;font-size:17.5px;line-height:1.45}ul{margin:0;padding-left:20px;font-size:17.5px;line-height:1.5}li{margin-bottom:6px}
.langs{display:grid;grid-template-columns:repeat(5,1fr);gap:7px;margin-top:6px}.langs span{border:1.5px solid #C9D6E4;border-radius:12px;padding:4px 2px;text-align:center;font-weight:700;font-size:16px;line-height:1.2}.langs span small{display:block;font-weight:400;color:#6B7B8C;font-size:12.5px}.langs span.on{border-color:#0F5FAF;background:#E8F1FA;color:#0F5FAF}
.tabs{display:grid;grid-template-columns:repeat(7,1fr);gap:7px}.tabs span{background:#E8F1FA;border-radius:12px;padding:6px 4px;text-align:center;font-weight:700;font-size:18px;line-height:1.2}.tabs span i{font-style:normal;color:#0F5FAF;font-size:13px;margin-right:4px}.tabs span small{display:block;font-weight:400;color:#4A5B6C;font-size:13.5px}
.tip{font-size:17px;margin-top:10px}
.t3{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}.t3>div{background:#E8F1FA;border-radius:16px;overflow:hidden}.shot{background-size:100% auto;background-position:center -94px;border-bottom:1px solid #C9D6E4}.t3 b{display:block;color:#0F5FAF;font-size:19px;padding:8px 14px 0}.t3 p{padding:2px 14px 10px;font-size:15.5px;margin:0}
.dockrow{display:grid;grid-template-columns:330px 1fr;gap:18px;align-items:center}.dockrow img{width:330px;border-radius:14px;border:1px solid #D5DEE8}
body.tight p,body.tight ul,body.tight .box{font-size:15.5px;line-height:1.38}body.tight li{margin-bottom:3px}body.tight .t3 p{font-size:14.5px}body.tight{gap:8px}body.tight .card{padding:10px 20px 12px}body.tight .h{margin-bottom:6px}body.tight .h h2{font-size:25px}
.g4{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}.g4 .box{padding:10px 14px;font-size:15.5px;line-height:1.38}.g4 .box b.t{font-size:18px}.g4 .box b.t small{display:block;font-weight:500;color:#4A5B6C;font-size:13.5px}
body.tight2 .hd{min-height:226px;padding:18px 32px 18px}body.tight2 h1{font-size:52px;margin:6px 0 4px}body.tight2 .fr{width:210px;top:56px}body.tight2 .qr{top:36px}body.tight2 .dockrow{grid-template-columns:250px 1fr}body.tight2 .dockrow img{width:250px}body.tight2 .g4 .box{font-size:14.5px;line-height:1.32}body.tight2 .tip{font-size:15px;margin-top:6px}body.tight2 .langs span{padding:2px}body.tight2 .addr{padding:8px 20px}body.tight3 .c67{display:grid;grid-template-columns:1fr 1fr;gap:16px}body.tight3 .c67 .dockrow{display:block}body.tight3 .c67 .dockrow img{display:none}body.tight3 .g4{grid-template-columns:1fr 1fr;gap:8px}body.tight3 .g4 .box{padding:8px 12px}
.c67{display:flex;flex-direction:column;gap:12px}body.tight .c67{gap:8px}
.ft{display:flex;align-items:center;gap:14px;color:#4A5B6C;font-size:16px;margin-top:auto}.ft img{height:38px}.ft span{margin-left:auto}
</style>
<div class="hd"><div class="pill"><b>JeyCampus</b><span>Korean for JJ Campus Life</span></div><h1>한국어 배우기</h1><p class="sub">${t.sub}</p><p class="sub2">${KO.sub}</p>
<div class="chips"><span class="chip">${n.lessons} ${t.lessons} · 묶음</span><span class="chip">🔊 ${t.audio} · 한국어 음성</span><span class="chip">🌐 10</span></div>
<img class="fr" src="${img("img/jey/friends-d.webp")}"><div class="qr"><img src="${img("img/jju/qr.png")}">${t.scan}<small>스캔해서 열기</small></div></div>
<div class="addr"><b>${t.addr} 주소</b><span class="u">jeycampus.pages.dev</span><small>${t.free}<br>${KO.free}</small></div>
<div class="card"><div class="h"><span class="n">1</span><h2>${t.s1}</h2><small>${KO.s1}</small></div><div class="g3">
 <div class="box"><b class="t">iPhone · iPad</b>${t.ip} <span class="k">${t.ipb}</span></div><div class="box"><b class="t">Android</b>${t.an} <span class="k">${t.anb}</span></div><div class="box"><b class="t">${t.pc}</b>${t.pcd}</div></div></div>
<div class="two"><div class="card" style="--c:#1F8A5B"><div class="h"><span class="n">2</span><h2>${t.s2}</h2><small>${KO.s2}</small></div><p>${t.s2d}</p>
 <div class="langs">${LANGS.map(x => `<span${x[0] === l ? ' class="on"' : ""}>${x[1]}<small>${x[2]}</small></span>`).join("")}</div></div>
 <div class="card" style="--c:#E0A21B"><div class="h"><span class="n">3</span><h2>${t.s3}</h2><small>${KO.s3}</small></div><ul><li>${t.s3a}</li><li>${t.s3b}</li><li>${t.s3c}</li></ul></div></div>
<div class="card"><div class="h"><span class="n">4</span><h2>${t.s4}</h2><small>${KO.s4}</small></div><div class="tabs">${TABS.map(([c, k], i) => `<span><i>${i + 1}</i>${k}${c === "TP" ? "" : `<small>${c === "GD" ? GD[l] : c === "GM" ? NEW[l].gm : m[c] || ""}</small>`}</span>`).join("")}</div><p class="tip">${t.s4d}</p></div>
<div class="card"><div class="h"><span class="n">5</span><h2>${t.s5}</h2><small>${KO.s5}</small></div><div class="t3">
 <div>${crop("sentences", n.sh)}<b>${t.t1} 문장</b><p>${t.t1d}</p></div><div>${crop("cards", n.sh)}<b>${t.t2} 단어</b><p>${t.t2d}</p></div><div>${crop("quiz", n.sh)}<b>${t.t3} 퀴즈</b><p>${t.t3d}</p></div></div></div>
<div class="c67"><div class="card" style="--c:#E0A21B"><div class="h"><span class="n">6</span><h2>${t.s6}</h2><small>${KO.s6}</small></div><div class="dockrow"><img src="${img("img/help/dock.jpg")}"><ul><li>${t.b1}</li><li>${t.b2}</li><li>${t.b3}</li><li>${t.b4}</li></ul></div></div>
<div class="card" style="--c:#1F8A5B"><div class="h"><span class="n">7</span><h2>${NEW[l].s7}</h2><small>매일 조금씩</small></div><div class="g4">${[["📅", "HP-B-07", "오늘 할 일", "d1"], ["🏆", "HP-B-08", "게임마당", "d2"], ["🎙", "HP-B-09", "녹음 비교", "d3"], ["✨", "HP-B-10", "AI에게 묻기", "d4"]].map(([e, c, k, d]) => `<div class="box"><b class="t">${e} ${NEW[l].t[c]}<small>${k}</small></b>${NEW[l][d]}</div>`).join("")}</div></div></div>
<div class="ft"><img src="${img("img/jju/logo_en_t.png")}"><span>JeyCampus v1.194.0 · 한국어 배우기 · jeycampus.pages.dev</span></div>`; }
(async () => {
  const want = process.argv.slice(2), n = {lessons: process.env.LESSONS || "532"};
  const b = await chromium.launch(), p = await b.newPage({viewport: {width: 1240, height: 1754}});
  for (const [l] of LANGS){ if (want.length && !want.includes(l)) continue;
    let over = 0; n.sh = 170;
    for (let i = 0; i < 7; i++){
      await p.setContent(html(l, n), {waitUntil: "networkidle"}); await p.waitForTimeout(500); await p.evaluate(() => document.fonts.ready);
      if (i > 1) await p.evaluate(() => document.body.classList.add("tight")); if (i > 2) await p.evaluate(() => document.body.classList.add("tight2")); if (i > 4) await p.evaluate(() => document.body.classList.add("tight3"));
      over = await p.evaluate(() => [...document.body.children].reduce((m, e) => Math.max(m, e.getBoundingClientRect().bottom), 0) + 22 - 1754);
      if (over <= 0) break; n.sh = Math.max(96, n.sh - Math.ceil(over)); }
    if (over > 0) console.log(l, "TOO TALL by", over);
    const png = await p.screenshot({type: "png"}); fs.writeFileSync("/tmp/poster-" + l + ".png", png); console.log(l); }
  await b.close();
})();
