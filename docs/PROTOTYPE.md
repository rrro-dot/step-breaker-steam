> **폐기 표기 (2026-12-18)**: 이 문서의 세로 360×640 / CENTERED_WINGS 레이아웃은
> ART_RULES Layer 2 v1(가로 640×360, 64×64 셀)로 대체됐다. 아래는 기록용이다.

# 스팀판 CENTERED_WINGS 실게임 프로토타입 (비공개 검증용)

사용자 승인 레이아웃(1920×1080 기준 좌 656 / 중앙 608 / 우 656)에 실제 게임
(`repo/` main `b28c214`의 `src/*.js` + `assets/sprites` + `assets/fonts` 복사본)을
중앙 세로 플레이필드로 띄운 프로토타입. 테마(요괴 기숙사·미호 등)는 **미확정 가안
플레이스홀더**이며 확정 사항이 아니다. 푸시·PR·외부 공개 없음, 원본 `repo/` 무수정.

## 실행

```bash
cd prototype
python3 -m http.server 8765
# 브라우저에서 http://127.0.0.1:8765/steam.html (16:9 창 권장)
```

또는 `steam-prototype-single.html`(1.68 MiB) 하나만 열면 된다. JS 모듈(esbuild 번들)·
스프라이트(manifest 포함)·폰트를 전부 인라인해 외부 참조가 없다.

조작: `←`/`→` 또는 `A`/`D` 등반·공격, `Space` 번개 돌진, `Enter` 시작, `P` 일시정지.
터치 조작부·상단바·개발/밸런스 패널은 숨겼고(요구 DOM id는 유지), 사운드/광원/흑백
버튼만 우측 윙 하단으로 옮겼다.

## 패치 요약 (복사본에만 적용, 총 1파일 1줄)

`src/game.js` `syncViewport()` (2548행) 한 줄:

```diff
-  const mode = detectViewportMode(winW, winH, _viewportModeInit ? VIEW.mode : null);
+  const mode = (typeof window !== 'undefined' && window.__STEAM_CENTERED_WINGS__) ? 'mobile' : detectViewportMode(winW, winH, _viewportModeInit ? VIEW.mode : null); // STEAM PROTOTYPE PATCH (1 line): ...
```

`steam.html`이 모듈 로드 전에 `window.__STEAM_CENTERED_WINGS__ = true`를 세팅한다.
16:9 창에서도 세로(mobile) 모드가 강제되고, 중앙 열 608×1080 비율 덕에 기존
`computeMobileLogicalSize`가 정확히 논리 **360×640**을 낸다(캔버스 버퍼 720×1280).
그 외 `src/` 파일은 원본과 바이트 동일(`diff -rq`로 확인, 차이는 game.js뿐).

## 검증 결과 (2026-12-17)

이 샌드박스에서는 실제 헤드리스 브라우저 스크린샷을 찍을 수 없었다:
번들 Chromium(`/opt/meta-chromium/chrome`)은 "Hatch WebGL domain policy is required"
로 기동이 막히고, 외부 브라우저 다운로드도 백그라운드 egress 제한으로 차단됐다.
그래서 `steam-prototype-1920x1080.png`는 **실제 브라우저 스크린샷이 아니라** 실제
스프라이트(배경·계단·히어로)를 쓴 레이아웃 합성 미리보기이며, 이미지 안에 그 사실을
표기했다. 중앙 세로 플레이필드와 좌우 윙 배치는 눈으로 확인했다.

대신 Node DOM/캔버스 스텁 하네스로 실제 게임 코드를 그대로 실행해 검증했다
(레이아웃 rect는 656/608/656 그리드 값으로 주입):

- 플래그 ON: `body.mode-mobile`, 캔버스 버퍼 720×1280(논리 360×640), 시작 오버레이 표시
- 시작 버튼 클릭 → 오버레이 숨김, `←`/`→`/`A`/`D`/`Space` 입력 + 수백 프레임 진행, 에러 없음
- 대조군 플래그 OFF: `body.mode-pc`, 논리 640×360 — 기존 문제(16:9에서 PC 모드) 재현 확인
- 단일 파일 번들도 같은 하네스로 동일 결과 확인
- `src/*.js` 전체 `node --check` 통과, 로컬 서버에서 steam.html·game.js·manifest·폰트 200 응답
- game.js 등이 요구하는 DOM id 55개 전부 셸에 존재(중복 없음)

남은 확인: 실제 브라우저에서의 픽셀 단위 렌더링·폰트·오디오·60fps 성능은
`steam-prototype-single.html`을 직접 열어 확인해야 한다.

## 남은 한계

- 좌우 윙은 정적 플레이스홀더 — 게임 상태(층수·콤보·단서·동료)와 연동되지 않음
- 보스 대화 + 2지선다, 오답 튕김, CG 해금 등 스팀판 레이어 미구현
- 보스 스탠딩은 목업 SVG 플레이스홀더, 테마 자체가 미확정
- 시작/상점/게임오버 오버레이는 기존 모바일판 문구·구성 그대로
- 다국어(ko/zh-CN/en), 스팀 패키징(Electron/Tauri 등), Steamworks 연동 없음
- 창 비율이 16:9가 아니면 스테이지가 레터박스로 축소됨(중앙 논리 해상도는 유지)
