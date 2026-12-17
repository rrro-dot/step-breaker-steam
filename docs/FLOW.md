# 씬 상태 머신 & 오답 복귀 규칙

구현: `src/steam/flow.js` (+ `flow.css`, 저장 계층 `src/steam/save.js`).
엔진(`game.js`/`boss.js`)은 테마명 없이 중립 이벤트만 주고받는다.

## 상태 전이

| 상태 | 진입 | 다음 |
|---|---|---|
| `TITLE_MENU` | 부팅, 일시정지 메뉴/에필로그에서 타이틀 | 스토리 시작 → `STORY_INTRO`(첫 시작) 또는 이어하기 `STAGE_CLIMB`, 스테이지 선택/갤러리/설정(같은 오버레이), 무한 모드 → `STAGE_CLIMB`(해금 시) |
| `STORY_INTRO` | 진행도 없는 첫 스토리 시작 | 2~3컷, SKIP/다음 → 1F `STAGE_CLIMB` |
| `STAGE_CLIMB` | 스테이지 시작/재시작, 보상 상점 종료 | 목표 층 도달 → `BOSS_INTRO`. 1F는 조작 말풍선 튜토리얼. ESC 일시정지 메뉴 |
| `BOSS_INTRO` | `steam:boss-intro` (엔진 컷인) | 도발 말풍선(데이터 있을 때만) → `BOSS_FIGHT` |
| `BOSS_FIGHT` | `steam:boss-fight` | 격파 → 대사 있으면 `VICTORY_TALK`, 없으면 `GOOD_END`(상점 직행) |
| `VICTORY_TALK` | `steam:boss-cleared` claim 또는 [대화창 직행] | 정답 → `GOOD_END`, 오답 → `BAD_END` |
| `BAD_END` | 오답 (분노 표정 + `knockbackMult` 튕김 사망) | 낙하 종료/즉시 재시작 시 도감 기록 → 같은 스테이지 0F `STAGE_CLIMB` |
| `GOOD_END` | 정답/대사 없는 격파 (합류 배너 + 클리어 저장) | 보상 상점 종료 → 다음 스테이지 `STAGE_CLIMB`, 9F는 `EPILOGUE`. 직행 정답은 상점 없이 다음 스테이지 |
| `EPILOGUE` | 9F 클리어 후 상점 종료 | 단체 엔딩 CG(플레이스홀더) + `infiniteUnlocked` 저장 → 무한 모드/타이틀 |

현재 상태는 `#stage[data-flow-state]`에도 반영된다.

## 오답 복귀 & 스킵 안전장치

- `VICTORY_TALK` 최초 진입 순간 `reachedDialogue[stageId] = true` 저장
  (`steam:dialogue-opened` 수신 시점).
- `BAD_END` 종료 시 `badEndingsUnlocked`에 `bad_1f_rabi` 형식으로 기록.
  낙하를 건너뛰고 즉시 재시작해도 기록된다.
- 재도전은 항상 현재 스테이지 0F부터 (`steam:start-stage`).
  등반 사망도 마찬가지: DYING/GAMEOVER 중 `Space`/`Enter`/`R` 또는
  재시작 버튼이 현재 스테이지 0F로 즉시 재시작한다.
- `reachedDialogue`인 스테이지는 등반 중 화면 구석과 ESC 일시정지 메뉴에
  **[대화창 직행]** 버튼이 활성화된다. 직행 대화도 Esc 회피 불가,
  정답 시 상점 없이 다음 스테이지, 오답 시 동일하게 `BAD_END`.
- `assistAfterFails` 연속 실패 시 [어시스트: 보스 직행]은 기존 HUD 구현 유지.

## 진행도 저장

`localStorage` 키 `sb_steam_save_v1` (`src/steam/save.js` 어댑터 경유 —
Electron 파일 세이브로 교체할 때 어댑터만 바꾸면 된다):

```json
{ "highestClearedStage": 0, "reachedDialogue": {},
  "badEndingsUnlocked": [], "infiniteUnlocked": false }
```

스테이지 선택은 `highestClearedStage + 1`까지 해금, 무한 모드는
`infiniteUnlocked`일 때만 (`?dev=1` 개발 우회). 언어는 `?lang=ko|zh-CN|en`.

## 데이터

- 인트로 컷·보스 도발·에필로그 문구: `src/themes/royal_tower/flowText.json`
  (+ JS 미러). `bossIntro`는 `dialogueId` 기준, 없으면 도발 스킵.
- 갤러리·설정은 골격만: 해금 CG/배드엔딩 목록, 언어/음량/사운드 토글.
