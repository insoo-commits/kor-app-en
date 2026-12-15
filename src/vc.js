/* v1.132.3 RYU 2026-12-09: the name is shown as “제!이!야!” everywhere (= SpeakWorld “말!랑!아!”: said syllable by syllable it is heard far better).
   v1.132.0 RYU 2026-12-09 ("이 기능을 그대로 Jey에도 넣자", "제이는 제이야 라고 부르면 됨"): 음성 명령 시험판, ported from SpeakWorld
   v1.117.0–v1.117.3 (world app.js, window.SW_VC). Off by default; turned on in ⚙ 나의 학습 설정 (the intro card and the #lsets sheet,
   row after 뜻 음성). The first time a notice (mic only while the app is open, speech goes to the browser maker, earphones help, iPhone may
   not work), then the browser's own mic question. On/off lasts this visit only (sessionStorage jc-vc): closing the app turns it off;
   the notice-seen mark (localStorage jc-vc-ok) stays.
   Web Speech API in Korean (ko-KR): the commands are Korean words, the same as SpeakWorld (for JeyCampus learners also a speaking
   practice); the notice, list and pill are in the explanation language (VT below), the Korean words stay Korean.
   "제이야" (the mascot's name) first, always: playback pauses, the page dims, 제이 hops up above the dock and answers (네! / 부르셨어요? …,
   device Korean voice, raised pitch), then waits ~8 s for a command; no command → playback goes on. "제이야 다음" in one breath works too.
   Commands: 다음 · 이전 · 다시 · 멈춰 · 계속 · 시작 · 다음 묶음 · 이전 묶음.
   시작 = from the first line that starts on screen, the way the user was listening (one line by the 횟수 setting / 묶음 / 연속).
   계속 = the paused line, only if it is still on screen; otherwise = 시작. Nothing playing + 다음 / 이전 / 다시 / 계속 = 시작.
   While on: the dock gets a red edge and a pill above it (tap = command list, Off); the playing line's 🔊 is a small 제이.
   Earphone / lock-screen ⏭ ⏮ = next / previous sentence: already so in core play (msSync → skipBy). Needs window.JC_PL (src/app.js). */
