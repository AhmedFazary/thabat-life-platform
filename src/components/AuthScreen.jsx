import React, { useRef, useState } from 'react';
import { Lock, Mail, User, AlertTriangle, Eye, EyeOff } from 'lucide-react';
import {
  isFirebaseConfigured,
  loginWithGoogle,
  registerWithEmail,
  loginWithEmail,
  sendPasswordReset,
} from '../firebase';
import { useLanguage } from '../i18n';

export default function AuthScreen({ onAuthenticated, showToast }) {
  const {t, dir: layoutDir, lang, toggle: toggleLanguage} = useLanguage();
  const [authMode, setAuthMode] = useState('login');
  const [authName, setAuthName] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [confirmationError, setConfirmationError] = useState('');
  const [showConfirmation, setShowConfirmation] = useState(false);
  const confirmationField = useRef(null);
  const [authError, setAuthError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [resetSentTo, setResetSentTo] = useState('');

  if (!isFirebaseConfigured) {
    return (
      <div dir={layoutDir} className="min-h-screen bg-sand-50 flex items-center justify-center p-4 text-ink">
        <div className="w-full max-w-lg rounded-3xl border border-danger-200 bg-card p-7 shadow-xl space-y-5">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-danger-100 text-danger-600">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-ink">{t('setup.title')}</h1>
              <p className="text-xs text-ink-muted">{t('setup.sub')}</p>
            </div>
          </div>

          <p className="text-sm leading-relaxed text-ink">
            {t('setup.p1.before')}
            <code className="rounded bg-sand-100 px-1.5 py-0.5 text-xs font-mono">.env</code>{t('setup.p1.middle')}
            <span className="font-bold">Environment Variables</span>{t('setup.p1.after')}
          </p>

          <div className="rounded-2xl border border-line bg-sand-50 p-4 font-mono text-xs text-ink space-y-1 text-left" dir="ltr">
            <div>VITE_FIREBASE_API_KEY</div>
            <div>VITE_FIREBASE_AUTH_DOMAIN</div>
            <div>VITE_FIREBASE_PROJECT_ID</div>
            <div>VITE_FIREBASE_STORAGE_BUCKET</div>
            <div>VITE_FIREBASE_MESSAGING_SENDER_ID</div>
            <div>VITE_FIREBASE_APP_ID</div>
          </div>

          <div className="rounded-2xl border border-accent-200 bg-accent-50 p-3.5 text-xs text-accent-700 leading-relaxed">
            {t('setup.p2.before')}<strong>Email/Password</strong>{t('setup.p2.and')}<strong>Google</strong>{t('setup.p2.middle')}
            <code className="font-mono font-bold">firestore.rules</code>{t('setup.p2.after')}
          </div>
        </div>
      </div>
    );
  }

  const selectMode = (mode) => {
    if (authMode === mode) return;
    setAuthMode(mode);
    setAuthError('');
    setAuthPassword('');
    setConfirmation('');
    setConfirmationError('');
    setShowPassword(false);
    setShowConfirmation(false);
    setResetSentTo('');
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;
    setAuthError('');
    setConfirmationError('');
    const email = authEmail.trim().toLowerCase();
    if (!email || !authPassword) {
      setAuthError(t('auth.error.missingCredentials'));
      return;
    }
    if (e.currentTarget.elements.email.validity.typeMismatch) {
      setAuthError(t('auth.error.invalidEmail'));
      return;
    }
    if (authMode === 'register') {
      if (!authName.trim()) { setAuthError(t('auth.error.missingName')); return; }
      if (authPassword.length < 6) { setAuthError(t('auth.error.shortPassword')); return; }
      if (confirmation !== authPassword) {
        setConfirmationError(confirmation ? t('auth.error.passwordMismatch') : t('auth.error.confirmRequired'));
        confirmationField.current?.focus();
        return;
      }
    }
    setLoading(true);
    try {
      if (authMode === 'register') {
        const fbUser = await registerWithEmail(authName.trim(), email, authPassword);
        onAuthenticated({
          uid: fbUser.uid,
          name: authName.trim(),
          email,
          provider: 'email',
        });
        setAuthPassword('');
        setConfirmation('');
        showToast(t('auth.toast.accountCreated'));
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
        setAuthError(t('auth.error.wrongCredentials'));
      } else if (msg.includes('email-already-in-use')) {
        setAuthError(t('auth.error.emailInUse'));
      } else if (msg.includes('too-many-requests')) {
        setAuthError(t('auth.error.tooManyRequests'));
      } else {
        setAuthError(t('auth.error.accountFailed'));
      }
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    const email = authEmail.trim().toLowerCase();
    setResetSentTo('');
    if (!email || document.getElementById('auth-email')?.validity.typeMismatch) {
      setAuthError(t('auth.error.emailFirst'));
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
        setAuthError(t('auth.error.tooManyRequests'));
      } else if (code.includes('invalid-email')) {
        setAuthError(t('auth.error.emailInvalid'));
      } else {
        setAuthError(t('auth.error.resetFailed'));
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
        name: user.displayName || user.email?.split('@')[0] || t('onb.defaultName'),
        email: (user.email || '').toLowerCase(),
        provider: 'google',
        photo: user.photoURL || '',
      });
    } catch (err) {
      if (err?.code !== 'auth/popup-closed-by-user') {
        setAuthError(t('auth.error.googleFailed'));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div dir={layoutDir} className="min-h-screen bg-sand-50 flex items-center justify-center p-4 text-ink">
      <div className="w-full max-w-md rounded-3xl border border-line bg-card p-7 shadow-xl">
        <div className="text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-600 text-xl font-extrabold text-white shadow-md">
            {t('brand.glyph')}
          </div>
          <h1 className="text-2xl font-bold text-ink">{t('auth.title')}</h1>
          <p className="mt-1 text-sm text-ink-muted">{t('auth.subtitle')}</p>
          <button type="button" onClick={toggleLanguage} aria-label={t('app.language.switch')} className="mt-3 rounded-xl border border-line bg-card px-3 py-1.5 text-xs font-bold text-primary-800">{lang === 'ar' ? 'English' : 'العربية'}</button>
        </div>

        <div className="mt-6 grid grid-cols-2 rounded-xl bg-sand-100 p-1 text-sm">
          <button
            type="button"
            onClick={() => selectMode('login')}
            disabled={loading}
            aria-pressed={authMode === 'login'}
            className={`rounded-lg py-2 font-semibold ${authMode === 'login' ? 'bg-card text-primary-700 shadow-sm' : 'text-ink-muted'}`}
          >
            {t('auth.login')}
          </button>
          <button
            type="button"
            onClick={() => selectMode('register')}
            disabled={loading}
            aria-pressed={authMode === 'register'}
            className={`rounded-lg py-2 font-semibold ${authMode === 'register' ? 'bg-card text-primary-700 shadow-sm' : 'text-ink-muted'}`}
          >
            {t('auth.register')}
          </button>
        </div>

        <form noValidate onSubmit={handleAuthSubmit} className="mt-5 space-y-3.5">
          {authMode === 'register' && (
            <div>
              <label className="mb-1 block text-xs font-medium text-ink-muted" htmlFor="auth-name">{t('auth.name')}</label>
              <div className="relative">
                <User className="absolute right-3 top-2.5 h-4 w-4 text-ink-muted" />
                <input
                  id="auth-name" name="name" autoComplete="name" required
                  type="text"
                  value={authName}
                  onChange={(e) => setAuthName(e.target.value)}
                  placeholder={t('auth.namePlaceholder')}
                  className="w-full rounded-xl border border-line-strong py-2 pr-9 pl-3 text-sm focus:border-primary-500 focus:outline-none"
                />
              </div>
            </div>
          )}
          <div>
            <label className="mb-1 block text-xs font-medium text-ink-muted" htmlFor="auth-email">{t('auth.email')}</label>
            <div className="relative">
              <Mail className="absolute right-3 top-2.5 h-4 w-4 text-ink-muted" />
              <input
                id="auth-email" name="email" autoComplete="email" required
                dir="ltr"
                type="email"
                value={authEmail}
                onChange={(e) => setAuthEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full rounded-xl border border-line-strong py-2 pr-9 pl-3 text-sm focus:border-primary-500 focus:outline-none"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-ink-muted" htmlFor="auth-password">{t('auth.password')}</label>
            <div className="relative">
              <Lock className="absolute right-3 top-2.5 h-4 w-4 text-ink-muted" />
              <input
                id="auth-password" name="password" required
                type={showPassword ? 'text' : 'password'}
                value={authPassword}
                onChange={(e) => { setAuthPassword(e.target.value); setConfirmationError(''); }}
                placeholder="••••••••"
                autoComplete={authMode === 'register' ? 'new-password' : 'current-password'}
                className="w-full rounded-xl border border-line-strong py-2 pr-9 pl-10 text-sm focus:border-primary-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? t('auth.hidePassword') : t('auth.showPassword')}
                className="absolute left-2 top-2 rounded-lg p-1 text-ink-muted hover:text-ink"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
          {authMode === 'register' && (
            <div>
              <label className="mb-1 block text-xs font-medium text-ink-muted" htmlFor="auth-password-confirmation">{t('auth.passwordConfirm')}</label>
              <div className="relative">
                <Lock className="absolute right-3 top-2.5 h-4 w-4 text-ink-muted" />
                <input
                  ref={confirmationField}
                  id="auth-password-confirmation" name="passwordConfirmation" autoComplete="new-password" required
                  type={showConfirmation ? 'text' : 'password'}
                  value={confirmation}
                  onChange={(e) => { setConfirmation(e.target.value); setConfirmationError(''); }}
                  aria-invalid={Boolean(confirmationError)}
                  aria-describedby={confirmationError ? 'auth-confirmation-error' : undefined}
                  placeholder="••••••••"
                  className={`w-full rounded-xl border py-2 pr-9 pl-10 text-sm focus:outline-none ${confirmationError ? 'border-danger-500 focus:border-danger-600' : 'border-line-strong focus:border-primary-500'}`}
                />
                <button type="button" onClick={() => setShowConfirmation((v) => !v)} aria-label={showConfirmation ? t('auth.hideConfirm') : t('auth.showConfirm')} className="absolute left-2 top-2 rounded-lg p-1 text-ink-muted hover:text-ink">
                  {showConfirmation ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {confirmationError && <p id="auth-confirmation-error" role="alert" className="mt-1.5 text-xs font-semibold text-danger-700">{confirmationError}</p>}
            </div>
          )}
          {authMode === 'login' && (
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={handleForgotPassword}
                disabled={loading}
                className="text-xs font-semibold text-primary-700 hover:underline disabled:opacity-60"
              >
                {t('auth.forgot')}
              </button>

            </div>
          )}
          {resetSentTo && (
            <p role="status" className="rounded-xl bg-primary-50 px-3 py-2 text-xs leading-relaxed text-primary-800">
              {t('auth.reset.before')} <bdi dir="ltr">{resetSentTo}</bdi> {t('auth.reset.after')}
            </p>
          )}
          {authError && <p role="alert" className="rounded-xl bg-danger-50 px-3 py-2 text-xs text-danger-600">{authError}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-primary-600 py-2.5 text-sm font-bold text-white hover:bg-primary-500 shadow-sm disabled:opacity-60"
          >
            {loading ? t('auth.working') : authMode === 'login' ? t('auth.signIn') : t('auth.createAccount')}
          </button>
        </form>

        <div className="my-4 flex items-center gap-3 text-xs text-ink-muted">
          <div className="h-px flex-1 bg-sand-200" />
          <span>{t('auth.or')}</span>
          <div className="h-px flex-1 bg-sand-200" />
        </div>

        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={loading}
          className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-line-strong bg-white py-2.5 text-sm font-semibold text-ink hover:border-primary-500 disabled:opacity-60"
        >
          <img src="/brand/google-g.png" width={18} height={18} alt="" className="h-[18px] w-[18px] shrink-0 object-contain" />
          <span>{t('auth.google')}</span>
        </button>
      </div>
    </div>
  );
}
