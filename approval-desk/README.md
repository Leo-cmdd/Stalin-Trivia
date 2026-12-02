# Approval Desk (AI Era + OrangutanBB)

One phone-first page to approve, send back or reject posts for both brands before they go to Metricool.

**Live link:** https://claude.ai/artifact/2iKAybmmdSXoSYiG6Um763 (open it signed in to claude.ai)

Version 9, published 2026-11-28. It replaces the old AIERA Desk page at the same link.

## How it works

1. Open the link on your phone. Pick a brand tab (All / AI Era / OrangutanBB) and a status filter.
2. Tap **Review one by one**. Each post shows its media, captions per network, sources and notes.
3. Use the bar at the bottom: **Reject**, **Changes** (write what should change) or **Approve**. The next post opens automatically.
4. The page only records decisions. Claude schedules approved posts in Metricool, each in its brand's next free slot (Brasília time):
   - AI Era: 08:00, 12:30, 19:00
   - OrangutanBB: 10:00, 13:30, 19:00

See `SCHEDULER.md` for the exact steps Claude follows after approval.

## Files

- `src/index.html`: the page (publish with the Artifact tool to the link above; keep `capabilities` as `assets`, `db`, `user`).
- `backup/aiera_desk_v8.html`: the previous AIERA Desk (v8), as it was live before this change.

Media lives inside the artifact, not in this repo:
- Existing AI Era slides and Reels: artifact assets, served at `/_blob/<id>`.
- OrangutanBB media: published files under `obb/` (copied from the Revisão OrangutanBB page).
- AI Era 18 to 22 Nov carousels: published files under `aiera/1118/` (taken from the "AI Era post approvals" page).

## Data (artifact database, collection `posts`)

Each document is one post. Key fields:

| Field | Meaning |
|---|---|
| `brand` | `aiera` or `obb`. Decides the Metricool brand. Never guessed. |
| `status` | `pending`, `changes`, `approved`, `scheduled`, `rejected` |
| `date`, `slot`, `tz` | Original planned time (Brasília) |
| `headline`, `topic`, `format`, `format_label` | What the card shows |
| `captions` | Per network (`instagram`, `tiktok`, `facebook`...). `SAME_AS_INSTAGRAM` copies Instagram. |
| `captions_edit` | Captions you edited on the page. These win over `captions`. |
| `slides[]` | Media. `src`/`poster_src` = published file path, or `id`/`poster` = asset id |
| `note` | Your change request (status `changes`) |
| `metricool` | `{brand_id, draft, posts:[{id, networks}]}` when a Metricool draft already exists |
| `already_posted` | A version of this already went out (with link). Shown in red. |
| `flags[]`, `claude_notes[]`, `history` | Notes shown on the card |
| `archived`, `archived_reason` | Superseded posts, hidden except under "All" |
| `scheduled[]`, `scheduled_for`, `schedule_error` | Written by Claude after scheduling |

Metricool brand IDs: AI Era News `7488204` (Instagram @aiera.news, TikTok, YouTube), OrangutanBB `6967462` (Instagram @orangutan.bb, Facebook).

## Other pages (kept, not deleted)

These older review pages are superseded by this desk. Nothing was deleted.

- AI Era Review Desk: https://claude.ai/artifact/MSoNMKdZsRWMDAs8FZnaqL (no decisions were ever saved)
- AI Era post approvals: https://claude.ai/artifact/Um2vmsDV1vAWW2ccYKf8QX (no decisions saved; its 14 posts are now on the desk)
- Revisão OrangutanBB: https://claude.ai/artifact/WAYst9fGreQ39ZvuDmeXGg (its 18 unapproved drafts are now on the desk)
- OrangutanBB Post Review: https://claude.ai/artifact/C9cGi68PV9Hcr2pr5KBTwE
- OrangutanBB 30-Day Plan: https://claude.ai/artifact/6uF6vpjsqnDQrDDQ6zzjX9
- Calendário OrangutanBB: https://claude.ai/artifact/5uiBH9JySDaPwsiKBgpDNQ
- AIERA Reels Lote 1: https://claude.ai/artifact/JT6NCzbfFzXuV8fDfzqs4j

## AI Era post template (`aiera-template/`)

The template the owner asked for (evolving.ai style):
1. Hook cover: a real official frame full-bleed with a big headline. Where official video exists, the cover is a 5 s video cut from it (Instagram opens the carousel with it; TikTok gets the still).
2. One slide per point: real official frame on top, kicker, headline, 2 to 3 short sentences, source, @aiera.news.
3. Closing slide: follow / save / share.

- `spec.py`: the posts (copy in Portuguese, captions, sources, which frame goes where). Run it to write `spec.json`.
- `render.js`: renders slides to 1080x1350 JPEGs with Chromium (Playwright) plus transparent overlays for videos.
- `make_video.py`: cuts the official footage with ffmpeg into the cover videos (1080x1350) and Reels (1080x1920).

Official media must come from the companies' own sites. The cloud environment allows these hosts: openai.com, cdn.openai.com, images.ctfassets.net, videos.ctfassets.net, blog.google, deepmind.google, storage.googleapis.com, lh3.googleusercontent.com, www-cdn.anthropic.com, higgsfield.ai, nvidianews.nvidia.com, iprsoftwaremedia.com, techcrunch.com, olhardigital.com.br, orangutanbb.com.br, static.metricool.com.

### Sound rule
Every video has sound: the clip's own sound where the official footage has it (MAGI-2 scenes, Genie 4 Reel),
otherwise a Portuguese voice-over with brand names in English. Google's demo clips keep their own sound quietly
under the voice.

- `aiera-template/voice.py` makes the voice-overs with Kokoro (local model, voice `pf_dora`). Brand names in
  `{braces}` are pronounced in English with the same voice. Model files come from
  `huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX` (`onnx/model.onnx`, `voices/pf_dora.bin`).
- Edge TTS (used by the old local pipeline) does not work in the cloud sessions: it needs a WebSocket, which the
  session proxy does not support. It still works on the owner's PC.
- `make_video.py` loops a clip when the narration is longer, and normalizes loudness.
