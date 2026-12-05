# Roarcade design language: "Royal Disco"

_Step 1 of the UI overhaul (2026-12-05). This file is the spec. The style board shows it applied:
`neon-arcade/ui/board/style-board.png` (source: `neon-arcade/ui/board/board.html`). Step 2 generates the UI kit in
§12 and moves the hub and the 5 games onto it. Brand basics (mascot, palette, fonts, voice) live in `docs/BRAND.md`;
hub structure lives in `docs/research/2-hub-ui-ux.md`. Where this file and §6e of that research disagree, this file wins._

**In one line:** King Leo's party palace at golden hour. Warm, hand-painted scenes sit behind chunky royal-purple
panels with polished gold trim, and every press is a glossy toy button. Night-neon is now an accent, not the base.

---

## 1. Principles

1. **Toy, not web page.** Every control is a physical object: bevel, gloss, thick plum outline, a solid drop lip.
   Nothing is a flat rectangle with a 1 px border. If it looks like Bootstrap, it is wrong.
2. **Golden hour, not midnight.** Backgrounds are warm painted scenes (the `hill.webp` look: sunset light, saturated
   pinks, oranges and teals). Dark purple is for panels and scrims only, never a big empty black-purple void.
3. **Gold means "the thing to press" or "the thing you get".** Gold is reserved for the primary CTA, currencies,
   rewards and frames of important panels. If everything is gold, nothing is.
4. **One chrome, five accents.** All games share the same start, pause, result and revive cards, HUD and buttons.
   A game's identity comes from its painted art and one accent colour (ribbon, HUD chip, progress fill), never from
   its own button styles or fonts.
5. **Leo reacts to everything.** Every result, reward and empty state has a Leo pose next to it (BRAND.md poses).
   The joke is on him, the reward is for the player.

---

## 2. Colour roles

### 2.1 Base palette (from BRAND.md, unchanged)
`pink #ff3dbb` · `cyan #2ff3ff` · `gold #ffd84a` · `royal #6b2bd9` · `mane #ff9a2e` · `plum #2a0e3f` · `fur #ffd9a0` · `bg #1a0b2e`

### 2.2 Roles

| Role | Fill (top → bottom) | Lip / shadow | Outline | Text on it |
|---|---|---|---|---|
| **Scene** (behind everything) | Painted WebP per screen; fallback gradient `#ff9a5a → #c83c8f → #4a1890` | n/a | n/a | Never put text straight on the scene; use a panel or a chip |
| **Scrim** (behind modals) | `rgba(26,8,48,.72)` | n/a | n/a | n/a |
| **Panel** (dialogs, cards) | `#7b3ae8 → #4c1a9e`, inner top glow `rgba(255,255,255,.14)` | `0 8px 0 #2a0e3f` | 6 px gold frame `#ffe27a → #e39a12`, then 3 px plum | White Rubik / white outlined Lilita |
| **Inset** (stat wells, lists inside a panel) | `#2c0f5c` at 100% | inner shadow `inset 0 3px 0 rgba(0,0,0,.35)` | none | White; labels `#c9b5ff` |
| **Cream tile** (reward tiles, item slots) | `#fff6e0 → #ffe3a8` | `0 4px 0 #c98a2a` | 3 px plum | Plum `#2a0e3f` |
| **Primary** (PLAY, CLAIM, CONTINUE) | Gold `#fff08a → #ffd84a → #ffb21a` | `0 6px 0 #b86a00` | 3 px plum | **White Lilita, 3 px plum stroke** |
| **Secondary** (Options, Lobby, Back) | Royal `#a06bff → #6b2bd9` | `0 6px 0 #3a1580` | 3 px plum | White Lilita, plum stroke |
| **Ad / bonus** (Watch → ×2) | Green `#7cf06a → #2fcf5b → #17a344` | `0 6px 0 #0d6b2c` | 3 px plum | White Lilita + white "▶ AD" pill |
| **Danger** (Quit, Give up) | Ruby `#ff7a8f → #ff3b5c → #d81e46` | `0 6px 0 #8a0f2a` | 3 px plum | White Lilita |
| **Disabled** | `#b9aecb → #8e82a6` | `0 6px 0 #5b4f72` | 3 px plum | `#ece6f5` Lilita, no stroke colour change |
| **Reward glow** | radial `#fff3b0 → rgba(255,216,74,0)` + rays | n/a | n/a | n/a |
| **Highlight / new** | Cyan `#2ff3ff` badge, plum text | `0 3px 0 #0a7f95` | 2 px plum | Plum |
| **Notification dot** | Ruby `#ff3b5c`, 2 px white ring | n/a | n/a | White Rubik 900 |

