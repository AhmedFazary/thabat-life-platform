import React, { useEffect, useMemo, useState } from 'react';
import { Shield, ShieldCheck, ArrowUp, ArrowDown, Eye, EyeOff } from 'lucide-react';
import { useLanguage } from '../i18n';
import { pluralCount } from '../i18n/strings.js';
import { TIERS, clampTier, rankEntries, standingFor, publicEntry, MAX_TIER, DEMOTE_COUNT, PROMOTE_COUNT } from '../lib/leaderboard';
import { weekStartKey, weeklyXp } from '../lib/xp';
import { publishLeagueEntry, fetchLeagueEntries, removeLeagueEntry } from '../firebase';

export default function LeaderboardTab({ ctx }) {
  const { t, lang } = useLanguage();
  const { data, setData, session, overallStreak } = ctx;
  const uid = session?.uid || '';
  const week = weekStartKey();
  const tier = clampTier(data?.leagueTier);
  const xp = useMemo(() => weeklyXp(data, week), [data, week]);
  const visible = data?.showInLeaderboard !== false;
  const [entries, setEntries] = useState([]);
  const [state, setState] = useState('loading');

  useEffect(() => {
    let alive = true;
    const run = async () => {
      try {
        if (uid && visible) {
          await publishLeagueEntry(uid, week, publicEntry({ uid, name: session?.name || data?.profile?.name, photo: data?.profile?.avatar || session?.photo, xp: xp.total, streak: overallStreak?.count || 0 }));
        } else if (uid && !visible) {
          await removeLeagueEntry(uid, week);
        }
        const rows = await fetchLeagueEntries(week);
        if (!alive) return;
        setEntries(rows);
        setState('ready');
      } catch {
        if (alive) setState('error');
      }
    };
    run();
    return () => { alive = false; };
  }, [uid, week, visible, xp.total, overallStreak?.count, session?.name, session?.photo, data?.profile?.avatar]);

  const ranked = useMemo(() => rankEntries(entries), [entries]);
  const total = ranked.length;

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-line bg-card p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-extrabold text-ink">{t('league.header', { tier: t(TIERS[tier].nameKey) })}</h2>
            <p className="text-[11px] text-ink-muted">{t('league.reset')}</p>
          </div>
          <button
            type="button"
            onClick={() => setData((prev) => ({ ...prev, showInLeaderboard: prev.showInLeaderboard === false }))}
            aria-pressed={visible}
            data-testid="league-visibility"
            className={`flex items-center gap-1.5 rounded-xl border px-3 py-2 text-[11px] font-bold ${visible ? 'border-primary-200 bg-primary-50 text-primary-800' : 'border-line bg-sand-50 text-ink-muted'}`}
          >
            {visible ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
            {t('league.showMe')}
          </button>
        </div>
        <div className="mt-3 flex items-end justify-between gap-1" data-testid="league-tiers">
          {TIERS.map((item, index) => {
            const locked = index > tier;
            return (
              <div key={item.id} className="flex flex-1 flex-col items-center gap-1">
                <span className={locked ? 'text-line-strong' : ''} style={locked ? undefined : { color: item.color }} data-locked={locked ? 'true' : 'false'}>
                  {index === tier ? <ShieldCheck size={32} /> : <Shield size={32} />}
                </span>
                <span className={`text-[10px] font-bold ${locked ? 'text-ink-muted/60' : 'text-ink'}`}>{t(item.nameKey)}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="rounded-2xl border border-line bg-card shadow-sm" data-testid="league-list">
        {state === 'loading' && <p className="p-4 text-xs text-ink-muted">{t('league.loading')}</p>}
        {state === 'error' && <p className="p-4 text-xs text-danger-700">{t('league.error')}</p>}
        {state === 'ready' && total === 0 && <p className="p-4 text-xs text-ink-muted">{t('league.empty')}</p>}
        {state === 'ready' && ranked.map((row, index) => {
          const isMine = row.uid === uid;
          const standing = standingFor(row.rank, total);
          const prev = ranked[index - 1];
          const showPromote = row.rank === 1 || (prev && !standingFor(prev.rank, total).promote && standing.promote);
          const showDemote = prev && !standingFor(prev.rank, total).demote && standing.demote;
          return (
            <React.Fragment key={row.uid}>
              {showPromote && (
                <div className="flex items-center gap-2 border-y border-primary-200 bg-primary-50 px-3 py-1.5 text-[11px] font-bold text-primary-800" data-testid="promote-divider">
                  <ArrowUp className="h-3.5 w-3.5" />{t('league.promoteZone')}<ArrowUp className="h-3.5 w-3.5" />
                </div>
              )}
              {showDemote && (
                <div className="flex items-center gap-2 border-y border-danger-200 bg-danger-50 px-3 py-1.5 text-[11px] font-bold text-danger-700" data-testid="demote-divider">
                  <ArrowDown className="h-3.5 w-3.5" />{t('league.demoteZone')}
                </div>
              )}
              <div data-testid="league-row" data-rank={row.rank} className={`flex items-center gap-2 border-b border-line px-3 py-2 last:border-b-0 ${isMine ? 'bg-primary-100' : ''}`}>
                <span className="w-5 shrink-0 text-center text-[11px] font-bold text-ink-muted">{row.rank}</span>
                {row.photo
                  ? <img src={row.photo} alt="" className="h-9 w-9 shrink-0 rounded-full object-cover" />
                  : <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary-600 text-sm font-extrabold text-white">{(row.initial || '?').slice(0, 1)}</span>}
                <div className="min-w-0 flex-1">
                  <div className={`truncate text-xs font-bold ${isMine ? 'text-primary-900' : 'text-ink'}`}>{row.displayName}{isMine ? ` · ${t('league.you')}` : ''}</div>
                  <div className="text-[10px] text-ink-muted">{pluralCount(lang, row.streak, 'day')}</div>
                </div>
                <span className="shrink-0 text-xs font-extrabold text-primary-700">{pluralCount(lang, row.xp, 'xp')}</span>
              </div>
            </React.Fragment>
          );
        })}
      </div>
      <p className="text-[11px] text-ink-muted">{t('league.note', { promote: PROMOTE_COUNT, demote: DEMOTE_COUNT, max: MAX_TIER + 1 })}</p>
    </div>
  );
}
