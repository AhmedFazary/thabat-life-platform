import React, { useEffect, useRef, useState } from 'react';
import { Bell, Camera, CalendarPlus, Eye, EyeOff, ShieldCheck, Smartphone, Share, X } from 'lucide-react';
import { updateUserAccount, requestPasswordChangeWithEmailConfirmation } from '../firebase';
import { subscribeInstallState, promptInstall, isIOS } from '../lib/pwa';
import { AVATAR, shrinkImage, canAddImage, formatBytes } from '../lib/images';
import { downloadReminderIcs, pushKey, supportsPush, REMINDER_HOUR } from '../lib/reminder';
import Avatar from './Avatar';
import { useLanguage } from '../i18n';

// ستايل واحد لكل الحقول في الشاشة: نفس الخط، نفس الحواف، نفس المسافات
const FIELD =
  'w-full rounded-2xl border border-line bg-card px-4 py-3 text-[15px] text-ink outline-none transition placeholder:text-ink-muted focus:border-primary-500 focus:ring-2 focus:ring-primary-100';
const LABEL = 'mb-1.5 block text-[13px] font-medium text-ink-muted';
const PRIMARY =
  'w-full rounded-2xl bg-primary-600 py-3 text-[15px] font-bold text-white transition disabled:opacity-50';
// الأزرار الثانوية نص أخضر من غير صندوق، عشان ماتتلخبطش مع الحقول
const SECONDARY =
  'w-full rounded-2xl border border-primary-600 bg-primary-50 py-3 text-[15px] font-bold text-primary-700 transition hover:bg-primary-100 disabled:border-line disabled:bg-sand-100 disabled:text-ink-muted';
const SECTION_TITLE = 'text-[15px] font-bold text-ink';
const SECTION_TEXT = 'mt-1 text-[13px] leading-relaxed text-ink-muted';

