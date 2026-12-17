/**
 * بيانات تجريبية للمستخدم + بذرها في localStorage مرة واحدة.
 */

export const DOC_KEY = 'masar-test:doc';
export const WRITES_KEY = 'masar-test:writes';

export const SEED_DOC = {
  profile: { bio: 'ملاحظة سرية فريدة XYZ-7731', avatar: '' },
  habits: [
    {
      id: 'h_seed_1',
      title: 'عادة تجريبية فريدة QQQ-4242',
      category: 'صحة',
      time: 'صباحاً',
      streak: 3,
      subHabits: [{ id: 'sh_1', title: 'فرع تجريبي', done: false }],
      week: { sat: true, sun: false, mon: true, tue: false, wed: false, thu: false, fri: false },
    },
  ],
  badHabits: [
    { id: 'bh_seed', title: 'عادة سيئة تجريبية', durationText: '3 سنين', note: '', cleanDays: 2, steps: [] },
  ],
  prayers: { fajr: true, dhuhr: false, asr: false, maghrib: false, isha: false },
  workTasks: [{ id: 'w_seed', title: 'مهمة شغل تجريبية', project: 'مسار', priority: 'عالية', status: 'todo' }],
  goals: {
    daily: [],
    weekly: [],
    monthly: [],
    yearly: [
      { id: 'g_seed', area: 'الشغل والمشاريع', title: 'هدف سري فريد ZZZ-9001', steps: [], comment: '' },
    ],
  },
  dailyCheckIn: { mood: 'good', energy: 7, focusNote: 'ملاحظة تركيز خاصة' },
  brainScore: 42,
  setupDone: true,
  city: 'Cairo',
};

export function seedIfEmpty() {
  if (localStorage.getItem(DOC_KEY)) return;
  localStorage.setItem(DOC_KEY, JSON.stringify(SEED_DOC));
  localStorage.setItem(WRITES_KEY, '0');
}
