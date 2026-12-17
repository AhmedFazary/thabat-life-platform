import React, { useState } from 'react';
import { Lock, Mail, User, ShieldCheck, Eye, EyeOff } from 'lucide-react';
import {
  loginWithGoogle,
  registerWithEmail,
  loginWithEmail,
  resetPasswordByEmail,
} from '../firebase';

export default function AuthScreen({ onAuthenticated, showToast }) {
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'register' | 'forgot'
  const [authName, setAuthName] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authSuccess, setAuthSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthSuccess('');
    const email = authEmail.trim().toLowerCase();

    if (authMode === 'forgot') {
      if (!email) {
        setAuthError('من فضلك أدخل بريدك الإلكتروني أولاً');
        return;
      }
      setLoading(true);
      try {
        await resetPasswordByEmail(email);
        setAuthSuccess('تم إرسال رابط تغيير كلمة السر إلى بريدك الإلكتروني (يعمل مرة واحدة فقط). تحقق من البريد الوارد أو الرسائل غير المرغوبة.');
      } catch (err) {
        const msg = err?.code || '';
        if (msg.includes('invalid-email')) {
          setAuthError('البريد الإلكتروني غير صحيح');
        } else {
          setAuthError('تعذر إرسال الرابط حالياً. تأكد من صحة البريد الإلكتروني وحاول مرة أخرى.');
        }
      } finally {
        setLoading(false);
      }
      return;
    }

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
          photoURL: fbUser.photoURL || '',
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
          photoURL: fbUser.photoURL || '',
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
        setAuthError('تعذر إتمام تسجيل الدخول. تأكد من اتصالك بالإنترنت');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setAuthError('');
    setAuthSuccess('');
    setLoading(true);
    try {
      const { user } = await loginWithGoogle();
      onAuthenticated({
        uid: user.uid,
        name: user.displayName || user.email?.split('@')[0] || 'مستخدم',
        email: (user.email || '').toLowerCase(),
        photoURL: user.photoURL || '',
        provider: 'google',
      });
    } catch (err) {
      if (err?.code !== 'auth/popup-closed-by-user') {
        setAuthError('تعذر تسجيل الدخول عبر Google. تأكد من تفعيل Google في Firebase Authentication.');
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
            مَ
          </div>
          <h1 className="text-2xl font-bold text-slate-900">مَسار — منصة حياتي</h1>
          <p className="mt-1 text-sm text-slate-500">سجل دخولك لحفظ ومزامنة بياناتك بأمان بين أجهزتك</p>
        </div>

        {authMode !== 'forgot' && (
          <div className="mt-6 grid grid-cols-2 rounded-xl bg-slate-100 p-1 text-sm">
            <button
              type="button"
              onClick={() => { setAuthMode('login'); setAuthError(''); setAuthSuccess(''); }}
              className={`rounded-lg py-2 font-semibold ${authMode === 'login' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-500'}`}
            >
              تسجيل الدخول
            </button>
            <button
              type="button"
              onClick={() => { setAuthMode('register'); setAuthError(''); setAuthSuccess(''); }}
              className={`rounded-lg py-2 font-semibold ${authMode === 'register' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-500'}`}
            >
              حساب جديد
            </button>
          </div>
        )}

        <form onSubmit={handleAuthSubmit} className="mt-5 space-y-3.5">
          {authMode === 'forgot' && (
            <div className="rounded-xl bg-sky-50 border border-sky-200 px-3 py-2 text-xs text-sky-900">
              اكتب بريدك الإلكتروني وهنبعتلك رابط آمن يعمل مرة واحدة لتحديد كلمة سر جديدة.
            </div>
          )}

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

          {authMode !== 'forgot' && (
            <div>
              <div className="mb-1 flex items-center justify-between">
                <label className="text-xs font-medium text-slate-600">كلمة المرور</label>
                {authMode === 'login' && (
                  <button
                    type="button"
                    onClick={() => { setAuthMode('forgot'); setAuthError(''); setAuthSuccess(''); }}
                    className="text-xs font-medium text-emerald-600 hover:underline"
                  >
                    نسيت كلمة السر؟
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock className="absolute right-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-slate-300 py-2 pr-9 pl-10 text-sm focus:border-emerald-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
                  className="absolute left-3 top-2.5 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
          )}

          {authError && <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs text-rose-600">{authError}</p>}
          {authSuccess && <p className="rounded-xl bg-emerald-50 px-3 py-2 text-xs text-emerald-700 leading-relaxed">{authSuccess}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-emerald-600 py-2.5 text-sm font-bold text-white hover:bg-emerald-500 shadow-sm disabled:opacity-60"
          >
            {loading
              ? 'جاري التنفيذ...'
              : authMode === 'forgot'
              ? 'إرسال رابط إعادة التعيين'
              : authMode === 'login'
              ? 'دخول'
              : 'إنشاء حساب'}
          </button>

          {authMode === 'forgot' && (
            <button
              type="button"
              onClick={() => { setAuthMode('login'); setAuthError(''); setAuthSuccess(''); }}
              className="w-full rounded-xl border border-slate-200 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
            >
              رجوع لتسجيل الدخول
            </button>
          )}
        </form>

        {authMode !== 'forgot' && (
          <>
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
          </>
        )}
      </div>
    </div>
  );
}
