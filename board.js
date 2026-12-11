/* JeyCampus 제안·신청하기 board (v1.39, RYU 2026-11-30; ported from SpeakWorld v1.4.0 board.js).
   A public board over the intro page: anyone writes with a nickname (or anonymous) and a password; only the password opens edit/delete.
   Posts live in the JeyCampus stats Google Sheet, tab "제안" (tools/stats/Code.gs: GET ?board=1, POST {board:{op,…}}).
   RYU answers in the sheet's "운영자 답변" column and hides a post with its "숨김" box. The texts follow the explanation language
   picked on the intro (8 languages, AI translations except en); the category names in the sheet stay Korean.
   build.js copies this file to /board.js; src/intro.js loads it on the first tap (window.JC_BOARD.open({dark, lang, font})). */
(() => {
const URL0 = (typeof STATS_URL !== "undefined" && STATS_URL) || "";
const CAT_KEYS = ["lang", "idea", "bug", "etc"];
const SK = "kolearn-en-board", NK = "kolearn-en-board-nick", IK = "kolearn-en-id";
/* one table per language; t: title, sub: list subtitle, c: categories (lang idea bug etc) */
const STR = {
en: {t: "Suggestions & requests", sub: "Ask for a language, suggest an idea or tell us what's wrong. Everyone can read what you write.",
  all: "All", c: ["Language request", "Idea", "Bug report", "Other"], done: "Answered", edited: "edited", anon: "Anonymous", ans: "Answer from JeyCampus",
  edit: "Edit", del: "Delete", load: "Loading…", empty: "No posts yet. Be the first!", emptyC: "No posts of this kind yet.", reload: "Try again", cached: "Showing the saved list.",
  write: "Write", wt: "New post", et: "Edit post", fsub: "Everyone can read this post. Please don't write personal information.",
  kind: "Type", ti: "Title", tiPh: "e.g. Please add Mongolian", bd: "Message", bdPh: "Tell us what you'd like, or what went wrong and on which screen.",
  who: "Name and password", nkPh: "Nickname (empty = anonymous)", pwPh: "Password (4+ characters)", pw: "Password",
  note: "Only someone with the password can edit or delete this post. The password is saved encrypted, so even the admin can't see it. If you forget it, it can't be recovered.",
  send: "Post", resend: "Save changes", sending: "Posting…", delQ: "Delete this post?", editQ: "Edit post", pwAsk: "Enter the password you used for this post.",
  cancel: "Cancel", ok: "OK", delB: "Delete", tAdd: "Posted. Thank you!", tEdit: "Post updated", tDel: "Post deleted", back: "Back", close: "Close", pw4: "Please use a password of 4 or more characters.",
  err: {pw: "Wrong password.", lock: "Too many wrong passwords. Please try again in 15 minutes.", wait: "You can post once a minute. Please try again shortly.",
   busy: "Many posts are coming in right now. Please try again in a few minutes.", spam: "You can add at most 2 links.", short: "Please write at least 2 characters in the title and the message.",
   gone: "This post was already deleted.", bad: "Something went wrong. Please try again.", net: "Please check your internet connection."}},
zh: {t: "建议与申请", sub: "申请新的语言、提出建议或告诉我们问题。你写的内容所有人都能看到。",
  all: "全部", c: ["语言申请", "功能建议", "错误报告", "其他"], done: "已回复", edited: "已修改", anon: "匿名", ans: "JeyCampus 的回复",
  edit: "修改", del: "删除", load: "加载中…", empty: "还没有帖子。来写第一篇吧！", emptyC: "这一类还没有帖子。", reload: "重新加载", cached: "显示已保存的列表。",
  write: "写帖子", wt: "写帖子", et: "修改帖子", fsub: "所有人都能看到这篇帖子。请不要写个人信息。",
  kind: "类型", ti: "标题", tiPh: "例如：请增加蒙古语", bd: "内容", bdPh: "请写下你的希望，或者在哪个画面出了什么问题。",
  who: "名字和密码", nkPh: "昵称（不填为匿名）", pwPh: "密码（4位以上）", pw: "密码",
  note: "只有知道密码的人才能修改或删除这篇帖子。密码加密保存，管理员也看不到。忘记了就无法找回，请记好。",
  send: "发布", resend: "保存修改", sending: "发布中…", delQ: "要删除这篇帖子吗？", editQ: "修改帖子", pwAsk: "请输入写帖子时用的密码。",
  cancel: "取消", ok: "确定", delB: "删除", tAdd: "已发布，谢谢！", tEdit: "已修改", tDel: "已删除", back: "返回", close: "关闭", pw4: "密码请至少输入4位。",
  err: {pw: "密码不正确。", lock: "密码错误次数太多。请15分钟后再试。", wait: "每分钟只能发一篇。请稍后再试。",
   busy: "现在发帖的人很多。请过几分钟再试。", spam: "最多只能放2个链接。", short: "标题和内容请至少写2个字。",
   gone: "这篇帖子已经被删除了。", bad: "出了点问题。请再试一次。", net: "请检查网络连接。"}},
vi: {t: "Góp ý & đề xuất", sub: "Đề xuất ngôn ngữ mới, góp ý tính năng hoặc báo lỗi. Mọi người đều có thể đọc bài bạn viết.",
  all: "Tất cả", c: ["Đề xuất ngôn ngữ", "Góp ý", "Báo lỗi", "Khác"], done: "Đã trả lời", edited: "đã sửa", anon: "Ẩn danh", ans: "Trả lời từ JeyCampus",
  edit: "Sửa", del: "Xóa", load: "Đang tải…", empty: "Chưa có bài nào. Hãy viết bài đầu tiên!", emptyC: "Chưa có bài thuộc loại này.", reload: "Tải lại", cached: "Đang hiển thị danh sách đã lưu.",
  write: "Viết bài", wt: "Viết bài", et: "Sửa bài", fsub: "Mọi người đều đọc được bài này. Đừng viết thông tin cá nhân.",
  kind: "Loại", ti: "Tiêu đề", tiPh: "VD: Hãy thêm tiếng Mông Cổ", bd: "Nội dung", bdPh: "Hãy cho biết bạn muốn gì, hoặc lỗi xảy ra ở màn hình nào.",
  who: "Tên và mật khẩu", nkPh: "Biệt danh (để trống = ẩn danh)", pwPh: "Mật khẩu (từ 4 ký tự)", pw: "Mật khẩu",
  note: "Chỉ người biết mật khẩu mới sửa hoặc xóa được bài này. Mật khẩu được mã hóa nên quản trị viên cũng không xem được. Nếu quên sẽ không lấy lại được.",
  send: "Đăng", resend: "Lưu thay đổi", sending: "Đang đăng…", delQ: "Xóa bài này?", editQ: "Sửa bài", pwAsk: "Nhập mật khẩu bạn đã dùng khi viết bài.",
  cancel: "Hủy", ok: "OK", delB: "Xóa", tAdd: "Đã đăng. Cảm ơn bạn!", tEdit: "Đã sửa bài", tDel: "Đã xóa bài", back: "Quay lại", close: "Đóng", pw4: "Mật khẩu cần từ 4 ký tự trở lên.",
  err: {pw: "Sai mật khẩu.", lock: "Nhập sai mật khẩu quá nhiều lần. Hãy thử lại sau 15 phút.", wait: "Mỗi phút chỉ đăng được một bài. Hãy thử lại sau chút nữa.",
   busy: "Hiện có nhiều bài đang được đăng. Hãy thử lại sau vài phút.", spam: "Chỉ được thêm tối đa 2 đường link.", short: "Tiêu đề và nội dung cần ít nhất 2 ký tự.",
   gone: "Bài này đã bị xóa.", bad: "Đã có lỗi. Hãy thử lại.", net: "Hãy kiểm tra kết nối Internet."}},
uz: {t: "Taklif va soʻrovlar", sub: "Yangi til soʻrang, gʻoya taklif qiling yoki xatoni xabar qiling. Yozganingizni hamma koʻra oladi.",
  all: "Hammasi", c: ["Til soʻrovi", "Taklif", "Xato haqida", "Boshqa"], done: "Javob berildi", edited: "tahrirlangan", anon: "Anonim", ans: "JeyCampus javobi",
  edit: "Tahrirlash", del: "Oʻchirish", load: "Yuklanmoqda…", empty: "Hali post yoʻq. Birinchi boʻlib yozing!", emptyC: "Bu turdagi post hali yoʻq.", reload: "Qayta yuklash", cached: "Saqlangan roʻyxat koʻrsatilmoqda.",
  write: "Yozish", wt: "Yangi post", et: "Postni tahrirlash", fsub: "Bu postni hamma oʻqiy oladi. Shaxsiy maʼlumot yozmang.",
  kind: "Turi", ti: "Sarlavha", tiPh: "Masalan: moʻgʻul tilini qoʻshing", bd: "Matn", bdPh: "Nimani xohlayotganingizni yoki qaysi ekranda nima xato boʻlganini yozing.",
  who: "Ism va parol", nkPh: "Taxallus (boʻsh = anonim)", pwPh: "Parol (kamida 4 belgi)", pw: "Parol",
  note: "Faqat parolni bilgan kishi bu postni tahrirlay yoki oʻchira oladi. Parol shifrlangan holda saqlanadi, administrator ham koʻra olmaydi. Unutsangiz, tiklab boʻlmaydi.",
  send: "Joylash", resend: "Saqlash", sending: "Joylanmoqda…", delQ: "Bu post oʻchirilsinmi?", editQ: "Postni tahrirlash", pwAsk: "Post yozishda ishlatgan parolingizni kiriting.",
  cancel: "Bekor qilish", ok: "OK", delB: "Oʻchirish", tAdd: "Joylandi. Rahmat!", tEdit: "Post tahrirlandi", tDel: "Post oʻchirildi", back: "Orqaga", close: "Yopish", pw4: "Parol kamida 4 belgidan iborat boʻlsin.",
  err: {pw: "Parol notoʻgʻri.", lock: "Parol koʻp marta notoʻgʻri kiritildi. 15 daqiqadan keyin qayta urinib koʻring.", wait: "Bir daqiqada faqat bitta post yozish mumkin. Birozdan keyin urinib koʻring.",
   busy: "Hozir juda koʻp post kelmoqda. Bir necha daqiqadan keyin urinib koʻring.", spam: "Koʻpi bilan 2 ta havola qoʻshish mumkin.", short: "Sarlavha va matnga kamida 2 ta belgi yozing.",
   gone: "Bu post allaqachon oʻchirilgan.", bad: "Xatolik yuz berdi. Qayta urinib koʻring.", net: "Internet aloqasini tekshiring."}},
bn: {t: "পরামর্শ ও অনুরোধ", sub: "নতুন ভাষা চান, কোনো আইডিয়া দিন বা সমস্যা জানান। আপনার লেখা সবাই পড়তে পারবে।",
  all: "সব", c: ["ভাষার অনুরোধ", "আইডিয়া", "সমস্যা জানানো", "অন্যান্য"], done: "উত্তর দেওয়া হয়েছে", edited: "সম্পাদিত", anon: "নামহীন", ans: "JeyCampus-এর উত্তর",
  edit: "সম্পাদনা", del: "মুছুন", load: "লোড হচ্ছে…", empty: "এখনো কোনো পোস্ট নেই। প্রথম পোস্টটি লিখুন!", emptyC: "এই ধরনের পোস্ট এখনো নেই।", reload: "আবার চেষ্টা করুন", cached: "সংরক্ষিত তালিকা দেখানো হচ্ছে।",
  write: "লিখুন", wt: "নতুন পোস্ট", et: "পোস্ট সম্পাদনা", fsub: "এই পোস্ট সবাই পড়তে পারবে। ব্যক্তিগত তথ্য লিখবেন না।",
  kind: "ধরন", ti: "শিরোনাম", tiPh: "যেমন: মঙ্গোলীয় ভাষা যোগ করুন", bd: "বার্তা", bdPh: "আপনি কী চান, বা কোন স্ক্রিনে কী সমস্যা হয়েছে লিখুন।",
  who: "নাম ও পাসওয়ার্ড", nkPh: "ডাকনাম (খালি = নামহীন)", pwPh: "পাসওয়ার্ড (৪+ অক্ষর)", pw: "পাসওয়ার্ড",
  note: "শুধু পাসওয়ার্ড জানা ব্যক্তিই এই পোস্ট সম্পাদনা বা মুছতে পারবেন। পাসওয়ার্ড এনক্রিপ্ট করে রাখা হয়, অ্যাডমিনও দেখতে পারেন না। ভুলে গেলে আর ফেরত পাওয়া যাবে না।",
  send: "পোস্ট করুন", resend: "পরিবর্তন সংরক্ষণ", sending: "পোস্ট হচ্ছে…", delQ: "এই পোস্টটি মুছবেন?", editQ: "পোস্ট সম্পাদনা", pwAsk: "পোস্ট লেখার সময়ের পাসওয়ার্ডটি দিন।",
  cancel: "বাতিল", ok: "ঠিক আছে", delB: "মুছুন", tAdd: "পোস্ট হয়েছে। ধন্যবাদ!", tEdit: "পোস্ট সম্পাদিত হয়েছে", tDel: "পোস্ট মুছে ফেলা হয়েছে", back: "ফিরে যান", close: "বন্ধ", pw4: "অন্তত ৪ অক্ষরের পাসওয়ার্ড দিন।",
  err: {pw: "পাসওয়ার্ড ভুল।", lock: "অনেকবার ভুল পাসওয়ার্ড দেওয়া হয়েছে। ১৫ মিনিট পরে আবার চেষ্টা করুন।", wait: "প্রতি মিনিটে একটি পোস্ট করা যায়। একটু পরে আবার চেষ্টা করুন।",
   busy: "এখন অনেক পোস্ট আসছে। কয়েক মিনিট পরে আবার চেষ্টা করুন।", spam: "সর্বোচ্চ ২টি লিংক দেওয়া যাবে।", short: "শিরোনাম ও বার্তায় অন্তত ২টি অক্ষর লিখুন।",
   gone: "এই পোস্টটি আগেই মুছে ফেলা হয়েছে।", bad: "কিছু সমস্যা হয়েছে। আবার চেষ্টা করুন।", net: "ইন্টারনেট সংযোগ পরীক্ষা করুন।"}},
hi: {t: "सुझाव और अनुरोध", sub: "नई भाषा माँगें, सुझाव दें या कोई समस्या बताएँ। आपका लिखा सब पढ़ सकते हैं।",
  all: "सभी", c: ["भाषा अनुरोध", "सुझाव", "त्रुटि रिपोर्ट", "अन्य"], done: "जवाब दिया गया", edited: "संपादित", anon: "अनाम", ans: "JeyCampus का जवाब",
  edit: "संपादित करें", del: "हटाएँ", load: "लोड हो रहा है…", empty: "अभी तक कोई पोस्ट नहीं। पहली पोस्ट लिखें!", emptyC: "इस प्रकार की कोई पोस्ट अभी नहीं है।", reload: "फिर से कोशिश करें", cached: "सेव की गई सूची दिखाई जा रही है।",
  write: "लिखें", wt: "नई पोस्ट", et: "पोस्ट संपादित करें", fsub: "यह पोस्ट सब पढ़ सकते हैं। निजी जानकारी न लिखें।",
  kind: "प्रकार", ti: "शीर्षक", tiPh: "जैसे: तमिल भाषा जोड़ें", bd: "संदेश", bdPh: "आप क्या चाहते हैं, या किस स्क्रीन पर क्या समस्या हुई, लिखें।",
  who: "नाम और पासवर्ड", nkPh: "उपनाम (खाली = अनाम)", pwPh: "पासवर्ड (4+ अक्षर)", pw: "पासवर्ड",
  note: "केवल पासवर्ड जानने वाला ही यह पोस्ट संपादित या हटा सकता है। पासवर्ड एन्क्रिप्ट करके रखा जाता है, एडमिन भी नहीं देख सकता। भूल जाने पर वापस नहीं मिल सकता।",
  send: "पोस्ट करें", resend: "बदलाव सेव करें", sending: "पोस्ट हो रहा है…", delQ: "यह पोस्ट हटाएँ?", editQ: "पोस्ट संपादित करें", pwAsk: "पोस्ट लिखते समय इस्तेमाल किया गया पासवर्ड डालें।",
  cancel: "रद्द करें", ok: "ठीक है", delB: "हटाएँ", tAdd: "पोस्ट हो गया। धन्यवाद!", tEdit: "पोस्ट संपादित हो गई", tDel: "पोस्ट हटा दी गई", back: "पीछे", close: "बंद करें", pw4: "कम से कम 4 अक्षरों का पासवर्ड रखें।",
  err: {pw: "पासवर्ड मेल नहीं खाया।", lock: "कई बार गलत पासवर्ड डाला गया। 15 मिनट बाद फिर कोशिश करें।", wait: "एक मिनट में केवल एक पोस्ट कर सकते हैं। थोड़ी देर बाद कोशिश करें।",
   busy: "अभी बहुत सारी पोस्ट आ रही हैं। कुछ मिनट बाद फिर कोशिश करें।", spam: "ज़्यादा से ज़्यादा 2 लिंक ही डाल सकते हैं।", short: "शीर्षक और संदेश में कम से कम 2 अक्षर लिखें।",
   gone: "यह पोस्ट पहले ही हटा दी गई है।", bad: "कुछ गड़बड़ हो गई। फिर से कोशिश करें।", net: "इंटरनेट कनेक्शन जाँचें।"}},
ne: {t: "सुझाव र अनुरोध", sub: "नयाँ भाषा माग्नुहोस्, सुझाव दिनुहोस् वा समस्या बताउनुहोस्। तपाईंले लेखेको सबैले पढ्न सक्छन्।",
  all: "सबै", c: ["भाषा अनुरोध", "सुझाव", "त्रुटि रिपोर्ट", "अन्य"], done: "जवाफ दिइयो", edited: "सम्पादित", anon: "अज्ञात", ans: "JeyCampus को जवाफ",
  edit: "सम्पादन", del: "मेटाउनुहोस्", load: "लोड हुँदैछ…", empty: "अहिलेसम्म कुनै पोस्ट छैन। पहिलो पोस्ट लेख्नुहोस्!", emptyC: "यस प्रकारको पोस्ट अझै छैन।", reload: "फेरि प्रयास गर्नुहोस्", cached: "सुरक्षित गरिएको सूची देखाइँदैछ।",
  write: "लेख्नुहोस्", wt: "नयाँ पोस्ट", et: "पोस्ट सम्पादन", fsub: "यो पोस्ट सबैले पढ्न सक्छन्। व्यक्तिगत जानकारी नलेख्नुहोस्।",
  kind: "प्रकार", ti: "शीर्षक", tiPh: "जस्तै: मंगोलियन भाषा थप्नुहोस्", bd: "सन्देश", bdPh: "तपाईं के चाहनुहुन्छ, वा कुन स्क्रिनमा के समस्या भयो लेख्नुहोस्।",
  who: "नाम र पासवर्ड", nkPh: "उपनाम (खाली = अज्ञात)", pwPh: "पासवर्ड (४+ अक्षर)", pw: "पासवर्ड",
  note: "पासवर्ड थाहा भएको व्यक्तिले मात्र यो पोस्ट सम्पादन वा मेटाउन सक्छ। पासवर्ड इन्क्रिप्ट गरेर राखिन्छ, एडमिनले पनि देख्न सक्दैन। बिर्सनुभयो भने फेरि पाउन सकिँदैन।",
  send: "पोस्ट गर्नुहोस्", resend: "परिवर्तन सुरक्षित गर्नुहोस्", sending: "पोस्ट हुँदैछ…", delQ: "यो पोस्ट मेटाउने?", editQ: "पोस्ट सम्पादन", pwAsk: "पोस्ट लेख्दा प्रयोग गरेको पासवर्ड हाल्नुहोस्।",
  cancel: "रद्द", ok: "ठीक छ", delB: "मेटाउनुहोस्", tAdd: "पोस्ट भयो। धन्यवाद!", tEdit: "पोस्ट सम्पादन भयो", tDel: "पोस्ट मेटाइयो", back: "पछाडि", close: "बन्द", pw4: "कम्तीमा ४ अक्षरको पासवर्ड राख्नुहोस्।",
  err: {pw: "पासवर्ड मिलेन।", lock: "धेरै पटक गलत पासवर्ड हालियो। १५ मिनेटपछि फेरि प्रयास गर्नुहोस्।", wait: "एक मिनेटमा एउटा मात्र पोस्ट गर्न सकिन्छ। केही बेरपछि प्रयास गर्नुहोस्।",
   busy: "अहिले धेरै पोस्ट आइरहेका छन्। केही मिनेटपछि फेरि प्रयास गर्नुहोस्।", spam: "बढीमा २ वटा लिंक मात्र राख्न सकिन्छ।", short: "शीर्षक र सन्देशमा कम्तीमा २ अक्षर लेख्नुहोस्।",
   gone: "यो पोस्ट पहिले नै मेटाइएको छ।", bad: "केही समस्या भयो। फेरि प्रयास गर्नुहोस्।", net: "इन्टरनेट जडान जाँच गर्नुहोस्।"}},
mn: {t: "Санал ба хүсэлт", sub: "Шинэ хэл хүсэх, санаа өгөх, эсвэл алдааг мэдэгдээрэй. Таны бичсэнийг хүн бүр уншиж болно.",
  all: "Бүгд", c: ["Хэлний хүсэлт", "Санаа", "Алдааны мэдэгдэл", "Бусад"], done: "Хариулсан", edited: "засварласан", anon: "Нэргүй", ans: "JeyCampus-ийн хариулт",
  edit: "Засах", del: "Устгах", load: "Ачаалж байна…", empty: "Одоогоор бичлэг алга. Анхных нь болоорой!", emptyC: "Ийм төрлийн бичлэг одоогоор алга.", reload: "Дахин оролдох", cached: "Хадгалсан жагсаалтыг харуулж байна.",
  write: "Бичих", wt: "Шинэ бичлэг", et: "Бичлэг засах", fsub: "Энэ бичлэгийг хүн бүр уншиж болно. Хувийн мэдээлэл бүү бичээрэй.",
  kind: "Төрөл", ti: "Гарчиг", tiPh: "Жишээ нь: Казах хэл нэмж өгнө үү", bd: "Агуулга", bdPh: "Юу хүсч байгаа, эсвэл аль дэлгэц дээр юу буруу болсныг бичнэ үү.",
  who: "Нэр ба нууц үг", nkPh: "Хоч (хоосон = нэргүй)", pwPh: "Нууц үг (4+ тэмдэгт)", pw: "Нууц үг",
  note: "Нууц үгийг мэдэх хүн л энэ бичлэгийг засах, устгах боломжтой. Нууц үг шифрлэгдэж хадгалагдах тул админ ч харж чадахгүй. Мартвал сэргээх боломжгүй.",
  send: "Нийтлэх", resend: "Өөрчлөлтийг хадгалах", sending: "Нийтэлж байна…", delQ: "Энэ бичлэгийг устгах уу?", editQ: "Бичлэг засах", pwAsk: "Энэ бичлэгт ашигласан нууц үгээ оруулна уу.",
  cancel: "Болих", ok: "OK", delB: "Устгах", tAdd: "Нийтлэгдлээ. Баярлалаа!", tEdit: "Бичлэг шинэчлэгдлээ", tDel: "Бичлэг устгагдлаа", back: "Буцах", close: "Хаах", pw4: "4-өөс дээш тэмдэгттэй нууц үг ашиглана уу.",
  err: {pw: "Нууц үг буруу байна.", lock: "Нууц үгийг хэт олон удаа буруу оруулсан. 15 минутын дараа дахин оролдоно уу.", wait: "Минутад нэг удаа нийтэлж болно. Түр хүлээгээд дахин оролдоно уу.",
   busy: "Яг одоо олон бичлэг ирж байна. Хэдэн минутын дараа дахин оролдоно уу.", spam: "Хамгийн ихдээ 2 холбоос нэмж болно.", short: "Гарчиг болон агуулгад дор хаяж 2 тэмдэгт бичнэ үү.",
   gone: "Энэ бичлэг аль хэдийн устгагдсан байна.", bad: "Алдаа гарлаа. Дахин оролдоно уу.", net: "Интернэт холболтоо шалгана уу."}},
my: {t: "အကြံပြုချက်နှင့် တောင်းဆိုချက်", sub: "ဘာသာစကားအသစ် တောင်းဆိုရန်၊ အကြံပြုရန် သို့မဟုတ် ပြဿနာ ပြောပြရန်။ သင်ရေးသည်ကို လူတိုင်း ဖတ်နိုင်သည်။",
  all: "အားလုံး", c: ["ဘာသာစကား တောင်းဆိုချက်", "အကြံပြုချက်", "အမှား သတင်းပို့", "အခြား"], done: "ဖြေကြားပြီး", edited: "ပြင်ထားသည်", anon: "အမည်မဖော်", ans: "JeyCampus ၏ အဖြေ",
  edit: "ပြင်ရန်", del: "ဖျက်ရန်", load: "ဖွင့်နေသည်…", empty: "ပို့စ် မရှိသေးပါ။ ပထမဆုံး ရေးပါ!", emptyC: "ဤအမျိုးအစား ပို့စ် မရှိသေးပါ။", reload: "ထပ်ကြိုးစားရန်", cached: "သိမ်းထားသော စာရင်းကို ပြနေသည်။",
  write: "ရေးရန်", wt: "ပို့စ်အသစ်", et: "ပို့စ် ပြင်ရန်", fsub: "ဤပို့စ်ကို လူတိုင်း ဖတ်နိုင်သည်။ ကိုယ်ရေးအချက်အလက် မရေးပါနှင့်။",
  kind: "အမျိုးအစား", ti: "ခေါင်းစဉ်", tiPh: "ဥပမာ - မွန်ဂိုလီးယားဘာသာ ထည့်ပေးပါ", bd: "အကြောင်းအရာ", bdPh: "သင် ဘာလိုချင်သည်၊ သို့မဟုတ် မည်သည့် မျက်နှာပြင်တွင် ဘာပြဿနာ ဖြစ်သည်ကို ရေးပါ။",
  who: "အမည်နှင့် စကားဝှက်", nkPh: "နာမည်ပြောင် (အလွတ် = အမည်မဖော်)", pwPh: "စကားဝှက် (၄ လုံးနှင့်အထက်)", pw: "စကားဝှက်",
  note: "စကားဝှက် သိသူသာ ဤပို့စ်ကို ပြင်နိုင် ဖျက်နိုင်သည်။ စကားဝှက်ကို ကုဒ်ပြောင်း၍ သိမ်းသောကြောင့် စီမံသူပင် မမြင်နိုင်ပါ။ မေ့သွားလျှင် ပြန်ရှာ၍ မရပါ။",
  send: "တင်ရန်", resend: "ပြင်ထားသည်ကို သိမ်းရန်", sending: "တင်နေသည်…", delQ: "ဤပို့စ်ကို ဖျက်မလား?", editQ: "ပို့စ် ပြင်ရန်", pwAsk: "ပို့စ်ရေးစဉ် သုံးခဲ့သော စကားဝှက်ကို ထည့်ပါ။",
  cancel: "မလုပ်တော့ပါ", ok: "အိုကေ", delB: "ဖျက်ရန်", tAdd: "တင်ပြီးပါပြီ။ ကျေးဇူးတင်ပါသည်!", tEdit: "ပို့စ် ပြင်ပြီးပါပြီ", tDel: "ပို့စ် ဖျက်ပြီးပါပြီ", back: "နောက်သို့", close: "ပိတ်ရန်", pw4: "စကားဝှက်ကို ၄ လုံးနှင့်အထက် ထည့်ပါ။",
  err: {pw: "စကားဝှက် မှားနေသည်။", lock: "စကားဝှက် အကြိမ်များစွာ မှားသွားသည်။ ၁၅ မိနစ်အကြာတွင် ထပ်ကြိုးစားပါ။", wait: "တစ်မိနစ်လျှင် ပို့စ်တစ်ခုသာ တင်နိုင်သည်။ ခဏနေမှ ထပ်ကြိုးစားပါ။",
   busy: "ယခု ပို့စ်များ အများအပြား ဝင်နေသည်။ မိနစ်အနည်းငယ်အကြာတွင် ထပ်ကြိုးစားပါ။", spam: "လင့်ခ် ၂ ခုအထိသာ ထည့်နိုင်သည်။", short: "ခေါင်းစဉ်နှင့် အကြောင်းအရာကို အနည်းဆုံး စာလုံး ၂ လုံး ရေးပါ။",
   gone: "ဤပို့စ်ကို ဖျက်ပြီးသား ဖြစ်သည်။", bad: "ပြဿနာ တစ်ခု ဖြစ်သွားသည်။ ထပ်ကြိုးစားပါ။", net: "အင်တာနက် ချိတ်ဆက်မှုကို စစ်ဆေးပါ။"}},
lo: {t: "ຂໍ້ສະເໜີ ແລະ ຄຳຮ້ອງຂໍ", sub: "ຂໍພາສາໃໝ່, ສະເໜີແນວຄິດ ຫຼື ແຈ້ງບັນຫາ. ທຸກຄົນສາມາດອ່ານສິ່ງທີ່ທ່ານຂຽນໄດ້.",
  all: "ທັງໝົດ", c: ["ຂໍພາສາ", "ສະເໜີແນວຄິດ", "ແຈ້ງບັນຫາ", "ອື່ນໆ"], done: "ຕອບແລ້ວ", edited: "ແກ້ໄຂແລ້ວ", anon: "ບໍ່ອອກຊື່", ans: "ຄຳຕອບຈາກ JeyCampus",
  edit: "ແກ້ໄຂ", del: "ລຶບ", load: "ກຳລັງໂຫຼດ…", empty: "ຍັງບໍ່ມີໂພສ. ມາຂຽນໂພສທຳອິດເລີຍ!", emptyC: "ຍັງບໍ່ມີໂພສປະເພດນີ້.", reload: "ລອງໃໝ່", cached: "ກຳລັງສະແດງລາຍການທີ່ບັນທຶກໄວ້.",
  write: "ຂຽນ", wt: "ໂພສໃໝ່", et: "ແກ້ໄຂໂພສ", fsub: "ທຸກຄົນອ່ານໂພສນີ້ໄດ້. ກະລຸນາຢ່າຂຽນຂໍ້ມູນສ່ວນຕົວ.",
  kind: "ປະເພດ", ti: "ຫົວຂໍ້", tiPh: "ຕົວຢ່າງ: ກະລຸນາເພີ່ມພາສາມົງໂກລີ", bd: "ເນື້ອໃນ", bdPh: "ບອກວ່າທ່ານຢາກໄດ້ຫຍັງ, ຫຼື ມີບັນຫາຫຍັງຢູ່ໜ້າໃດ.",
  who: "ຊື່ ແລະ ລະຫັດຜ່ານ", nkPh: "ຊື່ຫຼິ້ນ (ວ່າງ = ບໍ່ອອກຊື່)", pwPh: "ລະຫັດຜ່ານ (4 ຕົວຂຶ້ນໄປ)", pw: "ລະຫັດຜ່ານ",
  note: "ມີແຕ່ຄົນທີ່ຮູ້ລະຫັດຜ່ານເທົ່ານັ້ນທີ່ແກ້ໄຂ ຫຼື ລຶບໂພສນີ້ໄດ້. ລະຫັດຜ່ານຖືກເຂົ້າລະຫັດໄວ້ ຜູ້ດູແລກໍເບິ່ງບໍ່ໄດ້. ຖ້າລືມຈະກູ້ຄືນບໍ່ໄດ້.",
  send: "ໂພສ", resend: "ບັນທຶກການແກ້ໄຂ", sending: "ກຳລັງໂພສ…", delQ: "ລຶບໂພສນີ້ບໍ?", editQ: "ແກ້ໄຂໂພສ", pwAsk: "ໃສ່ລະຫັດຜ່ານທີ່ໃຊ້ຕອນຂຽນໂພສ.",
  cancel: "ຍົກເລີກ", ok: "ຕົກລົງ", delB: "ລຶບ", tAdd: "ໂພສແລ້ວ. ຂອບໃຈ!", tEdit: "ແກ້ໄຂໂພສແລ້ວ", tDel: "ລຶບໂພສແລ້ວ", back: "ກັບຄືນ", close: "ປິດ", pw4: "ກະລຸນາໃສ່ລະຫັດຜ່ານ 4 ຕົວຂຶ້ນໄປ.",
  err: {pw: "ລະຫັດຜ່ານບໍ່ຖືກ.", lock: "ໃສ່ລະຫັດຜ່ານຜິດຫຼາຍເທື່ອ. ກະລຸນາລອງໃໝ່ໃນ 15 ນາທີ.", wait: "ໂພສໄດ້ນາທີລະໜຶ່ງໂພສ. ກະລຸນາລອງໃໝ່ອີກຈັກໜ່ອຍ.",
   busy: "ຕອນນີ້ມີໂພສເຂົ້າມາຫຼາຍ. ກະລຸນາລອງໃໝ່ໃນອີກສອງສາມນາທີ.", spam: "ໃສ່ລິ້ງໄດ້ບໍ່ເກີນ 2 ລິ້ງ.", short: "ກະລຸນາຂຽນຫົວຂໍ້ ແລະ ເນື້ອໃນຢ່າງໜ້ອຍ 2 ຕົວອັກສອນ.",
   gone: "ໂພສນີ້ຖືກລຶບແລ້ວ.", bad: "ມີບັນຫາເກີດຂຶ້ນ. ກະລຸນາລອງໃໝ່.", net: "ກະລຸນາກວດເບິ່ງການເຊື່ອມຕໍ່ອິນເຕີເນັດ."}}
};
const KO_T = "제안·신청하기";
let L = STR.en, LC = "en";
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]));
const get = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const put = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
const ver = () => { const m = /v[\d.]+/.exec((window.JC && JC.ver) || ""); return m ? m[0] : ""; };
const catName = k => L.c[Math.max(0, CAT_KEYS.indexOf(k))] || L.c[3];
function when(t){ if (!t) return ""; const d = new Date(t), now = new Date(), s = (now - d) / 1000, loc = LC === "zh" ? "zh-CN" : LC;
  try { const rt = new Intl.RelativeTimeFormat(loc, {numeric: "auto"});
    if (s < 60) return rt.format(0, "second"); if (s < 3600) return rt.format(-Math.floor(s / 60), "minute"); if (s < 86400) return rt.format(-Math.floor(s / 3600), "hour");
    return d.toLocaleDateString(loc, d.getFullYear() !== now.getFullYear() ? {year: "numeric", month: "short", day: "numeric"} : {month: "short", day: "numeric"});
  } catch (e) { return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); } }

