# App Store listing (copy and paste)

Limits: name 30, subtitle 30, promotional text 170, keywords 100 (comma-separated, no spaces), description 4000.

**Name (26):** Roarcade: Party Mini Games
**Subtitle (25):** Quick fun, one-thumb play
**Promotional text (about 130, editable any time):**
New: Disco Tower floors, Smash Fiesta levels and King Leo's wardrobe. Play free, play offline, no sign-up.
**Keywords (see aso-keywords.md for the reasoning, 94 chars):**
`arcade,puzzle,offline,casual,brain,tap,brick,slide,lines,shooter,party,lion,hub,fun,quick,kids`
*(Don't repeat words that are already in the name or subtitle. Apple ignores them.)*

**Description:** use the Google Play full description (`listing-google-play.md`), with these App Store changes:
- Replace "Free to play. Ads are fair..." line with: "Free to play with optional ads. A one-time Remove Ads purchase (in-app purchase) stops the pop-ups."
- Delete the "Questions?" line; use the fields below.

**Support URL:** [SUPPORT URL] (hosted `neon-arcade/support.html`)
**Marketing URL (optional):** [DOMAIN]
**Privacy Policy URL:** [PRIVACY URL]
**Copyright:** 2026 [DEVELOPER NAME]
**Category:** Primary Games; sub-categories Casual and Puzzle (or Arcade). Secondary: Entertainment (optional).
**Age rating:** see `content-rating.md` (4+ or 9+ depending on Morro Boot Camp).
**Price:** Free. **In-app purchase:** "Remove Ads" (non-consumable), reference name "Remove Ads", product ID `remove_ads`, price tier $3.99 (see `app/roarcade.config.json`), review screenshot = shop tab.
**What's new (1.0):** Welcome to Roarcade! Six mini games, chests, daily gifts and King Leo's wardrobe.

**App Review notes (paste into the review notes box):**
The app needs no login. Ads and analytics start only after the consent prompts (Google UMP and Apple ATT). To test Remove Ads open the Shop tab and tap "Remove Ads"; "Restore purchase" is under it. The app works offline.

## Screenshots needed
| Slot | Size | Source |
|---|---|---|
| iPhone 6.9" (required) | 1320x2868 | `docs/store/screenshots/app-store-6.9/` |
| iPhone 6.5" (used if no 6.9") | 1284x2778 | `docs/store/screenshots/app-store-6.5/` |
| iPad 13" | 2064x2752 | **Only needed if the iOS app supports iPad.** Either set the target to iPhone only in the Xcode project, or capture iPad frames later (see README). |
| App preview video (optional) | 886x1920 (6.9") up to 30 s | `preview-video.md` |
