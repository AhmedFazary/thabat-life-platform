# i18n migration guide (Arabic + English)

The app ships two languages with one shared string table. Arabic is the default; the choice is
remembered on the device in `localStorage['masar:lang']` (never in the user's data document and
never in Firebase).

## Pieces

- `src/i18n/strings.js` — `LANGUAGES` (id, label, dir, locale), `STRINGS.ar`, `STRINGS.en`,
  `formatText(template, values)` for `{name}` interpolation.
- `src/i18n/index.jsx` — `LanguageProvider`, `useLanguage()` → `{lang, dir, locale, t, setLanguage, toggle}`.
  The provider writes `document.documentElement.lang` and `.dir`, so the whole layout mirrors.
- Provider is mounted in `src/main.jsx` and `tests/mock/main.jsx`.

## Rules

1. Every user-facing string goes in `STRINGS` under both `ar` and `en` with the same key.
   `tests/i18n/unit.mjs` fails when the key sets differ or a value is empty.
2. **Arabic values must be the exact text that was in the code before migration.** The existing
   browser tests find elements by their Arabic names (`اقفل اليوم`, `فلوسي`, `تمت`, …), so copying
   the literal into `ar` keeps every test green while the migration is in progress.
3. In a component: `const {t, locale} = useLanguage();` then `t('day.close')`.
   For JSX text nodes use `{t('key')}`; for attributes `aria-label={t('key')}`.
4. Interpolation: `t('day.points', {n: 10})` with `'day.points': '{n} نقطة'`.
   Do not build sentences by concatenation when word order differs between languages; put the whole
   sentence in one key and pass the pieces as values (`day.gate`, `dash.spent`).
5. Dates and numbers: replace `'ar-EG'` / `'ar-EG-u-nu-latn'` with `locale` from `useLanguage()`.
   Latin digits are kept in both languages (that is the existing design).
6. Module-scope label arrays (e.g. `GROUP_DEFS` in `TaskList.jsx`) must not hold text: store
   `labelKey` and call `t(labelKey)` inside the component.
7. Never translate user data: habit/task/note/goal titles, names, project names typed by the user,
   and anything coming from Firebase stay exactly as typed. Only literals in the source are translated.
8. Keys are grouped by screen: `app.*`, `auth.*`, `day.*`, `matrix.*`, `points.*`, `dash.*`,
   `tasks.*`, `common.*`.

## Done so far

- App shell: app name, tab labels, more-menu labels and descriptions, header labels, language toggle
  (`data-testid="lang-toggle"`), `dir` on the app root.
- `AuthScreen.jsx` — full card, errors, reset notice, own language button.
- `ActivityCards.jsx` — DayCard, MonthMatrix, PointsDashboard (gate, light day, streaks, freezes).
- `DashboardTab.jsx` — week bar, top tasks/habits, money card, locale numbers.
- `TaskList.jsx` — groups, due labels, actions, add form, completed section.
- `NotesTab.jsx` — title, search, composer, photo budget, toasts, empty state.
- `HabitsTab.jsx` — composer, edit row, branches, weekly table. Category **stored values stay Arabic**
  (`صحة`, `تطوير`, `شغل`, `عبادة`); only the option labels are translated (`habit.cat.*`). Do the same for
  every stored enum (payment methods, finance categories, task priorities/status, prayer names).
- `ActivityCards.jsx` `PeriodNav` — it is a component, so it needs its own `useLanguage()`.
- `StatsTab.jsx` — period switch (`PERIODS` now holds `labelKey`), completion card, tasks card, tip card,
  year-to-date line, chart titles and series/column names.

## Still Arabic-only (next in this order)

