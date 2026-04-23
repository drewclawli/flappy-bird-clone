# Flappy Bird Clone — Research

## Recommendation Summary

Build the MVP as a small **vanilla HTML/CSS/JavaScript** game using **HTML5 Canvas** for rendering, with **touch + keyboard input**, **no audio in v1**, and deploy it on **GitHub Pages**.

This is the fastest path to a playable browser clone with low complexity, no framework overhead, and simple static hosting.

---

## 1) Tech Stack

### Option comparison

#### A. HTML5 Canvas + vanilla JS — **Recommended**
**Pros**
- Best fit for a simple 2D arcade game
- Easy control over bird movement, pipes, collision, and score
- Very small footprint; no build tooling required
- Works well on desktop and mobile browsers
- Fastest to prototype and ship

**Cons**
- More low-level than a game framework
- You implement your own loop, collisions, and scene states

**Why it wins**
For Flappy Bird, the mechanics are simple enough that a framework adds more setup than value. Canvas gives clean rendering and predictable game logic without unnecessary abstraction.

#### B. Phaser.js
**Pros**
- Built-in game loop, physics helpers, asset management, scenes
- Easier to scale if the project grows beyond MVP

**Cons**
- Adds dependency weight and framework overhead
- Slower setup for a tiny clone
- Less ideal if the goal is just “ship fast”

**Verdict**
Use Phaser only if the goal is to expand later into a more feature-rich game with assets, menus, effects, and multiple levels.

#### C. Pure CSS/JS (DOM-based)
**Pros**
- Simple for very basic animations
- No canvas API needed

**Cons**
- Poor fit for frequent collision checks and continuous physics updates
- Harder to keep motion smooth and clean
- More awkward for scaling, hitboxes, and mobile consistency

**Verdict**
Not recommended for this game.

### Input recommendation — **Support both mobile touch and desktop keyboard**
Use:
- **Spacebar** / optionally ArrowUp on desktop
- **Tap / touchstart** on mobile
- Optional: mouse click as equivalent to tap

**Why**
This gives immediate cross-device playability with almost no extra complexity. Input handling is small and should not be limited to one platform.

### Audio recommendation — **Skip audio for MVP**
Options considered:
- **Web Audio API**: flexible, clean procedural sound generation, but adds extra implementation detail
- **Simple tones / no sound**: fastest route

**Recommendation**
Ship **without audio in MVP**.

**Rationale**
Audio is non-essential to the core gameplay loop. Browser audio also introduces user-gesture and mobile behavior considerations. It can be added later after the core loop feels right.

---

## 2) Deployment Target

### Recommended: **GitHub Pages**

#### GitHub Pages — **Best MVP choice**
**Pros**
- Fastest for a static HTML/CSS/JS game
- Free and simple
- No backend required
- Easy to publish from a repo
- Perfect for single-page static projects

**Cons**
- Less flexible if server logic is added later

**Verdict**
Best default choice for this project.

#### Vercel
**Pros**
- Great DX, quick deploys, preview deployments
- Useful if the app later grows into a more complex frontend

**Cons**
- Slightly more platform overhead than needed for a static clone

**Verdict**
Good alternative, but not the fastest/simplest if this is just a static game.

#### Netlify
**Pros**
- Also excellent for static sites
- Easy deployment flow

**Cons**
- Similar to Vercel: more platform than this MVP strictly needs

**Verdict**
Also viable, but GitHub Pages is slightly simpler for a minimal static game.

---

## 3) Minimum Viable Features

### Include in MVP

#### Core gameplay
- Bird physics:
  - gravity pulling bird downward
  - jump/flap impulse upward
- Pipe generation:
  - repeating obstacle pairs
  - randomized vertical gap position
  - horizontal movement from right to left
- Collision detection:
  - bird with top/bottom bounds
  - bird with pipes
- Score:
  - increment when passing pipe pairs

#### Basic polish
- Start/game state handling
- Game over screen
- Restart action
- High score persistence using `localStorage`

### Skip for MVP
- Sound effects / music
- Sprite animations
- Character skins/themes
- Parallax backgrounds
- Menus/settings
- Online leaderboard

**Why this scope is right**
This set delivers the full expected Flappy Bird gameplay loop while keeping the build small. High score persistence is worth including because it adds replay value for very low cost.

---

## 4) File Structure

### Recommended: **Separate files**
Use:
- `index.html`
- `style.css`
- `game.js`

Optional later:
- `assets/` for images/audio if added

### Why not single-file HTML?
A single HTML file is possible, but it becomes harder to maintain once game states, input, rendering, collision logic, and UI styling are added.

### Why separate files win
- Cleaner organization
- Easier debugging
- Easier future edits
- Still extremely lightweight
- No build tooling required

### Suggested structure
```text
flappy-bird/
  index.html
  style.css
  game.js
```

If assets are added later:
```text
flappy-bird/
  index.html
  style.css
  game.js
  assets/
    bird.png
    pipe.png
    bg.png
```

---

## 5) Estimated Complexity

### Estimated code size
For a clean MVP in vanilla JS + Canvas:
- `index.html`: ~30–70 lines
- `style.css`: ~40–100 lines
- `game.js`: ~200–350 lines

**Total estimate:** ~270–520 lines

If kept very lean, it could land around **250–350 lines** total.

### Estimated build time
For one focused implementation pass:
- Basic playable version: **2–4 hours**
- Polished MVP with restart, game over screen, and local high score: **4–8 hours**

If testing/tuning for mobile responsiveness is included, expect the upper end of that range.

### Complexity level
**Low to moderate**

Main tricky parts:
- Tuning gravity and jump feel
- Fair collision boxes
- Pipe spawn timing and gap balance
- Mobile canvas sizing and input consistency

But overall, this is a very manageable small project.

---

## Final Recommendation

### Best implementation path
- **Rendering:** HTML5 Canvas
- **Logic:** vanilla JavaScript
- **Input:** keyboard + touch/click
- **Audio:** skip in MVP
- **Hosting:** GitHub Pages
- **Structure:** separate `index.html`, `style.css`, `game.js`

### Why this path is best
It minimizes setup, dependencies, and deployment friction while still producing a proper browser game. For a Flappy Bird clone, this is the highest-speed, lowest-risk route to a working result.

## Suggested MVP build order
1. Canvas setup and main game loop
2. Bird physics and flap input
3. Pipe spawning and movement
4. Collision detection
5. Score tracking
6. Game over + restart
7. High score via `localStorage`
8. Mobile responsiveness tuning

## Bottom line
If the goal is to ship a playable clone quickly, **vanilla JS + Canvas on GitHub Pages** is the right decision.