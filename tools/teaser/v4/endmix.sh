#!/bin/bash
# Lay the crisp end-card text layer (end/txt, from endcard.js) over the AI end-card clip, then rebuild the teaser.
# Run from the v4 work dir after build.sh. needs: endai.mp4 (Higgsfield), end/txt/, seg/, song.mp3
set -e
ffmpeg -v error -y -i endai.mp4 -framerate 30 -i end/txt/%04d.png -filter_complex \
 "[0:v]scale=1080:1920:flags=lanczos,unsharp=5:5:0.6,fps=30,trim=0:5.2,setpts=PTS-STARTPTS[bg];[bg][1:v]overlay=0:0:shortest=1,fade=t=out:st=4.6:d=0.6,format=yuv420p" \
 -frames:v 156 -c:v libx264 -preset medium -crf 18 -an "seg/$(ls seg | grep mp4 | tail -1)"
ffmpeg -v error -y -f concat -safe 0 -i seg/list.txt -c copy video.mp4
ffmpeg -v error -y -i video.mp4 -ss 4.3 -i song.mp3 -map 0:v -map 1:a -c:v copy \
  -af "atrim=0:33.2,afade=t=in:d=0.05,afade=t=out:st=31.7:d=1.5,loudnorm=I=-14:TP=-1" -c:a aac -b:a 192k -ar 48000 -shortest roarcade-teaser-v4.mp4
