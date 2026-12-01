"""Create colour-way variants of the product photographs.

Only the product is re-tinted; the studio backdrop is estimated per row from
the side margins (smoothed) and left completely untouched.

Two shading modes keep the original modelling of the leather:

* darken  -> newV = V * factor          (light product -> deeper colour)
* lift    -> newV = 255 - (255 - V) * k (dark product -> pastel / champagne)

Run:  python scripts/make-variants.py
"""

import numpy as np
from PIL import Image, ImageFilter
from pathlib import Path

IMAGES = Path(__file__).resolve().parent.parent / "public" / "images"


def smooth1d(values, k=41):
    pad = np.pad(values, (k // 2, k // 2), mode="edge")
    return np.convolve(pad, np.ones(k) / k, mode="valid")


def variants(src, dst, hue_deg, sat, mode="darken", amount=0.5, thr=46.0):
    img = Image.open(IMAGES / src).convert("RGB")
    arr = np.asarray(img).astype(np.float32)
    h, w, _ = arr.shape

    m = max(8, int(w * 0.08))
    edges = np.concatenate([arr[:, :m, :], arr[:, w - m :, :]], axis=1)
    bg_row = np.median(edges, axis=1)
    bg_row = np.stack([smooth1d(bg_row[:, c]) for c in range(3)], axis=1)
    bg = np.repeat(bg_row[:, None, :], w, axis=1)

    dist = np.linalg.norm(arr - bg, axis=2)
    alpha = np.clip((dist - thr) / 34.0, 0, 1)
    alpha = np.asarray(
        Image.fromarray((alpha * 255).astype(np.uint8)).filter(
            ImageFilter.GaussianBlur(1.6)
        )
    ).astype(np.float32) / 255.0
    alpha = alpha[..., None]

    hsv = np.asarray(img.convert("HSV")).astype(np.float32)
    H, S, V = hsv[..., 0], hsv[..., 1], hsv[..., 2]

    msk = alpha[..., 0] > 0.6
    mean_s = max(8.0, float(np.median(S[msk]))) if msk.sum() > 100 else 60.0
    mean_v = max(6.0, float(np.median(V[msk]))) if msk.sum() > 100 else 120.0

    newH = np.full_like(H, (hue_deg / 360.0 * 255.0) % 255.0)
    newS = np.clip(sat * 255.0 * (S / mean_s) ** 0.6, 0, 255)

    if mode == "darken":
        newV = V * amount
    else:  # lift
        target_v = amount * 255.0
        k = (255.0 - target_v) / max(1.0, 255.0 - mean_v)
        newV = 255.0 - (255.0 - V) * k
    newV = np.clip(newV, 0, 255)

    tinted = np.asarray(
        Image.fromarray(
            np.stack([newH, newS, newV], axis=2).astype(np.uint8), mode="HSV"
        ).convert("RGB")
    ).astype(np.float32)

    out = arr * (1 - alpha) + tinted * alpha
    Image.fromarray(np.clip(out, 0, 255).astype(np.uint8)).save(
        IMAGES / dst, quality=90, subsampling=1
    )
    print(f"  {src} -> {dst}  ({msk.mean()*100:.1f}% px)")


VARIANTS = [
    # src, dst, hue°, saturation, mode, amount
    ("cat-hand.jpg", "p-white-handle.jpg", 30, 0.12, "lift", 0.94),
    ("cat-shoulder.jpg", "p-olive-shoulder.jpg", 80, 0.42, "darken", 0.92),
    ("cat-shoulder.jpg", "p-black-shoulder.jpg", 20, 0.10, "darken", 0.38),
    ("cat-travel.jpg", "p-champagne-cabin.jpg", 40, 0.26, "lift", 0.80),
    ("cat-casual.jpg", "p-denim-backpack.jpg", 210, 0.45, "darken", 0.95),
    ("cat-casual.jpg", "p-black-backpack.jpg", 20, 0.10, "darken", 0.40),
    ("p-burgundy.jpg", "p-black-baguette.jpg", 20, 0.10, "darken", 0.45),
    ("p-tote-tan.jpg", "p-black-tote.jpg", 20, 0.12, "darken", 0.45),
]

if __name__ == "__main__":
    print("Creating colour-way variants…")
    for src, dst, hue, sat, mode, amount in VARIANTS:
        variants(src, dst, hue, sat, mode, amount)
    print("Done.")
