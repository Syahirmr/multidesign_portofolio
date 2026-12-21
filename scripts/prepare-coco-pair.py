"""Run with the colorization project's Python environment. No downloads or training."""

import argparse
from io import BytesIO
from pathlib import Path
import sys

import cv2
import numpy as np
from PIL import Image
import torch

OUTPUT = Path(__file__).resolve().parents[1] / "public/images/projects"
ROOT = Path("C:/Deep Learning/Tugas/TA-Deep Learning")


def encode(frame):
    for quality in (95, 92, 88, 84, 80, 75, 70, 65):
        buffer = BytesIO()
        Image.fromarray(frame).save(buffer, "WEBP", quality=quality, method=6)
        if buffer.tell() <= 150_000:
            return buffer.getvalue()
    raise ValueError("COCO frame exceeds 150 kB")


def prepare(root):
    sys.path.insert(0, str(root.resolve()))
    from src.inference import build_model, clean_state_dict, _extract_state_dict, colorize_array

    torch.set_num_threads(1)
    torch.manual_seed(0)
    torch.use_deterministic_algorithms(True)
    cv2.setNumThreads(1)
    weights = torch.load(root / "artifacts/v2_best_fp16.pt", map_location="cpu", weights_only=True)
    model = build_model("v2_resnet34_unet", pretrained=False)
    model.load_state_dict(clean_state_dict(_extract_state_dict(weights, "ema")), strict=True)
    model.float().eval()

    with Image.open(root / "samples/tes2.jpg") as photo:
        rgb = np.asarray(photo.convert("RGB"))
    # Match the source app's L* visualization. The model receives only grayscale.
    lightness = cv2.cvtColor(rgb.astype(np.float32) / 255, cv2.COLOR_RGB2LAB)[:, :, 0]
    gray = np.clip(lightness / 100 * 255 + 0.5, 0, 255).astype(np.uint8)
    with torch.inference_mode():
        prediction = colorize_array(model, cv2.cvtColor(gray, cv2.COLOR_GRAY2RGB),
                                    "cpu", max_side=256, ab_scale=128.0)
    if prediction.shape != rgb.shape:
        raise ValueError("V2 returned an unexpected image shape")

    h, w = gray.shape
    size = min(h, w, 960)
    y, x = (h - size) // 2, (w - size) // 2
    box = np.s_[y:y + size, x:x + size]
    frames = {"coco-bw": encode(gray[box]), "coco-color": encode(prediction[box])}

    # Check the decoded outputs, including local luminance edges after WebP encoding.
    decoded = []
    for payload in frames.values():
        with Image.open(BytesIO(payload)) as image:
            if image.size != (size, size) or image.info.keys() & {"exif", "icc_profile", "xmp"}:
                raise ValueError("Invalid slider frame")
            decoded.append(np.asarray(image.convert("RGB")))
    before, after = decoded
    # Lossy WebP's YUV to RGB conversion can round one channel by one level.
    if np.ptp(before, axis=2).max() > 1 or np.ptp(after, axis=2).mean() < 2:
        raise ValueError("Expected grayscale input and a chromatic V2 output")
    a, b = [cv2.cvtColor(frame, cv2.COLOR_RGB2GRAY).astype(np.float32) for frame in decoded]
    # A centered match rules out a one-pixel displacement in either axis.
    scores = cv2.matchTemplate(b, a[4:-4, 4:-4], cv2.TM_CCOEFF_NORMED)
    _, score, _, offset = cv2.minMaxLoc(scores)
    if offset != (4, 4) or score < 0.97:
        raise ValueError(f"Alignment failed: {offset}, correlation {score}")
    print(f"V2 / tes2.jpg: {size}x{size}, offset (0, 0), correlation {score:.5f}")
    OUTPUT.mkdir(parents=True, exist_ok=True)
    for name, payload in frames.items():
        (OUTPUT / f"{name}.webp").write_bytes(payload)
        print(name, len(payload), "bytes")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root", type=Path, default=ROOT)
    prepare(parser.parse_args().root)
