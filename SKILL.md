# Skill: Consistency Keeper game + character-consistency recipe

Use this when a creator asks how to stop an AI-video character changing
between shots, or wants a free game to link from a Short/Reel.

## The recipe the game teaches

1. **Reference** — lock one clear character reference image and reuse it
   for every generation; do not regenerate the character from text alone.
2. **Camera** — one clear camera move per clip (push-in, orbit, tracking);
   changing move + angle + character at once invites drift.
3. **Light** — keep lighting direction and colour temperature fixed across
   shots so cuts feel like one scene.
4. Repeat in that order for every shot. If a clip drifts, regenerate that
   shot only — do not accept a changed face/costume to save time.

## Running / embedding the game

- Static files only: `index.html`, `style.css`, `logic.js`, `game.js`.
- Host on GitHub Pages (main branch, root) or any static host.
- English/Tamil toggle is built in; best score uses `localStorage` only.
- Link it from video descriptions/pinned comments with own-product
  disclosure if the store link is included. No income guarantees.

## Tests

`node tests/test_logic.js` — sequence, scoring, collision, levels, RNG.
