// Royal Tower theme data: story stage table (data-driven target floors).
//
// targetFloors = stairs to climb within that stage; the boss floor is the
// cumulative sum (1F boss at 35, 2F boss at 35+50=85, ...). After the last
// story stage the game falls back to the endless 100F boss cycle.
// Core (game.js) never imports this file: steam.html passes only the neutral
// number array window.__STEAM_STAGE_TARGETS__ before loading the engine.
//
// Bosses 2F-9F are not named yet (8+1 roster TBD); zone names are draft.

export const PRINCE = {
  name: { ko: '막내 왕자', 'zh-CN': '小王子', en: 'Youngest Prince' },
  tag: { ko: '막내 왕자 (20세 · 자칭)', 'zh-CN': '小王子（自称20岁）', en: 'Youngest Prince (20, self-proclaimed)' },
  portrait: './assets/steam_waifu/prince_smug.png',
};

export const STAGES = [
  { stage: 1, code: '1F', targetFloors: 35, bossId: 'rabi',
    zone: { ko: '성문 · 객실', 'zh-CN': '城门 · 客房', en: 'Gate · Guest Rooms' },
    bossName: { ko: '라비', 'zh-CN': '拉比', en: 'Rabi' },
    bossRole: { ko: '수습 메이드 · 토끼 수인', 'zh-CN': '见习女仆 · 兔耳娘', en: 'Trainee Maid · Bunny Girl' },
    bossArt: './assets/steam_waifu/boss_1f_idle.png' },
  { stage: 2, code: '2F', targetFloors: 50, bossId: 'stage2_boss',
    zone: { ko: '객실 복도', 'zh-CN': '客房走廊', en: 'Guest Corridor' },
    bossName: { ko: '???', 'zh-CN': '???', en: '???' },
    bossRole: { ko: '보스 미정', 'zh-CN': 'Boss未定', en: 'Boss TBD' }, bossArt: null },
  { stage: 3, code: '3F', targetFloors: 60, bossId: 'stage3_boss',
    zone: { ko: '왕실 도서관', 'zh-CN': '王室图书馆', en: 'Royal Library' },
    bossName: { ko: '???', 'zh-CN': '???', en: '???' },
    bossRole: { ko: '보스 미정', 'zh-CN': 'Boss未定', en: 'Boss TBD' }, bossArt: null },
  { stage: 4, code: '4F', targetFloors: 70, bossId: 'stage4_boss',
    zone: { ko: '연회장', 'zh-CN': '宴会厅', en: 'Banquet Hall' },
    bossName: { ko: '???', 'zh-CN': '???', en: '???' },
    bossRole: { ko: '보스 미정', 'zh-CN': 'Boss未定', en: 'Boss TBD' }, bossArt: null },
  { stage: 5, code: '5F', targetFloors: 80, bossId: 'stage5_boss',
    zone: { ko: '기사단 훈련장', 'zh-CN': '骑士团训练场', en: 'Knight Training Grounds' },
    bossName: { ko: '???', 'zh-CN': '???', en: '???' },
    bossRole: { ko: '보스 미정', 'zh-CN': 'Boss未定', en: 'Boss TBD' }, bossArt: null },
  { stage: 6, code: '6F', targetFloors: 90, bossId: 'stage6_boss',
    zone: { ko: '왕실 온실', 'zh-CN': '王室温室', en: 'Royal Greenhouse' },
    bossName: { ko: '???', 'zh-CN': '???', en: '???' },
    bossRole: { ko: '보스 미정', 'zh-CN': 'Boss未定', en: 'Boss TBD' }, bossArt: null },
  { stage: 7, code: '7F', targetFloors: 100, bossId: 'stage7_boss',
    zone: { ko: '천문대', 'zh-CN': '天文台', en: 'Observatory' },
    bossName: { ko: '???', 'zh-CN': '???', en: '???' },
    bossRole: { ko: '보스 미정', 'zh-CN': 'Boss未定', en: 'Boss TBD' }, bossArt: null },
  { stage: 8, code: '8F', targetFloors: 120, bossId: 'stage8_boss',
    zone: { ko: '왕좌의 방', 'zh-CN': '王座之间', en: 'Throne Room' },
    bossName: { ko: '???', 'zh-CN': '???', en: '???' },
    bossRole: { ko: '보스 미정', 'zh-CN': 'Boss未定', en: 'Boss TBD' }, bossArt: null },
  { stage: 9, code: '9F', targetFloors: 60, bossId: 'stage9_boss', special: true,
    zone: { ko: '탑의 꼭대기 · 특수전', 'zh-CN': '塔顶 · 特殊战', en: 'Tower Top · Special Battle' },
    bossName: { ko: '???', 'zh-CN': '???', en: '???' },
    bossRole: { ko: '최종 보스 미정', 'zh-CN': '最终Boss未定', en: 'Final Boss TBD' }, bossArt: null },
];

// Neutral number array handed to the engine (no theme names cross over).
export const STAGE_TARGETS = STAGES.map((s) => s.targetFloors);

// Cumulative boss floor per stage: [35, 85, 145, 215, 295, 385, 485, 605, 665]
export const BOSS_FLOORS = STAGES.reduce((acc, s) => {
  acc.push((acc[acc.length - 1] || 0) + s.targetFloors);
  return acc;
}, []);

// Which story stage a given absolute floor belongs to, plus in-stage progress.
// Past the last story boss floor: endless mode (stage = null, 100F cycle).
export function stageAtFloor(floor) {
  let start = 0;
  for (let i = 0; i < STAGES.length; i++) {
    const bossFloor = BOSS_FLOORS[i];
    if (floor <= bossFloor) {
      return { index: i, stage: STAGES[i], startFloor: start, bossFloor,
               progress: Math.max(0, floor - start), endless: false };
    }
    start = bossFloor;
  }
  return { index: STAGES.length, stage: null, startFloor: start,
           bossFloor: null, progress: floor - start, endless: true };
}
