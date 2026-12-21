"""Run python -B scripts/build-project-assets.py with Pillow and optional FFmpeg."""

import argparse
from io import BytesIO
import json
from pathlib import Path
import shutil
import subprocess

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[1]
RAW = ROOT / "raw-assets/projects"
IMAGES = ROOT / "public/images/projects"
MEDIA = ROOT / "public/media"
VIDEO = Path("D:/project/Remotions/tactile-motion-lab/out/promo01-final.mp4")

# Capture IDs are explicit: a new file must never shift the existing assignments.
CAPTURES = {
    "01-siagabanjir": {"181723": "siagabanjir", "181919": "siagabanjir-citations"},
    "02-tirai": {"182006": "tirai", "182058": "tirai-login"},
    "04-agentic-campus": {
        "203823": "agentic-campus",
        "204458": "agentic-campus-similarity",
        "204701": "agentic-campus-proposals",
    },
}
# Relative input, production stem, size limit in decimal kB.
SOURCES = [
    ("02-tirai/fig1_architecture.png", "tirai-architecture", 220),
    ("02-tirai/fig2_crypto_flow.png", "tirai-crypto-flow", 220),
    ("02-tirai/fig3_benchmark_latency.png", "tirai-latency", 220),
    ("03-coco-colorization/comparison_grid_clean.png", "coco-ablation", 350),
    ("03-coco-colorization/loss_curves_clean.png", "coco-loss", 220),
    ("03-coco-colorization/streamlit_demo_clean.png", "coco-colorization", 180),
    ("05-n8n-guardrails/cover.png", "n8n-guardrails", 140),
    ("05-n8n-guardrails/post-slide-idempotency.png", "n8n-idempotency", 140),
    ("tier2-archive/screenshot_landing.png", "diabetes-xai", 140),
    ("tier2-archive/screenshot_result.png", "diabetes-xai-result", 140),
]
for folder, captures in CAPTURES.items():
    for stamp, stem in captures.items():
        SOURCES.append((f"{folder}/Cuplikan layar 2026-12-21 {stamp}.png", stem, 180))


def save_webp(image, path, limit, *, photo=False):
    # Prefer exact colors for fine typography. The photographic ablation grid
    # needs lossy compression to retain its original 1650 x 2661 resolution.
    image.info.clear()
    qualities = [38, 36, 34, 32, 30, 26] if photo else [100, 95, 90, 85, 80, 75, 70, 65, 60]
    for quality in qualities:
        data = BytesIO()
        image.save(data, "WEBP", method=6, quality=quality, lossless=quality == 100)
        if data.tell() > limit * 1000:
            continue
        with Image.open(BytesIO(data.getvalue())) as check:
            check.load()
            if check.size != image.size or check.info.keys() & {"exif", "icc_profile", "xmp"}:
                raise ValueError(f"Invalid output for {path.name}")
        path.write_bytes(data.getvalue())
        print(f"{path.name}: {image.width}x{image.height}, {data.tell()} bytes", flush=True)
        return
    raise ValueError(f"{path.name} cannot meet {limit} kB")


def export_images():
    IMAGES.mkdir(parents=True, exist_ok=True)
    for source, stem, limit in SOURCES:
        with Image.open(RAW / source) as original:
            image = original.convert("RGBA")
        if image.getextrema()[3][0] == 255:
            image = image.convert("RGB")
        if stem == "tirai-login":
            # This split screen has text near both edges. Fit the entire view.
            image = ImageOps.pad(image, (1600, 900), Image.Resampling.LANCZOS, color="#D8D8D6")
        elif Path(source).name.startswith("Cuplikan layar"):
            # Remove empty margins at native pixel density. Leave the chat input intact.
            x = (image.width - 1600) // 2
            y = 16 if stem.startswith("siagabanjir") else 4
            if x < 0 or image.height < y + 900:
                raise ValueError(f"Unexpected screenshot dimensions for {source}")
            image = image.crop((x, y, x + 1600, y + 900))
        elif image.width > 2000:
            image = image.resize((2000, round(2000 * image.height / image.width)), Image.Resampling.LANCZOS)
        save_webp(image, IMAGES / f"{stem}.webp", limit, photo=stem == "coco-ablation")


def export_video(source):
    if not shutil.which("ffmpeg") or not source.is_file():
        print("Skipped Motion Lab: FFmpeg or source unavailable")
        return
    MEDIA.mkdir(parents=True, exist_ok=True)
    target = MEDIA / "tactile-motion-lab.mp4"
    temp = target.with_suffix(".tmp.mp4")
    ffmpeg = ["ffmpeg", "-nostdin", "-hide_banner", "-loglevel", "error"]
    # One uninterrupted shot from the product introduction, ending before the dissolve.
    try:
        subprocess.run([*ffmpeg, "-y", "-ss", "4.8", "-i", str(source), "-map", "0:v:0",
                        "-map_metadata", "-1", "-map_chapters", "-1", "-an", "-frames:v", "198",
                        "-vf", "fps=30,scale=720:1280:flags=lanczos,setsar=1", "-c:v", "libx264",
                        "-threads", "1", "-preset", "slow", "-crf", "18", "-maxrate", "2100k",
                        "-bufsize", "2100k", "-pix_fmt", "yuv420p", "-movflags", "+faststart",
                        str(temp)], check=True)
        if temp.stat().st_size > 2_500_000:
            raise ValueError("Video exceeds 2.5 MB")
        data = temp.read_bytes()
        if not 0 < data.find(b"moov") < data.find(b"mdat"):
            raise ValueError("Video is not fast-start")
        if shutil.which("ffprobe"):
            info = json.loads(subprocess.check_output([
                "ffprobe", "-v", "error", "-show_streams", "-of", "json", str(temp)]))
            stream, = info["streams"]  # Reject audio and other unexpected tracks.
            if (stream["codec_name"] != "h264" or (stream["width"], stream["height"]) != (720, 1280)
                    or not 6 <= float(stream["duration"]) <= 8 or stream["r_frame_rate"] != "30/1"):
                raise ValueError("Motion Lab format mismatch")
        poster = subprocess.check_output([*ffmpeg, "-ss", "5.6", "-i", str(temp), "-frames:v", "1",
                                          "-f", "image2pipe", "-vcodec", "png", "-"])
        with Image.open(BytesIO(poster)) as frame:
            save_webp(frame.convert("RGB"), MEDIA / "tactile-motion-lab-poster.webp", 90)
        temp.replace(target)
        print(f"{target.name}: 720x1280, {len(data)} bytes")
    finally:
        temp.unlink(missing_ok=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--video", type=Path, default=VIDEO)
    args = parser.parse_args()
    export_images()
    export_video(args.video)
