#!/usr/bin/env python3
"""
TokenCat Deterministic Pixel-Art & GIF-First Asset Processing Pipeline.

Usage:
    # Process all files placed in assets/pixel-art/incoming/
    python3 assets/pixel-art/tools/process_assets.py import

    # Force overwrite of already-approved production assets (explicit opt-in only)
    python3 assets/pixel-art/tools/process_assets.py import --force

    # Validate all production assets and regenerate manifest/validation report
    python3 assets/pixel-art/tools/process_assets.py validate

Incoming filename conventions (drop into assets/pixel-art/incoming/):
    cat-<name>.gif            -> Mascot animation (32x32 frames, sprite sheet + frames + preview GIF)
    cat-<name>.png/.jpg       -> Mascot horizontal sprite sheet (auto-sliced if --frames N or known spec)
    env-<name>.png/.jpg       -> Static 320x180 environment background
    envanim-<name>.gif/.png   -> Transparent environmental animation sprite sheet + frames + preview GIF
    item-<name>.png/.jpg      -> 16x16 transparent item icon
    ach-<name>.png/.jpg       -> 32x32 transparent achievement icon
    faction-<name>.png/.jpg   -> 32x32 transparent faction crest
    cosmetic-<name>.png/.jpg  -> 32x32 transparent wearable/decoration asset
    brand-<name>.png/.jpg     -> Branding artwork
"""

from __future__ import annotations

import argparse
import json
import math
import shutil
import sys
from collections import deque
from pathlib import Path
from typing import Any, Sequence

import numpy as np
from PIL import Image, ImageDraw, ImageSequence

REPO_ROOT = Path(__file__).resolve().parents[3]
ART_ROOT = REPO_ROOT / "assets" / "pixel-art"
INCOMING_DIR = ART_ROOT / "incoming"
RAW_INCOMING_DIR = ART_ROOT / "raw" / "incoming_originals"
LEGACY_ARCHIVE_DIR = ART_ROOT / "raw" / "legacy_archive"
MANIFEST_PATH = ART_ROOT / "manifest.json"


def detect_file_signature(path: Path) -> str:
    """Detect actual image format from magic bytes rather than trusting file extension."""
    header = path.read_bytes()[:16]
    if header.startswith((b"GIF87a", b"GIF89a")):
        return "GIF"
    if header.startswith(b"\x89PNG\r\n\x1a\n"):
        return "PNG"
    if header.startswith(b"\xff\xd8\xff"):
        return "JPEG"
    if len(header) >= 12 and header[:4] == b"RIFF" and header[8:12] == b"WEBP":
        return "WEBP"
    return "UNKNOWN"


def count_distinct_frames(frames: Sequence[Image.Image], diff_threshold: float = 0.004) -> int:
    """Count visually distinct frames to reject static images or duplicate-frame GIFs."""
    if not frames:
        return 0
    distinct: list[np.ndarray] = []
    for f in frames:
        arr = np.array(f.convert("RGBA"), dtype=np.int16)
        is_new = True
        for prev in distinct:
            if prev.shape != arr.shape:
                continue
            changed = np.any(np.abs(arr - prev) > 12, axis=2)
            if float(np.mean(changed)) < diff_threshold:
                is_new = False
                break
        if is_new:
            distinct.append(arr)
    return len(distinct)


def check_mochi_identity(frames: Sequence[Image.Image]) -> list[str]:
    """Verify canonical Mochi palette signatures (ivory fur, purple collar, golden bell) across frames."""
    flags: list[str] = []
    fur_colors = {hex_to_rgb("#EDEBD6"), hex_to_rgb("#FAF8EE")}
    purple_colors = {hex_to_rgb("#A395BB"), hex_to_rgb("#6F6287")}
    gold_colors = {hex_to_rgb("#D6B963"), hex_to_rgb("#9F833B")}

    missing_fur = 0
    missing_purple = 0
    missing_gold = 0
    for f in frames:
        arr = np.array(f.convert("RGBA"))
        opaque = arr[arr[:, :, 3] == 255][:, :3]
        present = {tuple(int(c) for c in row) for row in np.unique(opaque, axis=0)} if len(opaque) else set()
        if not (present & fur_colors):
            missing_fur += 1
        if not (present & purple_colors):
            missing_purple += 1
        if not (present & gold_colors):
            missing_gold += 1

    n = len(frames)
    if missing_fur > 0:
        flags.append(f"Canonical Mochi ivory fur missing in {missing_fur}/{n} frames")
    if missing_purple > n // 2:
        flags.append(f"Canonical Mochi purple collar missing in {missing_purple}/{n} frames")
    if missing_gold > n // 2:
        flags.append(f"Canonical Mochi golden bell missing in {missing_gold}/{n} frames")
    return flags


