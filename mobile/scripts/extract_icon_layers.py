"""Derives Android adaptive-icon layers (foreground/monochrome), the splash
mark, and the notification icon from the real teacup icon supplied at
release/creo/icon.png — by cutting the glyph out of its pre-baked cream
background so Android's own adaptive-icon mask doesn't show a
shape-within-a-shape artifact.
"""

from pathlib import Path

from PIL import Image

RELEASE_ICON = Path(__file__).resolve().parent.parent.parent / "release" / "creo" / "icon.png"
ASSETS = Path(__file__).resolve().parent.parent / "assets"

BG_SAMPLE = (250, 247, 242)  # cream backing baked into the source icon
THRESHOLD = 28  # color-distance tolerance for treating a pixel as "background"


def cutout_glyph(im: Image.Image) -> Image.Image:
    im = im.convert("RGBA")
    px = im.load()
    w, h = im.size
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if a == 0:
                continue
            dist = ((r - BG_SAMPLE[0]) ** 2 + (g - BG_SAMPLE[1]) ** 2 + (b - BG_SAMPLE[2]) ** 2) ** 0.5
            if dist < THRESHOLD:
                px[x, y] = (r, g, b, 0)
    return im


def recolor_solid(im: Image.Image, color: tuple[int, int, int]) -> Image.Image:
    im = im.convert("RGBA")
    px = im.load()
    w, h = im.size
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if a > 0:
                px[x, y] = (color[0], color[1], color[2], a)
    return im


def bbox_pad(im: Image.Image, target_ratio: float = 0.66) -> Image.Image:
    """Recenter the cropped glyph on a square canvas so it occupies
    target_ratio of the canvas (adaptive-icon safe-zone convention)."""
    bbox = im.getbbox()
    glyph = im.crop(bbox)
    gw, gh = glyph.size
    canvas_size = max(gw, gh) / target_ratio
    canvas = Image.new("RGBA", (int(canvas_size), int(canvas_size)), (0, 0, 0, 0))
    canvas.paste(glyph, (int((canvas.width - gw) / 2), int((canvas.height - gh) / 2)), glyph)
    return canvas.resize((1024, 1024), Image.LANCZOS)


def main() -> None:
    source = Image.open(RELEASE_ICON)
    glyph = cutout_glyph(source)
    glyph_centered = bbox_pad(glyph)

    glyph_centered.save(ASSETS / "android-icon-foreground.png")
    print("wrote android-icon-foreground.png")

    mono = recolor_solid(glyph_centered, (255, 255, 255))
    mono.save(ASSETS / "android-icon-monochrome.png")
    print("wrote android-icon-monochrome.png")

    splash = recolor_solid(glyph_centered, (46, 94, 69))  # brand forest green, for contrast on cream splash bg
    splash.save(ASSETS / "splash-icon.png")
    print("wrote splash-icon.png")

    notif = recolor_solid(glyph_centered, (255, 255, 255)).resize((256, 256), Image.LANCZOS)
    notif.save(ASSETS / "notification-icon.png")
    print("wrote notification-icon.png")

    favicon = source.convert("RGBA").resize((48, 48), Image.LANCZOS)
    favicon.save(ASSETS / "favicon.png")
    print("wrote favicon.png")


if __name__ == "__main__":
    main()