**Contrast rule:** text on gold, green, ruby and royal is always white with the plum stroke (it passes because of the
stroke, the same trick Clash Royale uses). Small text (< 16 px) never sits on gold; it goes on panels or cream tiles.

### 2.3 Game accents

The accent is used for: the start-card ribbon, the HUD score chip rim, progress fills, level-node fills and the game
card's bottom band. Never for buttons.

| Game | Accent | Deep | Why |
|---|---|---|---|
| Slip Lines | Lagoon cyan `#2ff3ff` | `#0a8fb0` | puzzle, cool and calm |
| Neon River (river-run) | Party pink `#ff3dbb` | `#a8147a` | the sunset canyon flight |
| Brick Blitz | Mane orange `#ff9a2e` | `#c25a0a` | bricks, heat, speed |
| Disco Tower (id `party-hill`) | Coral `#ff6b5a` | `#b8322a` | the glittering neon party tower and its warm painted interiors (`party-hill/bg/`) |
| Morro Boot Camp | Paint lime `#a6e22e` | `#5c8f0e` | paintball splats |

---

## 3. Type

Fonts: **Lilita One** (display, numbers, buttons) and **Rubik** 500/700/900 (UI and body). Self-hosted woff2 in
`neon-arcade/hub/fonts/`.

### 3.1 Chunky display text (the "game title" treatment)

Lilita One, white (or gold gradient for hero titles), a **plum outer stroke** and a **hard drop**:

```css
.t-display {
  font-family: var(--font-display); color: #fff; letter-spacing: .02em;
  -webkit-text-stroke: var(--stroke, 6px) var(--plum);
  paint-order: stroke fill;               /* stroke sits outside the fill */
  text-shadow: 0 var(--drop, 4px) 0 var(--plum);
}
.t-gold { background: linear-gradient(#fff6b8 10%, #ffd84a 45%, #ff9a2e 95%);
  -webkit-background-clip: text; background-clip: text; color: transparent; }
```

`paint-order` on HTML text needs Chrome 123+ / Safari 17.4+. For older WebViews use the 8-direction
`text-shadow` fallback (`--t-outline-fallback` in §13). Gold-gradient text uses `filter: drop-shadow` only on
small static titles, never on animated or large elements.

### 3.2 Scale (pt at 390 pt width)

| Token | Font | Size / line | Stroke / drop | Use |
|---|---|---|---|---|
| `--fs-hero` | Lilita | 56 / 56 | 8 / 6 | Game titles on start cards, "VICTORY!" |
| `--fs-h1` | Lilita | 40 / 42 | 6 / 5 | Result score, screen titles |
| `--fs-h2` | Lilita | 28 / 30 | 5 / 4 | Panel ribbon titles, PLAY label |
| `--fs-h3` | Lilita | 22 / 24 | 4 / 3 | Button labels (M), card titles |
| `--fs-num` | Lilita | 20 / 20 | 4 / 2 | Currency counters, HUD numbers (tabular feel: fixed-width box) |
| `--fs-body` | Rubik 700 | 16 / 22 | none | Instructions, descriptions |
| `--fs-small` | Rubik 700 | 13 / 18 | none | Stat labels, helper text |
| `--fs-micro` | Rubik 900 caps, +.08em | 11 / 14 | none | Tab labels, badges ("NEW", "QUEST") |

