#!/bin/bash
# Teaser v4: Higgsfield AI footage + v1 real-gameplay montage + Suno track. Run from the v4 work dir.
# needs: cs20.mp4, test-cs.mp4 (Higgsfield), v1.mp4 (roarcade-teaser.mp4), ph/ (phone.py output), song.mp3
set -e
UP="scale=1080:1920:flags=lanczos,unsharp=5:5:0.6,fps=30,format=yuv420p"
ENC="-c:v libx264 -preset medium -crf 18 -pix_fmt yuv420p -an"
mkdir -p seg; i=0
cut(){ i=$((i+1)); ffmpeg -v error -y -ss $2 -i $1 -t $3 -vf "$UP" -frames:v $(python3 -c "print(round($3*30))") $ENC seg/$(printf %02d $i).mp4; }
cut cs20.mp4 2.0 2      # 0-2   stage reveal
cut cs20.mp4 5.5 1      # 2-3   drums + bass
cut cs20.mp4 8.6 1      # 3-4   keytar + sax
cut cs20.mp4 11.6 2     # 4-6   Leo disco points
cut cs20.mp4 14.0 1     # 6-7   Leo dancing
i=$((i+1)); ffmpeg -v error -y -framerate 30 -i ph/%04d.jpg $ENC seg/$(printf %02d $i).mp4   # 7-10 phone + gameplay, zoom in
cut v1.mp4 11 4         # 10-14 montage opens on Smash
cut cs20.mp4 6.5 1      # 14-15 flamingo cutaway
cut v1.mp4 15 4         # 15-19 montage
cut cs20.mp4 9.6 1      # 19-20 keytar + sax cutaway
cut v1.mp4 10 1         # 20-21 tap puzzle
cut v1.mp4 19 5         # 21-26 montage
cut test-cs.mp4 0.0 2   # 26-28 Leo hype
cut v1.mp4 24 5.2       # 28-33.2 end card
(cd seg && ls *.mp4) | sed "s/^/file '/;s/$/'/" > seg/list.txt
ffmpeg -v error -y -f concat -safe 0 -i seg/list.txt -c copy video.mp4
# song starts 4.3 s in, so its brass hook (14.3 s) lands on the cut into gameplay at 10.0 s
ffmpeg -v error -y -i video.mp4 -ss 4.3 -i song.mp3 -map 0:v -map 1:a -c:v copy \
  -af "atrim=0:33.2,afade=t=in:d=0.05,afade=t=out:st=31.7:d=1.5,loudnorm=I=-14:TP=-1" -c:a aac -b:a 192k -ar 48000 -shortest roarcade-teaser-v4.mp4
