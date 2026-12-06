import os
import sys
from collections import deque

import numpy as np
from PIL import Image, ImageFilter


def cutout(src, dst, thresh=42, pad=6):
    im = Image.open(src).convert('RGB')
    a = np.asarray(im).astype(np.int16)
    h, w, _ = a.shape

    seeds = [(0, 0), (0, w - 1), (h - 1, 0), (h - 1, w - 1),
             (0, w // 2), (h - 1, w // 2), (h // 2, 0), (h // 2, w - 1)]
    bg = np.zeros((h, w), dtype=bool)
    for sy, sx in seeds:
        base = a[sy, sx]
        if bg[sy, sx]:
            continue
        q = deque([(sy, sx)])
        bg[sy, sx] = True
        while q:
            y, x = q.popleft()
            for ny, nx in ((y - 1, x), (y + 1, x), (y, x - 1), (y, x + 1)):
                if 0 <= ny < h and 0 <= nx < w and not bg[ny, nx]:
                    if np.abs(a[ny, nx] - base).max() <= thresh:
                        bg[ny, nx] = True
                        q.append((ny, nx))

    alpha = Image.fromarray(np.where(bg, 0, 255).astype(np.uint8), 'L')
    alpha = alpha.filter(ImageFilter.GaussianBlur(1.2))
    out = im.convert('RGBA')
    out.putalpha(alpha)
    bbox = out.getbbox()
    if bbox:
        l, t, r, b = bbox
        l, t = max(0, l - pad), max(0, t - pad)
        r, b = min(w, r + pad), min(h, b + pad)
        out = out.crop((l, t, r, b))
    out.save(dst)
    return out.size


if __name__ == '__main__':
    for src in sys.argv[1:]:
        dst = os.path.splitext(src)[0] + '_cut.png'
        print(os.path.basename(src), cutout(src, dst), '->', os.path.basename(dst))
