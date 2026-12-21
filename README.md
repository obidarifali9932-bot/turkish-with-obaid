# تعلم التركية مع عبيد

رابط التطبيق: https://obidarifali9932-bot.github.io/turkish-with-obaid/

## تثبيت التطبيق على الأجهزة
- **آيفون وآيباد (Safari):** افتح الرابط ← زر المشاركة ← «إضافة إلى الشاشة الرئيسية» ← «إضافة».
- **أندرويد (Chrome):** افتح الرابط ← ⋮ ← «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية» ← «تثبيت».
- **كمبيوتر (Chrome أو Edge):** افتح الرابط ← أيقونة التثبيت في آخر شريط العنوان ← «تثبيت».
- **ماك (Safari):** ملف ← «إضافة إلى Dock».

نفس الشرح موجود داخل التطبيق في صفحة «ثبّت التطبيق».

# تشغيل الذكاء مجاناً للجميع

## 1) مفتاح Gemini (مجاني)
1. افتح aistudio.google.com وسجّل بحساب Google.
2. اضغط **Get API key** ← **Create API key**.
3. انسخ المفتاح واحفظه عندك. **لا ترسله لأحد ولا تكتبه في المحادثة.**

## 2) خادم Cloudflare (مجاني)
1. سجّل في dash.cloudflare.com (الخطة المجانية).
2. **Workers & Pages** ← **Create** ← **Create Worker** ← سمّه `obaid-ai` ← **Deploy**.
3. اضغط **Edit code**، احذف الكود الموجود، والصق محتوى ملف `worker/worker.js` كاملاً، ثم **Deploy**.
4. ارجع للـ Worker ← **Settings** ← **Variables and Secrets** ← **Add**:
   - النوع **Secret**، الاسم `GEMINI_KEY`، القيمة: مفتاحك.
   - النوع **Text**، الاسم `ALLOWED_ORIGIN`، القيمة: رابط التطبيق من الخطوة 3 (هنا: `https://obidarifali9932-bot.github.io`) بدون / في الآخر. لين ما يجهز الرابط اكتب `*` مؤقتاً.
5. انسخ رابط الـ Worker (ينتهي بـ `.workers.dev`). افتحه في المتصفح: لازم يظهر `"key":true`.

## 3) رفع التطبيق (Cloudflare Pages مجاناً)
1. أرسل رابط الـ Worker لعبيد/Claude عشان يحطه في `config.js` ويعطيك ملف `obaid-web.zip` محدّث.
   (أو افتح `config.js` بنفسك وحط الرابط: `window.OBAID_AI = "https://obaid-ai.xxxx.workers.dev";`)
2. **Workers & Pages** ← **Create** ← تبويب **Pages** ← **Upload assets**.
3. سمّ المشروع مثلاً `turkish-obaid` ← ارفع ملف `obaid-web.zip` ← **Deploy**.
4. الرابط بيكون مثل `https://turkish-obaid.pages.dev` — هذا رابط التطبيق للجميع.
5. ارجع للـ Worker وحط هذا الرابط في `ALLOWED_ORIGIN`.

## ملاحظات
- إذا خلص الحد اليومي المجاني، يرجع التطبيق للمكتبة الجاهزة تلقائياً ويشتغل عادي.
- كل مستخدم محدود بـ 15 طلب ذكاء بالدقيقة لحماية حصتك.
- التقدّم يتحفظ في جهاز كل مستخدم.

## 4) حسابات المتعلمين بالإيميل (Firebase مجاناً)
عشان كل متعلم يسجّل بإيميله ويرجع لتقدّمه من أي جهاز:
1. افتح console.firebase.google.com (سجّل بإيميل البرمجة) ← **Create a project** ← سمّه `turkish-obaid` ← عطّل Google Analytics ← **Create**.
2. من القائمة: **Build** ← **Authentication** ← **Get started** ← اختر **Email/Password** ← فعّل أول خيار ← **Save**.
3. في **Authentication** ← **Settings** ← **Authorized domains** ← **Add domain** ← اكتب `obidarifali9932-bot.github.io`.
4. **Build** ← **Firestore Database** ← **Create database** ← اختر أقرب موقع (مثل `eur3`) ← **Start in production mode**.
5. في Firestore ← تبويب **Rules** ← احذف الموجود والصق هذا ← **Publish**:
```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{uid} {
      allow read, write: if request.auth != null && request.auth.uid == uid;
    }
  }
}
```
6. ارجع للصفحة الرئيسية للمشروع ← اضغط أيقونة الويب `</>` ← سمّه `web` ← **Register app**.
7. بيطلع لك كود فيه `const firebaseConfig = { apiKey: ..., authDomain: ..., projectId: ..., ... }` ← انسخه وأرسله (هذا مو سرّي، عادي يكون في التطبيق).
