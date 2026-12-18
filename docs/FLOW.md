# 씬 상태 머신 & 오답 복귀 규칙 (18스테이지)

구현: `src/steam/flow.js` (+ `flow.css`, 저장 계층 `src/steam/save.js`).
엔진(`game.js`/`boss.js`)은 테마명 없이 중립 이벤트만 주고받는다.
스테이지 데이터는 `src/steam/data/stages.json` 단일 소스: 9챕터 ×
전초전 `X-1`(prelude) + 보스전 `X-2`(boss) = 18스테이지 (`1-1`~`9-2`).

## 상태 전이

| 상태 | 진입 | 다음 |
|---|---|---|
| `TITLE_MENU` | 부팅, 일시정지 메뉴/에필로그에서 타이틀 | 스토리 시작 → `STORY_INTRO`(첫 시작) 또는 이어하기 `STAGE_CLIMB`, 스테이지 선택/갤러리/설정(같은 오버레이), 무한 모드 → `STAGE_CLIMB`(해금 시) |
| `STORY_INTRO` | 진행도 없는 첫 스토리 시작 | 2~3컷, SKIP/다음 → `1-1` `STAGE_CLIMB` |
| `STAGE_CLIMB` | 스테이지 시작/재시작 | prelude 목표 층 도달 → `PRELUDE_CLEAR`. boss 목표 층 도달 → `BOSS_INTRO`. `1-1`은 조작 말풍선 튜토리얼 + 번개 대시 잠금. ESC 일시정지 메뉴 |
| `PRELUDE_CLEAR` | prelude 목표 층 도달 (`steam:stage-cleared`) | 우측 윙 보스 1줄 도발(`taunt`) + 버튼/Enter/Space → `X-2` `STAGE_CLIMB` 즉시 시작 |
| `BOSS_INTRO` | `steam:boss-intro` (엔진 컷인) | 도발 말풍선(데이터 있을 때만) → `BOSS_FIGHT` |
| `BOSS_FIGHT` | `steam:boss-fight` | 격파 → `VICTORY_TALK` (전 챕터 대사 데이터 있음: 1·2챕터 실대사, 3~9챕터 플레이스홀더) |
| `VICTORY_TALK` | `steam:boss-cleared` claim 또는 [대화창 직행] | 정답 → `GOOD_END`, 오답 → `BAD_END` |
| `BAD_END` | 오답 (분노 표정 + `knockbackMult` 튕김 사망) | 낙하 종료/즉시 재시작 시 도감 기록 → 같은 `X-2` 0F `STAGE_CLIMB`, [대화창 직행] 활성 유지 |
| `GOOD_END` | 정답 (합류 배너 + 클리어 저장) | 상점 없이 즉시 다음 챕터 `(X+1)-1` `STAGE_CLIMB`, `9-2`는 `EPILOGUE` |
| `EPILOGUE` | `9-2` 정답 | 단체 엔딩 CG(플레이스홀더) + `infiniteUnlocked` 저장 → 무한 모드/타이틀 |

현재 상태는 `#stage[data-flow-state]`에도 반영된다.
스토리 루프에 보상 상점 우회는 없다. 무한 모드에서만 기존 100F 보스
주기(예고 카펫·갈림길·보스 순환·격파 보상 상점)가 유지된다.

## 번개 대시 해금

- `1-1`(`lightningUnlocked: false`): Space/◀+▶/⚡ 버튼 입력 무효,
  게이지 충전 없음, HUD 번개 버튼 숨김.
- `1-2` 최초 진입 시 1회 `⚡ 번개 대시 해금!` 배너
  (`lightningUnlockBannerSeen` 세이브 플래그), 이후 전 스테이지·무한
  모드에서 사용 가능.

## 오답 복귀 & 스킵 안전장치

- `VICTORY_TALK` 최초 진입 순간 `reachedDialogue[stageId] = true` 저장
  (`steam:dialogue-opened` 수신 시점, stageId는 `"1-2"` 형식).
- `BAD_END` 종료 시 `badEndingsUnlocked`에 `bad_1_rabi` 형식으로 기록.
  낙하를 건너뛰고 즉시 재시작해도 기록된다.
- 재도전은 항상 현재 스테이지 0F부터 (`steam:start-stage`).
  등반 사망도 마찬가지: DYING/GAMEOVER 중 `Space`/`Enter`/`R` 또는
  재시작 버튼이 현재 스테이지 0F로 즉시 재시작한다.
- `reachedDialogue`인 boss 스테이지는 등반 중 화면 구석과 ESC 일시정지
  메뉴에 **[대화창 직행]** 버튼이 활성화된다. 직행 대화도 Esc 회피 불가,
  정답 시 다음 챕터, 오답 시 동일하게 `BAD_END`.
- `assistAfterFails` 연속 실패 시 [어시스트: 보스 직행]은 boss
  스테이지에서만 노출된다 (prelude에는 점프할 보스가 없음).

## 진행도 저장

`localStorage` 키 `sb_steam_save_v1` (`src/steam/save.js` 어댑터 경유 —
Electron 파일 세이브로 교체할 때 어댑터만 바꾸면 된다):

```json
{ "stageSchema": 18, "highestClearedStage": 0, "reachedDialogue": {},
  "badEndingsUnlocked": [], "infiniteUnlocked": false,
  "lightningUnlockBannerSeen": false }
```

`highestClearedStage`는 클리어한 서브스테이지 수(0..18). 구 9스테이지
세이브(`stageSchema` 없음)는 로드 시 자동 마이그레이션된다: 클리어
챕터 수 ×2, `reachedDialogue` 키 `stage_N` → `"N-2"`, 배드엔딩·무한
해금 유지. 스테이지 선택은 `highestClearedStage + 1`까지 해금, 무한
모드는 `infiniteUnlocked`일 때만 (`?dev=1` 개발 우회).
언어는 `?lang=ko|zh-CN|en`.

## 데이터

- 인트로 컷·보스 도발·에필로그 문구: `src/themes/royal_tower/flowText.json`
  (+ JS 미러). `bossIntro`는 `dialogueId` 기준, 없으면 도발 스킵.
- prelude 도발 1줄: `stages.json` 각 `X-1`의 `taunt` (ko/zh-CN/en).
  3~9챕터는 플레이스홀더 — 캐릭터 대사는 Gemini 작성 후 교체.
- 3~9챕터 대화: `src/themes/royal_tower/dialogues.placeholder.json`
  (+ JS 미러). 구조 테스트용 임시 문구이며 정본이 아니다.
- 갤러리·설정은 골격만: 해금 CG/배드엔딩 목록, 언어/음량/사운드 토글.

## A안: 스테이지별 완전 초기화 (확정)

- 스토리 모드(18스테이지)는 매 스테이지 진입·리트라이마다 런 상태를
  완전 초기화한다: 피버·번개 게이지, 콤보, 임시 버프/카드 효과, 골드,
  빌드 레벨, 실드 스택. 특성(trait) 보너스도 스토리에서는 적용되지 않는다.
- 스토리 모드에는 일회성 빌드·상점이 없다: 보상 상점/카드 선택/골드
  소비 UI는 열리지 않고(`openShop` 스토리 가드), 골드 획득 배율은 0이다.
- 영구 해금(메타 진행)만 세이브에 남는다: `metaUnlocks[]`
  (예: 챕터 1 클리어 보상 `lightning_dash`), 진행도, 배드엔딩 도감,
  무한 모드 해금.
- 누적 빌드·상점·스노우볼링은 엔딩 후 무한 모드 전용이다.