Rules: display text is always UPPERCASE in buttons and ribbons, Title Case for game names. Max 2 lines of display.
Numbers count up (never jump) and use `font-variant-numeric: tabular-nums` where Rubik is used.

---

## 4. Panels and frames

| Part | Spec |
|---|---|
| **Royal panel** | Radius 28. Purple fill (§2). Frame: 6 px gold gradient ring + 3 px plum ring outside it + `0 8px 0 plum` lip. Gold corner studs (8 px circles, `#fff2a8 → #e39a12`) at the four corners, 10 px in. Generated 9-slice skin: `panel-royal.png` (§12) |
| **Header ribbon** | Pink `#ff4fc4 → #d61f95` banner, 56 px tall, wider than the panel by 24 px each side, with folded tails (darker `#9a0e6a` triangles) behind. Gold 3 px edge, plum 3 px outline. Title: `--fs-h2` white outlined. Sits overlapping the panel top by 50% |
| **Accent ribbon** | Same shape, recoloured to the game accent (start, pause, result cards only) |
| **Header bar** (full-width screens: Shop, Games, Road, Me) | 64 px. Purple panel strip with a gold bottom edge; title left in `--fs-h1`; close/back button right |
| **Inset well** | Radius 16, `#2c0f5c`, inner shadow, no border. Used for stat rows, lists |
| **Cream tile** | Radius 18, cream gradient, plum 3 px, `0 4px 0 #c98a2a`. Reward and shop items |
| **Card (game)** | Radius 22. Art full-bleed 3:4, gold 4 px frame + plum 3 px, accent band at the bottom with title. Locked = 60% desaturate + plum 40% overlay + lock icon |
| **Badge** | Pill, radius 999, 22 px tall, Rubik 900 micro caps; NEW cyan, QUEST pink, CONTINUE gold, LOCK grey; rotated −6° at a card's top-right corner |
| **Toast** | Purple pill with gold 3 px ring, Leo head on the left, slides down from the top bar |

No `backdrop-filter`, no blur. Glow is a pre-baked PNG or a static radial gradient.

---

## 5. Buttons

### 5.1 Anatomy (all variants)
1. **Plum outline** 3 px around everything.
2. **Lip:** solid `0 6px 0 <deep>` (the "3D" bottom).
3. **Face:** 3-stop vertical gradient (§2).
4. **Gloss:** a white band `rgba(255,255,255,.55) → 0` covering the top 45%, inset 6 px, radius matching.
5. **Label:** Lilita, white, plum stroke, 2 px drop. Optional leading icon (coin, ▶, ad).
6. Optional **price row** under the label (coin icon + number, `--fs-num` at 16).

### 5.2 Variants
Primary gold · Secondary royal purple · Ad green (with "▶ AD" white pill at the left) · Danger ruby · Disabled grey
(no gloss band, 60% label opacity, no press motion; tapping it plays the "nope" wobble and tells why in a toast).
A **ghost** text button ("No thanks") is plain white Rubik 700 at 60% opacity: used only for declining an ad.

### 5.3 Sizes

| Size | Height | Min width | Radius | Label | Use |
|---|---|---|---|---|---|
| **XL** | 76 | 80% of screen | 24 | `--fs-h2` 28 | PLAY on home, CONTINUE on result |
| **L** | 60 | 220 | 20 | 24 | Card CTAs (Claim, Play level) |
| **M** | 48 | 140 | 16 | 20 | Secondary actions, side-by-side pairs |
| **S** | 36 | 72 | 12 | 16 | Inline actions, "+", info |
| **Icon round** | 52 × 52 | n/a | 999 | icon 30 | Pause, settings, close (close = ruby S round, ✕) |

Hit area is never below 44 × 44 (pad invisibly if needed). 12 px minimum between buttons.

### 5.4 States
- **Idle:** as above. The primary CTA on a screen gets a slow **shine sweep** every 3.5 s (a white diagonal bar
  crossing the gloss, 600 ms) and, if it is the only action, a breathing scale 1 → 1.03 (1.6 s loop).
