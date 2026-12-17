import React, { useEffect, useRef, useState } from 'react';
import { Copy, Check, Download, Share2, X } from 'lucide-react';

export default function ShareSummaryModal({
  open,
  onClose,
  userName,
  habitsPercent,
  weeklyAvgPct,
  prayersDoneCount,
  brainScore,
  showToast,
}) {
  const canvasRef = useRef(null);
  const [copied, setCopied] = useState(false);

  const inviteUrl = typeof window !== 'undefined' ? window.location.origin : '';

  useEffect(() => {
    if (!open || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const W = 800;
    const H = 500;
    canvas.width = W;
    canvas.height = H;

    // Background gradient
    const grad = ctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, '#059669');
    grad.addColorStop(1, '#047857');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Inner white card
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(40, 40, W - 80, H - 80, 32);
    ctx.fill();

    // Header
    ctx.textAlign = 'right';
    ctx.fillStyle = '#059669';
    ctx.font = 'bold 34px system-ui, -apple-system, sans-serif';
    ctx.fillText('مَسار — ملخص الأسبوع', W - 80, 115);

    ctx.fillStyle = '#64748b';
    ctx.font = '20px system-ui, -apple-system, sans-serif';
    ctx.fillText(`الاسم: ${userName}`, W - 80, 155);

    // 3 Stat boxes
    const stats = [
      { label: 'متوسط الأسبوع', value: `${weeklyAvgPct}%`, color: '#059669' },
      { label: 'الصلوات اليوم', value: `${prayersDoneCount}/5`, color: '#0284c7' },
      { label: 'نقاط الدماغ', value: `${brainScore}`, color: '#4f46e5' },
    ];
    const boxW = 200;
    const boxH = 140;
    const startX = 80;
    const gap = 20;
    stats.forEach((st, idx) => {
      const x = startX + idx * (boxW + gap);
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(x, 200, boxW, boxH, 20);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.fillStyle = st.color;
      ctx.font = 'bold 42px system-ui, -apple-system, sans-serif';
      ctx.fillText(st.value, x + boxW / 2, 268);

      ctx.fillStyle = '#475569';
      ctx.font = '18px system-ui, -apple-system, sans-serif';
      ctx.fillText(st.label, x + boxW / 2, 310);
    });

    // Footer
    ctx.textAlign = 'center';
    ctx.fillStyle = '#64748b';
    ctx.font = '16px system-ui, -apple-system, sans-serif';
    ctx.fillText(`إنجاز اليوم: ${habitsPercent}%  •  ${inviteUrl.replace(/^https?:\/\//, '')}`, W / 2, 410);
  }, [open, userName, habitsPercent, weeklyAvgPct, prayersDoneCount, brainScore, inviteUrl]);

  if (!open) return null;

  const handleCopyInvite = async () => {
    try {
      await navigator.clipboard.writeText(`جرّب معايا منصة مَسار لتنظيم العادات والأهداف اليومية: ${inviteUrl}`);
      setCopied(true);
      showToast('تم نسخ رابط الدعوة بنجاح');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast('انسخ الرابط يدوياً من الخانة');
    }
  };

  const handleDownloadImage = () => {
    if (!canvasRef.current) return;
    const link = document.createElement('a');
    link.download = 'masar-weekly-summary.png';
    link.href = canvasRef.current.toDataURL('image/png');
    link.click();
    showToast('تم تحميل صورة ملخص الأسبوع');
  };

  const handleNativeShare = async () => {
    if (!canvasRef.current) return;
    try {
      const blob = await new Promise((res) => canvasRef.current.toBlob(res, 'image/png'));
      const file = new File([blob], 'masar-weekly-summary.png', { type: 'image/png' });
      if (navigator.share && navigator.canShare?.({ files: [file] })) {
        await navigator.share({
          title: 'ملخص أسبوعي على مَسار',
          text: `جرّب معايا منصة مَسار: ${inviteUrl}`,
          files: [file],
        });
      } else {
        handleDownloadImage();
      }
    } catch {
      // User cancelled share
    }
  };

  return (
    <div dir="rtl" className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 shadow-2xl space-y-4 max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-900">دعوة ومشاركة ملخص أسبوعك</h3>
          <button onClick={onClose} aria-label="إغلاق" className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700">
            <X className="h-5 w-5" />
          </button>
        </div>

        <canvas ref={canvasRef} className="w-full rounded-2xl border border-slate-200 shadow-sm" />

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleDownloadImage}
            className="flex flex-1 min-w-[140px] items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white hover:bg-emerald-500"
          >
            <Download className="h-4 w-4" />
            <span>تحميل الصورة</span>
          </button>
          <button
            type="button"
            onClick={handleNativeShare}
            className="flex flex-1 min-w-[140px] items-center justify-center gap-2 rounded-xl border border-emerald-600 bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-700 hover:bg-emerald-100"
          >
            <Share2 className="h-4 w-4" />
            <span>مشاركة</span>
          </button>
        </div>

        <div className="border-t border-slate-100 pt-3 space-y-2">
          <label className="block text-xs font-bold text-slate-700">رابط دعوة لصديق (لا يُرسل إلا لو ضغطت نسخ):</label>
          <div className="flex gap-2">
            <input
              type="text"
              readOnly
              value={inviteUrl}
              dir="ltr"
              className="flex-1 rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-xs text-slate-700"
            />
            <button
              type="button"
              onClick={handleCopyInvite}
              className="flex items-center gap-1.5 whitespace-nowrap rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white hover:bg-slate-800"
            >
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              <span>{copied ? 'تم النسخ' : 'نسخ'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