const CSS = `html.jcbon #intro{pointer-events:none}#jcboard{position:fixed;inset:0;z-index:1200;background:rgba(5,15,28,.55);display:flex;align-items:center;justify-content:center;
 --bg:#F2F6FA;--card:#fff;--ln:#DCE5EE;--tx:#121E2C;--mm:#55657A;--ac:#005595;--acs:#E6F0FA;--ans:#FFF4D6;--ansb:#9A6A00;--in:#fff;--inl:#C9D5E2;
 font-family:var(--bf,"Noto Sans","IBM Plex Sans KR","Apple SD Gothic Neo","Malgun Gothic",system-ui,sans-serif);color:var(--tx);-webkit-text-size-adjust:100%;line-height:1.5;text-align:left}
#jcboard.dk{--bg:#0C141F;--card:#141F2C;--ln:#22364D;--tx:#E3ECF5;--mm:#98A8BC;--ac:#4EA3E0;--acs:#18293D;--ans:#33290F;--ansb:#F2B200;--in:#0A121B;--inl:#2E4560}
#jcboard *{box-sizing:border-box}
#jcboard .xbp{position:relative;width:min(640px,100%);height:min(780px,82vh);height:min(780px,82dvh);background:var(--bg);border-radius:20px;overflow:hidden;display:flex;flex-direction:column;box-shadow:0 20px 60px rgba(0,0,0,.35)}
@media (max-width:699px){#jcboard .xbp{width:100%;height:100%;border-radius:0}}
#jcboard .xbh{display:flex;align-items:flex-start;gap:8px;background:#005595;color:#fff;padding:16px 12px 14px 18px;padding-top:calc(16px + env(safe-area-inset-top,0px))}
#jcboard.dk .xbh{background:#0A2D52}
#jcboard .xbt{flex:1;min-width:0}#jcboard .xbh h2{margin:0;font-size:1.3em;line-height:1.3;color:#fff}#jcboard .xbh h2 small{font-size:.62em;font-weight:500;opacity:.8;margin-left:6px;white-space:nowrap}
#jcboard .xbh p{margin:5px 0 0;font-size:.86em;opacity:.85;line-height:1.45}
#jcboard .xbi{flex:none;width:44px;height:44px;border:0;border-radius:50%;background:rgba(255,255,255,.14);color:#fff;display:grid;place-items:center;cursor:pointer;padding:0;margin:0;min-height:0;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
#jcboard .xbi svg{width:20px;height:20px;pointer-events:none}
#jcboard .xbh .xbi:first-child{margin-left:-6px}
#jcboard .xbs{flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:14px 14px 90px;overscroll-behavior:contain}
#jcboard .xchips{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px}
#jcboard .xchips button{font:inherit;font-size:.88em;padding:7px 13px;border-radius:99px;background:var(--card);border:1px solid var(--ln);color:var(--tx);cursor:pointer;margin:0;min-height:0;width:auto}
#jcboard .xchips button.on{background:var(--ac);border-color:var(--ac);color:#fff}
#jcboard.dk .xchips button.on{color:#0B1520}
#jcboard .xbc{background:var(--card);border:1px solid var(--ln);border-radius:14px;padding:13px 15px 10px;margin-bottom:10px}
#jcboard .xbm{display:flex;align-items:center;gap:8px;font-size:.78em}
#jcboard .xtag{font-weight:700;padding:2px 8px;border-radius:6px;background:var(--acs);color:var(--ac)}
#jcboard .xt-lang{background:#E4F1E8;color:#3B7650}#jcboard .xt-bug{background:#F8E6EB;color:#A23B57}#jcboard .xt-etc{background:#EEE8F6;color:#6A4C9C}
#jcboard.dk .xt-lang{background:#1C3024;color:#7CC795}#jcboard.dk .xt-bug{background:#3A1E27;color:#EE8AA5}#jcboard.dk .xt-etc{background:#2A2238;color:#B79CEB}
#jcboard .xdone{color:var(--ansb);font-weight:600}
#jcboard .xbc h3{margin:8px 0 3px;font-size:1.02em;line-height:1.4;color:var(--tx);word-break:keep-all;overflow-wrap:anywhere}
#jcboard .xwho{font-size:.78em;color:var(--mm)}
#jcboard .xbc .xbd{margin:8px 0 0;font-size:.93em;line-height:1.6;white-space:pre-wrap;overflow-wrap:anywhere;color:var(--tx)}
#jcboard .xans{background:var(--ans);border-radius:10px;padding:9px 12px;margin-top:10px;font-size:.88em;line-height:1.55;white-space:pre-wrap;overflow-wrap:anywhere}
#jcboard .xans b{display:block;color:var(--ansb);font-size:.92em;margin-bottom:2px}
#jcboard .xown{display:flex;justify-content:flex-end;align-items:center;gap:2px;margin-top:4px;color:var(--mm);font-size:.8em}
#jcboard .xown button{font:inherit;border:0;background:none;color:var(--mm);padding:6px 6px;cursor:pointer;margin:0;min-height:0;width:auto}
#jcboard .xmsg{text-align:center;color:var(--mm);padding:30px 10px;line-height:1.6;margin:0}#jcboard .xmsg.xsm{padding:8px;font-size:.85em}
#jcboard .xlnk{font:inherit;border:0;background:none;color:var(--ac);text-decoration:underline;cursor:pointer;padding:0;margin:0;width:auto;min-height:0}
#jcboard .xbf{position:absolute;left:0;right:0;bottom:0;padding:12px 14px;padding-bottom:calc(12px + env(safe-area-inset-bottom,0px));background:linear-gradient(transparent,var(--bg) 30%)}
#jcboard .xpri{width:100%;height:52px;border:0;border-radius:14px;background:var(--ac);color:#fff;font-weight:700;font-size:1.02em;font-family:inherit;display:flex;align-items:center;justify-content:center;gap:8px;cursor:pointer;margin:0}
#jcboard.dk .xpri{color:#0B1520}
#jcboard .xpri svg{width:20px;height:20px}#jcboard .xpri:disabled{opacity:.6}
#jcboard .xfm label{display:block;font-size:.86em;font-weight:700;margin:14px 2px 7px;color:var(--tx)}#jcboard .xfm label:first-child{margin-top:2px}
#jcboard .xfm .xchips{margin:0}
#jcboard input,#jcboard textarea{width:100%;font:inherit;font-size:16px;color:var(--tx);background:var(--in);border:1px solid var(--inl);border-radius:10px;padding:11px 12px;outline:none;margin:0;height:auto}
#jcboard input:focus,#jcboard textarea:focus{border-color:var(--ac);box-shadow:0 0 0 3px var(--acs)}
#jcboard textarea{resize:vertical;min-height:130px;line-height:1.55}
#jcboard .xrow{display:flex;gap:8px}#jcboard .xrow input{flex:1;min-width:0}
#jcboard .xhp{position:absolute!important;left:-9999px;width:1px;height:1px;opacity:0}
#jcboard .xnote{font-size:.8em;color:var(--mm);line-height:1.55;margin:8px 2px 0}
#jcboard .xerr{color:#C0392B;font-size:.86em;margin:8px 2px 0;min-height:1em}#jcboard.dk .xerr{color:#F08080}
#jcboard .xbq{position:absolute;inset:0;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;padding:20px;z-index:3}
#jcboard .xbqb{width:min(340px,100%);background:var(--card);border-radius:16px;padding:18px}
#jcboard .xbqb h3{margin:0 0 6px;font-size:1.08em;color:var(--tx)}#jcboard .xbqb p{margin:0 0 12px;font-size:.86em;color:var(--mm)}#jcboard .xbqb .xerr{margin:8px 0 0}
#jcboard .xqb{display:flex;gap:8px;margin-top:12px}#jcboard .xqb button{flex:1;height:44px;border-radius:12px;border:1px solid var(--ln);background:var(--card);color:var(--tx);font:inherit;font-weight:700;cursor:pointer;margin:0}
#jcboard .xqb .xpri{height:44px;border:0;background:var(--ac);color:#fff}#jcboard.dk .xqb .xpri{color:#0B1520}#jcboard .xqb .xred{background:#C0392B;border:0;color:#fff}
#jcboard .xwait{cursor:progress}#jcboard .xwait .xqb button{opacity:.6}
#jcboard .xbtoast{position:absolute;left:50%;bottom:86px;transform:translateX(-50%);background:rgba(20,28,38,.92);color:#fff;padding:10px 16px;border-radius:99px;font-size:.9em;white-space:nowrap;z-index:4;max-width:92%;overflow:hidden;text-overflow:ellipsis}
/* v1.147.2 RYU 2026-12-11 ("이것도 빛처리", "Jey 도"; same as SpeakWorld v1.155.3): the board gets the body light — head = lit card head
   (pale, dark text, like the word-card head), post cards + confirm box lit from above (--lit) with the soft card shade, chosen filter chip and
   the main button = chosen colour (--selg) + --litf with white text */
#jcboard .xbh{background:linear-gradient(180deg,rgba(255,255,255,.75),rgba(255,255,255,.15) 40%,rgba(255,255,255,0) 70%),linear-gradient(180deg,transparent 35%,color-mix(in srgb,var(--ac) 9%,transparent)),var(--card);color:var(--tx);box-shadow:inset 0 1px 0 #fff,inset 0 -1px 0 color-mix(in srgb,var(--ac) 16%,transparent)}
#jcboard.dk .xbh{background:linear-gradient(180deg,rgba(255,255,255,.11),rgba(255,255,255,.03) 40%,rgba(255,255,255,0) 70%),linear-gradient(180deg,transparent 35%,rgba(0,0,0,.18)),var(--card);box-shadow:inset 0 1px 0 rgba(255,255,255,.16),inset 0 -1px 0 rgba(0,0,0,.35)}
#jcboard .xbh h2{color:var(--tx)}#jcboard .xbh p{color:var(--mm);opacity:1}
#jcboard .xbi{background:var(--acs);color:var(--ac);box-shadow:inset 0 1px 0 rgba(255,255,255,.6)}#jcboard.dk .xbi{box-shadow:inset 0 1px 0 rgba(255,255,255,.12)}
#jcboard .xbc,#jcboard .xbqb{box-shadow:var(--lit,inset 0 1px 0 #fff),0 1px 2px rgba(16,24,40,.06),0 10px 22px -12px color-mix(in srgb,var(--ac) 40%,transparent)}
#jcboard.dk .xbc,#jcboard.dk .xbqb{box-shadow:inset 0 1px 0 rgba(255,255,255,.16),inset 0 26px 26px -24px rgba(255,255,255,.07),inset 0 -22px 24px -22px rgba(0,0,0,.35),0 10px 22px -12px rgba(0,0,0,.6)}
#jcboard .xchips button.on,#jcboard .xpri,#jcboard .xqb .xpri{background:var(--selg,var(--ac));border-color:transparent;color:#fff;box-shadow:var(--litf,inset 0 1px 0 rgba(255,255,255,.45))}
#jcboard.dk .xchips button.on,#jcboard.dk .xpri,#jcboard.dk .xqb .xpri{color:#F2F4F8}
#jcboard .xbf>.xpri{box-shadow:var(--litf,inset 0 1px 0 rgba(255,255,255,.45)),0 8px 20px -10px color-mix(in srgb,var(--ac) 70%,transparent)}
#jcboard .xans{box-shadow:inset 0 1px 0 rgba(255,255,255,.6)}#jcboard.dk .xans{box-shadow:inset 0 1px 0 rgba(255,255,255,.08)}`;
{ const st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st); }

