// JS mirror of dialogues.stage2.json (fetch of local JSON can be blocked under file:// / packaged builds).
// Regenerate when the JSON changes: keep both in sync.
export default {
  "bossId": "kagura",
  "chapter": 2,
  "choices": [
    {
      "correct": true,
      "en": "You made a mild bowl just for me. Thank you, Kagura. Join my party.",
      "id": "mild_bowl_thanks",
      "ko": "내 몫만 맵지 않게 따로 끓여줬구나. 고마워, 카구라 누나. 동료가 돼줘.",
      "reply": {
        "en": "…You noticed. Hmph. Eat well every day, and I'll come with you, kid.",
        "expr": "flustered",
        "ko": "…눈치챘냐. 흥, 매일 맛있게 먹어주면 따라가주지, 막내.",
        "speaker": "boss",
        "zh-CN": "……被你发现了。哼，每天好好吃饭，我就跟你走，小家伙。"
      },
      "requiresClue": "mild_soup",
      "zh-CN": "你特意为我煮了不辣的那碗。谢谢你，神乐姐。做我的同伴吧。"
    },
    {
      "correct": false,
      "en": "Oni food is obviously just spicy. A royal chef should cook something fancier!",
      "id": "oni_food_spicy",
      "ko": "오니가 만든 건 맵기만 할 게 뻔해. 왕실 요리사면 더 고급스럽게 만들어야지!",
      "reply": {
        "en": "Fancy? Insult my soup and you fly out with the banquet table!",
        "expr": "angry",
        "ko": "고급? 내 수프를 모욕한 놈은 연회상째 날아가라!",
        "speaker": "boss",
        "zh-CN": "高级？敢侮辱我的汤，就连宴会桌一起飞出去吧！"
      },
      "zh-CN": "鬼族做的菜肯定只有辣。王室主厨就该做得更高级！"
    }
  ],
  "clues": [
    {
      "en": "the mild soup kept warm for the youngest prince",
      "id": "mild_soup",
      "ko": "막내 몫으로 따뜻하게 데워둔 맵지 않은 수프",
      "zh-CN": "为小王子温着的不辣的汤"
    }
  ],
  "lines": [
    {
      "en": "Hmph, not bad, kid. But nobody passes my banquet hall without tasting my cooking.",
      "expr": "normal",
      "ko": "흥, 제법이네 막내. 그래도 내 요리를 맛보기 전엔 대연회장을 못 지나가.",
      "speaker": "boss",
      "zh-CN": "哼，不错嘛，小家伙。不过不尝我的菜，谁也别想过这宴会厅。"
    },
    {
      "en": "The King and your sisters take one bite and leave without a word. That's life for an oni chef.",
      "expr": "normal",
      "ko": "폐하도 누님들도 한 입 먹고 말없이 나가버려. 오니 요리사는 원래 그런 거지.",
      "speaker": "boss",
      "zh-CN": "父王和姐姐们吃一口就一声不吭地走了。鬼族厨师就是这样。"
    },
    {
      "en": "(Clue: beside the huge banquet, one small bowl of mild soup is kept warm. A note says: for the youngest.)",
      "expr": "normal",
      "ko": "(단서: 거대한 연회상 한쪽, 맵지 않은 작은 수프 그릇만 따뜻하게 데워져 있다. '막내 몫' 쪽지가 붙어 있다.)",
      "speaker": "hero",
      "zh-CN": "（线索：盛大的宴会桌旁，只有一小碗不辣的汤还温着，上面贴着“小王子份”。）"
    },
    {
      "en": "Well? Eat. Cry because it's spicy, and you're going straight downstairs.",
      "expr": "tease",
      "ko": "자, 먹어봐. 맵다고 울면 그대로 아래층행이다.",
      "speaker": "boss",
      "zh-CN": "来，吃吧。要是辣哭了，就直接送你下楼。"
    }
  ],
  "name": {
    "en": "Kagura",
    "ko": "카구라",
    "zh-CN": "神乐"
  },
  "note": "왕실 탑 2F 보스 왕실 요리사 카구라(오니) 대사 가안. 이름은 stages.json 플레이스홀더와 맞춘다. core에는 테마명을 넣지 않는다."
};
