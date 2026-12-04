# Roarcade brand guide

> **All art in `neon-arcade/brand/` is PLACEHOLDER art.** It was hand-written as SVG code to unblock the
> build and to show the direction. A professional character artist should replace it (see the
> [artist brief](#6-artist-brief-send-as-is)). Keep the file names when you swap the files, and the app
> picks up the new art automatically.

Review sheet: `neon-arcade/brand/_contact-sheet.png`.

---

## 1. Name and tagline

| | |
|---|---|
| App name (working) | **Roarcade** |
| Mascot | **King Leo** (self-given title: *Leo the Magnificent*; insists on *His Royal Roarness*) |
| Tagline | **Party games fit for a king.** |
| Store title idea | *Roarcade: King Leo's Party Games* (both stores cap names at 30 characters, so a shorter form such as *Roarcade: Party Mini Games* may be needed) |

Background and the name research: `docs/research/1-brand-mascot.md`. Before launch, run a trademark search
(USPTO, EUIPO and WIPO, Classes 9 and 41) and check the domains at a registrar. Neither has been done.

### How to swap the name later
1. Edit `APP_NAME` (and `TAGLINE`) in `neon-arcade/brand/brand.js`. That constant is the only place the name
   lives. Voice lines use `{APP}` and `{MASCOT}` placeholders, so they follow automatically through `BRAND.say()`.
2. Replace `neon-arcade/brand/logo.svg` (the wordmark is artwork, so it does not update itself).
   To regenerate it from the build script, edit `word = 'ROARCADE'` in `brand/_src/build.py`, add any new
   letters to `brand/_src/lilita-glyphs.json` (see the script header), then run the build.
3. Update the web manifest and store listings (owned by other tasks).
4. Search the repo for the old name: `grep -ri roarcade`. Only `brand/` and docs should match.

---

## 2. Mascot bible: King Leo

### Who he is
A **vain disco king** who crowned himself. He runs the party palace (the hub) and reacts to everything
the player does. Identity in one line: *a glam night-club lion whose whole personality is his mane.*

- **Vain:** mane flips, mirror talk, takes credit for your wins.
- **Dramatic:** faints at losses, issues "royal decrees".
- **Party-obsessed:** every win is a party; he DJs.
- **Big-hearted underneath:** always happy to see you. The joke lands on **him**, never on the player.
- **Self-proclaimed:** nobody crowned him (running gag).

### Signature look (the four things that make him Leo)
1. **Oversized round, cloud-like mane** in orange-gold. It is the silhouette; it must read as a black blob at 48 px.
2. **Small gold crown with a mini disco ball** on the centre point and a pink gem on the band, worn tilted.
3. **Gold star-shaped sunglasses**, usually pushed up on his head, worn on the eyes when he is being "cool".
4. **Short cape**, royal purple outside with a hot-pink lining, plus a gold "L" medallion.

Chibi proportions: the head is about as big as the whole body. Outline is dark plum `#2a0e3f`, never black.

### Voice
- Short: 12 words or fewer in UI, about 60 characters max (`brand.js` lines all fit); push titles 40 or fewer.
- PG and family-friendly. Light self-mockery. At most one playful "I missed you" guilt line per week in push.
- Ad offers are always opt-in and always say what the player gets.
- Lines live in `BRAND.lines` (categories: `win`, `lose`, `dailyReturn`, `adOffer`, `levelUp`, `welcome`, `idle`).
  Use `BRAND.say('win')` to pick one.

### Do
- Make him the butt of the joke (his vanity, his drama).
- Keep the four signature items visible in every pose (sunglasses may be on the head or the eyes).
- Use the poses for their jobs: `happy` for wins, `sad` for losses, `wow` for rewards and chests,
  `point` for tutorials and "look here", `idle` for the hub, `head` for avatars, push icons and badges.
- Give him per-game costumes later (pilot goggles, paintball visor, hard hat) on top of the base design.

### Don't
- **No King Julien / DreamWorks territory:** no lemurs or primates, no leaf or fruit crowns, no tropical or
  Madagascar setting, no "I Like to Move It" (or "move it"), no lines, accents or sidekicks from the films.
- **Don't look like** Simba or Mufasa (Disney), Alex (*Madagascar*), or the MGM lion logo pose.
  Never write "Lion King" in any copy.
- Don't make him mean to the player, guilt-trip, or mock failure.
- Don't redraw him off-model: no realistic lion, no long body, no black outlines, no other crown shape.
- Don't use him in ads that misrepresent gameplay.
- Don't use AI image generators for final mascot art (copyright and look-alike risk; see the research doc).

### Where he appears
Splash and loading, onboarding (3 screens), hub home (idle with a rotating speech bubble), game select
reactions, results screens (win and lose), daily reward and streaks, rewarded-ad offer cards, level-up and
unlock moments, push notification icon, the store icon and first screenshot, social posts, and empty or
error states ("The royal Wi-Fi has fainted.").

### Files (`neon-arcade/brand/`)
| File | Use |
|---|---|
| `leo-idle.svg` | Hub, default. Hands on hips, smug smirk, shades up. |
| `leo-happy.svg` | Win, celebration. Arms up, confetti. |
| `leo-sad.svg` | Lose. Fake-crying, paw to forehead, crown slipping. |
| `leo-wow.svg` | Rewards, chests, unlocks. Star-eyes, arms out, sparkles. |
| `leo-point.svg` | Tutorials. Shades on, points to the viewer's right. Mirror with CSS `transform: scaleX(-1)` to point left. |
| `leo-head.svg` | Avatars, badges, notifications. |
| `icon.svg`, `icon-1024/512/192/180.png` | App icon. |
| `logo.svg` | Wordmark. |
| `brand.js` | `window.BRAND`: name, tagline, colours, fonts, art paths, voice lines. |
| `_src/` | Generator (`build.py`), renderer (`render.js`), glyph outlines, transparent PNG previews. Not loaded at runtime. |

All mascot SVGs are 512 x 512, transparent background, and self-contained (no external fonts or images).
Some poses have small decorations (confetti, sparkles, tear drops) inside the canvas.

---

## 3. Palette and type ("Neon Royal Party")

| Token | Hex | Use |
|---|---|---|
| `pink` | `#ff3dbb` | Cape lining, "CADE" in the logo, highlights, CTAs |
| `cyan` | `#2ff3ff` | Eye glints, gems, neon accents |
| `gold` | `#ffd84a` | Crown, sunglasses, coins, "ROAR" in the logo, rims |
| `royal` | `#6b2bd9` | Cape, icon background, hub panels |
| `mane` | `#ff9a2e` | Leo's mane, the hero colour |
| `bg` | `#1a0b2e` | Dark purple background (lighter royal-purple to magenta gradients are encouraged) |
| `plum` | `#2a0e3f` | Outlines and text on light surfaces |
| `fur` | `#ffd9a0` | Leo's fur |

The same values are in `BRAND.colors`. Art also uses tints: mane shade `#e2681a`, gold shade `#e39a12`,
fur shade `#f0b26e`, cream `#fff2dc`, deep cape `#4c1a9e`.

**Type:** **Lilita One** for display (titles, numbers, buttons), **Rubik** 500/700/900 for body and UI.
Both are SIL Open Font License fonts from Google Fonts. Fallbacks are in `BRAND.fonts`.
The logo is converted to paths, so it does not need the font.

---

## 4. Logo rules
- `logo.svg`: "ROARCADE" in Lilita One outlines. "ROAR" is gold with a pink inline, "CADE" is pink with a gold
  inline, with a thick plum outline and a drop. Leo's crown sits on the R.
- Works on dark and light backgrounds because of the plum outline. Minimum width about 160 px.
- Don't recolour, stretch, re-letter, or remove the crown. Leave clear space of at least the crown's height.

---

## 5. App icon rules
- Leo's head (shades up, smug) on a bright royal-purple radial gradient with light rays and a gold rim.
  **No text** in the icon.
- `icon.svg` is the master. PNGs: `icon-1024.png` (App Store, Play feature source), `icon-512.png` (Play / PWA),
  `icon-192.png` (PWA / Android), `icon-180.png` (iOS home screen). All are full-bleed squares with no transparency.
  The stores apply their own corner mask, so do not pre-round the corners.
- The gold rim is drawn as a rounded square close to the edge so it survives the iOS mask. For Android adaptive
  icons (circle or squircle mask) the final art needs a separate foreground (head) and background (gradient)
  layer, with the head inside the central 66% safe zone. The rim should be dropped there.
- Keep the face big: it must read at 40 px. Bright background, not a dark tile (dark icons vanish in store grids).
- A/B test icon variants with Google Play *Store listing experiments* and Apple *Product Page Optimization*.

---

## 6. Artist brief (send as-is)

**Project:** Roarcade, a mobile mini-games collection (HTML5, portrait). We need the final art for our
mascot, **King Leo**, a vain, dramatic, party-loving lion who crowned himself king of a disco palace.
Placeholder art and a contact sheet are attached for direction only. Please do not trace them;
we want your original, better design that keeps the identity below.

**Must-haves (identity):**
- Chibi proportions (head about 1:1 to 1:1.5 with the body). Readable silhouette at 48 px.
- Oversized, round, cloud-like orange-gold mane (blow-dried, glamorous). This is his silhouette.
- Small gold crown worn tilted, with a **mini disco ball** on the centre point and a pink gem on the band.
- Gold **star-shaped sunglasses**, shown both pushed up on the mane and worn.
- Short cape: royal purple outside (`#6b2bd9`), hot-pink lining (`#ff3dbb`); gold "L" medallion.
- Fur `#ffd9a0`, mane `#ff9a2e` to `#ffd84a`, outline dark plum `#2a0e3f` (not black), cyan `#2ff3ff` eye glints.
- Style: flat 2D vector with soft cel shading, friendly and bright, family-friendly.

**Must-avoid (legal):** it must not resemble Disney's Simba or Mufasa, DreamWorks' Alex or King Julien
(*Madagascar*), or the MGM lion. No lemur or primate features, no leaf or fruit crown, no tropical setting.
No AI-generated imagery in any deliverable or in the process beyond private mood boards (please confirm).

**Personality:** vain (mane flips, mirror selfies), dramatic (fake faints, royal decrees), party DJ, warm-hearted.
He is the joke, never mean to the player.

**Deliverables (v1):**
1. Character design: front, 3/4 and back turnaround.
2. 14 expressions: neutral idle, smug, ecstatic, laughing, proud, wink, shocked, pouty, dramatic fake-crying,
   tantrum, thinking, sleepy, love-struck, comic scared.
3. 10 poses: idle on throne, wave, point/present, mane flip, dance, dramatic faint, trumpet fanfare,
   holding a coin sack, holding a mini TV, selfie.
4. Icon-safe head (front), plus a one-colour glyph (crown + mane).
5. App icon: head on a bright royal-purple gradient, no text, 1024 x 1024, plus separate foreground and
   background layers for Android adaptive icons.
6. Optional: mouth shapes for lip-sync.

**Files:** layered, rig-ready vector source (AI or SVG; PSD acceptable for painted extras), with separate named
layers for mane, ears, head, eyes, brows, mouth, crown, sunglasses, cape, body, arms, legs and tail (for
animation in Rive). Export each pose and expression as SVG and as transparent PNG at 1024 x 1024, centred in a square.

**Process:** 2 to 3 rough sketches first, then one round of feedback before the final line and colour,
then 2 revision rounds on finals.

**Rights and ownership:** this is a work made for hire, or, where that does not apply, a full and exclusive
assignment to the client of all copyright and other IP rights worldwide in all deliverables, sketches and
source files, for all media, including the right to modify, animate, merchandise and register trademarks.
The artist waives moral rights to the extent the law allows and may show the final work in a portfolio
after the app launches, unless told otherwise. The artist warrants the work is original, was not traced
or copied from any existing character, and contains no AI-generated material. Payment completes the transfer.

**Budget guide:** about USD 1,500 to 5,000 for the full v1 package (mid-tier freelance rates); quote per
item is welcome. Please include timeline and a portfolio with chibi or mobile-game characters.

---

## 7. About the placeholder art
- Hand-written SVG, generated by `neon-arcade/brand/_src/build.py` from one set of shared parts (head, mane,
  crown, sunglasses, cape, limbs), so all files stay on-model with each other.
- To rebuild: `python3 neon-arcade/brand/_src/build.py && node neon-arcade/brand/_src/render.js`
  (needs Playwright with Chromium). The render step writes the icon PNGs, transparent pose previews in
  `_src/preview/`, and the contact sheet.
- The logo uses Lilita One outlines (SIL OFL 1.1, which allows use in logos), stored in `_src/lilita-glyphs.json`.
- These files are good enough for prototypes, store tests and soft launch, but they are not final brand art.