let el = null, posts = null, filt = "all", view = "list", edit = null, busy = false, loadErr = "";
try { posts = JSON.parse(get(SK) || "null"); } catch (e) {}
if (!Array.isArray(posts)) posts = null;
const E = k => L.err[k] || L.err.bad;

function api(body){
  if (!URL0) return Promise.reject("bad");
  if (navigator.onLine === false) return Promise.reject("net");
  const req = body ? fetch(URL0, {method: "POST", body: JSON.stringify({board: body}), headers: {"Content-Type": "text/plain;charset=utf-8"}})
                   : fetch(URL0 + "?board=1&_=" + Date.now(), {cache: "no-store"});
  return req.then(r => r.json(), () => { throw "net"; }).then(d => { if (!d || !d.ok) throw (d && d.err) || "bad"; return d; }, e => { throw typeof e === "string" ? e : "bad"; });
}
function load(){ loadErr = ""; return api().then(d => { posts = d.posts || []; put(SK, JSON.stringify(posts.slice(0, 100))); }, e => { loadErr = e; }).then(draw); }

/* ---- drawing ---- */
const X = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
const BACK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>';
const PEN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg>';
function head(t, sub, back){ return `<div class="xbh">${back ? `<button type="button" class="xbi" data-b="back" aria-label="${esc(L.back)}">${BACK}</button>` : ""}<div class="xbt"><h2>${esc(t)}${back ? "" : `<small lang="ko">${KO_T}</small>`}</h2><p>${esc(sub)}</p></div><button type="button" class="xbi" data-b="close" aria-label="${esc(L.close)}">${X}</button></div>`; }
function card(p){ const lc = p.tl && p.tl !== LC ? " · " + esc(String(p.tl).toUpperCase()) : "";
  return `<article class="xbc" data-id="${esc(p.id)}">
   <div class="xbm"><span class="xtag xt-${esc(p.cat)}">${esc(catName(p.cat))}</span>${p.ans ? `<span class="xdone">${esc(L.done)}</span>` : ""}</div>
   <h3>${esc(p.ti)}</h3>
   <div class="xwho">${esc(p.nk || L.anon)} · ${esc(when(p.t))}${p.ed ? " · " + esc(L.edited) : ""}${lc}</div>
   <p class="xbd">${esc(p.bd)}</p>
   ${p.ans ? `<div class="xans"><b>${esc(L.ans)}</b>${esc(p.ans)}</div>` : ""}
   <div class="xown"><button type="button" data-b="edit">${esc(L.edit)}</button><span aria-hidden="true">·</span><button type="button" data-b="del">${esc(L.del)}</button></div>
  </article>`; }
