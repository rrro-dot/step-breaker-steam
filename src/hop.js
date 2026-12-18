// hop.js — 주인공 초단기 호핑 + 즉시 캔슬 이동 연출 공용 모듈
//
// 플랫폼 독립 순수 JS: DOM·Canvas·스프라이트 키·화면 해상도에 의존하지 않는다.
// 논리 좌표(판정)는 호출자가 입력 즉시 확정하고, 이 모듈은 "보이는 위치"만
// 출발점→목표점으로 짧게 포물선 이동시킨다. 진행 중 start()를 다시 부르면
// 이전 호핑은 즉시 캔슬되고 새 호핑이 타이머 0부터 시작하므로, 공중 연출이
// 다음 입력을 막는 일이 없다. 모바일판/스팀판 공용 코어로 그대로 이식 가능.
//
// 좌표계: 호출자가 쓰는 논리 좌표 그대로 (y는 아래로 증가, 발밑 기준점).
// 반환 좌표는 항상 Math.round 정수 픽셀 정렬.
//
// 그림자: shadowX/shadowY는 포물선을 타지 않는 지면 투영점(출발→목표 선형
// 보간)이라 그림자가 허공에 뜨지 않는다. 정점 구간(t 0.35~0.65)에서는
// showShadow=false 로 숨겨 "떠 있음"을 표현한다 (호출자가 축소로 대체해도 됨).
//
// isAirborne: t < jumpPoseEnd 구간. 이후(jumpPoseEnd~1)는 착지 자세 구간으로,
// 위치는 목표점으로 수렴하고 onLand는 t=1 도달 시 1회 호출된다.

export const HOP_PRESETS = Object.freeze({
  mobile: Object.freeze({ duration: 0.06, minDuration: 0.03, arcHeight: 8, jumpPoseEnd: 0.85 }),
  steam: Object.freeze({ duration: 0.06, minDuration: 0.03, arcHeight: 6, jumpPoseEnd: 0.85 }),
});

// 정점 그림자 숨김 구간 (진행률 t 기준)
const SHADOW_HIDE_T0 = 0.35;
const SHADOW_HIDE_T1 = 0.65;

function num(v, fallback) {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

/**
 * @param {object} [config]
 * @param {number} [config.duration]     기본 체공 시간(초)
 * @param {number} [config.minDuration]  speedMult 압축 하한(초)
 * @param {number} [config.arcHeight]    포물선 정점 높이(논리 px)
 * @param {number} [config.jumpPoseEnd]  점프 자세 종료 진행률(0~1)
 * @param {function} [config.onLand]     착지(t=1) 시 1회 호출
 */
export function createHopController(config = {}) {
  const duration = Math.max(0.001, num(config.duration, HOP_PRESETS.mobile.duration));
  const minDuration = Math.max(0.001, Math.min(duration, num(config.minDuration, HOP_PRESETS.mobile.minDuration)));
  const arcHeight = num(config.arcHeight, HOP_PRESETS.mobile.arcHeight);
  const jumpPoseEnd = Math.max(0, Math.min(1, num(config.jumpPoseEnd, HOP_PRESETS.mobile.jumpPoseEnd)));
  const onLand = typeof config.onLand === 'function' ? config.onLand : null;

  // 내부 상태 + 재사용 출력 객체 (매 프레임 할당 없음)
  let active = false;
  let elapsed = 0;
  let effectiveDuration = duration;
  let fromX = 0, fromY = 0, toX = 0, toY = 0;
  let landed = true; // onLand 중복 호출 방지
  let settledT = 0;  // 비활성 상태의 진행률 (snap=1, reset=0)

  const out = {
    x: 0, y: 0,
    shadowX: 0, shadowY: 0, showShadow: true,
    isAirborne: false, active: false,
    t: 0, duration: effectiveDuration,
  };

  function progress() {
    if (!active) return settledT;
    return Math.min(1, elapsed / effectiveDuration);
  }

  function refresh() {
    const t = progress();
    const groundX = fromX + (toX - fromX) * t;
    const groundY = fromY + (toY - fromY) * t;
    const lift = active ? Math.sin(Math.PI * t) * arcHeight : 0;
    out.x = Math.round(groundX);
    out.y = Math.round(groundY - lift);
    out.shadowX = Math.round(groundX);
    out.shadowY = Math.round(groundY);
    out.showShadow = !(active && t >= SHADOW_HIDE_T0 && t <= SHADOW_HIDE_T1);
    out.isAirborne = active && t < jumpPoseEnd;
    out.active = active;
    out.t = t;
    out.duration = effectiveDuration;
    return out;
  }

  return {
    /** 새 호핑 시작. 진행 중이면 즉시 캔슬(이전 onLand는 호출되지 않음). */
    start(sx, sy, tx, ty, speedMult = 1) {
      const mult = Math.max(0.01, num(speedMult, 1));
      fromX = num(sx, 0); fromY = num(sy, 0);
      toX = num(tx, fromX); toY = num(ty, fromY);
      effectiveDuration = Math.max(minDuration, duration / mult);
      elapsed = 0;
      active = true;
      landed = false;
      return refresh();
    },

    /** 시간 진행. 착지 프레임(t=1 도달)에 onLand를 정확히 1회 호출. */
    update(dt) {
      if (!active) return refresh();
      elapsed += Math.max(0, num(dt, 0));
      if (elapsed >= effectiveDuration) {
        elapsed = effectiveDuration;
        active = false;
        settledT = 1;
        refresh();
        if (!landed) {
          landed = true;
          if (onLand) onLand(out);
        }
        return out;
      }
      return refresh();
    },

    /** 현재 렌더 포즈 (재사용 객체 — 참조를 보관해 다음 프레임과 비교하지 말 것). */
    getPose() {
      return refresh();
    },

    /** 호핑 즉시 종료 후 좌표 고정 (리스폰·스테이지 전환·보스전 진입). onLand 미호출. */
    snap(x, y) {
      fromX = toX = num(x, 0);
      fromY = toY = num(y, 0);
      elapsed = effectiveDuration;
      active = false;
      landed = true;
      settledT = 1;
      return refresh();
    },

    /** 초기 상태로 리셋 (원점, 비활성). onLand 미호출. */
    reset() {
      fromX = fromY = toX = toY = 0;
      elapsed = 0;
      effectiveDuration = duration;
      active = false;
      landed = true;
      settledT = 0;
      return refresh();
    },
  };
}
