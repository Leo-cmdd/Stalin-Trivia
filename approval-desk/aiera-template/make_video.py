"""Builds the hook cover videos (1080x1350), the video slides and the Reel (1080x1920) from official footage
plus the transparent overlays rendered by render.js.

Sound rule: every video has sound. Either the clip's own sound (official footage that has it, e.g. MAGI-2),
or the Portuguese voice-over from voice.py (out/vo/<post>_<slide>.m4a). Google's demo clips keep their own
sound quietly under the voice. The clip loops when the narration is longer than the clip."""
import json, os, subprocess, sys

B = os.path.dirname(os.path.abspath(__file__))
MEDIA = os.path.join(B, "..", "news", "media")
VO = os.path.join(B, "out", "vo")
posts = json.load(open(os.path.join(B, "spec.json")))
VO_DUR = json.load(open(os.path.join(VO, "durations.json"))) if os.path.exists(os.path.join(VO, "durations.json")) else {}
UNDER = 0.16  # level of a clip's own sound under the voice


def run(cmd):
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode:
        print(r.stderr[-1500:])
        sys.exit(1)
    return r.stdout


def has_audio(path):
    return bool(run(["ffprobe", "-v", "error", "-select_streams", "a", "-show_entries", "stream=index", "-of", "csv=p=0", path]).strip())


def vo_for(pid, slide):
    key = f"{pid}_{slide}"
    path = os.path.join(VO, f"{key}.m4a")
    return (path, VO_DUR.get(key)) if os.path.exists(path) and key in VO_DUR else (None, None)


def cover_video(p):
    v = p["cover"]["video"]
    out = os.path.join(B, "out", p["id"])
    cuts = [[v["src"], t, v["each"]] for t in v["cuts"]] + [list(c) for c in v.get("more", [])]
    vo, vo_d = vo_for(p["id"], "cover")
    total = sum(c[2] for c in cuts)
    if vo and vo_d + 0.4 > total:  # stretch the cuts so the hook lasts as long as the narration
        k = (vo_d + 0.4) / total
        cuts = [[s, t, round(e * k, 2)] for s, t, e in cuts]
        total = sum(c[2] for c in cuts)
    cmd = ["ffmpeg", "-v", "error", "-y"]
    for src, t, each in cuts:
        cmd += ["-stream_loop", "-1", "-ss", str(t), "-t", str(each), "-i", os.path.join(MEDIA, src)]
    n = len(cuts)
    cmd += ["-i", os.path.join(out, "cover-overlay.png")]
    cmd += ["-i", vo] if vo else ["-f", "lavfi", "-t", str(total), "-i", "anullsrc=r=44100:cl=stereo"]
    parts = []
    for i in range(n):
        if v.get("fit") == "contain":
            bg = v.get("bg", "#000000").replace("#", "0x")
            f = f"[{i}:v]scale=-2:740,pad=1080:1350:(1080-iw)/2:150:color={bg},fps=30,setsar=1[c{i}]"
        else:
            f = f"[{i}:v]scale=1080:1350:force_original_aspect_ratio=increase,crop=1080:1350,fps=30,setsar=1[c{i}]"
        parts.append(f)
    parts.append("".join(f"[c{i}]" for i in range(n)) + f"concat=n={n}:v=1:a=0[base]")
    parts.append(f"[base][{n}:v]overlay=0:0,format=yuv420p[v]")
    parts.append(f"[{n + 1}:a]aresample=44100,aformat=channel_layouts=stereo,apad=whole_dur={total}[a]")
    cmd += ["-filter_complex", ";".join(parts), "-map", "[v]", "-map", "[a]", "-t", str(total), "-c:v", "libx264", "-preset", "medium",
            "-crf", "20", "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart", os.path.join(out, "cover.mp4")]
    run(cmd)
    run(["ffmpeg", "-v", "error", "-y", "-ss", "0.6", "-i", os.path.join(out, "cover.mp4"), "-frames:v", "1", "-q:v", "2", os.path.join(out, "cover-poster.jpg")])
    print(p["id"], "cover.mp4", "voice" if vo else "silent", f"{total:.1f}s")