function listView(){
  const P = (posts || []).filter(p => filt === "all" || p.cat === filt);
  return head(L.t, L.sub) +
  `<div class="xbs"><div class="xchips" role="group">${[["all", L.all]].concat(CAT_KEYS.map(k => [k, catName(k)])).map(([k, n]) => `<button type="button" data-f="${k}" class="${filt === k ? "on" : ""}" aria-pressed="${filt === k}">${esc(n)}</button>`).join("")}</div>
   ${loadErr && !posts ? `<p class="xmsg">${esc(E(loadErr))} <button type="button" class="xlnk" data-b="reload">${esc(L.reload)}</button></p>` : ""}
   ${posts === null && !loadErr ? `<p class="xmsg">${esc(L.load)}</p>` : ""}
   ${posts && !P.length ? `<p class="xmsg">${esc(filt === "all" ? L.empty : L.emptyC)}</p>` : ""}
   ${P.map(card).join("")}
   ${loadErr && posts ? `<p class="xmsg xsm">${esc(E(loadErr))} ${esc(L.cached)}</p>` : ""}
  </div><div class="xbf"><button type="button" class="xpri" data-b="write">${PEN} ${esc(L.write)}</button></div>`; }
function formView(){ const p = edit || {cat: "idea", ti: "", bd: "", nk: get(NK) || ""};
  return head(edit ? L.et : L.wt, L.fsub, true) +
  `<form class="xbs xfm" autocomplete="off" novalidate>
   <label>${esc(L.kind)}</label><div class="xchips" role="radiogroup">${CAT_KEYS.map(k => `<button type="button" role="radio" data-c="${k}" class="${p.cat === k ? "on" : ""}" aria-checked="${p.cat === k}">${esc(catName(k))}</button>`).join("")}</div>
   <label for="bti">${esc(L.ti)}</label><input id="bti" name="ti" maxlength="60" value="${esc(p.ti)}" placeholder="${esc(L.tiPh)}">
   <label for="bbd">${esc(L.bd)}</label><textarea id="bbd" name="bd" maxlength="1000" rows="6" placeholder="${esc(L.bdPh)}">${esc(p.bd)}</textarea>
   <label>${esc(L.who)}</label><div class="xrow"><input name="nk" maxlength="16" value="${esc(p.nk)}" placeholder="${esc(L.nkPh)}" aria-label="${esc(L.nkPh)}"><input name="pw" type="password" maxlength="40" placeholder="${esc(edit ? L.pw : L.pwPh)}" aria-label="${esc(L.pw)}" autocomplete="new-password"${edit ? ` value="${esc(edit.pw)}"` : ""}></div>
   <input name="hp" class="xhp" tabindex="-1" aria-hidden="true" autocomplete="off">
   <p class="xnote">${esc(L.note)}</p>
   <p class="xerr" role="alert"></p>
  </form><div class="xbf"><button type="button" class="xpri" data-b="send">${esc(edit ? L.resend : L.send)}</button></div>`; }
