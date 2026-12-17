import React, { useState } from 'react';
import { Camera, Eye, EyeOff } from 'lucide-react';
import { updateUserAccount, requestSecurePasswordChange } from '../firebase';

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
}) {
  const [editName, setEditName] = useState(session?.name || '');
  const [editBio, setEditBio] = useState(data.profile?.bio || '');
  const [editEmail, setEditEmail] = useState(session?.email || '');
  const [oldPassword, setOldPassword] = useState('');
  const [showOldPassword, setShowOldPassword] = useState(false);
  const [error, setError] = useState('');
  const [pwSuccess, setPwSuccess] = useState('');
  const [saving, setSaving] = useState(false);
  const [sendingPwReset, setSendingPwReset] = useState(false);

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
        setError('لتغيير البريد الإلكتروني، سجل خروجك ثم ادخل مرة أخرى ثم أعد المحاولة.');
      } else {
        setError('تعذر تحديث بيانات الحساب. تأكد من صحة البيانات.');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleSecurePasswordReset = async () => {
    setError('');
    setPwSuccess('');
    if (!oldPassword.trim()) {
      setError('اكتب كلمة السر القديمة أولاً للتحقق من هويتك.');
      return;
    }
    setSendingPwReset(true);
    try {
      await requestSecurePasswordChange(oldPassword);
      setOldPassword('');
      setPwSuccess('تم التحقق من كلمة السر القديمة وإرسال رابط تأكيد تغيير كلمة السر إلى بريدك الإلكتروني. لن تتغير إلا بعد تأكيدك من الرسالة.');
      playSuccessSound();
    } catch (err) {
      const code = err?.code || '';
      if (code.includes('wrong-password') || code.includes('invalid-credential')) {
        setError('كلمة السر القديمة غير صحيحة.');
      } else if (code.includes('too-many-requests')) {
        setError('محاولات كثيرة خاطئة، انتظر قليلاً ثم أعد المحاولة.');
      } else {
        setError('تعذر التحقق أو إرسال رسالة التأكيد. لو حسابك عبر Google استخدم تسجيل الدخول بجوجل.');
      }
    } finally {
      setSendingPwReset(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl max-h-[90vh] overflow-y-auto space-y-5">
        <h3 className="text-lg font-bold text-slate-900">تعديل الحساب والملف الشخصي</h3>

        <form onSubmit={saveProfile} className="space-y-3.5">
          <div className="flex items-center gap-4">
            <label className="relative cursor-pointer">
              {data.profile?.avatar ? (
                <img src={data.profile.avatar} alt="" className="h-16 w-16 rounded-full object-cover border-2 border-emerald-500" />
              ) : (
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-600 text-2xl font-bold text-white">
                  {(session?.name || 'م')[0]}
                </div>
              )}
              <span className="absolute -bottom-1 -left-1 rounded-full bg-slate-900 p-1.5 text-white">
                <Camera className="h-3 w-3" />
              </span>
              <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
            </label>
            <div className="text-xs text-slate-500">
              صورة Google تُجلب تلقائياً، وتقدر تضغط هنا لرفع صورتك الخاصة (تُصغّر إلى 256×256).
            </div>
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

          <div className="flex gap-2 pt-1">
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

        {/* Secure Password Change Section */}
        {session?.provider !== 'google' && (
          <div className="border-t border-slate-200 pt-4 space-y-3">
            <h4 className="text-sm font-bold text-slate-800">تغيير كلمة السر (بتأكيد الإيميل)</h4>
            <p className="text-[11px] text-slate-500">
              لا يتم حفظ كلمة السر لدينا. أدخل كلمة السر القديمة ثم سنرسل رسالة تأكيد لبريدك الإلكتروني لتعيين كلمة سر جديدة.
            </p>
            <div className="relative">
              <input
                type={showOldPassword ? 'text' : 'password'}
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
                placeholder="كلمة السر القديمة..."
                className="w-full rounded-xl border border-slate-300 py-2 pr-3 pl-10 text-sm"
              />
              <button
                type="button"
                onClick={() => setShowOldPassword((s) => !s)}
                aria-label={showOldPassword ? 'إخفاء كلمة السر' : 'إظهار كلمة السر'}
                className="absolute left-3 top-2.5 text-slate-400 hover:text-slate-600"
              >
                {showOldPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            <button
              type="button"
              onClick={handleSecurePasswordReset}
              disabled={sendingPwReset}
              className="w-full rounded-xl border border-emerald-600 bg-emerald-50 py-2 text-xs font-bold text-emerald-700 hover:bg-emerald-100 disabled:opacity-60"
            >
              {sendingPwReset ? 'جاري التحقق والإرسال...' : 'إرسال رابط تغيير كلمة السر على الإيميل'}
            </button>
          </div>
        )}

        {error && <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs text-rose-600">{error}</p>}
        {pwSuccess && <p className="rounded-xl bg-emerald-50 px-3 py-2 text-xs text-emerald-700 leading-relaxed">{pwSuccess}</p>}
      </div>
    </div>
  );
}
