import React, { useEffect, useRef, useState } from 'react';
import { Copy, Check, Download, Share2, X } from 'lucide-react';
import { useLanguage } from '../i18n';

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
  const { t, dir } = useLanguage();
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
    grad.addColorStop(0, '#4F6F52');
    grad.addColorStop(1, '#3F5A42');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Inner white card
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(40, 40, W - 80, H - 80, 32);
    ctx.fill();

    // Header
    const rtl = dir === 'rtl';
    const edgeX = rtl ? W - 80 : 80;
    ctx.textAlign = rtl ? 'right' : 'left';
    ctx.fillStyle = '#4F6F52';
    ctx.font = 'bold 34px system-ui, -apple-system, sans-serif';
    ctx.fillText(t('summary.title'), edgeX, 115);

    ctx.fillStyle = '#6B665A';
    ctx.font = '20px system-ui, -apple-system, sans-serif';
    ctx.fillText(t('summary.name', { name: userName }), edgeX, 155);

    // 3 Stat boxes
    const stats = [
      { label: t('summary.stat.week'), value: `${weeklyAvgPct}%`, color: '#4F6F52' },
      { label: t('summary.stat.prayers'), value: `${prayersDoneCount}/5`, color: '#4F6F52' },
      { label: t('summary.stat.brain'), value: `${brainScore}`, color: '#8A6845' },
    ];
    const boxW = 200;
    const boxH = 140;
    const startX = 80;
    const gap = 20;
    stats.forEach((st, idx) => {
      const x = startX + idx * (boxW + gap);
      ctx.fillStyle = '#F7F4EE';
      ctx.strokeStyle = '#E3DED3';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(x, 200, boxW, boxH, 20);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.fillStyle = st.color;
      ctx.font = 'bold 42px system-ui, -apple-system, sans-serif';
      ctx.fillText(st.value, x + boxW / 2, 268);

      ctx.fillStyle = '#2B2B26';
      ctx.font = '18px system-ui, -apple-system, sans-serif';
      ctx.fillText(st.label, x + boxW / 2, 310);
    });

    // Footer
    ctx.textAlign = 'center';
    ctx.fillStyle = '#6B665A';
    ctx.font = '16px system-ui, -apple-system, sans-serif';
    ctx.fillText(t('summary.today', { pct: habitsPercent, url: inviteUrl.replace(/^https?:\/\//, '') }), W / 2, 410);
  }, [open, userName, habitsPercent, weeklyAvgPct, prayersDoneCount, brainScore, inviteUrl, t, dir]);

  if (!open) return null;

  const handleCopyInvite = async () => {
    try {
      await navigator.clipboard.writeText(t('summary.inviteText', { url: inviteUrl }));
      setCopied(true);
      showToast(t('summary.toast.copied'));
      setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast(t('summary.toast.manual'));
    }
  };

  const handleDownloadImage = () => {
    if (!canvasRef.current) return;
    const link = document.createElement('a');
    link.download = 'masar-weekly-summary.png';
    link.href = canvasRef.current.toDataURL('image/png');
    link.click();
    showToast(t('summary.toast.downloaded'));
  };

  const handleNativeShare = async () => {
    if (!canvasRef.current) return;
    try {
      const blob = await new Promise((res) => canvasRef.current.toBlob(res, 'image/png'));
      const file = new File([blob], 'masar-weekly-summary.png', { type: 'image/png' });
      if (navigator.share && navigator.canShare?.({ files: [file] })) {
        await navigator.share({
          title: t('summary.shareTitle'),
          text: t('summary.shareText', { url: inviteUrl }),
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
    <div dir="rtl" className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-3xl border border-line bg-card p-5 sm:p-6 shadow-2xl space-y-4 max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-ink">{t('summary.heading')}</h3>
          <button onClick={onClose} aria-label={t('share.close')} className="hit rounded-lg text-ink-muted hover:bg-sand-100 hover:text-ink">
            <X className="h-5 w-5" />
          </button>
        </div>

        <canvas ref={canvasRef} className="w-full rounded-2xl border border-line shadow-sm" />

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleDownloadImage}
            className="flex flex-1 min-w-[140px] items-center justify-center gap-2 rounded-xl bg-primary-600 px-4 py-3 text-sm font-bold text-white hover:bg-primary-500"
          >
            <Download className="h-4 w-4" />
            <span>{t('summary.download')}</span>
          </button>
          <button
            type="button"
            onClick={handleNativeShare}
            className="flex flex-1 min-w-[140px] items-center justify-center gap-2 rounded-xl border border-primary-600 bg-primary-50 px-4 py-3 text-sm font-bold text-primary-700 hover:bg-primary-100"
          >
            <Share2 className="h-4 w-4" />
            <span>{t('summary.share')}</span>
          </button>
        </div>

        <div className="border-t border-line pt-3 space-y-2">
          <label className="block text-xs font-bold text-ink">{t('summary.inviteLabel')}</label>
          <div className="flex gap-2">
            <input
              type="text"
              readOnly
              value={inviteUrl}
              dir="ltr"
              className="flex-1 rounded-xl border border-line-strong bg-sand-50 px-3 py-2.5 text-xs text-ink"
            />
            <button
              type="button"
              onClick={handleCopyInvite}
              className="flex items-center gap-1.5 whitespace-nowrap rounded-xl bg-ink px-4 py-2.5 text-xs font-bold text-white hover:bg-ink"
            >
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              <span>{copied ? t('summary.copied') : t('summary.copy')}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