1. `WorkTab.jsx`, `FinanceTab.jsx`
2. `SharedExpenseSheet.jsx`, `QuickCapture.jsx`
3. `ProfileModal.jsx`, `OnboardingModal.jsx`
4. `FirstRunSetup.jsx`, `ShareSummaryModal.jsx`
5. `PrayersTab.jsx`, `GoalsTab.jsx`, `BadHabitsTab.jsx`, `CalendarTab.jsx`, `BrainTab.jsx`, `FlipClock.jsx`
6. `App.jsx` remaining literals (toasts, empty states, loading screens, the Firebase-setup error screen)
7. `src/constants/data.js` — daily tips, riddles, categories, prayer names, mood labels. These are data,
   not JSX: convert each list to `{ar: [...], en: [...]}` (or `labelKey`), and pick by `lang`.
8. `src/lib/financeParse.js` — the parser currently returns Arabic `reason` strings. Change it to return
   `reasonCode` and map codes to `finance.reason.*` keys in the UI (`FinanceTab`, `SharedExpenseSheet`).
   Keep `ok/amount/type/method` behaviour identical; `tests/finance/*` assert those only.
9. `src/lib/pwa.js`, `src/lib/images.js`, `src/lib/reminder.js` — user-facing messages to keys.

## Verifying

```
node tests/i18n/unit.mjs                 # key parity + interpolation
node node_modules/vite/bin/vite.js build --config vite.pwa.config.js
node tests/i18n/browser.mjs              # switch, direction, persistence, both widths
node tests/activity/browser.mjs          # day close/light/points in Arabic (regression)
node tests/auth/browser.mjs
node tests/menu/run.mjs
```

Then, once every screen is migrated: run the whole suite with `masar:lang=en` seeded through
`context.addInitScript` (assert no Arabic left in `body.innerText`, except user data), and capture
screenshots at 390 / 820 / 1280 in both languages. The month habit matrix and the finance sheet are
the two layouts to inspect first, because they carry sticky columns and a side legend.

## Two mistakes this migration already made (do not repeat)

1. Adding `const {t} = useLanguage();` without adding the import. The page dies with
   "useLanguage is not defined" and only the browser suites catch it. `tests/i18n/unit.mjs` now fails on
   any file that calls `useLanguage(` without importing it.
2. Renaming an `aria-label` that a test uses as a locator (`aria-label="جدول عادات الشهر"` became the
   section title text). Keep the old accessible names in their own keys (`matrix.regionAria`) so
   locators do not move while the copy is being reworked.

## Gotchas

- Playwright's `clock.install()` freezes the timers Playwright itself uses for auto-waiting: use
  `context.clock.setFixedTime(...)` plus `page.reload()` when a test needs a different time of day.
- After a reload, wait for the actual condition (e.g. the enabled close button), not just for the
  section to exist, or the assertion reads the old DOM.
- `localStorage` writes are debounced ~600ms in the app; tests sleep ~950ms before reading.

## Handoff 2 (this pass)

Everything in "Still Arabic-only" above is migrated except where noted. What is still Arabic on purpose is
**stored data** (category/priority/project values, transaction `source` labels, goal areas, default seed
values) and the **Arabic recognisers** (parser regexes, quick-capture keywords). Display code maps stored
Arabic values to keys (`finance.source.*`, `onb.area.*`, `habit.cat.*`, `expcat.*`).

- Parsers return `reasonCode` (`emptyMessage`, `noAmount`, `emptyFile`, `noRows`); the UI maps it to `finance.reason.*`.
  Default titles come from the caller (`opts.titles`) so English users get English titles.
- English content lives in `src/constants/data.js` (`DAILY_TIPS_EN`, `FULL_RIDDLES_EN_BY_LEVEL`, seed habits,
  `generateSmartGoalStepsEn`). New accounts seed from `localStorage['masar:lang']`; existing data is never rewritten.
- `src/lib/location.js` + the prayers "use my location" button (`data-testid="use-location"`): coordinates are used for one
  request, nearest listed city within 80 km becomes `data.city` (same stored shape), otherwise times load by coordinates
  without storing anything.
- `@vercel/analytics` is rendered from `main.jsx` (`<Analytics />`); it draws nothing.
- Verify without a browser: `node tests/i18n/unit.mjs && node tests/i18n/location-unit.mjs`.
