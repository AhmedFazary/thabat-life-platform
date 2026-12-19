import assert from 'node:assert/strict';
import {composeHabitTime, formatHabitTime, parseHabitTime, splitHabitTime} from '../../src/lib/habitTime.js';

// التخزين 24 ساعة، والعرض بلغة التطبيق
assert.equal(composeHabitTime('9', '00', 'pm'), '21:00');
assert.equal(composeHabitTime('12', '05', 'am'), '00:05');
assert.equal(composeHabitTime('12', '30', 'pm'), '12:30');
assert.deepEqual(splitHabitTime('21:00'), {hour: '9', minute: '00', period: 'pm'});
assert.deepEqual(splitHabitTime('00:05'), {hour: '12', minute: '05', period: 'am'});
assert.deepEqual(splitHabitTime(''), {hour: '', minute: '', period: 'am'});

// القيم الغلط بترجع فاضي، ومفيش وقت بيطلع NaN
assert.equal(parseHabitTime('24:00'), null);
assert.equal(parseHabitTime('9:0'), null);
assert.equal(parseHabitTime('صباحاً'), null);
assert.equal(formatHabitTime('', 'ar-EG'), '');
assert.equal(formatHabitTime('صباحاً', 'ar-EG'), 'صباحاً');

// نفس اللحظة بلغتين
assert.match(formatHabitTime('21:00', 'ar-EG'), /٩|9/);
assert.match(formatHabitTime('21:00', 'en-GB'), /9:00\s*PM/i);
assert.match(formatHabitTime('09:05', 'en-GB'), /9:05\s*AM/i);
console.log('Habit time: 24h storage, locale display, legacy text untouched');
