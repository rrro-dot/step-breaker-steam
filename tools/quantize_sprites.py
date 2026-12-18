#!/usr/bin/env python3
"""quantize_sprites.py — palette_master_32.json 마스터 팔레트 양자화 + 커밋 게이트.

ART_RULES Layer 2 v1 (2026-12-18): CELL_SIZE=64, 출력은 64의 배수,
마젠타 프린지/반투명/셀 크기 게이트. 키 컬러 4색 확정 전에는
palette_master_32.json의 colors가 비어 있어 양자화가 중단된다(임의 확정 금지).

사용법: python tools/quantize_sprites.py staged_assets/hero_idle_cells.png -o assets/sprites/hero_idle.png
        python tools/quantize_sprites.py --check assets/sprites/hero_idle.png
"""
import argparse
import json
import sys
from pathlib import Path
from PIL import Image

CELL_SIZE = 64
ROOT = Path(__file__).resolve().parent.parent
DEFAULT_PALETTE = ROOT / "tools" / "palette_master_32.json"


def load_palette(path: Path):
    data = json.loads(path.read_text(encoding="utf-8"))
    colors = []
    for hx in data.get("colors", []):
        if hx:
            hx = hx.lstrip("#")
            colors.append(tuple(int(hx[i:i + 2], 16) for i in (0, 2, 4)))
    return colors


def gate(img: Image.Image, cell: int = CELL_SIZE) -> list:
    """커밋 게이트 위반 목록 반환 (빈 목록 = 통과)."""
    problems = []
    if img.width % cell or img.height % cell:
        problems.append(f"크기 {img.width}x{img.height}가 셀 {cell}의 배수가 아님")
    rgba = img.convert("RGBA")
    semi = fringe = 0
    for r, g, b, a in rgba.getdata():
        if 0 < a < 255:
            semi += 1
        if a > 0 and r > 200 and g < 80 and b > 200:
            fringe += 1
    if semi:
        problems.append(f"반투명 픽셀 {semi}개 (알파 이진화 필요)")
    if fringe:
        problems.append(f"마젠타 프린지 픽셀 {fringe}개")
    return problems


def quantize(img: Image.Image, palette) -> Image.Image:
    if not palette:
        raise ValueError("palette_master_32.json colors가 비어 있습니다 — 키 컬러 4색 확정 후 채울 것 (TODO)")
    rgba = img.convert("RGBA")
    out = []
    for r, g, b, a in rgba.getdata():
        if a < 128 or (r > 200 and g < 80 and b > 200):
            out.append((0, 0, 0, 0))
        else:
            c = min(palette, key=lambda p: (r - p[0]) ** 2 + (g - p[1]) ** 2 + (b - p[2]) ** 2)
            out.append((c[0], c[1], c[2], 255))
    rgba.putdata(out)
    return rgba


def main() -> int:
    p = argparse.ArgumentParser(description="마스터 팔레트 양자화 + 커밋 게이트 (CELL_SIZE=64)")
    p.add_argument("inputs", nargs="+", type=Path, help="입력 PNG")
    p.add_argument("-o", "--output", type=Path, help="출력 PNG (입력 1개일 때)")
    p.add_argument("--out-dir", type=Path, help="출력 폴더 (입력 여러 개)")
    p.add_argument("--palette", type=Path, default=DEFAULT_PALETTE)
    p.add_argument("--cell", type=int, default=CELL_SIZE, help="셀 크기 (기본 64, 소품·타일 32)")
    p.add_argument("--check", action="store_true", help="양자화 없이 게이트 검사만")
    a = p.parse_args()
    palette = [] if a.check else load_palette(a.palette)
    failed = False
    for src in a.inputs:
        img = Image.open(src)
        if not a.check:
            img = quantize(img, palette)
        problems = gate(img, a.cell)
        if problems:
            failed = True
            print(f"FAIL {src}: " + "; ".join(problems), file=sys.stderr)
            continue
        if a.check:
            print(f"OK {src} ({img.width}x{img.height})")
            continue
        dst = a.output if (a.output and len(a.inputs) == 1) else (a.out_dir or src.parent) / src.name
        dst.parent.mkdir(parents=True, exist_ok=True)
        img.save(dst)
        print(f"{dst} ({img.width}x{img.height})")
    return 1 if failed else 0


if __name__ == "__main__":
    raise SystemExit(main())
