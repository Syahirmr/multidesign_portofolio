"""Export curated career-journey photos to metadata-stripped WebP files.

Run: python -B scripts/build-journey-assets.py
"""

from io import BytesIO
from pathlib import Path

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[1]
RAW = ROOT / "raw-assets/career-journey"
OUT = ROOT / "public/images/journey"

# (raw_filename, output_stem, crop_box_after_exif_transpose_or_None, target_size, limit_kb)
SOURCES = [
    ("01-campus-informatics-class-whiteboard.jpg", "01-campus", None, (1440, 810), 170),
    ("03-collaboration-classroom-cohort.jpg", "03-collaboration", (0, 336, 4032, 3024), (1440, 960), 170),
    ("04-seminar-peer-session.jpg", "04-seminar", (0, 188, 2320, 3088), (960, 1200), 140),
    ("05-field-community-forum-kkn.jpg", "05-field", None, (1440, 960), 170),
    ("06-milestone-campus-outdoor-event.jpeg", "06-milestone", None, (1440, 960), 170),
    ("07-field-kkn-host-community.jpg", "07-community", (0, 252, 3024, 4032), (960, 1200), 140),
]

QUALITIES = [86, 82, 78, 74, 70, 66, 62, 58, 54, 50]


def save_webp_stripped(image: Image.Image, path: Path, limit_kb: int) -> tuple[int, int]:
    """Encode RGB image to WebP without any EXIF/XMP/ICC metadata."""
    clean = Image.new("RGB", image.size)
    clean.paste(image)
    clean.info.clear()

    for quality in QUALITIES:
        buf = BytesIO()
        clean.save(buf, "WEBP", method=6, quality=quality)
        raw = buf.getvalue()
        if len(raw) > limit_kb * 1000:
            continue
        with Image.open(BytesIO(raw)) as check:
            check.load()
            if check.size != clean.size:
                raise ValueError(f"Size mismatch for {path.name}: {check.size} != {clean.size}")
            if len(check.getexif()) != 0:
                raise ValueError(f"EXIF metadata leaked into {path.name}")
            if check.info.keys() & {"exif", "icc_profile", "xmp"}:
                raise ValueError(f"Metadata leaked into {path.name}: {check.info.keys()}")
        path.write_bytes(raw)
        return len(raw), quality

    raise ValueError(f"{path.name} cannot meet {limit_kb} kB within Q>={QUALITIES[-1]}")


def export_journey_assets() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    for raw_name, stem, crop_box, target_size, limit_kb in SOURCES:
        src = RAW / raw_name
        if not src.is_file():
            raise FileNotFoundError(f"Missing raw asset: {src}")
        with Image.open(src) as original:
            oriented = ImageOps.exif_transpose(original)
            rgb = oriented.convert("RGB")
        if crop_box is not None:
            left, top, right, bottom = crop_box
            if not (0 <= left < right <= rgb.width and 0 <= top < bottom <= rgb.height):
                raise ValueError(f"Invalid crop box {crop_box} for {raw_name} ({rgb.size})")
            rgb = rgb.crop(crop_box)
        target_w, target_h = target_size
        if target_w > rgb.width or target_h > rgb.height:
            raise ValueError(f"Refusing to upscale {raw_name}: {rgb.size} -> {target_size}")
        resized = rgb.resize(target_size, Image.Resampling.LANCZOS)
        out_path = OUT / f"{stem}.webp"
        size_bytes, quality = save_webp_stripped(resized, out_path, limit_kb)
        print(f"{out_path.name}: {target_w}x{target_h}, {size_bytes / 1000:.1f} kB (Q={quality}, exif=0)")


if __name__ == "__main__":
    export_journey_assets()
