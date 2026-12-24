// The twin engine.
//
// Phase 1 runs entirely on the device: no API key, no server, no cost. It is
// built as a faithful stand-in for the hosted model, not as a different thing.
// `buildContext()` assembles exactly the payload a hosted model would get
// (style profile + relevant past answers + corrections + friend tells), and
// `render()` is the only part that would be replaced by an API call. The app
// can show that payload to the player, which is also our AI-transparency story.

import { rng, pick, clamp, words, EMOJI_RE } from './util.js';
import { BY_ID } from './questions.js';

const POLITE_EN = [/\bthank you so much\b/gi, /\bthank you\b/gi, /\bthat is (?:very |really )?(?:nice|kind) of you\b/gi, /\bthat is really kind\b/gi, /\bI appreciate it\b/gi, /\bI would say\b/gi, /\bperhaps\b/gi, /^oh\b/gi];
const POLITE_NL = [/\bdankjewel\b/gi, /\bdank je\b/gi, /\bdat is (?:echt )?(?:lief|vriendelijk) van je\b/gi, /\bik waardeer het\b/gi, /\bik zou zeggen\b/gi, /\bmisschien\b/gi, /^oh\b/gi];
const HEDGE_EN = [/\bI think\b/gi, /\bI believe\b/gi, /\bquite\b/gi, /\bslightly\b/gi, /\ba little\b/gi, /\bprobably\b/gi, /\btend to\b/gi, /\busually\b/gi];
const HEDGE_NL = [/\bik denk dat\b/gi, /\bik vind dat\b/gi, /\bbest\b/gi, /\blichtjes\b/gi, /\been beetje\b/gi, /\bwaarschijnlijk\b/gi, /\bmeestal\b/gi];
const LAUGH = /\b(haha+|hahah\w*|lol|lmao|hihi|ofc)\b/gi;
// Only discourse markers are ever borrowed from a player's own words. Pulling
// an arbitrary noun out of one answer and dropping it into another is how a
// generator starts sounding broken instead of human.
const MARKERS = {
  en: ['ngl','tbh','honestly','literally','basically','idk','lol','haha','fr','genuinely','actually','obviously','apparently','pls','kinda','sorta','ok','anyway'],
  nl: ['ngl','echt','gewoon','eerlijk','serieus','tbh','idk','lol','haha','sowieso','blijkbaar','ofwa','allez','nogal','toch','gwn','ok']
};
const STOP = new Set(('the a an and or but i you it is am are was were to of in on at for with my me that this so just not no yes do does did be been have has had will would can could should it\'s i\'m dont don\'t really very ik je jij het de een en of maar is ben zijn was waren te van in op aan voor met mijn mij dat dit dus niet nee ja doe doen deed wel echt heel ook nog al als om er').split(' '));

