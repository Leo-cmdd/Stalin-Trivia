# Google Play Data safety form

Answers follow what R1's native layer does (`docs/RELEASE.md`, `app/native-src/`) and the policy in `neon-arcade/privacy.html`. Re-check against the SDK versions in `app/package.json` before each release: Google publishes each SDK's own data disclosure (AdMob and Firebase pages in the Play SDK index), and the form must at least cover what they say.

## Overview section
| Question | Answer |
|---|---|
| Does the app collect or share any required user data types? | Yes |
| Is all data encrypted in transit? | Yes (HTTPS only, cleartext off) |
| Can users request that data be deleted? | The app has no accounts and no name or email, so there is nothing for us to delete. Answer "No" to a deletion mechanism, and the privacy policy tells users how to reset the advertising ID and where to email questions. |
| Committed to Play Families policy? | No (not child-directed) |
| Independent security review? | No |

## Data types
Mark each as **Collected**, **Shared** (with Google as an ad network that is a third party for the form, not a service provider, so yes for ads), **required or optional**, and purposes.

| Category / type | Collected | Shared | Optional? | Purposes | Notes |
|---|---|---|---|---|---|
| Location → Approximate location | Yes | Yes | Required for the ad SDK (derived from IP) | Advertising or marketing; Analytics | Declared by AdMob/Firebase. No precise location. |
| App activity → App interactions | Yes | No (Firebase is a service provider for us) | Optional (off if consent refused) | Analytics | session_begin, run_end, level_end, level_up, purchase |
| App info and performance → Diagnostics | Yes | Yes | Required by SDKs | Analytics; App functionality | Ad SDK latency and diagnostics. No Crashlytics in v1. If Crashlytics is added, also tick Crash logs. |
| Device or other IDs | Yes | Yes | Optional (user can reset) | Advertising or marketing; Analytics | Advertising ID (AAID) and Firebase app-instance ID. |
| Financial info → Purchase history | No | No | | | Handled by Google Play Billing; Google's own collection is excluded from the form. |
| Personal info (name, email, address, user IDs, phone) | **No** | | | | |
| Photos, videos, audio, files, contacts, calendar, messages | **No** | | | | |
| Health and fitness | **No** | | | | |
| Web browsing | **No** | | | | |

Also set: **Ads** = Yes in "App content". Data handling: ads data is not used for anything the policy doesn't state, and is not sold.

## If the owner decides on a child-directed / Families listing
Set the AdMob "tag for child-directed treatment" and "under age of consent", remove the advertising ID purposes, switch off Firebase analytics, and answer the Families questionnaire. That is a different build configuration; ask the coordinating session first.
