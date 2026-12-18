import React, { useState } from 'react';
import { MessageSquareLock, ShieldCheck, X, ArrowRight } from 'lucide-react';
import { useLanguage } from '../i18n';

/**
 * إفصاح واضح قبل طلب إذن الرسائل — مطلوب لسياسة جوجل بلاي (SMS-based money management).
 * بيشرح بالعربي والإنجليزي: إيه اللي بيتقرا بالظبط، وإيه اللي مش بيتقرا، وإيه اللي بيحصل فيه.
 * مفيش طلب إذن قبل ما المستخدم يوافق بنفسه (checkbox + زرار).
 * وجواه صفحة سياسة الخصوصية كاملة.
 */
const COPY = {
  ar: {
    title: 'قراءة رسائل البنوك والمحافظ',
    subtitle: 'عشان الحركة تتسجّل في «فلوسي» من غير ما تكتبها بإيدك.',
    whatTitle: 'إيه اللي بنقراه',
    what: [
      'رسائل SMS الجاية من البنوك والمحافظ بس (فودافون كاش، إنستاباي، اتصالات كاش، أورنج كاش، وأرقام البنوك القصيرة).',
      'بنقرا المبلغ والتاريخ واسم التاجر/الجهة عشان نجهّز لك الحركة.',
    ],
    notTitle: 'إيه اللي مش بنقراه',
    not: [
      'أي رسالة من أي رقم تاني بتتجاهل فورًا وبتتمسح من غير ما تتخزن ولا تتبعت.',
      'مفيش إرسال رسائل من التطبيق خالص، ومفيش قراءة لرسايل قديمة عندك.',
      'مفيش رفع لأي سيرفر: التحليل بيحصل على تليفونك.',
    ],
    saveTitle: 'مفيش حفظ من غير موافقتك',
    save: 'الحركة بتظهر لك متعبّاة قبل الحفظ، ومش بتتسجل غير لما تضغط «حفظ».',
    agree: 'أوافق على قراءة رسائل البنوك والمحافظ عشان تسجيل الحركات.',
    cta: 'موافق، فعّل القراءة',
    later: 'مش دلوقتي',
    privacy: 'سياسة الخصوصية',
    privacyTitle: 'سياسة الخصوصية — قراءة الرسائل',
    privacyBody: [
      'آخر تحديث: ديسمبر 2026',
      '1) إيه اللي بنجمعه: التطبيق بيقرا رسائل SMS الجاية من مرسلين ماليين (بنوك ومحافظ إلكترونية في مصر) بس، وده بعد إذنك الصريح من إعدادات أندرويد.',
      '2) إيه اللي بنعمله بيها: بنستخرج المبلغ والتاريخ والنوع واسم الجهة عشان نعرض لك حركة متعبّاة في شاشة «فلوسي» لتأكيدها أو تعديلها.',
      '3) إيه اللي مش بنعمله: مش بنبعت ولا بنستقبل رسائل SMS بالنيابة عنك، ومش بنقرا رسايل من أي رقم مش مالي، ومش بنخزّن نص الرسائل على أي سيرفر.',
      '4) التخزين: نص الرسالة بيفضل على تليفونك في مساحة التطبيق لحد ما تفتحه وتأكّد الحركة أو تلغيها. الحركات اللي بتوافق عليها بتتحفظ في حسابك في «مَسار» زي أي حركة بتضيفها بإيدك.',
      '5) المشاركة: مفيش مشاركة لأي طرف تالت، ومفيش إعلانات، ومفيش تحليلات لرسايلك.',
      '6) السيطرة: تقدر توقف القراءة في أي وقت من إعدادات أندرويد ← التطبيقات ← مَسار ← الأذونات ← الرسائل، أو من جوه التطبيق.',
      '7) التواصل: لأي سؤال عن الخصوصية، كلّم صاحب التطبيق من نفس رقم الواتساب/التليجرام اللي وصلك منه التطبيق.',
    ],
    close: 'تمام',
    whyNote: 'الإذن بيظهر في أندرويد باسم «الرسائل»، وتقدر ترفضه والتطبيق يفضل شغال بالتسجيل اليدوي.',
  },
  en: {
    title: 'Read bank and wallet SMS',
    subtitle: 'So a movement lands in Finance without you typing it.',
    whatTitle: 'What we read',
    what: [
      'Only SMS from banks and wallets (Vodafone Cash, InstaPay, Etisalat Cash, Orange Cash, and bank short codes).',
      'We read the amount, date and merchant/payee so we can prepare the movement for you.',
    ],
    notTitle: 'What we never read',
    not: [
      'Any message from any other number is dropped immediately and never stored or sent.',
      'The app never sends SMS, and never reads your older messages.',
      'Nothing is uploaded: parsing happens on your phone.',
    ],
    saveTitle: 'Nothing is saved without you',
    save: 'The movement appears prefilled for review, and is only saved when you tap Save.',
    agree: 'I agree to let the app read bank and wallet SMS to record movements.',
    cta: 'Agree and turn on',
    later: 'Not now',
    privacy: 'Privacy policy',
    privacyTitle: 'Privacy policy — SMS access',
    privacyBody: [
      'Last updated: December 2026',
      '1) What we collect: the app reads SMS that arrive from financial senders (Egyptian banks and e-wallets) only, after your explicit Android permission.',
      '2) What we do with it: we extract the amount, date, type and payee to show you a prefilled movement in Finance for you to confirm or edit.',
      '3) What we never do: we do not send or receive SMS on your behalf, do not read messages from non-financial senders, and do not store message text on any server.',
      '4) Storage: message text stays in the app storage on your phone until you open the app and confirm or discard the movement. Movements you approve are saved to your Masar account like any movement you enter yourself.',
      '5) Sharing: no third parties, no ads, no analytics on your messages.',
      '6) Control: turn reading off any time in Android Settings → Apps → Masar → Permissions → SMS, or from inside the app.',
      '7) Contact: for any privacy question, reach the app owner on the same WhatsApp/Telegram number the app came from.',
    ],
    close: 'Done',
    whyNote: 'Android shows this as the "SMS" permission. You can decline and keep using the app with manual entry.',
  },
};

