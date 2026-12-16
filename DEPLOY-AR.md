# نشر ثبات — خطوة بخطوة

## 1) Firebase (مرة واحدة)
1. افتح console.firebase.google.com واعمل مشروع جديد.
2. Authentication → Get started → Sign-in method: فعّل Email/Password و Google.
3. Authentication → Settings → Authorized domains: بعد النشر ضيف دومين Vercel بتاعك (مثلاً thabat.vercel.app). من غيره زرار جوجل مش هيشتغل.
4. Firestore Database → Create database → Production mode → اختار أقرب Region (europe-west).
5. Firestore → Rules → امسح اللي موجود والصق محتوى firestore.rules → Publish.
6. Project settings → General → Your apps → Web app → انسخ قيم firebaseConfig.

## 2) المتغيرات
محلياً: انسخ .env.example لـ .env وحط القيم الستة.

على Vercel → Settings → Environment Variables، ضيف نفس الستة:
VITE_FIREBASE_API_KEY
VITE_FIREBASE_AUTH_DOMAIN
VITE_FIREBASE_PROJECT_ID
VITE_FIREBASE_STORAGE_BUCKET
VITE_FIREBASE_MESSAGING_SENDER_ID
VITE_FIREBASE_APP_ID

## 3) النشر على Vercel
- New Project → اختار الريبو.
- Framework: Vite | Build Command: npm run build | Output Directory: dist.
- ضيف المتغيرات → Deploy.

## 4) اختبار بعد النشر (مهم)
1. سجّل حساب جديد بإيميل حقيقي.
2. سجّل خروج، وادخل تاني من متصفح مختلف أو من الموبايل: لازم تلاقي بياناتك زي ما هي. لو لقيت شاشة فاضية، يبقى Firestore rules أو المتغيرات فيها مشكلة.
3. جرّب "نسيت كلمة المرور؟" واستقبل الإيميل.
4. اعمل حساب تاني وتأكد إنك مش شايف بيانات الحساب الأول.
5. جرّب على موبايل حقيقي — التصميم اتبني على شاشة كبيرة.

## 5) قبل ما تنزل للناس
- سياسة خصوصية وصفحة شروط استخدام. انت بتجمع عادات ومزاج ومصاريف ناس، ودي بيانات حساسة.
- صفحة حذف الحساب والبيانات (مطلوبة في مراجعة جوجل لاحقاً).
- اكتب بوضوح إن البيانات متخزنة على Firebase، ومين يقدر يشوفها.
- فعّل App Check في Firebase بعد ما تستقر، عشان محدش يستخدم مفاتيحك من موقع تاني.
- راقب الاستخدام في Firebase Console — الخطة المجانية ليها حدود.

## 6) نصيحة أخيرة
منتج العادات بيكسب أو يخسر في حلقة واحدة: تدخل، تعلّم عادة، تخرج، في 5 ثواني. أول ما تبقى 9 تابات، الحلقة دي بتضيع. ابدأ بتاب واحد ممتاز، والباقي يتشال لنسخة تانية.
