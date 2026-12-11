#!/bin/bash
# Generates the Brick Blitz boss art (2 gpt-image-2 calls) and cuts it into boss-<name>.webp.
# Run from anywhere once image credits are available (the proxy injects the key; any dummy works).
# Then add the names to BOSS_ART in brick-blitz.html. Needs python3 + Pillow.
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
python3 - <<'PY'
from PIL import Image
import numpy as np
def cut(sheet, names):
    im = Image.open(sheet + '.png').convert('RGBA'); a = np.array(im).astype(int)
    g = (a[..., 1] > 150) & (a[..., 0] < 110) & (a[..., 2] < 110)        # key out #00ff00
    a[g, 3] = 0
    spill = (a[..., 1] > a[..., 0] + 25) & (a[..., 1] > a[..., 2] + 25) & (a[..., 3] > 0)
    a[spill, 1] = np.minimum(a[spill, 0], a[spill, 2]) + 10               # de-spill green edges
    im = Image.fromarray(a.astype('uint8'), 'RGBA'); w = im.width // len(names)
    for i, n in enumerate(names):
        part = im.crop((i * w, 0, (i + 1) * w, im.height)); part = part.crop(part.getbbox())
        part.thumbnail((640, 640)); part.save('boss-' + n + '.webp', quality=88)
cut('sheet1', ['blob', 'bat', 'turtle']); cut('sheet2', ['golem', 'king'])
PY
echo "done: add 'blob','bat','turtle','golem','king' to BOSS_ART in brick-blitz.html"