export default function ProfileModal({
  open,
  onClose,
  session,
  setSession,
  data,
  setData,
  playSuccessSound,
  showToast,
}) {
  const { t } = useLanguage();
  const [editName, setEditName] = useState(session?.name || '');
  const [editBio, setEditBio] = useState(data.profile?.bio || '');
  const [editEmail, setEditEmail] = useState(session?.email || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [pwBusy, setPwBusy] = useState(false);
  const [pwNotice, setPwNotice] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [install, setInstall] = useState({ canInstall: false, installed: false });
  const [installNote, setInstallNote] = useState('');
  const cardRef = useRef(null);
  const restoreFocusRef = useRef(null);

  useEffect(() => subscribeInstallState(setInstall), []);

  // إغلاق بمفتاح Escape
  useEffect(() => {
    if (!open) return undefined;
    restoreFocusRef.current = document.activeElement;
    const onKey = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    const id = setTimeout(() => cardRef.current?.focus(), 30);
    return () => {
      window.removeEventListener('keydown', onKey);
      clearTimeout(id);
      const back = restoreFocusRef.current;
      if (back && typeof back.focus === 'function') back.focus();
    };
  }, [open, onClose]);

  // الظل السفلي بيظهر بس لما المحتوى يطول ويعوز تمرير
  const scrollRef = useRef(null);
  const [scrollable, setScrollable] = useState(false);
  useEffect(() => {
    if (!open) return undefined;
    const el = scrollRef.current;
    if (!el) return undefined;
    const check = () => setScrollable(el.scrollHeight - el.clientHeight > 4);
    check();
    const later = setTimeout(check, 350);
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(check) : null;
    if (ro) ro.observe(el);
    el.addEventListener('scroll', check, { passive: true });
    window.addEventListener('resize', check);
    return () => {
      clearTimeout(later);
      if (ro) ro.disconnect();
      el.removeEventListener('scroll', check);
      window.removeEventListener('resize', check);
    };
  }, [open]);

  if (!open) return null;

  const ios = isIOS();
  const showInstall = !install.installed && (install.canInstall || ios);
  const avatar = data.profile?.avatar || session?.photo || '';

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    try {
      const result = await shrinkImage(file, AVATAR);
      if (!canAddImage(data, result.bytes)) {
        setError(t('profile.error.imageBudget', { size: formatBytes(result.bytes) }));
        return;
      }
      setData((prev) => ({ ...prev, profile: { ...(prev.profile || {}), avatar: result.dataUrl } }));
      showToast(t('profile.toast.imageReady', { size: formatBytes(result.bytes) }));
    } catch {
      setError(t('profile.error.imageRead'));
    }
  };

  const saveProfile = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    const newName = editName.trim() || session.name;
    const newEmail = editEmail.trim().toLowerCase() || session.email;
    try {
      await updateUserAccount({
        name: newName,
        email: newEmail !== session.email ? newEmail : undefined,
      });
      setSession((prev) => ({ ...prev, name: newName }));
      setData((prev) => ({ ...prev, profile: { ...(prev.profile || {}), bio: editBio.trim() } }));
      onClose();
      playSuccessSound();
      showToast(
        newEmail !== session.email
          ? t('profile.toast.savedEmail')
          : t('profile.toast.saved')
      );
    } catch (err) {
      if (err?.code === 'auth/requires-recent-login') {
        setError(t('profile.error.reauth'));
      } else {
        setError(t('profile.error.update'));
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 p-4 backdrop-blur-sm sm:p-6"
      data-testid="profile-overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={cardRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={t('profile.title')}
        data-testid="profile-sheet"
        className="flex max-h-[85vh] w-full max-w-md flex-col overflow-hidden rounded-[28px] bg-card font-sans shadow-2xl outline-none sm:max-h-[88vh]"
      >

        <div className="flex items-start gap-3 px-5 pb-1 pt-3">
          <button
            type="button"
            onClick={onClose}
            aria-label={t('profile.close')}
            data-testid="profile-close"
            className="hit rounded-full text-ink-muted transition hover:bg-sand-100 hover:text-ink"
          >
            <X className="h-5 w-5" />
          </button>
          <div className="min-w-0 flex-1 text-right">
            <h3 className="text-[17px] font-bold text-ink">{t('profile.title')}</h3>
            <p className="mt-0.5 truncate text-[13px] text-ink-muted">{session?.email}</p>
          </div>
        </div>

        <div className="relative">
          <div className="max-h-[calc(85vh-4rem)] overflow-y-auto px-5 pb-14 pt-4 sm:max-h-[calc(88vh-4rem)]" ref={scrollRef} data-testid="profile-scroll">
          <form onSubmit={saveProfile} className="space-y-4">
            <div className="flex items-center gap-4">
              <label htmlFor="profile-avatar-upload" className="relative cursor-pointer">
                <span className="sr-only">{t('profile.photo')}</span>
                <Avatar src={avatar} name={session?.name} size={64} rounded="rounded-full" testId="profile-avatar" />
                <span className="absolute -bottom-1 -left-1 rounded-full bg-ink p-1.5 text-white">
                  <Camera className="h-3 w-3" />
                </span>
                <input id="profile-avatar-upload" name="avatar" type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
              </label>
              <div className="min-w-0 text-[13px] leading-relaxed text-ink-muted">
                {t('profile.photoHint1')}
                <br />
                {t('profile.photoHint2')}
              </div>
            </div>

            <div>
              <label className={LABEL} htmlFor="profile-name">{t('profile.name')}</label>
              <input
                id="profile-name" name="name" autoComplete="name"
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className={FIELD}
              />
            </div>

            <div>
              <label className={LABEL} htmlFor="profile-bio">{t('profile.bio')}</label>
              <textarea
                id="profile-bio" name="bio"
                rows={2}
                value={editBio}
                onChange={(e) => setEditBio(e.target.value)}
                placeholder={t('profile.bioPlaceholder')}
                className={FIELD}
              />
            </div>

            <div>
              <label className={LABEL} htmlFor="profile-email">{t('profile.email')}</label>
              <input
                id="profile-email" name="email" autoComplete="email"
                type="email"
                value={editEmail}
                onChange={(e) => setEditEmail(e.target.value)}
                className={FIELD}
              />
            </div>

            {error && <p className="text-[13px] leading-relaxed text-danger-600">{error}</p>}

            <button type="submit" disabled={saving} className={PRIMARY}>
              {saving ? t('profile.saving') : t('profile.save')}
            </button>
          </form>

          <div className="my-6 h-px bg-sand-100" />

          <div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-primary-600" />
              <h4 className={SECTION_TITLE}>{t('profile.pw.title')}</h4>
            </div>
            <p className={SECTION_TEXT}>
              {t('profile.pw.intro')}
            </p>
            <div className="relative mt-3">
              <label htmlFor="profile-current-password" className="sr-only">{t('profile.pw.current')}</label>
              <input id="profile-current-password" name="currentPassword"
                type={showCurrent ? 'text' : 'password'}
                value={currentPassword}
                onChange={(e) => { setCurrentPassword(e.target.value); setPwNotice(''); }}
                placeholder={t('profile.pw.current')}
                autoComplete="current-password"
                className={`${FIELD} pl-12`}
              />
              <button
                type="button"
                onClick={() => setShowCurrent((v) => !v)}
                aria-label={showCurrent ? t('profile.pw.hide') : t('profile.pw.show')}
                className="hit absolute left-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-ink-muted transition hover:text-ink"
              >
                {showCurrent ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {!currentPassword && (
              <p className="mt-2 text-[12px] text-ink-muted" data-testid="pw-hint">
                {t('profile.pw.hint')}
              </p>
            )}
            <button
              type="button"
              disabled={pwBusy || !currentPassword}
              onClick={async () => {
                setError('');
                setPwNotice('');
                setPwBusy(true);
                try {
                  const sentTo = await requestPasswordChangeWithEmailConfirmation(currentPassword);
                  setCurrentPassword('');
                  setPwNotice(t('profile.pw.sent', { email: sentTo }));
                  playSuccessSound();
                } catch (err) {
                  const code = err?.code || '';
                  if (code === 'app/google-account') {
                    setError(t('profile.pw.googleAccount'));
                  } else if (code.includes('wrong-password') || code.includes('invalid-credential')) {
                    setError(t('profile.pw.wrong'));
                  } else if (code.includes('too-many-requests')) {
                    setError(t('profile.pw.throttled'));
                  } else {
                    setError(t('profile.pw.failed'));
                  }
                } finally {
                  setPwBusy(false);
                }
              }}
              className={`${SECONDARY} mt-3`}
            >
              {pwBusy ? t('profile.pw.sending') : t('profile.pw.send')}
            </button>
            {pwNotice && (
              <p className="mt-3 text-[13px] leading-relaxed text-primary-700">{pwNotice}</p>
            )}
          </div>



          <div className="my-6 h-px bg-sand-100" />
          <div data-testid="reminder-card">
            <div className="flex items-center gap-2">
              <Bell className="h-4 w-4 text-primary-600" />
              <h4 className={SECTION_TITLE}>{t('profile.rem.title')}</h4>
            </div>
            <p className={SECTION_TEXT}>
              {t('profile.rem.intro', { hour: REMINDER_HOUR - 12 })}
            </p>
            <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-line bg-sand-50 px-3 py-2.5">
              <div className="min-w-0">
                <div className="text-[13px] font-bold text-ink">{t('profile.rem.push')}</div>
                <div className="text-[11px] leading-relaxed text-ink-muted">{pushKey() ? t('profile.rem.keyOk') : t('profile.rem.keyMissing')}</div>
              </div>
              <button type="button" role="switch" aria-checked="false" disabled={!pushKey() || !supportsPush()} aria-describedby="reminder-setup-note" data-testid="reminder-push-toggle" className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-line-strong bg-card px-3 text-xs font-bold text-ink-muted disabled:opacity-60">
                <span className="h-4 w-7 rounded-full bg-sand-100"><span className="block h-4 w-4 rounded-full bg-ink-muted/40" /></span>
                {t('profile.rem.off')}
              </button>
            </div>
            <details className="mt-2 rounded-xl border border-line bg-card px-3 py-2">
              <summary id="reminder-setup-note" className="cursor-pointer text-[12px] font-bold text-ink-muted">{t('profile.rem.setup')}</summary>
              <p className={SECTION_TEXT}>
                {t('profile.rem.setupBody')}
              </p>
            </details>
            <button type="button" data-testid="reminder-ics" onClick={() => { downloadReminderIcs({ text: { summary: t('ics.summary'), description: t('ics.description') } }); playSuccessSound?.(); }} className={`${SECONDARY} mt-3`}>
              <span className="inline-flex items-center justify-center gap-2"><CalendarPlus className="h-4 w-4" />{t('profile.rem.ics', { hour: REMINDER_HOUR - 12 })}</span>
            </button>
            <p className={SECTION_TEXT}>
              {t('profile.rem.icsNote')}
            </p>
          </div>

          {showInstall && (
            <>
              <div className="my-6 h-px bg-sand-100" />
              <div data-testid="install-card">
                <div className="flex items-center gap-2">
                  <Smartphone className="h-4 w-4 text-primary-600" />
                  <h4 className={SECTION_TITLE}>{t('profile.install.title')}</h4>
                </div>
                {install.canInstall ? (
                  <>
                    <p className={SECTION_TEXT}>
                      {t('profile.install.intro')}
                    </p>
                    <button
                      type="button"
                      data-testid="install-button"
                      onClick={async () => {
                        const result = await promptInstall();
                        if (result === 'accepted') {
                          setInstallNote(t('profile.install.done'));
                          playSuccessSound?.();
                        } else if (result === 'dismissed') {
                          setInstallNote(t('profile.install.later'));
                        } else {
                          setInstallNote(t('profile.install.unavailable'));
                        }
                      }}
                      className={`${PRIMARY} mt-3`}
                    >
                      {t('profile.install.title')}
                    </button>
                  </>
                ) : (
                  <>
                    <p className={SECTION_TEXT}>{t('profile.install.ios')}</p>
                    <ol className="mt-2 space-y-1.5 text-[13px] leading-relaxed text-ink">
                      <li className="flex items-start gap-1.5">
                        <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-primary-600 text-[10px] font-bold text-white">1</span>
                        <span className="flex items-center gap-1">
                          {t('profile.install.step1a')}
                          <Share className="h-3.5 w-3.5 text-primary-700" />
                          {t('profile.install.step1b')}
                        </span>
                      </li>
                      <li className="flex items-start gap-1.5">
                        <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-primary-600 text-[10px] font-bold text-white">2</span>
                        <span>{t('profile.install.step2')}</span>
                      </li>
                    </ol>
                  </>
                )}
                {installNote && <p className="mt-3 text-[13px] text-primary-700">{installNote}</p>}
              </div>
            </>
          )}
          </div>
          {scrollable && (
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-card via-card/95 to-transparent" />
          )}
        </div>
      </div>
    </div>
  );
}
