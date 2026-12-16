# دليل نشر منصة «ثبات» وتشغيل المزامنة السحابية بأمان

## 1) إعداد Firebase (ضروري لعمل تسجيل الدخول والمزامنة)
1. افتح [Firebase Console](https://console.firebase.google.com) وأنشئ مشروعاً جديداً.
2. من **Authentication → Sign-in method** فعّل:
   - **Email/Password**
   - **Google** (بدون أي صلاحيات إضافية — صلاحية Google Calendar تُطلب لاحقاً عند الضغط على "اربط تقويم Google" داخل التطبيق فقط).
3. من **Firestore Database** أنشئ قاعدة البيانات ثم افتح تبويب **Rules** والصق محتوى ملف `firestore.rules`:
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
   واضغط **Publish** (ممنوع تركها في Test Mode).
4. من **Project Settings → Your apps → Web app** انسخ المفاتيح الستة (`VITE_FIREBASE_*`).

## 2) التشغيل محلياً
انسخ `.env.example` إلى `.env` وضع مفاتيح Firebase ثم:
```bash
npm install
npm run dev
```

## 3) النشر على Vercel
1. ارفع التحديثات إلى GitHub عبر:
   ```bash
   git add .
   git commit -m "Production security fixes and modular tabs"
   git push
   ```
2. في **Vercel → Settings → Environment Variables** أضف مفاتيح `VITE_FIREBASE_*` الستة ثم اعمل **Redeploy**.