- **Pressed:** `translateY(5px)`, lip shrinks to 1 px, face 6% darker, scale .97, 80 ms. On release: overshoot back
  (160 ms, `--ease-pop`).
- **Disabled:** described in §5.2.
- **Loading:** label replaced by 3 bouncing dots; still looks pressable but ignores taps.

---

## 6. Icons

All icons are painted, not line icons: **chunky, glossy, plum-outlined (3–4 px at 128 px), lit from the top-left,
with one white sparkle**. Same rendering as the coin/gem/chest on the board. Exported as transparent PNG/WebP at 2×
and 3×; sizes in pt below.

| Family | Spec | Sizes |
|---|---|---|
| **Currency** | Coin (gold, crowned lion relief), Gem (hexagonal pink-magenta brilliant with cyan facets; *not* a heart, hearts are lives in Slip Lines), Crown XP (gold crown) | 20 (inline text), 28 (top bar), 48 (reward tiles), 96 (reward popups) |
| **Tabs** | Shop (striped market stall with gold coin), Games (pink gamepad), PLAY (gold ▶ on a round purple-gold medallion, raised 18 pt above the bar), Road (winding road with flags), Me (Leo head) | 40 in the bar; active tab icon scales 1.15 and gets a gold pill behind it; inactive icons at 100% colour (no greying), labels white Rubik 900 micro |
| **Chests** | Purple wood + gold bands + disco ball + pink gem lock. Tiers by body colour: Wood `#a8693a`, Silver `#b8c3d9`, Gold `#ffd84a`, Royal `#6b2bd9` + pink, Disco (mirror tiles) | 72 (slots), 160 (open scene); each tier needs closed, ready (lid light + bounce), open |
| **Star** | 5-point gold star, rounded tips, plum outline; empty star = plum `#3b1a66` with inner shadow | 24, 40, 72 (result) |
| **Lock** | Gold padlock with a crown keyhole, plum outline | 24, 40 |
| **System** | Settings gear, pause, close ✕, info i, sound, music, haptic, back arrow, share: white glyph on a royal round button | 28 glyph in a 52 button |
| **Badges** | Crown level medallion (gold rim, purple rays, pink blank ribbon for the number) | 44 (top bar), 120 (level-up) |

---

## 7. Motion

| Token | Duration | Easing | Use |
|---|---|---|---|
| `--dur-press` | 80 ms | `ease-out` | Button down |
| `--dur-release` | 160 ms | `--ease-pop` `cubic-bezier(.34,1.56,.64,1)` | Button up, toggles |
| `--dur-pop` | 280 ms | `--ease-pop` | Modal/card in: scale .7 → 1.04 → 1, opacity 0 → 1; backdrop fades 150 ms |
| `--dur-out` | 180 ms | `--ease-in` `cubic-bezier(.3,0,.8,.15)` | Modal out: scale 1 → .9, opacity → 0 |
| `--dur-screen` | 300 ms | `--ease-out` `cubic-bezier(.05,.7,.1,1)` | Tab/page change: new page slides 24 px from the tapped side + fades; old page fades 150 ms |
| `--dur-stagger` | 40 ms | n/a | Children of a popping card (title, stars, buttons) enter one after another |
| `--dur-reward` | 650 ms | `cubic-bezier(.45,0,.55,1)` | Coin/gem flight along a Bézier arc to the top bar, 8–12 sprites, 35 ms apart |
| `--dur-count` | 500 ms | linear steps | Counter tick-up; counter pops 1.2× for 120 ms on each landing |
| `--dur-star` | 220 ms each | `--ease-pop` | Result stars slam in (scale 2 → 1, rotate −20° → 0), 180 ms apart, each with a dust puff |
| `--dur-idle` | 1600 ms loop | ease-in-out | Breathing CTA, chest-ready bounce, Leo idle |
| `--dur-shine` | 600 ms every 3.5 s | linear | Gloss sweep on the primary CTA |

