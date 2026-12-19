// اسم العرض حسب لغة الواجهة: العربي لو موجود، وإلا الإنجليزي، والعكس.
const AR_DEFAULT = {
  ahmed: 'أحمد', ahmad: 'أحمد', mohamed: 'محمد', mohammed: 'محمد', mahmoud: 'محمود',
  mostafa: 'مصطفى', omar: 'عمر', ali: 'علي', hassan: 'حسن', hussein: 'حسين',
  youssef: 'يوسف', karim: 'كريم', khaled: 'خالد', sara: 'سارة', mariam: 'مريم', maryam: 'مريم',
};

export function arabicDefaultFor(name) {
  const key = String(name || '').trim().toLowerCase().split(/\s+/)[0] || '';
  return AR_DEFAULT[key] || '';
}

// بيعرض الاسم المناسب للغة، ولو فيه اسم واحد بس بيرجع ليه.
export function displayName(profile, lang) {
  const ar = String(profile?.nameAr || '').trim();
  const en = String(profile?.name || '').trim();
  if (lang === 'ar') return ar || arabicDefaultFor(en) || en;
  return en || ar;
}
