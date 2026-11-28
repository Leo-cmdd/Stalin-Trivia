# Scheduling approved posts

What Claude does with posts you approve on the desk. Nothing is scheduled without status `approved`.

## Steps for each `approved` post

1. Read `brand`. Metricool brand: `aiera` -> `7488204`, `obb` -> `6967462`. Never post one brand's content to the other.
2. Skip it and write `schedule_error` if anything below cannot be done. Never guess.
3. Pick the slot: the next free slot from now for that brand, one post per slot, 3 a day.
   - AI Era: 08:00, 12:30, 19:00 America/Sao_Paulo
   - OrangutanBB: 10:00, 13:30, 19:00 America/Sao_Paulo
   - "Free" means no other post of that brand is scheduled in Metricool at that time (check `getScheduledPosts`).
4. Text: use `captions_edit[network]` if present, else `captions[network]` (`SAME_AS_INSTAGRAM` copies Instagram).
5. Post in Metricool:
   - If `metricool.posts` exists (a draft): `updateScheduledPost` with the full original post, changing only `publicationDate`, `draft: false`, `autoPublish: true`, the text, and the media if the desk has a newer version. Updating changes the post id: store the new id.
   - Otherwise: `createScheduledPost` with public media URLs.
   - Always `autoPublish: true`. TikTok video: never set `autoAddMusic`. YouTube: `youtubeData.type: "short"`.
6. Write back: `status: "scheduled"`, `scheduled_for` (ISO), `scheduled: [{network, id, planner}]`, `schedule_error: null`.
7. After the slot passes, confirm the Instagram post is live and note the URL.

## Brand rules

- OrangutanBB: re-check price and stock in the live store (orangutanbb.com.br) before activating any post that shows a price. Product-focused imagery, no faces.
- AI Era: sources shown, hashtags `#aiera #aieranews` plus topic tags. Higgsfield posts need the official video attached.

## Known blockers (2026-11-28)

- **AI Era media hosting.** Metricool needs public media URLs. The voice-fixed Reels and the 18 to 22 Nov carousels are only stored inside the artifact. They were published through the GitHub Pages repo `goldbergga-a11y/aiera-media`, which this cloud session could not attach. Push the approved files there (or give the session access), then schedule.
- **OrangutanBB price check.** The cloud session's network blocks `orangutanbb.com.br`, so prices cannot be re-checked from there. Posts without prices are not affected.
- **Metricool media host.** `static.metricool.com` is also blocked from the cloud session (only matters for comparing files).
