from PIL import Image, ImageFilter
from pathlib import Path

assets = Path(r"c:\Users\moe\Documents\Fixly-landing\assets")
out = assets / "brand"
out.mkdir(exist_ok=True)

PURPLE = (92, 65, 120, 255)
WHITE = (255, 255, 255, 255)


def load_cropped(path: Path) -> Image.Image:
    img = Image.open(path).convert("RGBA")
    bbox = img.split()[-1].getbbox()
    return img.crop(bbox)


def to_solid_mask(img: Image.Image) -> Image.Image:
    alpha = img.split()[-1]
    return alpha.point(lambda p: min(255, int(p * 1.15)) if p > 8 else 0)


def colorize(mask: Image.Image, rgba) -> Image.Image:
    result = Image.new("RGBA", mask.size, (0, 0, 0, 0))
    colored = Image.new("RGBA", mask.size, rgba)
    result.paste(colored, (0, 0), mask)
    return result


def upscale_mask(mask: Image.Image, target_w: int) -> Image.Image:
    scale = target_w / mask.width
    w = max(1, int(round(mask.width * scale)))
    h = max(1, int(round(mask.height * scale)))
    big = mask.resize((w, h), Image.Resampling.LANCZOS)
    return big.filter(ImageFilter.SMOOTH_MORE)


def place_on_canvas(logo: Image.Image, size, max_ratio=0.78) -> Image.Image:
    canvas = Image.new("RGBA", size, (0, 0, 0, 0))
    max_w = int(size[0] * max_ratio)
    max_h = int(size[1] * max_ratio)
    scale = min(max_w / logo.width, max_h / logo.height)
    new_size = (
        max(1, int(logo.width * scale)),
        max(1, int(logo.height * scale)),
    )
    scaled = logo.resize(new_size, Image.Resampling.LANCZOS)
    x = (size[0] - new_size[0]) // 2
    y = (size[1] - new_size[1]) // 2
    canvas.paste(scaled, (x, y), scaled)
    return canvas


src = assets / "fixly-logo-purple.png"
base = load_cropped(src)
mask = to_solid_mask(base)

master_mask = upscale_mask(mask, 2400)
purple_master = colorize(master_mask, PURPLE)
white_master = colorize(master_mask, WHITE)

purple_master.save(out / "fixly-logo-purple.png", "PNG")
white_master.save(out / "fixly-logo-white.png", "PNG")

fhd = (1920, 1080)
place_on_canvas(purple_master, fhd).save(out / "fixly-logo-purple-fhd.png", "PNG")
place_on_canvas(white_master, fhd).save(out / "fixly-logo-white-fhd.png", "PNG")

for side, name in [(1080, "1080"), (2048, "2048")]:
    place_on_canvas(purple_master, (side, side)).save(
        out / f"fixly-logo-purple-square-{name}.png", "PNG"
    )
    place_on_canvas(white_master, (side, side)).save(
        out / f"fixly-logo-white-square-{name}.png", "PNG"
    )

preview = Image.new("RGBA", fhd, (15, 10, 24, 255))
preview = Image.alpha_composite(preview, Image.open(out / "fixly-logo-white-fhd.png"))
preview.convert("RGB").save(out / "_preview-white-on-dark.jpg", "JPEG", quality=95)

preview_p = Image.new("RGBA", fhd, (250, 248, 253, 255))
preview_p = Image.alpha_composite(preview_p, Image.open(out / "fixly-logo-purple-fhd.png"))
preview_p.convert("RGB").save(out / "_preview-purple-on-light.jpg", "JPEG", quality=95)

print("Re-exported with anti-aliased edges:")
for p in sorted(out.glob("fixly-*.png")):
    im = Image.open(p)
    a = im.split()[-1]
    soft = sum(1 for v in a.getdata() if 1 < v < 255)
    print(f"  {p.name}: {im.size[0]}x{im.size[1]}  soft-edge-px={soft}")