(function(){
const SR = window.SpeechRecognition || window.webkitSpeechRecognition, H = document.documentElement, KEY = "jc-vc", OK = "jc-vc-ok", RED = "#D9363E";
const PL = window.JC_PL; if (!PL) return;
const P = PL.P, LG = (window.JC && window.JC.LG) || "en";
const VT = {
 en: {nm:"Voice commands", trial:"Trial", nosup:"Not available in this browser (use Chrome · Edge · Samsung Internet)", off:"Off", wait:"Speak now", helpT:"Say it like this",
  h:["Call first. Jey stops, answers and waits","Next sentence","Previous sentence","This sentence once more","Stop (그만 · 정지)","Play from what is on the screen now","Go on from where it stopped","From the first sentence of this lesson","Next lesson","Previous lesson"],
  helpP:"You can say it in one go, like “제!이!야! 다음”. 🎧 Earphones help it hear you.",
  askT:"Turn on voice commands?", askL:"While a lesson plays, call “제!이!야!” and Jey stops and answers. Then say “다음”, “이전”, “다시” or “멈춰” to move on without your hands. The commands are Korean words, so it is speaking practice too.",
  li:["The mic listens <b>only while this app is open</b>. Turning it off stops it at once.","To turn speech into text it is sent to <b>the browser maker (Chrome = Google)</b>. The app saves no recordings.","It may take the app’s own voice for a command. <b>Earphones</b> make it accurate.","On iPhone / iPad (Safari) it may not work well yet."],
  nx:"Next, the browser asks to allow the microphone.", later:"Later", on:"Turn on", ok:"OK", nomic:"The microphone can’t be used here, so voice commands are off."},
 zh: {nm:"语音指令", trial:"试用版", nosup:"此浏览器不支持（请用 Chrome · Edge · 三星浏览器）", off:"关闭", wait:"请说", helpT:"这样说",
  h:["先叫它。Jey 会停下、回答并等待","下一句","上一句","这一句再来一次","停止（그만 · 정지）","从现在屏幕上看到的地方播放","从停下的地方继续","从本课第一句开始","下一课","上一课"],
  helpP:"也可以一口气说，例如“제!이!야! 다음”。🎧 戴耳机更容易听清。",
  askT:"要打开语音指令吗？", askL:"课程播放时叫一声“제!이!야!”，Jey 会停下并回答。接着说“다음”“이전”“다시”或“멈춰”，不用手也能操作。指令都是韩语，也是口语练习。",
  li:["麦克风<b>只在本应用打开时</b>收听。关闭后立即停止。","为了把语音变成文字，声音会发送给<b>浏览器公司（Chrome 为 Google）</b>。本应用不保存录音。","应用自己的声音可能被误听为指令。使用<b>耳机</b>更准确。","在 iPhone / iPad（Safari）上可能还不太好用。"],
  nx:"接下来浏览器会询问是否允许使用麦克风。", later:"以后再说", on:"打开", ok:"确定", nomic:"这里无法使用麦克风，语音指令已关闭。"},
 vi: {nm:"Lệnh bằng giọng nói", trial:"Bản thử", nosup:"Trình duyệt này không hỗ trợ (hãy dùng Chrome · Edge · Samsung Internet)", off:"Tắt", wait:"Hãy nói", helpT:"Hãy nói như sau",
  h:["Gọi trước. Jey dừng lại, trả lời và chờ","Câu tiếp theo","Câu trước","Câu này thêm một lần","Dừng (그만 · 정지)","Phát từ phần đang thấy trên màn hình","Tiếp tục từ chỗ đã dừng","Từ câu đầu tiên của bài này","Bài tiếp theo","Bài trước"],
  helpP:"Có thể nói liền một lần, ví dụ “제!이!야! 다음”. 🎧 Dùng tai nghe sẽ nghe rõ hơn.",
  askT:"Bật lệnh bằng giọng nói?", askL:"Khi bài học đang phát, hãy gọi “제!이!야!”, Jey sẽ dừng và trả lời. Sau đó nói “다음”, “이전”, “다시” hoặc “멈춰” để điều khiển mà không cần tay. Lệnh là từ tiếng Hàn nên cũng là luyện nói.",
  li:["Micrô <b>chỉ nghe khi ứng dụng đang mở</b>. Tắt là dừng ngay.","Để chuyển lời nói thành chữ, âm thanh được gửi đến <b>hãng trình duyệt (Chrome là Google)</b>. Ứng dụng không lưu bản ghi.","Có thể nhầm giọng của chính ứng dụng là lệnh. Dùng <b>tai nghe</b> sẽ chính xác hơn.","Trên iPhone / iPad (Safari) có thể chưa hoạt động tốt."],
  nx:"Tiếp theo, trình duyệt sẽ hỏi cho phép dùng micrô.", later:"Để sau", on:"Bật", ok:"OK", nomic:"Không dùng được micrô ở đây nên lệnh giọng nói đã tắt."},
 uz: {nm:"Ovozli buyruqlar", trial:"Sinov", nosup:"Bu brauzerda ishlamaydi (Chrome · Edge · Samsung Internet dan foydalaning)", off:"Oʻchirish", wait:"Gapiring", helpT:"Shunday deng",
  h:["Avval chaqiring. Jey toʻxtaydi, javob beradi va kutadi","Keyingi gap","Oldingi gap","Shu gapni yana bir marta","Toʻxtatish (그만 · 정지)","Hozir ekranda koʻringan joydan ijro","Toʻxtagan joydan davom ettirish","Shu darsning birinchi gapidan","Keyingi dars","Oldingi dars"],
  helpP:"Bir nafasda ham aytish mumkin: “제!이!야! 다음”. 🎧 Quloqchin bilan yaxshiroq eshitadi.",
  askT:"Ovozli buyruqlar yoqilsinmi?", askL:"Dars ijro etilayotganda “제!이!야!” deb chaqiring — Jey toʻxtab javob beradi. Keyin “다음”, “이전”, “다시” yoki “멈춰” desangiz, qoʻl tegizmasdan boshqarasiz. Buyruqlar koreyscha soʻzlar, demak bu gapirish mashqi ham.",
  li:["Mikrofon <b>faqat ilova ochiq paytda</b> eshitadi. Oʻchirsangiz darhol toʻxtaydi.","Nutqni matnga aylantirish uchun ovoz <b>brauzer kompaniyasiga (Chrome — Google)</b> yuboriladi. Ilova yozuvni saqlamaydi.","Ilovaning oʻz ovozini buyruq deb oʻylashi mumkin. <b>Quloqchin</b> bilan aniqroq.","iPhone / iPad (Safari) da hali yaxshi ishlamasligi mumkin."],
  nx:"Keyin brauzer mikrofonga ruxsat soʻraydi.", later:"Keyinroq", on:"Yoqish", ok:"OK", nomic:"Bu yerda mikrofondan foydalanib boʻlmaydi, ovozli buyruqlar oʻchirildi."},
 bn: {nm:"ভয়েস কমান্ড", trial:"পরীক্ষামূলক", nosup:"এই ব্রাউজারে চলে না (Chrome · Edge · Samsung Internet ব্যবহার করুন)", off:"বন্ধ", wait:"এখন বলুন", helpT:"এভাবে বলুন",
  h:["আগে ডাকুন। Jey থেমে উত্তর দিয়ে অপেক্ষা করবে","পরের বাক্য","আগের বাক্য","এই বাক্য আরেকবার","থামান (그만 · 정지)","এখন স্ক্রিনে যা দেখা যাচ্ছে সেখান থেকে বাজান","যেখানে থেমেছিল সেখান থেকে চালান","এই পাঠের প্রথম বাক্য থেকে","পরের পাঠ","আগের পাঠ"],
  helpP:"একবারে বলতেও পারেন, যেমন “제!이!야! 다음”। 🎧 ইয়ারফোন থাকলে ভালো শোনে।",
  askT:"ভয়েস কমান্ড চালু করবেন?", askL:"পাঠ বাজার সময় “제!이!야!” বলে ডাকুন, Jey থেমে উত্তর দেবে। তারপর “다음”, “이전”, “다시” বা “멈춰” বললে হাত ছাড়াই চালাতে পারবেন। কমান্ডগুলো কোরিয়ান শব্দ, তাই এটা কথা বলার অনুশীলনও।",
  li:["মাইক <b>শুধু অ্যাপ খোলা থাকলে</b> শোনে। বন্ধ করলে সঙ্গে সঙ্গে থামে।","কথাকে লেখায় বদলাতে শব্দ <b>ব্রাউজার কোম্পানির (Chrome হলে Google)</b> কাছে পাঠানো হয়। অ্যাপ কোনো রেকর্ডিং রাখে না।","অ্যাপের নিজের শব্দকে কমান্ড ভাবতে পারে। <b>ইয়ারফোন</b> দিলে ঠিকঠাক হয়।","iPhone / iPad (Safari)-এ এখনো ভালো না চলতে পারে।"],
  nx:"এরপর ব্রাউজার মাইক ব্যবহারের অনুমতি চাইবে।", later:"পরে", on:"চালু করুন", ok:"ঠিক আছে", nomic:"এখানে মাইক ব্যবহার করা যাচ্ছে না, তাই ভয়েস কমান্ড বন্ধ।"},
 mn: {nm:"Дуут тушаал", trial:"Туршилт", nosup:"Энэ хөтөч дэмжихгүй (Chrome · Edge · Samsung Internet ашиглана уу)", off:"Унтраах", wait:"Хэлээрэй", helpT:"Ингэж хэлээрэй",
  h:["Эхлээд дууд. Jey зогсоод хариулж хүлээнэ","Дараагийн өгүүлбэр","Өмнөх өгүүлбэр","Энэ өгүүлбэрийг дахин нэг удаа","Зогсоох (그만 · 정지)","Одоо дэлгэц дээр харагдаж буй хэсгээс тоглуулах","Зогссон газраас үргэлжлүүлэх","Энэ хичээлийн эхний өгүүлбэрээс","Дараагийн хичээл","Өмнөх хичээл"],
  helpP:"“제!이!야! 다음” гэх мэтээр нэг дор хэлж болно. 🎧 Чихэвчтэй бол илүү сайн сонсоно.",
  askT:"Дуут тушаалыг асаах уу?", askL:"Хичээл тоглож байхад “제!이!야!” гэж дуудвал Jey зогсоод хариулна. Дараа нь “다음”, “이전”, “다시”, “멈춰” гэвэл гар хүрэхгүйгээр удирдана. Тушаалууд солонгос үг тул ярианы дасгал ч болно.",
  li:["Микрофон <b>зөвхөн апп нээлттэй үед</b> сонсоно. Унтраавал шууд зогсоно.","Яриаг бичвэр болгохын тулд дуу <b>хөтчийн компанид (Chrome бол Google)</b> илгээгдэнэ. Апп бичлэг хадгалахгүй.","Аппын өөрийн дууг тушаал гэж андуурч болно. <b>Чихэвч</b> хэрэглэвэл илүү зөв.","iPhone / iPad (Safari) дээр одоогоор сайн ажиллахгүй байж магадгүй."],
  nx:"Дараа нь хөтөч микрофон зөвшөөрөхийг асууна.", later:"Дараа", on:"Асаах", ok:"OK", nomic:"Энд микрофон ашиглах боломжгүй тул дуут тушаал унтарлаа."},
 ne: {nm:"आवाज आदेश", trial:"परीक्षण", nosup:"यो ब्राउजरमा चल्दैन (Chrome · Edge · Samsung Internet प्रयोग गर्नुहोस्)", off:"बन्द", wait:"अब बोल्नुहोस्", helpT:"यसरी भन्नुहोस्",
  h:["पहिले बोलाउनुहोस्। Jey रोकिन्छ, जवाफ दिन्छ र पर्खन्छ","अर्को वाक्य","अघिल्लो वाक्य","यही वाक्य फेरि एक पटक","रोक्नुहोस् (그만 · 정지)","अहिले स्क्रिनमा देखिएको ठाउँबाट बजाउनुहोस्","रोकिएको ठाउँबाट जारी राख्नुहोस्","यो पाठको पहिलो वाक्यबाट","अर्को पाठ","अघिल्लो पाठ"],
  helpP:"“제!이!야! 다음” जस्तै एकैचोटि पनि भन्न सकिन्छ। 🎧 इयरफोनले राम्रो सुन्छ।",
  askT:"आवाज आदेश खोल्ने?", askL:"पाठ बजिरहेको बेला “제!이!야!” भनेर बोलाउनुहोस्, Jey रोकिएर जवाफ दिन्छ। त्यसपछि “다음”, “이전”, “다시” वा “멈춰” भन्दा हात नचलाई अघि बढ्न सकिन्छ। आदेशहरू कोरियाली शब्द हुन्, त्यसैले बोल्ने अभ्यास पनि हुन्छ।",
  li:["माइकले <b>यो एप खुला हुँदा मात्र</b> सुन्छ। बन्द गर्नासाथ रोकिन्छ।","बोलीलाई अक्षरमा बदल्न आवाज <b>ब्राउजर कम्पनी (Chrome भए Google)</b> मा पठाइन्छ। एपले रेकर्डिङ राख्दैन।","एपकै आवाजलाई आदेश ठान्न सक्छ। <b>इयरफोन</b> लगाउँदा सही हुन्छ।","iPhone / iPad (Safari) मा अझै राम्रोसँग नचल्न सक्छ।"],
  nx:"त्यसपछि ब्राउजरले माइक अनुमति माग्छ।", later:"पछि", on:"खोल्नुहोस्", ok:"ठिक छ", nomic:"यहाँ माइक प्रयोग गर्न मिलेन, त्यसैले आवाज आदेश बन्द भयो।"},
 hi: {nm:"आवाज़ कमांड", trial:"ट्रायल", nosup:"इस ब्राउज़र में नहीं चलता (Chrome · Edge · Samsung Internet इस्तेमाल करें)", off:"बंद", wait:"अब बोलिए", helpT:"ऐसे बोलिए",
  h:["पहले बुलाइए। Jey रुककर जवाब देगा और इंतज़ार करेगा","अगला वाक्य","पिछला वाक्य","यही वाक्य एक बार और","रोकें (그만 · 정지)","अभी स्क्रीन पर दिख रही जगह से चलाएँ","जहाँ रुका था वहीं से चलाएँ","इस पाठ के पहले वाक्य से","अगला पाठ","पिछला पाठ"],
  helpP:"“제!이!야! 다음” की तरह एक साथ भी बोल सकते हैं। 🎧 ईयरफ़ोन से बेहतर सुनता है।",
  askT:"आवाज़ कमांड चालू करें?", askL:"पाठ चलते समय “제!이!야!” कहकर बुलाइए, Jey रुककर जवाब देगा। फिर “다음”, “이전”, “다시” या “멈춰” कहें तो हाथ लगाए बिना आगे बढ़ सकते हैं। कमांड कोरियाई शब्द हैं, इसलिए यह बोलने का अभ्यास भी है।",
  li:["माइक <b>सिर्फ़ ऐप खुला रहने तक</b> सुनता है। बंद करते ही रुक जाता है।","बोली को लिखावट में बदलने के लिए आवाज़ <b>ब्राउज़र कंपनी (Chrome में Google)</b> को भेजी जाती है। ऐप कोई रिकॉर्डिंग नहीं रखता।","ऐप की अपनी आवाज़ को कमांड समझ सकता है। <b>ईयरफ़ोन</b> से सही चलता है।","iPhone / iPad (Safari) पर अभी ठीक से न चले ऐसा हो सकता है।"],
  nx:"इसके बाद ब्राउज़र माइक की अनुमति माँगेगा।", later:"बाद में", on:"चालू करें", ok:"ठीक है", nomic:"यहाँ माइक इस्तेमाल नहीं हो सकता, इसलिए आवाज़ कमांड बंद है।"},
 my: {nm:"အသံဖြင့် ညွှန်ကြားချက်", trial:"စမ်းသပ်", nosup:"ဤဘရောက်ဇာတွင် မရပါ (Chrome · Edge · Samsung Internet သုံးပါ)", off:"ပိတ်", wait:"ပြောပါ", helpT:"ဤသို့ ပြောပါ",
  h:["အရင်ခေါ်ပါ။ Jey ရပ်ပြီး ဖြေကာ စောင့်မည်","နောက်စာကြောင်း","ရှေ့စာကြောင်း","ဒီစာကြောင်း နောက်တစ်ခါ","ရပ်ရန် (그만 · 정지)","ယခု မျက်နှာပြင်ပေါ်ရှိ နေရာမှ ဖွင့်ရန်","ရပ်ခဲ့သည့်နေရာမှ ဆက်ရန်","ဤသင်ခန်းစာ၏ ပထမဆုံးစာကြောင်းမှ","နောက်သင်ခန်းစာ","ရှေ့သင်ခန်းစာ"],
  helpP:"“제!이!야! 다음” ကဲ့သို့ တစ်ခါတည်း ပြောလည်း ရသည်။ 🎧 နားကြပ်သုံးလျှင် ပိုကြားသည်။",
  askT:"အသံဖြင့် ညွှန်ကြားချက် ဖွင့်မလား?", askL:"သင်ခန်းစာ ဖွင့်နေစဉ် “제!이!야!” ဟု ခေါ်လျှင် Jey ရပ်ပြီး ဖြေမည်။ ထို့နောက် “다음”, “이전”, “다시” သို့မဟုတ် “멈춰” ဟုပြောလျှင် လက်မသုံးဘဲ ထိန်းနိုင်သည်။ ညွှန်ကြားချက်များမှာ ကိုရီးယားစကားလုံးဖြစ်၍ စကားပြောလေ့ကျင့်မှုလည်း ဖြစ်သည်။",
  li:["မိုက်သည် <b>ဤအက်ပ် ဖွင့်ထားစဉ်သာ</b> နားထောင်သည်။ ပိတ်လျှင် ချက်ချင်းရပ်သည်။","စကားကို စာအဖြစ်ပြောင်းရန် အသံကို <b>ဘရောက်ဇာ ကုမ္ပဏီ (Chrome ဆိုလျှင် Google)</b> သို့ ပို့သည်။ အက်ပ်က အသံသွင်းချက် မသိမ်းပါ။","အက်ပ်၏ ကိုယ်ပိုင်အသံကို ညွှန်ကြားချက်ဟု ထင်နိုင်သည်။ <b>နားကြပ်</b>သုံးလျှင် ပိုမှန်သည်။","iPhone / iPad (Safari) တွင် မကောင်းသေးနိုင်ပါ။"],
  nx:"ထို့နောက် ဘရောက်ဇာက မိုက်ခွင့်ပြုရန် မေးမည်။", later:"နောက်မှ", on:"ဖွင့်မည်", ok:"OK", nomic:"ဤနေရာတွင် မိုက်မသုံးနိုင်၍ အသံညွှန်ကြားချက် ပိတ်ထားသည်။"},
 lo: {nm:"ຄຳສັ່ງດ້ວຍສຽງ", trial:"ທົດລອງ", nosup:"ບຣາວເຊີນີ້ໃຊ້ບໍ່ໄດ້ (ໃຊ້ Chrome · Edge · Samsung Internet)", off:"ປິດ", wait:"ເວົ້າໄດ້ເລີຍ", helpT:"ເວົ້າແບບນີ້",
  h:["ເອີ້ນກ່ອນ. Jey ຈະຢຸດ, ຕອບ ແລ້ວລໍຖ້າ","ປະໂຫຍກຕໍ່ໄປ","ປະໂຫຍກກ່ອນ","ປະໂຫຍກນີ້ອີກເທື່ອໜຶ່ງ","ຢຸດ (그만 · 정지)","ຫຼິ້ນຈາກບ່ອນທີ່ເຫັນໃນໜ້າຈໍຕອນນີ້","ຫຼິ້ນຕໍ່ຈາກບ່ອນທີ່ຢຸດ","ຈາກປະໂຫຍກທຳອິດຂອງບົດນີ້","ບົດຕໍ່ໄປ","ບົດກ່ອນ"],
  helpP:"ເວົ້າເທື່ອດຽວກໍໄດ້ ເຊັ່ນ “제!이!야! 다음”. 🎧 ໃສ່ຫູຟັງຈະໄດ້ຍິນຊັດກວ່າ.",
  askT:"ເປີດຄຳສັ່ງດ້ວຍສຽງບໍ?", askL:"ຕອນບົດຮຽນກຳລັງຫຼິ້ນ ໃຫ້ເອີ້ນ “제!이!야!” ແລ້ວ Jey ຈະຢຸດ ແລະຕອບ. ຈາກນັ້ນເວົ້າ “다음”, “이전”, “다시” ຫຼື “멈춰” ກໍຄວບຄຸມໄດ້ໂດຍບໍ່ໃຊ້ມື. ຄຳສັ່ງເປັນຄຳເກົາຫຼີ ຈຶ່ງເປັນການຝຶກເວົ້ານຳ.",
  li:["ໄມຟັງ <b>ສະເພາະຕອນເປີດແອັບນີ້</b>. ປິດແລ້ວຢຸດທັນທີ.","ເພື່ອປ່ຽນສຽງເປັນຕົວໜັງສື ສຽງຈະຖືກສົ່ງໄປ <b>ບໍລິສັດບຣາວເຊີ (Chrome ແມ່ນ Google)</b>. ແອັບບໍ່ເກັບການບັນທຶກ.","ອາດຟັງສຽງຂອງແອັບເອງເປັນຄຳສັ່ງ. ໃຊ້ <b>ຫູຟັງ</b> ຈະຖືກຕ້ອງກວ່າ.","ໃນ iPhone / iPad (Safari) ອາດຍັງໃຊ້ບໍ່ດີ."],
  nx:"ຕໍ່ໄປ ບຣາວເຊີຈະຖາມອະນຸຍາດໄມ.", later:"ໄວ້ກ່ອນ", on:"ເປີດ", ok:"ຕົກລົງ", nomic:"ໃຊ້ໄມບ່ອນນີ້ບໍ່ໄດ້ ຈຶ່ງປິດຄຳສັ່ງດ້ວຍສຽງ."}
};
const X = VT[LG] || VT.en;
/* v1.134.0 RYU 2026-12-10 (= SpeakWorld v1.127.0): 중지 (full stop) + screens 문장 · 단어 · 퀴즈 · 홈 · 설정 · 찾기. Their list lines: [중지, 홈, 설정, 찾기]
   and the two group names; 문장 · 단어 · 퀴즈 take the mode buttons' own words */
const VT2 = {en: [["Stop playing completely", "Home screen", "Study settings (say again = close)", "Search · Translate"], ["Playback", "Screens"]],
 zh: [["完全停止播放", "首页", "学习设置（再说一次 = 关闭）", "查找 · 翻译"], ["播放", "画面"]],
 vi: [["Dừng hẳn việc phát", "Màn hình đầu", "Cài đặt học (nói lại = đóng)", "Tìm · Dịch"], ["Phát", "Màn hình"]],
 uz: [["Ijroni butunlay toʻxtatish", "Bosh ekran", "Oʻqish sozlamalari (yana = yopish)", "Qidirish · Tarjima"], ["Ijro", "Ekranlar"]],
 bn: [["বাজানো পুরোপুরি বন্ধ", "শুরুর পাতা", "শেখার সেটিংস (আবার বললে বন্ধ)", "খোঁজা · অনুবাদ"], ["বাজানো", "পাতা"]],
 mn: [["Тоглуулахыг бүрэн зогсоох", "Нүүр хуудас", "Суралцах тохиргоо (дахин = хаах)", "Хайх · Орчуулах"], ["Тоглуулах", "Дэлгэц"]],
 ne: [["बजाउन पूरै बन्द", "सुरुको पृष्ठ", "सिकाइ सेटिङ (फेरि भने बन्द)", "खोज · अनुवाद"], ["बजाउने", "पृष्ठ"]],
 hi: [["चलाना पूरी तरह बंद", "शुरुआती पेज", "सीखने की सेटिंग (फिर कहें = बंद)", "खोज · अनुवाद"], ["चलाना", "पेज"]],
 my: [["ဖွင့်ခြင်းကို လုံးဝရပ်", "ပင်မစာမျက်နှာ", "လေ့လာမှု ဆက်တင် (ထပ်ပြော = ပိတ်)", "ရှာ · ဘာသာပြန်"], ["ဖွင့်ခြင်း", "စာမျက်နှာ"]],
 lo: [["ຢຸດການຫຼິ້ນທັງໝົດ", "ໜ້າທຳອິດ", "ຕັ້ງຄ່າການຮຽນ (ເວົ້າອີກ = ປິດ)", "ຊອກ · ແປ"], ["ຫຼິ້ນ", "ໜ້າຈໍ"]]};
const X2 = VT2[LG] || VT2.en;
/* v1.135.0 RYU 2026-12-10 ("모두 넣어줘"): group 설정 — 빠르게·느리게, 한 번…다섯 번, 뜻, 크게·작게 */
const VT3 = {en: ["Settings", ["Speed one step", "Repeat count (“무한” = ∞)", "Meaning of this sentence once", "Text size one step"]],
 zh: ["设置", ["语速调一档", "重复次数（“무한” = ∞）", "这一句的意思说一次", "字体大小调一档"]],
 vi: ["Cài đặt", ["Tốc độ một nấc", "Số lần lặp (“무한” = ∞)", "Nghĩa của câu này một lần", "Cỡ chữ một nấc"]],
 uz: ["Sozlamalar", ["Tezlik bir pogʻona", "Takrorlar soni (“무한” = ∞)", "Shu gapning maʼnosi bir marta", "Matn oʻlchami bir pogʻona"]],
 bn: ["সেটিংস", ["গতি এক ধাপ", "কতবার বাজবে (“무한” = ∞)", "এই বাক্যের অর্থ একবার", "লেখার আকার এক ধাপ"]],
 mn: ["Тохиргоо", ["Хурд нэг шат", "Давтах тоо (“무한” = ∞)", "Энэ өгүүлбэрийн утга нэг удаа", "Үсгийн хэмжээ нэг шат"]],
 ne: ["सेटिङ", ["गति एक तह", "दोहोर्याउने पटक (“무한” = ∞)", "यो वाक्यको अर्थ एक पटक", "अक्षरको आकार एक तह"]],
 hi: ["सेटिंग", ["गति एक कदम", "दोहराने की गिनती (“무한” = ∞)", "इस वाक्य का अर्थ एक बार", "अक्षरों का आकार एक कदम"]],
 my: ["ဆက်တင်", ["အမြန်နှုန်း တစ်ဆင့်", "ထပ်ခါ အရေအတွက် (“무한” = ∞)", "ဒီစာကြောင်း၏ အဓိပ္ပာယ် တစ်ခါ", "စာလုံးအရွယ် တစ်ဆင့်"]],
 lo: ["ຕັ້ງຄ່າ", ["ຄວາມໄວ ໜຶ່ງຂັ້ນ", "ຈຳນວນເທື່ອຊ້ຳ (“무한” = ∞)", "ຄວາມໝາຍຂອງປະໂຫຍກນີ້ ໜຶ່ງເທື່ອ", "ຂະໜາດຕົວໜັງສື ໜຶ່ງຂັ້ນ"]]};
const X3 = VT3[LG] || VT3.en;
const MIC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="2.5" width="6" height="11.5" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0"/><path d="M12 17.5V21"/></svg>';
const esc = s => String(s).replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"})[c]);
const get = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, put = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} };
const sget = k => { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, sput = (k, v) => { try { v == null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, v); } catch (e) {} };
const IMG = "img/jey/jey.webp";
const st = document.createElement("style"); st.textContent =
 '.vctag{display:inline-block;vertical-align:2px;margin-left:5px;font-size:11.5px;font-weight:700;line-height:1;padding:3px 7px;border-radius:99px;border:1px solid color-mix(in srgb,#E07A00 55%,transparent);color:#C76A00;background:transparent}' +
 'html.vcon #dock .dkbar{box-shadow:0 -6px 22px rgba(10,30,60,.10),0 0 0 2px color-mix(in srgb,' + RED + ' 45%,transparent)}' +
 '#vcpill{display:none;position:fixed;left:50%;transform:translateX(-50%);bottom:calc(var(--vcb,70px) + 10px);z-index:31;align-items:center;gap:8px;padding:5px 6px 5px 5px;border-radius:999px;background:var(--sheet);color:var(--ink);border:1.5px solid color-mix(in srgb,' + RED + ' 45%,var(--line));box-shadow:0 8px 24px rgba(10,30,60,.18);white-space:nowrap;font-size:13px;max-width:calc(100vw - 24px);box-sizing:border-box;cursor:pointer;-webkit-tap-highlight-color:transparent}' +
 'html.vcon.dkon:not(.introon):not(.introwait):not(.lsetson) #vcpill{display:flex}' +
 '#vcpill .vci{width:28px;height:28px;border-radius:50%;flex:none;display:inline-flex;align-items:center;justify-content:center;background:color-mix(in srgb,' + RED + ' 13%,transparent);color:' + RED + ';font-weight:800;font-size:15px}#vcpill .vci svg{width:15px;height:15px}' +
 '#vcpill.live .vci{animation:vcpulse 1.6s ease-in-out infinite}@keyframes vcpulse{50%{box-shadow:0 0 0 5px color-mix(in srgb,' + RED + ' 16%,transparent)}}' +
 '#vcpill .vct{overflow:hidden;text-overflow:ellipsis;min-width:0}#vcpill .vct b{font-weight:700}#vcpill .vct small{color:var(--muted);font-size:12.5px;margin-left:5px}' +
 '#vcpill .vcoff{flex:none;height:28px;padding:0 11px;border-radius:99px;border:1px solid var(--line);background:transparent;color:var(--ink);font:inherit;font-size:12.5px;font-weight:600;cursor:pointer}' +
 '#vcpill.ok{border-color:color-mix(in srgb,#1F9D55 55%,var(--line))}#vcpill.ok .vci{background:color-mix(in srgb,#1F9D55 15%,transparent);color:#1F9D55;animation:none}#vcpill.ok .vct b{color:#1F9D55}' +
 '#vcpill.wait{border-color:color-mix(in srgb,var(--accent) 55%,var(--line))}#vcpill.wait .vci{background:color-mix(in srgb,var(--accent) 14%,transparent);color:var(--accent)}' +
 '#vchelp{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(var(--vcb,70px) + 58px);z-index:32;width:min(360px,calc(100vw - 32px));max-height:calc(100vh - var(--vcb,70px) - 80px);overflow:auto;box-sizing:border-box;background:var(--sheet);color:var(--ink);border:1px solid var(--line);border-radius:18px;box-shadow:0 14px 40px rgba(10,30,60,.22);padding:12px 16px 10px;font-size:14px}' +
 '#vchelp .h{display:flex;align-items:center;gap:7px;margin-bottom:6px;font-weight:700;font-size:15.5px}#vchelp .h svg{width:17px;height:17px;color:' + RED + '}' +
 '#vchelp{max-height:calc(100vh - var(--vcb,70px) - 74px);overflow:auto;overscroll-behavior:contain}#vchelp .g{margin:10px 0 2px;font-size:12px;font-weight:700;color:var(--muted);letter-spacing:.04em}' +
 '@media (min-width:700px){#vchelp{width:min(640px,calc(100vw - 32px))}#vchelp .cols{display:grid;grid-template-columns:1.15fr 1fr;gap:0 22px}}' +
 '#vchelp .r{display:flex;gap:10px;padding:6px 0;border-top:1px dashed var(--line);color:var(--muted)}#vchelp .r b{min-width:84px;flex:none;color:var(--accent)}#vchelp p{margin:7px 0 0;font-size:12.5px;color:var(--muted)}#vchelp p.hd{font-style:italic}' +
 '#vcdim{position:fixed;inset:0;z-index:29;background:rgba(10,20,40,.32);opacity:0;pointer-events:none;transition:opacity .25s}html.vcwait #vcdim{opacity:1}html[data-theme=dark] #vcdim{background:rgba(0,0,0,.5)}@media (prefers-color-scheme:dark){html:not([data-theme=light]) #vcdim{background:rgba(0,0,0,.5)}}' +
 '#vcmas{position:fixed;right:max(14px,env(safe-area-inset-right,0px));bottom:calc(var(--vcb,70px) + 52px);z-index:33;width:76px;pointer-events:none;animation:vcin .25s ease-out both}@keyframes vcin{from{opacity:0;translate:0 24px}}' +
 '#vcmas.out{animation:vcout .3s ease-in both}@keyframes vcout{to{opacity:0;translate:0 24px}}' +
 '#vcmas img{width:76px;height:auto;display:block;filter:drop-shadow(0 6px 10px rgba(10,30,60,.25));transform-origin:50% 100%}#vcmas img.hop{animation:vcjump .75s ease-out}' +
 '@keyframes vcjump{0%{transform:none}20%{transform:translateY(4%) scale(1.06,.92)}45%{transform:translateY(-30%) scale(.95,1.06)}70%{transform:translateY(0) scale(1.05,.95)}85%{transform:translateY(-6%)}100%{transform:none}}' +
 'html.vcwait #vcmas img:not(.hop){animation:vcglow 1.6s ease-in-out infinite}@keyframes vcglow{50%{filter:drop-shadow(0 0 14px rgba(255,214,90,.9)) drop-shadow(0 6px 10px rgba(10,30,60,.25))}}' +
 '#vcmas .bb{position:absolute;right:70px;bottom:78px;background:var(--sheet);color:var(--ink);border:1.5px solid var(--accent);border-radius:16px 16px 4px 16px;padding:7px 12px;font-weight:700;font-size:15px;white-space:nowrap;box-shadow:0 6px 18px rgba(10,30,60,.16)}' +
 '.vcask{position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center}.vcask .bg{position:absolute;inset:0;background:rgba(10,20,40,.45)}' +
 '.vcask .bx{position:relative;width:min(400px,calc(100vw - 32px));max-height:calc(100vh - 32px);overflow:auto;box-sizing:border-box;background:var(--sheet);color:var(--ink);border-radius:22px;padding:20px 20px 16px;box-shadow:0 20px 60px rgba(0,0,0,.3)}' +
 '.vcask .ic{width:48px;height:48px;border-radius:15px;display:flex;align-items:center;justify-content:center;background:color-mix(in srgb,' + RED + ' 12%,transparent);color:' + RED + ';margin-bottom:10px}.vcask .ic svg{width:26px;height:26px}' +
 '.vcask h3{margin:0 0 6px;font-size:19px}.vcask .ld{margin:0 0 8px;font-size:14.5px;line-height:1.5}.vcask ul{margin:0;padding:0 0 0 18px;font-size:13.5px;line-height:1.5;color:var(--muted)}.vcask li{margin:3px 0}.vcask li b{color:var(--ink)}' +
 '.vcask .nx{font-size:12.5px;color:var(--muted);margin:10px 0;text-align:center}.vcask .bt{display:flex;gap:10px}.vcask .bt button{flex:1;height:46px;border-radius:14px;font:inherit;font-size:16px;font-weight:700;background:transparent;cursor:pointer}' +
 '.vcask .no{border:1px solid var(--line);color:var(--muted)}.vcask .yes{border:2px solid var(--accent);color:var(--accent)}' +
 '#lsets .row.vcrow .lab small.vcno,#intro .row.vcrow .lab small.vcno{color:' + RED + '}' +
 /* the playing line's 🔊 = small 제이, hopping onto each new line it follows (only while 음성 명령 is on) */
 'html.vcon #view .now>.spk{position:relative;overflow:visible!important;background:transparent!important;border-color:transparent!important;box-shadow:none!important}' +
 'html.vcon #view .now>.spk>*{opacity:0}' +
 'html.vcon #view .now>.spk::after{content:"";position:absolute;left:-14%;right:-14%;top:-48%;bottom:-6%;background:url(' + IMG + ') center bottom/contain no-repeat;transform-origin:50% 100%;animation:vchop .7s ease-out both;filter:drop-shadow(0 3px 4px rgba(10,30,60,.22));pointer-events:none}' +
 '@keyframes vchop{0%{transform:translateY(-70%) scale(.85,1.1);opacity:.2}45%{transform:translateY(0) scale(1.12,.86);opacity:1}65%{transform:translateY(-14%) scale(.96,1.05)}85%{transform:translateY(0) scale(1.04,.96)}100%{transform:none}}';