function draw(){ if (!el) return; const y = view === "list" ? (el.querySelector(".xbs") || {}).scrollTop || 0 : 0;
  el.querySelector(".xbp").innerHTML = view === "list" ? listView() : formView();
  if (view === "list"){ const s = el.querySelector(".xbs"); if (s) s.scrollTop = y; } }

/* a small password box over the panel (edit, delete) */
function askPw(p, del){ return new Promise(res => {
  const d = document.createElement("div"); d.className = "xbq"; d.setAttribute("role", "dialog");
  d.innerHTML = `<div class="xbqb"><h3>${esc(del ? L.delQ : L.editQ)}</h3><p>${esc(L.pwAsk)}</p>
   <input type="password" maxlength="40" placeholder="${esc(L.pw)}" aria-label="${esc(L.pw)}" autocomplete="current-password"><p class="xerr" role="alert"></p>
   <div class="xqb"><button type="button" data-q="no">${esc(L.cancel)}</button><button type="button" data-q="ok" class="${del ? "xred" : "xpri"}">${esc(del ? L.delB : L.ok)}</button></div></div>`;
  el.appendChild(d); const inp = d.querySelector("input"), er = d.querySelector(".xerr"); setTimeout(() => inp.focus(), 30);
  const done = v => { d.remove(); res(v); };
  const ok = () => { const pw = inp.value; if (pw.length < 4){ er.textContent = E("pw"); return; } if (busy) return; busy = true; d.classList.add("xwait");
    api({op: del ? "del" : "check", id: p.id, pw}).then(() => { busy = false; done(pw); }, e => { busy = false; d.classList.remove("xwait"); er.textContent = E(e); if (e === "gone") setTimeout(() => { done(null); load(); }, 900); }); };
  d.addEventListener("click", ev => { const b = ev.target.closest("[data-q]"); if (ev.target === d || (b && b.dataset.q === "no")) done(null); else if (b) ok(); });
  inp.addEventListener("keydown", ev => { if (ev.key === "Enter"){ ev.preventDefault(); ok(); } });
}); }
function toast(t){ if (!el) return; const n = document.createElement("div"); n.className = "xbtoast"; n.textContent = t; el.appendChild(n); setTimeout(() => n.remove(), 2200); }

