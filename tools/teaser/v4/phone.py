# Key real gameplay into Leo's green phone screen (cs20 17.0-20.0 s) and punch-zoom into it at the end.
# usage: python3 phone.py <ai_frames_dir> <gameplay_frames_dir> <out_dir>
import sys, os, numpy as np
from PIL import Image, ImageFilter
src, gdir, out = sys.argv[1:4]
fr = sorted(os.listdir(src)); gf = sorted(os.listdir(gdir))
G0 = 40  # first gameplay frame (60 fps capture)
W, H = 1080, 1920; n = len(fr)
last_box = None
for i, f in enumerate(fr):
    a = np.asarray(Image.open(os.path.join(src, f)).convert('RGB')).astype(np.int16)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    m = (g > 120) & (g > r + 50) & (g > b + 50)
    img = Image.fromarray(a.astype(np.uint8))
    if m.sum() > 3000:
        ys, xs = np.nonzero(m); box = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1); last_box = box
        gp = Image.open(os.path.join(gdir, gf[min(G0 + i * 2, len(gf) - 1)])).convert('RGB')
        bw, bh = box[2] - box[0], box[3] - box[1]
        s = max(bw / gp.width, bh / gp.height)
        gp = gp.resize((int(gp.width * s) + 1, int(gp.height * s) + 1), Image.LANCZOS)
        ox, oy = (gp.width - bw) // 2, (gp.height - bh) // 2
        gp = gp.crop((ox, oy, ox + bw, oy + bh))
        layer = Image.new('RGB', (W, H)); layer.paste(gp, box[:2])
        # soft matte from green strength, slightly grown to kill green fringe
        k = np.clip((g - np.maximum(r, b) - 25) / 60.0, 0, 1)
        mask = Image.fromarray((k * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(1.5))
        img = Image.composite(layer, img, mask)
    t = i / 30.0
    if t > 2.6 and last_box:  # punch zoom into the screen over the last 0.4 s
        e = ((t - 2.6) / 0.4) ** 2; z = 1 + 2.6 * e
        cx = (last_box[0] + last_box[2]) / 2 * e + W / 2 * (1 - e); cy = (last_box[1] + last_box[3]) / 2 * e + H / 2 * (1 - e)
        cw, ch = W / z, H / z
        x0 = min(max(cx - cw / 2, 0), W - cw); y0 = min(max(cy - ch / 2, 0), H - ch)
        img = img.crop((int(x0), int(y0), int(x0 + cw), int(y0 + ch))).resize((W, H), Image.LANCZOS)
    img.save(os.path.join(out, f), quality=95)
