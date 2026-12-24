# Doppel — product plan

Working title. Not checked for trademark or domain.

## 1. The biggest weakness

**The whole machine runs on an unpaid favour from friends, and that favour runs out.**

Every number in the plan depends on friends guessing. Fool rate needs 10+ guesses
before it means anything. Levels need 25, 50, 100. The daily loop ends with
"share a link". So one player must ask their friends for a small favour *every
single day*, and the friend gets: ten seconds of mild fun, a reveal, and a
request to make their own twin.

That is a depleting resource. Round one your group chat plays. Round three they
stop opening the link, so the fool rate freezes, so the level freezes, so the
one number that proves the twin is learning stops moving, so the owner stops
training. Retention and growth both die from the same cause, and the K-factor
target of 30% hides it: 30% of a shrinking number of clicks is still shrinking.

The plan also quietly assumes friends answer honestly. They don't. A best
friend who knows it is a game plays to win, and a partner will recognise you
from one word regardless of how good the twin is.

**The fix, and it is a design fix, not a growth hack:** make the friend side a
game worth opening on its own, and stop asking one friend to carry one twin.

1. **The guesser plays a run, not a favour.** A link opens 5 rounds: the sender's
   twin first, then twins of strangers (seeded from the same daily pool). The
   friend gets a score, a streak and a "human radar" rating of their own. They
   came for Lotte and stayed for the game. This also pulls twins the guesser
   has no relationship with into every session, which is where the honest
   signal lives.
2. **Fool rate is measured on strangers, displayed against friends.** Strangers
   give you a clean, non-depleting, statistically usable denominator. Friends
   give you the emotional moment. Only the second needs your social capital, so
   spend it once a week, not daily.
3. **The daily loop must be finishable without a friend.** Teach and Correct are
   solo and already satisfying; Test becomes "your twin entered today's pool,
   27 strangers judged it". The share button becomes an escalation, not a toll
   gate.

This is the single change I would make before writing Phase 2. Phase 1 as built
measures whether it is needed: if invites per player collapse after day 3 while
teach-completion stays high, the diagnosis is confirmed.

### Two smaller cracks worth naming

- **Fool rate is not a measure of the twin.** It mixes twin quality, question
  difficulty and who happens to be guessing. A question like "what do you reply
  at 2am" is hard to fake; "pineapple on pizza" is easy. Phase 1 therefore holds
  back every fourth answer from training and prefers held-back questions in test
  rounds — comparing early-era and late-era fool rate on untrained material is
  the only honest claim that the twin improved. Without that, the "clearly
  higher after 10 lessons" gate is unfalsifiable.
- **"Must make money" and "money never buys score" collide at the Couples pack.**
  Themed packs are new *questions*, and questions are training data. More
  training data means a better twin means a higher fool rate. Keep paid content
  strictly to private modes that do not feed the public score, or the free
  players' leaderboard is for sale.

## 2. Three questions

1. **Friend side: one twin or a run of five?** It changes Phase 1's build and
   what the 100-player test actually measures. My recommendation is the run.
2. **Login for owners: device-only, or email magic link?** Device-only is the
   fastest, cheapest and most GDPR-pleasant, but a lost phone means a lost twin
   and kills the 7-day return metric. A magic link costs you a personal-data
   category you otherwise would not hold.
3. **Where do the first 100 players come from?** Your own network (fast,
   flattering, useless for the stranger pool) or cold paid traffic (slow,
   honest)? The go/no-go thresholds mean completely different things in each.

## 3. Screens

Built in this prototype:

| # | Screen | Purpose |
| --- | --- | --- |
| 1 | Gate | AI disclosure, 18+ confirmation, language. No account. |
| 2 | Name | One first name or nickname, 16 characters. Nothing else is ever collected. |
| 3 | Onboarding | Five questions in the player's own words. Every fourth is held back. |
| 4 | Home | Fool rate, level, lessons, guesses, the daily loop, the pack probe. |
| 5 | Teach | One question a day. |
| 6 | Correct | Two fresh twin answers: "that's me" / "I'd never say that" + rewrite. Includes a drawer showing exactly what the twin was given. |
| 7 | Test | Builds the round, previews it, shares to WhatsApp or clipboard. |
| 8 | Guess (friend) | No account. Two answers, pick the human, immediate reveal. |
| 9 | Tells | Up to two reasons the AI was spotted. These become the next lesson. |
| 10 | Verdict | Friend sends the result back as a link; the owner applies it. |
| 11 | Honest check | Early-era vs late-era fool rate on held-back material. |
| 12 | Couples pack | €2.99 button → an honest "not built yet, you were counted" page. |
| 13 | Settings | Language, name, what we store, delete everything. |