function send(){ const f = el.querySelector("form"), er = f.querySelector(".xerr"), v = k => (f.elements[k].value || "").trim();
  const cat = ((f.querySelector("[data-c].on") || {}).dataset || {}).c || "etc", ti = v("ti"), bd = v("bd"), nk = v("nk"), pw = f.elements.pw.value;
  if (ti.length < 2 || bd.length < 2){ er.textContent = E("short"); (ti.length < 2 ? f.elements.ti : f.elements.bd).focus(); return; }
  if (pw.length < 4){ er.textContent = L.pw4; f.elements.pw.focus(); return; }
  if (busy) return; busy = true; er.textContent = ""; const btn = el.querySelector('[data-b="send"]'); btn.disabled = true; btn.textContent = L.sending;
  api({op: edit ? "edit" : "add", id: edit && edit.id, cat, ti, bd, nk, pw, hp: v("hp"), dev: get(IK) || "", tl: LC, v: ver()})
    .then(() => { busy = false; put(NK, nk); const was = !!edit; edit = null; view = "list"; filt = "all"; posts = posts || []; draw(); toast(was ? L.tEdit : L.tAdd); load(); },
          e => { busy = false; btn.disabled = false; btn.textContent = edit ? L.resend : L.send; er.textContent = E(e); }); }

