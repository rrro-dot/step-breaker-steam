// GENERATED MIRROR of ./stages.json — do not edit by hand.
// stages.json is the single source of truth for stage data; this module
// exists because file:// / packaged builds cannot fetch() local JSON.
// Regenerate after editing stages.json (embed the JSON verbatim below).
// Derived helpers (targets, cumulative target floors, stage lookup, neutral
// engine params) are computed from the data, never duplicated by hand.

export const STAGES_DATA = {
  "infiniteMode": {
    "bossCycleFloors": 100,
    "defaultBpm": 132,
    "enabledAfterStage": 18
  },
  "metaUnlocks": [
    {
      "id": "lightning_dash",
      "order": 1,
      "slot": "core_1",
      "unlockAtStage": "1-2"
    },
    {
      "id": "fever",
      "order": 2,
      "slot": "core_2",
      "unlockAfterChapter": 2
    },
    {
      "id": "shield",
      "order": 3,
      "slot": "core_3",
      "stacks": 2,
      "unlockAfterChapter": 3
    },
    {
      "id": "sister_wave",
      "order": 4,
      "slot": "core_4",
      "steps": 7,
      "unlockAfterChapter": 4
    },
    {
      "effect": "shield_stacks_plus_1",
      "id": "synergy_5",
      "order": 5,
      "slot": "synergy_left_1",
      "unlockAfterChapter": 5
    },
    {
      "effect": "fever_duration_plus_25pct",
      "id": "synergy_6",
      "order": 6,
      "slot": "synergy_left_2",
      "unlockAfterChapter": 6
    },
    {
      "effect": "sister_wave_steps_7_to_5",
      "id": "synergy_7",
      "order": 7,
      "slot": "synergy_right_1",
      "unlockAfterChapter": 7
    },
    {
      "effect": "lightning_charge_plus_25pct",
      "id": "synergy_8",
      "order": 8,
      "slot": "synergy_right_2",
      "unlockAfterChapter": 8
    }
  ],
  "palette": {
    "black": "#181326",
    "crimson": "#FF4D6D",
    "gold": "#F2C244",
    "ivory": "#F2E9E4",
    "purple": "#8C3BFF",
    "ruby": "#FF4D6D"
  },
  "schemaVersion": "2.0.0",
  "stages": [
    {
      "audio": {
        "bgmKey": "bgm_climb_early",
        "bpm": 122
      },
      "boss": {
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
      "bossId": "rabi_maid",
      "chapter": 1,
      "difficulty": {
        "carpetRate": 0.15,
        "crackedRate": 0,
        "enemy1HitRate": 0,
        "enemy2HitRate": 0,
        "enemyChainRate": 0,
        "gaugeDrainMult": 0.78,
        "turnRate": 0.3
      },
      "floorCode": "1-1",
      "gimmicks": {
        "assistAfterFails": 3,
        "barrageMode": false,
        "darknessMode": false
      },
      "id": "1-1",
      "lightningUnlocked": false,
      "stageNum": 1,
      "subStage": 1,
      "targetFloors": 50,
      "taunt": {
        "en": "Your Highness?! No running on the stairs! And your milk?!",
        "ko": "도련님?! 계단에서 뛰시면 안 돼요! 우유는요, 우유!",
        "zh-CN": "殿下？！不能在楼梯上跑！牛奶呢，牛奶！"
      },
      "tauntHint": {
        "en": "Your Highness?! No running on the stairs! And your milk?!",
        "ko": "도련님?! 계단에서 뛰시면 안 돼요! 우유는요, 우유!",
        "zh-CN": "殿下？！不能在楼梯上跑！牛奶呢，牛奶！"
      },
      "themeZone": "zone1_hall",
      "tutorial": {
        "fixedUntil": 15,
        "rhythmFrom": 22
      },
      "type": "prelude",
      "zoneName": {
        "en": "Gate & Guestroom",
        "ko": "성문 · 객실",
        "zh-CN": "城门·客房"
      }
    },
    {
      "audio": {
        "bgmKey": "bgm_climb_early",
        "bpm": 124
      },
      "boss": {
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
      "bossId": "rabi_maid",
      "bossType": "quiz",
      "carpetOffset": 5,
      "chapter": 1,
      "dashLesson": {
        "zoneEnd": 20,
        "zoneStart": 18
      },
      "difficulty": {
        "carpetRate": 0.15,
        "crackedRate": 0,
        "enemy1HitRate": 0.18,
        "enemy2HitRate": 0,
        "enemyChainRate": 0.05,
        "gaugeDrainMult": 0.85,
        "turnRate": 0.34
      },
      "floorCode": "1-2",
      "gimmicks": {
        "assistAfterFails": 3,
        "barrageMode": false,
        "darknessMode": false
      },
      "id": "1-2",
      "lightningUnlocked": true,
      "stageNum": 1,
      "subStage": 2,
      "targetFloors": 70,
      "tauntHint": {
        "en": "[PLACEHOLDER] Quiz hint — to be written in Gemini",
        "ko": "[플레이스홀더] 퀴즈 힌트 — Gemini 작성 예정",
        "zh-CN": "[占位] 问答提示 — 待 Gemini 编写"
      },
      "themeZone": "zone1_hall",
      "type": "boss",
      "zoneName": {
        "en": "Gate & Guestroom",
        "ko": "성문 · 객실",
        "zh-CN": "城门·客房"
      }
    },
    {
      "audio": {
        "bgmKey": "bgm_climb_early",
        "bpm": 124
      },
      "boss": {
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
      "bossId": "oni_chef",
      "chapter": 2,
      "difficulty": {
        "carpetRate": 0.12,
        "crackedRate": 0,
        "enemy1HitRate": 0.17,
        "enemy2HitRate": 0.056,
        "enemyChainRate": 0.1,
        "gaugeDrainMult": 0.874,
        "turnRate": 0.36
      },
      "floorCode": "2-1",
      "gimmicks": {
        "assistAfterFails": 3,
        "barrageMode": false,
        "darknessMode": false
      },
      "id": "2-1",
      "lightningUnlocked": true,
      "stageNum": 2,
      "subStage": 1,
      "targetFloors": 55,
      "taunt": {
        "en": "Kid! Sit. In my hall, you eat before you climb.",
        "ko": "막내! 앉아. 내 연회장에서는 먹고 나서 올라가는 거다.",
        "zh-CN": "小家伙！坐下。在我的宴会厅，先吃饭，再上楼。"
      },
      "tauntHint": {
        "en": "Kid! Sit. In my hall, you eat before you climb.",
        "ko": "막내! 앉아. 내 연회장에서는 먹고 나서 올라가는 거다.",
        "zh-CN": "小家伙！坐下。在我的宴会厅，先吃饭，再上楼。"
      },
      "themeZone": "zone1_hall",
      "type": "prelude",
      "zoneName": {
        "en": "Grand Banquet Hall",
        "ko": "대연회장",
        "zh-CN": "大宴会厅"
      }
    },
    {
      "audio": {
        "bgmKey": "bgm_climb_early",
        "bpm": 126
      },
      "boss": {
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
      "bossId": "oni_chef",
      "bossType": "quiz",
      "carpetOffset": 5,
      "chapter": 2,
      "difficulty": {
        "carpetRate": 0.12,
        "crackedRate": 0,
        "enemy1HitRate": 0.2,
        "enemy2HitRate": 0.08,
        "enemyChainRate": 0.14,
        "gaugeDrainMult": 0.95,
        "turnRate": 0.38
      },
      "floorCode": "2-2",
      "gimmicks": {
        "assistAfterFails": 3,
        "barrageMode": false,
        "darknessMode": false
      },
      "id": "2-2",
      "lightningUnlocked": true,
      "stageNum": 2,
      "subStage": 2,
      "targetFloors": 75,
      "tauntHint": {
        "en": "[PLACEHOLDER] Quiz hint — to be written in Gemini",
        "ko": "[플레이스홀더] 퀴즈 힌트 — Gemini 작성 예정",
        "zh-CN": "[占位] 问答提示 — 待 Gemini 编写"
      },
      "themeZone": "zone1_hall",
      "type": "boss",
      "zoneName": {
        "en": "Grand Banquet Hall",
        "ko": "대연회장",
        "zh-CN": "大宴会厅"
      }
    },
    {
      "audio": {
        "bgmKey": "bgm_climb_early",
        "bpm": 126
      },
      "boss": {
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
      "bossId": "elf_knight",
      "chapter": 3,
      "difficulty": {
        "carpetRate": 0.08,
        "crackedRate": 0.08,
        "enemy1HitRate": 0.153,
        "enemy2HitRate": 0.07,
        "enemyChainRate": 0.098,
        "gaugeDrainMult": 0.92,
        "turnRate": 0.4
      },
      "floorCode": "3-1",
      "gimmicks": {
        "assistAfterFails": 4,
        "barrageMode": false,
        "darknessMode": false
      },
      "id": "3-1",
      "lightningUnlocked": true,
      "stageNum": 3,
      "subStage": 1,
      "targetFloors": 60,
      "taunt": {
        "en": "[PLACEHOLDER] Sylvia's taunt — to be written in Gemini",
        "ko": "[플레이스홀더] 실비아의 도발 대사 — Gemini 작성 예정",
        "zh-CN": "[占位] 希尔维亚的挑衅台词——待Gemini撰写"
      },
      "tauntHint": {
        "en": "[PLACEHOLDER] Sylvia's taunt — to be written in Gemini",
        "ko": "[플레이스홀더] 실비아의 도발 대사 — Gemini 작성 예정",
        "zh-CN": "[占位] 希尔维亚的挑衅台词——待Gemini撰写"
      },
      "themeZone": "zone2_tower",
      "type": "prelude",
      "zoneName": {
        "en": "Barracks Corridor",
        "ko": "병영 · 회랑",
        "zh-CN": "兵营·回廊"
      }
    },
    {
      "actionTier": 1,
      "audio": {
        "bgmKey": "bgm_climb_early",
        "bpm": 128
      },
      "boss": {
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
      "bossId": "elf_knight",
      "bossType": "action",
      "carpetOffset": 6,
      "chapter": 3,
      "difficulty": {
        "carpetRate": 0.08,
        "crackedRate": 0.1,
        "enemy1HitRate": 0.18,
        "enemy2HitRate": 0.1,
        "enemyChainRate": 0.14,
        "gaugeDrainMult": 1.0,
        "turnRate": 0.42
      },
      "floorCode": "3-2",
      "gimmicks": {
        "assistAfterFails": 4,
        "barrageMode": false,
        "darknessMode": false
      },
      "id": "3-2",
      "lightningUnlocked": true,
      "stageNum": 3,
      "subStage": 2,
      "targetFloors": 80,
      "tauntHint": {
        "en": "(taunt placeholder)",
        "ko": "(도발 플레이스홀더)",
        "zh-CN": "(嘲讽占位)"
      },
      "themeZone": "zone2_tower",
      "type": "boss",
      "zoneName": {
        "en": "Barracks Corridor",
        "ko": "병영 · 회랑",
        "zh-CN": "兵营·回廊"
      }
    },
    {
      "audio": {
        "bgmKey": "bgm_climb_early",
        "bpm": 124
      },
      "boss": {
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
      "bossId": "demon_mage",
      "chapter": 4,
      "difficulty": {
        "carpetRate": 0.05,
        "crackedRate": 0.098,
        "enemy1HitRate": 0.153,
        "enemy2HitRate": 0.084,
        "enemyChainRate": 0.14,
        "gaugeDrainMult": 0.966,
        "turnRate": 0.42
      },
      "floorCode": "4-1",
      "gimmicks": {
        "assistAfterFails": 4,
        "barrageMode": false,
        "darknessMode": false
      },
      "id": "4-1",
      "lightningUnlocked": true,
      "stageNum": 4,
      "subStage": 1,
      "targetFloors": 65,
      "taunt": {
        "en": "[PLACEHOLDER] Nox's taunt — to be written in Gemini",
        "ko": "[플레이스홀더] 녹스의 도발 대사 — Gemini 작성 예정",
        "zh-CN": "[占位] 诺克斯的挑衅台词——待Gemini撰写"
      },
      "tauntHint": {
        "en": "[PLACEHOLDER] Nox's taunt — to be written in Gemini",
        "ko": "[플레이스홀더] 녹스의 도발 대사 — Gemini 작성 예정",
        "zh-CN": "[占位] 诺克斯的挑衅台词——待Gemini撰写"
      },
      "themeZone": "zone2_tower",
      "type": "prelude",
      "zoneName": {
        "en": "Arcane Spire",
        "ko": "마탑 · 서고",
        "zh-CN": "魔塔·书库"
      }
    },
    {
      "audio": {
        "bgmKey": "bgm_climb_early",
        "bpm": 126
      },
      "boss": {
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
      "bossId": "demon_mage",
      "bossType": "quiz",
      "carpetOffset": 6,
      "chapter": 4,
      "difficulty": {
        "carpetRate": 0.05,
        "crackedRate": 0.14,
        "enemy1HitRate": 0.18,
        "enemy2HitRate": 0.12,
        "enemyChainRate": 0.2,
        "gaugeDrainMult": 1.05,
        "turnRate": 0.44
      },
      "floorCode": "4-2",
      "gimmicks": {
        "assistAfterFails": 4,
        "barrageMode": false,
        "darknessMode": true
      },
      "id": "4-2",
      "lightningUnlocked": true,
      "stageNum": 4,
      "subStage": 2,
      "targetFloors": 85,
      "tauntHint": {
        "en": "[PLACEHOLDER] Quiz hint — to be written in Gemini",
        "ko": "[플레이스홀더] 퀴즈 힌트 — Gemini 작성 예정",
        "zh-CN": "[占位] 问答提示 — 待 Gemini 编写"
      },
      "themeZone": "zone2_tower",
      "type": "boss",
      "zoneName": {
        "en": "Arcane Spire",
        "ko": "마탑 · 서고",
        "zh-CN": "魔塔·书库"
      }
    },
    {
      "audio": {
        "bgmKey": "bgm_climb_late",
        "bpm": 130
      },
      "boss": {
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
      "bossId": "vamp_headmaid",
      "chapter": 5,
      "difficulty": {
        "carpetRate": 0.1,
        "crackedRate": 0.14,
        "enemy1HitRate": 0.153,
        "enemy2HitRate": 0.112,
        "enemyChainRate": 0.126,
        "gaugeDrainMult": 1.03,
        "turnRate": 0.44
      },
      "floorCode": "5-1",
      "gimmicks": {
        "assistAfterFails": 4,
        "barrageMode": false,
        "darknessMode": false
      },
      "id": "5-1",
      "lightningUnlocked": true,
      "stageNum": 5,
      "subStage": 1,
      "targetFloors": 70,
      "taunt": {
        "en": "[PLACEHOLDER] Camilla's taunt — to be written in Gemini",
        "ko": "[플레이스홀더] 카밀라의 도발 대사 — Gemini 작성 예정",
        "zh-CN": "[占位] 卡米拉的挑衅台词——待Gemini撰写"
      },
      "tauntHint": {
        "en": "[PLACEHOLDER] Camilla's taunt — to be written in Gemini",
        "ko": "[플레이스홀더] 카밀라의 도발 대사 — Gemini 작성 예정",
        "zh-CN": "[占位] 卡米拉的挑衅台词——待Gemini撰写"
      },
      "themeZone": "zone3_sanctum",
      "type": "prelude",
      "zoneName": {
        "en": "Executive Office",
        "ko": "집무실",
        "zh-CN": "执务室"
      }
    },
    {
      "audio": {
        "bgmKey": "bgm_climb_late",
        "bpm": 132
      },
      "boss": {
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
      "bossId": "vamp_headmaid",
      "bossType": "quiz",
      "carpetOffset": 6,
      "chapter": 5,
      "difficulty": {
        "carpetRate": 0.1,
        "crackedRate": 0.2,
        "enemy1HitRate": 0.18,
        "enemy2HitRate": 0.16,
        "enemyChainRate": 0.18,
        "gaugeDrainMult": 1.12,
        "turnRate": 0.46
      },
      "floorCode": "5-2",
      "gimmicks": {
        "assistAfterFails": 4,
        "barrageMode": false,
        "darknessMode": false
      },
      "id": "5-2",
      "lightningUnlocked": true,
      "stageNum": 5,
      "subStage": 2,
      "targetFloors": 90,
      "tauntHint": {
        "en": "[PLACEHOLDER] Quiz hint — to be written in Gemini",
        "ko": "[플레이스홀더] 퀴즈 힌트 — Gemini 작성 예정",
        "zh-CN": "[占位] 问答提示 — 待 Gemini 编写"
      },
      "themeZone": "zone3_sanctum",
      "type": "boss",
      "zoneName": {
        "en": "Executive Office",
        "ko": "집무실",
        "zh-CN": "执务室"
      }
    },
    {
      "audio": {
        "bgmKey": "bgm_climb_late",
        "bpm": 132
      },
      "boss": {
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
      "bossId": "gumiho_sister2",
      "chapter": 6,
      "difficulty": {
        "carpetRate": 0.08,
        "crackedRate": 0.14,
        "enemy1HitRate": 0.17,
        "enemy2HitRate": 0.112,
        "enemyChainRate": 0.14,
        "gaugeDrainMult": 1.12,
        "turnRate": 0.6
      },
      "floorCode": "6-1",
      "gimmicks": {
        "assistAfterFails": 4,
        "barrageMode": false,
        "darknessMode": false
      },
      "id": "6-1",
      "lightningUnlocked": true,
      "stageNum": 6,
      "subStage": 1,
      "targetFloors": 72,
      "taunt": {
        "en": "[PLACEHOLDER] Seolhwa's taunt — to be written in Gemini",
        "ko": "[플레이스홀더] 설화의 도발 대사 — Gemini 작성 예정",
        "zh-CN": "[占位] 雪华的挑衅台词——待Gemini撰写"
      },
      "tauntHint": {
        "en": "[PLACEHOLDER] Seolhwa's taunt — to be written in Gemini",
        "ko": "[플레이스홀더] 설화의 도발 대사 — Gemini 작성 예정",
        "zh-CN": "[占位] 雪华的挑衅台词——待Gemini撰写"
      },
      "themeZone": "zone3_sanctum",
      "type": "prelude",
      "zoneName": {
        "en": "Intelligence Chamber",
        "ko": "첩보실",
        "zh-CN": "谍报室"
      }
    },
    {
      "actionTier": 2,
      "audio": {
        "bgmKey": "bgm_climb_late",
        "bpm": 134
      },
      "boss": {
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
      "bossId": "gumiho_sister2",
      "bossType": "action",
      "carpetOffset": 7,
      "chapter": 6,
      "difficulty": {
        "carpetRate": 0.08,
        "crackedRate": 0.2,
        "enemy1HitRate": 0.2,
        "enemy2HitRate": 0.16,
        "enemyChainRate": 0.2,
        "gaugeDrainMult": 1.22,
        "turnRate": 0.62
      },
      "floorCode": "6-2",
      "gimmicks": {
        "assistAfterFails": 4,
        "barrageMode": false,
        "darknessMode": false
      },
      "id": "6-2",
      "lightningUnlocked": true,
      "stageNum": 6,
      "subStage": 2,
      "targetFloors": 95,
      "tauntHint": {
        "en": "(taunt placeholder)",
        "ko": "(도발 플레이스홀더)",
        "zh-CN": "(嘲讽占位)"
      },
      "themeZone": "zone3_sanctum",
      "type": "boss",
      "zoneName": {
        "en": "Intelligence Chamber",
        "ko": "첩보실",
        "zh-CN": "谍报室"
      }
    },
    {
      "audio": {
        "bgmKey": "bgm_climb_late",
        "bpm": 134
      },
      "boss": {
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
      "bossId": "dragon_sister1",
      "chapter": 7,
      "difficulty": {
        "carpetRate": 0.1,
        "crackedRate": 0.154,
        "enemy1HitRate": 0.153,
        "enemy2HitRate": 0.154,
        "enemyChainRate": 0.196,
        "gaugeDrainMult": 1.196,
        "turnRate": 0.52
      },
      "floorCode": "7-1",
      "gimmicks": {
        "assistAfterFails": 5,
        "barrageMode": false,
        "darknessMode": false
      },
      "id": "7-1",
      "lightningUnlocked": true,
      "stageNum": 7,
      "subStage": 1,
      "targetFloors": 75,
      "taunt": {
        "en": "[PLACEHOLDER] Valkyria's taunt — to be written in Gemini",
        "ko": "[플레이스홀더] 발키리아의 도발 대사 — Gemini 작성 예정",
        "zh-CN": "[占位] 瓦尔基里娅的挑衅台词——待Gemini撰写"
      },
      "tauntHint": {
        "en": "[PLACEHOLDER] Valkyria's taunt — to be written in Gemini",
        "ko": "[플레이스홀더] 발키리아의 도발 대사 — Gemini 작성 예정",
        "zh-CN": "[占位] 瓦尔基里娅的挑衅台词——待Gemini撰写"
      },
      "themeZone": "zone3_sanctum",
      "type": "prelude",
      "zoneName": {
        "en": "Inner Sanctum",
        "ko": "내전",
        "zh-CN": "内殿"
      }
    },
    {
      "audio": {
        "bgmKey": "bgm_climb_late",
        "bpm": 136
      },
      "boss": {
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
      "bossId": "dragon_sister1",
      "bossType": "quiz",
      "carpetOffset": 7,
      "chapter": 7,
      "difficulty": {
        "carpetRate": 0.1,
        "crackedRate": 0.22,
        "enemy1HitRate": 0.18,
        "enemy2HitRate": 0.22,
        "enemyChainRate": 0.28,
        "gaugeDrainMult": 1.3,
        "turnRate": 0.54
      },
      "floorCode": "7-2",
      "gimmicks": {
        "assistAfterFails": 5,
        "barrageMode": false,
        "darknessMode": false
      },
      "id": "7-2",
      "lightningUnlocked": true,
      "stageNum": 7,
      "subStage": 2,
      "targetFloors": 100,
      "tauntHint": {
        "en": "[PLACEHOLDER] Quiz hint — to be written in Gemini",
        "ko": "[플레이스홀더] 퀴즈 힌트 — Gemini 작성 예정",
        "zh-CN": "[占位] 问答提示 — 待 Gemini 编写"
      },
      "themeZone": "zone3_sanctum",
      "type": "boss",
      "zoneName": {
        "en": "Inner Sanctum",
        "ko": "내전",
        "zh-CN": "内殿"
      }
    },
    {
      "audio": {
        "bgmKey": "bgm_climb_late",
        "bpm": 136
      },
      "boss": {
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
      "bossId": "angel_chamberlain",
      "chapter": 8,
      "difficulty": {
        "carpetRate": 0.12,
        "crackedRate": 0.182,
        "enemy1HitRate": 0.17,
        "enemy2HitRate": 0.168,
        "enemyChainRate": 0.21,
        "gaugeDrainMult": 1.27,
        "turnRate": 0.54
      },
      "floorCode": "8-1",
      "gimmicks": {
        "assistAfterFails": 5,
        "barrageMode": false,
        "darknessMode": false
      },
      "id": "8-1",
      "lightningUnlocked": true,
      "stageNum": 8,
      "subStage": 1,
      "targetFloors": 78,
      "taunt": {
        "en": "[PLACEHOLDER] Seraphina's taunt — to be written in Gemini",
        "ko": "[플레이스홀더] 세라피나의 도발 대사 — Gemini 작성 예정",
        "zh-CN": "[占位] 塞拉菲娜的挑衅台词——待Gemini撰写"
      },
      "tauntHint": {
        "en": "[PLACEHOLDER] Seraphina's taunt — to be written in Gemini",
        "ko": "[플레이스홀더] 세라피나의 도발 대사 — Gemini 작성 예정",
        "zh-CN": "[占位] 塞拉菲娜的挑衅台词——待Gemini撰写"
      },
      "themeZone": "zone4_throne",
      "type": "prelude",
      "zoneName": {
        "en": "Throne Antechamber",
        "ko": "왕좌 앞 회랑",
        "zh-CN": "王座前厅"
      }
    },
    {
      "audio": {
        "bgmKey": "bgm_climb_late",
        "bpm": 138
      },
      "boss": {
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
      "bossId": "angel_chamberlain",
      "bossType": "quiz",
      "carpetOffset": 8,
      "chapter": 8,
      "difficulty": {
        "carpetRate": 0.12,
        "crackedRate": 0.26,
        "enemy1HitRate": 0.2,
        "enemy2HitRate": 0.24,
        "enemyChainRate": 0.3,
        "gaugeDrainMult": 1.38,
        "turnRate": 0.56
      },
      "floorCode": "8-2",
      "gimmicks": {
        "assistAfterFails": 5,
        "barrageMode": false,
        "darknessMode": true
      },
      "id": "8-2",
      "lightningUnlocked": true,
      "stageNum": 8,
      "subStage": 2,
      "targetFloors": 105,
      "tauntHint": {
        "en": "[PLACEHOLDER] Quiz hint — to be written in Gemini",
        "ko": "[플레이스홀더] 퀴즈 힌트 — Gemini 작성 예정",
        "zh-CN": "[占位] 问答提示 — 待 Gemini 编写"
      },
      "themeZone": "zone4_throne",
      "type": "boss",
      "zoneName": {
        "en": "Throne Antechamber",
        "ko": "왕좌 앞 회랑",
        "zh-CN": "王座前厅"
      }
    },
    {
      "audio": {
        "bgmKey": "bgm_boss_final",
        "bpm": 142
      },
      "boss": {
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
      "bossId": "king_father",
      "chapter": 9,
      "difficulty": {
        "carpetRate": 0.2,
        "crackedRate": 0.168,
        "enemy1HitRate": 0.153,
        "enemy2HitRate": 0.14,
        "enemyChainRate": 0.182,
        "gaugeDrainMult": 1.21,
        "turnRate": 0.5
      },
      "floorCode": "9-1",
      "gimmicks": {
        "assistAfterFails": 5,
        "barrageMode": false,
        "darknessMode": false
      },
      "id": "9-1",
      "lightningUnlocked": true,
      "stageNum": 9,
      "subStage": 1,
      "targetFloors": 80,
      "taunt": {
        "en": "[PLACEHOLDER] The King (Father)'s taunt — to be written in Gemini",
        "ko": "[플레이스홀더] 폐하 (아버지)의 도발 대사 — Gemini 작성 예정",
        "zh-CN": "[占位] 陛下（父王）的挑衅台词——待Gemini撰写"
      },
      "tauntHint": {
        "en": "[PLACEHOLDER] The King (Father)'s taunt — to be written in Gemini",
        "ko": "[플레이스홀더] 폐하 (아버지)의 도발 대사 — Gemini 작성 예정",
        "zh-CN": "[占位] 陛下（父王）的挑衅台词——待Gemini撰写"
      },
      "themeZone": "zone4_throne",
      "type": "prelude",
      "zoneName": {
        "en": "The Royal Throne",
        "ko": "왕좌의 방",
        "zh-CN": "王座之间"
      }
    },
    {
      "actionTier": 3,
      "audio": {
        "bgmKey": "bgm_boss_final",
        "bpm": 144
      },
      "boss": {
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
      "bossId": "king_father",
      "bossType": "action",
      "carpetOffset": 8,
      "chapter": 9,
      "difficulty": {
        "carpetRate": 0.2,
        "crackedRate": 0.24,
        "enemy1HitRate": 0.18,
        "enemy2HitRate": 0.2,
        "enemyChainRate": 0.26,
        "gaugeDrainMult": 1.32,
        "turnRate": 0.52
      },
      "floorCode": "9-2",
      "gimmicks": {
        "assistAfterFails": 5,
        "barrageIntervalSec": 1.6,
        "barrageMode": true,
        "darknessMode": false
      },
      "id": "9-2",
      "lightningUnlocked": true,
      "stageNum": 9,
      "subStage": 2,
      "targetFloors": 110,
      "tauntHint": {
        "en": "(taunt placeholder)",
        "ko": "(도발 플레이스홀더)",
        "zh-CN": "(嘲讽占位)"
      },
      "themeZone": "zone4_throne",
      "type": "boss",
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
export const META_UNLOCKS = STAGES_DATA.metaUnlocks || [];

// Neutral number array handed to the engine (no theme names cross over).
// 18 entries: chapter prelude (X-1) + boss stage (X-2) per chapter.
export const STAGE_TARGETS = STAGES.map((s) => s.targetFloors);

// Cumulative target floor per stage:
// [50, 120, 175, 250, 310, 390, 455, 540, 610, 700, 772, 867, 942, 1042, 1120, 1225, 1305, 1415]
export const BOSS_FLOORS = STAGES.reduce((acc, s) => {
  acc.push((acc[acc.length - 1] || 0) + s.targetFloors);
  return acc;
}, []);

// Neutral per-stage params for the engine: stage type, lightning unlock,
// approach-carpet offset (boss stages only), difficulty/gimmick numbers, a
// skin key, and the boss pattern key + tuning numbers only — no boss/zone
// names cross over. patternKey selects one of the engine's existing boss
// patterns; hp/timeLimitSec/patternTier are data-driven so stage bosses are
// tuned here, not by the endless 100F cycle. carpetRate is carried for a
// future hook; the approach carpet length is carpetOffset
// (targetFloors - carpetOffset .. targetFloors, boss stages only).
export const STAGE_PARAMS = STAGES.map((s) => ({
  type: s.type,
  // 3·6·9 milestone split: quiz chapters go straight to VICTORY_TALK at
  // the target floor; action chapters (tier 1 RUSH / 2 PARRY / 3 RHYTHM)
  // run the 3-button boss fight first. Null on prelude stages.
  bossType: s.type === 'boss' ? (s.bossType || 'action') : null,
  actionTier: s.type === 'boss' && s.bossType === 'action'
    ? (s.actionTier || 1) : 0,
  lightningUnlocked: s.lightningUnlocked !== false,
  carpetOffset: s.type === 'boss' ? (s.carpetOffset || 0) : 0,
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
    patternTier: s.boss.patternTier || 0,
  },
  skinKey: s.themeZone,
  tutorial: s.tutorial ? { ...s.tutorial } : null,
  dashLesson: s.dashLesson ? { ...s.dashLesson } : null,
}));

// Which story stage a given absolute floor belongs to, plus in-stage progress.
// Past the last story target floor: endless mode (stage = null, 100F cycle).
// Note the boundary floor itself belongs to the stage that ends there;
// callers that just started the next stage must not downgrade on it.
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
