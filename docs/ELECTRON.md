# Electron 껍데기 준비본 (2026-12-18 아침)

`docs/PACKAGING.md` 체크리스트를 그대로 구현한 최소 껍데기. 아직 저장소에 안 올린 로컬 준비본이다.
저장소 루트에 `electron/` 폴더와 `package.json`을 복사하면 바로 쓸 수 있는 구조.

## 들어 있는 것

- `electron/main.cjs` — 1280×720(16:9) 창, F11/Alt+Enter 전체화면 토글,
  `app://` 커스텀 프로토콜로 저장소 루트 서빙(ES 모듈 CORS 회피),
  세이브 IPC(`userData/save.json`, Steam Auto-Cloud 연결용),
  Steam 업적 IPC는 no-op 스텁(바인딩 확정 전).
- `electron/preload.cjs` — `contextIsolation: true` 유지, 렌더러에는
  `window.steamBridge`(readSave/writeSave/unlockAchievement)만 노출.
  브라우저 실행 시에는 이 객체가 없으므로 게임 코드는 기존 localStorage 경로로 폴백하면 된다.
- `electron/protocol-path.cjs` — app:// URL → 파일 경로 변환. 루트 밖 경로는 차단.
- `package.json` — `npm start`(개발 실행), `npm run dist:win`(electron-builder, Windows dir 타깃).

## 검증한 것 / 안 한 것

- 검증: 세 파일 문법 검사, package.json 파싱, 경로 변환 6케이스
  (정상 4 + `../`·인코딩 우회 차단 2) 전부 통과.
- 미검증: 실제 Electron 실행(이 환경에 GUI 없음), Windows 빌드, Steam 오버레이.
  오버레이 테스트(App ID 480, Shift+Tab + 업적 토스트)로
  steamworks.js vs steamworks-ffi-node를 정하는 단계가 그대로 남아 있다.

## 다음에 붙일 것

1. 게임 코드 세이브 어댑터: `window.steamBridge`가 있으면 파일 세이브, 없으면 localStorage.
2. 오버레이 테스트 후 `steam:unlock-achievement` 스텁을 실제 바인딩으로 교체.
3. 폰트 woff2·스프라이트가 저장소에 들어오면 `assets/**`가 그대로 패키징에 포함된다.
