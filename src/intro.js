/* JeyCampus intro page (v1.25, RYU 2026-11-27; design from the approved mockup, project folder kor-app-en/mockup/intro/).
   Shown when the app opens without a lesson link, once per visit. Language and playback choices are written straight into
   the app's saved state (window.JC.S, from src/app.js), so the next visit opens with them and lessons change them as before. */
(function(){
"use strict";
const JC = window.JC; if (!JC) return;
const S = JC.S, URL_APP = "jeycampus.pages.dev";
const MENUS = [["K2","안녕","기초회화"],["K1","가나","한글발음"],["K6","은는","문장규칙"],["K7","단어","단어공부"],["LS","듣기","듣기연습"],["TP","TOPIK","TOPIK"],["K4","학교","대학 생활"],["K5","알바","아르바이트"],["K3","회사","직장생활"],["KR","한국","대한민국"],["HP","?","도움말"]];
const LEARN = 6;
const T = {
en:{hello:"Welcome to Jeonju University",h1:"Your Korean starts here, on JeyCampus.",lead:"Learn conversation, Hangeul, grammar, vocabulary, listening and TOPIK with Jey, plus everything you need for university life, part-time jobs and working life.",
 st:["Words","Sentences","Learners","Languages"],s1:"Choose your language",s1n:"Korean stays Korean. Meanings, tips and help are shown in your language.",
 s2:"Set up how you listen",s2n:"You can change these any time inside a lesson.",pass:"My learning setup",rep:"Repeat each line",spd:"Speed",vol:"Volume",voice:"Hear meanings in English",voiceN:"Korean, then your language, then Korean again.",
 theme:"Theme",th:["Auto","Light","Dark"],fz:"Text size",sample:"Hello. I'm Jey.",listen:"Listen to a sample",start:"Start learning Korean",how:"How to use",inside:"What's inside",learn:"Learn Korean",live:"Life in Korea",
 mn:{K2:"Basic Conversation",K1:"Hangeul",K6:"Grammar",K7:"Vocabulary",LS:"Listening Practice",TP:"TOPIK",K4:"University Life",K5:"Part-time Jobs",K3:"Working Life",KR:"About Korea",JB:"Life in Jeonbuk",HP:"Help"},
 it:"Put JeyCampus on your home screen",itn:"It works like an app: full screen, and it keeps working offline once the audio is saved. No app store needed.",det:"Looks like you're using",other:"Other devices",
 dlt:"Downloads",dla:"Install the app",dlad:"Opens full screen, like any app.",inst:"Install",insd:"Installed",seehow:"See how",dlv:"Save all audio",dlvd:"Korean voice + {L} voice, for use without internet. Use Wi‑Fi.",save:"Save",dlp:"Poster to share",dlpd:"Tell your friends about JeyCampus.",dl:"Download",
 qr:"Open on your phone",qrd:"Scan with your phone camera.",copy:"Copy",copied:"Address copied",foot:"Free for every Jeonju University student.",vname:"English",
 steps:{ios:["Open this page in Safari.","Tap the Share button {share} at the bottom.","Scroll down and tap “Add to Home Screen”.","Tap “Add”. Jey is now on your home screen."],
  android:["Tap “Install” below.","Don't see it? Open Chrome's {dots} menu and choose “Install app”.","Tap “Install”, then open JeyCampus from your home screen."],
  ipad:["Open this page in Safari.","Tap the Share button {share} at the top right.","Tap “Add to Home Screen”, then “Add”."],
  chrome:["In Chrome or Edge, click the install icon {inst} at the right end of the address bar.","Click “Install”. JeyCampus opens in its own window with a desktop shortcut."],
  safari:["In Safari on a Mac, open the File menu.","Choose “Add to Dock”, then “Add”."]}},
zh:{hello:"欢迎来到全州大学",h1:"你的韩语，从 JeyCampus 开始。",lead:"和 Jey 一起学习会话、韩文、语法、词汇、听力和 TOPIK，还有大学生活、打工和职场生活所需要的一切。",
 st:["单词","句子","学习者","语言"],s1:"选择你的语言",s1n:"韩语保持韩语。意思、提示和帮助用你的语言显示。",
 s2:"设置听的方式",s2n:"在课程中随时可以更改。",pass:"我的学习设置",rep:"每句重复",spd:"速度",vol:"音量",voice:"用中文听意思",voiceN:"先韩语，再你的语言，然后再韩语。",
 theme:"主题",th:["自动","浅色","深色"],fz:"字体大小",sample:"你好。我是 Jey。",listen:"听示例",start:"开始学习韩语",how:"使用方法",inside:"内容",learn:"学习韩语",live:"在韩国生活",
 mn:{K2:"基础会话",K1:"韩文",K6:"语法",K7:"词汇",LS:"听力练习",TP:"TOPIK",K4:"大学生活",K5:"打工",K3:"职场生活",KR:"关于韩国",JB:"全北生活",HP:"帮助"},
 it:"把 JeyCampus 添加到主屏幕",itn:"用起来像应用一样：全屏显示，保存音频后没有网络也能用。不需要应用商店。",det:"你好像在使用",other:"其他设备",
 dlt:"下载",dla:"安装应用",dlad:"像普通应用一样全屏打开。",inst:"安装",insd:"已安装",seehow:"查看方法",dlv:"保存全部音频",dlvd:"韩语语音 + {L}语音，没有网络也能用。请使用 Wi‑Fi。",save:"保存",dlp:"分享海报",dlpd:"告诉朋友们 JeyCampus。",dl:"下载",
 qr:"在手机上打开",qrd:"用手机相机扫描。",copy:"复制",copied:"地址已复制",foot:"全州大学所有学生免费使用。",vname:"中文",
 steps:{ios:["用 Safari 打开这个页面。","点底部的分享按钮 {share}。","向下滑动，点“添加到主屏幕”。","点“添加”。Jey 已经在你的主屏幕上了。"],
  android:["点下面的“安装”。","没看到? 打开 Chrome 的 {dots} 菜单，选择“安装应用”。","点“安装”，然后从主屏幕打开 JeyCampus。"],
  ipad:["用 Safari 打开这个页面。","点右上角的分享按钮 {share}。","点“添加到主屏幕”，再点“添加”。"],
  chrome:["在 Chrome 或 Edge 中，点地址栏右端的安装图标 {inst}。","点“安装”。JeyCampus 会在单独的窗口中打开，并在桌面上创建快捷方式。"],
  safari:["在 Mac 的 Safari 中，打开“文件”菜单。","选择“添加到程序坞”，再点“添加”。"]}},
uz:{hello:"Chonju universitetiga xush kelibsiz",h1:"Koreys tilingiz shu yerda, JeyCampusda boshlanadi.",lead:"Jey bilan suhbat, Hangeul, grammatika, lugʻat, tinglash va TOPIKni oʻrganing, shuningdek universitet hayoti, qoʻshimcha ish va ish hayoti uchun kerak boʻlgan hamma narsani.",
 st:["Soʻz","Gap","Oʻquvchi","Til"],s1:"Tilingizni tanlang",s1n:"Koreyscha koreyscha qoladi. Maʼno, maslahat va yordam sizning tilingizda koʻrsatiladi.",
 s2:"Tinglash usulini sozlang",s2n:"Darsda istalgan vaqtda oʻzgartirish mumkin.",pass:"Mening oʻqish sozlamalarim",rep:"Har bir gapni takrorlash",spd:"Tezlik",vol:"Ovoz balandligi",voice:"Maʼnosini oʻzbekcha tinglash",voiceN:"Koreyscha, keyin sizning tilingiz, keyin yana koreyscha.",
 theme:"Mavzu",th:["Avto","Yorugʻ","Qorongʻi"],fz:"Matn oʻlchami",sample:"Salom. Men Jeyman.",listen:"Namunani tinglash",start:"Koreys tilini oʻrganishni boshlash",how:"Qanday ishlaydi",inside:"Ichida nima bor",learn:"Koreys tilini oʻrganish",live:"Koreyada yashash",
 mn:{K2:"Asosiy suhbat",K1:"Hangeul",K6:"Grammatika",K7:"Lugʻat",LS:"Tinglash mashqi",TP:"TOPIK",K4:"Universitet hayoti",K5:"Qoʻshimcha ish",K3:"Ish hayoti",KR:"Koreya haqida",JB:"Chonbukdagi hayot",HP:"Yordam"},
 it:"JeyCampusni bosh ekranga qoʻshing",itn:"Ilova kabi ishlaydi: toʻliq ekran, audioni saqlaganingizdan keyin internetsiz ham ishlaydi. Ilovalar doʻkoni kerak emas.",det:"Siz foydalanayotganga oʻxshaysiz",other:"Boshqa qurilmalar",
 dlt:"Yuklab olish",dla:"Ilovani oʻrnatish",dlad:"Oddiy ilova kabi toʻliq ekranda ochiladi.",inst:"Oʻrnatish",insd:"Oʻrnatilgan",seehow:"Qanday qilishni koʻrish",dlv:"Barcha audioni saqlash",dlvd:"Koreyscha ovoz + {L} ovoz, internetsiz ham ishlaydi. Wi‑Fi dan foydalaning.",save:"Saqlash",dlp:"Plakatni ulashish",dlpd:"Doʻstlaringizga JeyCampus haqida ayting.",dl:"Yuklab olish",
 qr:"Telefonda ochish",qrd:"Telefon kamerasi bilan skanerlang.",copy:"Nusxa olish",copied:"Manzil nusxalandi",foot:"Chonju universitetining barcha talabalari uchun bepul.",vname:"oʻzbekcha",
 steps:{ios:["Bu sahifani Safarida oching.","Pastdagi ulashish tugmasini {share} bosing.","Pastga suring va “Bosh ekranga qoʻshish” ni bosing.","“Qoʻshish” ni bosing. Jey endi bosh ekraningizda."],
  android:["Pastdagi “Oʻrnatish” ni bosing.","Koʻrinmayaptimi? Chrome’ning {dots} menyusini ochib, “Ilovani oʻrnatish” ni tanlang.","“Oʻrnatish” ni bosing, keyin JeyCampusni bosh ekrandan oching."],
  ipad:["Bu sahifani Safarida oching.","Yuqori oʻngdagi ulashish tugmasini {share} bosing.","“Bosh ekranga qoʻshish” ni, keyin “Qoʻshish” ni bosing."],
  chrome:["Chrome yoki Edge’da manzil satrining oʻng chetidagi oʻrnatish belgisini {inst} bosing.","“Oʻrnatish” ni bosing. JeyCampus alohida oynada ochiladi va ish stolida yorliq yaratiladi."],
  safari:["Mac’dagi Safarida “Fayl” menyusini oching.","“Dockka qoʻshish” ni tanlang, keyin “Qoʻshish” ni bosing."]}},
bn:{hello:"জনজু বিশ্ববিদ্যালয়ে স্বাগতম",h1:"আপনার কোরিয়ান শুরু হয় এখানেই, JeyCampus-এ।",lead:"Jey-এর সঙ্গে কথোপকথন, হাঙ্গুল, ব্যাকরণ, শব্দভান্ডার, শোনা ও TOPIK শিখুন, সঙ্গে বিশ্ববিদ্যালয় জীবন, পার্ট-টাইম কাজ আর কর্মজীবনে যা যা দরকার।",
 st:["শব্দ","বাক্য","শিক্ষার্থী","ভাষা"],s1:"আপনার ভাষা বেছে নিন",s1n:"কোরিয়ান কোরিয়ানই থাকবে। অর্থ, টিপস ও সাহায্য আপনার ভাষায় দেখানো হবে।",
 s2:"শোনার ধরন ঠিক করুন",s2n:"পাঠের মধ্যে যেকোনো সময় বদলাতে পারবেন।",pass:"আমার শেখার সেটিংস",rep:"প্রতিটি বাক্য পুনরাবৃত্তি",spd:"গতি",vol:"শব্দের মাত্রা",voice:"অর্থ বাংলায় শুনুন",voiceN:"কোরিয়ান, তারপর আপনার ভাষা, তারপর আবার কোরিয়ান।",
 theme:"থিম",th:["স্বয়ংক্রিয়","উজ্জ্বল","অন্ধকার"],fz:"লেখার আকার",sample:"হ্যালো। আমি Jey।",listen:"নমুনা শুনুন",start:"কোরিয়ান শেখা শুরু করুন",how:"কীভাবে কাজ করে",inside:"ভেতরে কী আছে",learn:"কোরিয়ান শেখা",live:"কোরিয়ায় জীবন",
 mn:{K2:"প্রাথমিক কথোপকথন",K1:"হাঙ্গুল",K6:"ব্যাকরণ",K7:"শব্দভান্ডার",LS:"শোনার অনুশীলন",TP:"TOPIK",K4:"বিশ্ববিদ্যালয় জীবন",K5:"পার্ট-টাইম কাজ",K3:"কর্মজীবন",KR:"কোরিয়া পরিচিতি",JB:"জনবুকের জীবন",HP:"সাহায্য"},
 it:"JeyCampus হোম স্ক্রিনে যোগ করুন",itn:"অ্যাপের মতোই চলে: পুরো স্ক্রিনে খোলে, আর অডিও সংরক্ষণের পর ইন্টারনেট ছাড়াও চলে। কোনো অ্যাপ স্টোর লাগে না।",det:"মনে হচ্ছে আপনি ব্যবহার করছেন",other:"অন্য ডিভাইস",
 dlt:"ডাউনলোড",dla:"অ্যাপ ইনস্টল করুন",dlad:"সাধারণ অ্যাপের মতো পুরো স্ক্রিনে খোলে।",inst:"ইনস্টল",insd:"ইনস্টল হয়েছে",seehow:"কীভাবে করবেন দেখুন",dlv:"সব অডিও সংরক্ষণ করুন",dlvd:"কোরিয়ান কণ্ঠ + {L} কণ্ঠ, ইন্টারনেট ছাড়াও চলে। Wi‑Fi ব্যবহার করুন।",save:"সংরক্ষণ",dlp:"শেয়ার করার পোস্টার",dlpd:"বন্ধুদের JeyCampus-এর কথা বলুন।",dl:"ডাউনলোড",
 qr:"ফোনে খুলুন",qrd:"ফোনের ক্যামেরা দিয়ে স্ক্যান করুন।",copy:"কপি",copied:"ঠিকানা কপি হয়েছে",foot:"জনজু বিশ্ববিদ্যালয়ের সব শিক্ষার্থীর জন্য বিনামূল্যে।",vname:"বাংলা",
 steps:{ios:["এই পৃষ্ঠাটি Safari-তে খুলুন।","নিচের শেয়ার বোতাম {share} চাপুন।","নিচে স্ক্রল করে “হোম স্ক্রিনে যোগ করুন” চাপুন।","“যোগ করুন” চাপুন। Jey এখন আপনার হোম স্ক্রিনে।"],
  android:["নিচের “ইনস্টল” চাপুন।","দেখতে পাচ্ছেন না? Chrome-এর {dots} মেনু খুলে “অ্যাপ ইনস্টল করুন” বেছে নিন।","“ইনস্টল” চাপুন, তারপর হোম স্ক্রিন থেকে JeyCampus খুলুন।"],
  ipad:["এই পৃষ্ঠাটি Safari-তে খুলুন।","উপরে ডানদিকের শেয়ার বোতাম {share} চাপুন।","“হোম স্ক্রিনে যোগ করুন”, তারপর “যোগ করুন” চাপুন।"],
  chrome:["Chrome বা Edge-এ ঠিকানা বারের ডান প্রান্তের ইনস্টল চিহ্ন {inst} চাপুন।","“ইনস্টল” চাপুন। JeyCampus আলাদা উইন্ডোতে খুলবে এবং ডেস্কটপে শর্টকাট তৈরি হবে।"],
  safari:["Mac-এর Safari-তে “File” মেনু খুলুন।","“Add to Dock” বেছে নিন, তারপর “Add” চাপুন।"]}},
vi:{hello:"Chào mừng đến Đại học Jeonju",h1:"Tiếng Hàn của bạn bắt đầu từ đây, tại JeyCampus.",lead:"Học hội thoại, Hangeul, ngữ pháp, từ vựng, luyện nghe và TOPIK cùng Jey, cùng mọi điều cần cho đời sống đại học, việc làm thêm và đời sống công sở.",
 st:["Từ","Câu","Người học","Ngôn ngữ"],s1:"Chọn ngôn ngữ",s1n:"Tiếng Hàn giữ nguyên. Nghĩa, mẹo và hướng dẫn hiện bằng ngôn ngữ của bạn.",
 s2:"Cài đặt cách nghe",s2n:"Bạn có thể đổi bất cứ lúc nào trong bài học.",pass:"Cài đặt học của tôi",rep:"Lặp lại mỗi câu",spd:"Tốc độ",vol:"Âm lượng",voice:"Nghe nghĩa bằng tiếng Việt",voiceN:"Tiếng Hàn, rồi tiếng của bạn, rồi lại tiếng Hàn.",
 theme:"Giao diện",th:["Tự động","Sáng","Tối"],fz:"Cỡ chữ",sample:"Xin chào. Mình là Jey.",listen:"Nghe thử",start:"Bắt đầu học tiếng Hàn",how:"Cách dùng",inside:"Có gì bên trong",learn:"Học tiếng Hàn",live:"Cuộc sống ở Hàn",
 mn:{K2:"Hội thoại cơ bản",K1:"Chữ Hangeul",K6:"Ngữ pháp",K7:"Từ vựng",LS:"Luyện nghe",TP:"TOPIK",K4:"Đời sống đại học",K5:"Việc làm thêm",K3:"Đời sống công sở",KR:"Về Hàn Quốc",JB:"Đời sống Jeonbuk",HP:"Hướng dẫn"},
 it:"Thêm JeyCampus vào màn hình chính",itn:"Dùng như một ứng dụng: mở toàn màn hình và vẫn chạy khi không có mạng sau khi lưu âm thanh. Không cần kho ứng dụng.",det:"Có vẻ bạn đang dùng",other:"Thiết bị khác",
 dlt:"Tải về",dla:"Cài ứng dụng",dlad:"Mở toàn màn hình như ứng dụng.",inst:"Cài đặt",insd:"Đã cài",seehow:"Xem cách làm",dlv:"Lưu toàn bộ âm thanh",dlvd:"Giọng Hàn + giọng {L}, dùng khi không có mạng. Hãy dùng Wi‑Fi.",save:"Lưu",dlp:"Áp phích để chia sẻ",dlpd:"Giới thiệu JeyCampus cho bạn bè.",dl:"Tải về",
 qr:"Mở trên điện thoại",qrd:"Quét bằng camera điện thoại.",copy:"Sao chép",copied:"Đã sao chép địa chỉ",foot:"Miễn phí cho mọi sinh viên Đại học Jeonju.",vname:"tiếng Việt",
 steps:{ios:["Mở trang này bằng Safari.","Chạm nút Chia sẻ {share} ở phía dưới.","Kéo xuống và chọn “Thêm vào MH chính”.","Chạm “Thêm”. Jey đã có trên màn hình chính."],
  android:["Chạm “Cài đặt” bên dưới.","Không thấy? Mở menu {dots} của Chrome và chọn “Cài đặt ứng dụng”.","Chạm “Cài đặt”, rồi mở JeyCampus từ màn hình chính."],
  ipad:["Mở trang này bằng Safari.","Chạm nút Chia sẻ {share} ở góc trên bên phải.","Chọn “Thêm vào MH chính”, rồi “Thêm”."],
  chrome:["Trên Chrome hoặc Edge, bấm biểu tượng cài đặt {inst} ở cuối thanh địa chỉ.","Bấm “Cài đặt”. JeyCampus mở trong cửa sổ riêng và có lối tắt trên màn hình."],
  safari:["Trên Safari của máy Mac, mở menu Tệp.","Chọn “Thêm vào Dock”, rồi “Thêm”."]}},
ne:{hello:"जोन्जु विश्वविद्यालयमा स्वागत छ",h1:"तपाईंको कोरियाली यहीँ, JeyCampus बाटै सुरु हुन्छ।",lead:"जेसँग कुराकानी, हाङ्गुल, व्याकरण, शब्दावली, सुन्ने अभ्यास र TOPIK सिक्नुहोस्, साथै विश्वविद्यालय जीवन, अंशकालीन काम र कार्यजीवनका लागि चाहिने सबै कुरा।",
 st:["शब्द","वाक्य","सिकारु","भाषा"],s1:"भाषा छान्नुहोस्",s1n:"कोरियाली कोरियालीमै रहन्छ। अर्थ, सुझाव र सहायता तपाईंको भाषामा देखिन्छ।",
 s2:"सुन्ने तरिका मिलाउनुहोस्",s2n:"यी कुरा पाठभित्र जुनसुकै बेला बदल्न सकिन्छ।",pass:"मेरो सिकाइ सेटिङ",rep:"हरेक वाक्य दोहोर्याउने",spd:"गति",vol:"आवाज",voice:"अर्थ नेपालीमा सुन्ने",voiceN:"पहिले कोरियाली, त्यसपछि तपाईंको भाषा, फेरि कोरियाली।",
 theme:"थिम",th:["स्वचालित","उज्यालो","अँध्यारो"],fz:"अक्षरको आकार",sample:"नमस्ते। म जे हुँ।",listen:"नमुना सुन्नुहोस्",start:"कोरियाली सिक्न सुरु गर्नुहोस्",how:"कसरी प्रयोग गर्ने",inside:"भित्र के छ",learn:"कोरियाली सिक्नुहोस्",live:"कोरियामा जीवन",
 mn:{K2:"आधारभूत कुराकानी",K1:"हाङ्गुल",K6:"व्याकरण",K7:"शब्दावली",LS:"सुन्ने अभ्यास",TP:"TOPIK",K4:"विश्वविद्यालय जीवन",K5:"अंशकालीन काम",K3:"कार्यजीवन",KR:"कोरियाको परिचय",JB:"जेओनबुकको जीवन",HP:"सहायता"},
 it:"JeyCampus लाई होम स्क्रिनमा राख्नुहोस्",itn:"यो एप जस्तै चल्छ: पूरा स्क्रिनमा खुल्छ, अडियो सेभ गरेपछि इन्टरनेट बिना पनि चल्छ। एप स्टोर चाहिँदैन।",det:"तपाईं यो प्रयोग गर्दै हुनुहुन्छ जस्तो छ",other:"अरू उपकरण",
 dlt:"डाउनलोड",dla:"एप इन्स्टल",dlad:"अरू एपजस्तै पूरा स्क्रिनमा खुल्छ।",inst:"इन्स्टल",insd:"इन्स्टल भयो",seehow:"तरिका हेर्नुहोस्",dlv:"सबै अडियो सेभ गर्नुहोस्",dlvd:"कोरियाली आवाज + {L} आवाज, इन्टरनेट बिना प्रयोगका लागि। Wi‑Fi प्रयोग गर्नुहोस्।",save:"सेभ",dlp:"बाँड्ने पोस्टर",dlpd:"साथीहरूलाई JeyCampus बारे बताउनुहोस्।",dl:"डाउनलोड",
 qr:"फोनमा खोल्नुहोस्",qrd:"फोनको क्यामेराले स्क्यान गर्नुहोस्।",copy:"कपी",copied:"ठेगाना कपी भयो",foot:"जोन्जु विश्वविद्यालयका सबै विद्यार्थीका लागि निःशुल्क।",vname:"नेपाली",
 steps:{ios:["यो पेज Safari मा खोल्नुहोस्।","तल रहेको Share बटन {share} थिच्नुहोस्।","तल सरेर “Add to Home Screen” छान्नुहोस्।","“Add” थिच्नुहोस्। अब जे तपाईंको होम स्क्रिनमा छ।"],
  android:["तलको “इन्स्टल” थिच्नुहोस्।","देखिएन? Chrome को {dots} मेनु खोलेर “Install app” छान्नुहोस्।","“Install” थिच्नुहोस्, अनि होम स्क्रिनबाट JeyCampus खोल्नुहोस्।"],
  ipad:["यो पेज Safari मा खोल्नुहोस्।","माथि दायाँको Share बटन {share} थिच्नुहोस्।","“Add to Home Screen” छानेर “Add” थिच्नुहोस्।"],
  chrome:["Chrome वा Edge मा, ठेगाना पट्टीको दायाँ छेउको इन्स्टल आइकन {inst} क्लिक गर्नुहोस्।","“Install” क्लिक गर्नुहोस्। JeyCampus आफ्नै विन्डोमा खुल्छ र डेस्कटपमा सर्टकट बन्छ।"],
  safari:["Mac को Safari मा File मेनु खोल्नुहोस्।","“Add to Dock” छानेर “Add” थिच्नुहोस्।"]}},
mn:{hello:"Жонжү их сургуульд тавтай морил",h1:"Таны солонгос хэл эндээс, JeyCampus-аас эхэлнэ.",lead:"Jey-тэй хамт яриа, хангыль, дүрэм, үгсийн сан, сонсох дадлага, TOPIK-ийг сурч, их сургуулийн амьдрал, цагийн ажил, ажлын амьдралд хэрэгтэй бүхнийг мэдээрэй.",
 st:["Үг","Өгүүлбэр","Суралцагч","Хэл"],s1:"Хэлээ сонгоно уу",s1n:"Солонгос хэл солонгосоороо үлдэнэ. Утга, зөвлөгөө, тусламж таны хэлээр харагдана.",
 s2:"Сонсох тохиргоогоо хийнэ үү",s2n:"Эдгээрийг хичээл дотроос хүссэн үедээ өөрчилж болно.",pass:"Миний сурах тохиргоо",rep:"Мөр бүрийг давтах",spd:"Хурд",vol:"Дууны түвшин",voice:"Утгыг монголоор сонсох",voiceN:"Солонгосоор, дараа нь таны хэлээр, дахиад солонгосоор.",
 theme:"Өнгө",th:["Автомат","Цайвар","Бараан"],fz:"Үсгийн хэмжээ",sample:"Сайн байна уу. Би Jey байна.",listen:"Жишээ сонсох",start:"Солонгос хэл сурч эхлэх",how:"Хэрхэн ашиглах",inside:"Юу байгаа вэ",learn:"Солонгос хэл сурах",live:"Солонгос дахь амьдрал",
 mn:{K2:"Үндсэн яриа",K1:"Хангыль",K6:"Дүрэм",K7:"Үгсийн сан",LS:"Сонсох дадлага",TP:"TOPIK",K4:"Их сургуулийн амьдрал",K5:"Цагийн ажил",K3:"Ажлын амьдрал",KR:"Солонгосын тухай",JB:"Жонбукийн амьдрал",HP:"Тусламж"},
 it:"JeyCampus-ийг нүүр дэлгэцдээ нэмээрэй",itn:"Апп шиг ажиллана: бүтэн дэлгэцээр нээгдэж, дуугаа хадгалсны дараа интернэтгүй ч ажиллана. Апп дэлгүүр хэрэггүй.",det:"Таны ашиглаж буй төхөөрөмж",other:"Бусад төхөөрөмж",
 dlt:"Татах",dla:"Аппыг суулгах",dlad:"Бусад апп шиг бүтэн дэлгэцээр нээгдэнэ.",inst:"Суулгах",insd:"Суулгасан",seehow:"Заавар харах",dlv:"Бүх дууг хадгалах",dlvd:"Солонгос дуу + {L} дуу, интернэтгүй ашиглахад. Wi‑Fi ашиглана уу.",save:"Хадгалах",dlp:"Хуваалцах зурагт хуудас",dlpd:"Найзууддаа JeyCampus-ийн тухай хэлээрэй.",dl:"Татах",
 qr:"Утсаараа нээх",qrd:"Утасныхаа камераар уншуулна уу.",copy:"Хуулах",copied:"Хаяг хуулагдлаа",foot:"Жонжү их сургуулийн бүх оюутанд үнэгүй.",vname:"Монгол",
 steps:{ios:["Энэ хуудсыг Safari-д нээнэ үү.","Доор байгаа Share товч {share}-ийг дарна уу.","Доош гүйлгээд “Add to Home Screen”-ийг сонгоно уу.","“Add” дарна уу. Jey одоо таны нүүр дэлгэц дээр байна."],
  android:["Доорх “Суулгах”-ыг дарна уу.","Харагдахгүй байна уу? Chrome-ын {dots} цэсийг нээж “Install app”-ийг сонгоно уу.","“Install” дараад нүүр дэлгэцээсээ JeyCampus-ийг нээнэ үү."],
  ipad:["Энэ хуудсыг Safari-д нээнэ үү.","Баруун дээд талын Share товч {share}-ийг дарна уу.","“Add to Home Screen”-ийг сонгоод “Add” дарна уу."],
  chrome:["Chrome эсвэл Edge-д хаягийн мөрийн баруун захын суулгах дүрс {inst}-ийг дарна уу.","“Install” дарна уу. JeyCampus өөрийн цонхонд нээгдэж, ширээний товчлол үүснэ."],
  safari:["Mac-ийн Safari-д File цэсийг нээнэ үү.","“Add to Dock”-ийг сонгоод “Add” дарна уу."]}},
hi:{hello:"जोंजू विश्वविद्यालय में आपका स्वागत है",h1:"आपकी कोरियाई यहीं से, JeyCampus पर शुरू होती है।",lead:"Jey के साथ बातचीत, हांगुल, व्याकरण, शब्दावली, सुनने का अभ्यास और TOPIK सीखें, साथ ही विश्वविद्यालय जीवन, पार्ट-टाइम काम और कामकाजी जीवन के लिए ज़रूरी सब कुछ।",
  st:["शब्द","वाक्य","छात्र","भाषाएँ"],s1:"अपनी भाषा चुनें",s1n:"कोरियाई कोरियाई में ही रहती है। अर्थ, सुझाव और मदद आपकी भाषा में दिखते हैं।",
  s2:"सुनने का तरीका सेट करें",s2n:"इन्हें पाठ के अंदर कभी भी बदल सकते हैं।",pass:"मेरी पढ़ाई की सेटिंग",rep:"हर वाक्य दोहराएँ",spd:"गति",vol:"आवाज़",voice:"अर्थ हिन्दी में सुनें",voiceN:"पहले कोरियाई, फिर आपकी भाषा, फिर कोरियाई।",
  theme:"थीम",th:["स्वचालित","हल्का","गहरा"],fz:"अक्षरों का आकार",sample:"नमस्ते। मैं Jey हूँ।",listen:"नमूना सुनें",start:"कोरियाई सीखना शुरू करें",how:"इस्तेमाल कैसे करें",inside:"अंदर क्या है",learn:"कोरियाई सीखें",live:"कोरिया में जीवन",
  mn:{K2:"बुनियादी बातचीत",K1:"हांगुल",K6:"व्याकरण",K7:"शब्दावली",LS:"सुनने का अभ्यास",TP:"TOPIK",K4:"विश्वविद्यालय जीवन",K5:"पार्ट-टाइम काम",K3:"कामकाजी जीवन",KR:"कोरिया के बारे में",JB:"जॉनबुक में जीवन",HP:"मदद"},
  it:"JeyCampus को होम स्क्रीन पर रखें",itn:"यह ऐप की तरह चलता है: पूरी स्क्रीन पर खुलता है, और ऑडियो सेव करने के बाद इंटरनेट के बिना भी चलता है। ऐप स्टोर की ज़रूरत नहीं।",det:"लगता है आप यह इस्तेमाल कर रहे हैं",other:"दूसरे डिवाइस",
  dlt:"डाउनलोड",dla:"ऐप इंस्टॉल करें",dlad:"दूसरे ऐप की तरह पूरी स्क्रीन पर खुलता है।",inst:"इंस्टॉल",insd:"इंस्टॉल हो गया",seehow:"तरीका देखें",dlv:"सारा ऑडियो सेव करें",dlvd:"कोरियाई आवाज़ + {L} आवाज़, इंटरनेट के बिना इस्तेमाल के लिए। Wi‑Fi का उपयोग करें।",save:"सेव",dlp:"शेयर करने का पोस्टर",dlpd:"दोस्तों को JeyCampus के बारे में बताएँ।",dl:"डाउनलोड",
  qr:"फ़ोन पर खोलें",qrd:"फ़ोन के कैमरे से स्कैन करें।",copy:"कॉपी",copied:"पता कॉपी हो गया",foot:"जोंजू विश्वविद्यालय के सभी छात्रों के लिए मुफ़्त।",vname:"हिन्दी",
  steps:{ios:["यह पेज Safari में खोलें।","नीचे Share बटन {share} दबाएँ।","नीचे स्क्रॉल करके “Add to Home Screen” चुनें।","“Add” दबाएँ। अब Jey आपकी होम स्क्रीन पर है।"],
   android:["नीचे “इंस्टॉल” दबाएँ।","नहीं दिख रहा? Chrome का {dots} मेन्यू खोलकर “Install app” चुनें।","“Install” दबाएँ, फिर होम स्क्रीन से JeyCampus खोलें।"],
   ipad:["यह पेज Safari में खोलें।","ऊपर दाईं ओर Share बटन {share} दबाएँ।","“Add to Home Screen” चुनकर “Add” दबाएँ।"],
   chrome:["Chrome या Edge में, पता बार के दाएँ सिरे पर इंस्टॉल आइकन {inst} पर क्लिक करें।","“Install” पर क्लिक करें। JeyCampus अपनी विंडो में खुलेगा और डेस्कटॉप पर शॉर्टकट बनेगा।"],
   safari:["Mac के Safari में File मेन्यू खोलें।","“Add to Dock” चुनकर “Add” दबाएँ।"]}},
my:{hello:"ဂျွန်ဂျူ တက္ကသိုလ်မှ ကြိုဆိုပါတယ်",h1:"သင့်ကိုရီးယားစာ JeyCampus မှာ စတင်ပါပြီ။",lead:"Jey နဲ့အတူ စကားပြော၊ ဟန်ဂူးလ်၊ သဒ္ဒါ၊ ဝေါဟာရ၊ နားထောင်ခြင်းနဲ့ TOPIK ကို လေ့လာပါ။ တက္ကသိုလ်ဘဝ၊ အချိန်ပိုင်းအလုပ်နဲ့ လုပ်ငန်းခွင်ဘဝအတွက် လိုအပ်တာတွေလည်း ပါပါတယ်။",
 st:["စကားလုံး","ဝါကျ","သင်ယူသူ","ဘာသာစကား"],s1:"ဘာသာစကား ရွေးပါ",s1n:"ကိုရီးယားစာက ကိုရီးယားလိုပဲ ရှိနေမယ်။ အဓိပ္ပာယ်၊ အကြံပြုချက်နဲ့ အကူအညီတွေကို သင့်ဘာသာစကားနဲ့ ပြပါမယ်။",
 s2:"နားထောင်ပုံ သတ်မှတ်ပါ",s2n:"သင်ခန်းစာထဲမှာ အချိန်မရွေး ပြောင်းနိုင်ပါတယ်။",pass:"ကျွန်ုပ်ရဲ့ လေ့လာမှု ဆက်တင်",rep:"စာကြောင်းတိုင်း ထပ်ခါ",spd:"အမြန်နှုန်း",vol:"အသံ",voice:"အဓိပ္ပာယ်ကို မြန်မာလို နားထောင်ရန်",voiceN:"ကိုရီးယားလို အရင်၊ ပြီးရင် သင့်ဘာသာစကား၊ ပြီးတော့ ကိုရီးယားလို ထပ်။",
 theme:"မျက်နှာပြင်",th:["အလိုအလျောက်","အလင်း","အမှောင်"],fz:"စာလုံးအရွယ်အစား",sample:"မင်္ဂလာပါ။ ကျွန်တော် Jey ပါ။",listen:"နမူနာ နားထောင်ရန်",start:"ကိုရီးယားစာ စတင်လေ့လာမယ်",how:"အသုံးပြုနည်း",inside:"ဘာတွေ ပါလဲ",learn:"ကိုရီးယားစာ လေ့လာရန်",live:"ကိုရီးယားမှာ နေထိုင်ခြင်း",
 mn:{K2:"အခြေခံ စကားပြော",K1:"ဟန်ဂူးလ်",K6:"သဒ္ဒါ",K7:"ဝေါဟာရ",LS:"နားထောင်ခြင်း လေ့ကျင့်ရန်",TP:"TOPIK",K4:"တက္ကသိုလ်ဘဝ",K5:"အချိန်ပိုင်းအလုပ်",K3:"လုပ်ငန်းခွင်ဘဝ",KR:"ကိုရီးယားအကြောင်း",JB:"ဂျွန်ဘုခ် ဘဝ",HP:"အကူအညီ"},
 it:"JeyCampus ကို ပင်မမျက်နှာပြင်မှာ ထည့်ပါ",itn:"အက်ပ်လိုပဲ သုံးနိုင်ပါတယ်။ မျက်နှာပြင်အပြည့် ဖွင့်ပြီး အသံတွေ သိမ်းပြီးရင် အင်တာနက်မရှိလည်း သုံးနိုင်ပါတယ်။ App Store မလိုပါ။",det:"သင်သုံးနေတာ",other:"အခြား စက်များ",
 dlt:"ဒေါင်းလုဒ်",dla:"အက်ပ် ထည့်သွင်းရန်",dlad:"အက်ပ်တွေလိုပဲ မျက်နှာပြင်အပြည့် ပွင့်ပါတယ်။",inst:"ထည့်သွင်းရန်",insd:"ထည့်ပြီး",seehow:"နည်းလမ်း ကြည့်ရန်",dlv:"အသံအားလုံး သိမ်းရန်",dlvd:"ကိုရီးယား အသံ + {L} အသံ၊ အင်တာနက်မရှိဘဲ သုံးရန်။ Wi‑Fi သုံးပါ။",save:"သိမ်းရန်",dlp:"မျှဝေရန် ပိုစတာ",dlpd:"သူငယ်ချင်းတွေကို JeyCampus အကြောင်း ပြောပြပါ။",dl:"ဒေါင်းလုဒ်",
 qr:"ဖုန်းမှာ ဖွင့်ရန်",qrd:"ဖုန်းကင်မရာနဲ့ စကင်ဖတ်ပါ။",copy:"ကူးရန်",copied:"လိပ်စာ ကူးပြီးပါပြီ",foot:"ဂျွန်ဂျူ တက္ကသိုလ် ကျောင်းသားအားလုံးအတွက် အခမဲ့။",vname:"မြန်မာ",
 steps:{ios:["ဒီစာမျက်နှာကို Safari နဲ့ ဖွင့်ပါ။","အောက်ခြေက Share ခလုတ် {share} ကို နှိပ်ပါ။","အောက်ကို ဆွဲပြီး “Add to Home Screen” ကို ရွေးပါ။","“Add” ကို နှိပ်ပါ။ Jey က ပင်မမျက်နှာပြင်မှာ ရောက်ပါပြီ။"],
  android:["အောက်က “ထည့်သွင်းရန်” ကို နှိပ်ပါ။","မတွေ့ဘူးလား။ Chrome ရဲ့ {dots} မီနူးကို ဖွင့်ပြီး “Install app” ကို ရွေးပါ။","“Install” ကို နှိပ်ပြီး ပင်မမျက်နှာပြင်က JeyCampus ကို ဖွင့်ပါ။"],
  ipad:["ဒီစာမျက်နှာကို Safari နဲ့ ဖွင့်ပါ။","ညာဘက်အပေါ်က Share ခလုတ် {share} ကို နှိပ်ပါ။","“Add to Home Screen” ကို ရွေးပြီး “Add” ကို နှိပ်ပါ။"],
  chrome:["Chrome သို့မဟုတ် Edge မှာ လိပ်စာဘားရဲ့ ညာဘက်စွန်းက install အိုင်ကွန် {inst} ကို နှိပ်ပါ။","“Install” ကို နှိပ်ပါ။ JeyCampus က သီးသန့်ဝင်းဒိုးမှာ ပွင့်ပြီး desktop shortcut ရပါမယ်။"],
  safari:["Mac ရဲ့ Safari မှာ File မီနူးကို ဖွင့်ပါ။","“Add to Dock” ကို ရွေးပြီး “Add” ကို နှိပ်ပါ။"]}},
lo:{hello:"ຍິນດີຕ້ອນຮັບສູ່ມະຫາວິທະຍາໄລ ຈອນຈູ",h1:"ພາສາເກົາຫຼີຂອງເຈົ້າ ເລີ່ມຕົ້ນທີ່ນີ້ ທີ່ JeyCampus.",lead:"ຮຽນການສົນທະນາ, ຮັນກຶນ, ໄວຍາກອນ, ຄຳສັບ, ການຟັງ ແລະ TOPIK ກັບ Jey, ພ້ອມທຸກຢ່າງທີ່ຕ້ອງການສຳລັບຊີວິດມະຫາວິທະຍາໄລ, ວຽກພິເສດ ແລະ ຊີວິດການເຮັດວຽກ.",
 st:["ຄຳສັບ","ປະໂຫຍກ","ຜູ້ຮຽນ","ພາສາ"],s1:"ເລືອກພາສາ",s1n:"ພາສາເກົາຫຼີຍັງເປັນພາສາເກົາຫຼີ. ຄວາມໝາຍ, ຄຳແນະນຳ ແລະ ການຊ່ວຍເຫຼືອ ຈະສະແດງເປັນພາສາຂອງເຈົ້າ.",
 s2:"ຕັ້ງຄ່າການຟັງ",s2n:"ປ່ຽນໄດ້ທຸກເວລາໃນບົດຮຽນ.",pass:"ການຕັ້ງຄ່າການຮຽນຂອງຂ້ອຍ",rep:"ຫຼິ້ນຊ້ຳແຕ່ລະປະໂຫຍກ",spd:"ຄວາມໄວ",vol:"ລະດັບສຽງ",voice:"ຟັງຄວາມໝາຍເປັນພາສາລາວ",voiceN:"ເກົາຫຼີກ່ອນ, ແລ້ວພາສາຂອງເຈົ້າ, ແລ້ວເກົາຫຼີອີກ.",
 theme:"ໜ້າຈໍ",th:["ອັດຕະໂນມັດ","ແຈ້ງ","ມືດ"],fz:"ຂະໜາດຕົວອັກສອນ",sample:"ສະບາຍດີ. ຂ້ອຍແມ່ນ Jey.",listen:"ຟັງຕົວຢ່າງ",start:"ເລີ່ມຮຽນພາສາເກົາຫຼີ",how:"ວິທີໃຊ້",inside:"ມີຫຍັງແດ່",learn:"ຮຽນພາສາເກົາຫຼີ",live:"ຊີວິດໃນເກົາຫຼີ",
 mn:{K2:"ການສົນທະນາພື້ນຖານ",K1:"ຮັນກຶນ",K6:"ໄວຍາກອນ",K7:"ຄຳສັບ",LS:"ຝຶກຟັງ",TP:"TOPIK",K4:"ຊີວິດມະຫາວິທະຍາໄລ",K5:"ວຽກພິເສດ",K3:"ຊີວິດການເຮັດວຽກ",KR:"ກ່ຽວກັບເກົາຫຼີ",JB:"ຊີວິດໃນຈອນບຸກ",HP:"ຄູ່ມື"},
 it:"ເພີ່ມ JeyCampus ໃສ່ໜ້າຈໍຫຼັກ",itn:"ໃຊ້ໄດ້ຄືແອັບ: ເປີດເຕັມຈໍ ແລະ ໃຊ້ໄດ້ໂດຍບໍ່ມີອິນເຕີເນັດ ຫຼັງຈາກບັນທຶກສຽງແລ້ວ. ບໍ່ຕ້ອງໃຊ້ App Store.",det:"ເບິ່ງຄືເຈົ້າກຳລັງໃຊ້",other:"ອຸປະກອນອື່ນ",
 dlt:"ດາວໂຫຼດ",dla:"ຕິດຕັ້ງແອັບ",dlad:"ເປີດເຕັມຈໍຄືແອັບທົ່ວໄປ.",inst:"ຕິດຕັ້ງ",insd:"ຕິດຕັ້ງແລ້ວ",seehow:"ເບິ່ງວິທີ",dlv:"ບັນທຶກສຽງທັງໝົດ",dlvd:"ສຽງເກົາຫຼີ + ສຽງ{L}, ສຳລັບໃຊ້ໂດຍບໍ່ມີອິນເຕີເນັດ. ໃຊ້ Wi‑Fi.",save:"ບັນທຶກ",dlp:"ໂປສເຕີສຳລັບແບ່ງປັນ",dlpd:"ບອກໝູ່ກ່ຽວກັບ JeyCampus.",dl:"ດາວໂຫຼດ",
 qr:"ເປີດໃນໂທລະສັບ",qrd:"ສະແກນດ້ວຍກ້ອງໂທລະສັບ.",copy:"ສຳເນົາ",copied:"ສຳເນົາທີ່ຢູ່ແລ້ວ",foot:"ຟຣີສຳລັບນັກສຶກສາມະຫາວິທະຍາໄລ ຈອນຈູ ທຸກຄົນ.",vname:"ລາວ",
 steps:{ios:["ເປີດໜ້ານີ້ໃນ Safari.","ແຕະປຸ່ມແບ່ງປັນ {share} ຢູ່ລຸ່ມ.","ເລື່ອນລົງ ແລ້ວເລືອກ “Add to Home Screen”.","ແຕະ “Add”. Jey ຢູ່ໜ້າຈໍຫຼັກແລ້ວ."],
  android:["ແຕະ “ຕິດຕັ້ງ” ຢູ່ລຸ່ມນີ້.","ບໍ່ເຫັນບໍ? ເປີດເມນູ {dots} ຂອງ Chrome ແລ້ວເລືອກ “Install app”.","ແຕະ “Install”, ແລ້ວເປີດ JeyCampus ຈາກໜ້າຈໍຫຼັກ."],
  ipad:["ເປີດໜ້ານີ້ໃນ Safari.","ແຕະປຸ່ມແບ່ງປັນ {share} ຢູ່ເທິງເບື້ອງຂວາ.","ເລືອກ “Add to Home Screen”, ແລ້ວ “Add”."],
  chrome:["ໃນ Chrome ຫຼື Edge, ຄລິກໄອຄອນຕິດຕັ້ງ {inst} ຢູ່ທ້າຍແຖບທີ່ຢູ່.","ຄລິກ “Install”. JeyCampus ຈະເປີດໃນໜ້າຕ່າງຂອງມັນເອງ ແລະ ມີທາງລັດໃນ desktop."],
  safari:["ໃນ Safari ຂອງ Mac, ເປີດເມນູ File.","ເລືອກ “Add to Dock”, ແລ້ວ “Add”."]}}
};
const KO = {s1:"설명 언어 선택",s2:"재생 설정",inside:"메뉴",it:"앱 설치와 다운로드",rep:"반복 횟수",spd:"재생 속도",voice:"설명 언어 음성",theme:"화면",fz:"글자 크기",pass:"학습 설정"};
const ICON = {
 play:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15l13-7.5z"/></svg>',
 stop:'<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>',
 arrow:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
 share:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M8 7l4-4 4 4"/><path d="M6 11H5v10h14V11h-1"/></svg>',
 inst:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="14" rx="2"/><path d="M12 8v6M9 11l3 3 3-3"/></svg>',
 dots:'<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>',
 audio:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 14v-2a9 9 0 0 1 18 0v2"/><rect x="3" y="14" width="4" height="7" rx="1.5"/><rect x="17" y="14" width="4" height="7" rx="1.5"/></svg>',
 img:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 17l3-4 2 2 3-4"/></svg>',
 phone:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><rect x="7" y="3" width="10" height="18" rx="2.5"/></svg>',
 pc:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8"/></svg>',
 globe:'<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 3 2.5 15 0 18M12 3c-2.5 3-2.5 15 0 18"/></svg>'
};
const FONTS = {en:"", vi:"", ne:'"Noto Sans Devanagari","Noto Sans","Pretendard",system-ui,sans-serif', my:'"Noto Sans Myanmar","Noto Sans","Pretendard",system-ui,sans-serif', lo:'"Noto Sans Lao","Noto Sans","Pretendard",system-ui,sans-serif', zh:'"Noto Sans SC","Noto Sans","Pretendard",system-ui,sans-serif', uz:"", bn:'"Noto Sans Bengali","Noto Sans","Pretendard",system-ui,sans-serif'};

/* v1.74.0 (RYU 2026-12-03, = SpeakWorld v1.43.0): online, the language list goes by learners (most first) from the anonymous stats
   (Code.gs ?stats=1 → langs = [[code, learners]]); offline or before any numbers: the fixed order of meta LANG_LIST. Ties keep that order.
   No waiting on the first screen: the order comes from the saved copy; the fresh numbers are fetched in the background and used next time (rows never move on screen). */
const RKEY = "kolearn-en-langrank";
function lrank(){ if (navigator.onLine === false) return null; try { const m = JSON.parse(localStorage.getItem(RKEY) || "null"); return m && typeof m === "object" && Object.keys(m).length ? m : null; } catch (e) { return null; } }
const LANGS = (() => { const L = JC.LANG_LIST.map(([c, n, k], i) => [c, n, k, c === "en" || !!JC.LANGS[c], i]), m = lrank();   // a language not yet in the app shows as 준비 중
  if (m) L.sort((a, b) => (+m[b[0]] || 0) - (+m[a[0]] || 0) || a[4] - b[4]); return L.map(l => l.slice(0, 4)); })();
setTimeout(() => { try { if (typeof STATS_URL === "undefined" || !STATS_URL || !navigator.onLine) return;
  fetch(STATS_URL + "?stats=1", {cache: "no-store"}).then(r => r.json()).then(d => { if (!d || d.el || !Array.isArray(d.langs)) return; const m = {};
    d.langs.forEach(r => { if (r && r[0]) m[r[0]] = +r[1] || 0; }); if (Object.keys(m).length) try { localStorage.setItem(RKEY, JSON.stringify(m)); } catch (e) {} }).catch(() => {}); } catch (e) {} }, 2500);
const NL = LANGS.filter(l => l[3]).length;
let lang = LANGS.some(l => l[0] === S.lang && l[3]) ? S.lang : JC.LG;
const ua = navigator.userAgent || "";
const isIPad = /iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
const REAL = isIPad ? "ipad" : /iPhone|iPod/.test(ua) ? "ios" : /Android/.test(ua) ? (/Mobile/.test(ua) ? "android" : "atab") : /Mac/.test(ua) ? "mac" : "pc";
const os = {phone: REAL === "android" ? "android" : "ios", pad: REAL === "atab" ? "atab" : "ipad", pc: REAL === "mac" ? "safari" : "chrome"};
const standalone = (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true;
let bip = null;   // Chrome/Edge/Android install prompt
window.addEventListener("beforeinstallprompt", e => { e.preventDefault(); bip = e; });

/* v1.34 (RYU 2026-11-29): the page takes the colours of the chosen language at once (sets in src/palette.js, built into the CSS) */
function setC(l){ const r = document.documentElement; if (l && l !== "en") r.setAttribute("data-c", l); else r.removeAttribute("data-c");
  const m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = (window.KO_PAL || {})[l] || "#005595"; }
setC(lang);
const t = () => T[lang];
const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const kb = s => esc(s).replace(/\{(share|inst|dots)\}/g, (m, k) => '<span class="kbd">' + ICON[k] + '</span>');
const fmt = n => Number(n).toLocaleString("en-US");
const rep = () => String(S.rep || 2), rate = () => String(S.rate || 1), voice = () => S.sayLo !== false, theme = () => S.theme || "auto", fz = () => S.fz || 1;
function isDark(){ const th = theme(); if (th === "dark") return true; if (th === "light") return false; return !!(window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches); }
function devOf(){ const w = window.innerWidth; return w < 700 ? "phone" : w < 1100 ? "pad" : "pc"; }

let lmenu = false;   // the 🌐 button at the top opens a language list too (RYU 2026-11-27)
function langPill(){ const L = LANGS.find(x => x[0] === lang);
  return `<div class="lpwrap"><button type="button" class="langpill" data-act="lmenu" aria-label="Choose your language">${ICON.globe} ${esc(L[1])} <span aria-hidden="true">▾</span></button>${lmenu ? `<div class="lpmenu" role="menu">${LANGS.map(([c, n, k, ok]) => `<button type="button" role="menuitemradio" aria-checked="${c === lang}" class="${c === lang ? "on" : ""}" data-lang="${c}"${dis(ok)}><b>${c.toUpperCase()}</b><span>${esc(n)}<small>${k}${soon(ok)}</small></span></button>`).join("")}</div>` : ""}</div>`; }
/* v1.118.0 RYU 2026-12-06 "KAO 와 같이": big title 한국어 배우기 (= PhasaKAO) + one yellow sub line in the explanation language
   (.losub, colour from core design.css), kept on one line by subFit(). AI translation, native check needed. */
const SUB = {en:"Easy Korean for your campus life", zh:"轻松学韩语，助你校园生活", vi:"Tiếng Hàn dễ học cho đời sống đại học", uz:"Universitet hayoti uchun oson koreys tili", bn:"ক্যাম্পাস জীবনের জন্য সহজ কোরিয়ান", ne:"क्याम्पस जीवनका लागि सजिलो कोरियाली", mn:"Оюутанд зориулсан хялбар солонгос хэл", hi:"कैंपस जीवन के लिए आसान कोरियाई", my:"တက္ကသိုလ်ဘဝအတွက် လွယ်ကူတဲ့ ကိုရီးယားစာ", lo:"ພາສາເກົາຫຼີງ່າຍໆ ສຳລັບຊີວິດມະຫາວິທະຍາໄລ"};
/* v1.123.0 (RYU 2026-12-07, = SpeakWorld v1.105.x G3 + 사진·국기): a country photo in a rounded square with the round flag of the
   explanation language at its bottom-right, beside the title. Phone: at the right end; iPad/PC: at the left of the title.
   Photos img/country/<lang>.jpg (SpeakWorld's photos; zh 만리장성, my 쉐다곤, uz 레기스탄, hi 타지마할 new). Title = "한국어 배우기" everywhere
   (RYU 2026-12-07 "모두 한국어 배우기로 통일", also main screen body.html and wait.js). */
function hIcon(){ return `<span class="hico" aria-hidden="true"><img src="img/country/${lang}.jpg" alt="" onerror="this.parentNode.remove()"><i class="hflg"><img src="img/flag/${lang}.svg" alt="" onerror="this.parentNode.remove()"></i></span>`; }
function heroCopy(){ const x = t(); return `
  <div class="hid"><div class="hidt"><h1 class="ko">한국어 배우기</h1>   ${"" /* v1.123.0 RYU: 한국어 배우기, same as the main-screen title (body.html) */}
  <p class="losub">${esc(SUB[lang] || SUB.en)}</p></div>${hIcon()}</div>
  <p class="lead">${esc(x.lead)}</p>
  <div class="stats"><div><b>${fmt(JC.nWords)}</b><span>${esc(x.st[0])}</span></div><div><b>${fmt(JC.nSents)}</b><span>${esc(x.st[1])}</span></div><div class="snl"><b>${NL}</b><span>${esc(x.st[3])}</span></div><div${learners() ? "" : " hidden"}><b data-learners>${learners()}</b><span>${esc(x.st[2])}</span></div></div>
  ${boardBtn()}`; }
/* 제안·신청하기 (v1.39, RYU 2026-11-30, from SpeakWorld v1.4.0): a public board (src/board.js → /board.js, loaded on the first tap;
   posts in the JeyCampus stats sheet, tab 제안) */
const BRD = {en:"Suggestions & requests", zh:"建议与申请", vi:"Góp ý & đề xuất", uz:"Taklif va soʻrovlar", bn:"পরামর্শ ও অনুরোধ", mn:"Санал ба хүсэлт", ne:"सुझाव र अनुरोध", hi:"सुझाव और अनुरोध", my:"အကြံပြုချက်နှင့် တောင်းဆိုချက်", lo:"ຂໍ້ສະເໜີ ແລະ ຄຳຮ້ອງຂໍ"};
const BRD_NET = {en:"Connect to the internet to open it.", zh:"连上网络后才能打开。", vi:"Hãy kết nối Internet để mở.", uz:"Ochish uchun internetga ulaning.", bn:"খুলতে ইন্টারনেটে যুক্ত হোন।", mn:"Нээхийн тулд интернэтэд холбогдоно уу.", ne:"खोल्न इन्टरनेट जोड्नुहोस्।", hi:"खोलने के लिए इंटरनेट से जुड़ें।", my:"ဖွင့်ရန် အင်တာနက် ချိတ်ပါ။", lo:"ເຊື່ອມຕໍ່ອິນເຕີເນັດເພື່ອເປີດ."};
const BOARD_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h16v11H9l-5 4z"/><path d="M8 9.5h8M8 12.5h5"/></svg>';
function boardBtn(){ return `<button type="button" class="sbtn" data-act="board"><span class="vp">${BOARD_ICON}</span><span>${esc(BRD[lang] || BRD.en)}<small lang="ko">제안·신청하기</small></span></button>`; }
let boardLoading = false;
function boardOpen(){ stopSample(); const go = () => window.JC_BOARD && window.JC_BOARD.open({dark: isDark(), lang, font: FONTS[lang] || ""});
  if (window.JC_BOARD){ go(); return; } if (boardLoading) return; boardLoading = true;
  const sc = document.createElement("script"); sc.src = "board.js?v=" + ((/v[\d.]+/.exec(JC.ver) || ["v0"])[0].slice(1)); sc.onload = () => { boardLoading = false; go(); };
  sc.onerror = () => { boardLoading = false; sc.remove(); toast(BRD_NET[lang] || BRD_NET.en); }; document.body.appendChild(sc); }
/* v1.55.0 (RYU 2026-12-01, 개선안 1-2): no number yet (first visit, stats server out of reach) = the Learners box is hidden, not "–" */
/* v1.31.31 (RYU 2026-11-28): "Menus" out, "Learners" last = devices counted by the anonymous stats (same number as 도움말 > 사용 통계),
   from the saved copy at once, then refreshed once per visit */
/* v1.37.5 (RYU 2026-11-30): only the learners of the explanation language picked here (Code.gs ?stats=1&el=en), like SpeakWorld;
   each language is saved under kolearn-en-statspage-<code> and asked for once per visit */
const LRN = {}, LRNF = {};
const lkey = l => "kolearn-en-statspage-" + l;
function learners(){ const l = lang; if (LRN[l] == null){ try { const d = JSON.parse(localStorage.getItem(lkey(l)) || "null"); if (d && d.totals && d.totals.devices) LRN[l] = +d.totals.devices; } catch (e) {} getLearners(l); } return LRN[l] ? fmt(LRN[l]) : ""; }
function getLearners(l){ if (LRNF[l]) return; LRNF[l] = true; try { if (typeof STATS_URL === "undefined" || !STATS_URL || !navigator.onLine) return;
  fetch(STATS_URL + "?stats=1&el=" + l, {cache: "no-store"}).then(r => r.json()).then(d => { if (!d || !d.totals || d.el !== l) return; try { localStorage.setItem(lkey(l), JSON.stringify(d)); } catch (e) {}
    LRN[l] = +d.totals.devices || 0; if (lang === l) document.querySelectorAll("#intro [data-learners]").forEach(b => { b.textContent = LRN[l] ? fmt(LRN[l]) : ""; b.parentNode.hidden = !LRN[l]; }); }).catch(() => {}); } catch (e) {} }
function brand(){ return `<div class="brand"><img src="icon-192.png" alt=""><div><b>JeyCampus</b><span>Korean for JJ Campus Life</span></div></div>`; }
/* v1.103.0 RYU 2026-12-05 (= SpeakWorld v1.85.0): the language card (iPad/PC) gets the settings card's coloured top: globe icon + title + Korean line,
   no circled number and no long note; the settings card shows a gear (JEY PASS line and bottom note gone) */
/* v1.103.0: every page section starts with the same left "| title" (= SpeakWorld v1.85.0): menus, video, install */
/* v1.105.0 RYU 2026-12-05 "설치 방법 글씨들이 산만하게 흩어진 느낌, 그룹핑" (= SpeakWorld v1.87.0): the install area = cards with the same pale
   top band + icon box as the language/settings cards: home screen (device, OS tabs, steps) · open on your phone (PC: QR + address) ·
   downloads (one card, rows split by hairlines; address last on phone/iPad). CSS end of intro.css. */
function igrp(cls, ico, t, sub, body){ return `<section class="ig ${cls}"><div class="igh"><span class="igi">${ico}</span><div><h3>${t}</h3>${sub ? `<p>${sub}</p>` : ""}</div></div><div class="igb">${body}</div></section>`; }
/* v1.119.2 (RYU 2026-12-07 "PC인데 세로 화면에서는 iPad 잡힌다", = SpeakWorld v1.99.2): the install steps follow the real device (REAL, from the
   browser's own name + touch points), not the window width; the width only picks the page layout. */
const RDEV = REAL === "ios" || REAL === "android" ? "phone" : REAL === "ipad" || REAL === "atab" ? "pad" : "pc";
function instBox(dev){ const x = t(), pc = dev === "pc", d = RDEV;
  return `<div class="inst igrid">${igrp("igs", ICON.inst, esc(x.it), "홈 화면에 설치", detectChip(d) + osTabs(d) + steps(d))}${pc ? igrp("igq", ICON.phone, esc(x.qr), "휴대폰으로 열기", `<div class="qrbox"><img src="img/jju/qr.png" alt="QR ${URL_APP}"></div>${addr()}`) : ""}${igrp("igd", ICON.audio, esc(x.dlt), "내려받기", downloads(d) + (pc ? "" : addr()))}</div>`; }
function secHead(title, ko, cls){ const h = `<div class="sh"><div><h2>${esc(title)} <span class="kosub">${ko}</span></h2></div></div>`; return cls ? `<div class="sec ${cls}">${h}</div>` : h; }
function langHead(){ const x = t(); return `<div class="sh lhd"><span class="ph lph" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg></span><div><h2>${esc(x.s1)}</h2><small>${KO.s1}</small></div></div>`; }
function step(n, k, note){ const x = t(); return `<div class="sh"><span class="n">${n}</span><div><h2>${esc(x[k])} <span class="kosub">${KO[k]}</span></h2>${note ? `<p>${esc(x[note])}</p>` : ""}</div></div>`; }
const dis = ok => ok ? "" : " disabled";
const soon = ok => ok ? "" : '<span class="soon">준비 중</span>';
/* v1.76.0 RYU 2026-12-03 (= SpeakWorld v1.47.0): on PC the Korean name is followed by " · 120명" (learners, small); only when the numbers are known (online); CSS hides it on phone/pad */
const LRK = lrank();
function lcnt(c){ return LRK && LRK[c] ? `<span class="lcnt"> · ${fmt(LRK[c])}명</span>` : ""; }
function langList(){ return `<div class="langs${LANGS.length > 14 ? " dense" : ""}">${LANGS.map(([c, n, k, ok]) => `<button type="button" class="lopt${c === lang ? " on" : ""}" data-lang="${c}" aria-pressed="${c === lang}"${dis(ok)}><span class="code">${c.toUpperCase()}</span><span class="nm">${esc(n)}<small>${k}${lcnt(c)}${soon(ok)}</small></span><span class="ck"></span></button>`).join("")}</div>`; }
function langChips(cls){ return `<div class="${cls}">${LANGS.map(([c, n, k, ok]) => `<button type="button" class="lchip${c === lang ? " on" : ""}" data-lang="${c}" aria-pressed="${c === lang}"${dis(ok)}><b>${c.toUpperCase()}</b>${esc(n)}</button>`).join("")}</div>`; }
function seg(name, opts, cur, cls){ return `<div class="seg${cls ? " " + cls : ""}" role="group">${opts.map(([v, l]) => `<button type="button" data-${name}="${v}" class="${String(v) === String(cur) ? "on" : ""}" aria-pressed="${String(v) === String(cur)}">${esc(l)}</button>`).join("")}</div>`; }
function pass(withLangs, withCta){ const x = t();
  return `<div class="pass">
  <div class="passhead"><span class="ph pgear" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg></span><div><div class="pn">${esc(x.pass)}<small>${KO.pass}</small></div></div></div>
  <div class="tear" aria-hidden="true"></div>
  <div class="passbody">
   <div class="row"><div class="lab">${esc(x.rep)}<small>${KO.rep}</small></div>${seg("rep", [1,2,3,4,5,0].map(n => [n, n ? n + "×" : "∞"]), rep())}</div>
   <div class="row full"><div class="rate"><div class="lab">${esc(x.spd)}<small>${KO.spd}</small></div><div class="rtrack"><input type="range" min="0.7" max="2" step="0.1" value="${rate()}" data-rate aria-label="${esc(x.spd)}"><div class="ticks" aria-hidden="true">${[0.7, 1, 1.5, 2].map(v => `<span style="left:${((v - 0.7) / 1.3 * 100).toFixed(2)}%">${v.toFixed(1)}</span>`).join("")}</div></div><output>×${(+rate()).toFixed(1)}</output></div></div>
   <div class="row full">${window.AVOL && AVOL.row ? AVOL.row(x.vol) : ""}</div>
   <div class="row"><div class="lab">${esc(x.voice)}<small>${KO.voice} · ${esc(x.voiceN)}</small></div><button type="button" class="sw${voice() ? " on" : ""}" data-voice role="switch" aria-checked="${voice()}" aria-label="${esc(x.voice)}"></button></div>
   <div class="sample"><button type="button" class="play" data-act="sample" aria-label="${esc(x.listen)}">${playing ? ICON.stop : ICON.play}</button><div><div class="s1">${SAMPLE_KO}</div><div class="s2">${esc(sampleM())}</div></div></div>
   <div class="row"><div class="lab">${esc(x.theme)}<small>${KO.theme}</small></div>${seg("theme", [["auto", x.th[0]], ["light", x.th[1]], ["dark", x.th[2]]], theme(), "txt")}</div>
   <div class="row"><div class="lab">${esc(x.fz)}<small>${KO.fz}</small></div>${seg("fz", [[0.9, "A−"], [1, "A"], [1.15, "A+"], [1.3, "A++"]], fz())}</div>
  </div>
  ${withCta ? `<div class="passcta">${cta()}</div>` : ""}
 </div>`; }
function menus(){ const x = t(); const tile = (m, i) => `<button type="button" class="mt${i >= LEARN ? " live" : ""}" data-area="${m[0]}"><span class="g"${m[1].length > 3 ? ' style="font-size:.58em"' : ""}>${m[1]}</span><span class="t"><b>${esc(x.mn[m[0]])}</b><small>${m[2]}</small></span></button>`;
  return `<div class="menus"><div class="mgl">${esc(x.learn)}</div>${MENUS.slice(0, LEARN).map(tile).join("")}<div class="mgl">${esc(x.live)}</div>${MENUS.slice(LEARN).map((m, i) => tile(m, i + LEARN)).join("")}</div>`; }
function osTabs(dev){ const o = dev === "phone" ? [["ios","iPhone"],["android","Android"]] : dev === "pad" ? [["ipad","iPad"],["atab","Android"]] : [["chrome","Chrome · Edge"],["safari","Mac Safari"]];
  return `<div class="otabs" role="group" aria-label="${esc(t().other)}">${o.map(([k, l]) => `<button type="button" data-os="${dev}:${k}" class="${os[dev] === k ? "on" : ""}">${l}</button>`).join("")}</div>`; }
function steps(dev){ const x = t(), k = os[dev] === "atab" ? "android" : os[dev]; return `<ol class="steps">${x.steps[k].map(s => `<li><span>${kb(s)}</span></li>`).join("")}</ol>` + (k === "ipad" || isIPad ? `<p class="iptip"><i aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.01"/></svg></i><span>${esc(IPTIP[lang] || IPTIP.en)}</span></p>` : ""); }
/* v1.95.1 (RYU 2026-12-04, as SpeakWorld v1.71.5): on iPad the top edge of the page looks blurred (iPadOS 26 draws it; a web app cannot
   turn it off). The iPad setting Reduce Transparency removes it completely (RYU checked), so the iPad steps end with this tip (also on a real iPad in the PC layout). */
const IPTIP = {"en": "On iPad, if the top of the screen looks blurred: Settings → Accessibility → Display & Text Size → Reduce Transparency (turn on).", "zh": "如果 iPad 屏幕上方看起来模糊：设置 → 辅助功能 → 显示与文字大小 → 打开“降低透明度”。", "uz": "iPad’da ekranning yuqori qismi xira koʻrinsa: Settings → Accessibility → Display & Text Size → Reduce Transparency ni yoqing.", "bn": "iPad-এ স্ক্রিনের উপরের অংশ ঝাপসা দেখালে: Settings → Accessibility → Display & Text Size → Reduce Transparency চালু করুন।", "vi": "Nếu phần trên màn hình iPad bị mờ: Cài đặt → Trợ năng → Màn hình & Cỡ chữ → bật “Giảm độ trong suốt”.", "ne": "iPad मा स्क्रिनको माथिल्लो भाग धमिलो देखिए: Settings → Accessibility → Display & Text Size → Reduce Transparency अन गर्नुहोस्।", "hi": "iPad पर स्क्रीन का ऊपरी हिस्सा धुंधला दिखे तो: Settings → Accessibility → Display & Text Size → Reduce Transparency चालू करें।", "mn": "iPad дээр дэлгэцийн дээд хэсэг бүдэг харагдвал: Settings → Accessibility → Display & Text Size → Reduce Transparency-г асаана уу.", "my": "iPad မှာ မျက်နှာပြင် အပေါ်ပိုင်း ဝါးနေရင်: Settings → Accessibility → Display & Text Size → Reduce Transparency ကို ဖွင့်ပါ။", "lo": "ຖ້າດ້ານເທິງຂອງໜ້າຈໍ iPad ເບິ່ງມົວ: Settings → Accessibility → Display & Text Size → Reduce Transparency (ເປີດ)."};
function detectChip(dev){ const x = t(); const name = {phone:{ios:"iPhone · Safari",android:"Android · Chrome"},pad:{ipad:"iPad · Safari",atab:"Android tablet"},pc:{chrome:"PC · Chrome/Edge",safari:"Mac · Safari"}}[dev][os[dev]];
  return `<span class="detect"><i>${dev === "pc" ? ICON.pc : ICON.phone}</i>${esc(x.det)}: <b>${name}</b></span>`; }
function downloads(dev){ const x = t(), ios = (dev === "phone" && os.phone === "ios") || (dev === "pad" && os.pad === "ipad") || (dev === "pc" && os.pc === "safari");
  const poster = {en:1, zh:1, vi:1, uz:1, bn:1, ne:1, my:1, lo:1, mn:1, hi:1}[lang] ? lang : "en", hasAudio = !!document.getElementById("dlAll") && !document.getElementById("dlbox").hidden;
  return `<div class="dls">
   <div class="dl"><span class="ic"><img src="icon-192.png" alt=""></span><span class="tx"><b>${esc(x.dla)}</b><small>${esc(x.dlad)}</small></span>${standalone ? `<span class="go ok" aria-label="Installed"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>${esc(x.insd || "Installed")}</span>` : `<button type="button" class="go y" data-act="${ios ? "how" : "install"}">${esc(x.inst)}</button>`}</div>
   ${hasAudio ? `<div class="dl"><span class="ic">${ICON.audio}</span><span class="tx"><b>${esc(x.dlv)}</b><small>${esc(x.dlvd.replace("{L}", x.vname))}</small><small class="dlmsg" data-dlmsg></small></span><button type="button" class="go" data-act="audio">${esc(x.save)}</button></div>` : ""}
   <div class="dl"><span class="ic">${ICON.img}</span><span class="tx"><b>${esc(x.dlp)}</b><small>${esc(x.dlpd)}</small></span><a class="go" href="img/help/poster-${poster}.webp?v=194" download="JeyCampus-poster-${poster}.webp">${esc(x.dl)}</a></div>
  </div>`; }
function addr(){ return `<div class="addr"><span class="au">${URL_APP}</span><button type="button" data-act="copy">${esc(t().copy)}</button></div>`; }
function foot(){ return `<div class="foot"><img src="img/jju/${isDark() ? "logo_ko_d" : "logo_ko_t"}.png" alt="전주대학교 Jeonju University"><div>${esc(t().foot)}</div><div>${URL_APP} · ${esc(JC.ver)}</div></div>`; }
/* v1.27 (RYU 2026-11-27): the JeyCampus intro video on YouTube. A picture with a play button until it is tapped, so YouTube
   loads only then; the same card sits at the top of 도움말 > 이 앱은 (data/HP.json and each language folder HP.json, class ytv). */
/* one video per language; a language without its own video shows the English one (RYU 2026-11-27: Lao first) */
const YT = {en: {id: "8B8TUJqVXKk", len: "3:38", img: "img/help/intro-video.webp", nm: "English"},
            lo: {id: "Sl7pDNfsA9s", len: "4:34", img: "img/help/intro-video-lo.webp", nm: "ລາວ"},
            vi: {id: "M_85Mr5DQXk", len: "4:11", img: "img/help/intro-video-vi.webp", nm: "Tiếng Việt"},
            ne: {id: "sFdODN-bG08", len: "4:38", img: "img/help/intro-video-ne.webp", nm: "नेपाली"},
            my: {id: "kp20JsPB_bU", len: "4:38", img: "img/help/intro-video-my.webp", nm: "မြန်မာ"},
            zh: {id: "kG_h5mNh7sY", len: "4:07", img: "img/help/intro-video-zh.webp", nm: "中文"},
            uz: {id: "5x2lFOu_iDk", len: "4:27", img: "img/help/intro-video-uz.webp", nm: "Oʻzbekcha"},
            bn: {id: "yZ4psvvcmw0", len: "4:06", img: "img/help/intro-video-bn.webp", nm: "বাংলা"}};
const VID = {en:"Intro video", vi:"Video giới thiệu", mn:"Танилцуулга видео", ne:"परिचय भिडियो", hi:"परिचय वीडियो", my:"မိတ်ဆက် ဗီဒီယို", lo:"ວິດີໂອແນະນຳ", zh:"介绍视频", uz:"Tanishtiruv videosi", bn:"পরিচিতি ভিডিও"};   /* RYU 2026-12-05: short, fits one line on the phone */
/* v1.104.0 RYU 2026-12-05 (= SpeakWorld v1.86.0): on PC the video is on the left and the campus photos stand in a column on its right */
function video(side){ const v = YT[lang] || YT.en; return `<div class="sec vsec"><div class="sh"><div><h2>${esc(VID[lang] || VID.en)} <span class="kosub">소개 영상 · ${v.len}</span></h2></div></div>${side ? `<div class="vrow">${ytCard(v)}${side}</div>` : ytCard(v)}</div>`; }
function ytCard(v){ return `<button type="button" class="ytv" data-yt="${v.id}" aria-label="Play video"><img src="${v.img}" alt="JeyCampus intro video" width="960" height="540" loading="lazy"><span class="ytplay" aria-hidden="true"></span><span class="ytlen">${v.len} · ${esc(v.nm)}</span></button>`; }
/* v1.77.0 RYU 2026-12-03 (= SpeakWorld v1.49.1): start buttons = the phone's pill, play dot + label */
function cta(){ return `<button type="button" class="btn pri pill" data-act="start"><span class="bp">${ICON.play}</span><span>${esc(t().start)}</span></button>`; }
/* v1.100.0 RYU 2026-12-05 (= SpeakWorld v1.83.0, mockup B): how-to + start in one floating capsule pinned to the screen bottom (core design §72);
   the copies inside the page are gone, the top band keeps its start button. Installed app: start only. */
function dock(){ const x = t(), how = standalone ? "" : `<button type="button" class="btn dhow" data-act="how" aria-label="${esc(x.how)}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg><span>${esc(x.how)}</span></button>`;
  return `<div class="dock"><div class="dk-in">${how}<button type="button" class="btn pri dgo" data-act="start"><span class="bp">${ICON.play}</span><span>${esc(x.start)}</span></button></div></div>`; }
/* long labels on a phone (core design §72): icon-only how button first, then a two-line start label */
function dockFit(){ const d = box && box.querySelector(".dock"); if (!d) return; d.classList.remove("tight", "tight2");
  const cut = () => [...d.querySelectorAll(".btn>span:last-child")].some(s => s.offsetParent && s.scrollWidth > s.clientWidth + 1);
  if (cut()) d.classList.add("tight"); if (cut()) d.classList.add("tight2"); }

function phone(){ const x = t(); return `
 <div class="hero"><img class="bg" src="img/jb/jju_blossom_jey.jpg" alt="">
  <div class="tband"><div class="top">${brand()}${langPill()}</div></div>
  <div class="copy">${heroCopy()}</div></div>
 <div class="sec"><div class="lcard lcl">${langHead()}${langList()}</div></div>
 <div class="sec">${pass(false)}</div>
 <div class="sec"><div class="sh"><div><h2>${esc(x.inside)} <span class="kosub">${KO.inside}</span></h2></div></div>${menus()}</div>
 ${video()}${"" /* v1.39.3 (RYU 2026-11-30): the video sits after the menus, as on PC and iPad */}
 ${secHead(t().inst, "설치 방법", "ihd")}
 ${instBox("phone")}
 ${foot()}
 ${dock()}`; }
function pad(){ const x = t(); return `
 <div class="hero"><img class="bg" src="img/jb/jju_jey_rapeseed.jpg" alt="">
  <div class="tband"><div class="top">${brand()}<div class="topr nr">${langPill()}${cta()}</div></div></div>
  <div class="copy">${heroCopy()}</div></div>
 <div class="wrap">
  <div class="duo"><img class="jeyp" src="img/jey/jey.webp" alt="">
   <div class="lcard lcl">${langHead()}${langList()}</div>
   ${pass(false)}
  </div>
  <div class="sec ssec">${secHead(x.inside, KO.inside)}${menus()}</div>
  ${video()}
 </div>
 ${secHead(t().inst, "설치 방법", "ihd")}
 ${instBox("pad")}
 <div class="frow">${foot()}<img src="img/jey/friends.webp" alt="" class="frpic"></div>
 ${dock()}`; }
function pc(){ const x = t(); return `
 <div class="hero"><img class="bg" src="img/jb/jju_aerial.jpg" alt="">
  <div class="tband"><div class="nav">${brand()}<div class="links nm">${["K2","TP","K4","HP"].map(a => `<a href="#" data-area="${a}">${esc(x.mn[a])}</a>`).join("")}</div><div class="nr">${langPill()}${cta()}</div></div></div>
  <div class="hgrid">
   <div class="copy">${heroCopy()}<div class="lcard lcl">${langHead()}${langList()}</div></div>
   <div class="passwrap"><img class="jeyp" src="img/jey/jey.webp" alt="">${pass(true)}</div>
  </div></div>
 <div class="band jb1">
  <div class="sec ssec">${secHead(x.inside, KO.inside)}${menus()}</div>
  ${video(`<div class="gal vgal"><img src="img/jb/jju_starcenter_wide.jpg" alt="스타센터"><img src="img/jb/jju_library.jpg" alt="도서관"><img src="img/jb/jju_spring.jpg" alt="봄 캠퍼스"></div>`)}

 </div>
 ${secHead(t().inst, "설치 방법", "ihd")}
 ${instBox("pc")}
 <div class="frow">${foot()}<img src="img/jey/friends.webp" alt="" class="frpic"></div>
 ${dock()}`; }

/* ---- show, redraw, close ---- */
let box = null, curDev = null, sbox = null, scss = false;   // sbox: v1.125.0 lesson settings sheet (see setsOpen)
/* RYU 2026-12-05: hero numbers never wrap their labels (Vietnamese "Ngôn ngữ / Người học" broke into two lines); on a phone, when the row
   still does not fit, the language count goes */
function statFit(){ const st = box && box.querySelector(".hero .stats"); if (!st) return; const n = st.querySelector(".snl"); if (!n) return;
  n.hidden = false; if (curDev !== "phone") return; const need = [...st.children].filter(d => !d.hidden).reduce((a, d) => a + Math.max(d.scrollWidth, d.clientWidth), 0); if (need > st.clientWidth + 1) n.hidden = true; }
function render(){
  setsDraw();   // v1.125.0: the lesson's settings sheet (phone) shows the same card
  if (!box) return;
  const d = devOf(), y = box.scrollTop;
  box.className = "m notr " + (d === "phone" ? "P" : d === "pad" ? "T" : "D") + (isDark() ? " dk" : "");   // notr: the app's label swapper leaves the intro alone (it has its own texts; it turned "English" into the app language)
  box.setAttribute("data-l", lang); box.lang = lang;
  box.style.setProperty("--fz", fz());
  if (FONTS[lang]){ box.style.setProperty("--tf", FONTS[lang]); box.style.setProperty("--tf2", FONTS[lang]); } else { box.style.removeProperty("--tf"); box.style.removeProperty("--tf2"); }
  /* v1.56.0 (개선안 2-1): every picture after the first (the big photo at the top) loads only when it comes near the screen */
  let nImg = 0;
  box.innerHTML = ('<div class="wrapin">' + (d === "phone" ? phone() : d === "pad" ? pad() : pc()) + "</div>").replace(/<img(?![^>]*\sloading=)/g, m => nImg++ ? '<img loading="lazy" decoding="async"' : m);
  dockFit(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(dockFit);
  box.scrollTop = d === curDev ? y : 0; curDev = d;
  mirrorDl(); eqBtns(); heroCut(); statFit(); subFit(); if (window.elePlace) requestAnimationFrame(() => window.elePlace());   /* v1.131.0: JeyJey back where it was dragged to (app.js) */ if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { eqBtns(); heroCut(); statFit(); subFit(); });

  /* v1.30.4 (RYU 2026-11-27): on a phone the chip rows scroll sideways; keep the chosen language in view after the redraw (only the row moves, not the page) */
  box.querySelectorAll(".lchips,.lgrid").forEach(r => { const c = r.querySelector(".lchip.on"); if (c && r.scrollWidth > r.clientWidth){ const a = c.getBoundingClientRect(), b = r.getBoundingClientRect(); r.scrollLeft += a.left - b.left - (r.clientWidth - a.width) / 2; } });
}
/* v1.29.2 (RYU 2026-11-27): a video playing on the main screen (도움말) stops when the intro opens: the player turns back into its card */
function stopVideos(){ document.querySelectorAll("div.ytv.on").forEach(w => { if (w._card) w.replaceWith(w._card); else w.remove(); }); }
function open(){
  if (sbox) setsClose();
  if (box) return;
  stopVideos();
  box = document.createElement("div"); box.id = "intro"; box.setAttribute("role", "dialog"); box.setAttribute("aria-label", "JeyCampus");
  document.body.appendChild(box); document.documentElement.classList.add("introon");
  render(); document.documentElement.classList.remove("introwait");   // v1.55.0: the intro is drawn, the page can show (see build.js)
  try { sessionStorage.setItem("jc-intro", "open"); } catch (e) {}   // a refresh keeps the intro (RYU 2026-11-27)
}
function close(){
  stopSample();
  try { sessionStorage.setItem("jc-intro", "closed"); } catch (e) {}   // a refresh keeps the main screen
  if (!S.lang){ S.lang = lang; JC.save(); }
  if (lang !== JC.LG){ S.lang = lang; JC.save(); if (window.JC_WAIT) window.JC_WAIT(lang); setTimeout(() => location.reload(), 120); return; }   // v1.46: the wait screen (src/wait.js) first   // the app loads a language's texts at start
  if (box && window.JC_WAITSHOW) JC_WAITSHOW(lang);   // v1.46.2 (RYU): the wait screen also on the way into the lessons
  if (box){ box.remove(); box = null; } document.documentElement.classList.remove("introon", "introwait");
  if (JC.warmNext) JC.warmNext();   // v1.56.0: the next lesson's sound, held back while the intro was up
}
let rT = 0;
window.addEventListener("resize", () => { clearTimeout(rT); rT = setTimeout(() => { if (box && devOf() !== curDev) render(); else { heroCut(); subFit(); if (window.elePlace) window.elePlace(); } }, 150); });
if (window.matchMedia) { const mq = matchMedia("(prefers-color-scheme: dark)"); if (mq.addEventListener) mq.addEventListener("change", () => { if (box && theme() === "auto") render(); }); }

function setRep(v){ S.rep = String(v); JC.save(); const e = document.getElementById("repSel"); if (e){ e.value = S.rep; if (sbox) e.dispatchEvent(new Event("change", {bubbles: true})); } }
function setRate(v){ S.rate = String(v); JC.save(); const e = document.getElementById("rateSel"); if (e){ e.value = S.rate; if (sbox) e.dispatchEvent(new Event("change", {bubbles: true})); } }

/* sample: a real lesson sentence (K2-A-01) played with the app's own recorded voices, so speed 1.0 is the normal speed for both
   Korean and the meaning (RYU 2026-11-27: the phone's voices ran at different speeds). The meaning voice is the app's language;
   when the intro shows another language (not loaded until Start), the device's voice reads it. */
const SAMPLE_KO = "웃으면서 인사해요.";
const SAMPLE_M = {en: "I say hello with a smile.", vi: "Tôi mỉm cười chào.", mn: "Би инээмсэглэн мэндэлдэг.", ne: "म मुस्कुराउँदै अभिवादन गर्छु।", hi: "मैं मुस्कुराकर नमस्ते करता हूँ।", my: "ပြုံးပြီး နှုတ်ဆက်ပါတယ်။", lo: "ທັກທາຍດ້ວຍຮອຍຍິ້ມ.", zh: "我笑着打招呼。", uz: "Men jilmayib salom beraman.", bn: "আমি হাসিমুখে সালাম দিই।"};
const sampleM = () => SAMPLE_M[lang] || t().sample;
let playing = false, RUN = 0;   // v1.30.6: each play has its own number, so a stopped play can never wake up and talk over a new one
function stopSample(){ RUN++; if (playing){ playing = false; try { JC.quiet(); } catch (e) {} try { speechSynthesis.cancel(); } catch (e) {} try { if (SEL){ SEL.onended = SEL.onerror = null; SEL.pause(); } } catch (e) {} sampleBtn(); } }
function speak(text, l){ return new Promise(res => { try { const u = new SpeechSynthesisUtterance(text); u.lang = l; u.rate = +rate() || 1; u.onend = res; u.onerror = res; speechSynthesis.speak(u); setTimeout(res, 2500 + text.length * 300); } catch (e) { res(); } }); }
/* v1.30.3 (RYU 2026-11-27): the sample follows the repeat setting; the meaning plays once, after the first Korean (v1.30.6). A meaning in a language
   the app has not loaded yet plays its recorded clip from audio/sample/ (phones have no Uzbek voice, so the device voice was silent) */
let SEL = null;
function playClip(l){ return new Promise(res => { try { if (!SEL) SEL = new Audio(); let done = false; const end = () => { if (!done){ done = true; res(); } };
  SEL.onended = end; SEL.onerror = () => { if (!done){ done = true; speak(sampleM(), VLS[l]).then(res); } };
  SEL.src = "audio/sample/" + l + ".mp3"; SEL.playbackRate = +rate() || 1; const pr = SEL.play(); if (pr && pr.catch) pr.catch(SEL.onerror); setTimeout(end, 9000); } catch (e) { res(); } }); }
const VLS = {en:"en-US", vi:"vi-VN", mn:"mn-MN", hi:"hi-IN", ne:"ne-NP", my:"my-MM", lo:"lo-LA", zh:"zh-CN", uz:"uz-UZ", bn:"bn-BD"};
async function sample(){
  if (playing){ stopSample(); return; }
  const me = ++RUN, on = () => playing && RUN === me;
  playing = true; sampleBtn();
  if (!SEL) try { SEL = new Audio(); SEL.src = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA="; const pr = SEL.play(); if (pr && pr.catch) pr.catch(() => {}); } catch (e) {}   // unlock audio while this is still the tap (iPhone)
  const n = +rep() || Infinity;   /* RYU 2026-11-30: 0 = ∞, until stopped */   // v1.30.6 (RYU 2026-11-27): the repeat setting above; the meaning only after the first Korean
  for (let i = 0; i < n && on(); i++){
    await JC.speak(SAMPLE_KO, false);
    if (i === 0 && voice() && on()) await (lang === JC.LG ? JC.speak(sampleM(), true) : playClip(lang));
    if (on()) await new Promise(r => setTimeout(r, 175));   // pause halved (RYU 2026-11-30)
  }
  if (RUN === me){ playing = false; sampleBtn(); }
}
/* v1.31.29 (RYU 2026-11-28): the sample button shows ■ while playing; a tap stops it (as PhasaKAO) */
function sampleBtn(){ document.querySelectorAll('#intro [data-act="sample"]').forEach(b => { b.innerHTML = playing ? ICON.stop : ICON.play; }); }
/* RYU 2026-12-01 (= SpeakWorld v1.22.1): the "see how" button seemed to do nothing on phones (the steps sit right above it, so
   "scroll to centre" did not move); the guide now comes to the top and its steps light up once */
function showHow(){ const s = box && box.querySelector(".steps"); if (!s) return; const t = s.parentElement.querySelector(".otabs") || s;
  t.scrollIntoView({behavior: "smooth", block: "start"}); s.classList.remove("flash"); void s.offsetWidth; s.classList.add("flash"); }
/* v1.87.0 (RYU 2026-12-04): on PC the top photo stops a little below the top of the language list; the page colour runs on below,
   so the language card and the pass sit on the photo's edge. Offsets are layout px (the html zoom does not change them). */
/* the yellow sub line and the Korean title never wrap: shrink it (down to 70%) until it fits its column */
function subFit(){ if (!box) return;
  box.querySelectorAll(".hero .losub, .hero h1.ko").forEach(p => { p.style.fontSize = ""; const cs = getComputedStyle(p), f = parseFloat(cs.fontSize); let k = 1;
    const two = p.classList.contains("losub") && cs.whiteSpace !== "nowrap";   // v1.123.0: yellow line beside the icon may wrap to 2 lines
    const over = () => two ? p.getBoundingClientRect().height > parseFloat(getComputedStyle(p).lineHeight) * 2 + 2 : p.scrollWidth > p.clientWidth + 1;
    while (k > .7 && over()){ k -= .04; p.style.fontSize = (f * k).toFixed(2) + "px"; } }); }
function heroCut(){ if (!box) return; const h = box.querySelector(".hero"), L = box.querySelector(".lcard .langs");
  if (!h || !L || !box.classList.contains("D")){ if (h) h.classList.remove("cut"); return; }
  let y = 0, e = L; while (e && e !== h){ y += e.offsetTop; e = e.offsetParent; }
  if (e !== h){ h.classList.remove("cut"); return; }
  h.style.setProperty("--cut", Math.round(y + 56) + "px"); h.classList.add("cut"); }
/* RYU 2026-12-01: install / save / download / copy buttons all as wide as the widest one (labels differ by language) */
function eqBtns(){ if (!box) return; const bs = [...box.querySelectorAll(".dl .go,.addr button")]; bs.forEach(b => b.style.width = "");
  const w = Math.max(0, ...bs.map(b => b.offsetWidth)); if (w) bs.forEach(b => b.style.width = w + "px"); }
function toast(msg){ if (!box) return; const el = document.createElement("div"); el.className = "toast"; el.textContent = msg; el.style.position = "fixed"; el.style.bottom = "calc(96px + env(safe-area-inset-bottom,0px))"; box.appendChild(el); setTimeout(() => el.remove(), 2200); }
/* the app's own "save all audio" button does the work; its progress text is copied here */
function mirrorDl(){ const src = document.getElementById("dlMsg"), dst = box && box.querySelector("[data-dlmsg]"); if (src && dst) dst.textContent = src.textContent; }
{ const src = document.getElementById("dlMsg"); if (src && window.MutationObserver) new MutationObserver(mirrorDl).observe(src, {childList: true, characterData: true, subtree: true}); }
function toLangs(){ const l = box && box.querySelector(".langs"); if (!l) return; const s = l.closest(".sec") || l;
  s.scrollIntoView({behavior: "smooth", block: devOf() === "phone" ? "start" : "center"});
  l.classList.remove("flash"); void l.offsetWidth; l.classList.add("flash"); }
function goArea(a){ const b = document.querySelector('[data-g="' + a + '"]'); close(); if (b && lang === JC.LG) b.click(); }

document.addEventListener("click", ev => {
  const inS = !!sbox && sbox.contains(ev.target);
  if (inS && ev.target.closest("[data-sets-close]")){ setsClose(); return; }
  if (!inS && (!box || !box.contains(ev.target))) return;
  const b = ev.target.closest("button,a");
  if (lmenu && (!b || !b.closest(".lpwrap"))){ lmenu = false; render(); if (!b) return; }
  if (!b || b.disabled) return;
  /* v1.62.0 (RYU 2026-12-02, as SpeakWorld): the 🌐 button no longer opens a dropdown (it was cut off by the photo and could not scroll on phones);
     it takes you to the one language list below and makes it blink once */
  if (b.dataset.act === "lmenu"){ toLangs(); return; }
  if (b.dataset.lang){ stopSample(); lmenu = false; lang = b.dataset.lang; S.lang = lang; JC.save();
    /* v1.46.1 (RYU 2026-12-01: "약 3초가 안 들어갔다"): another language restarts at once behind the wait screen (src/wait.js), as SpeakWorld;
       the intro opens again in that language (jc-intro stays "open") */
    if (lang !== JC.LG && window.JC_WAIT){ JC_WAIT(lang); setTimeout(() => location.reload(), 120); return; }
    setC(lang); render(); return; }
  if (b.dataset.rep){ setRep(b.dataset.rep); render(); return; }
  if (b.dataset.theme){ S.theme = b.dataset.theme; JC.save(); JC.applyPrefs(); render(); return; }
  if (b.dataset.fz){ S.fz = +b.dataset.fz; JC.save(); JC.applyPrefs(); render(); return; }
  if (b.hasAttribute("data-voice")){ JC.setSayLo(!voice()); render(); return; }
  if (b.dataset.os){ const [d, k] = b.dataset.os.split(":"); os[d] = k; render(); return; }
  if (b.dataset.area){ ev.preventDefault(); goArea(b.dataset.area); return; }
  const a = b.dataset.act; if (!a) return;
  ev.preventDefault();
  if (a === "start") close();
  else if (a === "sample") sample();
  else if (a === "board") boardOpen();
  else if (a === "copy"){ const done = () => toast(t().copied); try { navigator.clipboard.writeText("https://" + URL_APP).then(done, done); } catch (e) { done(); } }
  else if (a === "install"){ if (bip){ bip.prompt(); bip.userChoice.then(() => { bip = null; }, () => {}); } else showHow(); }
  else if (a === "audio"){ const d = document.getElementById("dlAll"); if (d) d.click(); }
  else if (a === "how") showHow();
});
/* volume (RYU 2026-11-27): the slider row and its handler are the shared part core/vol.js (window.AVOL.row) */
document.addEventListener("input", ev => { if ((box || sbox) && ev.target.matches("#intro [data-rate],#lsets [data-rate]")){ const v = (+ev.target.value).toFixed(1).replace(/\.0$/, ""); setRate(v); const o = ev.target.closest(".rate").querySelector("output"); if (o) o.textContent = "×" + (+v).toFixed(1); } });
document.addEventListener("change", ev => { if ((box || sbox) && ev.target.matches("#intro [data-rate],#lsets [data-rate]")) render(); });
/* v1.125.0 (RYU 2026-12-08, = SpeakWorld v1.107.0): on phones the lesson's times · speed · voice row is gone; the bottom dock's ⚙ (core phone.js)
   opens this same learning-setup card (pass()) in a narrower sheet over the lesson, Close goes back. The card's look is intro.css, copied once
   for #lsets (the #intro rules that style the card's parts; root #intro rules give only their colour variables). No sample row. CSS: core design §82. */
const CLOSE = {en: "Close", zh: "关闭", vi: "Đóng", my: "ပိတ်ရန်", uz: "Yopish", bn: "বন্ধ করুন", ne: "बन्द गर्नुहोस्", mn: "Хаах", hi: "बंद करें", lo: "ປິດ"};
function setsCss(){ if (scss) return; scss = true;
  const TOK = /\.(pass[\w-]*|row|seg|sw|rate|lab|rtrack|ticks|vol|scarf|ph|pgear|vc|full|txt|on)\b|\boutput\b|input\[type="?range/;
  const ROOT = /^(html[^\s]*\s+)?#intro(\.[\w-]+|:not\([^)]*\))*$/;
  const split = t => { const o = []; let d = 0, c = ""; for (const ch of t){ if (ch === "(") d++; else if (ch === ")") d--; if (ch === "," && !d){ o.push(c.trim()); c = ""; } else c += ch; } if (c.trim()) o.push(c.trim()); return o; };
  const walk = rules => { let out = ""; for (const r of rules){
    if (r.media && r.cssRules){ const inner = walk(r.cssRules); if (inner) out += "@media " + r.conditionText + "{" + inner + "}"; continue; }
    if (!r.selectorText || r.selectorText.indexOf("#intro") < 0) continue;
    const parts = split(r.selectorText).filter(p => p.indexOf("#intro") >= 0);
    const root = parts.filter(p => ROOT.test(p)), kids = parts.filter(p => !ROOT.test(p) && TOK.test(p));
    if (kids.length) out += kids.map(p => p.replace(/#intro/g, "#lsets")).join(",") + "{" + r.style.cssText + "}";
    if (root.length){ let v = ""; for (let i = 0; i < r.style.length; i++){ const n = r.style[i]; if (n.startsWith("--")) v += n + ":" + r.style.getPropertyValue(n) + ";"; } if (v) out += root.map(p => p.replace(/#intro/g, "#lsets")).join(",") + "{" + v + "}"; } }
    return out; };
  let css = ""; for (const sh of document.styleSheets){ try { css += walk(sh.cssRules); } catch (e) {} }
  const st = document.createElement("style"); st.id = "lsets-css"; st.textContent = css; document.head.appendChild(st); }
function setsDraw(){ if (!sbox) return; const p = sbox.querySelector(".lsp"), y = p.scrollTop;
  sbox.className = "m P notr" + (isDark() ? " dk" : ""); sbox.setAttribute("data-l", lang); sbox.lang = lang; sbox.style.setProperty("--fz", fz());
  if (FONTS[lang]){ sbox.style.setProperty("--tf", FONTS[lang]); sbox.style.setProperty("--tf2", FONTS[lang]); }
  p.innerHTML = instRow() + pass(false) + '<div class="lsfoot"><button type="button" class="lsok" data-sets-close>' + esc(CLOSE[lang] || CLOSE.en) + '</button></div>'; p.scrollTop = y; }
function setsOpen(){ setsCss(); if (!sbox){ sbox = document.createElement("div"); sbox.id = "lsets";
    sbox.innerHTML = '<div class="lsbg" data-sets-close></div><div class="lsp" role="dialog" aria-modal="true" aria-label="' + esc(t().pass) + '"></div>'; document.body.appendChild(sbox); }
  setsDraw(); document.documentElement.classList.add("lsetson"); }
function setsClose(){ stopSample(); if (sbox){ sbox.remove(); sbox = null; } document.documentElement.classList.remove("lsetson"); }
document.addEventListener("keydown", ev => { if (sbox && ev.key === "Escape"){ ev.stopImmediatePropagation(); setsClose(); } }, true);
window.LSETS = {open: setsOpen, close: setsClose};
/* v1.168.0 RYU 2026-12-16 (= SpeakWorld v1.189.0): an install door inside the app, only when NOT running as the installed app (standalone):
   ① the bottom dock gets an install button after ⚙ (icon + x.inst), ② the ⚙ sheet starts with the intro's 앱 설치 row (x.dla / x.dlad).
   Tap = the browser's install prompt (Chrome/Edge/Android) or a small sheet with this device's steps (x.steps, the intro's own texts). CSS src/ai.css end. */
const DLI = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>';
/* v1.168.1 (RYU 2026-12-16 "PC에서 설치했는데 설치 버튼이 다시 나옴", = SpeakWorld v1.189.1): installed but opened in a browser tab is still a browser.
   Chrome/Edge/Android only send beforeinstallprompt while NOT installed → there the door waits for it; Safari shows it as before; an install here is remembered. */
const BIPOK = "onbeforeinstallprompt" in window;
function instNeed(){ let done = false; try { done = localStorage.getItem("kolearn-en-inst-done") === "1"; } catch (e) {} return !standalone && !done && (!BIPOK || !!bip); }
window.addEventListener("beforeinstallprompt", () => { try { localStorage.removeItem("kolearn-en-inst-done"); } catch (e) {} setTimeout(() => dkInst(0), 0); });
function instRow(){ if (!instNeed()) return ""; const x = t();
  return `<div class="jcinrow"><img src="icon-192.png" alt=""><span class="t"><b>${esc(x.dla)}</b><small>${esc(x.dlad)}</small></span><button type="button" class="jcinb" data-jcinst>${DLI}<span>${esc(x.inst)}</span></button></div>`; }
let ibox = null;
function instClose(){ if (ibox){ ibox.remove(); ibox = null; } document.documentElement.classList.remove("jcinston"); }
function instHow(){ instClose(); const x = t(), d = RDEV, k0 = os[d] === "atab" ? "android" : os[d];
  const st = (k0 === "android" ? x.steps.android.slice(1) : x.steps[k0]).map(s => `<li><span>${kb(s)}</span></li>`).join("");
  ibox = document.createElement("div"); ibox.id = "jcinst"; ibox.lang = lang; ibox.setAttribute("data-l", lang); if (FONTS[lang]) ibox.style.setProperty("--tf", FONTS[lang]);
  ibox.innerHTML = `<div class="jcibg" data-jcinst-close></div><div class="jcip" role="dialog" aria-modal="true" aria-label="${esc(x.it)}">
    <div class="jcihd"><img src="icon-192.png" alt=""><div><h3>${esc(x.it)}</h3><p lang="ko">홈 화면에 설치</p></div></div>
    ${detectChip(d)}<ol class="jcist">${st}</ol>
    <div class="jcift"><button type="button" class="jciok" data-jcinst-close>${esc(CLOSE[lang] || CLOSE.en)}</button></div></div>`;
  document.body.appendChild(ibox); document.documentElement.classList.add("jcinston"); }
function instHide(){ try { localStorage.setItem("kolearn-en-inst-done", "1"); } catch (e) {} document.querySelectorAll("#dock .dkinst, #lsets .jcinrow").forEach(e => e.remove()); }
function instGo(){ if (bip){ const e = bip; e.prompt(); e.userChoice.then(r => { bip = null; if (r && r.outcome === "accepted") instHide(); }, () => {}); } else instHow(); }
window.addEventListener("appinstalled", instHide);
document.addEventListener("click", ev => { const b = ev.target.closest && ev.target.closest("[data-jcinst],[data-jcinst-close]"); if (!b) return;
  ev.preventDefault(); ev.stopPropagation(); if (b.hasAttribute("data-jcinst-close")) instClose(); else { setsClose(); instGo(); } }, true);
document.addEventListener("keydown", ev => { if (ibox && ev.key === "Escape"){ ev.preventDefault(); ev.stopImmediatePropagation(); instClose(); } }, true);
function dkInst(n){ if (!instNeed()) return; const s = document.querySelector("#dock .dkset"); if (!s){ if (n < 40) setTimeout(() => dkInst(n + 1), 250); return; }
  const bar = s.parentNode; if (bar.querySelector(".dkinst")) return;
  const b = document.createElement("button"); b.type = "button"; b.className = "dkinst"; b.setAttribute("data-jcinst", "");
  const lab = () => { const x = t(); b.setAttribute("aria-label", x.dla); b.title = x.dla; b.innerHTML = `<span class="ico">${DLI}</span><span class="lb2">${esc(x.inst)}</span>`; }; lab();
  s.after(b);
  /* core phone.js moves ⚙ back after 🔍; the install button follows it */
  new MutationObserver(() => { const g = bar.querySelector(".dkset"); if (g && g.nextElementSibling !== b) g.after(b); }).observe(bar, {childList: true}); }
dkInst(0);
document.addEventListener("keydown", ev => { if (box && ev.key === "Escape"){ if (lmenu){ lmenu = false; render(); } else close(); } }, true);

/* the video card (intro and 도움말): the picture turns into the YouTube player in place */
document.addEventListener("click", ev => {
  const b = ev.target.closest && ev.target.closest(".ytv[data-yt]"); if (!b) return;
  ev.preventDefault(); stopSample(); try { JC.quiet(); } catch (e) {}
  const f = document.createElement("iframe");
  f.src = "https://www.youtube-nocookie.com/embed/" + b.dataset.yt + "?autoplay=1&rel=0&playsinline=1";
  f.title = "JeyCampus intro video"; f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen"; f.allowFullscreen = true;
  const w = document.createElement("div"); w.className = "ytv on"; w._card = b; w.appendChild(f); b.replaceWith(w);
}, true);

/* a way back: a button under the theme row */
{ const pf = document.getElementById("prefs"); if (pf){ const p = document.createElement("p"); p.className = "langline";
  const b = document.createElement("button"); b.type = "button"; b.className = "pb"; b.innerHTML = '<img src="icon-192.png" alt="" style="width:18px;height:18px;border-radius:5px;vertical-align:-4px"> HOME'; b.title = "JeyCampus 첫 화면";
  b.addEventListener("click", () => window.JC.intro()); p.appendChild(b);   /* v1.57.0: a fresh load, as the title */ (pf.nextElementSibling && pf.nextElementSibling.classList.contains("langline") ? pf.nextElementSibling : pf).after(p); } }

/* v1.25.6 (RYU 2026-11-27): footer on tablet/PC: JJU logo and version at the left; theme, text size, 🌐 and the intro button
   at the right, the two buttons on one line (CSS .footbar in src/intro.css; on phones the order stays as before) */
{ const pf = document.getElementById("prefs"), jf = document.querySelector(".jjufoot"), ver = document.getElementById("ver"), pv = document.querySelector(".jcpriv"), dl = document.getElementById("dlbox");
  /* v1.34.2 (RYU 2026-11-29, after SpeakWorld): one centred row (theme, text size, HOME, save audio), the privacy line, then the JJU logo and version small */
  if (pf && jf && ver){
    const lines = [...document.querySelectorAll(".langline")];
    const bar = document.createElement("div"), R = document.createElement("div"), B = document.createElement("div"), L = document.createElement("div");
    bar.className = "footbar jcfoot"; R.className = "fbr"; B.className = "fbbtns"; L.className = "fbl";
    pf.before(bar); lines.forEach(l => B.appendChild(l)); if (dl) B.appendChild(dl); R.append(pf, B); L.append(jf, ver); bar.append(R); if (pv) bar.append(pv); bar.append(L);
  } }
/* open: no lesson link in the address, and not yet shown in this visit */
/* refresh keeps whichever screen was showing: the intro stays open until Start is pressed */
let st = null; try { st = sessionStorage.getItem("jc-intro"); } catch (e) {}
/* v1.163.0: #guide put in by guide.js for a new learner counts as "no address" (since v1.149.0 a first visit skipped the intro) */
if (st === "open" || ((location.hash.length <= 1 || window.JC_GDAUTO) && st !== "closed")) open();
/* v1.124.0 (RYU 2026-12-07): the phone main top band's language pill (core pband) opens the intro at the language list */
try { if (sessionStorage.getItem("jc-tolangs")){ sessionStorage.removeItem("jc-tolangs"); if (box) setTimeout(toLangs, 450); } } catch (e) {}
/* v1.57.0 (RYU 2026-12-02): from the lessons back to the intro = a fresh page load (as the first visit), so nothing of the lesson screen
   (the blurred top on iPad, scroll, sticky bar) carries over into the intro. The page opens on the intro (jc-intro "open", see above). */
/* v1.135.0 RYU 2026-12-10: voice 크게 / 작게 = one text-size step (A− A A+ A++) */
window.JC.fzStep = d => { const L = [0.9, 1, 1.15, 1.3]; let i = L.indexOf(fz()); if (i < 0) i = 1; const j = Math.max(0, Math.min(L.length - 1, i + d)); if (j !== i){ S.fz = L[j]; JC.save(); JC.applyPrefs(); if (sbox) setsDraw(); if (box) render(); } return ["A−", "A", "A+", "A++"][j]; };
window.JC.introClose = () => { if (box) close(); };   // v1.134.0: voice commands 문장 · 단어 · 퀴즈 · 찾기 from the intro
window.JC.intro = () => { if (box) return; try { sessionStorage.setItem("jc-intro", "open"); } catch (e) { open(); return; }
  try { window.scrollTo(0, 0); } catch (e) {} location.reload(); };   // v1.63.3: at the top first, as PhasaKAO v3.48: iOS brings a reloaded page back to its scroll place, under the intro
})();
