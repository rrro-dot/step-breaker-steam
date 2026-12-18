// GENERATED MIRROR of ./stages.json — do not edit by hand.
// stages.json is the single source of truth for stage data; this module
// exists because file:// / packaged builds cannot fetch() local JSON.
// Regenerate after editing stages.json (embed the JSON verbatim below).
// Derived helpers (targets, cumulative boss floors, stage lookup, neutral
// engine params) are computed from the data, never duplicated by hand.

export const STAGES_DATA = {
  "infiniteMode": {
    "bossCycleFloors": 100,
    "defaultBpm": 132,
    "enabledAfterStage": 9
  },
  "palette": {
    "black": "#181326",
    "crimson": "#FF4D6D",
    "gold": "#F2C244",
    "ivory": "#F2E9E4",
    "purple": "#8C3BFF",
    "ruby": "#FF4D6D"
  },
  "schemaVersion": "1.0.0",
  "stages": [
    {
      "audio": {
        "bgmKey": "bgm_climb_early",
        "bpm": 124
      },
      "boss": {
        "approachSteps": 5,
        "assets": {
          "angry": "./assets/steam_waifu/1f_rabi_angry.png",
          "flustered": "./assets/steam_waifu/1f_rabi_flustered.png",
          "idle": "./assets/steam_waifu/1f_rabi_idle.png",
          "tease": "./assets/steam_waifu/1f_rabi_tease.png"
        },
        "dialogueId": "dlg_1f_rabi",
        "hp": 17,
        "id": "rabi_maid",
        "knockbackMult": 1.1,
        "name": {
          "en": "Rabi",
          "ko": "라비",
          "zh-CN": "拉比"
        },
        "patternKey": "gold_toad",
        "patternTier": 0,
        "role": {
          "en": "Apprentice Maid · Rabbit",
          "ko": "수습 메이드 · 토끼 수인",
          "zh-CN": "见习女仆·兔耳"
        },
        "timeLimitSec": 12
      },
      "difficulty": {
        "carpetRate": 0.15,
        "crackedRate": 0.04,
        "enemy1HitRate": 0.14,
        "enemy2HitRate": 0.0,
        "enemyChainRate": 0.05,
        "gaugeDrainMult": 0.85,
        "turnRate": 0.34
      },
      "floorCode": "1F",
      "gimmicks": {
        "assistAfterFails": 3,
        "barrageMode": false,
        "darknessMode": false
      },
      "id": "stage_1",
      "stageNum": 1,
      "targetFloors": 35,
      "themeZone": "zone1_hall",
      "zoneName": {
        "en": "Gate & Guestroom",
        "ko": "성문 · 객실",
        "zh-CN": "城门·客房"
      }
    },
    {
      "audio": {
        "bgmKey": "bgm_climb_early",
        "bpm": 126
      },
      "boss": {
        "approachSteps": 5,
        "assets": {
          "angry": "./assets/steam_waifu/2f_chef_angry.png",
          "flustered": "./assets/steam_waifu/2f_chef_flustered.png",
          "idle": "./assets/steam_waifu/2f_chef_idle.png",
          "tease": "./assets/steam_waifu/2f_chef_tease.png"
        },
        "dialogueId": "dlg_2f_chef",
        "hp": 30,
        "id": "oni_chef",
        "knockbackMult": 1.35,
        "name": {
          "en": "Kagura",
          "ko": "카구라",
          "zh-CN": "神乐"
        },
        "patternKey": "iron_giant",
        "patternTier": 0,
        "role": {
          "en": "Royal Chef · Oni",
          "ko": "왕실 요리사 · 오니",
          "zh-CN": "王室主厨·鬼族"
        },
        "timeLimitSec": 11
      },
      "difficulty": {
        "carpetRate": 0.12,
        "crackedRate": 0.06,
        "enemy1HitRate": 0.22,
        "enemy2HitRate": 0.03,
        "enemyChainRate": 0.22,
        "gaugeDrainMult": 0.95,
        "turnRate": 0.38
      },
      "floorCode": "2F",
      "gimmicks": {
        "assistAfterFails": 3,
        "barrageMode": false,
        "darknessMode": false
      },
      "id": "stage_2",
      "stageNum": 2,
      "targetFloors": 50,
      "themeZone": "zone1_hall",
      "zoneName": {
        "en": "Grand Banquet Hall",
        "ko": "대연회장",
        "zh-CN": "大宴会厅"
      }
    },
    {
      "audio": {
        "bgmKey": "bgm_climb_early",
        "bpm": 128
      },
      "boss": {
        "approachSteps": 6,
        "assets": {
          "angry": "./assets/steam_waifu/3f_knight_angry.png",
          "flustered": "./assets/steam_waifu/3f_knight_flustered.png",
          "idle": "./assets/steam_waifu/3f_knight_idle.png",
          "parody": "./assets/steam_waifu/3f_knight_kukoro.png",
          "tease": "./assets/steam_waifu/3f_knight_tease.png"
        },
        "dialogueId": "dlg_3f_knight",
        "hp": 26,
        "id": "elf_knight",
        "knockbackMult": 1.25,
        "name": {
          "en": "Sylvia",
          "ko": "실비아",
          "zh-CN": "希尔维亚"
        },
        "patternKey": "slime_king",
        "patternTier": 0,
        "role": {
          "en": "Royal Guard · Elf",
          "ko": "왕실 근위기사 · 엘프",
          "zh-CN": "王室近卫骑士·精灵"
        },
        "timeLimitSec": 14
      },
      "difficulty": {
        "carpetRate": 0.08,
        "crackedRate": 0.1,
        "enemy1HitRate": 0.16,
        "enemy2HitRate": 0.16,
        "enemyChainRate": 0.12,
        "gaugeDrainMult": 1.0,
        "turnRate": 0.42
      },
      "floorCode": "3F",
      "gimmicks": {
        "assistAfterFails": 4,
        "barrageMode": false,
        "darknessMode": false
      },
      "id": "stage_3",
      "stageNum": 3,
      "targetFloors": 60,
      "themeZone": "zone2_tower",
      "zoneName": {
        "en": "Barracks Corridor",
        "ko": "병영 · 회랑",
        "zh-CN": "兵营·回廊"
      }
    },
    {
      "audio": {
        "bgmKey": "bgm_climb_early",
        "bpm": 126
      },
      "boss": {
        "approachSteps": 6,
        "assets": {
          "angry": "./assets/steam_waifu/4f_mage_angry.png",
          "flustered": "./assets/steam_waifu/4f_mage_flustered.png",
          "idle": "./assets/steam_waifu/4f_mage_idle.png",
          "tease": "./assets/steam_waifu/4f_mage_tease.png"
        },
        "dialogueId": "dlg_4f_mage",
        "hp": 24,
        "id": "demon_mage",
        "knockbackMult": 1.2,
        "name": {
          "en": "Nox",
          "ko": "녹스",
          "zh-CN": "诺克斯"
        },
        "patternKey": "bomb_lord",
        "patternTier": 0,
        "role": {
          "en": "Royal Mage · Demon",
          "ko": "왕실 마법사 · 마족",
          "zh-CN": "王室魔法师·魔族"
        },
        "timeLimitSec": 12
      },
      "difficulty": {
        "carpetRate": 0.05,
        "crackedRate": 0.12,
        "enemy1HitRate": 0.18,
        "enemy2HitRate": 0.12,
        "enemyChainRate": 0.14,
        "gaugeDrainMult": 1.05,
        "turnRate": 0.44
      },
      "floorCode": "4F",
      "gimmicks": {
        "assistAfterFails": 4,
        "barrageMode": false,
        "darknessMode": true
      },
      "id": "stage_4",
      "stageNum": 4,
      "targetFloors": 70,
      "themeZone": "zone2_tower",
      "zoneName": {
        "en": "Arcane Spire",
        "ko": "마탑 · 서고",
        "zh-CN": "魔塔·书库"
      }
    },
    {
      "audio": {
        "bgmKey": "bgm_climb_late",
        "bpm": 132
      },
      "boss": {
        "approachSteps": 6,
        "assets": {
          "angry": "./assets/steam_waifu/5f_headmaid_angry.png",
          "flustered": "./assets/steam_waifu/5f_headmaid_flustered.png",
          "idle": "./assets/steam_waifu/5f_headmaid_idle.png",
          "parody": "./assets/steam_waifu/5f_headmaid_slamdunk.png",
          "tease": "./assets/steam_waifu/5f_headmaid_tease.png"
        },
        "dialogueId": "dlg_5f_headmaid",
        "hp": 34,
        "id": "vamp_headmaid",
        "knockbackMult": 1.4,
        "name": {
          "en": "Camilla",
          "ko": "카밀라",
          "zh-CN": "卡米拉"
        },
        "patternKey": "gold_toad",
        "patternTier": 1,
        "role": {
          "en": "Head Maid · Vampire",
          "ko": "메이드장 · 뱀파이어",
          "zh-CN": "女仆长·吸血鬼"
        },
        "timeLimitSec": 12
      },
      "difficulty": {
        "carpetRate": 0.1,
        "crackedRate": 0.28,
        "enemy1HitRate": 0.18,
        "enemy2HitRate": 0.14,
        "enemyChainRate": 0.16,
        "gaugeDrainMult": 1.15,
        "turnRate": 0.46
      },
      "floorCode": "5F",
      "gimmicks": {
        "assistAfterFails": 4,
        "barrageMode": false,
        "darknessMode": false
      },
      "id": "stage_5",
      "stageNum": 5,
      "targetFloors": 80,
      "themeZone": "zone3_sanctum",
      "zoneName": {
        "en": "Executive Office",
        "ko": "집무실",
        "zh-CN": "执务室"
      }
    },
    {
      "audio": {
        "bgmKey": "bgm_climb_late",
        "bpm": 134
      },
      "boss": {
        "approachSteps": 7,
        "assets": {
          "angry": "./assets/steam_waifu/6f_gumiho_angry.png",
          "flustered": "./assets/steam_waifu/6f_gumiho_flustered.png",
          "idle": "./assets/steam_waifu/6f_gumiho_idle.png",
          "tease": "./assets/steam_waifu/6f_gumiho_tease.png"
        },
        "dialogueId": "dlg_6f_gumiho",
        "hp": 34,
        "id": "gumiho_sister2",
        "knockbackMult": 1.35,
        "name": {
          "en": "Seolhwa",
          "ko": "설화",
          "zh-CN": "雪华"
        },
        "patternKey": "slime_king",
        "patternTier": 1,
        "role": {
          "en": "2nd Half-Sister · Nine-Tails",
          "ko": "배다른 둘째 누나 · 구미호",
          "zh-CN": "异母二姐·九尾狐"
        },
        "timeLimitSec": 14
      },
      "difficulty": {
        "carpetRate": 0.08,
        "crackedRate": 0.18,
        "enemy1HitRate": 0.2,
        "enemy2HitRate": 0.15,
        "enemyChainRate": 0.18,
        "gaugeDrainMult": 1.2,
        "turnRate": 0.62
      },
      "floorCode": "6F",
      "gimmicks": {
        "assistAfterFails": 4,
        "barrageMode": false,
        "darknessMode": false
      },
      "id": "stage_6",
      "stageNum": 6,
      "targetFloors": 90,
      "themeZone": "zone3_sanctum",
      "zoneName": {
        "en": "Intelligence Chamber",
        "ko": "첩보실",
        "zh-CN": "谍报室"
      }
    },
    {
      "audio": {
        "bgmKey": "bgm_climb_late",
        "bpm": 136
      },
      "boss": {
        "approachSteps": 7,
        "assets": {
          "angry": "./assets/steam_waifu/7f_dragon_angry.png",
          "flustered": "./assets/steam_waifu/7f_dragon_flustered.png",
          "idle": "./assets/steam_waifu/7f_dragon_idle.png",
          "tease": "./assets/steam_waifu/7f_dragon_tease.png"
        },
        "dialogueId": "dlg_7f_dragon",
        "hp": 42,
        "id": "dragon_sister1",
        "knockbackMult": 1.5,
        "name": {
          "en": "Valkyria",
          "ko": "발키리아",
          "zh-CN": "瓦尔基里娅"
        },
        "patternKey": "iron_giant",
        "patternTier": 1,
        "role": {
          "en": "1st Half-Sister · Dragon",
          "ko": "배다른 첫째 누나 · 용족",
          "zh-CN": "异母大姐·龙族"
        },
        "timeLimitSec": 11
      },
      "difficulty": {
        "carpetRate": 0.1,
        "crackedRate": 0.24,
        "enemy1HitRate": 0.18,
        "enemy2HitRate": 0.24,
        "enemyChainRate": 0.22,
        "gaugeDrainMult": 1.28,
        "turnRate": 0.52
      },
      "floorCode": "7F",
      "gimmicks": {
        "assistAfterFails": 5,
        "barrageMode": false,
        "darknessMode": false
      },
      "id": "stage_7",
      "stageNum": 7,
      "targetFloors": 100,
      "themeZone": "zone3_sanctum",
      "zoneName": {
        "en": "Inner Sanctum",
        "ko": "내전",
        "zh-CN": "内殿"
      }
    },
    {
      "audio": {
        "bgmKey": "bgm_climb_late",
        "bpm": 138
      },
      "boss": {
        "approachSteps": 8,
        "assets": {
          "angry": "./assets/steam_waifu/8f_angel_angry.png",
          "flustered": "./assets/steam_waifu/8f_angel_flustered.png",
          "idle": "./assets/steam_waifu/8f_angel_idle.png",
          "parody": "./assets/steam_waifu/8f_angel_mozgus.png",
          "tease": "./assets/steam_waifu/8f_angel_tease.png"
        },
        "dialogueId": "dlg_8f_angel",
        "hp": 36,
        "id": "angel_chamberlain",
        "knockbackMult": 1.6,
        "name": {
          "en": "Seraphina",
          "ko": "세라피나",
          "zh-CN": "塞拉菲娜"
        },
        "patternKey": "bomb_lord",
        "patternTier": 1,
        "role": {
          "en": "Lord Chamberlain · Angel",
          "ko": "왕실 시종장 · 천사",
          "zh-CN": "王室侍从长·天使"
        },
        "timeLimitSec": 12
      },
      "difficulty": {
        "carpetRate": 0.12,
        "crackedRate": 0.26,
        "enemy1HitRate": 0.2,
        "enemy2HitRate": 0.26,
        "enemyChainRate": 0.25,
        "gaugeDrainMult": 1.35,
        "turnRate": 0.56
      },
      "floorCode": "8F",
      "gimmicks": {
        "assistAfterFails": 5,
        "barrageMode": false,
        "darknessMode": false
      },
      "id": "stage_8",
      "stageNum": 8,
      "targetFloors": 120,
      "themeZone": "zone4_throne",
      "zoneName": {
        "en": "Throne Antechamber",
        "ko": "왕좌 앞 회랑",
        "zh-CN": "王座前厅"
      }
    },
    {
      "audio": {
        "bgmKey": "bgm_boss_final",
        "bpm": 144
      },
      "boss": {
        "approachSteps": 8,
        "assets": {
          "angry": "./assets/steam_waifu/9f_king_angry.png",
          "idle": "./assets/steam_waifu/9f_king_idle.png",
          "tease": "./assets/steam_waifu/9f_king_tease.png"
        },
        "dialogueId": "dlg_9f_king",
        "hp": 50,
        "id": "king_father",
        "knockbackMult": 1.8,
        "name": {
          "en": "The King (Father)",
          "ko": "폐하 (아버지)",
          "zh-CN": "陛下（父王）"
        },
        "patternKey": "iron_giant",
        "patternTier": 1,
        "role": {
          "en": "Current King · Root of All Evil",
          "ko": "현 국왕 · 만악의 근원",
          "zh-CN": "现任国王·万恶之源"
        },
        "timeLimitSec": 13
      },
      "difficulty": {
        "carpetRate": 0.2,
        "crackedRate": 0.2,
        "enemy1HitRate": 0.12,
        "enemy2HitRate": 0.12,
        "enemyChainRate": 0.15,
        "gaugeDrainMult": 1.25,
        "turnRate": 0.5
      },
      "floorCode": "9F",
      "gimmicks": {
        "assistAfterFails": 5,
        "barrageIntervalSec": 1.6,
        "barrageMode": true,
        "darknessMode": false
      },
      "id": "stage_9",
      "stageNum": 9,
      "targetFloors": 60,
      "themeZone": "zone4_throne",
      "zoneName": {
        "en": "The Royal Throne",
        "ko": "왕좌의 방",
        "zh-CN": "王座之间"
      }
    }
  ],
  "theme": "royal_tower"
};


