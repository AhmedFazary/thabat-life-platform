import React, { useState } from 'react';
import { Camera, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { updateUserAccount, requestPasswordChangeWithEmailConfirmation } from '../firebase';
import PrivacyLockSection from './PrivacyLockSection';

function resizeImageToDataUrl(file, maxSize = 256, quality = 0.8) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('read_failed'));
    reader.onload = (ev) => {
      const img = new Image();
      img.onerror = () => reject(new Error('img_failed'));
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let w = img.width;
        let h = img.height;
        if (w > h && w > maxSize) {
          h = Math.round((h * maxSize) / w);
          w = maxSize;
        } else if (h >= w && h > maxSize) {
          w = Math.round((w * maxSize) / h);
          h = maxSize;
        }
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  });
}

export default function ProfileModal({
  open,
  onClose,
  session,
  setSession,
  data,
  setData,
  playSuccessSound,
  showToast,
  privacyLock,
}) {
  const [editName, setEditName] = useState(session?.name || '');
  const [editBio, setEditBio] = useState(data.profile?.bio || '');
  const [editEmail, setEditEmail] = useState(session?.email || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [pwBusy, setPwBusy] = useState(false);
  const [pwNotice, setPwNotice] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  if (!open) return null;

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const resized = await resizeImageToDataUrl(file, 256, 0.8);
      setData((prev) => ({ ...prev, profile: { ...(prev.profile || {}), avatar: resized } }));
      showToast('تم تصغير الصورة وتجهيزها للحفظ');
    } catch {
      setError('تعذر قراءة الصورة، جرب صورة أخرى.');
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
          ? 'تم الحفظ وأُرسل رابط تأكيد للبريد الجديد'
          : 'تم حفظ تعديلات الحساب بنجاح'
      );
    } catch (err) {
      if (err?.code === 'auth/requires-recent-login') {
        setError('لتغيير البريد أو كلمة السر، سجل خروجك ثم ادخل مرة أخرى ثم أعد المحاولة.');
      } else {
        setError('تعذر تحديث بيانات الحساب. تأكد من صحة البيانات.');
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
        <h3 className="text-lg font-bold text-slate-900">تعديل الحساب والملف الشخصي</h3>
        <form onSubmit={saveProfile} className="mt-4 space-y-3.5">
          <div className="flex items-center gap-4">
            <label className="relative cursor-pointer">
              {data.profile?.avatar || session?.photo ? (
                <img src={data.profile?.avatar || session?.photo} alt="" className="h-16 w-16 rounded-full object-cover border-2 border-emerald-500" />
              ) : (
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-600 text-2xl font-bold text-white">
                  {(session?.name || 'أ')[0]}
                </div>
              )}
              <span className="absolute -bottom-1 -left-1 rounded-full bg-slate-900 p-1.5 text-white">
                <Camera className="h-3 w-3" />
              </span>
              <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
            </label>
            <div className="text-xs text-slate-500">اضغط على الصورة لتغييرها (تُصغّر تلقائياً إلى 256×256)</div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">الاسم</label>
            <input
              type="text"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">نبذة عنك</label>
            <textarea
              rows={2}
              value={editBio}
              onChange={(e) => setEditBio(e.target.value)}
              placeholder="اكتب هدفك أو معلومة عنك..."
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">البريد الإلكتروني</label>
            <input
              type="email"
              value={editEmail}
              onChange={(e) => setEditEmail(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          {error && <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs text-rose-600">{error}</p>}

          <div className="flex gap-2 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="flex-1 rounded-xl bg-emerald-600 py-2.5 text-sm font-bold text-white disabled:opacity-60"
            >
              {saving ? 'جاري الحفظ...' : 'حفظ التعديلات'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-600"
            >
              إلغاء
            </button>
          </div>
        </form>

        <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            <h4 className="text-sm font-bold text-slate-900">تغيير كلمة السر</h4>
          </div>
          <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
            اكتب كلمة السر الحالية، وهنبعت رسالة تأكيد على إيميلك. كلمة السر ما بتتغيرش غير لما تفتح اللينك اللي في الرسالة وتحدد الكلمة الجديدة.
          </p>
          <div className="mt-3 flex gap-2">
            <div className="relative flex-1">
              <input
                type={showCurrent ? 'text' : 'password'}
                value={currentPassword}
                onChange={(e) => { setCurrentPassword(e.target.value); setPwNotice(''); }}
                placeholder="كلمة السر الحالية"
                autoComplete="current-password"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 pl-10 text-sm"
              />
              <button
                type="button"
                onClick={() => setShowCurrent((v) => !v)}
                aria-label={showCurrent ? 'إخفاء كلمة السر' : 'إظهار كلمة السر'}
                className="absolute left-2 top-1.5 rounded-lg p-1 text-slate-400 hover:text-slate-700"
              >
                {showCurrent ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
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
                  setPwNotice(`بعتنالك رسالة تأكيد على ${sentTo}. افتح اللينك وحدد كلمة السر الجديدة.`);
                  playSuccessSound();
                } catch (err) {
                  const code = err?.code || '';
                  if (code === 'app/google-account') {
                    setError('حسابك داخل بجوجل، فكلمة السر بتتغير من حساب جوجل نفسه.');
                  } else if (code.includes('wrong-password') || code.includes('invalid-credential')) {
                    setError('كلمة السر الحالية مش صح.');
                  } else if (code.includes('too-many-requests')) {
                    setError('محاولات كتير، استنى شوية وجرب تاني.');
                  } else {
                    setError('تعذر بدء تغيير كلمة السر. جرب تاني.');
                  }
                } finally {
                  setPwBusy(false);
                }
              }}
              className="whitespace-nowrap rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white disabled:opacity-50"
            >
              {pwBusy ? '...' : 'أرسل التأكيد'}
            </button>
          </div>
          {pwNotice && <p className="mt-2 rounded-xl bg-emerald-50 px-3 py-2 text-[11px] text-emerald-800">{pwNotice}</p>}
        </div>

        {privacyLock && (
          <PrivacyLockSection
            status={privacyLock.status}
            busy={privacyLock.busy}
            cryptoAvailable={privacyLock.cryptoAvailable}
            onEnable={privacyLock.onEnable}
            onDisable={privacyLock.onDisable}
            onExportBackup={privacyLock.onExportBackup}
          />
        )}
      </div>
    </div>
  );
}
