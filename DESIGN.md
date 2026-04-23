# Flappy Bird Clone — Design Specification

## 1) Game Mechanics Spec

### Core Runtime
- Render at a fixed internal canvas size of **400 x 600 px**
- Update loop target: **60 FPS**
- Time step basis for tuning: values below assume **delta time normalized to 60 FPS**

### Bird Physics
#### Bird dimensions
- Visual size: **34 px wide x 24 px high**
- Spawn position: **x = 100 px**, **y = 300 px**
- Rotation:
  - Rising: tilt up to **-20°**
  - Falling: tilt down to max **75°**
  - Rotation is visual only, not part of collision math

#### Motion values
- Gravity: **0.38 px/frame²**
- Jump velocity (on flap): **-6.8 px/frame**
- Terminal fall velocity: **8.5 px/frame**
- Max upward velocity clamp: **-7.2 px/frame**

#### Physics rules
- On each frame while playing:
  - `velocityY += gravity`
  - clamp `velocityY` between **-7.2** and **8.5**
  - `birdY += velocityY`
- On jump input:
  - set `velocityY = -6.8` exactly; do not stack additive impulses
- Bird begins falling immediately when game starts
- No horizontal bird movement in MVP

### Pipe Generation
#### Pipe geometry
- Pipe width: **60 px**
- Gap height: **150 px**
- Minimum top pipe height: **60 px**
- Maximum top pipe height: **390 px**
  - Derived from canvas height `600 - groundless layout - gap 150 - min bottom 60`
- Bottom pipe height is the remaining space below the gap

#### Spawn and movement
- Pipe scroll speed: **2.4 px/frame** to the left
- Spawn interval: **90 frames** (~**1.5 seconds** at 60 FPS)
- First pipe spawn delay after round start: **75 frames** (~**1.25 seconds**)
- Horizontal spawn position: **x = 400 px** (right edge of canvas)
- Despawn threshold: remove pipe pair when `x + width < 0`

#### Gap placement
- Gap center Y should be randomized within **165 px to 435 px**
- Equivalent top pipe height random range: **90 px to 360 px**
- Use uniform random distribution for MVP
- Keep one constant gap size for MVP; do not ramp difficulty during a run

### Collision
#### Hitboxes
- Bird visual rect: **34 x 24 px**
- Bird collision box: **28 px wide x 20 px high**
- Bird hitbox inset:
  - **3 px** from left/right
  - **2 px** from top/bottom
- Pipe collision box: full visible pipe rectangles

#### Collision zones
Game ends immediately if either is true:
1. Bird hitbox overlaps any pipe rectangle
2. Bird top <= **0 px** or bird bottom >= **600 px**

#### Collision implementation note
- Use axis-aligned bounding box (AABB) collision only
- Ignore rotation when checking bird collisions
- Collision should trigger on the first overlapping frame; no grace period

### Scoring
- Score increments by **+1** when the bird fully passes a pipe pair
- Award point when `birdCenterX > pipeX + pipeWidth` and that pipe pair has not yet been scored
- Use one shared score flag per pipe pair
- Score text updates immediately on the same frame the threshold is crossed

#### Score boundaries
- Bird center X for scoring: **100 + 17 = 117 px**
- Pipe pair becomes score-eligible once its trailing edge moves left of **117 px**
- No points awarded on collision frame unless the score threshold was already crossed earlier in that same frame update order
- Recommended update order:
  1. process input
  2. update bird
  3. update pipes
  4. check score
  5. check collision
  6. render

### High Score
- Persist best score in `localStorage`
- Update high score only after confirmed game over if `score > highScore`

---

## 2) UI Spec

### Canvas / Viewport
- Internal canvas size: **400 x 600 px**
- Display behavior:
  - Center canvas on page
  - Scale responsively to fit viewport width
  - Maintain aspect ratio of **2:3**
  - Max displayed width: **400 px**
  - Min horizontal padding around canvas container: **16 px**
- Background outside canvas: solid dark neutral for contrast

### Visual Style
- Style direction: **flat, minimalist, playful arcade**
- No external image assets for MVP
- All visuals generated using canvas rectangles, circles, rounded rectangles, and simple text
- Crisp shapes over detailed illustration

### Color Palette
- Sky background: **#70C5CE**
- Secondary sky accent / lower fade: **#CDEFFD**
- Bird body: **#FFD54F**
- Bird wing: **#F4B400**
- Bird beak: **#FF8F00**
- Bird eye: **#FFFFFF** with pupil **#2D2D2D**
- Pipes main: **#58C23A**
- Pipes edge/cap: **#3E962B**
- UI primary text: **#FFFFFF**
- UI shadow/outline: **rgba(0,0,0,0.35)**
- Overlay card background: **rgba(255,255,255,0.92)**
- Overlay card text: **#1F2937**
- Restart button: **#FFB703**
- Restart button text: **#1F2937**
- Optional accent for score labels: **#0F766E**

### Layout
#### In-game HUD
- Current score centered at top
- Score position:
  - `x = 200 px`
  - `y = 64 px`
- Score alignment: centered
- Score should always remain visible during play

#### Start Screen
Show before first input with:
- Title: **Flappy Bird Clone**
- Instruction text:
  - Desktop: **Press Space to flap**
  - Mobile: **Tap to flap**
  - Combined short form acceptable: **Tap or press Space to start**
- Prompt positioned center screen

Start screen layout:
- Title center at **y = 180 px**
- Bird idle preview near **y = 250 px**
- Instruction text block center at **y = 340 px**
- Small hint line: **Avoid the pipes** at **y = 380 px**