document.head.appendChild(st);
/* the pill, list and 제이 stand on the dock's real top edge */
setInterval(() => { if (!H.classList.contains("vcon")) return; const d = document.querySelector("#dock .dkbar"); if (!d || !d.offsetParent) return; const k = parseFloat(getComputedStyle(H).zoom) || 1, v = Math.max(0, Math.round(innerHeight - d.getBoundingClientRect().top / k)) + "px"; if (H.style.getPropertyValue("--vcb") !== v) H.style.setProperty("--vcb", v); }, 300);
/* the last way of listening (one line / 묶음 / 연속), for 시작 */
const mdOf = () => P.mode === "single" ? "one" : P.mode === "chain" ? "chain" : "bundle";
let lastMd = "one"; setInterval(() => { if (P.mode) lastMd = mdOf(); }, 400);
let noPhr = false, recT = 0, resT = 0, on = false, rec = null, live = false, ends = [], waitT = 0, wasPlay = false, mas = null, okT = 0, sess = 0;
const dim = document.createElement("div"); dim.id = "vcdim"; document.body.appendChild(dim);
const pill = document.createElement("div"); pill.id = "vcpill"; pill.setAttribute("role", "status"); document.body.appendChild(pill);
const IDLE = '<b lang="ko">“제!이!야!”</b><small lang="ko">→ 다음 · 이전 · 다시 · 멈춰</small>';
const pset = (cls, ico, html) => { pill.className = (live ? "live " : "") + cls; pill.innerHTML = '<span class="vci">' + ico + '</span><span class="vct">' + html + '</span><button type="button" class="vcoff">' + esc(X.off) + '</button>'; };
const idle = () => { if (waitT) return; pset("", MIC, IDLE); };
const flash = t => { clearTimeout(okT); pset("ok", "✓", '<b lang="ko">“' + t + '”</b>'); okT = setTimeout(idle, 1600); };
pill.addEventListener("click", e => { if (e.target.closest(".vcoff")){ setOn(false); return; } const hp = document.getElementById("vchelp"); if (hp){ hp.remove(); return; }
 const W = ["제!이!야!", "다음", "이전", "다시", "멈춰", "시작", "계속", "처음", "건너", "돌아"], row = (w, t) => '<div class="r"><b lang="ko">“' + w + '”</b><span>' + esc(t) + '</span></div>';
 const ml = (m, f) => { const b = document.querySelector('.seg button[data-mode="' + m + '"] .ll'); return (b && b.textContent.trim()) || f; };
 const d = document.createElement("div"); d.id = "vchelp"; d.innerHTML = '<div class="h">' + MIC + esc(X.helpT) + ' <span class="vctag">' + esc(X.trial) + '</span></div>' +
  row(W[0], X.h[0]) + '<div class="cols"><div><div class="g">' + esc(X2[1][0]) + '</div>' + [1, 2, 3, 4, 6].map(i => row(W[i], X.h[i])).join("") + row("중지", X2[0][0]) + [5, 7, 8, 9].map(i => row(W[i], X.h[i])).join("") + '</div>' +
  '<div><div class="g">' + esc(X2[1][1]) + '</div>' + row("문장", ml("learn", "Sentences")) + row("단어", ml("cards", "Words")) + row("퀴즈", ml("quiz", "Quiz")) + row("홈", X2[0][1]) + row("설정", X2[0][2]) + row("찾기", X2[0][3]) + '<div class="g">' + esc(X3[0]) + '</div>' + row("빠르게 · 느리게", X3[1][0]) + row("한 번 … 다섯 번", X3[1][1]) + row("뜻", X3[1][2]) + row("크게 · 작게", X3[1][3]) + '</div></div>' + '<p>' + esc(X.helpP) + '</p>' + (HEARD.length ? '<p class="hd">🎙 ' + HEARD.map(x => '“' + esc(x) + '”').join(" · ") + '</p>' : '');
 d.addEventListener("click", () => d.remove()); document.body.appendChild(d); });
