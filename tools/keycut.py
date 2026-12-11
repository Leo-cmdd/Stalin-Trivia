#!/usr/bin/env python3
"""Key out a flat #00ff00 background and cut a sprite sheet into separate sprites.

Usage: keycut.py SHEET.png MAXSIZE OUT1.webp [OUT2.webp ...]
Finds the N largest shapes (N = number of outputs), orders them left-to-right, top-to-bottom
(row by row), and saves each one trimmed, with only its own pixels (no slivers of neighbours).
Small loose bits (sparks, spikes) join the nearest big shape. Needs Pillow + numpy only.
"""
import sys
from collections import deque
import numpy as np
from PIL import Image


def key(a):
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    d = g - np.maximum(r, b)                       # how much greener than the other channels
    alpha = np.clip(255 - (d - 40) * 4, 0, 255)    # d<=40 opaque, d>=104 clear, soft in between
    alpha[(g > 150) & (r < 110) & (b < 110)] = 0
    a[..., 3] = np.minimum(a[..., 3], alpha)
    # de-spill only on the outline (within 3 px of the background), so green/teal art keeps its colour
    clear = a[..., 3] < 128
    near = clear.copy()
    for _ in range(3):
        n = near.copy()
        n[1:] |= near[:-1]; n[:-1] |= near[1:]; n[:, 1:] |= near[:, :-1]; n[:, :-1] |= near[:, 1:]
        near = n
    edge = near & ~clear & (g > np.maximum(r, b))
    a[edge, 1] = np.maximum(r[edge], b[edge])
    return a


def components(mask):
    h, w = mask.shape
    lab = np.zeros((h, w), np.int32)
    n = 0
    for y in range(h):
        for x in range(w):
            if mask[y, x] and not lab[y, x]:
                n += 1
                lab[y, x] = n
                q = deque([(y, x)])
                while q:
                    cy, cx = q.popleft()
                    for ny, nx in ((cy + 1, cx), (cy - 1, cx), (cy, cx + 1), (cy, cx - 1)):
                        if 0 <= ny < h and 0 <= nx < w and mask[ny, nx] and not lab[ny, nx]:
                            lab[ny, nx] = n
                            q.append((ny, nx))
    return lab, n


def main():
    sheet, maxsize, outs = sys.argv[1], int(sys.argv[2]), sys.argv[3:]
    a = key(np.array(Image.open(sheet).convert('RGBA')).astype(int))
    S = 4                                            # label on a 1/4 grid for speed
    h, w = a.shape[0] // S * S, a.shape[1] // S * S
    a = a[:h, :w]
    small = a[..., 3].reshape(h // S, S, w // S, S).max(axis=(1, 3)) > 40
    lab, n = components(small)
    sizes = np.bincount(lab.ravel())
    sizes[0] = 0
    big = list(np.argsort(sizes)[::-1][:len(outs)])
    if len(big) < len(outs) or sizes[big[-1]] == 0:
        sys.exit('found fewer shapes than outputs')
    boxes = {}
    for c in big:
        ys, xs = np.nonzero(lab == c)
        boxes[c] = (xs.min(), ys.min(), xs.max(), ys.max())
    # loose bits join the nearest big shape when close (<= 12 grid cells), else they are dropped
    for c in range(1, n + 1):
        if c in boxes or not sizes[c]:
            continue
        ys, xs = np.nonzero(lab == c)
        cx, cy = xs.mean(), ys.mean()
        best, bd = 0, 13
        for b, (x0, y0, x1, y1) in boxes.items():
            d = max(x0 - cx, 0, cx - x1) + max(y0 - cy, 0, cy - y1)
            if d < bd:
                best, bd = b, d
        lab[lab == c] = best
    full = np.repeat(np.repeat(lab, S, 0), S, 1)
    # order row by row: shapes whose vertical centres are close count as one row
    cen = {c: ((boxes[c][0] + boxes[c][2]) / 2, (boxes[c][1] + boxes[c][3]) / 2) for c in big}
    rowh = max(boxes[c][3] - boxes[c][1] for c in big) * 0.5
    rows = []
    for c in sorted(big, key=lambda c: cen[c][1]):
        if rows and cen[c][1] - cen[rows[-1][0]][1] <= rowh:
            rows[-1].append(c)
        else:
            rows.append([c])
    order = [c for row in rows for c in sorted(row, key=lambda c: cen[c][0])]
    for c, out in zip(order, outs):
        part = a.copy()
        part[full != c, 3] = 0
        im = Image.fromarray(part.astype('uint8'), 'RGBA')
        im = im.crop(im.getbbox())
        im.thumbnail((maxsize, maxsize), Image.LANCZOS)
        im.save(out, quality=88)
        print(out, im.size)


if __name__ == '__main__':
    main()
