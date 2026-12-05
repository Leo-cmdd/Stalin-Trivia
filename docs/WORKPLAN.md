# Work plan: one chat per task, sized to fit 5-hour usage windows

**Rules for staying inside the limit**
- Run at most 2 chats at the same time. Running 5 at once is what ran the limit out.
- Use Opus only where game feel or creative design is the hard part. Use Sonnet for building to a written spec,
  wiring, polish and launch work. Use Haiku for small mechanical jobs.
- Effort: use `high` only for the hardest work. Use `medium` for building to a spec, and `low` for chores.
- Every chat starts with the same first line:
  "Read docs/ROADMAP.md, docs/CONTRACT.md and docs/WORKPLAN.md, then do <task>."
  This stops it from redoing research.
- Each chat ends with a commit and push to its own branch, plus a 5-line summary.
- If a chat hits the limit, wait for the reset, then say "continue" in the SAME chat. Don't start over.

The time estimates below are rough. Usage depends on how much testing and how many screenshots a chat does.

## Window 1: now (already running in the coordinating chat)
| Task | Model | Effort |
|---|---|---|
| Finish the hub, Neon River and Party Hill (helpers resumed) | Opus 5.5 | high (already set) |
| Integrate, test the full flow and publish to the artifact | coordinating chat | — |

## Window 2
| Chat | Model | Effort | Scope |
|---|---|---|---|
| A. Playtest fixes for the hub, Neon River and Party Hill (from the owner's notes) | Sonnet 5.5 | high | Only what the owner reports |
| B. Polish Slip Lines and Brick Blitz, and wire them to NA roads (Task 6, part 1) | Sonnet 5.5 | medium | Juice, sound, haptics, `NA.reportRun` |

## Window 3
| Chat | Model | Effort | Scope |
|---|---|---|---|
| C. Morro Boot Camp polish, NA wiring, cartoon/paintball reskin decision (Task 6, part 2) | Sonnet 5.5 | high | Waits on the owner's decision about the guns |
| D. Party Hill floors 26–40 plus a level editor | Opus 5.5 | medium | Puzzle creativity needs Opus; the content format already exists |

## Window 4
| Chat | Model | Effort | Scope |
|---|---|---|---|
| E. Native app: Capacitor 8 wrap, AdMob plus consent/ATT, Firebase analytics, Remove-ads purchase, Codemagic iOS build (Task 7) | Sonnet 5.5 | high | Needs the owner's AdMob and Firebase accounts |
| F. Shop and cosmetics catalogue, Lion's Cup weekly event, 5th chest slot (progression leftovers) | Sonnet 5.5 | medium | Extends `progression.js` and the hub Shop tab |

## Window 5
| Chat | Model | Effort | Scope |
|---|---|---|---|
| G. Store launch kit: listings, screenshots, preview video script, ASO keywords, privacy policy, Data Safety, ratings (Task 8) | Sonnet 5.5 | medium | Needs the owner's developer accounts |
| H. Marketing: TikTok/Reels/Shorts content calendar with King Leo, Metricool scheduling, soft-launch plan (Task 9) | Sonnet 5.5 | low | Text and planning only |

## Window 6 and on
| Chat | Model | Effort | Scope |
|---|---|---|---|
| I. Closed-test bug fixes (from the 12 testers) | Sonnet 5.5 | medium | Batch the bugs, one chat per batch |
| J. Small chores: resize screenshots, tweak copy, bump versions | Haiku 5.5 | low | |
| K. Soft-launch data review and tuning (retention, ad pacing) | Opus 5.5 | high | Once real data exists |

## Owner-only tasks (no chat needed)
- Hire the mascot artist using the brief in `docs/BRAND.md`.
- Create the Google Play ($25) and Apple ($99/yr) developer accounts, AdMob and Firebase.
- Decide on the name (Roarcade?) and Morro's guns.
- Keep the 12 testers ready for Window 4–5.

## Security gate (before Window 4 native build, and before every store release)
Chat S: Sonnet 5.5, high effort. Run `/security-review`, then go through this checklist:
- No secrets in the repo or its git history. Turn on GitHub secret scanning with push protection, and Dependabot.
- Keep the signing keystore offline and backed up (never in the repo); turn on Google Play App Signing.
- Strict Content-Security-Policy, no remote scripts (self-hosted fonts), no in-app navigation to other sites,
  HTTPS only, minimal Android and iOS permissions.
- No unsafe `innerHTML` with dynamic text; no debug or cheat switches (`NA.debug`, `?floor=`, `__PH_TEST`)
  in release builds.
- Lock dependency versions, keep the package list small, run `npm audit`.
- Owner: turn on two-factor authentication for Google Play, Apple, AdMob, Firebase, GitHub and email.
  Collect no personal data beyond what the ads SDK requires.
