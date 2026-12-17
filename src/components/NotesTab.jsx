import React, { useState } from 'react';
import { StickyNote, Pencil, Trash2, Check, X, Search } from 'lucide-react';

export default function NotesTab({ ctx }) {
  const { data, updateNote, deleteNote, showToast } = ctx;
  const [editingId, setEditingId] = useState(null);
  const [draft, setDraft] = useState('');
  const [query, setQuery] = useState('');

  const notes = (data.notes || []).filter((n) =>
    query.trim() ? n.text.includes(query.trim()) : true
  );

  const formatDate = (iso) => {
    if (!iso) return '';
    try {
      return new Date(iso).toLocaleDateString('ar-EG-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' });
    } catch {
      return '';
    }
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
              className="w-36 rounded-xl border border-slate-300 py-1.5 pr-8 pl-2 text-xs sm:w-48"
            />
          </div>
        </div>
        <p className="mt-1.5 text-[11px] text-slate-500">
          أي حاجة تكتبها في الكتابة السريعة ومش مهمة ولا عادة ولا مصروف ولا هدف بتتحفظ هنا.
        </p>
      </div>

      {notes.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
          مفيش ملاحظات لسه. اكتب أي حاجة من فوق في الكتابة السريعة وهتلاقيها هنا.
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
                    onChange={(e) => setDraft(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        if (!draft.trim()) {
                          showToast('الملاحظة مينفعش تبقى فاضية');
                          return;
                        }
                        updateNote(n.id, draft);
                        setEditingId(null);
                        showToast('تم تعديل الملاحظة');
                      }}
                      className="flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white"
                    >
                      <Check className="h-3.5 w-3.5" /> حفظ
                    </button>
                    <button
                      onClick={() => setEditingId(null)}
                      className="flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs text-slate-600"
                    >
                      <X className="h-3.5 w-3.5" /> إلغاء
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-800">{n.text}</p>
                  <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2">
                    <span className="text-[11px] text-slate-400">{formatDate(n.updatedAt || n.createdAt)}</span>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => {
                          setEditingId(n.id);
                          setDraft(n.text);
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
