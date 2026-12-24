// All player data lives in this one object, in localStorage, on the device.
// Phase 1 stores nothing on a server, which is also the whole GDPR story:
// "delete everything" is one key removal and it is genuinely gone.

import { uid } from './util.js';

const KEY = 'doppel.v1';

export const FRESH = () => ({
  v: 1,
  id: uid(),
  created: Date.now(),
  lang: (navigator.language || 'en').toLowerCase().startsWith('nl') ? 'nl' : 'en',
  consent: null,            // { adult, aiDisclosed, at }
  name: '',
  answers: [],              // { qid, text, at, trainable }
  corrections: [],          // { qid, twin, verdict, rewrite, at }
  tells: [],                // friend tell ids, most recent last
  lessons: 0,
  rounds: [],               // { rid, at, qids }
  guesses: [],              // { rid, qid, choseTwin, lessonsAt, at }
  interest: { couples: 0 },
  loopDay: null,
  seenIntro: false
});

let state = load();

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return FRESH();
    const s = JSON.parse(raw);
    return Object.assign(FRESH(), s);
  } catch (e) { return FRESH(); }
}

export function get() { return state; }

export function save(mutator) {
  if (typeof mutator === 'function') mutator(state);
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  return state;
}

export function wipe() {
  try { localStorage.removeItem(KEY); } catch (e) {}
  state = FRESH();
  return state;
}

// --- derived numbers ---

export const MIN_GUESSES = 10;

export function foolRate(s = state, filter = null) {
  const g = filter ? s.guesses.filter(filter) : s.guesses;
  if (!g.length) return { rate: null, n: 0 };
  const fooled = g.filter(x => x.choseTwin).length;
  return { rate: fooled / g.length, n: g.length, fooled };
}

// The honest check: is the twin actually better than it was at lesson 1?
export function foolRateByEra(s = state) {
  return {
    early: foolRate(s, g => (g.lessonsAt || 0) <= 3),
    late: foolRate(s, g => (g.lessonsAt || 0) >= 10)
  };
}

export const LEVELS = [
  { id: 'strangers',  minGuesses: 0,   minRate: 0 },
  { id: 'friends',    minGuesses: 10,  minRate: 0.25 },
  { id: 'bestfriend', minGuesses: 25,  minRate: 0.35 },
  { id: 'partner',    minGuesses: 50,  minRate: 0.45 },
  { id: 'groupchat',  minGuesses: 100, minRate: 0.5 }
];

export function level(s = state) {
  const { rate, n } = foolRate(s);
  let cur = LEVELS[0];
  for (const l of LEVELS) if (n >= l.minGuesses && (rate || 0) >= l.minRate) cur = l;
  const idx = LEVELS.indexOf(cur);
  return { current: cur, index: idx, next: LEVELS[idx + 1] || null };
}

export function todayKey() { return new Date().toISOString().slice(0, 10); }
export function loopDoneToday(s = state) { return s.loopDay === todayKey(); }

// Every fourth taught answer is held back: never used to build the twin,
// only used to check that it is really improving.
export function isHoldout(s = state) { return (s.answers.length + 1) % 4 === 0; }
