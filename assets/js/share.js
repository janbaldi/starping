// Share links carry the round inside the URL. No server, no database, no
// account for friends — which is exactly the Phase 1 question we are testing.
// A round link contains only that round's questions and the two answers.
// A verdict link carries only counts and tells, never the friend's identity.

import { b64urlEncode, b64urlDecode, rng, uid } from './util.js';
import { BY_ID } from './questions.js';
import { twinAnswer } from './twin.js';

export function buildRound(state, size = 3) {
  const answered = state.answers.filter(a => a.text && BY_ID[a.qid]);
  if (!answered.length) return null;
  // Held-back answers go first: they were never used to build the twin, so
  // they are the only honest material for a test.
  const byQ = new Map();
  answered.forEach(a => byQ.set(a.qid, a));
  const pool = [...byQ.values()].sort((a, b) => (a.trainable === false ? -1 : 1) - (b.trainable === false ? -1 : 1));
  const chosen = pool.slice(0, size);
  const rid = uid();
  return {
    v: 1, rid, n: state.name || '?', l: state.lang, ls: state.lessons || 0,
    i: chosen.map(a => ({
      k: a.qid,
      q: BY_ID[a.qid][state.lang].q,
      r: a.text,
      t: twinAnswer(state, a.qid, rid).text
    }))
  };
}

export const roundLink = (round) =>
  location.origin + location.pathname + '#g=' + b64urlEncode(round);

export const verdictLink = (verdict) =>
  location.origin + location.pathname + '#v=' + b64urlEncode(verdict);

export function readHash() {
  const h = location.hash.slice(1);
  const m = /^([gv])=(.+)$/.exec(h);
  if (!m) return null;
  try { return { kind: m[1], data: b64urlDecode(m[2]) }; } catch (e) { return null; }
}

// Which side the real answer sits on. Deterministic from the round id so the
// friend cannot learn anything from reloading.
export const realFirst = (rid, qid) => rng(`${rid}:${qid}`)() < 0.5;
