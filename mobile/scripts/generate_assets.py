"""Generates the app's icon/splash/notification image assets.

Run once with the backend venv's Python (has Pillow installed):
  ../backend/.venv/Scripts/python.exe scripts/generate_assets.py

Produces a simple, real (non-placeholder) forest-green "Y" mark matching the
app's brand colors, at every size/variant Expo's app.json config references.
"""

from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ASSETS = Path(__file__).resolve().parent.parent / "assets"
ASSETS.mkdir(exist_ok=True)

GREEN = (46, 94, 69, 255)  # #2E5E45
CREAM = (244, 244, 239, 255)  # #F4F4EF
WHITE = (255, 255, 255, 255)

FONT_PATH = "C:/Windows/Fonts/arialbd.ttf"


def rounded_square(size: int, color, radius_ratio: float = 0.22) -> Image.Image:
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    draw.rounded_rectangle([0, 0, size - 1, size - 1], radius=int(size * radius_ratio), fill=color)
    return img


def glyph_layer(size: int, color, scale: float = 0.55) -> Image.Image:
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    font = ImageFont.truetype(FONT_PATH, int(size * scale))
    text = "Y"
    bbox = draw.textbbox((0, 0), text, font=font)
    w, h = bbox[2] - bbox[0], bbox[3] - bbox[1]
    x = (size - w) / 2 - bbox[0]
    y = (size - h) / 2 - bbox[1]
    draw.text((x, y), text, font=font, fill=color)
    return img


def save(img: Image.Image, name: str) -> None:
    img.save(ASSETS / name)
    print(f"wrote {name} ({img.size[0]}x{img.size[1]})")


def main() -> None:
    size = 1024

    # Main app icon: green rounded square + cream "Y".
    icon = rounded_square(size, GREEN)
    icon.alpha_composite(glyph_layer(size, CREAM, scale=0.5))
    save(icon, "icon.png")

    # Android adaptive icon layers.
    save(rounded_square(size, GREEN, radius_ratio=0), "android-icon-background.png")
    save(glyph_layer(size, CREAM, scale=0.42), "android-icon-foreground.png")
    save(glyph_layer(size, WHITE, scale=0.42), "android-icon-monochrome.png")

    # Splash mark: green glyph on transparent, shown over the cream splash background.
    save(glyph_layer(size, GREEN, scale=0.6), "splash-icon.png")

    # Notification icon: white silhouette on transparent, Android tints it.
    notif = glyph_layer(256, WHITE, scale=0.6)
    save(notif, "notification-icon.png")

    # Web favicon.
    favicon = icon.resize((48, 48), Image.LANCZOS)
    save(favicon, "favicon.png")


if __name__ == "__main__":
    main()