export const STAGES = STAGES_DATA.stages;
export const INFINITE_MODE = STAGES_DATA.infiniteMode;

// Neutral number array handed to the engine (no theme names cross over).
export const STAGE_TARGETS = STAGES.map((s) => s.targetFloors);

// Cumulative boss floor per stage: [35, 85, 145, 215, 295, 385, 485, 605, 665]
export const BOSS_FLOORS = STAGES.reduce((acc, s) => {
  acc.push((acc[acc.length - 1] || 0) + s.targetFloors);
  return acc;
}, []);

// Neutral per-stage params for the engine: difficulty/gimmick numbers, a
// skin key, and the boss pattern key + tuning numbers only — no boss/zone
// names cross over. patternKey selects one of the engine's existing boss
// patterns; hp/timeLimitSec/approachSteps/patternTier are data-driven so
// stage bosses are tuned here, not by the endless 100F cycle. carpetRate
// is carried for a future hook; the approach carpet length is
// boss.approachSteps (targetFloors - approachSteps .. targetFloors).
export const STAGE_PARAMS = STAGES.map((s) => ({
  difficulty: { ...s.difficulty },
  gimmicks: {
    darknessMode: !!s.gimmicks.darknessMode,
    barrageMode: !!s.gimmicks.barrageMode,
    barrageIntervalSec: s.gimmicks.barrageIntervalSec || 0,
  },
  boss: {
    patternKey: s.boss.patternKey,
    hp: s.boss.hp,
    timeLimitSec: s.boss.timeLimitSec,
    approachSteps: s.boss.approachSteps,
    patternTier: s.boss.patternTier || 0,
  },
  skinKey: s.themeZone,
}));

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
