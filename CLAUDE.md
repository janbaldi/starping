# Doppel: rules for every coding session

Read this before changing anything. The plan is in `docs/DESIGN.md`.

## Pillars

1. **Two minutes, no instructions.** Teach, correct, test. If a rule needs a
   sentence of explanation, cut it or show it in play.
2. **The reveal is the product.** Every round ends by showing which answer was
   the AI. That is the transparency obligation and the best moment in the game,
   and it is never softened or delayed.
3. **You can only train a twin of yourself.** No twins of other people, no
   export, no twin that works outside the game.
4. **Friends are anonymous by construction.** A friend needs no account, enters
   no name, and leaves no row behind. Three taps and a verdict link.
5. **Money never buys score.** Paid content never feeds the public fool rate.

## What the screen looks like

- Everything is drawn with Canvas 2D at runtime: no images, no sprites, no
  webfonts, no frameworks, no build step.
- Dark: void `#07080a`, surface `#0e1116`, line `#1c222c`, text `#e9edf3`.
- Two identities, two colours, always: **you** is mint `#7df9d0`, **the twin**
  is violet `#a78bfa`. Never use either for anything else. Danger `#ff5f56`,
  held-back `#ffb35c`.
- The doppel field on the home screen is the only ornament. It shows one
  quantity — how close the twin is — as two point clouds converging. If that
  number stops being honest, delete the visual.
- Labels are tracked uppercase, 10.5px. Every number is monospace and
  tabular. Questions are sentence case and readable; they are not labels.
- Phone first, 520px maximum, one decision per screen.

## Engineering rules

- Playable from `index.html` plus plain ES modules until there is a real reason
  to add a build step.
- `assets/js/twin.js` is a stand-in for a hosted model, not a different thing.
  `buildContext()` must always assemble exactly what the real model would be
  sent; only `render()` gets replaced by the API call. If they drift, the
  prototype stops predicting anything.
- The twin never repeats a player's answer verbatim. A twin that parrots is not
  a twin, and in a test round it would show the same text twice.
- Every fourth taught answer is held back (`trainable: false`). Held-back
  answers never reach the style profile and are preferred for test rounds. Do
  not "fix" this to make the fool rate look better.
- Anything that affects what the twin says is seeded and reproducible from
  `(player id, question id, nonce)`. No `Math.random()` in the engine.
- One feature at a time, playable on a phone before the next one starts.

## Data rules

- One localStorage key, `doppel.v1`. Delete-everything removes it and nothing
  survives.
- Never collect: last name, email, phone, location, uploaded chats, anything
  about the friend who guessed.
- A share link carries one round's questions and answers. A verdict link
  carries counts and tells. Nothing else goes in a URL.
- 18+ and the AI disclosure are shown before the first question, always.

## Language

Dutch and English, both complete. Any string a player can see goes through
`assets/js/i18n.js` — no English fallback shipped as if it were Dutch.