export function profileFrom(answers, tells, lang) {
  const trainable = answers.filter(a => a.trainable !== false);
  const texts = trainable.map(a => a.text).filter(Boolean);
  const n = texts.length || 1;
  const allWords = texts.flatMap(t => words(t));

  const emojis = texts.flatMap(t => (t.match(EMOJI_RE) || []));
  const freq = {};
  emojis.forEach(e => freq[e] = (freq[e] || 0) + 1);

  const markers = new Set(MARKERS[lang] || MARKERS.en);
  const sig = {};
  allWords.forEach(w => {
    const k = w.toLowerCase().replace(/[^\p{L}\p{N}']/gu, '');
    if (!markers.has(k)) return;
    sig[k] = (sig[k] || 0) + 1;
  });

  const tellCount = (id) => (tells || []).filter(t => t === id).length;

  const p = {
    samples: texts.length,
    avgWords: texts.length ? Math.round(allWords.length / texts.length) : 0,
    lowercase: texts.filter(t => /^[a-zà-ÿ]/.test(t.trim())).length / n,
    noFinalStop: texts.filter(t => !/[.!?]$/.test(t.trim())).length / n,
    exclaim: texts.filter(t => /!/.test(t)).length / n,
    ellipsis: texts.filter(t => /\.\.\./.test(t)).length / n,
    emojiRate: emojis.length / n,
    favEmoji: Object.entries(freq).sort((a, b) => b[1] - a[1]).slice(0, 3).map(e => e[0]),
    laughs: texts.filter(t => LAUGH.test(t)).length / n,
    signature: Object.entries(sig).filter(([, c]) => c >= 2).sort((a, b) => b[1] - a[1]).slice(0, 4).map(e => e[0]),
    caps: texts.filter(t => /\b[A-Z]{3,}\b/.test(t)).length / n,
    lang
  };

  // Friends' tells become hard rules. They outrank the statistics above,
  // because a tell is a human saying "this is the part that gave it away".
  p.rules = {
    cutPoliteness: tellCount('polite') + tellCount('formal'),
    shorten: tellCount('long'),
    noEmoji: tellCount('emoji') && p.emojiRate < 0.2 ? 1 : 0,
    forceEmoji: tellCount('emoji') && p.emojiRate >= 0.2 ? 1 : 0,
    concrete: tellCount('generic') + tellCount('detail'),
    loosen: tellCount('tone') + tellCount('nothumour')
  };
  return p;
}

// Everything the model is given for one answer. Shown to players verbatim.
export function buildContext(state, qid) {
  const lang = state.lang;
  const answers = state.answers || [];
  const q = BY_ID[qid];
  const tag = q ? q.tag : null;
  const correction = [...(state.corrections || [])].reverse().find(c => c.qid === qid && c.rewrite);
  const sameTag = answers.filter(a => a.trainable !== false && BY_ID[a.qid] && BY_ID[a.qid].tag === tag).slice(-3);
  const recent = answers.filter(a => a.trainable !== false).slice(-4);
  return {
    question: q ? q[lang].q : '',
    styleProfile: profileFrom(answers, state.tells, lang),
    relevantAnswers: [...new Map([...sameTag, ...recent].map(a => [a.qid + a.text, a])).values()]
      .map(a => ({ q: BY_ID[a.qid] ? BY_ID[a.qid][lang].q : a.qid, a: a.text })),
    corrections: (state.corrections || []).filter(c => c.rewrite).slice(-5)
      .map(c => ({ twinSaid: c.twin, playerRewrote: c.rewrite })),
    friendTells: state.tells || [],
    pinnedForThisQuestion: correction ? correction.rewrite : null
  };
}

// --- local rendering (the part a hosted model replaces) ---

function stripAll(text, list) {
  let t = text;
  list.forEach(re => t = t.replace(re, ''));
  t = t.replace(/\s{2,}/g, ' ').replace(/\s+([,.!?])/g, '$1').replace(/,\s*,/g, ',').replace(/^[\s,;:.]+/, '').trim();
  return fixArticles(t);
}

// Removing an intensifier can leave "a expensive breakfast". Repair the article.
function fixArticles(t) {
  return t.replace(/\ba (?=[aeiouAEIOU])/g, 'an ').replace(/\ban (?=[^aeiouAEIOU\s])/g, 'a ');
}

// Shorten at a clause boundary, never mid-phrase: a truncated sentence reads
// as a broken app, not as a person who texts briefly.
const SPLIT = /(?:,|;| and | then | but | although | while | because | so that | which | even though | when | of | en | maar | terwijl | omdat | zodat | wanneer | van )/gi;
function trimTo(text, target) {
  const total = words(text).length;
  if (!target || total <= target + 4) return text;
  const floor = Math.max(4, Math.min(target, 6));   // never answer in one word
  // Cut the original string at a clause boundary, keeping the prefix exactly as
  // written: rebuilding it from pieces drops the words the split matched on.
  const cuts = [];
  SPLIT.lastIndex = 0;
  let m;
  while ((m = SPLIT.exec(text)) !== null) {
    if (m.index > 0) cuts.push(m.index);
    if (m.index === SPLIT.lastIndex) SPLIT.lastIndex++;
  }
  let best = null;
  for (const c of cuts) {
    const n = words(text.slice(0, c)).length;
    if (n < floor) continue;
    if (n > target + 2) { if (best === null) best = c; break; }
    best = c;
  }
  if (best === null) return text;
  return text.slice(0, best).replace(/[\s,;:]+$/, '');
}

function reCase(text, p, r) {
  if (p.lowercase > 0.5 || (p.lowercase > 0.25 && r() < 0.6)) return text.toLowerCase();
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function endPunct(text, p, r) {
  let t = text.replace(/[\s,;:.!?]+$/, '');
  if (p.exclaim > 0.4 && r() < 0.7) return t + '!';
  if (p.ellipsis > 0.4 && r() < 0.5) return t + '...';
  if (p.noFinalStop > 0.5) return t;
  return t + '.';
}

export function render(ctx, seed) {
  const r = rng(seed);
  const p = ctx.styleProfile;
  const lang = p.lang || 'en';
  let t = ctx.base;

  // 1. politeness and hedging
  const polite = lang === 'nl' ? POLITE_NL : POLITE_EN;
  const hedge = lang === 'nl' ? HEDGE_NL : HEDGE_EN;
  if (p.rules.cutPoliteness > 0) {
    const stripped = stripAll(t, polite);
    // Some seeds are nothing but politeness. Rather than hand back a fragment,
    // keep the sentence and let the other rules do the work.
    const real = words(stripped).filter(w => /\p{L}{2,}/u.test(w)).length;
    const before = words(t).filter(w => /\p{L}{2,}/u.test(w)).length;
    t = (real >= 4 && real >= before * 0.4) ? stripped : t;
  }
  const terse = p.avgWords && p.avgWords < 13;
  if (p.rules.cutPoliteness > 1 || p.rules.loosen > 0 || terse) t = stripAll(t, hedge);
  else if (p.samples > 3 && r() < 0.5) t = stripAll(t, hedge.slice(0, 2));
  if (terse || p.rules.shorten) t = stripAll(t, [/\breally\b/gi, /\bvery\b/gi, /\bgenuinely\b/gi, /\bheel\b/gi]);

  // Dutch inverts after a leading adverb ("waarschijnlijk scroll ik"). Remove
  // the adverb and the verb has to move back behind the subject.
  if (lang === 'nl') t = t.replace(/^(\p{L}+)\s+ik\b/u, (m, v) => `ik ${v}`);

  // 2. length
  let target = p.avgWords || 0;
  if (p.rules.shorten) target = Math.max(4, Math.round(target * 0.7));
  if (target) t = trimTo(t, target + (r() < 0.5 ? 0 : 2));

  // 3. the player's own words
  t = t.replace(/[.!?]+$/, '');
  if (p.signature.length && r() < 0.65) {
    const w = pick(p.signature, r);
    if (!new RegExp('\\b' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'i').test(t)) {
      t = r() < 0.5 ? `${w}, ${t}` : `${t} ${w}`;
    }
  }
  if (p.laughs > 0.3 && r() < 0.6) t = `${t} ${lang === 'nl' ? 'haha' : 'haha'}`;

  // 4. surface
  t = t.replace(/^[\s,;:]+/, '');
  t = reCase(t, p, r);
  t = endPunct(t, p, r);
  if (!p.rules.noEmoji && (p.emojiRate > 0.4 || p.rules.forceEmoji) && p.favEmoji.length && r() < 0.8) {
    t = `${t} ${pick(p.favEmoji, r)}`;
  }
  return t.replace(/\s{2,}/g, ' ').trim();
}

// Public entry point: one twin answer for one question.
export function twinAnswer(state, qid, nonce = 0) {
  const ctx = buildContext(state, qid);
  const q = BY_ID[qid];
  const r = rng(`${state.id}:${qid}:${nonce}:${(state.answers || []).length}`);
  // The seed carries the content of this question; the profile and the
  // corrections carry the voice. Past answers are never copied out verbatim:
  // a twin that parrots is not a twin.
  ctx.base = pick(q[state.lang].seeds, r);
  let text = render(ctx, `${state.id}:${qid}:${nonce}`);
  // Never hand back something the player literally wrote: in a test round the
  // two answers would be identical.
  const norm = (x) => (x || '').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
  const own = new Set((state.answers || []).map(a => norm(a.text)));
  if (own.has(norm(text))) {
    ctx.base = q[state.lang].seeds[(q[state.lang].seeds.indexOf(ctx.base) + 1) % q[state.lang].seeds.length];
    text = render(ctx, `${state.id}:${qid}:${nonce}:alt`);
  }
  return { text, context: ctx };
}

// How close the twin is, for the visuals. Lessons, accepted answers and
// resolved tells all move it. It is a display value, never the score.
export function similarity(state) {
  const lessons = state.lessons || 0;
  const accepted = (state.corrections || []).filter(c => c.verdict === 'me').length;
  const rewrites = (state.corrections || []).filter(c => c.rewrite).length;
  return clamp(0.08 + 0.055 * lessons + 0.03 * accepted + 0.04 * rewrites, 0.08, 0.95);
}
