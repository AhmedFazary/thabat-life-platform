import React, { useState } from 'react';
import { Camera } from 'lucide-react';
import { updateUserAccount } from '../firebase';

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
  const [editPassword, setEditPassword] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  if (!open) return null;

  const handleAvatarUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setData((prev) => ({ ...prev, profile: { ...(prev.profile || {}), avatar: ev.target.result } }));
    };
    reader.readAsDataURL(file);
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
        password: editPassword.trim().length >= 6 ? editPassword.trim() : undefined,
      });
      setSession((prev) => ({ ...prev, name: newName }));
      setData((prev) => ({ ...prev, profile: { ...(prev.profile || {}), bio: editBio.trim() } }));
      setEditPassword('');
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
              {data.profile?.avatar ? (
                <img src={data.profile.avatar} alt="" className="h-16 w-16 rounded-full object-cover border-2 border-emerald-500" />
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
            <div className="text-xs text-slate-500">اضغط على الصورة لتغيير صورتك الشخصية</div>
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

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">كلمة سر جديدة (اختياري)</label>
            <input
              type="password"
              value={editPassword}
              onChange={(e) => setEditPassword(e.target.value)}
              placeholder="اتركه فارغاً لعدم التغيير (6 أحرف+)"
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
      </div>
    </div>
  );
}
