import { BookPage } from './types';

export const bookPages: BookPage[] = [
  {
    id: "cover",
    pageNumber: "01",
    titleEn: "My First Body",
    titleZh: "我的第一本身体认知书",
    titleZhy: "我的第一本身體認知書",
    storyEn: "Welcome to my body! Let's explore together and see how amazing we are from head to toe!",
    storyZh: "欢迎来到我的身体世界！让我们一起探索，看看我们从头到脚有多么神奇吧！",
    storyZhy: "歡迎嚟到我嘅身體世界！等我哋一齊探索，睇吓我哋由頭到腳有幾神奇啦！",
    funFactEn: "Every day, our bodies help us play, learn, grow, and explore the beautiful world around us!",
    funFactZh: "我们的身体每天都在帮我们玩耍、学习、成长，以及探索这个美丽的世界！",
    funFactZhy: "我哋嘅身體每日都幫我哋玩耍、學習、成長，同埋探索呢個美麗嘅世界！",
    bgColor: "bg-[#FDFBF7]", // Premium warm milk-white background
    accentColor: "#DE9E36", // Golden-yellow
    textColor: "text-[#4A3E3D]", // Warm deep brown-gray
    emoji: "👶",
    soundEffect: "happy",
    markerX: 50,
    markerY: 20,
    interactiveDetails: [
      {
        labelEn: "Baby Head",
        labelZh: "小脑袋",
        labelZhy: "細細個嘅腦袋",
        descriptionEn: "Inside is the clever brain!",
        descriptionZh: "里面藏着聪明的大脑！",
        descriptionZhy: "入面藏住聰明嘅大腦！",
        x: 50,
        y: 15
      },
      {
        labelEn: "Little Shoulder",
        labelZh: "小肩膀",
        labelZhy: "細細個嘅膊頭",
        descriptionEn: "Up and down, shrug shrug shrug!",
        descriptionZh: "耸耸肩，一上一下真好玩！",
        descriptionZhy: "聳聳膊頭，一上一下真係好好玩！",
        x: 35,
        y: 40
      }
    ]
  },
  {
    id: "eyes",
    pageNumber: "02",
    titleEn: "Bright Eyes",
    titleZh: "明亮的眼睛",
    titleZhy: "閃令令嘅眼睛",
    storyEn: "These are my eyes. They twinkle like bright tiny stars! I use them to see your beautiful, warm smile.",
    storyZh: "这是我的眼睛。它们像闪亮的小星星！我用它们来看你美丽温暖的笑容。",
    storyZhy: "呢度係我嘅眼睛，閃吓閃吓好似粒粒小明星咁！我用佢哋嚟睇你溫暖又美麗嘅笑容。",
    funFactEn: "Did you know? Blinking keeps our eyes clean and wet, so we can see everything clearly!",
    funFactZh: "你知道吗？眨眼睛能保持眼睛清洁和湿润，这样我们就能把世界看得清清楚楚！",
    funFactZhy: "你知唔知？眨吓眼可以幫對眼保持乾淨同濕潤，咁我哋就可以將世界睇得清清楚楚啦！",
    bgColor: "bg-[#F5F9FD]", // Soft light sky blue
    accentColor: "#4A90E2", // Soft pastel blue
    textColor: "text-[#2C3E50]",
    emoji: "👀",
    soundEffect: "sparkle",
    markerX: 50,
    markerY: 24,
    interactiveDetails: [
      {
        labelEn: "Left Eye",
        labelZh: "左眼",
        labelZhy: "左眼",
        descriptionEn: "Blink, blink, like a little star!",
        descriptionZh: "眨呀眨，像一颗小星星！",
        descriptionZhy: "眨呀眨，好似一粒細細個嘅星星！",
        x: 43,
        y: 24
      },
      {
        labelEn: "Right Eye",
        labelZh: "右眼",
        labelZhy: "右眼",
        descriptionEn: "Look carefully, what can you find?",
        descriptionZh: "仔细看，你能发现什么？",
        descriptionZhy: "睇真啲，你搵到啲咩？",
        x: 57,
        y: 24
      },
      {
        labelEn: "Cute Eyebrows",
        labelZh: "软软的眉毛",
        labelZhy: "軟林林嘅眉毛",
        descriptionEn: "They move when we are surprised!",
        descriptionZh: "当我们感到惊讶时，它们会动哟！",
        descriptionZhy: "當我哋覺得驚訝嘅時候，佢哋會郁㗎！",
        x: 50,
        y: 16
      }
    ]
  },
  {
    id: "ears",
    pageNumber: "03",
    titleEn: "Cute Ears",
    titleZh: "可爱的耳朵",
    titleZhy: "得意嘅耳仔",
    storyEn: "These are my ears. They listen to sweet morning melodies, birds chirping, and mum's soft lullabies.",
    storyZh: "这是我的耳朵。它们听清晨欢快的曲子、小鸟的啼鸣，还有妈妈温柔的摇篮曲。",
    storyZhy: "呢度係我嘅耳仔。佢哋會聽清晨輕快嘅歌曲、雀仔唱歌，同埋媽媽溫柔嘅搖籃曲。",
    funFactEn: "Our ears even keep working while we sleep, keeping watch over us and listening to the night!",
    funFactZh: "在睡觉的时候，我们的耳朵其实还在工作，默默守护并听着夜晚的声音呢！",
    funFactZhy: "喺我哋訓覺嘅時候，我哋嘅耳仔其實仲做緊野，默默守護兼聽住夜晚嘅聲音架！",
    bgColor: "bg-[#FCF5FA]", // Gentle pale rose
    accentColor: "#D085AF", // Muted magenta-rose
    textColor: "text-[#4A3041]",
    emoji: "👂",
    soundEffect: "jingle",
    markerX: 30,
    markerY: 26,
    interactiveDetails: [
      {
        labelEn: "Listening Ear",
        labelZh: "大耳朵",
        labelZhy: "大耳仔",
        descriptionEn: "Twitch twitch! Hearing happy sounds.",
        descriptionZh: "小耳朵，听到了世界上最幸福的声音。",
        descriptionZhy: "小耳仔，聽倒世界上最幸福嘅聲音。",
        x: 28,
        y: 26
      },
      {
        labelEn: "Soft Earlobe",
        labelZh: "软乎乎的耳垂",
        labelZhy: "軟腍腍嘅耳珠",
        descriptionEn: "Squishy, squishy, like soft dough!",
        descriptionZh: "捏一捏，像一团软软的面团！",
        descriptionZhy: "捏一捏，好似一團軟綿綿嘅粉糰！",
        x: 31,
        y: 32
      }
    ]
  },
  {
    id: "nose",
    pageNumber: "04",
    titleEn: "Button Nose",
    titleZh: "纽扣小鼻子",
    titleZhy: "鈕扣小鼻哥",
    storyEn: "This is my nose. It goes sniff, sniff, sniff! I use it to smell chocolate cake and lovely sweet flowers.",
    storyZh: "这是我的鼻子。吸、吸、吸！我用它闻香喷喷的巧克力蛋糕和美丽芬芳的花朵。",
    storyZhy: "呢度係我嘅鼻哥。索、索、索！我用佢嚟聞香噴噴嘅朱古力蛋糕同美麗芬芳嘅花香。",
    funFactEn: "Our nose is super smart! It can remember thousands of different smells easily!",
    funFactZh: "我们的鼻子超级聪明！它能轻轻松松记住成千上万种不同的味道！",
    funFactZhy: "我哋嘅鼻哥超級聰明！佢可以舒舒服服記住成千上萬種唔同嘅味道！",
    bgColor: "bg-[#F6FAF4]", // Soft sage green
    accentColor: "#7CB342", // Light pastel green
    textColor: "text-[#2E4A1C]",
    emoji: "👃",
    soundEffect: "pop",
    markerX: 50,
    markerY: 29,
    interactiveDetails: [
      {
        labelEn: "Nose Tip",
        labelZh: "鼻尖儿",
        labelZhy: "鼻哥尖",
        descriptionEn: "Boop! Soft and round like a little button.",
        descriptionZh: "啵！圆圆软软的，就像一颗小纽扣。",
        descriptionZhy: "啵！圓圓軟軟，好似一粒細細個嘅鈕扣。",
        x: 50,
        y: 29
      },
      {
        labelEn: "Sniffling Nostrils",
        labelZh: "呼呼的鼻孔",
        labelZhy: "呼呼嘅鼻哥窿",
        descriptionEn: "Breathing in fresh morning air!",
        descriptionZh: "呼、吸，吸入清晨最新鲜的空气！",
        descriptionZhy: "呼、吸，吸入清晨最新鮮嘅空氣！",
        x: 50,
        y: 33
      }
    ]
  },
  {
    id: "mouth",
    pageNumber: "05",
    titleEn: "Smiling Mouth",
    titleZh: "微笑的嘴巴",
    titleZhy: "笑口常開嘅嘴巴",
    storyEn: "This is my mouth. Ahhh... it opens wide to eat crunchy carrots, talk to friends, and sing happy little tunes!",
    storyZh: "这是我的嘴巴。啊——张大大的！它用来吃脆脆的胡萝卜、和朋友说话，还唱快乐的小歌儿！",
    storyZhy: "呢個係我嘅嘴巴。呀——擘到大一大！用嚟食爽脆嘅紅蘿蔔、同朋友仔講嘢，同埋唱快樂嘅歌仔！",
    funFactEn: "Smiling uses fewer muscles than frowning! It spreads happy vibes immediately!",
    funFactZh: "微笑比皱眉消耗更少的肌肉喔！而且微笑能立刻让身边的每个人也感到快乐！",
    funFactZhy: "笑起嚟所用嘅肌肉比皺眉重要少！而且笑可以即刻令身邊嘅人都開心晒！",
    bgColor: "bg-[#FFF6F3]", // Soft creamy peach
    accentColor: "#FF8A65", // Warm peach orange
    textColor: "text-[#5D3025]",
    emoji: "👄",
    soundEffect: "cute",
    markerX: 50,
    markerY: 36,
    interactiveDetails: [
      {
        labelEn: "Sweet Lips",
        labelZh: "红润的嘴唇",
        labelZhy: "紅嘟嘟嘅嘴唇",
        descriptionEn: "Ready to give daddy and mummy a big kiss!",
        descriptionZh: "准备给爸爸妈妈送上一个大大的吻！",
        descriptionZhy: "準備好同爸爸媽媽送上一個大大的飛吻！",
        x: 50,
        y: 36
      },
      {
        labelEn: "Shiny Tiny Teeth",
        labelZh: "亮晶晶的牙齿",
        labelZhy: "閃令令嘅牙齒",
        descriptionEn: "We brush them twice a day to keep them healthy!",
        descriptionZh: "我们每天刷两次牙，保护它们白白健健康康！",
        descriptionZhy: "我哋一日刷兩次牙，保護兩排牙齒白雪雪健健康康！",
        x: 50,
        y: 38
      },
      {
        labelEn: "Wiggling Tongue",
        labelZh: "调皮的舌头",
        labelZhy: "曳曳嘅條脷",
        descriptionEn: "Taste yummy sweets, sours, and delish meals!",
        descriptionZh: "尝一尝甜滋滋、酸溜溜的美味食物！",
        descriptionZhy: "試嚇甜椰椰、酸溜溜嘅美味食物！",
        x: 50,
        y: 40
      }
    ]
  },
  {
    id: "hands",
    pageNumber: "06",
    titleEn: "Wiggling Hands",
    titleZh: "摆动的小手",
    titleZhy: "郁嚇郁嚇嘅小手",
    storyEn: "These are my hands. Wiggle, wiggle, wave, wave! They give warmest high-fives and make happy clapping sounds.",
    storyZh: "这是我的手。动一动，扭一扭，挥挥手！它们会拍出最欢快的声音，还会送上温暖的击掌！",
    storyZhy: "呢度係我嘅手。郁下郁下、揮下揮下！拍拍手可以拍出最歡樂嘅聲，仲會送上溫暖嘅 Give Me Five！",
    funFactEn: "Each hand has five fingers, and every single fingerprint is completely unique in the world!",
    funFactZh: "每只手有五个手指头。世界上每个人的指纹都是独一无二的，你是最特别的！",
    funFactZhy: "每隻手有五隻手指。世界上每個人嘅指紋都係獨一無二嘅，你係最特別嘅一個！",
    bgColor: "bg-[#FAFAF0]", // Pale chamomile yellow
    accentColor: "#D4C843", // Warm chamomile yellow
    textColor: "text-[#4A4518]",
    emoji: "✋",
    soundEffect: "bounce",
    markerX: 20,
    markerY: 53,
    interactiveDetails: [
      {
        labelEn: "Five Tiny Fingers",
        labelZh: "五根小手指",
        labelZhy: "五隻小手指",
        descriptionEn: "One, two, three, four, five! Count them!",
        descriptionZh: "一、二、三、四、五！一起来数数！",
        descriptionZhy: "一、二、三、四、五！一齊嚟數數！",
        x: 18,
        y: 53
      },
      {
        labelEn: "Soft Palmar Palm",
        labelZh: "暖呼呼的手掌",
        labelZhy: "暖笠笠嘅手板",
        descriptionEn: "Super soft for holding toys!",
        descriptionZh: "软软嫩嫩的，能握住最喜欢的玩具！",
        descriptionZhy: "軟綿綿，可以握住最鍾意嘅玩具！",
        x: 23,
        y: 54
      }
    ]
  },
  {
    id: "tummy",
    pageNumber: "07",
    titleEn: "Soft Tummy",
    titleZh: "软软的肚子",
    titleZhy: "軟淋淋嘅肚仔",
    storyEn: "This is my tummy. Rumble-rumble, it says! It is so soft and ticklish. Tickle tickle, giggles incoming!",
    storyZh: "这是我的小肚子. 呼噜噜——肚子叫啦！这里软软的，最怕挠痒痒，挠一挠就哈哈大笑！",
    storyZhy: "呢個係我嘅小肚仔。咕嚕咕嚕，肚餓啦！呢度軟綿綿，最驚比人搞隔肋底或者搞身癢，搞兩下就哈哈大笑！",
    funFactEn: "Inside our tummy is the stomach, which turns yummy food into energy to help us run and bounce!",
    funFactZh: "在我们肚子里面有小胃。它能够把好吃的食物转换成满满的能量，让我们跑跑跳跳！",
    funFactZhy: "喺我哋肚仔入面有胃仔。佢可以將好食嘅食物轉化成滿滿嘅能量，等我哋跑跑跳跳！",
    bgColor: "bg-[#FAFAFA]", // Premium off-white
    accentColor: "#90A4AE", // Calm slate gray
    textColor: "text-[#2B3A42]",
    emoji: "🤰",
    soundEffect: "warm",
    markerX: 50,
    markerY: 57,
    interactiveDetails: [
      {
        labelEn: "Belly Button",
        labelZh: "肚脐眼",
        labelZhy: "肚臍眼",
        descriptionEn: "Boop! In the middle of my round tummy.",
        descriptionZh: "嘟！长在圆滚滚小肚子的最中间，超级可爱。",
        descriptionZhy: "嘟！生喺圓滾滾肚仔嘅中間，超級有型。",
        x: 50,
        y: 57
      },
      {
        labelEn: "Tickle Zone",
        labelZh: "挠痒痒敏感区",
        labelZhy: "敏感怕痕區",
        descriptionEn: "Guaranteed to make you laugh out loud!",
        descriptionZh: "只要轻轻一碰，肯定就会哈哈大笑！",
        descriptionZhy: "只要輕輕一掂，肯定會笑到收唔到聲！",
        x: 42,
        y: 55
      }
    ]
  },
  {
    id: "legs",
    pageNumber: "08",
    titleEn: "Strong Legs",
    titleZh: "强壮的腿腿",
    titleZhy: "強壯嘅對腳",
    storyEn: "These are my legs. Step, step, slide, run! They help me jump up high and stomp on crunchy autumn leaves.",
    storyZh: "这是我的腿。一步、两步、走一走、跑一跑！它们帮我跳得高高的，还能踩踏脆脆的秋叶。",
    storyZhy: "呢度係我嘅腳腳。一步、兩步、行下、跑下！佢哋幫我跳到高一高，仲可以踩踩下爽脆嘅秋葉。",
    funFactEn: "Our leg bones (femurs) are the strongest and longest bones in our entire body!",
    funFactZh: "我们大腿上的骨头（股骨）是整个身体里最强壮、也是最长的一根骨头喔！",
    funFactZhy: "我哋大腿嘅骨（股骨）係成個身體入面最硬、同埋最長嘅一條骨嚟㗎！",
    bgColor: "bg-[#F3FAF8]", // Pale mint teal
    accentColor: "#26A69A", // Minty teal
    textColor: "text-[#10433E]",
    emoji: "🦵",
    soundEffect: "bounce",
    markerX: 42,
    markerY: 78,
    interactiveDetails: [
      {
        labelEn: "Round Knee",
        labelZh: "圆圆的膝盖",
        labelZhy: "圓圓嘅膝頭哥",
        descriptionEn: "Like a little bridge, keeping our legs flexible!",
        descriptionZh: "像小桥梁一样，让我们的双腿活动自如！",
        descriptionZhy: "好似一條小橋咁，等我哋對腳活動自如！",
        x: 43,
        y: 74
      },
      {
        labelEn: "Squishy Calf",
        labelZh: "肉乎乎的小腿",
        labelZhy: "肉萌萌嘅小腿仔",
        descriptionEn: "They work hard when we run and slide!",
        descriptionZh: "我们在跑步和滑梯的时候它们非常努力哟！",
        descriptionZhy: "我哋跑步跑同玩滑梯嘅時候，佢哋好努力㗎！",
        x: 41,
        y: 84
      }
    ]
  },
  {
    id: "feet",
    pageNumber: "09",
    titleEn: "Tiny Feet",
    titleZh: "可爱的小脚丫",
    titleZhy: "得意嘅小腳丫",
    storyEn: "These are my feet. Tap, tap, tap, splash, splash! My tiny toes love to wiggle and guide me into sweet dreams.",
    storyZh: "这是我的脚。嗒，嗒，嗒，啪嗒，啪嗒！我的小脚趾喜欢动来动去，还喜欢踢水花玩呢！",
    storyZhy: "呢啲係我嘅腳仔。嗒、嗒、嗒，拍嗒、拍嗒！我嘅小腳趾鍾意郁嚟郁去，仲鍾意踢水花玩添！",
    funFactEn: "Our feet contain a quarter of all the bones in our body to keep us standing straight and steady!",
    funFactZh: "我们的双脚包含了全身整整四分之一的骨头，用来帮我们站得又直又稳！",
    funFactZhy: "我哋對腳板包含咗全身整整四分之一嘅骨頭，專門幫我哋企得又直又穩！",
    bgColor: "bg-[#F7F4FD]", // Pale warm lavender
    accentColor: "#8E24AA", // Pastel violet and mauve
    textColor: "text-[#3A1444]",
    emoji: "👣",
    soundEffect: "wave",
    markerX: 43,
    markerY: 96,
    interactiveDetails: [
      {
        labelEn: "Ten Sweet Toes",
        labelZh: "十个小脚趾",
        labelZhy: "十隻小腳趾",
        descriptionEn: "Wiggle them all at once! Tickle time!",
        descriptionZh: "一起动一动它们！又是抓痒痒的时间啦！",
        descriptionZhy: "一齊郁嚇佢哋！又到抓痕癢嘅時間啦！",
        x: 50,
        y: 96
      },
      {
        labelEn: "Soft Heel",
        labelZh: "软软的脚后跟",
        labelZhy: "軟軟嘅腳後跟",
        descriptionEn: "Pounds the floor with a clean soft thump!",
        descriptionZh: "咚咚咚！在地板上踏出可爱的小脚步！",
        descriptionZhy: "咚咚咚！喺地板上踏出得意嘅小腳步！",
        x: 42,
        y: 92
      }
    ]
  },
  {
    id: "song",
    pageNumber: "10",
    titleEn: "Bilingual Body Song",
    titleZh: "双语身体律动歌",
    titleZhy: "雙語身體律動歌",
    storyEn: "Eyes, eyes, blink blink blink. Ears, ears, listen and hear. Nose, nose, sniff sniff sniff. Mouth, mouth, sing a sweet song! Hands, hands, clap clap clap. Tummy, tummy, tickle and laugh. Legs, legs, run and jump high. Feet, feet, stamp stamp stamp. We love our body from head to toe!",
    storyZh: "眼睛眼睛眨眨眨。耳朵耳朵听一听。鼻子鼻子闻一闻。嘴巴嘴巴唱个歌！双手双手拍拍手。小肚子小肚子笑哈哈。双腿双腿跳跳高。双脚双脚踏踏步。我们爱全身每一处，从头到脚！",
    storyZhy: "眼睛眼睛眨呀眨。耳仔耳仔聽一聽。鼻哥鼻哥聞一聞。嘴巴嘴巴唱隻歌！雙手雙手拍拍手。小肚仔小肚仔笑哈哈。雙腳雙腳跳一跳。雙腳雙腳踩一踩。我哋愛全身每一處，由頭到腳！",
    funFactEn: "Singing and moving our body parts together improves baby memory, rhythms, and deepens cognitive connections! Let's tap 'Play Tune' and bounce along!",
    funFactZh: "配合动作唱歌可以提升宝宝的韵律感和记忆力，还能加深对身体部位的认知哦！来点击发音一起律动唱歌吧！",
    funFactZhy: "配合動作唱歌可以提升BB嘅韻律感同記憶力，仲可以加深對身體部位嘅認知添！黎點擊唱隻歌仔一齊郁下啦！",
    bgColor: "bg-[#FFFDEB]", // Cozy golden cream warm
    accentColor: "#DE6B48", // Warm coral-red
    textColor: "text-[#4A2015]",
    emoji: "🎵",
    soundEffect: "jingle",
    markerX: 50,
    markerY: 50,
    interactiveDetails: [
      {
        labelEn: "Music Notes",
        labelZh: "欢跃音符",
        labelZhy: "歡躍音符",
        descriptionEn: "Tap to feel the melody, wiggle your fingers!",
        descriptionZh: "点击感受开心的音乐，动动你的手指吧！",
        descriptionZhy: "點擊感受開心嘅音樂，動動你嘅手指啦！",
        x: 50,
        y: 45
      }
    ]
  }
];
