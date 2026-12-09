# Apple App Privacy ("nutrition labels")

App Store Connect → App Privacy. Answers for the native iOS build (`docs/RELEASE.md`). Apple's wording: **Linked to you** = tied to identity or a device ID used for advertising/tracking; **Used to track you** = linked with third-party data for ads or shared with data brokers.

| Data type (Apple's list) | Collected? | Linked to the user? | Used to track? | Purposes | Source |
|---|---|---|---|---|---|
| Identifiers → Device ID | Yes | Yes | Yes (IDFA, only after the ATT prompt) | Third-party advertising; Analytics | AdMob (IDFA), Firebase app-instance ID |
| Usage data → Product interaction | Yes | No | No | Analytics | Firebase events (game, level, stars, duration, score) |
| Usage data → Advertising data | Yes | Yes | Yes | Third-party advertising | AdMob (ads seen/clicked) |
| Diagnostics → Performance data | Yes | No | No | Analytics; App functionality | SDK performance data |
| Location → Coarse location | Yes | No | No | Third-party advertising; Analytics | derived from IP by AdMob |
| Purchases → Purchase history | Yes | No | No | App functionality | StoreKit (Remove Ads); Apple handles the payment. Declare it if Apple's checker asks; we never see payment details. |
| Contact info, health, financial, contacts, user content, search history, browsing history, sensitive info | **No** | | | | |

**Tracking declaration:** the app tracks (IDFA with AdMob). Tracking domains: list the AdMob domains once shown in Xcode's privacy report (for example googleads.g.doubleclick.net, googleadservices.com; check the current list in AdMob's iOS documentation). The ATT prompt text is `iosAttMessage` in `app/roarcade.config.json`.

**Privacy manifest:** each Google SDK ships a `PrivacyInfo.xcprivacy`; check the merged report in Xcode (Product → Archive → Generate Privacy Report) matches the table before submitting.

**If the user refuses tracking:** AdMob serves only non-personalised ads and Firebase analytics stays off (R1 design). The label still has to describe the maximum case.