def reel(p):
    r = p["reel"]
    out = os.path.join(B, "out", p["id"])
    cmd = ["ffmpeg", "-v", "error", "-y"]
    for src, start, dur in r["clips"]:
        cmd += ["-ss", str(start), "-t", str(dur), "-i", os.path.join(MEDIA, src)]
    n = len(r["clips"])
    cmd += ["-i", os.path.join(out, "reel-overlay.png")]
    parts = []
    for i in range(n):
        parts.append(f"[{i}:v]split[a{i}][b{i}]")
        parts.append(f"[a{i}]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,boxblur=24:2,eq=brightness=-0.28[bg{i}]")
        parts.append(f"[b{i}]scale=1080:-2[fg{i}]")
        parts.append(f"[bg{i}][fg{i}]overlay=0:(H-h)/2,fps=30,setsar=1[v{i}]")
        parts.append(f"[{i}:a]aresample=44100,aformat=channel_layouts=stereo[x{i}]")
    parts.append("".join(f"[v{i}][x{i}]" for i in range(n)) + f"concat=n={n}:v=1:a=1[base][aud]")
    parts.append(f"[base][{n}:v]overlay=0:0,format=yuv420p[v]")
    cmd += ["-filter_complex", ";".join(parts), "-map", "[v]", "-map", "[aud]", "-c:v", "libx264", "-preset", "medium", "-crf", "20",
            "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", os.path.join(out, "reel.mp4")]
    run(cmd)
    run(["ffmpeg", "-v", "error", "-y", "-ss", "1.2", "-i", os.path.join(out, "reel.mp4"), "-frames:v", "1", "-q:v", "2", os.path.join(out, "reel-poster.jpg")])
    print(p["id"], "reel.mp4 (original sound)")


def video_slides(p):
    """Each slide with a `video` gets the official clip playing in the frame area, text panel on top."""
    out = os.path.join(B, "out", p["id"])
    for i, s in enumerate(p.get("slides", [])):
        v = s.get("video")
        if not v:
            continue
        nn = f"{i + 2:02d}"
        src = os.path.join(MEDIA, v["src"])
        src_audio = has_audio(src)
        vo, vo_d = vo_for(p["id"], nn)
        own = bool(v.get("audio")) and src_audio and not vo
        dur = max(float(v.get("dur", 5)), (vo_d + 0.5) if vo else 0)
        if v.get("fit") == "contain":
            bg = v.get("bg", "#000000").replace("#", "0x")
            vf = f"scale=-2:600,pad=1080:740:(1080-iw)/2:(740-ih)/2+30:color={bg}"
        else:
            vf = "scale=1080:740:force_original_aspect_ratio=increase,crop=1080:740"
        fc = (f"[0:v]{vf},fps=30,setsar=1,pad=1080:1350:0:0:color=black[base];"
              f"[base][1:v]overlay=0:0,format=yuv420p[v]")
        cmd = ["ffmpeg", "-v", "error", "-y", "-stream_loop", "-1", "-ss", str(v.get("start", 0)), "-t", f"{dur:.2f}", "-i", src,
               "-i", os.path.join(out, f"slide-{nn}-overlay.png")]
        if vo:
            cmd += ["-i", vo]
            if src_audio:  # voice on top, the clip's own sound quietly underneath
                fc += (f";[2:a]aresample=44100,aformat=channel_layouts=stereo,apad=whole_dur={dur:.2f}[vo]"
                       f";[0:a]aresample=44100,aformat=channel_layouts=stereo,volume={UNDER}[bed]"
                       f";[vo][bed]amix=inputs=2:duration=first:normalize=0[a]")
            else:
                fc += f";[2:a]aresample=44100,aformat=channel_layouts=stereo,apad=whole_dur={dur:.2f}[a]"
            how = "voice" + (" + clip sound" if src_audio else "")
        elif own:
            fc += ";[0:a]aresample=44100,aformat=channel_layouts=stereo,loudnorm=I=-16:TP=-1.5[a]"
            how = "clip sound"
        else:
            cmd += ["-f", "lavfi", "-t", f"{dur:.2f}", "-i", "anullsrc=r=44100:cl=stereo"]
            fc += ";[2:a]anull[a]"
            how = "SILENT"
        cmd += ["-filter_complex", fc, "-map", "[v]", "-map", "[a]", "-t", f"{dur:.2f}", "-c:v", "libx264", "-preset", "medium", "-crf", "21",
                "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart", os.path.join(out, f"slide-{nn}.mp4")]
        run(cmd)
        print(p["id"], f"slide-{nn}.mp4", how, f"{dur:.1f}s")


only = sys.argv[1:]
for p in posts:
    if only and p["id"] not in only:
        continue
    if p.get("reel"):
        reel(p)
    elif p.get("cover", {}).get("video"):
        cover_video(p)
    video_slides(p)