def archive_legacy_asset(stem: str, out_sheet: Path, frames_dir: Path, preview_gif: Path) -> None:
    """Archive existing legacy sprite sheet, frames, and preview before scoped replacement."""
    dest = LEGACY_ARCHIVE_DIR / stem
    dest.mkdir(parents=True, exist_ok=True)
    if out_sheet.exists():
        shutil.copy2(out_sheet, dest / out_sheet.name)
    if preview_gif.exists():
        shutil.copy2(preview_gif, dest / preview_gif.name)
    if frames_dir.exists():
        arch_frames = dest / "frames"
        if arch_frames.exists():
            shutil.rmtree(arch_frames)
        shutil.copytree(frames_dir, arch_frames)

# Official TokenCat 17-color restricted palette (8 primary + 9 harmonious supplementary shades)
PALETTE_HEX: dict[str, str] = {
    "dark_outline": "#30372B",
    "warm_paper": "#EDEBD6",
    "game_green": "#BBCB9D",
    "forest_green": "#77915C",
    "water_blue": "#9DBFCC",
    "damage_red": "#B96F64",
    "gold": "#D6B963",
    "rare_purple": "#A395BB",
    # Supplementary fur, shadow, ear pink, and night shades
    "ivory_fur": "#FAF8EE",
    "fur_shadow": "#D6D2BC",
    "ear_pink": "#E5A9A9",
    "deep_olive": "#4E5B45",
    "night_ink": "#1C2119",
    "deep_water": "#5C7D8C",
    "deep_red": "#884A41",
    "deep_gold": "#9F833B",
    "deep_purple": "#6F6287",
}


def hex_to_rgb(h: str) -> tuple[int, int, int]:
    h = h.lstrip("#")
    return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16))


PALETTE_RGB = np.array([hex_to_rgb(v) for v in PALETTE_HEX.values()], dtype=np.float32)
PALETTE_SET = {tuple(int(c) for c in row) for row in PALETTE_RGB}

# Known mascot animation specs (from TokenCat Art Direction + Animated Assets Spec)
MASCOT_ANIM_SPECS: dict[str, dict[str, Any]] = {
    "cat-idle": {"frames": 4, "fps": 4, "loop": "loop"},
    "cat-blink": {"frames": 4, "fps": 8, "loop": "occasional"},
    "cat-walk": {"frames": 8, "fps": 8, "loop": "loop"},
    "cat-coding": {"frames": 6, "fps": 8, "loop": "loop"},
    "cat-drinking": {"frames": 6, "fps": 6, "loop": "loop"},
    "cat-sleeping": {"frames": 4, "fps": 3, "loop": "loop"},
    "cat-crying": {"frames": 4, "fps": 6, "loop": "loop"},
    "cat-confused": {"frames": 4, "fps": 4, "loop": "loop"},
    "cat-celebrating": {"frames": 6, "fps": 10, "loop": "once"},
    "cat-sunglasses": {"frames": 4, "fps": 6, "loop": "once"},
    "cat-cooked": {"frames": 6, "fps": 8, "loop": "loop"},
    "cat-philosophical": {"frames": 4, "fps": 3, "loop": "loop"},
    "cat-touch-grass": {"frames": 4, "fps": 4, "loop": "loop"},
    "cat-error": {"frames": 6, "fps": 8, "loop": "once"},
    "cat-ghost": {"frames": 4, "fps": 4, "loop": "loop"},
    "cat-robot": {"frames": 4, "fps": 6, "loop": "loop"},
    "cat-server-admin": {"frames": 4, "fps": 6, "loop": "loop"},
}


