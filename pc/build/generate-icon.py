from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

out = Path(__file__).resolve().parent
size = 1024
img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
d = ImageDraw.Draw(img)

d.rounded_rectangle([24, 24, size - 24, size - 24], radius=190,
                    fill=(7, 8, 20, 255), outline=(44, 51, 87, 255), width=10)
for x, y, r, color in [
    (250, 180, 260, (14, 116, 144, 90)),
    (790, 170, 280, (131, 24, 67, 95)),
    (512, 850, 330, (30, 27, 75, 90)),
]:
    d.ellipse([x - r, y - r, x + r, y + r], fill=color)

for cx, cy, color in [(330, 430, (34, 211, 238, 255)),
                      (694, 430, (232, 121, 249, 255))]:
    d.ellipse([cx - 225, cy - 225, cx + 225, cy + 225],
              fill=(10, 12, 28, 255), outline=color, width=18)
    for r in range(190, 70, -28):
        d.ellipse([cx - r, cy - r, cx + r, cy + r],
                  outline=(71, 85, 130, 170), width=5)
    d.ellipse([cx - 72, cy - 72, cx + 72, cy + 72], fill=color)
    d.ellipse([cx - 20, cy - 20, cx + 20, cy + 20], fill=(7, 8, 20, 255))
    d.line([cx, cy - 205, cx + 58, cy - 150], fill=(255, 255, 255, 235), width=18)

for i, x in enumerate(range(392, 633, 48)):
    d.rounded_rectangle([x, 690, x + 18, 850], radius=9, fill=(30, 41, 70, 255))
    y = 720 + ((i * 37) % 95)
    d.rounded_rectangle([x - 14, y, x + 32, y + 26], radius=8,
                        fill=(34, 211, 238, 255) if i % 2 == 0 else (232, 121, 249, 255))

d.rounded_rectangle([330, 895, 694, 918], radius=12, fill=(30, 41, 70, 255))
d.rounded_rectangle([488, 878, 536, 935], radius=12, fill=(255, 255, 255, 255))

font = None
for candidate in [
    "C:/Windows/Fonts/arialbd.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
]:
    try:
        font = ImageFont.truetype(candidate, 150)
        break
    except Exception:
        pass
if font is None:
    font = ImageFont.load_default()

d.text((512, 585), "P", font=font, anchor="mm", fill=(255, 255, 255, 255),
       stroke_width=5, stroke_fill=(7, 8, 20, 255))
img.save(out / "icon.png")
img.save(out / "icon.ico",
         sizes=[(16, 16), (24, 24), (32, 32), (48, 48), (64, 64), (128, 128), (256, 256)])
print(f"Iconos generados en {out}")