function onClick(ev){
  const t = ev.target; if (t === el){ close(); return; }
  const f = t.closest("[data-f]"); if (f){ filt = f.dataset.f; draw(); return; }
  const c = t.closest("[data-c]"); if (c){ el.querySelectorAll("[data-c]").forEach(x => { const on = x === c; x.classList.toggle("on", on); x.setAttribute("aria-checked", on); }); return; }
  const b = t.closest("[data-b]"); if (!b || b.disabled) return; const a = b.dataset.b;
  if (a === "close" || a === "back") headAct(a);
  else if (a === "reload"){ posts = null; draw(); load(); }
  else if (a === "write"){ if (!URL0){ toast(E("bad")); return; } edit = null; view = "form"; draw(); }
  else if (a === "send") send();
  else if (a === "edit" || a === "del"){ const id = b.closest(".xbc").dataset.id, p = (posts || []).find(q => q.id === id); if (!p) return;
    askPw(p, a === "del").then(pw => { if (pw == null) return;
      if (a === "del"){ posts = posts.filter(q => q.id !== id); draw(); toast(L.tDel); load(); }
      else { edit = Object.assign({}, p, {pw}); view = "form"; draw(); } }); }
}
function onKey(ev){ if (!el) return; if (ev.key === "Escape"){ ev.stopImmediatePropagation(); ev.preventDefault(); const q = el.querySelector(".xbq"); if (q) q.remove(); else if (view === "form"){ view = "list"; edit = null; draw(); } else close(); } }

