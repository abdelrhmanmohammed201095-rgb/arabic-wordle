import { ANSWERS_4, ANSWERS_5, VALID_GUESSES_4, VALID_GUESSES_5, WORD_MEANINGS } from '../data/words.js';
import { normalize } from './normalize.js';

export const MAX = 8;
export const VALID = { 4: new Set(VALID_GUESSES_4.map(normalize)), 5: new Set(VALID_GUESSES_5.map(normalize)) };
const entry = word => ({ word, meaning: WORD_MEANINGS[word] });
export const dayNumber = (d = new Date()) =>
  Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);

export function evaluate(guess, target) {
  const g = [...guess], t = [...normalize(target)];
  const res = g.map(() => 'absent'), left = {};
  t.forEach((c, i) => { if (g[i] === c) res[i] = 'correct'; else left[c] = (left[c] || 0) + 1; });
  g.forEach((c, i) => {
    if (res[i] !== 'correct' && left[c] > 0) { res[i] = 'present'; left[c]--; }
  });
  return res;
}

export const dailyGame = day =>
  ({ day, ...entry(ANSWERS_5[(day * 7919) % ANSWERS_5.length]), guesses: [] });

export function randomGame(setting, previous) {
  const len = setting === 'random' ? (Math.random() < 0.5 ? 4 : 5) : Number(setting);
  const pool = (len === 4 ? ANSWERS_4 : ANSWERS_5).filter(w => w !== previous);
  return { ...entry(pool[Math.floor(Math.random() * pool.length)]), guesses: [] };
}

export const status = g =>
  g.guesses.at(-1) === normalize(g.word) ? 'won' : g.guesses.length >= MAX ? 'lost' : 'playing';

export const emptyStats = () =>
  ({ played: 0, wins: 0, streak: 0, max: 0, last: null, dist: Array(MAX).fill(0) });

export function record(s, won, tries, day) {
  const streak = !won ? 0 : day != null && s.last !== day - 1 ? 1 : s.streak + 1;
  return {
    played: s.played + 1, wins: s.wins + (won ? 1 : 0), streak,
    max: Math.max(s.max, streak), last: won ? day ?? null : s.last,
    dist: s.dist.map((n, i) => n + (won && i === tries - 1 ? 1 : 0)),
  };
}