def remove_solid_background(img: Image.Image, tol: float = 90.0) -> Image.Image:
    """Remove solid border background (#FF00FF magenta OR canonical #9DBFCC blue + paw shadow) via flood-fill."""
    rgba = img.convert("RGBA")
    arr = np.array(rgba, dtype=np.int16)
    h, w, _ = arr.shape

    # If already has substantial transparency on borders, preserve existing alpha
    border_alpha = np.concatenate([arr[0, :, 3], arr[-1, :, 3], arr[:, 0, 3], arr[:, -1, 3]])
    if np.mean(border_alpha < 128) > 0.5:
        out = np.array(rgba, dtype=np.uint8)
        out[:, :, 3] = np.where(out[:, :, 3] >= 128, 255, 0)
        return Image.fromarray(out, "RGBA")

    corners = [arr[0, 0, :3], arr[0, w - 1, :3], arr[h - 1, 0, :3], arr[h - 1, w - 1, :3]]
    bg = np.median(corners, axis=0)
    r, g, b = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2]

    # Detect backdrop type: canonical muted water-blue (~#9DBFCC), bright chroma-green (#00FF00), or magenta/other
    is_canonical_blue = (bg[2] - bg[0] >= 18) and (bg[1] - bg[0] >= 10) and (bg[0] > 110)
    is_chroma_green = (bg[1] - bg[0] >= 80) and (bg[1] - bg[2] >= 80) and (bg[1] > 140)
    dist = np.sqrt(np.sum((arr[:, :, :3] - bg) ** 2, axis=2))
    if is_canonical_blue:
        is_bg = (dist <= 55.0) | ((b - r >= 14) & (g - r >= 6) & (r > 90) & (b > 120))
    elif is_chroma_green:
        is_bg = (dist <= 85.0) | ((g - r >= 65) & (g - b >= 65) & (g > 110))
    else:
        is_bg = dist <= tol

    visited = np.zeros((h, w), dtype=bool)
    q: deque[tuple[int, int]] = deque()
    for x in range(w):
        for y in (0, h - 1):
            if is_bg[y, x] and not visited[y, x]:
                visited[y, x] = True
                q.append((y, x))
    for y in range(h):
        for x in (0, w - 1):
            if is_bg[y, x] and not visited[y, x]:
                visited[y, x] = True
                q.append((y, x))
    while q:
        cy, cx = q.popleft()
        for ny, nx in ((cy - 1, cx), (cy + 1, cx), (cy, cx - 1), (cy, cx + 1)):
            if 0 <= ny < h and 0 <= nx < w and not visited[ny, nx] and is_bg[ny, nx]:
                visited[ny, nx] = True
                q.append((ny, nx))

    out = np.array(rgba, dtype=np.uint8)
    out[visited, 3] = 0

    # Two-pass border halo de-fringe (chroma-green OR magenta)
    if is_chroma_green:
        for _ in range(2):
            r = out[:, :, 0].astype(np.int16)
            g = out[:, :, 1].astype(np.int16)
            b = out[:, :, 2].astype(np.int16)
            a = out[:, :, 3]
            is_trans = a == 0
            near_trans = np.zeros_like(is_trans)
            near_trans[1:, :] |= is_trans[:-1, :]
            near_trans[:-1, :] |= is_trans[1:, :]
            near_trans[:, 1:] |= is_trans[:, :-1]
            near_trans[:, :-1] |= is_trans[:, 1:]

            green_excess = np.minimum(g - r, g - b)
            # Bright neon green halo -> transparent
            bright_green = near_trans & (a > 0) & (green_excess > 45) & (g > 130)
            out[bright_green, 3] = 0
            # Dark green-outline blend -> snap to #30372B dark outline
            dark_green = near_trans & (a > 0) & (green_excess > 25) & (g <= 130)
            out[dark_green, 0] = 0x30
            out[dark_green, 1] = 0x37
            out[dark_green, 2] = 0x2B
    elif not is_canonical_blue:
        for _ in range(2):
            r = out[:, :, 0].astype(np.int16)
            g = out[:, :, 1].astype(np.int16)
            b = out[:, :, 2].astype(np.int16)
            a = out[:, :, 3]
            is_trans = a == 0
            near_trans = np.zeros_like(is_trans)
            near_trans[1:, :] |= is_trans[:-1, :]
            near_trans[:-1, :] |= is_trans[1:, :]
            near_trans[:, 1:] |= is_trans[:, :-1]
            near_trans[:, :-1] |= is_trans[:, 1:]

            mag_excess = np.minimum(r - g, b - g)
            bright_mag = near_trans & (a > 0) & (mag_excess > 35) & ((r + b) > 220)
            out[bright_mag, 3] = 0
            dark_mag = near_trans & (a > 0) & (mag_excess > 20) & ((r + b) <= 220)
            out[dark_mag, 0] = 0x30
            out[dark_mag, 1] = 0x37
            out[dark_mag, 2] = 0x2B

    return Image.fromarray(out, "RGBA")