function open(o){
  if (el) return; o = o || {};
  LC = STR[o.lang] ? o.lang : "en"; L = STR[LC];
  el = document.createElement("div"); el.id = "jcboard"; el.className = "notr" + (o.dark ? " dk" : ""); el.lang = LC;   // notr: the app's label swapper leaves the board alone
  if (o.font) el.style.setProperty("--bf", o.font);
  el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", L.t);
  el.innerHTML = '<div class="xbp"></div>';
  el.addEventListener("click", onClick); TOUCH.forEach(([n, f, o]) => window.addEventListener(n, f, o));
  document.body.appendChild(el); document.documentElement.classList.add("jcbon"); window.addEventListener("keydown", onKey, true);
  view = "list"; edit = null; draw(); load();
}
function headAct(a){ if (a === "close") close(); else if (a === "back"){ view = "list"; edit = null; draw(); } }
/* RYU 2026-11-30 "폰·패드에서 X가 안 먹힘": on touch screens the X (and ←) also answer the finger itself. The lift-off point is checked
   against the button's box (8px slack), so it works even when the browser sends the tap somewhere else; the click that would follow is cancelled. */
let tx = 0, ty = 0, tmv = true;
function onTS(ev){ const t = ev.touches[0]; tmv = ev.touches.length !== 1; if (t){ tx = t.clientX; ty = t.clientY; } }
function onTM(ev){ const t = ev.touches[0]; if (t && (Math.abs(t.clientX - tx) > 10 || Math.abs(t.clientY - ty) > 10)) tmv = true; }
function onTE(ev){ if (tmv || !el || el.querySelector(".xbq")) return; const t = ev.changedTouches[0]; if (!t) return;
  for (const b of el.querySelectorAll(".xbh [data-b]")){ const r = b.getBoundingClientRect();
    if (r.width && t.clientX >= r.left - 8 && t.clientX <= r.right + 8 && t.clientY >= r.top - 8 && t.clientY <= r.bottom + 8){ if (ev.cancelable) ev.preventDefault(); tmv = true; headAct(b.dataset.b); return; } } }
/* v1.54.3 (RYU 2026-12-01 "PC에서 X를 눌러도 안 닫힘, 패드는 됨"): the same check for the mouse. The page is zoomed on PC (html zoom 1.1),
   and a browser can then send the click to the intro under the board instead of to the X. Every mouse click while the board is open is
   checked here first, by its point (as given, and with the page zoom taken out): on the X or ← it acts; outside the board's panel it closes;
   a click that landed outside the board but inside the panel is dropped, so it never reaches the intro underneath. */
function zm(){ const z = parseFloat(getComputedStyle(document.documentElement).zoom); return z > 0 ? z : 1; }
function inBox(r, x, y, s){ return r.width && x >= r.left - s && x <= r.right + s && y >= r.top - s && y <= r.bottom + s; }
function onMC(ev){ if (!el || ev.button) return; const z = zm(), pts = z === 1 ? [[ev.clientX, ev.clientY]] : [[ev.clientX, ev.clientY], [ev.clientX / z, ev.clientY / z]];
  const stop = () => { ev.preventDefault(); ev.stopImmediatePropagation(); };
  if (!el.querySelector(".xbq")) for (const b of el.querySelectorAll(".xbh [data-b]")){ const r = b.getBoundingClientRect();
    if (pts.some(([x, y]) => inBox(r, x, y, 4))){ stop(); headAct(b.dataset.b); return; } }
  if (el.contains(ev.target)) return;   // a normal click inside the board: its own handler does the rest
  stop(); const p = el.querySelector(".xbp"); if (p && !el.querySelector(".xbq") && !pts.some(([x, y]) => inBox(p.getBoundingClientRect(), x, y, 0))) close(); }
const TOUCH = [["touchstart", onTS, {passive: true, capture: true}], ["touchmove", onTM, {passive: true, capture: true}], ["touchend", onTE, {passive: false, capture: true}], ["click", onMC, {capture: true}]];
function close(){ if (!el) return; el.remove(); el = null; document.documentElement.classList.remove("jcbon"); window.removeEventListener("keydown", onKey, true); TOUCH.forEach(([n, f, o]) => window.removeEventListener(n, f, o)); }
window.JC_BOARD = {open, close, isOpen: () => !!el};
})();
