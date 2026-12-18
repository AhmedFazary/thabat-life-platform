import assert from 'node:assert/strict';
import {canCloseDay, minutesUntilClose, closeOpensAt, lightTargets, lightPlan, activity, writeActivity, changeHabit, DAY_CLOSE_HOUR, LIGHT_TARGET_MAX} from '../../src/lib/activity.js';

// Gate: the close action opens at 20:00 local and stays open until midnight.
const at=(h,m=0)=>{const d=new Date(2026,11,18,h,m,0);return d;};
assert.equal(DAY_CLOSE_HOUR,20);
assert.equal(canCloseDay(at(0,0)),false);
assert.equal(canCloseDay(at(14,0)),false);
assert.equal(canCloseDay(at(19,59)),false);
assert.equal(canCloseDay(at(20,0)),true);
assert.equal(canCloseDay(at(23,59)),true);
assert.equal(minutesUntilClose(at(14,0)),360);
assert.equal(minutesUntilClose(at(19,30)),30);
assert.equal(minutesUntilClose(at(20,0)),0);
assert.equal(minutesUntilClose(at(22,0)),0);
assert.equal(closeOpensAt(at(14,0)).getHours(),20);

// Light day target: at most 3 habits, not-done-today first, then weakest of the last week, then list order.
const habits=[{id:'a'},{id:'b'},{id:'c'},{id:'d'},{id:'e'}];
const today='2026-12-18';
const data={habits,calendarLogs:{
  '2026-12-18':{completedHabitIds:['a']},
  '2026-12-17':{completedHabitIds:['a','b']},
  '2026-12-16':{completedHabitIds:['a','b','c']},
}};
const picks=lightTargets(data,today);
assert.equal(picks.length,LIGHT_TARGET_MAX);
assert.deepEqual(picks,['d','e','c'],'weakest untouched habits first, already-done today last');
assert.deepEqual(lightTargets(data,today),picks,'deterministic for the same data');

// One or two habits are fine; no habits means no target.
assert.deepEqual(lightTargets({habits:[{id:'x'}],calendarLogs:{}},today),['x']);
assert.deepEqual(lightTargets({habits:[],calendarLogs:{}},today),[]);

// The stored target drives completion; a light day counts only for what was actually marked.
let state=writeActivity({habits,calendarLogs:{}},today,{mode:'light',lightTargetIds:['d','e']});
assert.deepEqual(lightPlan(state,today),{ids:['d','e'],done:[],complete:false});
state=changeHabit(state,'d',today,today);
assert.equal(lightPlan(state,today).complete,false,'one of two is not complete');
assert.equal(activity(state,today).habitIds.length,1,'points follow what was marked');
state=changeHabit(state,'e',today,today);
assert.equal(lightPlan(state,today).complete,true);
assert.equal(activity(state,today).mode,'light');
assert.equal(activity(state,today).habitIds.length,2);

// A target that was deleted later is ignored instead of blocking the day.
const shrunk=writeActivity(state,today,{lightTargetIds:['d','gone']});
assert.deepEqual(lightPlan(shrunk,today),{ids:['d'],done:['d'],complete:true});
console.log('Day gate opens at 20:00; light day picks up to 3 deterministic habits and completes only on real progress');
