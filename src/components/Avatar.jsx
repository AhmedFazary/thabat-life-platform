import React from 'react';
import { useLanguage } from '../i18n';

/**
 * صورة الحساب: لو فيه صورة (مرفوعة أو من جوجل) بتظهر، ولو مفيش بتظهر أول حرف
 * من الاسم أبيض على دايرة خضراء — مش مربع فاضي.
 */
export default function Avatar({ src, name, size = 44, rounded = 'rounded-xl', className = '', testId = 'avatar' }) {
  const { t } = useLanguage();
  const letter = (name || '').trim().charAt(0) || t('avatar.fallback');
  return (
    <div
      data-testid={testId}
      className={`flex shrink-0 items-center justify-center bg-primary-600 ${src ? 'overflow-hidden' : ''} ${rounded} ${className}`}
      style={{ width: size, height: size }}
    >
      {src ? (
        <img src={src} alt="" className="h-full w-full object-cover" decoding="async" />
      ) : (
        <span
          data-testid={`${testId}-letter`}
          className="select-none font-bold text-white"
          style={{ fontSize: Math.round(size * 0.46), lineHeight: 1.5 }}
        >
          {letter}
        </span>
      )}
    </div>
  );
}