#### Game Over Screen
Display an overlay card centered on canvas:
- Card size: **280 x 180 px**
- Card position: centered at **x = 60 px, y = 180 px**
- Content:
  - Header: **Game Over**
  - Final score
  - Best score
  - Restart hint/button

Game over card layout:
- Header at **y = 220 px**
- Score line at **y = 270 px**
- Best line at **y = 305 px**
- Restart button centered at **y = 345 px**, size **140 x 40 px**
- Button label: **Restart**
- Secondary hint below button: **Tap or press Space**

### Typography
Use system-safe sans-serif stack:
- `Arial, Helvetica, sans-serif`

Type sizes:
- Title: **36 px**, bold
- In-game score: **40 px**, bold
- Game over header: **32 px**, bold
- Score/best labels: **24 px**, bold
- Instructions/body text: **18 px**, normal or semi-bold
- Small hint text: **14 px**

Text styling:
- In-game score uses white fill with subtle shadow or 2 px dark stroke
- Overlay text uses dark fill with no heavy decoration
- All text horizontally centered unless explicitly noted

---

## 3) Interaction Flow

### Game States
Use exactly these states:
1. **start**
2. **playing**
3. **gameover**

### State Flow
#### Start
- Initial state on page load
- Bird visible at spawn position with slight idle bob optional (max **4 px** vertical motion); if skipped, keep static
- No pipe movement yet
- Score displayed as **0**
- First valid input transitions to **playing** and also triggers the first flap

#### Playing
- Bird physics active
- Pipes spawn and scroll
- Score increases on passed pipes
- Additional input triggers flap
- If collision or out-of-bounds occurs, transition immediately to **gameover**

#### Game Over
- Freeze bird and pipe movement on collision frame result
- Show overlay card with final score and best score
- Ignore continuous key repeat; only accept a fresh tap/space press to restart
- Restart resets all runtime values and returns directly to **playing** on input

### Input Handling
#### Supported input methods
- `Space` key
- `ArrowUp` key (optional but recommended parity)
- Mouse click on canvas
- Touch / tap on canvas (`touchstart` or pointer input)

#### Input rules
- One input action = one flap
- Prevent default page scroll for Space and touch interaction on the game surface
- During `start`:
  - first valid input starts the game and applies flap velocity
- During `playing`:
  - valid input sets velocity to **-6.8 px/frame**
- During `gameover`:
  - valid fresh input resets state and starts a new run immediately
- Ignore held key auto-repeat by checking `event.repeat === false` for keyboard input

---

## 4) Assets Needed

### MVP Asset List
No external files required beyond code.
All assets are drawn procedurally.

#### Bird
- Body: yellow ellipse/circle-like shape
- Wing: smaller darker yellow oval
- Eye: white circle + dark pupil
- Beak: orange triangle

#### Pipes
- Top and bottom rectangles in green
- Pipe cap: slightly darker green rectangle extending **6 px** beyond each side of pipe body
- Cap height: **18 px**

#### Background
- Solid sky blue or simple vertical gradient from **#70C5CE** to **#CDEFFD**
- Optional minimalist cloud circles in pale white at low opacity; skip if implementation speed matters

#### UI
- Text-only HUD
- Rounded rectangle overlay card
- Rounded rectangle restart button

### Visual Constraints
- Flat fills only; no textures or sprite sheets
- Maximum 2 tones per major object
- Minimal shading; avoid gradients on bird and pipes
- Keep silhouette clarity high so collision feels fair

---

## 5) Acceptance Criteria

### MVP is done when all are true
- Game runs in browser using **HTML/CSS/JavaScript + HTML5 Canvas** only
- Bird falls continuously under gravity and flaps upward on tap/space
- Pipe pairs spawn repeatedly, move left, and include a passable gap
- Collision with pipes or top/bottom boundary ends the run immediately
- Score increments exactly once per pipe pair passed
- Start screen appears before first input
- Game over screen appears after losing and supports restart
- High score persists across page reloads using `localStorage`
- Game is playable on both desktop keyboard and mobile tap input
- UI matches the flat/minimalist generated-graphics spec closely enough that builder does not need additional design decisions

### Specific Test Cases
1. **Bird falls with gravity**
   - From start of play with no further input, bird Y position increases every frame after upward velocity is exhausted and reaches the bottom boundary within a few seconds.

2. **Flap applies exact upward impulse**
   - Pressing Space or tapping during play sets bird vertical velocity to **-6.8 px/frame** on that frame, regardless of prior falling speed.

3. **Pipes spawn and move at fixed cadence**
   - First pipe appears about **1.25 s** after round start, then a new pipe pair appears every **1.5 s**, each moving left at **2.4 px/frame**.

4. **Collision ends game immediately**
   - If the bird hitbox overlaps a pipe hitbox or crosses canvas top/bottom, state switches to `gameover` on that frame and movement stops.

5. **Score increments exactly once per pipe pair**
   - When bird center X passes a pipe pair’s trailing edge, score increases by **1** and never increments again for that same pair.

6. **Restart fully resets round state**
   - From game over, pressing Space or tapping resets score to **0**, clears all existing pipes, restores bird to spawn position, resets velocity to **-6.8 px/frame** via start flap, and begins a new run.

7. **High score persists across sessions**
   - After achieving a score greater than the previous best, reloading the page still shows the updated best score on the next game over screen.

---

## Builder Notes
- Keep all tuning values as named constants at the top of `game.js`
- Use a simple state machine, one bird object, and an array of pipe pairs
- Favor deterministic, readable logic over abstraction-heavy architecture
- If implementation needs adjustment after first playtest, only tune constants first; do not change flow or layout unless clearly broken
