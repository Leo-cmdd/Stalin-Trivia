# Store kit (workstream S1)

Everything needed to fill the Google Play and App Store listings. Nothing here is submitted: no developer accounts exist yet.

| File | What |
|---|---|
| `listing-google-play.md` | Title, short and full description, graphics list, release notes |
| `listing-app-store.md` | Name, subtitle, promo text, keywords, description changes, review notes, IAP details |
| `aso-keywords.md` | Keyword strategy for both stores |
| `content-rating.md` | IARC (Play) and Apple age-rating answers, target audience |
| `data-safety.md` | Google Play Data safety form answers |
| `apple-privacy-labels.md` | App Store privacy labels and ATT |
| `screenshots/` | 8 shots x 3 sizes (Play 1080x1920, iPhone 6.9" 1320x2868, 6.5" 1284x2778) |
| `preview-video.md` | 30 s preview shot list |
| `tester-recruitment.md` | Closed-test steps and posts |
| `../../neon-arcade/privacy.html`, `support.html`, `terms.html` | The pages the stores link to (host them at the owner's domain) |

Regenerate the screenshots: `node tools/store-screenshots.js` (edit captions or screens in `SHOTS`). They are captured from the real game with a demo save (Crown 12, some coins and gems); Morro Boot Camp is left out on purpose until its look is decided.

## Placeholders to replace before publishing
Search the repo for these; all are plain text.
| Placeholder | Where | Replace with |
|---|---|---|
| `[DEVELOPER NAME]` | `privacy.html`, `support.html`, all listing files | Your legal name or company |
| `[CONTACT EMAIL]` | same (a `mailto:` link and the visible text) | A real support mailbox |
| `[DOMAIN]` | `privacy.html`, listings | Your domain |
| `[PRIVACY URL]`, `[SUPPORT URL]` | listings | The hosted `privacy.html` and `support.html` |
| `[DATE]`, `[2 working days]`, `[POSTAL ADDRESS ...]` | `privacy.html`, `support.html` | Date of publishing, your promised reply time, address if the store/law requires it |
| `[GOOGLE GROUP / OPT-IN LINK]` | `tester-recruitment.md` | From Play Console |
Then also set `privacyPolicyUrl` in `app/roarcade.config.json`.

## Needs the owner
1. **Developer name, contact email, domain** (placeholders above) and where to host the two pages. They need to be on a public HTTPS URL; the game's own hosting (GitHub Pages deploy) works but a stable domain is better. Check that the trademark and domain for "Roarcade" are free first (a ROARcade arcade exists in Winston-Salem, NC).
2. **Decide Morro Boot Camp**: realistic guns (age rating 12+/Teen, shown in `content-rating.md`) or a cartoon/paintball reskin (4+ / Everyone). Until then the screenshots and the video leave it out, and its line in the Play description is marked for removal.
3. **Accounts and consoles**: Play Console, App Store Connect, AdMob, Firebase; create the `remove_ads` product; enter the data-safety and privacy answers by hand (the forms can't be imported).
4. **Check the answers** in `data-safety.md` and `apple-privacy-labels.md` against the final SDK versions, and set Firebase data retention to the shortest option (the policy says "at most 14 months").
5. **Target audience**: confirm "not for children" (default here). A Families listing changes ads and analytics.
6. **Feature graphic** 1024x500 for Google Play, and the final icon and mascot art (docs/BRAND.md says the AI art should be repainted by a human artist; the screenshots use the current art).
7. **iPad**: either build iPhone-only or ask for iPad screenshot frames (2064x2752).
8. **12 testers** for the Play closed test; the post is ready.
9. Real-device test, then re-take screenshots if the UI changes.
10. The privacy page promises things only the owner can do: Firebase retention, the AdMob consent message and the support mailbox actually being read. Review the page with a lawyer if possible; it is a good-faith draft, not legal advice.