/* commands (Korean; a few English-sounding words as the Korean recogniser writes them) */
/* v1.132.4 RYU 2026-12-09 (= SpeakWorld v1.117.8): 다음 묶음 / 이전 묶음 → 건너 / 돌아 ("다음 묶음" ran 다음 at once: words act while still being said);
   처음 = the first sentence of this lesson, the way of listening kept (like 시작) */
const CMD = [["nb", /^(건너|건너가|건너뛰어|건너뛰기|건너요)$/], ["pb", /^(돌아|돌아가|돌아가기|돌아와)$/], ["first", /^(처음|처음부터|맨처음|첨)$/], ["next", /^(다음|다음거|다음문장|넘겨|넘어가|넥스트|next)$/], ["prev", /^(이전|이전거|이전문장|앞에|앞으로|뒤로|전|백|back)$/],
 ["again", /^(다시|다시해|한번더|또|다시듣기|반복|어게인|again)$/], ["stop", /^(멈춰|멈춤|그만|정지|스톱|stop|잠깐|잠깐만)$/], ["start", /^(시작|시작해|여기부터|여기서부터|스타트|start)$/], ["go", /^(계속|재생|플레이|play|계속해)$/],
 /* v1.134.0 RYU 2026-12-10: 중지 = full stop (멈춰 only pauses) + screens */
 ["halt", /^(중지|중지해|완전정지|끝|끝내|끝내기|종료)$/], ["m_learn", /^(문장|문장연습|문장으로|문장연습으로|문장화면)$/], ["m_cards", /^(단어|단어카드|단어로|단어카드로|단어화면|카드)$/], ["m_quiz", /^(퀴즈|확인퀴즈|퀴즈로|퀴즈화면|문제)$/],
 ["home", /^(홈|홈으로|홈화면|인트로|처음화면|첫화면)$/], ["sets", /^(설정|학습설정|설정화면|세팅|옵션)$/], ["srch", /^(찾기|번역|검색|찾기화면|번역화면|찾아|찾아줘)$/],
 /* v1.135.0 RYU 2026-12-10 ("모두 넣어줘", = SpeakWorld v1.128.0): 빠르게/느리게 (speed one step), 한 번…다섯 번/무한 (count), 뜻 (the line's meaning once), 크게/작게 (text size) */
 ["fast", /^(빠르게|빨리|더빨리|더빠르게|빠르게해)$/], ["slow", /^(느리게|천천히|더천천히|더느리게|느리게해)$/], ["mean", /^(뜻|뜻은|뜻이뭐야|무슨뜻|무슨뜻이야|뜻알려)$/], ["big", /^(크게|더크게|글자크게|글씨크게)$/], ["small", /^(작게|더작게|글자작게|글씨작게)$/],
 ["r1", /^(한번|1번|일번|한번만|1회|일회)$/], ["r2", /^(두번|2번|2회|이회)$/], ["r3", /^(세번|3번|삼번|3회|삼회)$/], ["r4", /^(네번|4번|사번|4회|사회)$/], ["r5", /^(다섯번|5번|오번|5회|오회)$/], ["r0", /^(무한|무한반복|무한대|끝없이|계속반복)$/]];
