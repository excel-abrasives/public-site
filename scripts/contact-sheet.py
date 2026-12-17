#!/usr/bin/env python3
"""Build a labelled contact sheet so candidate photos can be reviewed at a glance."""

import sys
from pathlib import Path

from PIL import Image, ImageDraw

CELL = 300
LABEL_H = 34
COLS = 6


def main() -> int:
    out = Path(sys.argv[1])
    paths = [Path(p) for p in sys.argv[2:]]
    rows = (len(paths) + COLS - 1) // COLS
    sheet = Image.new("RGB", (COLS * CELL, rows * (CELL + LABEL_H)), (18, 18, 20))
    draw = ImageDraw.Draw(sheet)
    for i, path in enumerate(paths):
        col, row = i % COLS, i // COLS
        x, y = col * CELL, row * (CELL + LABEL_H)
        try:
            im = Image.open(path).convert("RGB")
        except Exception as exc:
            print(f"skip {path}: {exc}")
            continue
        im.thumbnail((CELL, CELL))
        sheet.paste(im, (x + (CELL - im.width) // 2, y + (CELL - im.height) // 2))
        name = path.name[:44]
        draw.rectangle([x, y + CELL, x + CELL, y + CELL + LABEL_H], fill=(0, 0, 0))
        draw.text((x + 6, y + CELL + 8), name, fill=(255, 244, 31))
        draw.text((x + CELL - 60, y + CELL + 8), f"{im.width}x{im.height}", fill=(140, 140, 140))
    out.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(out, quality=88)
    print(out, sheet.size)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
