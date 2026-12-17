import React, { useState } from 'react';
import { Lock, Mail, User, ShieldCheck, AlertTriangle, Eye, EyeOff } from 'lucide-react';
import {
  isFirebaseConfigured,
  loginWithGoogle,
  registerWithEmail,
  loginWithEmail,
  sendPasswordReset,
} from '../firebase';

export default function AuthScreen({ onAuthenticated, showToast }) {
  const [authMode, setAuthMode] = useState('login');
  const [authName, setAuthName] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [resetSentTo, setResetSentTo] = useState('');

  if (!isFirebaseConfigured) {
    return (
      <div dir="rtl" className="min-h-screen bg-slate-50 flex items-center justify-center p-4 text-slate-900">
        <div className="w-full max-w-lg rounded-3xl border border-rose-200 bg-white p-7 shadow-xl space-y-5">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-rose-100 text-rose-600">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900">الإعداد ناقص — Firebase غير مُفعّل</h1>
              <p className="text-xs text-slate-500">تم إيقاف تسجيل الدخول مؤقتاً لحماية بياناتك</p>
            </div>
          </div>

          <p className="text-sm leading-relaxed text-slate-700">
            لأسباب أمنية، لا يعمل التطبيق بنظام تسجيل دخول محلي أو وهمي. لتشغيل الحسابات والمزامنة الحقيقية، أضف مفاتيح مشروعك في{' '}
            <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs font-mono">.env</code> محلياً أو في{' '}
            <span className="font-bold">Environment Variables</span> على Vercel:
          </p>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 font-mono text-xs text-slate-700 space-y-1 text-left" dir="ltr">
            <div>VITE_FIREBASE_API_KEY</div>
            <div>VITE_FIREBASE_AUTH_DOMAIN</div>
            <div>VITE_FIREBASE_PROJECT_ID</div>
            <div>VITE_FIREBASE_STORAGE_BUCKET</div>
            <div>VITE_FIREBASE_MESSAGING_SENDER_ID</div>
            <div>VITE_FIREBASE_APP_ID</div>
          </div>

          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900 leading-relaxed">
            تأكد أيضاً من تفعيل <strong>Email/Password</strong> و<strong>Google</strong> في Firebase Authentication، وتطبيق قواعد الأمان الموجودة في ملف{' '}
            <code className="font-mono font-bold">firestore.rules</code> داخل Firestore.
          </div>
        </div>
      </div>
    );
  }

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    const email = authEmail.trim().toLowerCase();
    if (!email || !authPassword) {
      setAuthError('من فضلك أدخل البريد الإلكتروني وكلمة المرور');
      return;
    }
    setLoading(true);
    try {
      if (authMode === 'register') {
        if (!authName.trim()) {
          setAuthError('من فضلك أدخل اسمك');
          setLoading(false);
          return;
        }
        if (authPassword.length < 6) {
          setAuthError('كلمة المرور يجب أن تكون 6 أحرف على الأقل');
          setLoading(false);
          return;
        }
        const fbUser = await registerWithEmail(authName.trim(), email, authPassword);
        onAuthenticated({
          uid: fbUser.uid,
          name: authName.trim(),
          email,
          provider: 'email',
        });
        setAuthPassword('');
        showToast('تم إنشاء حسابك وتأمينه بنجاح');
      } else {
        const fbUser = await loginWithEmail(email, authPassword);
        onAuthenticated({
          uid: fbUser.uid,
          name: fbUser.displayName || email.split('@')[0],
          email,
          provider: 'email',
        });
        setAuthPassword('');
      }
    } catch (err) {
      const msg = err?.code || err?.message || '';
      if (msg.includes('wrong-password') || msg.includes('invalid-credential') || msg.includes('user-not-found')) {
        setAuthError('البريد الإلكتروني أو كلمة المرور غير صحيحة');
      } else if (msg.includes('email-already-in-use')) {
        setAuthError('هذا البريد الإلكتروني مسجل بالفعل');
      } else if (msg.includes('too-many-requests')) {
        setAuthError('تم حظر المحاولات مؤقتاً لكثرة المحاولات الخاطئة، انتظر قليلاً');
      } else {
        setAuthError('تعذر إتمام تسجيل الدخول. تأكد من اتصالك وإعدادات Firebase');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    const email = authEmail.trim().toLowerCase();
    if (!email || !email.includes('@')) {
      setAuthError('اكتب بريدك الإلكتروني فوق الأول، وبعدها اضغط "نسيت كلمة السر"');
      return;
    }
    setAuthError('');
    setLoading(true);
    try {
      await sendPasswordReset(email);
      setResetSentTo(email);
    } catch (err) {
      const code = err?.code || '';
      if (code.includes('too-many-requests')) {
        setAuthError('محاولات كتير في وقت قصير. استنى شوية وجرب تاني.');
      } else if (code.includes('invalid-email')) {
        setAuthError('البريد الإلكتروني مش صحيح.');
      } else {
        setAuthError('تعذر إرسال رسالة استعادة كلمة السر. تأكد من الاتصال وجرب تاني.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setAuthError('');
    setLoading(true);
    try {
      const { user } = await loginWithGoogle();
      onAuthenticated({
        uid: user.uid,
        name: user.displayName || user.email?.split('@')[0] || 'مستخدم',
        email: (user.email || '').toLowerCase(),
        provider: 'google',
        photo: user.photoURL || '',
      });
    } catch (err) {
      if (err?.code !== 'auth/popup-closed-by-user') {
        setAuthError('تعذر تسجيل الدخول عبر Google. تأكد من تفعيل Google في Firebase Authentication');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div dir="rtl" className="min-h-screen bg-slate-50 flex items-center justify-center p-4 text-slate-900">
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-7 shadow-xl">
        <div className="text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-600 text-xl font-extrabold text-white shadow-md">
            م
          </div>
          <h1 className="text-2xl font-bold text-slate-900">مَسار — منصة حياتي</h1>
          <p className="mt-1 text-sm text-slate-500">سجل دخولك لحفظ ومزامنة بياناتك بأمان بين أجهزتك</p>
        </div>

        <div className="mt-6 grid grid-cols-2 rounded-xl bg-slate-100 p-1 text-sm">
          <button
            type="button"
            onClick={() => { setAuthMode('login'); setAuthError(''); }}
            className={`rounded-lg py-2 font-semibold ${authMode === 'login' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-500'}`}
          >
            تسجيل الدخول
          </button>
          <button
            type="button"
            onClick={() => { setAuthMode('register'); setAuthError(''); }}
            className={`rounded-lg py-2 font-semibold ${authMode === 'register' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-500'}`}
          >
            حساب جديد
          </button>
        </div>

        <form onSubmit={handleAuthSubmit} className="mt-5 space-y-3.5">
          {authMode === 'register' && (
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">الاسم</label>
              <div className="relative">
                <User className="absolute right-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={authName}
                  onChange={(e) => setAuthName(e.target.value)}
                  placeholder="الاسم..."
                  className="w-full rounded-xl border border-slate-300 py-2 pr-9 pl-3 text-sm focus:border-emerald-500 focus:outline-none"
                />
              </div>
            </div>
          )}
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">البريد الإلكتروني</label>
            <div className="relative">
              <Mail className="absolute right-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="email"
                value={authEmail}
                onChange={(e) => setAuthEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full rounded-xl border border-slate-300 py-2 pr-9 pl-3 text-sm focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">كلمة المرور</label>
            <div className="relative">
              <Lock className="absolute right-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={authPassword}
                onChange={(e) => setAuthPassword(e.target.value)}
                placeholder="••••••••"
                autoComplete={authMode === 'register' ? 'new-password' : 'current-password'}
                className="w-full rounded-xl border border-slate-300 py-2 pr-9 pl-10 text-sm focus:border-emerald-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'إخفاء كلمة السر' : 'إظهار كلمة السر'}
                className="absolute left-2 top-2 rounded-lg p-1 text-slate-400 hover:text-slate-700"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
          {authMode === 'login' && (
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={handleForgotPassword}
                disabled={loading}
                className="text-xs font-semibold text-emerald-700 hover:underline disabled:opacity-60"
              >
                نسيت كلمة السر؟
              </button>
              {resetSentTo && <span className="text-[11px] text-slate-500">اتبعت لـ {resetSentTo}</span>}
            </div>
          )}
          {resetSentTo && (
            <p className="rounded-xl bg-emerald-50 px-3 py-2 text-xs leading-relaxed text-emerald-800">
              بعتنالك رسالة على {resetSentTo} فيها لينك تحدّد منه كلمة سر جديدة. اللينك بيشتغل مرة واحدة، ومفيش كلمة سر بتتبعت في الرسالة نفسها.
            </p>
          )}
          {authError && <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs text-rose-600">{authError}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-emerald-600 py-2.5 text-sm font-bold text-white hover:bg-emerald-500 shadow-sm disabled:opacity-60"
          >
            {loading ? 'جاري التنفيذ...' : authMode === 'login' ? 'دخول' : 'إنشاء حساب'}
          </button>
        </form>

        <div className="my-4 flex items-center gap-3 text-xs text-slate-400">
          <div className="h-px flex-1 bg-slate-200" />
          <span>أو</span>
          <div className="h-px flex-1 bg-slate-200" />
        </div>

        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={loading}
          className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-slate-300 bg-slate-50 py-2.5 text-sm font-bold text-slate-800 hover:border-emerald-500 disabled:opacity-60"
        >
          <ShieldCheck className="h-4 w-4 text-sky-600" />
          <span>الدخول بحساب Google</span>
        </button>
      </div>
    </div>
  );
}
