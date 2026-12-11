#!/bin/bash
# Generates the Brick Blitz boss art (2 gpt-image-2 calls) and cuts it into boss-<name>.webp.
# Run from anywhere once image credits are available (the proxy injects the key; any dummy works).
# Needs python3 + Pillow + numpy.
set -e
cd "$(dirname "$0")"
STYLE="Glossy chunky 3D-cartoon mobile-game style, thick bold outlines, saturated candy colours, big expressive angry eyes, soft rim light. Each character is a monster made of toy building bricks (studs on top, visible brick seams). Flat solid pure #00ff00 chroma-green background, no shadows, no text, no ground, each character fully visible with generous margin and clearly separated."
gen() { # name prompt
  curl -s https://api.openai.com/v1/images/generations -H "Authorization: Bearer sk-dummy" -H "Content-Type: application/json" \
   -d "$(python3 -c 'import json,sys;print(json.dumps({"model":"gpt-image-2","prompt":sys.argv[1],"size":"1536x1024","quality":"high","n":1}))' "$2")" \
   | python3 -c 'import json,base64,sys;d=json.load(sys.stdin);open(sys.argv[1],"wb").write(base64.b64decode(d["data"][0]["b64_json"]))' "$1.png"
}
gen sheet1 "Sheet of THREE different small boss monsters side by side in a row, front view, each roughly square. Left: a grumpy orange brick-slime blob with studs on its head. Middle: a spiky purple brick robot-bat with two wings and fangs. Right: a teal brick turtle-cube with a cracked shell and angry eyes. $STYLE"
gen sheet2 "Sheet of TWO big boss monsters side by side, front view. Left: a huge red-and-grey brick golem with glowing yellow eyes, massive fists, wide stocky body. Right: a giant golden Brick King with a crown made of bricks, purple cape, glowing white eyes, regal and menacing. $STYLE"
T=../../tools/keycut.py   # keys the green and cuts each monster out on its own
python3 $T sheet1.png 640 boss-blob.webp boss-bat.webp boss-turtle.webp
python3 $T sheet2.png 640 boss-golem.webp boss-king.webp
rm -f sheet1.png sheet2.png
echo "done: boss-*.webp updated (BOSS_ART in brick-blitz.html already lists them)"
