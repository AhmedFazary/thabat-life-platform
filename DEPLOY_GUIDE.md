# دليل تشغيل ونشر منصة «ثبات» أونلاين (مجاناً)

تم تجهيز المشروع بالربط الكامل مع **Firebase** (لتسجيل الدخول المباشر بحساب Google ومزامنة البيانات سحابياً على كل الأجهزة) + قراءة أحداث اليوم من **Google Calendar** + جاهز للنشر على **Vercel** أو **Firebase Hosting**.

## الخطوة 1: تجهيز قاعدة البيانات وتسجيل الدخول (Firebase - مجاني)
1. ادخل على [Firebase Console](https://console.firebase.google.com/) واضغط **Add project**.
2. من القائمة الجانبية ادخل على **Authentication** -> **Sign-in method** وفعّل:
   - **Google** (عشان يفتح نافذة جوجل بضغطة زر على أي موبايل)
   - **Email/Password**
3. ادخل على **Firestore Database** واضغط **Create database** (ابدأ بـ Production mode واجعل القاعدة: `allow read, write: if request.auth != null && request.auth.uid == userId;`).
4. (اختياري) لتفعيل قراءة أحداث اليوم من **Google Calendar**: من [Google Cloud Console](https://console.cloud.google.com/) لنفس المشروع، فعّل **Google Calendar API**.
5. من **Project Settings** -> **Your apps** -> أنشئ Web App وانسخ الـ 6 قيم في ملف `.env` (انسخ `.env.example` إلى `.env`).

## الخطوة 2: نشر الموقع على استضافة مجانية (Vercel)
1. ارفع مجلد المشروع على **GitHub** (أو اسحب المجلد على موقع [Vercel](https://vercel.com)).
2. في إعدادات المشروع على Vercel، أضف متغيرات البيئة (Environment Variables) من ملف `.env`.
3. اضغط **Deploy** — خلال دقيقة هيكون عندك رابط حقيقي (`https://your-site.vercel.app`) تقدر تفتحه من أي تليفون!
4. انسخ رابط موقعك من Vercel وأضفه في Firebase داخل:
   **Authentication** -> **Settings** -> **Authorized domains**.
