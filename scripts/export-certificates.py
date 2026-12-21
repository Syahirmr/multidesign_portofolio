"""Render just the eight inventory originals. Requires local PyMuPDF and Pillow."""
import io
import re
from pathlib import Path

import pymupdf
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
DEST = ROOT / "public/images/certificates"
MATCHES = {
    "hacktiv8-llm": "LLM-Based Tools",
    "ibm-agents": "Power of AI Agents",
    "ibm-granite": "Using IBM Granite",
    "ibm-llms": "Introduction to Large Language",
    "ousean-analytics": "BATCH 4-10",
    "cisco-linux": "Linux_Essentials",
    "cisco-endpoint": "Endpoint_Security",
    "ibm-bob": "Using IBM Bob",
}


def render(source):
    with pymupdf.open(source) as doc:
        page = doc[0]
        if re.search(r"[\w.+-]+@[\w.-]+\.\w+", page.get_text()):
            raise ValueError(f"Check visible email on {source.stem[:12]} before exporting")
        scale = 1200 / page.rect.width
        pix = page.get_pixmap(matrix=pymupdf.Matrix(scale, scale), colorspace=pymupdf.csRGB, alpha=False)
        image = Image.frombytes("RGB", (pix.width, pix.height), pix.samples)
        if image.getextrema() == ((255, 255),) * 3:
            raise ValueError("Empty certificate")
        buf = io.BytesIO()
        image.save(buf, "WEBP", quality=92, method=6)
        with Image.open(io.BytesIO(buf.getvalue())) as check:
            check.load()
            assert check.size == image.size and not {"exif", "xmp", "icc_profile"} & check.info.keys()
        return image.size, buf.getvalue()


def main():
    inventory = (ROOT / "PORTFOLIO_INVENTORY.md").read_text(encoding="utf-8-sig")
    paths = re.findall(r"\*Source:\*\s+`([^`]+\.pdf)`", inventory, re.I)
    sources = {}
    for slug, key in MATCHES.items():
        source, = (Path(p) for p in paths if key.casefold() in Path(p).name.casefold())
        if not source.is_file():
            raise FileNotFoundError(slug)
        sources[slug] = source
    # Validate the full set before writing any public output.
    exports = {slug: render(source) for slug, source in sources.items()}
    DEST.mkdir(parents=True, exist_ok=True)
    for slug, ((w, h), data) in exports.items():
        path = DEST / f"cert-{slug}.webp"
        path.write_bytes(data)
        print(f"{path.name} {w}x{h} {len(data) / 1000:.1f} kB")


if __name__ == "__main__":
    main()
