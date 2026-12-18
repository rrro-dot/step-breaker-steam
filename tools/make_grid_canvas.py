#!/usr/bin/env python3
"""격자 캔버스 생성 — 제미니 Raw 생성 시 첨부하는 1칸=1픽셀 체커보드.

사용법: python tools/make_grid_canvas.py --frames 4 -o raw_assets/grid_64x64_4f.png
"""
import argparse
from pathlib import Path
from PIL import Image

CELL_SIZE = 64
FOOT_Y = 60
LIGHT, DARK = 232, 214
CYAN = (0, 200, 220)


def main() -> int:
    p = argparse.ArgumentParser(description="64x64 셀 격자 캔버스(체커보드) PNG 생성")
    p.add_argument("--cell", type=int, default=CELL_SIZE, help="셀 한 변 픽셀 수 (기본 64)")
    p.add_argument("--frames", type=int, default=4, help="가로 프레임 수 (기본 4)")
    p.add_argument("--scale", type=int, default=8, help="픽셀 1칸의 출력 배율 (기본 8)")
    p.add_argument("--no-guides", action="store_true", help="발 기준선/프레임 경계선 생략")
    p.add_argument("-o", "--output", type=Path, required=True, help="출력 PNG 경로")
    a = p.parse_args()
    if a.cell <= 0 or a.frames <= 0 or a.scale <= 0:
        p.error("--cell/--frames/--scale 은 양수여야 합니다")
    w, h = a.cell * a.frames, a.cell
    img = Image.new("RGB", (w * a.scale, h * a.scale))
    px = img.load()
    for y in range(h):
        for x in range(w):
            v = LIGHT if (x + y) % 2 == 0 else DARK
            for dy in range(a.scale):
                for dx in range(a.scale):
                    px[x * a.scale + dx, y * a.scale + dy] = (v, v, v)
    if not a.no_guides:
        # 발 기준선 y=60 (시안 점선, 셀 행 기준)
        gy = min(FOOT_Y, a.cell - 1) * a.scale
        for x in range(w):
            if x % 4 < 2:
                for dy in range(max(1, a.scale // 4)):
                    for dx in range(a.scale):
                        px[x * a.scale + dx, gy + dy] = CYAN
        # 프레임 경계선 (cell칸마다)
        for f in range(1, a.frames):
            bx = f * a.cell * a.scale
            for y in range(h * a.scale):
                for dx in range(max(1, a.scale // 4)):
                    if bx + dx < w * a.scale:
                        px[bx + dx, y] = CYAN
    a.output.parent.mkdir(parents=True, exist_ok=True)
    img.save(a.output)
    print(f"{a.output} ({img.width}x{img.height}, cell={a.cell} frames={a.frames} scale={a.scale})")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