const LAB = {nb: "건너", pb: "돌아", first: "처음", next: "다음", prev: "이전", again: "다시", stop: "멈춰", go: "계속", start: "시작", halt: "중지", m_learn: "문장", m_cards: "단어", m_quiz: "퀴즈", home: "홈", sets: "설정", srch: "찾기", fast: "빠르게", slow: "느리게", mean: "뜻", big: "크게", small: "작게", r1: "한 번", r2: "두 번", r3: "세 번", r4: "네 번", r5: "다섯 번", r0: "무한"};
/* RYU: "제이야". The recogniser may write it 제이야 / 제이 야 / J야 / 재이야 / 제이아 */
/* v1.132.2 RYU 2026-12-09 (= SpeakWorld v1.117.5, "특히 제이는 반응을 안 해"): the name is found more loosely. The recogniser often writes a short
   name a little wrong (재이야, 제이 아, 제야, J야 …), so the words are also compared sound by sound (자모): two syllables in a row within one sound
   of 제·이, followed by a calling ending (아/야), a command or nothing; every alternative is checked; Chrome 140+ is told to expect the name
   (SpeechRecognitionPhrase, dropped on "phrases-not-supported"); a fresh listening session every ~25 s at a quiet moment (long Chrome sessions
   drift while they write down the lesson's own sound); the command list shows what was heard lately. */
