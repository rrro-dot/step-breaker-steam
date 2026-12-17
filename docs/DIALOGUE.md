# 보스 대화 + 2지선다 레이어

스팀판 차별점인 "보스 격파 → 짧은 대화 → 2지선다 → 오답 시 코믹 튕김 / 정답 시 CG 해금·동료 합류" 루프의 DOM 레이어.

## 구성
- `src/steam/dialogue.js` — 오버레이 로직. 테마명을 모른다. `initSteamDialogue({stageData, locale, companionSlot})`
- `src/steam/dialogue.css` — 오버레이 스타일 (CENTERED_WINGS 셸과 분리)
- `src/themes/steam_waifu/dialogues.stage1.json` — 대사 원본 (ko/zh-CN/en, 단서·정답 조건 포함). **테마 미확정 가안**
- `src/themes/steam_waifu/dialogues.stage1.js` — 위 JSON의 JS 미러. `file://`·패키징 빌드에서 로컬 JSON `fetch()`가 막힐 수 있어 모듈로 임포트한다. JSON을 고치면 이 파일도 다시 생성할 것
- `steam.html` — CSS 링크 + 모듈 초기화만 추가. `?lang=zh-CN` / `?lang=en`으로 언어 전환 (기본 ko)

## 동작
대사 4줄(좌측 윙 보스 표정 전환) → 2지선다 → 오답: 화난 표정 + 주인공이 우측 윙까지 튕김 + "탈락!" 스탬프 후 재도전 /
정답: 호감 표정 + CG 해금 토스트 + 우측 윙 동료 슬롯 채움. 대화 중 게임은 기존 `#btnPause`로 일시정지되고, 닫으면 재개된다
(원래 일시정지 상태였으면 건드리지 않는다). 키: 클릭/Enter/Space 다음, 1·2 선택, Esc 닫기.

## 코어 연동 (다음 단계)
core에는 테마명을 넣지 않는다. 보스 격파 시 중립 이벤트만 던지면 이 레이어가 열린다:

```js
window.dispatchEvent(new CustomEvent('steam:boss-cleared', { detail: { stage: 1 } }));
```

닫힐 때는 `steam:dialogue-closed` (`{bossId, correct}`)가 발생하므로, 스테이지 진행·갤러리 해금은 이 이벤트를 받아 처리하면 된다.
현재는 격파 연동이 없어 우상단 버튼 / `T` 키 수동 트리거로 연다.

## 한계
- 테마·대사·보스 일러스트는 플레이스홀더 가안. 확정 후 `src/themes/` 데이터만 교체하면 된다.
- 단서(`clues`, `requiresClue`)는 데이터에만 있고, 등반 중 단서 획득·선택지 잠금은 아직 구현하지 않았다.
- 스테이지 2~5 데이터와 동료 패시브는 미구현.