Reward sequence (result card): card pops (280) → title slams (220) → stars 1-2-3 (3 × 180 + 220) → score counts
(500) → coins fly (650) → buttons rise in (stagger 40). Total ≈ 2.4 s; **any tap skips to the end state**.
Reduced motion (OS or in-app toggle): no scale/flight, use 120 ms fades and instant counters.

Performance: animate only `transform` and `opacity`. No animated `box-shadow`, `filter` or gradients.

---

## 8. Sound and haptics pairing

| Moment | SFX (≤30 KB OGG/M4A) | Haptic (`@capacitor/haptics`) |
|---|---|---|
| Any button down | `tick` (short wooden click) | `impact light` on **down** |
| PLAY / start level | `whoosh-up` | `impact medium` |
| Tab change | `tab-pop` | `selection` |
| Modal open / close | `pop-in` / `pop-out` | none |
| Coin lands (per coin) | `tink`, +1 semitone each (cap +8) | `impact light` every 3rd coin |
| Gem lands | `crystal` | `impact light` |
| Star slams | `star-1/2/3` (rising) | `impact medium` per star |
| Chest tap / open | `thud` / `burst + fanfare` | `impact medium` / `impact heavy` |
| Level up / new game | `royal-fanfare` + Leo roar | `notification success` |
| Lose / revive offer | `aww` (comic, short) | `notification warning` |
| Disabled tap | `nope` (low bonk) | `notification error` |
| Score milestone in game | `ding` | `impact light` |

Music: one hub loop (disco-funk, 100–110 BPM, 60–90 s) and a per-game loop; ducks −8 dB under fanfares.
SFX and music have separate toggles; haptics has its own toggle.

---

## 9. Layout, spacing and safe areas

- **Grid:** 4 pt base. Tokens `--s1 4 · --s2 8 · --s3 12 · --s4 16 · --s5 24 · --s6 32 · --s7 48`.
- **Screen margin:** 16 pt left/right (+ `env(safe-area-inset-left/right)`).
- **Design frame:** 390 × 844 pt, must hold from 360 × 740 to 430 × 932. Content max width 560.
- **Top bar:** 56 pt + `env(safe-area-inset-top)`. Left: crown badge (44) + XP bar. Right: coin pill, gem pill
  (each 36 tall, plum inset with a gold ring, icon overlapping the left edge, green "+" S button on the right), then
  a 44 settings button. Nothing interactive in the top 12 pt below the notch.
- **Tab bar:** 76 pt + `env(safe-area-inset-bottom)`. Purple panel strip with a 4 pt gold top edge. Centre PLAY
  medallion 72 pt raised 18 pt.
- **Thumb zone:** primary CTAs in the bottom 45%. Home PLAY bottom edge sits 16 pt above the tab bar.
- **Modals:** max width 358 pt, centred, never full screen; 24 pt padding inside the frame; ribbon overlaps 28 pt.
- **Radii:** `--r-s 12 · --r-m 18 · --r-l 24 · --r-xl 28 · --r-pill 999`.
- **Z-order:** scene < page content < top bar/tab bar < toasts < scrim < modal < reward flight layer.

---

## 10. Shared game chrome

One module (step 2: `neon-arcade/ui/chrome.js` + `chrome.css`) used by all 5 games. Each game passes
`{ id, title, accent, accentDeep, art }` and callbacks; the module owns layout, motion, sound and haptics.

### 10.1 HUD top bar (in game)
Height 52 + safe top. Left: **pause** (round royal 44). Centre: **score chip** (plum inset pill, accent 3 px rim,
Lilita 24 white outlined; pops 1.15 on change). Right: up to two **resource chips** (timer, ammo, hearts, stars,
moves), same chip style with a 24 icon. No other UI at the top. Game-specific controls live at the bottom only.

