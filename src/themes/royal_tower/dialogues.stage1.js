// JS mirror of dialogues.stage1.json (fetch of local JSON can be blocked under file:// / packaged builds).
// Regenerate when the JSON changes: keep both in sync.
export default {
  "bossId": "rabi",
  "chapter": 1,
  "choices": [
    {
      "correct": true,
      "en": "Join my party, and I'll drink your warm milk every day.",
      "id": "join_party_milk",
      "ko": "내 동료가 돼주면 매일 네가 끓여준 우유 마실게.",
      "reply": {
        "en": "R-really?! Every day? …Then it's a promise, Your Highness. I'll come with you!",
        "expr": "love",
        "ko": "저, 정말요?! 매일요? …그럼 약속이에요, 도련님. 같이 가드릴게요!",
        "speaker": "boss",
        "zh-CN": "真、真的吗？！每天都喝？……那就说好了，殿下。我跟您走！"
      },
      "requiresClue": "warm_milk",
      "zh-CN": "做我的同伴吧，我每天都会喝你热的牛奶。"
    },
    {
      "correct": false,
      "en": "Stop treating me like a baby! I'm the heir to the throne!",
      "id": "not_a_baby",
      "ko": "아기 취급하지 마! 나 이래 봬도 왕위 계승자라고!",
      "reply": {
        "en": "…Heirs who skip their milk get sent back down. Bye-bye, Your Highness!",
        "expr": "angry",
        "ko": "…우유 안 마시는 계승자는 아래로 내려보내요. 안녕히 가세요, 도련님!",
        "speaker": "boss",
        "zh-CN": "……不喝牛奶的继承人，要被送回楼下哦。再见啦，殿下！"
      },
      "zh-CN": "别把我当小孩子！我可是王位继承人！"
    }
  ],
  "clues": [
    {
      "en": "warm milk",
      "id": "warm_milk",
      "ko": "따뜻한 우유",
      "zh-CN": "热牛奶"
    }
  ],
  "lines": [
    {
      "en": "Your Highness! Running up the stairs that fast is dangerous! Did you drink your milk before coming up?",
      "expr": "normal",
      "ko": "도련님! 계단을 그렇게 빨리 뛰시면 다치세요! 우유는 드시고 올라오신 거예요?",
      "speaker": "boss",
      "zh-CN": "殿下！跑楼梯跑这么快会受伤的！您喝过牛奶才上来的吗？"
    },
    {
      "en": "I'm Rabi, the trainee maid of the first floor. The head maid said nobody passes without finishing their milk.",
      "expr": "normal",
      "ko": "저는 1층 수습 메이드 라비예요. 메이드장님이 우유를 다 마시지 않으면 아무도 못 지나간다고 하셨어요.",
      "speaker": "boss",
      "zh-CN": "我是1楼的见习女仆拉比。女仆长说，不喝完牛奶谁都不能过去。"
    },
    {
      "en": "(Clue: she keeps glancing at the warm milk she made. She wants someone to drink it.)",
      "expr": "normal",
      "ko": "(단서: 라비는 자기가 끓인 따뜻한 우유를 자꾸 힐끔거린다. 누군가 마셔주길 바라는 눈치다.)",
      "speaker": "hero",
      "zh-CN": "（线索：拉比一直偷瞄自己热的牛奶，好像很希望有人喝掉它。）"
    },
    {
      "en": "So… what will you do, Your Highness?",
      "expr": "normal",
      "ko": "그래서… 어떻게 하실 거예요, 도련님?",
      "speaker": "boss",
      "zh-CN": "所以……殿下打算怎么办呢？"
    }
  ],
  "name": {
    "en": "Rabi",
    "ko": "라비",
    "zh-CN": "拉比"
  },
  "note": "왕실 탑 테마 확정. 1F 보스 수습 메이드 라비(토끼 수인) 대사 가안. core에는 테마명을 넣지 않고 이 파일 같은 테마 데이터로만 교체한다."
};