def composite_cosmetic_layers(base_path: Path, overlay_paths: Sequence[Path], out_path: Path) -> Path:
    """Composite modular wearable layers (e.g. collar-purple, bell-gold) onto a base sprite or horizontal sheet."""
    base = Image.open(base_path).convert("RGBA")
    result = base.copy()
    fw = base.height  # assumes square frames (e.g. 32x32 or 32*N x 32)
    n_frames = max(1, base.width // fw)

    for ov_path in overlay_paths:
        ov = Image.open(ov_path).convert("RGBA")
        if ov.size == result.size:
            result = Image.alpha_composite(result, ov)
        elif ov.size == (fw, fw) and n_frames > 1:
            tiled = Image.new("RGBA", result.size, (0, 0, 0, 0))
            for i in range(n_frames):
                tiled.paste(ov, (i * fw, 0), ov)
            result = Image.alpha_composite(result, tiled)
        else:
            raise ValueError(f"Overlay {ov_path.name} size {ov.size} incompatible with base {result.size}")

    out_path.parent.mkdir(parents=True, exist_ok=True)
    result.save(out_path, "PNG")
    return out_path


def quantize_to_palette(img: Image.Image, alpha_threshold: int = 128) -> Image.Image:
    """Quantize opaque pixels to the official 17-color TokenCat restricted palette."""
    rgba = img.convert("RGBA")
    arr = np.array(rgba, dtype=np.uint8)
    opaque = arr[:, :, 3] >= alpha_threshold
    rgb = arr[:, :, :3].astype(np.float32)

    weights = np.array([2.0, 4.0, 3.0], dtype=np.float32)
    diff = rgb[:, :, None, :] - PALETTE_RGB[None, None, :, :]
    idx = np.argmin(np.sum((diff ** 2) * weights[None, None, None, :], axis=3), axis=2)

    out = np.zeros_like(arr)
    out[:, :, :3] = PALETTE_RGB[idx].astype(np.uint8)
    out[:, :, 3] = np.where(opaque, 255, 0).astype(np.uint8)
    return Image.fromarray(out, "RGBA")


def downsample_clean_block(img: Image.Image, target_w: int, target_h: int) -> Image.Image:
    """Downsample pixel art using inner-cell median color to preserve crisp pixel blocks."""
    rgba = img.convert("RGBA")
    arr = np.array(rgba, dtype=np.uint8)
    sh, sw, _ = arr.shape
    out = np.zeros((target_h, target_w, 4), dtype=np.uint8)

    for ty in range(target_h):
        y0 = int(round(ty * sh / target_h))
        y1 = max(y0 + 1, int(round((ty + 1) * sh / target_h)))
        ym0 = y0 + (y1 - y0) // 4
        ym1 = max(ym0 + 1, y1 - (y1 - y0) // 4)
        for tx in range(target_w):
            x0 = int(round(tx * sw / target_w))
            x1 = max(x0 + 1, int(round((tx + 1) * sw / target_w)))
            xm0 = x0 + (x1 - x0) // 4
            xm1 = max(xm0 + 1, x1 - (x1 - x0) // 4)

            patch = arr[ym0:ym1, xm0:xm1]
            alpha = patch[:, :, 3]
            if np.mean(alpha >= 128) < 0.45:
                out[ty, tx] = (0, 0, 0, 0)
            else:
                opaque_px = patch[alpha >= 128][:, :3]
                med = np.median(opaque_px, axis=0).astype(np.uint8)
                out[ty, tx] = (med[0], med[1], med[2], 255)

    return Image.fromarray(out, "RGBA")


def fit_sprite_to_canvas(
    img: Image.Image,
    canvas_w: int = 32,
    canvas_h: int = 32,
    anchor: str = "bottom_center",
    margin_bottom: int = 1,
    max_content_w: int | None = None,
    max_content_h: int | None = None,
) -> Image.Image:
    """Crop, scale cleanly without distortion, quantize, and anchor into exact native pixel canvas."""
    bbox = img.getbbox()
    if bbox is None:
        return Image.new("RGBA", (canvas_w, canvas_h), (0, 0, 0, 0))
    cropped = img.crop(bbox)

    if max_content_w is None:
        max_content_w = canvas_w - 2
    if max_content_h is None:
        max_content_h = canvas_h - margin_bottom - 1

    scale = min(max_content_w / cropped.width, max_content_h / cropped.height)
    new_w = max(1, int(round(cropped.width * scale)))
    new_h = max(1, int(round(cropped.height * scale)))

    resized = downsample_clean_block(cropped, new_w, new_h)
    resized = quantize_to_palette(resized)

    canvas = Image.new("RGBA", (canvas_w, canvas_h), (0, 0, 0, 0))
    if anchor == "bottom_center":
        ox = (canvas_w - new_w) // 2
        oy = canvas_h - margin_bottom - new_h
    else:
        ox = (canvas_w - new_w) // 2
        oy = (canvas_h - new_h) // 2

    canvas.paste(resized, (ox, oy), resized)
    return canvas


def extract_gif_frames(gif_path: Path) -> tuple[list[Image.Image], list[int]]:
    """Extract fully composited RGBA frames and per-frame durations (ms) from an animated GIF."""
    im = Image.open(gif_path)
    frames: list[Image.Image] = []
    durations: list[int] = []
    canvas = Image.new("RGBA", im.size, (0, 0, 0, 0))

    for frame in ImageSequence.Iterator(im):
        duration = int(frame.info.get("duration", 125)) or 125
        rgba_frame = frame.convert("RGBA")
        # Composite onto running canvas to handle partial-update GIFs cleanly
        disposal = frame.info.get("disposal", 2)
        if disposal == 2:
            canvas = rgba_frame.copy()
        else:
            canvas = Image.alpha_composite(canvas, rgba_frame)
        frames.append(canvas.copy())
        durations.append(duration)

    return frames, durations


def subsample_frames(frames: list[Image.Image], durations: list[int], target_count: int) -> tuple[list[Image.Image], list[int]]:
    """Evenly sample target_count frames from a longer GIF while preserving overall cycle timing."""
    n = len(frames)
    if n <= target_count:
        return frames, durations
    indices = [int(round(i * (n - 1) / (target_count - 1))) for i in range(target_count)]
    total_ms = sum(durations)
    per_frame_ms = max(40, int(round(total_ms / target_count)))
    return [frames[i] for i in indices], [per_frame_ms] * target_count


def detect_animation_anomalies(frames: Sequence[Image.Image]) -> list[str]:
    """Detect inconsistent character shapes, baseline drift, empty frames, or sudden silhouette jumps."""
    flags: list[str] = []
    bboxes = [f.getbbox() for f in frames]
    if any(b is None for b in bboxes):
        flags.append("One or more frames are completely empty")
        return flags

    widths = [b[2] - b[0] for b in bboxes if b]
    heights = [b[3] - b[1] for b in bboxes if b]
    baselines = [b[3] for b in bboxes if b]

    if max(baselines) - min(baselines) > 2:
        flags.append(f"Baseline drift detected across frames: {baselines}")
    if min(heights) > 0 and (max(heights) - min(heights)) / max(heights) > 0.25:
        flags.append(f"Character height varies >25% across frames: {heights} (needs manual review)")
    if min(widths) > 0 and (max(widths) - min(widths)) / max(widths) > 0.35:
        flags.append(f"Character width varies >35% across frames: {widths} (needs manual review)")

    # Adjacent-frame silhouette IoU check
    masks = [(np.array(f)[:, :, 3] > 0) for f in frames]
    low_ious = []
    for i in range(len(masks) - 1):
        inter = np.sum(masks[i] & masks[i + 1])
        union = np.sum(masks[i] | masks[i + 1])
        iou = inter / union if union > 0 else 0.0
        if iou < 0.45:
            low_ious.append((i, i + 1, round(float(iou), 2)))
    if low_ious:
        flags.append(f"Large silhouette jump between adjacent frames (IoU < 0.45): {low_ious}")

    return flags


def save_animation_outputs(
    frames: Sequence[Image.Image],
    sheet_path: Path,
    frames_dir: Path,
    preview_gif_path: Path,
    stem: str,
    fps: int = 6,
    gif_scale: int = 4,
) -> None:
    """Save horizontal sprite sheet, individual PNG frames, and 4x nearest-neighbor preview GIF."""
    fw, fh = frames[0].size
    sheet = Image.new("RGBA", (fw * len(frames), fh), (0, 0, 0, 0))
    frames_dir.mkdir(parents=True, exist_ok=True)
    for i, f in enumerate(frames):
        sheet.paste(f, (i * fw, 0), f)
        f.save(frames_dir / f"{stem}_{i:02d}.png", "PNG")

    sheet_path.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(sheet_path, "PNG")

    preview_gif_path.parent.mkdir(parents=True, exist_ok=True)
    bg_rgb = hex_to_rgb("#EDEBD6")
    scaled = []
    for f in frames:
        bg = Image.new("RGBA", f.size, (*bg_rgb, 255))
        comp = Image.alpha_composite(bg, f).convert("RGB")
        scaled.append(comp.resize((fw * gif_scale, fh * gif_scale), Image.Resampling.NEAREST))
    duration_ms = max(20, int(round(1000 / fps)))
    scaled[0].save(
        preview_gif_path,
        save_all=True,
        append_images=scaled[1:],
        duration=duration_ms,
        loop=0,
        disposal=2,
    )


def load_manifest() -> dict[str, Any]:
    if MANIFEST_PATH.exists():
        return json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
    return {"project": "TokenCat", "palette": PALETTE_HEX, "assets": []}


def upsert_manifest_entry(manifest: dict[str, Any], entry: dict[str, Any]) -> None:
    assets = manifest.setdefault("assets", [])
    for i, existing in enumerate(assets):
        if existing.get("asset_id") == entry["asset_id"]:
            assets[i] = entry
            return
    assets.append(entry)


def import_incoming(replace_ids: set[str] | None = None, target_frames: int | None = None) -> int:
    """Process all incoming PNG/JPG/GIF files from assets/pixel-art/incoming/ with strict signature & animation checks."""
    INCOMING_DIR.mkdir(parents=True, exist_ok=True)
    RAW_INCOMING_DIR.mkdir(parents=True, exist_ok=True)
    manifest = load_manifest()
    replace_set = replace_ids or set()

    files = sorted(
        p for p in INCOMING_DIR.iterdir()
        if p.is_file() and p.suffix.lower() in {".gif", ".png", ".jpg", ".jpeg", ".webp"}
    )
    if not files:
        print(f"No incoming media files found in {INCOMING_DIR}")
        return 0

    approved = 0
    rejected = 0
    for src in files:
        stem = src.stem.lower()
        ext = src.suffix.lower()
        sig = detect_file_signature(src)
        allow_replace = stem in replace_set

        if sig == "UNKNOWN":
            print(f"[REJECT] {src.name}: unrecognized file signature (corrupt or unsupported file)")
            rejected += 1
            continue

        # Detect static image mislabeled as .gif
        if ext == ".gif" and sig != "GIF":
            print(f"[REJECT] {src.name}: extension is .gif but actual file signature is {sig} (static image mislabeled as GIF)")
            rejected += 1
            continue

        # Route by filename prefix
        if stem.startswith("cat-") and sig == "GIF":
            spec = MASCOT_ANIM_SPECS.get(stem, {"frames": target_frames or 4, "fps": 6, "loop": "loop"})
            out_sheet = ART_ROOT / "sprites" / f"{stem}.png"
            frames_dir = ART_ROOT / "sprites" / "frames" / stem
            preview_gif = ART_ROOT / "previews" / f"{stem}.gif"

            if out_sheet.exists() and not allow_replace:
                print(f"[SKIP] {out_sheet.name} already exists (pass --replace {stem} for scoped replacement)")
                continue

            raw_frames, durations = extract_gif_frames(src)
            distinct_raw = count_distinct_frames(raw_frames)
            if len(raw_frames) <= 1 or distinct_raw <= 1:
                print(
                    f"[REJECT] {src.name}: static image disguised as GIF "
                    f"(total_frames={len(raw_frames)}, distinct_frames={distinct_raw})"
                )
                rejected += 1
                continue

            want_n = target_frames or spec["frames"]
            sampled_frames, sampled_durations = subsample_frames(raw_frames, durations, want_n)
            clean_frames = [
                fit_sprite_to_canvas(remove_solid_background(f), 32, 32, anchor="bottom_center", margin_bottom=1, max_content_w=28, max_content_h=30)
                for f in sampled_frames
            ]
            distinct_clean = count_distinct_frames(clean_frames)
            if distinct_clean <= 1:
                print(f"[REJECT] {src.name}: collapsed to {distinct_clean} distinct frame after 32x32 normalization")
                rejected += 1
                continue

            anomaly_flags = detect_animation_anomalies(clean_frames)
            identity_flags = check_mochi_identity(clean_frames)
            all_flags = anomaly_flags + identity_flags

            if identity_flags:
                print(f"[REJECT] {src.name}: failed canonical Mochi identity check -> {identity_flags}")
                rejected += 1
                continue

            # Scoped legacy archival before replacement
            if out_sheet.exists() and allow_replace:
                archive_legacy_asset(stem, out_sheet, frames_dir, preview_gif)
                print(f"[ARCHIVE] Previous {stem} archived to assets/pixel-art/raw/legacy_archive/{stem}/")

            avg_ms = sum(sampled_durations) / len(sampled_durations)
            fps = spec["fps"] or max(1, int(round(1000 / avg_ms)))
            frame_dur_ms = int(round(1000 / fps))
            save_animation_outputs(clean_frames, out_sheet, frames_dir, preview_gif, stem, fps=fps)
            shutil.copy2(src, RAW_INCOMING_DIR / src.name)

            status = "needs_manual_review" if all_flags else "canonical_approved"
            upsert_manifest_entry(manifest, {
                "asset_id": stem,
                "filename": f"assets/pixel-art/sprites/{stem}.png",
                "description": f"Canonical Mochi animation: {stem}",
                "native_dimensions": f"{32 * len(clean_frames)}x32",
                "frame_count": len(clean_frames),
                "frame_width": 32,
                "frame_height": 32,
                "anchor_position": {"x": 16, "y": 31},
                "fps": fps,
                "animation_duration_ms": frame_dur_ms * len(clean_frames),
                "loop_behavior": spec["loop"],
                "preview_gif": f"assets/pixel-art/previews/{stem}.gif",
                "frames_dir": f"assets/pixel-art/sprites/frames/{stem}/",
                "source_generation_method": "gemini-manual-gif (canonical Mochi)",
                "raw_gif_frames": len(raw_frames),
                "distinct_frames": distinct_clean,
                "production_status": status,
                "review_flags": all_flags,
            })

            # Sync state_mappings for Codex 13-state engine
            state_key = stem[len("cat-"):]
            if state_key in manifest.setdefault("state_mappings", {}):
                manifest["state_mappings"][state_key].update({
                    "asset_id": stem,
                    "status": status,
                    "frame_count": len(clean_frames),
                    "fps": fps,
                    "frame_duration_ms": frame_dur_ms,
                    "loop": spec["loop"],
                })

            print(
                f"[OK] {src.name} ({sig}, {len(raw_frames)} raw -> {len(clean_frames)} prod frames, "
                f"{distinct_clean} distinct, {fps} FPS) -> {out_sheet.relative_to(REPO_ROOT)} [status={status}]"
            )
            if all_flags:
                for fl in all_flags:
                    print(f"     ! FLAG: {fl}")
            approved += 1

        elif stem.startswith("envanim-") and sig == "GIF":
            clean_name = stem[len("envanim-"):]
            out_sheet = ART_ROOT / "environments" / "animations" / f"{clean_name}.png"
            frames_dir = ART_ROOT / "environments" / "animations" / "frames" / clean_name
            preview_gif = ART_ROOT / "previews" / f"envanim-{clean_name}.gif"
            if out_sheet.exists() and not allow_replace:
                print(f"[SKIP] {out_sheet.name} already exists (pass --replace {stem} for scoped replacement)")
                continue
            raw_frames, durations = extract_gif_frames(src)
            distinct_raw = count_distinct_frames(raw_frames)
            if len(raw_frames) <= 1 or distinct_raw <= 1:
                print(f"[REJECT] {src.name}: static image disguised as GIF ({len(raw_frames)} frames, {distinct_raw} distinct)")
                rejected += 1
                continue
            want_n = target_frames or min(len(raw_frames), 6)
            sampled_frames, sampled_durations = subsample_frames(raw_frames, durations, want_n)
            clean_frames = [
                fit_sprite_to_canvas(remove_solid_background(f), 32, 32, anchor="center", margin_bottom=0)
                for f in sampled_frames
            ]
            fps = max(1, int(round(1000 / (sum(sampled_durations) / len(sampled_durations)))))
            if out_sheet.exists() and allow_replace:
                archive_legacy_asset(stem, out_sheet, frames_dir, preview_gif)
            save_animation_outputs(clean_frames, out_sheet, frames_dir, preview_gif, clean_name, fps=fps)
            shutil.copy2(src, RAW_INCOMING_DIR / src.name)
            upsert_manifest_entry(manifest, {
                "asset_id": f"envanim-{clean_name}",
                "filename": f"assets/pixel-art/environments/animations/{clean_name}.png",
                "description": f"Environmental animation layer: {clean_name}",
                "native_dimensions": f"{32 * len(clean_frames)}x32",
                "frame_count": len(clean_frames),
                "frame_width": 32,
                "frame_height": 32,
                "anchor_position": {"x": 16, "y": 16},
                "fps": fps,
                "animation_duration_ms": int(round(1000 * len(clean_frames) / fps)),
                "loop_behavior": "loop",
                "source_generation_method": "gemini-manual-gif",
                "production_status": "production_ready",
            })
            print(f"[OK] {src.name} ({sig}, {len(clean_frames)} frames, {fps} FPS) -> {out_sheet.relative_to(REPO_ROOT)}")
            approved += 1

        elif stem.startswith("env-"):
            clean_name = stem[len("env-"):]
            out_path = ART_ROOT / "environments" / f"{clean_name}.png"
            if out_path.exists() and not allow_replace:
                print(f"[SKIP] {out_path.name} already exists (pass --replace {stem} for scoped replacement)")
                continue
            img = Image.open(src).convert("RGB")
            target_r = 320 / 180
            cur_r = img.width / img.height
            if abs(cur_r - target_r) > 0.01:
                if cur_r > target_r:
                    nw = int(round(img.height * target_r))
                    x0 = (img.width - nw) // 2
                    img = img.crop((x0, 0, x0 + nw, img.height))
                else:
                    nh = int(round(img.width / target_r))
                    y0 = (img.height - nh) // 2
                    img = img.crop((0, y0, img.width, y0 + nh))
            small = img.resize((320, 180), Image.Resampling.NEAREST)
            q = quantize_to_palette(small.convert("RGBA")).convert("RGB")
            out_path.parent.mkdir(parents=True, exist_ok=True)
            q.save(out_path, "PNG")
            shutil.copy2(src, RAW_INCOMING_DIR / src.name)
            upsert_manifest_entry(manifest, {
                "asset_id": f"env-{clean_name}",
                "filename": f"assets/pixel-art/environments/{clean_name}.png",
                "description": f"Environment background: {clean_name}",
                "native_dimensions": "320x180",
                "frame_count": 1,
                "frame_width": 320,
                "frame_height": 180,
                "anchor_position": {"x": 0, "y": 0},
                "animation_duration_ms": 0,
                "loop_behavior": "none",
                "source_generation_method": "gemini-manual-image",
                "production_status": "production_ready",
            })
            print(f"[OK] {src.name} ({sig}) -> {out_path.relative_to(REPO_ROOT)} (320x180)")
            approved += 1

        elif stem.startswith(("item-", "ach-", "faction-", "cosmetic-")):
            prefix, clean_name = stem.split("-", 1)
            folder_map = {
                "item": ("items", 16, 16),
                "ach": ("achievements", 32, 32),
                "faction": ("factions", 32, 32),
                "cosmetic": ("cosmetics/wearables", 32, 32),
            }
            sub, tw, th = folder_map[prefix]
            out_path = ART_ROOT / sub / f"{clean_name}.png"
            if out_path.exists() and not allow_replace:
                print(f"[SKIP] {out_path.name} already exists (pass --replace {stem} for scoped replacement)")
                continue
            raw = Image.open(src).convert("RGBA")
            clean = remove_solid_background(raw)
            final = fit_sprite_to_canvas(clean, tw, th, anchor="center", margin_bottom=0, max_content_w=tw - 2, max_content_h=th - 2)
            out_path.parent.mkdir(parents=True, exist_ok=True)
            final.save(out_path, "PNG")
            shutil.copy2(src, RAW_INCOMING_DIR / src.name)
            upsert_manifest_entry(manifest, {
                "asset_id": stem,
                "filename": f"assets/pixel-art/{sub}/{clean_name}.png",
                "description": f"Imported {prefix} icon: {clean_name}",
                "native_dimensions": f"{tw}x{th}",
                "frame_count": 1,
                "frame_width": tw,
                "frame_height": th,
                "anchor_position": {"x": tw // 2, "y": th // 2},
                "animation_duration_ms": 0,
                "loop_behavior": "none",
                "source_generation_method": "gemini-manual-image",
                "production_status": "production_ready",
            })
            print(f"[OK] {src.name} ({sig}) -> {out_path.relative_to(REPO_ROOT)} ({tw}x{th})")
            approved += 1
        else:
            print(f"[SKIP] Unrecognized prefix/format for {src.name} (sig={sig}; expected cat-*.gif, envanim-*.gif, env-*, item-*, ach-*, faction-*, cosmetic-*)")

    MANIFEST_PATH.write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
    print(f"\nImport complete. Approved: {approved}, Rejected: {rejected}. Manifest updated: {MANIFEST_PATH.relative_to(REPO_ROOT)}")
    return 0 if rejected == 0 else 1


def main() -> int:
    parser = argparse.ArgumentParser(description="TokenCat pixel-art & GIF-first asset pipeline")
    sub = parser.add_subparsers(dest="cmd", required=True)
    p_imp = sub.add_parser("import", help="Import assets from assets/pixel-art/incoming/")
    p_imp.add_argument(
        "--replace",
        action="append",
        default=[],
        help="Scoped replacement of a specific asset ID (e.g. --replace cat-idle); archives previous version first",
    )
    p_imp.add_argument("--frames", type=int, default=None, help="Override target frame count for GIFs")
    sub.add_parser("validate", help="Validate all assets listed in manifest.json")
    p_lay = sub.add_parser("layer", help="Composite modular cosmetic layers onto a base sprite or sheet")
    p_lay.add_argument("base", type=Path, help="Base 32x32 sprite or horizontal sprite sheet")
    p_lay.add_argument("overlays", type=Path, nargs="+", help="One or more 32x32 wearable overlay PNGs")
    p_lay.add_argument("--out", type=Path, required=True, help="Output composited PNG path")
    args = parser.parse_args()

    if args.cmd == "import":
        return import_incoming(replace_ids=set(args.replace), target_frames=args.frames)
    elif args.cmd == "layer":
        out_p = composite_cosmetic_layers(args.base, args.overlays, args.out)
        print(f"[OK] Composited {len(args.overlays)} layer(s) onto {args.base.name} -> {out_p}")
        return 0
    elif args.cmd == "validate":
        manifest = load_manifest()
        ok_count = 0
        fail_count = 0
        for a in manifest.get("assets", []):
            p = REPO_ROOT / a["filename"]
            if not p.exists():
                print(f"[FAIL] Missing: {a['filename']}")
                fail_count += 1
                continue
            im = Image.open(p)
            exp = a["native_dimensions"]
            got = f"{im.width}x{im.height}"
            if got != exp:
                print(f"[FAIL] {a['asset_id']}: expected {exp}, got {got}")
                fail_count += 1
            else:
                print(f"[PASS] {a['asset_id']}: {got}")
                ok_count += 1
        print(f"\nValidation summary: {ok_count} passed, {fail_count} failed")
        return 0 if fail_count == 0 else 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
