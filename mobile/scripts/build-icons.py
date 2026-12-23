"""Writes the Android launcher icons and splash screens from static/icons/icon-512.png."""

from __future__ import annotations

from pathlib import Path

from PIL import Image

MOBILE = Path(__file__).resolve().parent.parent
RES = MOBILE / "android/app/src/main/res"
SOURCE = MOBILE.parent / "static/icons/icon-512.png"


def centred(
    icon: Image.Image, size: tuple[int, int], side: int, colour: tuple[int, ...]
) -> Image.Image:
    """The icon at ``side`` pixels in the middle of a ``size`` canvas of ``colour``."""
    canvas = Image.new("RGB", size, colour)
    canvas.paste(icon.resize((side, side)), ((size[0] - side) // 2, (size[1] - side) // 2))
    return canvas


def main() -> None:
    """Overwrite every icon and splash that ``cap add android`` generated."""
    icon = Image.open(SOURCE).convert("RGB")
    corner = icon.getpixel((4, 4))
    for path in RES.glob("mipmap-*/ic_launcher*.png"):
        size = Image.open(path).size
        # An adaptive icon's foreground is cropped to its middle; keep the drawing inside that.
        share = 0.66 if path.name == "ic_launcher_foreground.png" else 1.0
        centred(icon, size, round(size[0] * share), corner).save(path, optimize=True)
    for path in RES.glob("drawable*/splash.png"):
        size = Image.open(path).size
        centred(icon, size, min(size) // 3, corner).save(path, optimize=True)
    colour = "#{:02X}{:02X}{:02X}".format(*corner)
    (RES / "values/ic_launcher_background.xml").write_text(
        '<?xml version="1.0" encoding="utf-8"?>\n<resources>\n'
        f'    <color name="ic_launcher_background">{colour}</color>\n</resources>\n'
    )


if __name__ == "__main__":
    main()