### 10.2 Start card
Scene: the game's painted key art fills the screen (dimmed 25% at the bottom). Card from the bottom third:
1. Accent ribbon with the game title (`--fs-h2`), or for a first visit the big gold title above the card (`--fs-hero`).
2. Level / mode line ("LEVEL 4 · BEST 12,400").
3. Up to 3 rules rows: 40 pt painted icon in a cream circle + Rubik 16 text (≤12 words each).
4. Primary XL gold "PLAY" (or "PLAY LEVEL 4").
5. Secondary M row: "LOBBY" (royal, home icon) and, when relevant, "OPTIONS" (royal).
Leo (`point` pose) peeks from the card's right edge on the first visit only.

### 10.3 Pause card
Scrim + royal panel, ribbon "PAUSED" in the accent. Big icon toggles for Sound / Music / Haptics (round 64,
on = gold, off = disabled grey). Buttons: Primary L "RESUME", Secondary M "RESTART", Danger M "QUIT".

### 10.4 Result card (win)
Royal panel with a **gold** ribbon "VICTORY!" (or "NEW BEST!"), light rays behind the panel, Leo `happy` standing on
the ribbon's left end. Contents: 3 stars (72), score (`--fs-h1`) with "BEST 12,400" under it, reward row of cream
tiles (coins, XP crown, chest key), then **Ad green L "×2 ▶"** and **Primary L "CONTINUE"**, ghost "Lobby" under.
**Lose** variant: ribbon in the accent with "SO CLOSE!", Leo `sad`, stars empty, score, "Try again" primary.

### 10.5 Revive card
Small royal panel (max 320) with a 5 s countdown ring (gold stroke on plum, Lilita 40 number). Title "KEEP
GOING?". Ad green L "REVIVE ▶ AD", gem price button (Secondary M with gem 20 + "10"), ghost "No thanks" (appears
after 1 s). Leo `wow` peeks from the top.

### 10.6 Level map / select (games that have one)
Nodes are round 64 medallions: done = gold with stars under it, current = accent fill + bouncing + "PLAY" tip,
locked = grey with lock. Path dots in cream. Background is the game's painted scene.

---

## 11. Screens: home at a glance

Painted scene (`bg-home`: disco palace terrace at sunset with the stage) → top bar → Leo on the stage with a speech
bubble (white, plum 3 px, tail) → side rails of round 56 event medallions (gift, daily, 2×) → hero game card
(horizontal, art left, gold frame, accent band) → **XL PLAY** → quest chips (3 cream tiles) → 4 chest slots (inset
wells; ready = glowing + bouncing chest) → tab bar.

---

## 12. UI kit to generate in step 2

Generate with gpt-image-2 on a flat `#00ff00` screen and key it out (the model refuses `background:"transparent"`;
see `neon-arcade/ui/board/` for the prompt style). Export PNG + WebP; sizes are the master export at 3×.
Target total kit < 2.5 MB WebP.

