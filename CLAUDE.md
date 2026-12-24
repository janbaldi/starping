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

The app is currently a **wireframe**: greyscale, boxes, rules and labels,
waiting for a real design template. Treat that as a stage, not a style.

- Greyscale only. Paper `#f3f3f1`, box `#ffffff`, ink `#16181a`, rules
  `#c6c8c6`. No hue anywhere — the moment a colour appears, someone will
  mistake the wireframe for a design.
- The two identities differ by **form, not colour**: you is a solid fill and a
  dot, the twin is a dashed border, a diagonal hatch and an open square. When
  the design template lands it may give them colours; the shapes must still
  work without.
- Type is where this skin is allowed to have an opinion: **Space Grotesk**
  (variable) for voice — headlines tight at -0.05em — and **IBM Plex Mono**
  for anything measured, labelled, annotated or typed by a player. Both
  self-hosted in `assets/fonts`; no request ever leaves for a font CDN.
- Everything else is drawn with Canvas 2D at runtime: no images, no sprites,
  no frameworks, no build step. The doppel field is a labelled placeholder
  slot — dashed bounds, corner ticks, one honest quantity — and it does not
  animate. Wireframes do not animate.
- The 24px layout grid stays faintly visible, and the frame edges are dashed,
  so nobody signs this off as finished.
- Labels are 10px mono, uppercase, tracked. Every number is mono and tabular.
  Questions are sentence case and large; they are not labels.
- Phone first, 460px maximum, one decision per screen.
- Replacing this skin should mean replacing `assets/css/app.css` and the
  drawing in `assets/js/viz.js`, and nothing else.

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
