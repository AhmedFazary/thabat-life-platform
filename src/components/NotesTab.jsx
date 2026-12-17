import React, { useState } from 'react';
import { StickyNote, Pencil, Trash2, Check, X, Search, ImagePlus, Camera } from 'lucide-react';

const MAX_SIDE = 900;
const JPEG_QUALITY = 0.6;

// تصغير صورة الملاحظة قبل الحفظ: صور الموبايل بتبقى ميجابايتات، والمستند كله لازم يفضل صغير
function resizePhoto(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('read_failed'));
    reader.onload = (ev) => {
      const img = new Image();
      img.onerror = () => reject(new Error('img_failed'));
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let { width: w, height: h } = img;
        if (w > h && w > MAX_SIDE) {
          h = Math.round((h * MAX_SIDE) / w);
          w = MAX_SIDE;
        } else if (h >= w && h > MAX_SIDE) {
          w = Math.round((w * MAX_SIDE) / h);
          h = MAX_SIDE;
        }
        canvas.width = w;
        canvas.height = h;
        canvas.getContext('2d').drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', JPEG_QUALITY));
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  });
}

export default function NotesTab({ ctx }) {
  const { data, addNote, updateNote, deleteNote, showToast, playSuccessSound } = ctx;
  const [editingId, setEditingId] = useState(null);
  const [draft, setDraft] = useState('');
  const [draftPhoto, setDraftPhoto] = useState('');
  const [query, setQuery] = useState('');
  const [newText, setNewText] = useState('');
  const [newPhoto, setNewPhoto] = useState('');
  const [busy, setBusy] = useState(false);

  const notes = (data.notes || []).filter((n) =>
    query.trim() ? (n.text || '').includes(query.trim()) : true
  );

  const formatDate = (iso) => {
    if (!iso) return '';
    try {
      return new Date(iso).toLocaleDateString('ar-EG-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' });
    } catch {
      return '';
    }
  };

  const pickPhoto = async (e, target) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setBusy(true);
    try {
      const dataUrl = await resizePhoto(file);
      if (target === 'new') setNewPhoto(dataUrl);
      else setDraftPhoto(dataUrl);
    } catch {
      showToast('تعذر قراءة الصورة، جرب صورة تانية');
    } finally {
      setBusy(false);
    }
  };

  const submitNew = () => {
    if (!newText.trim() && !newPhoto) {
      showToast('اكتب حاجة أو ضيف صورة الأول');
      return;
    }
    addNote(newText, newPhoto);
    setNewText('');
    setNewPhoto('');
    playSuccessSound();
    showToast('اتحفظت الملاحظة');
  };

  const saveEdit = (n) => {
    if (!draft.trim() && !draftPhoto) {
      showToast('الملاحظة مينفعش تبقى فاضية');
      return;
    }
    updateNote(n.id, draft, draftPhoto);
    setEditingId(null);
    setDraftPhoto('');
    showToast('تم تعديل الملاحظة');
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <StickyNote className="h-5 w-5 text-amber-500" />
            <h2 className="text-base font-bold text-slate-900">الملاحظات</h2>
            <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-bold text-amber-700">
              {(data.notes || []).length}
            </span>
          </div>
          <div className="relative">
            <Search className="absolute right-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ابحث في ملاحظاتك..."
              className="w-32 rounded-xl border border-slate-300 py-1.5 pr-8 pl-2 text-xs sm:w-44"
            />
          </div>
        </div>

        {/* كتابة ملاحظة من غير ما تفتح أي شاشة تانية */}
        <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50/70 p-2.5">
          <textarea
            rows={2}
            value={newText}
            onChange={(e) => setNewText(e.target.value)}
            placeholder="اكتب ملاحظة..."
            aria-label="اكتب ملاحظة"
            className="w-full resize-none rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
          />
          {newPhoto && (
            <div className="relative mt-2 inline-block">
              <img src={newPhoto} alt="" className="h-24 w-24 rounded-lg object-cover" />
              <button
                onClick={() => setNewPhoto('')}
                aria-label="شيل الصورة"
                className="absolute -left-1 -top-1 rounded-full bg-slate-900 p-1 text-white"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          )}
          <div className="mt-2 flex items-center gap-2">
            <label className="flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700">
              <ImagePlus className="h-4 w-4 text-emerald-600" />
              صورة
              <input type="file" accept="image/*" onChange={(e) => pickPhoto(e, 'new')} className="hidden" />
            </label>
            <button
              onClick={submitNew}
              disabled={busy || (!newText.trim() && !newPhoto)}
              className="mr-auto flex items-center gap-1 rounded-xl bg-emerald-600 px-4 py-1.5 text-xs font-bold text-white disabled:opacity-50"
            >
              <Check className="h-3.5 w-3.5" /> أضف الملاحظة
            </button>
          </div>
        </div>
      </div>

      {notes.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
          مفيش ملاحظات لسه. اكتب واحدة من فوق، أو من الكتابة السريعة في الرئيسية.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {notes.map((n) => (
            <div key={n.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              {editingId === n.id ? (
                <div className="space-y-2">
                  <textarea
                    rows={4}
                    value={draft}
                    aria-label="تعديل نص الملاحظة"
                    onChange={(e) => setDraft(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                  {draftPhoto && (
                    <div className="relative inline-block">
                      <img src={draftPhoto} alt="" className="h-24 w-24 rounded-lg object-cover" />
                      <button onClick={() => setDraftPhoto('')} aria-label="شيل الصورة" className="absolute -left-1 -top-1 rounded-full bg-slate-900 p-1 text-white">
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  )}
                  <div className="flex flex-wrap items-center gap-2">
                    <button onClick={() => saveEdit(n)} className="flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white">
                      <Check className="h-3.5 w-3.5" /> حفظ
                    </button>
                    <label className="flex cursor-pointer items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs text-slate-600">
                      <Camera className="h-3.5 w-3.5" /> {draftPhoto ? 'غيّر الصورة' : 'صورة'}
                      <input type="file" accept="image/*" onChange={(e) => pickPhoto(e, 'edit')} className="hidden" />
                    </label>
                    <button onClick={() => { setEditingId(null); setDraftPhoto(''); }} className="flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs text-slate-600">
                      <X className="h-3.5 w-3.5" /> إلغاء
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  {n.photo && (
                    <img src={n.photo} alt="" className="mb-2 max-h-56 w-full rounded-xl object-cover" />
                  )}
                  <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-800">{n.text}</p>
                  <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2">
                    <span className="text-[11px] text-slate-400">{formatDate(n.updatedAt || n.createdAt)}</span>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => {
                          setEditingId(n.id);
                          setDraft(n.text || '');
                          setDraftPhoto(n.photo || '');
                        }}
                        aria-label="تعديل الملاحظة"
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-emerald-600"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => {
                          deleteNote(n.id);
                          showToast('تم حذف الملاحظة');
                        }}
                        aria-label="حذف الملاحظة"
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
