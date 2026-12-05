# Handoff: design consistency pass (2026-12-05)

Read docs/ROADMAP.md, docs/CONTRACT.md, docs/WORKPLAN.md and docs/DESIGN-CONSISTENCY.md first.
DESIGN-CONSISTENCY.md is binding.

## State
- Branch `claude/neon-arcade-game-hub-h0w3ar`. Game in `neon-arcade/`.
- Live artifact (the owner plays here; ALWAYS republish to this same one, never a new one):
  slug `3bbc3f3f-9561-4671-861c-8dfe23ffdb58`, URL https://claude.ai/artifact/8Nq8B5F2exuAuFdvG6wTwM.
  Last published version `1796462212-efac`; check get_artifact for the live one. Publish with publish_files in
  patch mode: call list_files first and keep the served paths (they mirror `neon-arcade/`).
- Design pass, partly done:
  - `neon-arcade/ui/ui.css`, `ui.js` and `ui/kit/*.webp` exist. The kit icons are generated with OpenAI
    `gpt-image-2` via the proxy (`Authorization: Bearer sk-dummy`), on #00FF00 then keyed to transparent
    locally, because transparent backgrounds are not supported.
  - Hub restyle started: `hub/hub.css`, `hub/hub.js`.
  - New shop item renders (`ui/kit/it-*.webp`, `noads.webp`, `coinbag`, `gempile`) were generated but may not
    be wired in yet.
  - The games were probably NOT converted yet.
- All art must come from OpenAI image generation. No hand-made SVG or vector art, and no emoji.
- Mascot: King Leo, a lion in a white disco suit with star sunglasses ALWAYS covering his eyes
  (`neon-arcade/brand/leo-*.webp`).

## Owner's open fix list (do ALL of it, then republish and send screenshots)
1. **Roads go bottom to top**: step 1 at the bottom, climbing upward, auto-scrolled to the current step. This
   applies to the hub ROAD tab and every per-game road or map; the Disco Tower map already does this.
2. **Shop**:
   - The wardrobe items need 3D renders (use `it-*.webp`).
   - One locked/SOON style.
   - Section headers use the Lilita type scale, not tracked small caps.
   - The Remove Ads card must not be cut off by the nav (add bottom padding).
   - Use the kit gift and no-ads icons.
3. **Shared result card for ALL 5 games**:
   - Purple panel, gold trim, pink ribbon title.
   - ONE gold primary; green = watch ad; purple secondaries (replay, map, LOBBY).
   - Stat tiles in the card material.
   - Kill these: Neon River's pink neon border, cyan buttons, ▶️ emoji and ghost LOBBY.
   - Convert the start, pause and result overlays of Slip Lines, Brick Blitz, Morro, Neon River and Disco Tower.
4. **Disco Tower**:
   - "FLOOR n" header: use the type scale.
   - Leo's speech bubble: the shared bubble with a tail.
   - Puzzle props (shirts, shape buttons, doors) get the toy material (bevel, lip, top-left light).
   - Fix the pink rectangle glitch at the right edge on floor 3.
   - Floor-cleared card: TOWER MAP and LOBBY become purple; hide the duplicate Leo behind the modal.
   - Map footer "Tap a floor to play": use the lattice or shared footer, not a flat bar.
5. **Chest reveal**:
   - Generated chest art per tier (no flat vector chest).
   - Kit icons on the reward cards (no flat "XP" badge or "×1" box).
   - Title in the ribbon or outlined type.
6. **Crown Up modal**:
   - Leo and the level badge overlap the title: fix the layout.
   - The unlock card uses the shared frame (no cyan border, no small caps).
7. **Home**:
   - Quest chip text must never truncate.
   - One pink hex gem everywhere (no cyan diamond).
   - Kit icons for Daily, the streak flame, the chest meter, gear, gift and all tabs.
   - The centre tab becomes HOME (a crown), not a second PLAY.
   - Better empty chest slots.
   - Lattice background below the hero.
   - Leo's bubble must not cover his mane.
8. **Sweep every game** for leftover cyan neon borders, cyan buttons, emoji, ghost buttons and small caps.

## Process
- Use Sonnet at medium effort. Run at most 2 helpers at a time.
- Test with Playwright at 390×844 (`index.html?noftue` skips first launch).
- Commit and push, then republish the SAME artifact, then tell the owner, with screenshots.

## Also pending (owner)
- **Domain and trademark check for "Roarcade":** the network blocks registrar lookups here. The owner checks
  them, or approves a network request. Note that a ROARcade arcade venue exists in Winston-Salem, NC.
- **Making the GitHub repo private:** not answered yet. Don't change it without the owner's OK.
