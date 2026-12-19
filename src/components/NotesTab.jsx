import React, { useState } from 'react';
import { StickyNote, Pencil, Trash2, Check, X, Search, ImagePlus, Camera } from 'lucide-react';
import { useLanguage } from '../i18n';
import { NOTE_PHOTO, shrinkImage, canAddImage, formatBytes, documentImageBytes, IMAGE_BUDGET_BYTES } from '../lib/images';

// صور الملاحظات بتتصغر وتتضغط في lib/images قبل الحفظ
export default function NotesTab({ ctx }) {
  const { data, addNote, updateNote, deleteNote, showToast, playSuccessSound } = ctx;
  const { t, locale } = useLanguage();
  const [editingId, setEditingId] = useState(null);
  const [draft, setDraft] = useState('');
  const [draftPhoto, setDraftPhoto] = useState('');
  const [query, setQuery] = useState('');
  const [newText, setNewText] = useState('');
  const [newPhoto, setNewPhoto] = useState('');
  const [viewer, setViewer] = useState(null);
  const [zoom, setZoom] = useState(1);
  const [busy, setBusy] = useState(false);

  const notes = (data.notes || []).filter((n) =>
    query.trim() ? (n.text || '').includes(query.trim()) : true
  );

  const formatDate = (iso) => {
    if (!iso) return '';
    try {
      return new Date(iso).toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric' });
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
      const result = await shrinkImage(file, NOTE_PHOTO);
      const replacing = target === 'new' ? newPhoto : draftPhoto;
      const withoutOld = replacing ? { ...data, notes: (data.notes || []).map((n) => ({ ...n, photo: '' })) } : data;
      if (!canAddImage(withoutOld, result.bytes)) {
        showToast(t('notes.photoBudget', {size: formatBytes(IMAGE_BUDGET_BYTES)}));
        return;
      }
      if (target === 'new') setNewPhoto(result.dataUrl);
      else setDraftPhoto(result.dataUrl);
      showToast(t('notes.photoReady', {size: formatBytes(result.bytes)}));
    } catch {
      showToast(t('notes.photoFailed'));
    } finally {
      setBusy(false);
    }
  };

  const submitNew = () => {
    if (!newText.trim() && !newPhoto) {
      showToast(t('notes.needText'));
      return;
    }
    addNote(newText, newPhoto);
    setNewText('');
    setNewPhoto('');
    playSuccessSound();
    showToast(t('notes.saved'));
  };

  const saveEdit = (n) => {
    if (!draft.trim() && !draftPhoto) {
      showToast(t('notes.emptyNotAllowed'));
      return;
    }
    updateNote(n.id, draft, draftPhoto);
    setEditingId(null);
    setDraftPhoto('');
    showToast(t('notes.updated'));
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-line bg-card p-4 shadow-sm">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <StickyNote className="h-5 w-5 text-accent-600" />
            <h2 className="text-base font-bold text-ink">{t('notes.title')}</h2>
            <span className="rounded-full bg-accent-50 px-2 py-0.5 text-[11px] font-bold text-accent-700">
              {(data.notes || []).length}
            </span>
          </div>
          <div className="relative">
            <Search className="absolute right-2.5 top-2 h-3.5 w-3.5 text-ink-muted" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('notes.searchPlaceholder')}
              className="w-32 rounded-xl border border-line-strong py-1.5 pr-8 pl-2 text-xs sm:w-44"
            />
          </div>
        </div>

        {/* كتابة ملاحظة من غير ما تفتح أي شاشة تانية */}
        <div className="mt-3 rounded-xl border border-line bg-sand-100/70 p-2.5">
          <textarea
            rows={2}
            value={newText}
            onChange={(e) => setNewText(e.target.value)}
            placeholder={t('notes.writePlaceholder')}
            aria-label={t('notes.writeAria')}
            className="w-full resize-none rounded-lg border border-line bg-card px-3 py-2 text-sm focus:border-primary-500 focus:outline-none"
          />
          {newPhoto && (
            <div className="relative mt-2 inline-block">
              <img src={newPhoto} alt="" className="h-24 w-24 rounded-lg object-cover" />
              <button
                onClick={() => setNewPhoto('')}
                aria-label={t('notes.removePhoto')}
                className="absolute -left-1 -top-1 rounded-full bg-ink p-1 text-white"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          )}
          <div className="mt-2 flex items-center gap-2">
            <label className="flex cursor-pointer items-center gap-1.5 rounded-xl border border-line-strong bg-card px-3 py-1.5 text-xs font-medium text-ink">
              <ImagePlus className="h-4 w-4 text-primary-600" />
              {t('notes.photo')}
              <input type="file" accept="image/*" onChange={(e) => pickPhoto(e, 'new')} className="hidden" />
            </label>
            <button
              onClick={submitNew}
              disabled={busy || (!newText.trim() && !newPhoto)}
              className="mr-auto flex items-center gap-1 rounded-xl bg-primary-600 px-4 py-1.5 text-xs font-bold text-white disabled:opacity-50"
            >
              <Check className="h-3.5 w-3.5" /> {t('notes.add')}
            </button>
          </div>
          {documentImageBytes(data) > 0 && (
            <p className="mt-2 text-[11px] text-ink-muted" data-testid="photo-budget">
              {t('notes.photoUsage', {used: formatBytes(documentImageBytes(data)), total: formatBytes(IMAGE_BUDGET_BYTES)})}
            </p>
          )}
        </div>
      </div>

      {notes.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line-strong bg-card p-8 text-center text-sm text-ink-muted">
          {t('notes.empty')}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {notes.map((n) => (
            <div key={n.id} className="rounded-2xl border border-line bg-card p-4 shadow-sm">
              {editingId === n.id ? (
                <div className="space-y-2">
                  <textarea
                    rows={4}
                    value={draft}
                    aria-label={t('notes.editText')}
                    onChange={(e) => setDraft(e.target.value)}
                    className="w-full rounded-xl border border-line-strong px-3 py-2 text-sm"
                  />
                  {draftPhoto && (
                    <div className="relative inline-block">
                      <img src={draftPhoto} alt="" className="h-24 w-24 rounded-lg object-cover" />
                      <button onClick={() => setDraftPhoto('')} aria-label={t('notes.removePhoto')} className="absolute -left-1 -top-1 rounded-full bg-ink p-1 text-white">
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  )}
                  <div className="flex flex-wrap items-center gap-2">
                    <button onClick={() => saveEdit(n)} className="flex items-center gap-1 rounded-xl bg-primary-600 px-3 py-1.5 text-xs font-bold text-white">
                      <Check className="h-3.5 w-3.5" /> {t('common.save')}
                    </button>
                    <label className="flex cursor-pointer items-center gap-1 rounded-xl border border-line px-3 py-1.5 text-xs text-ink-muted">
                      <Camera className="h-3.5 w-3.5" /> {draftPhoto ? t('notes.changePhoto') : t('notes.photo')}
                      <input type="file" accept="image/*" onChange={(e) => pickPhoto(e, 'edit')} className="hidden" />
                    </label>
                    <button onClick={() => { setEditingId(null); setDraftPhoto(''); }} className="flex items-center gap-1 rounded-xl border border-line px-3 py-1.5 text-xs text-ink-muted">
                      <X className="h-3.5 w-3.5" /> {t('common.cancel')}
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  {n.photo && (
                    <button
                      type="button"
                      onClick={() => { setViewer(n.photo); setZoom(1); }}
                      aria-label={t('notes.openImage')}
                      data-testid="note-image"
                      className="mb-2 block w-full overflow-hidden rounded-xl bg-sand-100"
                    >
                      <img src={n.photo} alt="" loading="lazy" decoding="async" className="max-h-56 w-full object-cover" />
                    </button>
                  )}
                  <p className="whitespace-pre-wrap text-sm leading-relaxed text-ink">{n.text}</p>
                  <div className="mt-3 flex items-center justify-between border-t border-line pt-2">
                    <span className="text-[11px] text-ink-muted">{formatDate(n.updatedAt || n.createdAt)}</span>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => {
                          setEditingId(n.id);
                          setDraft(n.text || '');
                          setDraftPhoto(n.photo || '');
                        }}
                        aria-label={t('notes.edit')}
                        className="hit rounded-lg text-ink-muted hover:bg-sand-100 hover:text-primary-600"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => {
                          deleteNote(n.id);
                          showToast(t('notes.deleted'));
                        }}
                        aria-label={t('notes.delete')}
                        className="hit rounded-lg text-ink-muted hover:bg-danger-50 hover:text-danger-600"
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
      {viewer && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 p-3"
          role="dialog"
          aria-modal="true"
          data-testid="image-viewer"
          onClick={() => { setViewer(null); setZoom(1); }}
          onDoubleClick={(e) => { e.stopPropagation(); setZoom((z) => (z > 1 ? 1 : 2.5)); }}
        >
          <img
            src={viewer}
            alt=""
            onClick={(e) => e.stopPropagation()}
            onDoubleClick={(e) => { e.stopPropagation(); setZoom((z) => (z > 1 ? 1 : 2.5)); }}
            style={{ transform: `scale(${zoom})` }}
            className="max-h-full max-w-full rounded-lg object-contain transition-transform duration-200"
          />
          <button
            type="button"
            onClick={() => { setViewer(null); setZoom(1); }}
            aria-label={t('notes.closeImage')}
            className="absolute end-4 top-4 grid h-11 w-11 place-items-center rounded-full bg-white/15 text-2xl font-bold text-white"
          >
            ×
          </button>
        </div>
      )}
    </div>
  );
}
