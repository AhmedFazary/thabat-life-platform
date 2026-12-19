import assert from 'node:assert/strict';
import {badHabitMonthStats, nextBadHabitMark} from '../../src/lib/activity.js';

// الدوسة بتلف: فاضي ← بعدت ← رجعت ← فاضي
assert.equal(nextBadHabitMark(undefined), 'clean');
assert.equal(nextBadHabitMark(''), 'clean');
assert.equal(nextBadHabitMark('clean'), 'slip');
assert.equal(nextBadHabitMark('slip'), undefined);

// الشهر اللي لسه مكملش بيتحسب لأخر يوم عدّى، والأيام بتاعة شهر تاني مبتتحسبش
const days = { '2026-12-01': 'clean', '2026-12-02': 'clean', '2026-12-03': 'slip', '2026-11-30': 'clean', '2027-01-01': 'clean' };
let s = badHabitMonthStats(days, '2026-12', '2026-12-10');
assert.deepEqual([s.clean, s.slips, s.tracked, s.daysInMonth, s.elapsed, s.isCurrent], [2, 1, 3, 31, 10, true]);
assert.equal(s.untracked, 7, 'الأيام اللي لسه متسجلتش = اللي عدّت ناقص المتسجل');

// شهر خلص: بيتحسب على طول الشهر
s = badHabitMonthStats({ '2026-11-02': 'slip' }, '2026-11', '2026-12-10');
assert.deepEqual([s.clean, s.slips, s.elapsed, s.isCurrent, s.daysInMonth, s.untracked], [0, 1, 30, false, 30, 29]);

// شهر جاي: مفيش أيام عدّت
s = badHabitMonthStats({}, '2027-01', '2026-12-10');
assert.deepEqual([s.elapsed, s.isFuture, s.untracked], [0, true, 0]);

// عدد أيام الشهر صح، وفبراير الكبيسة 29
assert.equal(badHabitMonthStats({}, '2028-02', '2028-03-01').daysInMonth, 29);
assert.equal(badHabitMonthStats({}, '2026-02', '2026-03-01').daysInMonth, 28);
assert.equal(badHabitMonthStats(null, '2026-12', '2026-12-01').clean, 0);
console.log('Bad habit month: mark cycle, partial month, per-month history');
