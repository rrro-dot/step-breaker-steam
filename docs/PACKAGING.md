# 스팀 패키징 방식 검토 (2026-12-17, 개정)

전제: HTML5 Canvas + DOM 윙, 1인 개발, 1~2개월 단기전, 가격 3,000~5,000원.
필요 기능: 전체화면/창 모드, 게임패드, 업적, 클라우드 세이브, 스팀 오버레이(업적 토스트).

## 결론

- **래퍼는 Electron으로 확정.** 번들 Chromium이라 픽셀 렌더링·폰트·캔버스 동작이
  개발 환경(Chrome)과 동일하게 유지된다. Tauri는 기기마다 웹뷰 엔진이 달라
  (Windows WebView2 / macOS·Linux WebKit) 픽셀 게임 검증 부담이 크고,
  Steamworks는 Rust 브리지를 직접 써야 하며 오버레이 지원이 없다.
  NW.js는 greenworks 유지보수가 best-effort 수준이다.
- **Steamworks 바인딩은 아직 확정하지 않는다.** 아래 두 후보를 오버레이 테스트
  (App ID 480, Windows, Shift+Tab + 업적 토스트) 후 결정한다. 하루 정도 잡을 것.

## 바인딩 후보

### steamworks.js
- 프리빌트, 오버레이 헬퍼 `electronEnableSteamOverlay()` 존재.
- 단, npm 마지막 배포가 2024-08 (0.4.0)로 업데이트가 멈춰 있다.
- 헬퍼가 있어도 오버레이 무반응/크래시 신고가 있었다 (2023년 무렵 글이라 현재 상태는 테스트 필요).
- README 예제가 `contextIsolation: false` + `nodeIntegration: true`를 요구한다.
  이 설정을 쓰지 말고, 스팀 호출은 메인 프로세스에 두고 IPC로 연결할 것.

### steamworks-ffi-node
- Koffi FFI 기반, 최근까지 활발히 배포 중 (0.12.0, 2026-12 초).
- 오버레이는 Windows·macOS·Linux 지원을 표방하지만 스스로 EXPERIMENTAL로 표기.
- 네이티브 컴포넌트(koffi, steam-overlay.node, redistributable_bin)는
  asar 밖에 unpack 해야 하는 패키징 주의점이 있다.
- steamworks.js와의 비교 글은 제작자 본인이 쓴 것이므로, 주장만 믿지 말고 둘 다 테스트할 것.

## 플랫폼 범위

- 1차: Windows x64만.
- Steam Deck: Windows 빌드를 Proton으로 돌리는 경로를 먼저 검증하고,
  필요하면 Linux 빌드를 별도 디포로 추가.
- macOS: 공증(notarization) 부담 때문에 출시 후 반응 보고 결정.

## 스텝 브레이커에서 챙길 것

- **폰트 번들:** 외부 CDN 폰트에 의존하지 말 것. 폰트 파일을 게임 안에 넣는다.
  (현재 steam.html은 SBEmoji12/DazelDS15를 로컬 @font-face로 불러오고,
  SUIT는 font-family 이름만 참조 중 — 실제 로딩 경로 확인 필요.)
- **실행 방식:** ES 모듈 구조라 `file://`에서는 CORS로 막힐 수 있다.
  Electron 커스텀 프로토콜(`app://`)로 서빙할 것.
- **세이브:** `localStorage` 대신 파일(userData/save.json)로 저장해
  Steam Auto-Cloud와 연결하기 쉽게 한다. 현재 game.js/lighting.js가
  localStorage를 직접 쓰므로 어댑터 계층을 둘 것.
- **업적 연출:** 스팀 알림은 꾸밀 수 없고 오버레이가 꺼져 있으면 안 보일 수 있다.
  바이럴용 도트풍 토스트를 게임 안에 직접 만들고, 스팀 업적은 병행 기록으로 둔다.
- **게임 코드 중립성:** 게임은 Steam을 모르게 유지하고 중립 이벤트만 발생시킨다.
  메인 프로세스 브리지가 받아 바인딩으로 전달, Steam이 없으면 no-op.
- Steam Direct 수수료 $100/게임, 스토어 페이지 Coming Soon 최소 2주,
  첫 출시는 수수료 결제 후 30일 대기 규칙을 일정에 반영할 것.