export default function BankSmsGate({ open, onAgree, onLater }) {
  const { lang, dir } = useLanguage();
  const copy = COPY[lang] || COPY.ar;
  const [agreed, setAgreed] = useState(false);
  const [view, setView] = useState('disclosure');
  const [busy, setBusy] = useState(false);

  if (!open) return null;

  const handleAgree = async () => {
    if (!agreed || busy) return;
    setBusy(true);
    try {
      await onAgree?.();
    } finally {
      setBusy(false);
      setAgreed(false);
      setView('disclosure');
    }
  };

  return (
    <div dir={dir} className="fixed inset-0 z-[60] flex items-end justify-center bg-ink/40 p-0 sm:items-center sm:p-4">
      <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-card p-6 text-ink shadow-2xl sm:rounded-3xl">
        {view === 'disclosure' ? (
          <>
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary-600 text-white">
                  <MessageSquareLock size={22} />
                </span>
                <div>
                  <h2 className="text-lg font-bold">{copy.title}</h2>
                  <p className="text-[13px] text-ink-muted">{copy.subtitle}</p>
                </div>
              </div>
              <button type="button" onClick={onLater} aria-label={copy.later} className="rounded-full p-2 text-ink-muted hover:bg-sand-100">
                <X size={18} />
              </button>
            </div>

            <section className="mt-5 rounded-2xl border border-line bg-sand-50 p-4">
              <h3 className="flex items-center gap-2 text-sm font-bold text-primary-800">
                <ShieldCheck size={16} /> {copy.whatTitle}
              </h3>
              <ul className="mt-2 space-y-1.5 text-[13px] leading-6 text-ink">
                {copy.what.map((line) => (
                  <li key={line}>• {line}</li>
                ))}
              </ul>
            </section>

            <section className="mt-3 rounded-2xl border border-line bg-card p-4">
              <h3 className="text-sm font-bold text-ink">{copy.notTitle}</h3>
              <ul className="mt-2 space-y-1.5 text-[13px] leading-6 text-ink-muted">
                {copy.not.map((line) => (
                  <li key={line}>• {line}</li>
                ))}
              </ul>
            </section>

            <section className="mt-3 rounded-2xl border border-primary-100 bg-primary-50 p-4">
              <h3 className="text-sm font-bold text-primary-800">{copy.saveTitle}</h3>
              <p className="mt-1 text-[13px] leading-6 text-ink">{copy.save}</p>
            </section>

            <label className="mt-4 flex cursor-pointer items-start gap-2.5 text-[13px] leading-6 text-ink">
              <input
                type="checkbox"
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
                className="mt-1 h-4 w-4 shrink-0 accent-primary-600"
              />
              <span>{copy.agree}</span>
            </label>

            <p className="mt-2 text-[12px] leading-5 text-ink-muted">{copy.whyNote}</p>

            <div className="mt-4 flex items-center gap-2">
              <button
                type="button"
                onClick={handleAgree}
                disabled={!agreed || busy}
                className="flex-1 rounded-2xl bg-primary-600 px-4 py-3 text-sm font-bold text-white disabled:opacity-40"
              >
                {copy.cta}
              </button>
              <button type="button" onClick={onLater} className="rounded-2xl border border-line px-4 py-3 text-sm font-bold text-ink-muted">
                {copy.later}
              </button>
            </div>

            <button
              type="button"
              onClick={() => setView('privacy')}
              className="mt-3 flex w-full items-center justify-center gap-1 text-[12px] font-bold text-primary-800 underline"
            >
              {copy.privacy} <ArrowRight size={12} className="rtl:rotate-180" />
            </button>
          </>
        ) : (
          <>
            <div className="flex items-start justify-between gap-3">
              <h2 className="text-lg font-bold">{copy.privacyTitle}</h2>
              <button type="button" onClick={() => setView('disclosure')} aria-label={copy.close} className="rounded-full p-2 text-ink-muted hover:bg-sand-100">
                <X size={18} />
              </button>
            </div>
            <div className="mt-4 space-y-2.5 text-[13px] leading-6 text-ink">
              {copy.privacyBody.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </div>
            <button type="button" onClick={() => setView('disclosure')} className="mt-5 w-full rounded-2xl bg-primary-600 px-4 py-3 text-sm font-bold text-white">
              {copy.close}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
