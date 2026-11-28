"""Builds the hook cover videos (1080x1350) and the Reel (1080x1920) from official footage plus the
transparent overlays rendered by render.js."""
import json, os, subprocess, sys

B = os.path.dirname(os.path.abspath(__file__))
MEDIA = os.path.join(B, "..", "news", "media")
posts = json.load(open(os.path.join(B, "spec.json")))


def run(cmd):
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode:
        print(r.stderr[-1500:])
        sys.exit(1)


def cover_video(p):
    v = p["cover"]["video"]
    out = os.path.join(B, "out", p["id"])
    cmd = ["ffmpeg", "-v", "error", "-y"]
    for t in v["cuts"]:
        cmd += ["-ss", str(t), "-t", str(v["each"]), "-i", os.path.join(MEDIA, v["src"])]
    cmd += ["-i", os.path.join(out, "cover-overlay.png"), "-f", "lavfi", "-t", str(v["each"] * len(v["cuts"])), "-i", "anullsrc=r=44100:cl=stereo"]
    n = len(v["cuts"])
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
    cmd += ["-filter_complex", ";".join(parts), "-map", "[v]", "-map", f"{n + 1}:a", "-c:v", "libx264", "-preset", "medium",
            "-crf", "20", "-c:a", "aac", "-b:a", "96k", "-shortest", "-movflags", "+faststart", os.path.join(out, "cover.mp4")]
    run(cmd)
    run(["ffmpeg", "-v", "error", "-y", "-ss", "0.6", "-i", os.path.join(out, "cover.mp4"), "-frames:v", "1", "-q:v", "2", os.path.join(out, "cover-poster.jpg")])
    print(p["id"], "cover.mp4")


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
    print(p["id"], "reel.mp4")


for p in posts:
    if p.get("reel"):
        reel(p)
    elif p.get("cover", {}).get("video"):
        cover_video(p)
