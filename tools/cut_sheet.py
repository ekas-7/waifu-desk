# /// script
# dependencies = ["pillow", "numpy", "scipy"]
# ///
"""Cut a 2 x 7 sprite sheet into the 14 frames Annie uses. See docs/SPRITE_SHEET.md."""
import re
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

MOODS = ["idle", "thinking", "working", "happy", "worried", "sleepy", "patted"]
WIDTH, HEIGHT = 480, 548


def with_transparency(image):
    """Use the sheet's own transparency, or clear the white that touches its edges (not eyes or highlights)."""
    pixels = np.array(image.convert("RGBA"))
    if (pixels[..., 3] < 10).mean() > 0.2:
        return pixels
    light = pixels[..., :3].min(axis=2)
    regions, _ = ndimage.label(light > 238)
    edge = np.unique(np.r_[regions[0], regions[-1], regions[:, 0], regions[:, -1]])
    outside = np.isin(regions, edge[edge > 0])
    rim = ndimage.binary_dilation(outside, iterations=2) & ~outside
    alpha = np.where(outside, 0, 255).astype(float)
    alpha[rim] = np.clip((255.0 - light[rim]) * 2.2, 0, 255)
    pixels[..., 3] = alpha.astype("uint8")
    return pixels


def find_rows(solid):
    """The 7 bands of artwork, split at the emptiest line near each seventh of the sheet."""
    ink = solid.sum(axis=1)
    inked = np.flatnonzero(ink > 2)
    if not len(inked):
        return []
    top, bottom = int(inked[0]), int(inked[-1]) + 1
    step = (bottom - top) / 7
    cuts = [top]
    for n in range(1, 7):
        low = int(top + step * (n - 0.3))
        empty = np.flatnonzero(ink[low:int(top + step * (n + 0.3))] <= 2) + low
        if not len(empty):
            return []
        # The widest gap is the one between rows; a thinner one may sit above a floating z.
        runs = np.split(empty, np.flatnonzero(np.diff(empty) > 1) + 1)
        widest = max(runs, key=len)
        cuts.append(int(widest[len(widest) // 2]))
    cuts.append(bottom)
    return list(zip(cuts, cuts[1:]))


def main():
    if len(sys.argv) not in (3, 4):
        sys.exit("Usage: uv run tools/cut_sheet.py SHEET NAME [OUTPUT_FOLDER]")
    # "red-kimono" is an outfit for Annie; "hinata/kimono" is one for Hinata.
    parts = [re.sub(r"[^a-z0-9]+", "-", p.lower()).strip("-") for p in sys.argv[2].split("/")]
    if not 1 <= len(parts) <= 2 or not all(parts) or parts in (["jacket"], ["annie", "jacket"]):
        sys.exit("Use a name such as red-kimono, or character/outfit such as hinata/kimono.")
    sprites = Path.home() / ".claude/waifu-sprites"
    folder = sprites / "outfits" / parts[-1] if parts[0] == "annie" or len(parts) == 1 else sprites / "characters" / parts[0] / parts[1]
    out = Path(sys.argv[3]) if len(sys.argv) == 4 else folder
    if out.exists() and any(out.iterdir()):
        sys.exit(f"{out} already has files in it. Pick another name, or move that folder away first.")

    pixels = with_transparency(Image.open(sys.argv[1]))
    image, solid = Image.fromarray(pixels), pixels[..., 3] > 60
    rows = find_rows(solid)
    if len(rows) != 7:
        sys.exit("Could not find 7 rows. The sheet needs 7 rows with an empty gap between them.")

    cells = []
    width = solid.shape[1]
    for top, bottom in rows:
        # The widest gap near the middle separates frame A from frame B; thinner ones may sit beside a floating z.
        ink = ndimage.uniform_filter1d(solid[top:bottom].sum(axis=0).astype(float), 5)
        low, high = int(width * 0.38), int(width * 0.62)
        empty = np.flatnonzero(ink[low:high] < 1)
        if len(empty):
            widest = max(np.split(empty, np.flatnonzero(np.diff(empty) > 1) + 1), key=len)
            middle = low + int(widest[len(widest) // 2])
        else:
            middle = low + int(np.argmin(ink[low:high]))
        for left, right in ((0, middle), (middle, width)):
            art = solid[top:bottom, left:right]
            if not art.any():
                sys.exit("One of the cells is empty.")
            xs, ys = np.flatnonzero(art.any(axis=0)), np.flatnonzero(art.any(axis=1))
            parts, _ = ndimage.label(art)
            body = np.flatnonzero((parts == np.argmax(np.bincount(parts.ravel())[1:]) + 1).any(axis=0))
            box = (left + xs[0], top + ys[0], left + xs[-1] + 1, top + ys[-1] + 1)
            # Centre on the body, so a floating z or heart does not push it sideways.
            cells.append((image.crop(tuple(int(v) for v in box)), (body[0] + body[-1] + 1) / 2 - xs[0]))

    # One scale for the whole sheet, so the head does not change size between moods.
    scale = min(min((WIDTH - 4) / c.width, (HEIGHT - 4) / c.height) for c, _ in cells)
    out.mkdir(parents=True, exist_ok=True)
    preview = Image.new("RGBA", (WIDTH // 2 * 7, HEIGHT // 2 * 2), (70, 90, 110, 255))
    for i, (cell, centre) in enumerate(cells):
        cell = cell.resize((round(cell.width * scale), round(cell.height * scale)), Image.LANCZOS)
        x = int(min(max(WIDTH / 2 - centre * scale, 2), WIDTH - 2 - cell.width))
        frame = Image.new("RGBA", (WIDTH, HEIGHT))
        frame.alpha_composite(cell, (x, HEIGHT - cell.height))
        frame.save(out / f"{MOODS[i // 2]}-{i % 2 + 1}.webp", quality=92, method=6)
        preview.alpha_composite(frame.resize((WIDTH // 2, HEIGHT // 2)), (i // 2 * (WIDTH // 2), i % 2 * (HEIGHT // 2)))
    preview.save(out / "preview.png")
    print(f"Wrote 14 frames to {out}. Look at preview.png there before using them.")


main()