| # | Asset | File (`neon-arcade/ui/kit/`) | Master px | Notes |
|---|---|---|---|---|
| 1 | Royal panel 9-slice | `panel-royal.png` | 384 × 384 | corners 96 px, stretchable centre; no ribbon |
| 2 | Royal panel with ribbon (modal) | `panel-modal.png` | 1080 × 1500 | the board's panel, ribbon blank |
| 3 | Ribbon banner, pink (9-slice middle) | `ribbon-pink.png` | 1080 × 220 | blank; also `ribbon-gold.png`, and a white `ribbon-tint.png` to tint per accent |
| 4 | Header bar strip | `header-bar.png` | 1170 × 192 | repeat-x centre |
| 5 | Cream tile | `tile-cream.png` | 240 × 240 | 9-slice |
| 6 | Inset well | `well.png` | 192 × 192 | 9-slice |
| 7 | Button skins ×5 | `btn-gold/purple/green/ruby/grey.png` | 600 × 216 each | 9-slice (cap 96 px); plus `-pressed` variant each (10 files) |
| 8 | Round button skins | `btn-round-purple/ruby/gold.png` | 156 × 156 | + pressed |
| 9 | Coin | `ic-coin.png` | 288 × 288 | also a 6-frame spin strip `fx-coin-spin.png` 6 × 96 |
| 10 | Gem | `ic-gem.png` | 288 × 288 | |
| 11 | Crown XP | `ic-crown-xp.png` | 288 × 288 | |
| 12 | Crown level badge | `badge-crown.png` | 360 × 440 | blank ribbon for the number |
| 13 | Star full / empty | `ic-star.png`, `ic-star-empty.png` | 216 × 216 | |
| 14 | Lock | `ic-lock.png` | 144 × 144 | |
| 15 | Tab icons ×5 + PLAY medallion | `tab-shop/games/road/me.png`, `tab-play.png` | 144 × 144; play 216 × 216 | |
| 16 | System glyphs | `ic-pause/settings/close/info/sound/music/haptic/back/share/home.png` | 96 × 96 | white glyph, plum outline |
| 17 | Chests ×5 tiers × 3 states | `chest-{wood,silver,gold,royal,disco}-{closed,ready,open}.png` | 480 × 480 | 15 files |
| 18 | Hearts, timer, ammo, moves HUD icons | `hud-heart/timer/ammo/moves.png` | 96 × 96 | |
| 19 | Event medallions | `ev-gift/daily/x2/new.png` | 168 × 168 | |
| 20 | Light rays + reward burst | `fx-rays.png`, `fx-burst.png` | 1024 × 1024 | additive, rotate in CSS |
| 21 | Confetti + sparkle sprites | `fx-confetti.png` (atlas), `fx-sparkle.png` | 512 × 512 | |
| 22 | Home scene | `bg-home.webp` | 1170 × 2532 | the board's scene, upscaled/redone at full size |
| 23 | Scene per game (start/result backdrop) | `bg-{slip,river,brick,tower,morro}.webp` | 1170 × 2532 | tower reuses `party-hill/bg/tower-map.webp`; Morro keeps `hill.webp` |
| 24 | Game cards 3:4 | `card-{game}.webp` | 540 × 720 | replace `hub/thumbs/*` |
| 25 | Speech bubble | `bubble.png` | 480 × 240 | 9-slice |
| 26 | Progress bar frame + fill | `bar-frame.png`, `bar-fill-gold.png` | 600 × 72 | 9-slice; fill tinted per accent |
| 27 | Toggle on/off | `toggle-on/off.png` | 168 × 96 | |

Leo poses are the AI-generated white-disco-suit set from BRAND.md (always-on star shades); the owner should have the final Leo redrawn by an artist (AI art copyright caveat in BRAND.md). **Party Hill is now "Disco Tower"**: the game id and files stay `party-hill`, but the theme is a neon party skyscraper (districts Lobby Lounge, Roller Rink, Karaoke Club, Sky Lounge, plus rooftop parties) instead of a hillside; only Morro Boot Camp keeps the hill.

---

## 13. CSS token block

