import { XP_RULES } from './xp.js';

// الدوري: خمس مستويات، أول 10 بيترقوا وآخر 5 بينزلوا، والدوري الأسبوعي 30 واحد.
export const TIERS = [
  { id: 'bronze', nameKey: 'league.tier.bronze', color: '#B08968' },
  { id: 'silver', nameKey: 'league.tier.silver', color: '#9CA3AF' },
  { id: 'gold', nameKey: 'league.tier.gold', color: '#D4A017' },
  { id: 'platinum', nameKey: 'league.tier.platinum', color: '#6E8E71' },
  { id: 'diamond', nameKey: 'league.tier.diamond', color: '#4F6F52' },
];
export const LEAGUE_SIZE = 30;
export const PROMOTE_COUNT = 10;
export const DEMOTE_COUNT = 5;
export const MAX_TIER = TIERS.length - 1;

export const clampTier = (tier) => Math.min(MAX_TIER, Math.max(0, Number(tier) || 0));

export function rankEntries(entries) {
  return [...(entries || [])]
    .filter((entry) => entry && typeof entry.uid === 'string')
    .sort((a, b) => (Number(b.xp) || 0) - (Number(a.xp) || 0) || String(a.displayName || '').localeCompare(String(b.displayName || '')))
    .map((entry, index) => ({ ...entry, rank: index + 1, xp: Number(entry.xp) || 0, streak: Number(entry.streak) || 0 }));
}

export function standingFor(rank, total) {
  if (!total) return { promote: false, demote: false };
  return {
    promote: rank <= Math.min(PROMOTE_COUNT, total),
    demote: total > PROMOTE_COUNT + DEMOTE_COUNT && rank > total - DEMOTE_COUNT,
  };
}

export function nextTier(tier, rank, total) {
  const current = clampTier(tier);
  const standing = standingFor(rank, total);
  if (standing.promote && current < MAX_TIER) return current + 1;
  if (standing.demote && current > 0) return current - 1;
  return current;
}

export const initialOf = (name) => String(name || '?').trim().slice(0, 1).toUpperCase();

// اللي بيتكتب في المتصدرين وبس: مفيش إيميل ولا أي حاجة تانية من مستند المستخدم.
export function publicEntry({ uid, name, photo, xp, streak }) {
  const displayName = String(name || '').trim().slice(0, 40);
  return {
    uid,
    displayName: displayName || '—',
    initial: initialOf(displayName),
    photo: /^https?:\/\//.test(String(photo || '')) ? String(photo).slice(0, 400) : '',
    xp: Math.max(0, Math.round(Number(xp) || 0)),
    streak: Math.max(0, Math.round(Number(streak) || 0)),
    rules: XP_RULES.taskCapPerDay,
  };
}
