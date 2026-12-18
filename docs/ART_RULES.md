# ART_RULES.md — 스텝 브레이커 스팀판

> Layer 2 보완안 v1 (2026-12-18 확정). 이전 도트 규격서(v0)와 세로
> 360×640 / 360×540 크롭 정책, 96×96 셀은 모두 폐기한다.

## Section 1 · Layer 1

제미니 방 ART_RULES.md Section 1~2가 원본. 이 저장소에서는 아직 옮기지 않았다.

### 글로벌 키 컬러 — C안 (Dark Fantasy Purple), 2026-12-18 확정

> A안(Royal Crimson: `#16121C` / `#D92B3A` / `#F2C94C` / `#F5EFE6`)은
> 폐기한다. 헬테이커 느낌이 강해 C안으로 전면 변경했다.

#### GLOBAL COLOR IDENTITY

| 색상 | 이름 | 역할 |
|---|---|---|
| `#181326` | Obsidian Dark | 외곽선·어둠·그림자 |
| `#8C3BFF` | Royal Purple | 핵심 복식·마법·귀족 정체성 |
| `#FF4D6D` | Ruby Magenta | 포인트·피버·눈동자·핵심 리액션 |
| `#F2E9E4` | Cream Ivory | 하이라이트·머리카락·텍스트 |

- Master Pixel Palette는 `tools/palette_master_32.json`으로 고정한다.
  모든 도트 에셋은 이 팔레트 기준으로 양자화한다.

- 도트 생성 프롬프트에는 위 4색을 그대로 명시한다.
- 마스터 팔레트 전체는 `tools/palette_master_32.json`의 `colors`에
  저장한다(키 컬러 4색은 `key_colors`에도 기록).
- 주의: 현재 `colors`는 이름과 달리 **33색**이다(ruby_magenta 그룹이
  5색). 임의로 빼지 않았으니 32색으로 줄일지 결정이 필요하다.

## Section 3 · Layer 2 (도트 플레이필드) — 2026-12-18 확정

### 3.1 렌더링 규격

- 논리 해상도 **가로 640×360 고정**, 정수 배율만 허용
  (720p ×2 · 1080p ×3 · 1440p ×4 · 4K ×6), 남는 공간은 레터박스
- `image-rendering: pixelated`, `ctx.imageSmoothingEnabled = false`
- 스프라이트 위치는 매 프레임 정수 좌표로 반올림 (`Math.round`)
- 캐릭터 셀 **64×64**, 발 기준점 **(32, 60)** — 아래 4px는 그림자·여유
- 몸 높이 48px 안팎, 공격 시 팔·무기는 셀 안 좌우 여백으로 뻗음
- 소품·타일 기준 **32×32**
- 1px 외곽선, 안티앨리어싱 금지, 음영 2단계, 광원 왼쪽 위

### 3.2 생성 → 정리 공정 (4-Step)

1. **Raw 생성 (제미니 방)**: 격자 캔버스(`tools/make_grid_canvas.py`,
   한 칸 = 도트 1픽셀 체커보드) 첨부 필수. 배경 `#FF00FF`, 바닥 그림자
   금지, 프롬프트에 키 컬러 4색 명시, 동작 시트는 가로 한 줄·프레임 수
   명시. 결과는 `raw_assets/`에만 저장.
2. **격자 복원 (proper-pixel-art)**: `pip install proper-pixel-art`,
   `ppa raw_assets/<name>.png -o staged_assets/<name>_1x.png -t`.
   색 수 옵션(`-c`)은 쓰지 않는다 — 팔레트는 Step 4에서 맞춘다.
3. **셀 정렬 (`tools/slice_motion_sheet.py`)**: `CELL_SIZE = 64`,
   발 기준점 (32, 60). `integer_downscale` 없음(Step 2가 담당),
   바닥 강제 부착 없음(점프·계단 오르기 높이 보존), 발 기준점은
   첫 프레임(대기 자세)에서 1회 계산해 전 프레임에 같은 `(dx, dy)` 적용,
   셀 경계 초과 시 클램프하지 않고 `ValueError`로 중단.
   마젠타 제거 → 알파 이진화 순서 유지.
4. **마스터 팔레트 락 + 커밋 게이트 (`tools/quantize_sprites.py`)**:
   `tools/palette_master_32.json` 기준 양자화. 키 컬러 4색은 C안
   (Dark Fantasy Purple)으로 확정됐다(Section 1 참조). `colors`는
   현재 33색이다.

### 3.3 우선순위

1순위 ART_RULES.md → 2순위 로컬 스크립트(ppa → slice → quantize) →
3순위 생성 AI 결과.

### 3.4 커밋 게이트 체크리스트

- [ ] 셀 64×64 (소품·타일 32×32) 배수 크기
- [ ] 마젠타 프린지 0px, 반투명 픽셀 0px
- [ ] 마스터 팔레트 외 색상 0%
- [ ] **같은 시트 안에서 대기 프레임 기준 발 위치 차이 0px**

## Section 4~5 · Layer 3 (자리 표시)

제미니 방 ART_RULES.md가 원본. Layer 1·3 규칙은 이 보완안으로 바꾸지 않는다.