const WAKE = /(제이|재이|쟤이|J|j|jay|Jay)\s?(야|아|이야)|제야|재야|\bjay\b|제이(?=\s*(다음|이전|다시|멈춰|그만|정지|계속|시작|재생|중지|문장|단어|퀴즈|홈|설정|찾기))/i, WJ = [[12, 5, 0], [11, 20, 0]], VOC = /^[아야]/;
const jm = c => { const k = c.charCodeAt(0) - 0xAC00; return k < 0 || k > 11171 ? null : [Math.floor(k / 588), Math.floor(k % 588 / 28), k % 28]; };
function wk(t){ const w = t.match(WAKE); if (w) return t.indexOf(w[0]) + w[0].length;
 const H = []; for (let i = 0; i < t.length; i++){ const j = jm(t[i]); if (j) H.push([j, i]); }
 for (let i = 0; i + 1 < H.length; i++){ if (H[i + 1][1] - H[i][1] > 2) continue; let d = 0; for (let q = 0; q < 2; q++) for (let r = 0; r < 3; r++) if (H[i + q][0][r] !== WJ[q][r]) d++;
  if (d > 1) continue; const nx = H[i + 2] && H[i + 2][1] === H[i + 1][1] + 1 ? t[H[i + 2][1]] : "", voc = VOC.test(nx), e = H[i + 1][1] + 1 + (voc ? 1 : 0), tail = t.slice(e).trim();
  const ws = tail.split(/\s+/), cmd = !tail || !!find(ws.slice(0, 2).join(""), false) || !!find(ws[0], false); if (voc || cmd) return e; }
 return -1; }
