# Consistency rules, from a study of Clash Royale (owner's screenshots, 2026-12-05)

We do NOT copy Supercell's art, font, colours, blue-and-gold look, shield logo or layouts. We copy the
*discipline*: a small set of rules repeated without exception. These rules override docs/DESIGN.md where
they disagree.

## What makes it feel premium

1. **One material.** Every panel, button, tile and card is a chunky physical object: rounded corners, a lighter
   top bevel, a thick darker bottom lip (depth), one light source (top-left). Nothing is flat, and nothing is
   a web-style box with a thin border.
2. **One font voice.** A single chunky display face. It is always white or gold, with a dark outline and a hard
   drop shadow, so it reads on any background. Numbers are big and bold.
3. **Colour means something, everywhere.**
   - **Primary action** is one colour only (theirs is yellow).
   - **Close and danger** is red, and the close button is always top-right.
   - **Secondary and OK** has one colour.
   - **Rarity or tier** colours repeat on cards, chests and badges.
   - **Notification badges** are always a red circle with a white number, top-right of the icon.
4. **Calm base, vivid hero.**
   - **UI screens** sit on a calm, subtle patterned background (a tiled lattice).
   - **Saturated scenes** appear only in the hero spot: the home arena diorama, splash art and reward reveals.
     The UI never fights the art.
5. **Rendered icons with the same lighting.** Every icon is a small 3D-looking object (chest, coin bag, gem,
   trophy, crown) seen from the same angle and lit from the same side. No line icons, no emoji.
6. **The persistent frame.** The currency bar has the same order and position on every screen, each with "+".
   The bottom nav has 5 tabs: the selected tab widens, gets the highlight colour and shows its label, while
   the others show the icon only.
7. **Repeated templates.**
   - **Modal:** title in display type at the top, a red X top-right, and ONE primary button at the bottom.
   - **Card:** the same frame shape, with a cost badge top-left and a level or progress bar at the bottom.
   - **Road step:** one tile shape, connected by bridges, with the value on the left axis.
8. **Progression you can see.** Each milestone is a physical diorama ("arena") on a pedestal. The home hero
   shows the current one, and the road shows the next ones as tiles.
9. **Loading splash.** Character art, the logo and a one-line funny tip over a progress bar.

## Roarcade translation (binding for step 3)

- **Material:** the "Royal Disco" toy material. Royal-purple panels with a gold bevel and a plum bottom lip,
  glossy buttons with a lighter top half and a 4–6 px darker lip. One light source, from the top-left.
- **Base background for ALL UI screens:** a calm, deep royal-purple disco-floor lattice (subtle diamond tiles
  with a faint glow), generated as a seamless tile. Painted golden-hour scenes are used ONLY for:
  - the home hero diorama;
  - the loading splash;
  - game thumbnails and reward reveals.
- **Colour roles:**
  - gold = the only primary action;
  - purple = secondary/OK;
  - green = watch ad;
  - red = close/danger (X always top-right);
  - pink ribbon = titles;
  - tier colours for chests, the same everywhere: wood brown, silver, gold, royal pink-purple.
- **Notification badges:** a red circle with a white number, always top-right.
- **Font:** Lilita One, white or gold with a plum outline and a hard plum drop shadow, everywhere. Rubik for
  small body text only.
- **Icons:** one generated set, all rendered in the same 3/4 view and lighting: coin, gem, chest ×4 tiers,
  crown, star, trophy, lock, gift, flame (streak), each tab icon. No SVG line icons, no emoji.
- **Persistent top bar:** Crown level and XP, coins +, gems +, in the same place on every hub screen.
  Games use the shared HUD bar with the same styling.
- **Bottom nav:** 5 tabs; the selected tab widens, turns gold and shows its label; the others show the icon only.
- **Home hero:** "Leo's Venue", a 3D-looking diorama on a pedestal with King Leo performing on it. The venue
  changes as the Crown level rises: Garage Party → Roller Rink → Neon Nightclub → Rooftop Bash → Disco
  Palace. This is our arena progression. One painted diorama per venue (5 images).
- **Road:** each step is a diorama tile in the same shape, joined by small bridges. The reward is shown as a
  card on the tile, with step numbers on the left axis and the current position marked.
- **Templates:** use ONE modal component (ribbon title, red X, one gold CTA), ONE card frame (game cards and
  reward cards) and ONE result card shared by all 5 games.
- **Splash:** Leo art, the ROARCADE logo, a random `BRAND.say('idle')` tip and a gold progress bar.
