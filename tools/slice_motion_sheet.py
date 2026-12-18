#!/usr/bin/env python3
"""slice_motion_sheet.py — ppa 복원본(1배율) 가로 모션 스트립을 64x64 셀로 정렬.

ART_RULES Layer 2 v1 (2026-12-18):
  * CELL_SIZE=64, 발 기준점 (32, 60)
  * integer_downscale 없음 (proper-pixel-art가 1배율 복원 담당)
  * 바닥 강제 부착 없음 (점프·계단 오르기 높이 보존)
  * 발 기준점은 첫 프레임(대기 자세)에서 1회 계산, 전 프레임 동일 (dx, dy) 적용
  * 셀 경계 초과 시 클램프하지 않고 ValueError로 중단
  * 마젠타(#FF00FF) 제거 → 알파 이진화 순서 유지

사용법: python tools/slice_motion_sheet.py staged_assets/hero_idle_1x.png --frames 4 -o staged_assets/hero_idle_cells.png
"""
import argparse
from pathlib import Path
from PIL import Image

CELL_SIZE = 64
FOOT_ANCHOR = (32, 60)  # (x, y) — 발 중심 x, 발바닥 행 y
MAGENTA = (255, 0, 255)


def clean(img: Image.Image, tol: int = 60) -> Image.Image:
    """마젠타 제거 후 알파 이진화."""
    rgba = img.convert("RGBA")
    out = []
    for r, g, b, a in rgba.getdata():
        if abs(r - 255) <= tol and g <= tol and abs(b - 255) <= tol:
            out.append((0, 0, 0, 0))
        elif a < 128:
            out.append((0, 0, 0, 0))
        else:
            out.append((r, g, b, 255))
    rgba.putdata(out)
    return rgba


def foot_point(frame: Image.Image):
    """불투명 픽셀 최하단 행의 중심 x와 그 행 y."""
    alpha = frame.getchannel("A")
    bbox = alpha.getbbox()
    if bbox is None:
        raise ValueError("첫 프레임이 비어 있어 발 기준점을 계산할 수 없습니다")
    bottom = bbox[3] - 1
    xs = [x for x in range(frame.width) if alpha.getpixel((x, bottom)) > 0]
    return (min(xs) + max(xs)) / 2, bottom


def slice_sheet(img: Image.Image, frames: int) -> Image.Image:
    if img.width % frames:
        raise ValueError(f"시트 폭 {img.width}가 프레임 수 {frames}로 나누어떨어지지 않습니다")
    fw = img.width // frames
    parts = [clean(img.crop((i * fw, 0, (i + 1) * fw, img.height))) for i in range(frames)]
    fx, fy = foot_point(parts[0])  # 첫 프레임에서만 1회 계산
    dx = round(FOOT_ANCHOR[0] - fx)
    dy = FOOT_ANCHOR[1] - fy
    out = Image.new("RGBA", (CELL_SIZE * frames, CELL_SIZE), (0, 0, 0, 0))
    for i, part in enumerate(parts):
        bbox = part.getchannel("A").getbbox()
        if bbox is None:
            continue
        x0, y0 = bbox[0] + dx, bbox[1] + dy
        x1, y1 = bbox[2] + dx, bbox[3] + dy
        if x0 < 0 or y0 < 0 or x1 > CELL_SIZE or y1 > CELL_SIZE:
            raise ValueError(
                f"프레임 {i}가 64x64 셀 경계를 넘칩니다: "
                f"({x0},{y0})-({x1},{y1}) — 클램프하지 않고 중단합니다")
        out.alpha_composite(part, (i * CELL_SIZE + dx, dy))
    return out


def main() -> int:
    p = argparse.ArgumentParser(description="모션 스트립을 64x64 셀(발 기준점 32,60)로 정렬")
    p.add_argument("input", type=Path, help="ppa 복원본 PNG (가로 스트립)")
    p.add_argument("--frames", type=int, required=True, help="프레임 수")
    p.add_argument("-o", "--output", type=Path, required=True, help="출력 PNG 경로")
    a = p.parse_args()
    out = slice_sheet(Image.open(a.input), a.frames)
    a.output.parent.mkdir(parents=True, exist_ok=True)
    out.save(a.output)
    print(f"{a.output} ({out.width}x{out.height})")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