## 4. Data we need to store

Phase 1 stores it all on the device under one key, `doppel.v1`. Nothing is sent
anywhere. When this moves to a server, the same shape becomes the schema.

```
player      id, created, lang, consent{adult, aiDisclosed, at}, name
answer      qid, text, at, trainable        # trainable:false = held back
correction  qid, twinText, verdict, rewrite, at
tell        id                              # from friends, drives hard rules
round       rid, at, qids
guess       rid, choseTwin, lessonsAt, at   # lessonsAt makes the era check possible
interest    couples                         # pricing probe counter
```

Deliberately **not** stored, now or later: email, phone, last name, location,
IP beyond a request log, uploaded chats, anything from the friend who guessed.
A friend is anonymous by construction — there is no row for them.

## 5. Stack, once this leaves the prototype

Cheapest good option, and it fits the €300:

- **Hosting:** Cloudflare Pages (static, free tier) + Workers for the API. The
  app is one HTML file and three JS modules; there is nothing to build.
- **Database:** Cloudflare D1 (SQLite). Free tier covers the first 100 players
  with room to spare; it scales to millions of reads a day before it costs real
  money.
- **Model:** `claude-haiku-5-5` at **$0.10 / 1M input, $0.50 / 1M output**
  (checked 2026-12-24). A twin answer is roughly 900 input tokens (style
  profile, a handful of past answers, corrections, tells) and 40 output tokens:
  **about $0.00011 per answer**, a quarter of the plan's $0.0004 estimate.
  - 100 players for a month, 3 answers a day: **under $1**.
  - 1M daily players, 3 answers each: **roughly $330/day**, not $1,200 — and
    prompt caching on the stable system prefix takes a further bite out of it.
  - Still set a hard monthly spend cap and a per-player daily call limit: the
    cost of being wrong about this is the whole budget in one afternoon.
- **Login:** device id first, email magic link only when the player asks to move
  their twin to a new phone.

## 6. EU and Belgian notes

Not legal advice; a list for the accountant and, if it grows, a lawyer.

- **GDPR.** Answers written in your own voice are personal data, and the style
  profile is a behavioural profile of a named person. Legal basis is consent,
  taken at the gate. Data minimisation is the product's best feature: keep it.
- **Deletion must be real.** Phase 1 deletes one localStorage key. On a server,
  "delete everything" must also remove the twin's rows and any model logs, and
  must be reachable without logging in.
- **AI Act, transparency.** Article 50 requires people to be told they are
  interacting with AI, and AI-generated content to be marked. Every round of
  this game ends by revealing which answer was the AI — that obligation and the
  core game mechanic happily point the same way.
- **Friends are unregistered data subjects.** They never enter a name, and their
  verdict link carries counts and tells only. Keep it that way.
- **No uploads of WhatsApp exports.** They contain other people's messages, for
  which you have no basis at all. Already a rule in the plan; it is the right
  one.
- **18+.** Stated at the gate and enforced by nothing. If the game spreads to
  teenagers — it will — the DSA minor-protection rules and the "no profiling of
  minors" line arrive with it. Decide before Phase 3, not during.
- **Selling.** VAT on digital services to EU consumers follows the buyer's
  country (OSS registration). Talk to the accountant before the first €2.99,
  not after.

## 7. What Phase 1 measures

The go/no-go gates, restated as things this build can actually observe:

| Gate | Observable |
| --- | --- |
| 30% of friends make their own twin | guess-flow completions → gate acceptances |
| 15% of owners return after 7 days | returning device with lessons > 1 |
| Fool rate clearly higher after 10 lessons | `Honest check`: early era vs late era, held-back questions only |
| 5 of 100 tap the Couples pack | `interest.couples` |

In the prototype these are visible on-device. The first server version should
send exactly these four counters and nothing else.

## 8. Phases after this

Unchanged from the plan, with one reordering: the group-chat game (Phase 3) is
the strongest idea here and the stranger pool from the fix in §1 is most of its
infrastructure. If Phase 1 confirms the friend-fatigue diagnosis, build the pool
in Phase 2 and let packs ride on top of it, rather than the other way round.

Blockchain stays in Phase 4 and stays small: sealing a daily hash of twin
versions and the secret-AI list for a chat game is a real use (it proves the
game was not rigged after the fact). A coin, NFTs or prizes would turn an
18+ word game into a regulated product in Belgium. Don't.