const HEARD = [];
const norm = s => s.toLowerCase().replace(/[\s.,!?~·'"]/g, "").replace(/(요|해줘|해주세요|해요|주세요)$/, "");
const find = (s, loose) => { const n = norm(s); for (const [k, re] of CMD) if (re.test(n)) return k;
 if (loose) for (const [k, re] of CMD){ const w = re.source.slice(2, -2).split("|"); if (w.some(x => x.length > 1 && n.includes(x))) return k; } return null; };
const inView = el => { if (!el || !el.isConnected || !el.offsetParent) return false; const r = el.getBoundingClientRect(); return r.bottom > 40 && r.top < innerHeight - 60; };
const S = () => (window.JC && window.JC.S) || {};
/* the lines (or cards) 묶음 재생 would play, in order (= core play queue()) */
function items(){ if (S().mode === "cards") return [...document.querySelectorAll("#view .wcard")];
 const lis = document.querySelector("#view .dlg.lis"); return [...document.querySelectorAll(lis ? "#view .dlg.lis [data-say]" : "#view [data-say]")].filter(el => lis || !el.closest(".dlg")); }
function topItem(its){ const sk = document.getElementById("stick"), T = sk && !sk.hidden ? Math.max(0, sk.getBoundingClientRect().bottom) : 0;
 const R = el => el.offsetParent ? el.getBoundingClientRect() : null;
 let j = its.findIndex(el => { const r = R(el); return r && r.top >= T - 8 && r.top < innerHeight * .75; });   // the first one that starts on screen
 if (j < 0) j = its.findIndex(el => { const r = R(el); return r && r.bottom > T + 24 && r.top < innerHeight * .75; });   // else one cut at the top
 return its[Math.max(0, j)]; }
let fMd = null, qf = 0;
function run(k){
 /* v1.134.0: screen commands first leave whatever covers the page (settings sheet, intro, Search · Translate) */
 if (k === "sets"){ if (H.classList.contains("lsetson")){ window.LSETS && LSETS.close(); } else { if (P.mode && !P.paused) PL.togglePause(); window.LSETS && LSETS.open(); } flash(LAB[k]); return; }
 if (k === "halt" || k === "home" || k === "srch" || /^m_/.test(k)){ if (H.classList.contains("lsetson") && window.LSETS) LSETS.close(); try { if (P.mode) PL.stopPlay(); } catch (e) {}
  const intro = H.classList.contains("introon"), leave = () => { if (intro && window.JC && JC.introClose) JC.introClose(); };
  if (k === "home"){ if (!intro){ const h = document.querySelector("#dock .dkhome"); if (h) h.click(); else if (window.JC && JC.intro) JC.intro(); } }
  else if (k === "srch"){ leave(); setTimeout(() => { if (!H.classList.contains("xlon") && window.XLATE) XLATE.open(); }, intro ? 900 : 0); }
  else if (k !== "halt"){ const m = k.slice(2); leave(); setTimeout(() => { if (H.classList.contains("xlon") && window.APP_LEAVE) APP_LEAVE(); const b = document.querySelector('.seg button[data-mode="' + m + '"]'); if (b && S().mode !== m) b.click(); }, intro ? 400 : 0); }
  flash(LAB[k]); return; }
 /* v1.135.0: settings by voice (playback goes on); the flash shows the new value */
 const sel = (id, f) => { const r = document.getElementById(id); if (!r) return ""; const i = f(r); if (i >= 0 && i < r.options.length && i !== r.selectedIndex){ r.selectedIndex = i; r.dispatchEvent(new Event("change", {bubbles: true})); } return r.options[r.selectedIndex].textContent.replace(/\s/g, ""); };
 if (k === "fast" || k === "slow"){ const v = sel("rateSel", r => r.selectedIndex + (k === "fast" ? 1 : -1)); flash(LAB[k] + " " + v); return; }
 if (/^r[0-5]$/.test(k)){ sel("repSel", r => [...r.options].findIndex(o => o.value === k.slice(1))); flash(LAB[k] + " 반복"); return; }
 if (k === "big" || k === "small"){ const v = window.JC && JC.fzStep ? JC.fzStep(k === "big" ? 1 : -1) : ""; flash(LAB[k] + (v ? " " + v : "")); return; }
 if (H.classList.contains("lsetson")) return;
 /* 뜻: the meaning (explanation language) of the line playing now, else of the line on top of the screen, said once; the lesson stops */
 if (k === "mean"){ let el = document.querySelector("#view .now"); if (!el){ const its = items(); el = its.length ? topItem(its) : null; }
  const lo = el && (el.dataset.lo || ((el.querySelector("[data-lo]") || {}).dataset || {}).lo);
  if (lo){ if (P.mode) PL.stopPlay(); PL.mark(el); PL.speakOne(lo, true).then(() => { if (!P.mode) PL.mark(null); }); } flash(LAB[k]); return; }
 if (k === "next" || k === "prev"){ if (P.mode){ if (P.paused) PL.togglePause(); PL.skipBy(k === "next" ? 1 : -1); } else { run("start"); return; } }
 else if (k === "again"){ if (!P.mode){ run("start"); return; }
  const cur = document.querySelector("#view .now");
  if (P.mode === "single"){ if (cur){ PL.stopPlay(); if (cur.classList.contains("wcard")) PL.playCard(cur); else PL.playSingle(cur); } }
  else if (cur){ P.jumpEl = cur; P.skip = 1; if (P.paused) PL.togglePause(); PL.quiet(); } }   // the list plays this line again from its start
 else if (k === "stop"){ if (P.mode && !P.paused) PL.togglePause(); }
 /* 계속: the paused line only while it is still on screen; after the page moved = 시작 (what is on screen now) */
 else if (k === "go"){ if (P.mode && inView(document.querySelector("#view .now"))){ if (P.paused) PL.togglePause(); } else { run("start"); return; } }
 /* 시작: from the line now at the top of the screen, the way the user was listening */
 else if (k === "start" || k === "first"){ const md = fMd || (P.mode ? mdOf() : k === "first" ? "one" : lastMd); fMd = null; /* v1.132.5 RYU: 처음 keeps 묶음/연속 only while one is playing */ if (P.mode) PL.stopPlay(); const its = items();
  if (!its.length){ if (document.querySelector("#ctlrep:not([hidden])")) PL.playBundle(false); }
  else { const el = k === "first" ? its[0] : topItem(its); if (md === "one"){ if (el.classList.contains("wcard")) PL.playCard(el); else PL.playSingle(el); } else PL.playBundle(md === "chain", el); } }
 else if (k === "nb" || k === "pb"){ /* v1.132.6 RYU: 건너/돌아 keep the way of listening (one line → first line of that 묶음 alone) */ const was = !!P.mode, md = was ? mdOf() : null; document.dispatchEvent(new KeyboardEvent("keydown", {key: k === "nb" ? "." : ",", code: k === "nb" ? "Period" : "Comma", bubbles: true, cancelable: true}));
  if (was) setTimeout(() => { if (P.mode) return; fMd = md; run("first"); }, 700); }
 if (!qf) flash(LAB[k]); }
/* 제이야 */
/* v1.132.1 RYU 2026-12-09 "말랑이와 제이는 좀 귀여운 목소리로": the answers are short recordings in the same cute child's voice as the intro greeting
   (img/jey/ans/*.mp3 = the app's own Korean clips, silence cut, pitched up ×1.26 with ffmpeg, like hi-ko.mp3); the device voice only if one fails */
const ANS = [["네!", "ne"], ["예!", "ye"], ["안녕하세요!", "annyeong"], ["말씀하세요!", "malsseum"], ["네, 말씀하세요!", "ne-malsseum"]]; let ansLast = "", ansA = null;
/* v1.132.8 RYU 2026-12-09 ("폰과 패드에서 한번도 재생하지 않은 상태에서 처음, 계속 등을 하면 … 소리가 안나"): phones and iPads let a sound element
   play only after a tap started it once; a spoken command is not a tap. While voice is on, any tap (also the one that turns voice on) starts the
   lesson player (core play v1.14 prime) and the answer player once with a silent clip; answers reuse one element. */
function ansEl(){ if (!ansA){ ansA = new Audio(); ansA.setAttribute("playsinline", ""); } return ansA; }
function prime(){ if (!on) return; try { PL.prime && PL.prime(); } catch (e) {} const a = ansEl(); if (!a._u){ a._u = 1; try { a.src = "img/jey/ans/ne.mp3"; a.volume = 0; const p = a.play(); if (p && p.then) p.then(() => { a.pause(); a.volume = 1; }, () => { a._u = 0; a.volume = 1; }); } catch (e) { a._u = 0; a.volume = 1; } }
 try { if (window.speechSynthesis && !prime.ss){ prime.ss = 1; const u = new SpeechSynthesisUtterance(" "); u.volume = 0; speechSynthesis.speak(u); } } catch (e) {} }
["touchend", "click", "keydown"].forEach(n => document.addEventListener(n, () => prime(), true));
function say(a){ try { ansEl(); ansA.pause(); ansA.volume = 1; ansA.src = "img/jey/ans/" + a[1] + ".mp3"; let fell = false; const fb = () => { if (!fell){ fell = true; tts(a[0]); } }; ansA.onerror = fb; const p = ansA.play(); if (p && p.catch) p.catch(fb); } catch (e) { tts(a[0]); } }
function tts(t){ try { if (!window.speechSynthesis) return; const u = new SpeechSynthesisUtterance(t), v = speechSynthesis.getVoices().find(x => /^ko([-_]|$)/i.test(x.lang)); u.lang = "ko-KR"; if (v) u.voice = v; u.pitch = 1.7; u.rate = 1.08; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) {} }
function masOff(){ H.classList.remove("vcwait"); if (!mas) return; const m = mas; mas = null; m.classList.add("out"); setTimeout(() => m.remove(), 300); }
const resumes = k => k === "nb" || k === "pb" || k === "fast" || k === "slow" || k === "big" || k === "small" || /^r[0-5]$/.test(k);   // v1.134.0: every other command decides playback itself
function wake(cmd){ clearTimeout(waitT); waitT = 0;
 if (!mas) wasPlay = !!P.mode && !P.paused; if (P.mode && !P.paused) PL.togglePause();
 if (!mas){ mas = document.createElement("div"); mas.id = "vcmas"; mas.innerHTML = '<div class="bb" lang="ko"></div><img src="' + IMG + '" alt="">'; document.body.appendChild(mas); }
 const im = mas.querySelector("img"); im.classList.remove("hop"); void im.offsetWidth; im.classList.add("hop"); im.addEventListener("animationend", () => im.classList.remove("hop"), {once: true});
 if (cmd){ mas.querySelector(".bb").textContent = "네!"; setTimeout(() => { if (P.mode && P.paused && wasPlay && resumes(cmd)) PL.togglePause(); run(cmd); setTimeout(masOff, 900); }, 250); return; }
 H.classList.add("vcwait"); const c = ANS.filter(x => x[0] !== ansLast), a = c[Math.floor(Math.random() * c.length)]; ansLast = a[0]; mas.querySelector(".bb").textContent = a[0]; say(a);
 pill.className = "wait" + (live ? " live" : ""); pill.innerHTML = '<span class="vci">' + MIC + '</span><span class="vct"><b>' + esc(X.wait) + '</b><small lang="ko">다음 · 이전 · 다시 · 멈춰 · 시작</small></span><button type="button" class="vcoff">' + esc(X.off) + '</button>';
 waitT = setTimeout(() => { waitT = 0; masOff(); idle(); if (wasPlay && P.mode && P.paused) PL.togglePause(); }, 8000); }
function heard(t){ if (!t) return;
 const we = wk(t); if (we >= 0){ wake(find(t.slice(we), true)); return; }
 if (waitT){ const k = find(t, true); if (!k) return; clearTimeout(waitT); waitT = 0; if (wasPlay && P.mode && P.paused && resumes(k)) PL.togglePause(); run(k); setTimeout(masOff, 700); return; }
 const k = find(t, false); if (k) run(k); }
/* the recogniser: acts on the words while they are still being said (iPhone gives the final result 1–2 s late);
   a command counts only after "제이야" (the lesson's own Korean voice can not set one off) */
function start(){ if (!on || !SR || rec || document.hidden) return; sess++; const my = sess;
 try { rec = new SR(); rec.lang = "ko-KR"; rec.continuous = true; rec.interimResults = true; rec.maxAlternatives = 5; } catch (e) { rec = null; return; }
 if (!noPhr && window.SpeechRecognitionPhrase){ try { rec.phrases = [new SpeechRecognitionPhrase("제이야", 5), new SpeechRecognitionPhrase("제이", 4)].concat(["다음", "이전", "다시", "멈춰", "계속", "시작", "처음", "건너", "돌아", "중지", "문장", "단어", "퀴즈", "홈", "설정", "찾기", "빠르게", "느리게", "뜻", "크게", "작게", "한 번", "세 번", "무한"].map(x => new SpeechRecognitionPhrase(x, 2))); } catch (e) {} }
 rec.onstart = () => { live = true; stopAsk = 0; recT = resT = Date.now(); pill.classList.add("live"); };
 const hs = {}; rec.onresult = e => { if (my !== sess) return; resT = Date.now(); for (let i = e.resultIndex; i < e.results.length; i++){ const r = e.results[i], hh = hs[i] || (hs[i] = {}); if (hh.end) continue;
   let t = r[0].transcript.trim(); for (let a = 1; a < r.length; a++){ const x = (r[a].transcript || "").trim(); if (wk(t) < 0 && wk(x) >= 0) t = x; }
   if (r.isFinal && t){ HEARD.unshift(t); HEARD.length = Math.min(HEARD.length, 5); }
   const we = wk(t);
   if (we >= 0){ const rest = t.slice(we), k = find(rest, true); if (!hh.w){ hh.w = 1; if (k){ hh.end = 1; wake(k); } else wake(null); } else if (k && waitT){ hh.end = 1; heard(rest); } if (r.isFinal) hh.end = 1; continue; }
   if (waitT){ const k = find(t, true); if (k){ hh.end = 1; heard(t); } else if (r.isFinal) hh.end = 1; continue; }
   if (r.isFinal) hh.end = 1; } };
 rec.onerror = e => { if (e.error === "phrases-not-supported"){ noPhr = true; return; } if (e.error === "not-allowed" || e.error === "service-not-allowed"){ setOn(false); put(OK, null); alert0(X.nomic); } };
 const me = rec; rec.onend = () => { if (rec !== me) return; live = false; pill.classList.remove("live"); rec = null; if (!on) return; const n = Date.now(); ends = ends.filter(x => n - x < 10000); ends.push(n); setTimeout(start, ends.length > 6 ? 3000 : 80); };
 recS = Date.now(); try { rec.start(); } catch (e) { rec = null; } }
/* v1.132.5 RYU 2026-12-09 (SpeakWorld 5-07-05: after a long run of repeats it stopped hearing until voice was turned off and on): with lesson audio
   playing there was never a quiet moment, so the session was never renewed, and a session that hung (no start, no end after stop) stayed dead.
   Watchdog: renew at a quiet moment (see v1.132.7 below); restart hard if a session does not start in 6 s or end 3 s after stop;
   start one if none is running. Not on iPhone/iPad (each restart shows the mic banner there; iOS ends sessions itself). */
const IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1); let recS = 0, stopAsk = 0;
const renew = hard => { const r = rec; if (!r) return; if (hard){ sess++; try { r.onend = null; r.abort(); } catch (e) {} rec = null; live = false; pill.classList.remove("live"); stopAsk = 0; setTimeout(start, 120); return; } stopAsk = Date.now(); try { r.stop(); } catch (e) { renew(true); } };
setInterval(() => { if (!on || document.hidden) return; const n = Date.now();
 if (!rec){ if (!ends.length || n - ends[ends.length - 1] > 3500) start(); return; }
 if (!live){ if (n - recS > 6000) renew(true); return; }
 if (stopAsk){ if (n - stopAsk > 3000) renew(true); return; }
 if (IOS || waitT || mas) return;
 if ((n - recT > 12000 && n - resT > 900) || n - recT > 25000) renew(false); }, 1000);
/* v1.132.7 RYU 2026-12-09 ("긴문장을 여러번 반복한 후에는 몇차례 불러야 듣는 경우", "40초 … 더 줄여보는 것", "긴문장은 반복시 약간 더 시간을"):
   renew at a quiet moment after 12 s (was 25) or anyway after 25 s (was 40); while voice is on, a line longer than 2.5 s gets
   0.4–1.2 s more between its repeats (core play v1.13 APP_XGAP) — room to call 제이야 and a quiet moment for the renew */
window.APP_XGAP = ms => on && ms > 2500 ? Math.min(1200, 400 + (ms - 2500) * .3) : 0;
function stop(){ sess++; if (rec){ try { rec.abort(); } catch (e) {} rec = null; } live = false; }
document.addEventListener("visibilitychange", () => { if (document.hidden) stop(); else start(); });
function alert0(t){ const d = document.createElement("div"); d.className = "vcask"; d.innerHTML = '<div class="bg"></div><div class="bx"><div class="ic">' + MIC + '</div><p class="ld">' + esc(t) + '</p><div class="bt"><button type="button" class="yes">' + esc(X.ok) + '</button></div></div>'; d.addEventListener("click", e => { if (e.target.closest(".yes,.bg")) d.remove(); }); document.body.appendChild(d); }
/* v1.133.2 RYU 2026-12-09 (iPad: no reaction while a sentence played at full volume, heard only after the volume halved): the sound session is
   "play-and-record" while voice is on (core vol v1.4 keeps it so), "playback" when off */
function asess(){ window.VC_REC = on; try { const a = navigator.audioSession; if (a) a.type = on ? "play-and-record" : "playback"; } catch (e) {} }
function setOn(v){ on = !!v && !!SR; asess(); if (on) prime(); sput(KEY, on ? "1" : null); H.classList.toggle("vcon", on); clearTimeout(waitT); waitT = 0; masOff(); const hp = document.getElementById("vchelp"); if (hp) hp.remove();
 if (on){ idle(); start(); } else stop();
 document.querySelectorAll("#lsets [data-vc],#intro [data-vc]").forEach(b => { b.classList.toggle("on", on); b.setAttribute("aria-checked", on); }); }
function ask(){ const d = document.createElement("div"); d.className = "vcask"; d.innerHTML = '<div class="bg"></div><div class="bx" role="dialog" aria-modal="true"><div class="ic">' + MIC + '</div><h3>' + esc(X.askT) + ' <span class="vctag">' + esc(X.trial) + '</span></h3>' +
  '<p class="ld">' + esc(X.askL) + '</p><ul>' + X.li.map(l => '<li>' + l + '</li>').join("") + '</ul>' +
  '<p class="nx">' + esc(X.nx) + '</p><div class="bt"><button type="button" class="no">' + esc(X.later) + '</button><button type="button" class="yes">' + esc(X.on) + '</button></div></div>';
 d.addEventListener("click", e => { if (e.target.closest(".no,.bg")){ d.remove(); return; } if (e.target.closest(".yes")){ d.remove(); put(OK, "1"); setOn(true); } });
 d.addEventListener("keydown", e => e.stopPropagation(), true); document.body.appendChild(d); const y = d.querySelector(".yes"); if (y) y.focus(); }
/* the row on the learning-setup card (intro and the ⚙ sheet redraw the card on each change, so it is put back each time), after 뜻 음성 */
const ROW = () => '<div class="row vcrow"><div class="lab">' + esc(X.nm) + '<span class="vctag">' + esc(X.trial) + '</span>' + (SR ? '<small lang="ko">음성 명령 · “제!이!야!” → 다음 · 이전 · 다시 · 멈춰</small>' : '<small class="vcno">' + esc(X.nosup) + '</small>') + '</div><button type="button" class="sw' + (on ? " on" : "") + '" data-vc role="switch" aria-checked="' + on + '" aria-label="' + esc(X.nm) + '"' + (SR ? "" : " disabled") + '></button></div>';
new MutationObserver(() => { document.querySelectorAll("#lsets .passbody,#intro .pass .passbody").forEach(b => { if (b.querySelector(".vcrow")) return;
 const vr = b.querySelector("[data-voice]"), r = vr && vr.closest(".row"); if (r) r.insertAdjacentHTML("afterend", ROW()); else b.insertAdjacentHTML("beforeend", ROW()); }); }).observe(document.body, {childList: true, subtree: true});
document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("#lsets [data-vc],#intro [data-vc]"); if (!b) return; e.preventDefault(); e.stopPropagation(); if (!SR) return; if (on) setOn(false); else if (get(OK)) setOn(true); else ask(); }, true);
window.JC_VC = {on: () => on, set: setOn, heard, first: md => { fMd = md; qf = 1; try { run("first"); } finally { qf = 0; } }};
if (sget(KEY) && get(OK) && SR){ on = true; asess(); H.classList.add("vcon"); idle(); start(); document.addEventListener("pointerdown", () => { if (on && !rec) start(); }, {once: true}); } else idle();
})();
