# Doppel

Raise an AI twin of yourself until your best friend cannot tell.

A phone-first web game for 18+. You teach it one answer a day, correct the two
it writes back, and send a link to a friend who has to pick which answer is
really you. The share of friends who pick the twin is your **fool rate**.

This repository holds **Phase 1: a clickable prototype**. It runs with no
server, no account, no API key and no cost — the twin engine is a faithful
local stand-in for the hosted model, built so that swapping in the real API
touches one function.

## Run it

```
python3 -m http.server 8000     # any static server will do
open http://localhost:8000
```

Or open `index.html` directly.

## What works

Gate and consent · name · five onboarding questions · the daily loop (teach →
correct → test) · share links that need no account · the friend guess flow with
its reveal and tells · verdict links back to the owner · fool rate, levels and
the honest held-back check · the €2.99 Couples-pack interest probe · Dutch and
English · delete everything.

## What is deliberately missing

No server, no payments, no group chat, no blockchain, no model call. Those
start in Phase 2, and only if the Phase 1 gates in `docs/DESIGN.md` are met.

## Layout

```
index.html
assets/css/app.css
assets/js/  app.js        screens and routing
            twin.js       the twin engine (the part the API replaces)
            questions.js  question bank, NL + EN, and the friend tells
            store.js      state, fool rate, levels, held-back answers
            share.js      round and verdict links
            viz.js        the doppel field, Canvas 2D
            i18n.js       every player-visible string
            util.js       seeded RNG, encoding
docs/DESIGN.md            the plan, the weakness, the numbers
CLAUDE.md                 rules for coding sessions
```

Read `CLAUDE.md` before changing anything.