```css
:root{
  /* palette */
  --plum:#2a0e3f; --pink:#ff3dbb; --cyan:#2ff3ff; --gold:#ffd84a; --royal:#6b2bd9; --mane:#ff9a2e;
  --fur:#ffd9a0; --cream:#fff6e0; --ruby:#ff3b5c; --green:#2fcf5b;
  /* surfaces */
  --scene-fallback:linear-gradient(180deg,#ff9a5a 0%,#c83c8f 45%,#4a1890 100%);
  --scrim:rgba(26,8,48,.72);
  --panel:linear-gradient(180deg,#7b3ae8,#4c1a9e); --panel-lip:0 8px 0 var(--plum);
  --frame-gold:linear-gradient(180deg,#fff2a8,#ffd84a 40%,#e39a12);
  --inset:#2c0f5c; --inset-sh:inset 0 3px 0 rgba(0,0,0,.35);
  --tile:linear-gradient(180deg,#fff6e0,#ffe3a8); --tile-lip:0 4px 0 #c98a2a;
  --ribbon:linear-gradient(180deg,#ff6fd0,#ff3dbb 50%,#d61f95); --ribbon-tail:#9a0e6a;
  /* buttons: face / lip */
  --btn-gold:linear-gradient(180deg,#fff08a,#ffd84a 45%,#ffb21a); --btn-gold-lip:#b86a00;
  --btn-royal:linear-gradient(180deg,#a06bff,#7b3ae8 50%,#6b2bd9); --btn-royal-lip:#3a1580;
  --btn-green:linear-gradient(180deg,#7cf06a,#2fcf5b 50%,#17a344); --btn-green-lip:#0d6b2c;
  --btn-ruby:linear-gradient(180deg,#ff7a8f,#ff3b5c 50%,#d81e46); --btn-ruby-lip:#8a0f2a;
  --btn-off:linear-gradient(180deg,#b9aecb,#8e82a6); --btn-off-lip:#5b4f72;
  --gloss:linear-gradient(180deg,rgba(255,255,255,.6),rgba(255,255,255,.08));
  /* text */
  --text:#fff; --text-dim:#c9b5ff; --text-on-tile:var(--plum);
  --t-outline-fallback:
    -3px 0 0 var(--plum),3px 0 0 var(--plum),0 -3px 0 var(--plum),0 3px 0 var(--plum),
    -2px -2px 0 var(--plum),2px -2px 0 var(--plum),-2px 2px 0 var(--plum),2px 2px 0 var(--plum),0 6px 0 var(--plum);
  /* game accents (override per game on <body>) */
  --accent:var(--gold); --accent-deep:#b86a00;
  --acc-slip:#2ff3ff; --acc-slip-d:#0a8fb0;   --acc-river:#ff3dbb; --acc-river-d:#a8147a;
  --acc-brick:#ff9a2e; --acc-brick-d:#c25a0a; --acc-hill:#ff6b5a; --acc-hill-d:#b8322a;
  --acc-morro:#a6e22e; --acc-morro-d:#5c8f0e;
  /* type */
  --font-display:'Lilita One',Rubik,system-ui,sans-serif; --font-ui:Rubik,system-ui,sans-serif;
  --fs-hero:56px; --fs-h1:40px; --fs-h2:28px; --fs-h3:22px; --fs-num:20px;
  --fs-body:16px; --fs-small:13px; --fs-micro:11px;
  /* spacing, radii */
  --s1:4px; --s2:8px; --s3:12px; --s4:16px; --s5:24px; --s6:32px; --s7:48px;
  --r-s:12px; --r-m:18px; --r-l:24px; --r-xl:28px; --r-pill:999px;
  --ol:3px;                      /* plum outline width on controls */
  /* sizes */
  --btn-xl:76px; --btn-l:60px; --btn-m:48px; --btn-s:36px; --btn-round:52px; --tap-min:44px;
  --topbar-h:56px; --tabbar-h:76px; --hud-h:52px; --modal-max:358px;
  /* safe areas */
  --sat:env(safe-area-inset-top,0px); --sab:env(safe-area-inset-bottom,0px);
  --sal:env(safe-area-inset-left,0px); --sar:env(safe-area-inset-right,0px);
  /* motion */
  --dur-press:80ms; --dur-release:160ms; --dur-pop:280ms; --dur-out:180ms; --dur-screen:300ms;
  --dur-stagger:40ms; --dur-reward:650ms; --dur-count:500ms; --dur-star:220ms; --dur-idle:1600ms;
  --ease-out:cubic-bezier(.05,.7,.1,1); --ease-in:cubic-bezier(.3,0,.8,.15);
  --ease-pop:cubic-bezier(.34,1.56,.64,1); --ease-flight:cubic-bezier(.45,0,.55,1);
}
```

Reference implementation of the button, panel, ribbon and outlined text: `neon-arcade/ui/board/board.html`.

---

## 14. Open decisions for the owner

1. **Warm painted scenes instead of the dark neon night** as the base look (neon stays as accents).
2. **Buttons are shared, accents are not on buttons:** every game uses gold PLAY / purple secondary / green ad;
   the game's colour shows only on ribbons, HUD rims and progress fills.
3. **Gem shape:** hexagonal pink-magenta brilliant (not cyan, not a heart) as the premium currency.
