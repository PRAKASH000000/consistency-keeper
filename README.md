# Consistency Keeper 🎬

A free, mobile-friendly browser game about the newest AI-video problem:
clips got longer in late 2026 (45-second previews, reference-based
generation, real-time avatar models), so keeping the **same character**
across every shot is now the skill that matters.

You are the red-scarf stickman. Collect the shot recipe in order —
**🖼 Reference → 🎥 Camera → 💡 Light** — to build combo points, and
dodge **🌀 Drift**, the glitch that changes your character mid-scene.

## Play

Open `index.html` in Chrome (desktop or mobile), or play the GitHub Pages
build linked from the repository description. No install, no account,
no tracking; your best score stays in your own browser.

- **Move:** arrow keys / WASD, drag, or tap-and-hold
- **Time:** 60 seconds, 3 lives, levels speed up as you collect
- **Languages:** English + தமிழ் toggle in the header
- **Scoring:** correct next token = 100 + combo bonus; wrong token = 10
  and combo resets; Drift = lose a life

## Why this exists

Daily original repo by [Mr.Prakash](https://www.youtube.com/@mr.prakash-foryou)
(English) and [Mr.Prakash - Tamil](https://www.youtube.com/@mr.prakash-foryou-tamil),
where AI-video Shorts explain tools like reference consistency in under a
minute. The game teaches the same recipe the videos use: lock a reference,
keep one camera move, keep the light, repeat.

Creator tools and templates: https://prakashfire4.gumroad.com
*(disclosure: that is our own store; this game is free and makes no income promises).*

## Develop

Pure logic lives in `logic.js` (browser + Node, no dependencies);
rendering/input in `game.js`; styling in `style.css`.

```sh
node tests/test_logic.js
```

## Licence

MIT — see `LICENSE`. All code and the red-scarf stickman drawing are
original; no third-party assets, fonts, or audio are used.
