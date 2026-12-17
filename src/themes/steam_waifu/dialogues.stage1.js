// Generated mirror of dialogues.stage1.json for file:// and packaged builds
// where fetch() of local JSON may be blocked. Edit the JSON, then regenerate this file.
export default {
  "bossId": "stage1_placeholder",
  "choices": [
    {
      "correct": false,
      "en": "Pull her tail to get her attention",
      "id": "pull_tail",
      "ko": "꼬리를 잡아당겨 관심을 끈다",
      "reply": {
        "en": "Kya?! The tail… is… OFF LIMITS!!",
        "expr": "angry",
        "ko": "꺅?! 꼬리는… 절대… 안 돼!!",
        "speaker": "boss",
        "zh-CN": "呀？！尾巴……绝对……不行！！"
      },
      "zh-CN": "拽一下尾巴引起注意"
    },
    {
      "correct": true,
      "en": "Hand over the dango skewer you found",
      "id": "give_dango",
      "ko": "주운 당고 꼬치를 건넨다",
      "reply": {
        "en": "Huh…? My dango! …Hmph, not bad. Fine, I'll come with you.",
        "expr": "love",
        "ko": "어…? 내 당고! …흥, 제법이네. 좋아, 같이 가줄게.",
        "speaker": "boss",
        "zh-CN": "咦……？我的团子！……哼，还挺能干。好吧，我跟你走。"
      },
      "requiresClue": "dango_skewer",
      "zh-CN": "把捡到的团子串递给她"
    }
  ],
  "clues": [
    {
      "en": "dango skewer",
      "id": "dango_skewer",
      "ko": "당고 꼬치",
      "zh-CN": "团子串"
    }
  ],
  "lines": [
    {
      "en": "Oh my, you really climbed to floor 100? All nine tails are surprised.",
      "expr": "normal",
      "ko": "어머, 100층까지 진짜로 올라왔네? 꼬리 아홉 개가 다 놀랐잖아.",
      "speaker": "boss",
      "zh-CN": "哎呀，你真的爬到100层了？九条尾巴都吓了一跳。"
    },
    {
      "en": "By the way… did you see my dango skewer on the way up? I dropped it somewhere.",
      "expr": "normal",
      "ko": "근데 말이야… 올라오는 길에 내 당고 꼬치, 봤어? 분명 어딘가 떨어뜨렸는데.",
      "speaker": "boss",
      "zh-CN": "对了……你上来的路上，看到我的团子串了吗？我肯定掉在哪儿了。"
    },
    {
      "en": "(Clue: the dango skewer you picked up while climbing is in your pocket.)",
      "expr": "normal",
      "ko": "(단서: 등반 중에 주운 당고 꼬치가 주머니에 있다.)",
      "speaker": "hero",
      "zh-CN": "（线索：爬楼时捡到的团子串就在口袋里。）"
    },
    {
      "en": "Now, the final test. If you want me to come with you… what will you do?",
      "expr": "normal",
      "ko": "자, 마지막 시험. 나랑 같이 가고 싶으면… 어떻게 할래?",
      "speaker": "boss",
      "zh-CN": "好了，最后一道考验。想跟我一起走的话……你会怎么做？"
    }
  ],
  "name": {
    "en": "Miho",
    "ko": "미호",
    "zh-CN": "美狐"
  },
  "note": "테마 미확정 가안. core에는 테마명을 넣지 않고, 이 파일 같은 테마 데이터로만 교체한다."
};
