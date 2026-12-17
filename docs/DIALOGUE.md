# 보스 대화 + 2지선다 레이어

스팀판 차별점인 "보스 격파 → 짧은 대화 → 2지선다 → 오답 시 코믹 튕김 / 정답 시 CG 해금·동료 합류" 루프의 DOM 레이어.

## 구성
- `src/steam/dialogue.js` — 오버레이 로직. 테마명을 모른다. `initSteamDialogue({stageData, stageIndex, locale, companionSlot, knockbackMult})` (`stageIndex` 기본 0)
- `src/steam/dialogue.css` — 오버레이 스타일 (CENTERED_WINGS 셸과 분리)
- `src/themes/royal_tower/dialogues.stage1.json` — 1F 라비 대사 원본 (ko/zh-CN/en, 단서·정답 조건 포함). 대사 문구는 가안
- `src/steam/data/stages.json` — 스테이지 데이터 단일 소스 (1~9F 보스/존/`targetFloors`/난이도/기믹/BPM/`knockbackMult`). `src/steam/data/stages.js`는 생성된 JS 미러+파생 헬퍼이며, 엔진에는 중립 배열 `window.__STEAM_STAGE_TARGETS__`/`__STEAM_STAGE_PARAMS__`만 전달
- `src/steam/hud.js` — 좌측 윙 스테이지 HUD·탑 진행도·BPM 바운스·캐릭터 아트 폴백
- `src/themes/royal_tower/dialogues.stage1.js` — 위 JSON의 JS 미러. `file://`·패키징 빌드에서 로컬 JSON `fetch()`가 막힐 수 있어 모듈로 임포트한다. JSON을 고치면 이 파일도 다시 생성할 것
- `steam.html` — CSS 링크 + 모듈 초기화만 추가. `?lang=zh-CN` / `?lang=en`으로 언어 전환 (기본 ko)

## 동작
스토리 보스를 격파하면(아웃트로 종료 시점) 대화가 자동으로 열린다. 대사 4줄(우측 윙 보스 표정 전환) → 2지선다 →
오답: 화난 표정 + 주인공이 우측 윙까지 튕김 + "탈락!" 스탬프, 확인 시 `steam:wrong-choice` 이벤트로 엔진의 기존 코믹 튕김 사망(`triggerGameOver` knockback) 실행 /
정답: 호감 표정 + CG 해금 토스트 + 우측 윙 동료 슬롯 채움, 확인 시 보류됐던 보스 격파 보상 상점이 열린다.
시간 100%·골드 보상은 격파 시점에 기존대로 지급되고, 상점만 대화 결과까지 보류된다.
대화 중 게임은 기존 `#btnPause`로 일시정지되고, 닫으면 재개된다(원래 일시정지 상태였으면 건드리지 않는다).
키: 클릭/Enter/Space 다음, 선택지는 ↑↓·W/S 이동 + Enter/Space 확정 (1·2·마우스 클릭/호버도 가능).
자동 오픈된 대화는 Esc로 닫을 수 없다(대사·선택지·결과 화면 모두 확인 입력으로만 진행).
상단 버튼 / `T` 키 수동 트리거는 개발용으로 남아 있다. 수동 대화는 Esc로 닫을 수 있고, 정답을 골라도 보상 상점은 열리지 않는다.

## 코어 연동
core에는 테마명을 넣지 않는다. 보스 승리 아웃트로가 끝나면 boss.js가 game.js의 중립 헬퍼
`steamOnBossCleared()`를 호출하고, 헬퍼는 취소 가능한 중립 이벤트를 던진다:

```js
window.dispatchEvent(new CustomEvent('steam:boss-cleared',
  { cancelable: true, detail: { stageIndex, floor } })); // stageIndex: 격파된 스테이지 0-based
```

대화 레이어는 자기 `stageIndex`와 일치할 때만 열고 `preventDefault()`로 "처리함"을 알린다.
처리되면 엔진은 상태를 `PLAYING`으로 두고(대화가 `#btnPause`로 일시정지) 보상 상점을 보류한다.
처리되지 않으면(대사 데이터가 아직 없는 2~9F, 대화 레이어 없음) 기존대로 즉시 보상 상점이 열린다 — 소프트락 없음.
격파 판정 가드: 보스전 시작 시점에 이미 다음 스테이지로 전진해 있으므로 격파 스테이지 = `steamStageIdx - 1`이고,
`S.floor`가 그 스테이지의 누적 목표 층수와 일치할 때만 이벤트를 던진다. 그래서 개발용 보스 테스트 버튼으로 시작한
보스전과 무한 모드(9F 이후 100F 주기) 격파에서는 자동 대화가 열리지 않고, assist 보스 직행 점프로 시작한
보스전은 정상 동작한다. 보스 도주(ESCAPE)는 기존 흐름 그대로 대화 없이 등반 재개.

닫힐 때는 `steam:dialogue-closed` (`{bossId, stageIndex, correct}`)가 발생한다. 보류 중인 보상 상점이 있으면
game.js가 이를 받아 정답일 때만 상점을 열고, 오답이면 보류만 해제한다. 이어서 발생하는
`steam:wrong-choice` (`{bossId, reason, knockbackMult}`)를 game.js가 받아 기존 튕김 사망 물리를 실행한다
(상태가 `PLAYING`이라 가드를 통과한다). 수동 트리거 대화는 보류 상태가 아니므로 상점을 열지 않는다.
층수 변화는 game.js가 `steam:floor-changed` (`{floor, nextBossFloor, stageIndex}`)로 방송해 좌측 윙 HUD가 구독한다.
보스 등장 층수는 스테이지 `targetFloors` 누적값(35, 85, 145, …, 665)을 따르고, 마지막 스테이지
이후와 무한 모드에서는 기존 100F 주기로 돌아간다.

## 한계
- 테마는 왕실 탑으로 확정. 대사 문구와 2F~8F 보스 이름은 플레이스홀더, 캐릭터 일러스트는 미납품이라 실루엣 플레이스홀더가 뜬다 (`assets/steam_waifu/prince_smug.png`, `1f_rabi_idle.png` 등 stages.json의 보스 에셋 경로에 넣으면 자동 교체).
- 단서(`clues`, `requiresClue`)는 데이터에만 있고, 등반 중 단서 획득·선택지 잠금은 아직 구현하지 않았다.
- 스테이지 2~9 대사 데이터와 동료 패시브는 미구현. 그래서 2~9F 격파 시에는 자동 대화 없이 보상 상점으로 바로 간다. 대화 레이어는 스테이지 하나만 들고 있어, 대사 추가 시 스테이지별 레이어 교체/다중 초기화가 필요하다. 보스전 내부 연출(게이트 계단 등)은 아직 100F 주기 기준이라 스토리 보스 층수(35F 등)에서는 예고 연출이 어긋날 수 있다.
