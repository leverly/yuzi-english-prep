// 初一英语 · 期末语法复习「单项选择 100 题」练习卷
//
// 来源：初一英语-期末语法复习单选100题-练习卷.pdf（7 页，A4）
//   ⚠ 原卷只有答题卡，**没有答案区**。这里每题的 key、exp、err 都是逐题推导，
//   不是官方答案；页面必须标明「答案与解析为本站逐题推导」。
//   题面（stem/opts）由 PDF 文本逐行解析得到，可用 verify 的题面溯源断言复核。
//
// 字段：
//   no    卷面题号 1..100
//   fam   语法类（本页独立分类，见 GRAM100_FAMS；不改动真题族的 FAM_DEFS）
//   point 具体考点，人读用
//   stem  题干，空格位用 ______
//   opts  4 个选项（A-D）
//   key   正确项下标（0..3）
//   exp   解析：为什么选它
//   err   干扰项错因，与 opts 等长，正确项为 null
//
// 纪律：键位必须与 opts 对齐；每题只能有一个 null（即正确项）；错因指向「选这项时想错了什么」。

export const GRAM100_ITEMS = [
  { no: 1, fam: "f-pron", point: "物主代词 his", stem: "— What's your father's favourite sport? — ______ favourite sport is swimming.", opts: ["Your", "His", "Our", "Her"], key: 1, exp: "问的是 father（爸爸）的运动，物主代词用 his；主语是第三人称单数男性。", err: ["Your 是「你的」，问句问的是爸爸，不是听话人", null, "Our 是「我们的」，爸爸一个人对不上 our", "Her 指女性"] },
  { no: 2, fam: "f-prep", point: "钟点前用 at", stem: "Julie is from the UK. Her school day starts ______ 9:00 a.m.", opts: ["in", "on", "at", "of"], key: 2, exp: "具体钟点（9:00 a.m.）前用 at。", err: ["in 接月份、年份、季节，或 in the morning / afternoon / evening", "on 接具体某天（星期、日期），不接钟点", null, "of 表所属，不表时间点"] },
  { no: 3, fam: "f-modal", point: "情态动词 Can 提问", stem: "— ______ your brother play the piano? —Yes, he can.", opts: ["Can", "Must", "Need", "Should"], key: 0, exp: "答语 Yes, he can 说明问的是「会不会」，用 Can 提问。", err: [null, "Must 提问的答语应是 Yes, he must / No, he needn't", "Need 提问的答语应是 Yes, he must / No, he needn't", "Should 问的是「应该」，不是能力"] },
  { no: 4, fam: "f-whq", point: "频率 How often", stem: "— ______ do you tidy your room? —Once a week.", opts: ["How long", "How many", "How much", "How often"], key: 3, exp: "答语 Once a week 是频率，问频率用 How often。", err: ["How long 问时长或长度", "How many 问可数数量", "How much 问价格或不可数数量", null] },
  { no: 5, fam: "f-conj", point: "转折连词 but", stem: "My room is small, ______ it is quiet and beautiful.", opts: ["for", "but", "so", "or"], key: 1, exp: "前后两句是转折：房间小，但安静漂亮，用 but。", err: ["for 表原因，不表转折", null, "so 表结果，前后不是因果", "or 表选择，两句不是二选一"] },
  { no: 6, fam: "f-whq", point: "how to get to", stem: "—Excuse me, can you tell me ______ to get to the post office, please? —Of course. Walk up Kingswell Street and turn left onto Green Road.", opts: ["where", "when", "how", "why"], key: 2, exp: "答语给的是路线（walk up… turn left…），问方式用 how to get to。", err: ["where 问地点，后面不能接 to get to", "when 问时间", null, "why 问原因，答语不是 because"] },
  { no: 7, fam: "f-therebe", point: "there be 复数", stem: "— ______ there any places for sports in your neighbourhood? —Yes, there ______ .", opts: ["Is; are", "Are; are", "Is; is", "Are; is"], key: 1, exp: "places 是复数，问句用 Are there；答语 Yes, there are 与问句一致。", err: ["第一空 Is 与复数 places 不一致", null, "两空都用 is，与复数 places 不一致", "第二空 is 与复数答语不一致"] },
  { no: 8, fam: "f-agree", point: "have got 三单", stem: "—How many lessons ______ Tina ______ every day? —Six.", opts: ["have; got", "has; got", "have; get", "has; get"], key: 1, exp: "Tina 是第三人称单数，have got 要说成 has got。", err: ["have 与三单主语 Tina 不一致", null, "get 不是 have got 的第二部分", "has 对了，但第二部分应是 got"] },
  { no: 9, fam: "f-tense", point: "现在进行时", stem: "—What is Ben doing now? —He ______ for his dictionary.", opts: ["is looking", "looks", "will look", "looked"], key: 0, exp: "now 和 What is Ben doing 都提示现在进行时，用 is looking。", err: [null, "looks 是一般现在时，不表示此刻正在做", "will look 是将来时", "looked 是过去时"] },
  { no: 10, fam: "f-agree", point: "一般现在时三单", stem: "There is a new playing field near Chen Yan's living place and she often ______ tennis there with her friends.", opts: ["is playing", "will play", "plays", "played"], key: 2, exp: "often 表经常，用一般现在时；主语 she 是三单，动词加 s。", err: ["is playing 是现在进行时，与 often 冲突", "will play 是将来时", null, "played 是过去时"] },
  { no: 11, fam: "f-whq", point: "Does 提问 + be 动词", stem: "— ______ Tom want to join the Ping-pong Club? —Yes. And he ______ an active student.", opts: ["Does; doesn't", "Does; isn't", "Is; does", "Does; is"], key: 3, exp: "第一空后有实义动词 want，一般疑问句用 Does；第二空 he 与 an active student 是系表结构，用 is。", err: ["第二空 doesn't 与后文 he is an active student 矛盾", "第二空 isn't 把句子说成否定", "第一空 Is 不能带实义动词 want", null] },
  { no: 12, fam: "f-comm", point: "答语回答职业", stem: "—What do you want to be in the future? —I hope ______ .", opts: ["I can be a scientist", "I'm crazy about reading", "swimming is my favorite sport", "I'm curious about making model planes"], key: 0, exp: "问句问「将来想做什么」，答语要回答职业；I can be a scientist 正好回应。", err: [null, "I'm crazy about reading 答的是爱好，不是职业", "swimming is my favorite sport 答的是运动", "I'm curious about making model planes 答的是兴趣"] },
  { no: 13, fam: "f-pron", point: "物主代词 her", stem: "Miss Li teaches me English. With ______ help, I can have a talk in English now.", opts: ["his", "her", "its", "their"], key: 1, exp: "Miss Li 是女老师，with her help = 在她的帮助下。", err: ["his 指男性", null, "its 指物", "their 指复数"] },
  { no: 14, fam: "f-noun", point: "不定冠词 + 定冠词", stem: "—Is there ______ trailer in front of the house? —Yes. ______ trailer is black.", opts: ["a; A", "an; An", "a; The", "an; The"], key: 2, exp: "trailer 以辅音音素开头，第一次提到用 a；第二句再提到同一辆，用 The 特指。", err: ["第二空 A 不表特指", "an 用于元音音素开头，trailer 不是", null, "第一空 an 用错，trailer 以 /t/ 开头"] },
  { no: 15, fam: "f-noun", point: "复数所有格", stem: "After ______ rest, he is better today.", opts: ["two days", "two day's", "two days'", "two day"], key: 2, exp: "「两天的休息」用复数名词所有格 two days'（以 s 结尾只加撇号）。", err: ["two days 缺所有格，不能直接修饰 rest", "two day's 是单数所有格，与 two 不一致", null, "two day 单复数都不对"] },
  { no: 16, fam: "f-noun", point: "共有所有格", stem: "This is ______ room. They get on well with each other.", opts: ["Lucy and Lily", "Lucy and Lily's", "Lucy's and Lily's", "Lucy's and Lily"], key: 1, exp: "两人共有一个房间（They get on well with each other），所有格只加在最后一个名字后。", err: ["缺所有格", null, "Lucy's and Lily's 表示各自拥有各自的房间", "Lily 后缺所有格"] },
  { no: 17, fam: "f-noun", point: "Millions of", stem: "______ people come to visit this beautiful city every year.", opts: ["Million of", "Millions of", "Two millions", "Two million of"], key: 1, exp: "表示「数百万的」用 Millions of + 复数名词；前面没有具体数字时 million 要加 s。", err: ["Million of 缺复数 s", null, "Two millions 有具体数字时 million 不加 s", "Two million of 有具体数字时不加 of"] },
  { no: 18, fam: "f-pron", point: "疑问句用 anything", stem: "—Did you buy ______ for your parents? —Yes, I bought two cups for them.", opts: ["nothing", "everything", "anything", "something"], key: 2, exp: "疑问句里表示「任何东西」用 anything。", err: ["nothing 表否定，与答语「买了两个杯子」矛盾", "everything 表全部，与只买两个杯子不符", null, "something 多用于肯定句，疑问句用 anything"] },
  { no: 19, fam: "f-prep", point: "against the rules", stem: "It is ______ the school rules to run in the hallway.", opts: ["against", "for", "at", "in"], key: 0, exp: "「违反校规」是 be against the school rules。", err: [null, "for 表支持", "at 不构成这个搭配", "in 不构成这个搭配"] },
  { no: 20, fam: "f-verb", point: "It’s time to do", stem: "It's time ______ the guitar now.", opts: ["play", "to play", "playing", "plays"], key: 1, exp: "It's time to do sth 是固定句型，用不定式。", err: ["play 是原形，缺 to", null, "playing 不用于 It's time 句型", "plays 是三单形式"] },
  { no: 21, fam: "f-prep", point: "absent from", stem: "Mr Wang was ill in hospital, so he was ______ the meeting.", opts: ["strict with", "different from", "angry with", "absent from"], key: 3, exp: "「缺席会议」是 be absent from the meeting。", err: ["strict with 是「对某人严格」", "different from 是「与……不同」", "angry with 是「生某人的气」", null] },
  { no: 22, fam: "f-conj", point: "因果 so", stem: "Tim likes to help others, ______ we all enjoy being with him.", opts: ["because", "but", "or", "so"], key: 3, exp: "前句是原因（Tim 爱帮人），后句是结果（大家都喜欢和他在一起），用 so。", err: ["because 表原因，语序反了", "but 表转折，两句不矛盾", "or 表选择", null] },
  { no: 23, fam: "f-conj", point: "否定句并列 or", stem: "—What does your mother look like? —She isn't heavy ______ thin. She is of medium build (中等身材).", opts: ["so", "or", "but", "and"], key: 1, exp: "否定句 isn't heavy 后面并列用 or：isn't heavy or thin = 既不胖也不瘦。", err: ["so 表结果", null, "but 表转折", "and 用于肯定句并列，否定句要用 or"] },
  { no: 24, fam: "f-noun", point: "不定冠词 an", stem: "There is ______ apple and two pears on the table.", opts: ["a", "an", "the", "/"], key: 1, exp: "apple 以元音音素开头，用 an。", err: ["a 用于辅音音素开头", null, "the 表特指，这里第一次提到", "/ 零冠词不能用于可数名词单数前"] },
  { no: 25, fam: "f-pron", point: "宾格 him", stem: "—Pan Zhanle won 2 gold medals (金牌) at the 2024 Paris Olympics. —I like ______ so much.", opts: ["he", "him", "his", "he's"], key: 1, exp: "like 是及物动词，后面接宾格 him。", err: ["he 是主格，不能作宾语", null, "his 是物主代词，后面要接名词", "he's 是 he is 的缩写，不是代词"] },
  { no: 26, fam: "f-pron", point: "名词性物主代词 mine", stem: "—Is this your T-shirt? —No, ______ is on the chair.", opts: ["myself", "my", "me", "mine"], key: 3, exp: "答语 No, ___ is on the chair 缺主语，用名词性物主代词 mine = my T-shirt。", err: ["myself 是反身代词，指自己", "my 是形容词性物主代词，后面必须接名词", "me 是宾格，不能作主语", null] },
  { no: 27, fam: "f-therebe", point: "there be 复数", stem: "There ______ some beautiful flowers on the teacher's desk.", opts: ["is", "has", "are", "have"], key: 2, exp: "flowers 是复数，there be 用 are。", err: ["is 用于单数", "has 是实义动词，不能用于 there be 句型", null, "have 同上，there be 句型不用 have"] },
  { no: 28, fam: "f-conj", point: "转折 but", stem: "I don't like running, ______ I like swimming.", opts: ["and", "but", "or", "so"], key: 1, exp: "不喜欢跑步 vs 喜欢游泳，前后是转折，用 but。", err: ["and 表并列，与语义相反", null, "or 表选择", "so 表结果"] },
  { no: 29, fam: "f-noun", point: "名词作定语 + 所有格", stem: "We take a ______ photo together every Spring Festival. But ______ photo was different.", opts: ["family's; this year's", "family; this year's", "family's; this year", "family; this year"], key: 1, exp: "「全家福」是 a family photo（family 作定语）；「今年的照片」用 this year's。", err: ["family's photo 是「某个家庭的照片」，不是全家福的固定说法", null, "第二空 this year 缺所有格", "两空都不对：family 作定语不加 's，今年的照片要 this year's"] },
  { no: 30, fam: "f-whq", point: "Where 问地点", stem: "— ______ is your office? —In New York City.", opts: ["What", "Who", "Where", "How"], key: 2, exp: "答语 In New York City 是地点，用 Where。", err: ["What 问「什么」", "Who 问人", null, "How 问方式或状态"] },
  { no: 31, fam: "f-word", point: "词义 notebook", stem: "You need a ______ to write down the key points in class.", opts: ["notebook", "watch", "map", "picture"], key: 0, exp: "「记下重点」需要笔记本 notebook。", err: [null, "watch 是手表，不能写字", "map 是地图", "picture 是图画"] },
  { no: 32, fam: "f-agree", point: "三单 watches", stem: "Betty's mom often ______ a movie at the weekend.", opts: ["watch", "watching", "watches", "to watch"], key: 2, exp: "often 表经常，一般现在时；主语 Betty's mom 是三单，watch 加 es。", err: ["watch 没有变三单", "watching 不能单独作谓语", null, "to watch 是不定式，不能单独作谓语"] },
  { no: 33, fam: "f-word", point: "词义 lonely", stem: "Alice feels ______ in her new school, so she decides to join some clubs to make new friends.", opts: ["lucky", "excited", "interested", "lonely"], key: 3, exp: "后文「决定参加社团交新朋友」说明她在新学校感到孤单，用 lonely。", err: ["lucky 是「幸运的」", "excited 是「兴奋的」", "interested 是「感兴趣的」，后面接 in", null] },
  { no: 34, fam: "f-word", point: "nod one’s head", stem: "People always ______ their heads to say \"hello\" when they meet in China.", opts: ["tap", "rush", "nod", "shake"], key: 2, exp: "「点头」打招呼是 nod one's head。", err: ["tap 是「轻拍」", "rush 是「冲」", null, "shake one's head 是「摇头」，表否定"] },
  { no: 35, fam: "f-verb", point: "decide to do", stem: "I decide ______ the photography club of our school.", opts: ["to join", "join", "joining", "to joining"], key: 0, exp: "decide to do sth 是固定搭配，用不定式。", err: [null, "join 缺 to", "joining 不用于 decide 后", "to joining 混了不定式和动名词"] },
  { no: 36, fam: "f-pron", point: "物主代词 Her", stem: "The girl in a red dress is my little sister. ______ name is Jane.", opts: ["She", "Her", "My", "His"], key: 1, exp: "空格后是 name，指前面 my little sister（女孩），用形容词性物主代词 Her。", err: ["She 是主格，不能修饰名词", null, "My 指「我的」", "His 指男性"] },
  { no: 37, fam: "f-prep", point: "钟点前用 at", stem: "In the UK, the school day starts ______ 8:30 in the morning.", opts: ["on", "in", "at", "of"], key: 2, exp: "8:30 是具体钟点，用 at。", err: ["on 接具体某天", "in 接月份、年份、季节", null, "of 表所属"] },
  { no: 38, fam: "f-conj", point: "转折 but", stem: "My bedroom is small ______ comfortable.", opts: ["and", "or", "but", "for"], key: 2, exp: "「小」和「舒适」是转折关系，用 but。", err: ["and 表并列，与转折语义不符", "or 表选择", null, "for 表原因"] },
  { no: 39, fam: "f-whq", point: "Why 问原因", stem: "— ______ is Jan's house so special? —Because it looks like a football.", opts: ["What", "Where", "How", "Why"], key: 3, exp: "答语 Because… 说明问原因，用 Why。", err: ["What 问「什么」", "Where 问地点", "How 问方式", null] },
  { no: 40, fam: "f-modal", point: "Can 提问", stem: "— ______ Sue paint pictures well? —Yes, she can.", opts: ["Is", "Does", "Can", "Are"], key: 2, exp: "答语 Yes, she can 说明问能力，用 Can。", err: ["Is 后面不能直接跟实义动词 paint", "Does 提问答语应是 Yes, she does", null, "Are 与单数主语 Sue 不一致"] },
  { no: 41, fam: "f-agree", point: "do experiments 三单", stem: "Mike often ______ experiments in the science labs.", opts: ["do", "does", "is", "are"], key: 1, exp: "do experiments 是固定搭配；Mike 是三单，用 does。", err: ["do 与三单主语不一致", null, "is 后面不能接名词 experiments", "are 与单数主语不一致"] },
  { no: 42, fam: "f-pron", point: "物主代词 his", stem: "—Dad's birthday is coming! What's ______ favourite food? —Noodles.", opts: ["your", "her", "his", "its"], key: 2, exp: "Dad's birthday 指爸爸，用 his。", err: ["your 指听话人", "her 指女性", null, "its 指物"] },
  { no: 43, fam: "f-prep", point: "日期前用 on", stem: "—Hey, Fu Xing. When is the PLA Day? —It's ______ 1st August.", opts: ["in", "to", "at", "on"], key: 3, exp: "具体日期（1st August）前用 on。", err: ["in 接月份、年份", "to 不表时间", "at 接钟点", null] },
  { no: 44, fam: "f-whq", point: "How much 问价格", stem: "— ______ are these oranges, Peter? —Seven yuan a kilo.", opts: ["How much", "How old", "How many", "How long"], key: 0, exp: "答语 Seven yuan a kilo 是价格，用 How much。", err: [null, "How old 问年龄", "How many 问可数数量", "How long 问时长"] },
  { no: 45, fam: "f-modal", point: "Can 问能力", stem: "— ______ you play basketball, Mike? —No. But I am good at football.", opts: ["Can", "Need", "Should", "Must"], key: 0, exp: "问「会不会打篮球」是问能力，用 Can。", err: [null, "Need 不用于问能力", "Should 问「应该」", "Must 问「必须」"] },
  { no: 46, fam: "f-conj", point: "转折 but", stem: "Sometimes it is difficult for me to remember all the information, ______ Miss Baker helps me.", opts: ["if", "because", "or", "but"], key: 3, exp: "「信息多记不住」和「Baker 老师帮我」是转折，用 but。", err: ["if 表条件", "because 表原因，前后不是因果", "or 表选择", null] },
  { no: 47, fam: "f-therebe", point: "there be 就近原则", stem: "—How many classes are there this afternoon, Wang Ming? —There ______ one PE and two English classes.", opts: ["are", "is", "have", "has"], key: 1, exp: "there be 就近原则：离 be 最近的是 one PE (class)，单数，用 is。", err: ["are 与最近的主语 one PE 不一致", null, "have 不能用于 there be 句型", "has 是实义动词，不能用于 there be"] },
  { no: 48, fam: "f-agree", point: "三单 cleans", stem: "—Is your brother's room clean and tidy? —Sure! He ______ his room every day.", opts: ["clean", "cleans", "cleaned", "will clean"], key: 1, exp: "every day 表经常，一般现在时；主语 He 三单，clean 加 s。", err: ["clean 没变三单", null, "cleaned 是过去时", "will clean 是将来时"] },
  { no: 49, fam: "f-verb", point: "let sb do", stem: "—What is your music teacher like? —He is excellent. He lets us ______ all kinds of interesting instruments.", opts: ["playing", "plays", "play", "to play"], key: 2, exp: "let sb do sth，宾补用动词原形 play。", err: ["playing 不用于 let 的宾补", "plays 是三单形式", null, "to play 多了 to，let 后不用不定式"] },
  { no: 50, fam: "f-pron", point: "物主代词 her", stem: "My sister is a fan of geography and ______ hobby is travelling.", opts: ["its", "their", "her", "his"], key: 2, exp: "My sister 是女孩，用 her。", err: ["its 指物", "their 指复数", null, "his 指男性"] },
  { no: 51, fam: "f-noun", point: "some + 不可数", stem: "There is a banana and ______ milk on the table.", opts: ["some", "a", "any", "the"], key: 0, exp: "milk 不可数，肯定句中「一些」用 some。", err: [null, "a 只能用于可数名词单数", "any 多用于否定句和疑问句", "the 表特指，这里不是特指"] },
  { no: 52, fam: "f-prep", point: "具体某天下午用 on", stem: "Lily and I often watch movies in the student center ______ Monday afternoons.", opts: ["in", "for", "at", "on"], key: 3, exp: "具体某天的下午（Monday afternoons）用 on。", err: ["in 接月份、年份、季节", "for 表时长", "at 接钟点", null] },
  { no: 53, fam: "f-conj", point: "因果 so", stem: "Ms Gao always helps me work out problems, ______ I like her very much.", opts: ["or", "so", "for", "but"], key: 1, exp: "前句是原因（她总是帮我），后句是结果（我很喜欢她），用 so。", err: ["or 表选择", null, "for 表原因，语序反了", "but 表转折"] },
  { no: 54, fam: "f-whq", point: "When 问时间", stem: "— ______ does Jason get up on weekdays? —At about 6:20.", opts: ["What", "Where", "When", "Why"], key: 2, exp: "答语 At about 6:20 是时间，用 When。", err: ["What 问「什么」", "Where 问地点", null, "Why 问原因"] },
  { no: 55, fam: "f-modal", point: "Can 问能力", stem: "— ______ you swim? —Yes, I can. And I'm a good swimmer.", opts: ["Can", "May", "Need", "Must"], key: 0, exp: "答语 Yes, I can 说明问能力，用 Can。", err: [null, "May 表许可或推测", "Need 问「需要」", "Must 问「必须」"] },
  { no: 56, fam: "f-agree", point: "三单 makes", stem: "We all like our English teacher. He always ______ his classes interesting.", opts: ["make", "will make", "made", "makes"], key: 3, exp: "always 表经常，一般现在时；主语 He 三单，make 加 s。", err: ["make 没变三单", "will make 是将来时", "made 是过去时", null] },
  { no: 57, fam: "f-verb", point: "enjoy doing", stem: "This is my aunt's piano. She enjoys ______ it very much.", opts: ["playing", "to play", "play", "plays"], key: 0, exp: "enjoy doing sth 是固定搭配，用动名词。", err: [null, "to play 不用于 enjoy 后", "play 缺 -ing", "plays 是三单形式"] },
  { no: 58, fam: "f-comm", point: "提议的答语", stem: "—Hi, Lily. It's Ella's birthday soon. How about a surprise party for her? — ______", opts: ["Thank you.", "Good idea!", "You're welcome!", "Nice to meet you."], key: 1, exp: "对方提议办惊喜派对，回答「好主意」最得体。", err: ["Thank you 用于感谢", null, "You're welcome 用于回应感谢", "Nice to meet you 用于初次见面"] },
  { no: 59, fam: "f-pron", point: "宾格 her", stem: "Miss Smith is very kind. We all like ______ .", opts: ["him", "her", "it", "them"], key: 1, exp: "Miss Smith 是女老师，like 后接宾格 her。", err: ["him 指男性", null, "it 指物", "them 指复数"] },
  { no: 60, fam: "f-prep", point: "in the evening", stem: "I often talk about my school with my parents ______ the evening.", opts: ["at", "on", "in", "with"], key: 2, exp: "「在晚上」是 in the evening。", err: ["at 用于 at night，不用于 the evening", "on 接具体某天的晚上", null, "with 表伴随"] },
  { no: 61, fam: "f-conj", point: "转折 but", stem: "My bedroom is not very big ______ it's tidy.", opts: ["so", "or", "but", "because"], key: 2, exp: "「不大」和「整洁」是转折，用 but。", err: ["so 表结果", "or 表选择", null, "because 表原因"] },
  { no: 62, fam: "f-agree", point: "复数主语 are", stem: "Lily and I ______ good friends. We often help each other.", opts: ["be", "is", "am", "are"], key: 3, exp: "Lily and I 是复数主语，be 动词用 are。", err: ["be 是原形，不能直接作谓语", "is 用于单数", "am 只用于 I", null] },
  { no: 63, fam: "f-pron", point: "名词性物主代词 mine", stem: "—Ann, whose book is this? —It's ______ . It has my name on it.", opts: ["my", "mine", "your", "yours"], key: 1, exp: "It's ___ 后面没有名词，用名词性物主代词 mine。", err: ["my 后面必须接名词", null, "your 指「你的」，与「书上写我的名字」矛盾", "yours 指「你的」，同样矛盾"] },
  { no: 64, fam: "f-modal", point: "Can I 请求许可", stem: "— ______ I borrow your notebook, Judy? —Sure! I can lend it to you.", opts: ["Can", "Need", "Must", "Should"], key: 0, exp: "请求借东西用 Can I…?，答语 Sure 表示许可。", err: [null, "Need 不用于请求许可", "Must 不用于请求许可", "Should 问「应该」"] },
  { no: 65, fam: "f-agree", point: "复数主语 go", stem: "My friends and I often ______ running near the lake.", opts: ["goes", "going", "will go", "go"], key: 3, exp: "often 表经常，一般现在时；My friends and I 是复数主语，用原形 go；go running 是「去跑步」。", err: ["goes 与复数主语不一致", "going 不能单独作谓语", "will go 是将来时", null] },
  { no: 66, fam: "f-tense", point: "助动词后原形", stem: "— Tina, do you ______ a dictionary? — Yes, I do.", opts: ["has", "have", "had", "having"], key: 1, exp: "do 是助动词，后面动词用原形 have。", err: ["has 是三单形式", null, "had 是过去式", "having 是现在分词"] },
  { no: 67, fam: "f-agree", point: "状态动词三单 likes", stem: "Jim ______ art class. He is interested in painting.", opts: ["like", "is liking", "likes", "liked"], key: 2, exp: "like 是状态动词，一般不用进行时；Jim 是三单，用 likes。", err: ["like 是原形，与三单主语不一致", "is liking 状态动词一般不用进行时", null, "liked 是过去时"] },
  { no: 68, fam: "f-whq", point: "How many", stem: "— ______ students are there in your class? —Forty-one.", opts: ["How much", "How old", "How often", "How many"], key: 3, exp: "students 是可数名词复数，问数量用 How many。", err: ["How much 问价格或不可数数量", "How old 问年龄", "How often 问频率", null] },
  { no: 69, fam: "f-verb", point: "Let’s + 原形", stem: "I'm not sure about the answer. Let's ______ our textbooks.", opts: ["check", "checks", "checking", "checked"], key: 0, exp: "Let's do sth 是固定句型，用动词原形。", err: [null, "checks 是三单形式", "checking 不能单独作谓语", "checked 是过去式"] },
  { no: 70, fam: "f-comm", point: "提议的答语", stem: "—Hey, we can have a birthday party for him. — ______ .", opts: ["That's a good idea", "Nice to meet you", "You're welcome", "The same to you"], key: 0, exp: "对方提议开生日派对，回答「好主意」最得体。", err: [null, "Nice to meet you 用于初次见面", "You're welcome 用于回应感谢", "The same to you 用于回应祝愿"] },
  { no: 71, fam: "f-pron", point: "物主代词 his", stem: "My brother likes sports and ______ favourite subject is PE.", opts: ["their", "his", "your", "her"], key: 1, exp: "My brother 是男孩，用 his。", err: ["their 指复数", null, "your 指听话人", "her 指女性"] },
  { no: 72, fam: "f-pron", point: "主格 They", stem: "Darren and Mike know each other very well. ______ are good friends.", opts: ["I", "He", "She", "They"], key: 3, exp: "Darren and Mike 是两个人，用主格 They。", err: ["I 指说话人", "He 指单数", "She 指单数女性", null] },
  { no: 73, fam: "f-prep", point: "at weekends", stem: "I often talk about my school day with my parents ______ weekends.", opts: ["in", "for", "at", "of"], key: 2, exp: "「在周末」英式表达是 at weekends。", err: ["in 不用于周末", "for 表时长", null, "of 表所属"] },
  { no: 74, fam: "f-noun", point: "不定冠词 an", stem: "Liu Wei is a good singer and songwriter. He is also ______ excellent piano player.", opts: ["a", "an", "the", "/"], key: 1, exp: "excellent 以元音音素开头，用 an。", err: ["a 用于辅音音素开头", null, "the 表特指，这里是「一位」", "/ 零冠词不能用于可数名词单数"] },
  { no: 75, fam: "f-prep", point: "方位介词 behind", stem: "—Mum, where is my basketball? —It's ______ the door.", opts: ["under", "between", "behind", "on"], key: 2, exp: "篮球「在门后面」，用 behind the door。", err: ["under 是「在……下面」", "between 是「在两者之间」", null, "on 是「在……上面」"] },
  { no: 76, fam: "f-whq", point: "Who 问人", stem: "— ______ do you often play chess with, David? — My grandpa.", opts: ["What", "Where", "When", "Who"], key: 3, exp: "答语 My grandpa 是人，问「和谁」用 Who。", err: ["What 问物", "Where 问地点", "When 问时间", null] },
  { no: 77, fam: "f-conj", point: "转折 but", stem: "I want to go skiing with you ______ I have no time.", opts: ["and", "but", "because", "so"], key: 1, exp: "「想和你去滑雪」和「没时间」是转折，用 but。", err: ["and 表并列，与语义相反", null, "because 表原因", "so 表结果"] },
  { no: 78, fam: "f-agree", point: "复数主语 are", stem: "My classmates ______ very nice and we often have fun together.", opts: ["am", "is", "are", "be"], key: 2, exp: "My classmates 是复数，be 动词用 are。", err: ["am 只用于 I", "is 用于单数", null, "be 是原形，不能直接作谓语"] },
  { no: 79, fam: "f-agree", point: "三单 cooks", stem: "Kate likes cooking. She often ______ delicious food in her free time.", opts: ["cooks", "cook", "cooking", "to cook"], key: 0, exp: "often 表经常，一般现在时；主语 She 三单，cook 加 s。", err: [null, "cook 没变三单", "cooking 不能单独作谓语", "to cook 是不定式"] },
  { no: 80, fam: "f-modal", point: "Can I 请求许可", stem: "— ______ I join the volunteer group? — Of course, you can.", opts: ["Do", "Must", "Can", "Need"], key: 2, exp: "请求加入志愿队用 Can I…?，答语 you can 也提示用 Can。", err: ["Do 提问不表示请求许可", "Must 问「必须」", null, "Need 问「需要」"] },
  { no: 81, fam: "f-agree", point: "has got", stem: "My sister is very happy because she ______ a new bike.", opts: ["has got", "have got", "is", "are"], key: 0, exp: "主语 My sister 是三单，have got 用 has got。", err: [null, "have got 与三单主语不一致", "is 不能表示「拥有」", "are 与单数主语不一致"] },
  { no: 82, fam: "f-therebe", point: "there be 复数", stem: "There ______ lots of flowers in my house. They look very beautiful.", opts: ["is", "are", "has", "have"], key: 1, exp: "lots of flowers 是复数，there be 用 are。", err: ["is 用于单数", null, "has 不能用于 there be 句型", "have 不能用于 there be 句型"] },
  { no: 83, fam: "f-pron", point: "物主代词 Her", stem: "—What's Emma's full name? — ______ full name is Emma Miller.", opts: ["My", "Her", "Your", "Their"], key: 1, exp: "Emma 是女孩，full name 前用 Her。", err: ["My 指「我的」", null, "Your 指「你的」", "Their 指复数"] },
  { no: 84, fam: "f-prep", point: "方位介词 behind", stem: "—I can't find Peter in the room. —Shh… He is ______ the door.", opts: ["on", "in", "under", "behind"], key: 3, exp: "Peter「在门后面」躲着，用 behind the door。", err: ["on 是「在……上面」", "in 是「在……里面」，藏不进实心门板", "under 是「在……下面」", null] },
  { no: 85, fam: "f-whq", point: "How many", stem: "— ______ pencils do you have in your pencil box? —Five.", opts: ["How many", "How often", "How much", "How old"], key: 0, exp: "pencils 是可数名词复数，问数量用 How many。", err: [null, "How often 问频率", "How much 问价格或不可数", "How old 问年龄"] },
  { no: 86, fam: "f-pron", point: "指示代词 those", stem: "—Sally, are ______ tomato plants over there? —No, they aren't. They are carrot plants.", opts: ["that", "this", "those", "these"], key: 2, exp: "over there 指远处，tomato plants 是复数，用 those。", err: ["that 是单数", "this 是近处单数", null, "these 是近处复数"] },
  { no: 87, fam: "f-agree", point: "复数主语 are", stem: "The books ______ my mother's. She reads a lot.", opts: ["is", "am", "are", "be"], key: 2, exp: "The books 是复数，be 动词用 are。", err: ["is 用于单数", "am 只用于 I", null, "be 是原形"] },
  { no: 88, fam: "f-agree", point: "三单 plays", stem: "My sister ______ the guitar every day after school.", opts: ["play", "plays", "is playing", "are playing"], key: 1, exp: "every day 表经常，一般现在时；My sister 三单，play 加 s。", err: ["play 没变三单", null, "is playing 是现在进行时，与 every day 冲突", "are playing 主语单数且时态冲突"] },
  { no: 89, fam: "f-verb", point: "spend time doing", stem: "My parents often spend their weekends ______ in the park.", opts: ["walk", "to walk", "walked", "walking"], key: 3, exp: "spend time doing sth 是固定搭配，用动名词。", err: ["walk 不能直接接在 spend 后作补语", "to walk 不用于 spend… 结构", "walked 是过去式", null] },
  { no: 90, fam: "f-comm", point: "近况答语", stem: "—Hi, Anna. How are you? — ______ . Thanks.", opts: ["I'm fine", "Good morning", "You are welcome", "I'm sorry"], key: 0, exp: "How are you? 问近况，答 I'm fine. Thanks.", err: [null, "Good morning 是问候，不是回答近况", "You are welcome 用于回应感谢", "I'm sorry 用于道歉"] },
  { no: 91, fam: "f-pron", point: "主格 She", stem: "— Are you Ms. Chen? — No, I'm not. ______ is in the office.", opts: ["He", "She", "It", "They"], key: 1, exp: "Ms. Chen 是女性，指「她在办公室」用主格 She。", err: ["He 指男性", null, "It 指物", "They 指复数"] },
  { no: 92, fam: "f-prep", point: "钟点前用 at", stem: "—Betty, what time is your art lesson? —I have art ______ twenty past ten on Wednesday.", opts: ["at", "on", "in", "for"], key: 0, exp: "twenty past ten 是具体钟点，用 at。", err: [null, "on 接具体某天", "in 接月份、年份、季节", "for 表时长"] },
  { no: 93, fam: "f-conj", point: "转折 but", stem: "The weather was bad, ______ we had a good time in the park.", opts: ["so", "and", "but", "or"], key: 2, exp: "「天气不好」和「玩得开心」是转折，用 but。", err: ["so 表结果", "and 表并列", null, "or 表选择"] },
  { no: 94, fam: "f-whq", point: "how 问方式", stem: "—Mary, ______ do you save a document? —I click \"save\", and write a name for it.", opts: ["when", "how", "what", "where"], key: 1, exp: "答语描述操作步骤（点保存、写名字），问方式用 how。", err: ["when 问时间", null, "what 问「什么」", "where 问地点"] },
  { no: 95, fam: "f-pron", point: "指示代词 Those", stem: "—Who are the boy and the girl over there? — ______ are Tony's cousins.", opts: ["This", "That", "These", "Those"], key: 3, exp: "over there 指远处，the boy and the girl 是两个人，用 Those。", err: ["This 指近处单数", "That 指远处单数", "These 指近处复数", null] },
  { no: 96, fam: "f-agree", point: "三单 stands", stem: "The teacher often ______ in the front of the classroom.", opts: ["stand", "stands", "standing", "is standing"], key: 1, exp: "often 表经常，一般现在时；The teacher 三单，stand 加 s。", err: ["stand 没变三单", null, "standing 不能单独作谓语", "is standing 是现在进行时，与 often 冲突"] },
  { no: 97, fam: "f-therebe", point: "there be 否定", stem: "Lucy, there ______ any orange juice in the fridge. Let's get some.", opts: ["is", "are", "isn't", "aren't"], key: 2, exp: "orange juice 不可数，用 is；Let's get some 说明现在没有，用否定 isn't。", err: ["is 是肯定，与「去买一些」矛盾", "are 用于复数，juice 不可数", null, "aren't 用于复数，juice 不可数"] },
  { no: 98, fam: "f-tense", point: "现在进行时", stem: "Look at the photo of my brother Mike. He ______ happily in the sun.", opts: ["lie", "lies", "lying", "is lying"], key: 3, exp: "Look at the photo… 描述照片里正在发生的画面，用现在进行时 is lying。", err: ["lie 是原形，缺 be 动词", "lies 是一般现在时，不表示画面中正在发生", "lying 缺 be 动词，不能单独作谓语", null] },
  { no: 99, fam: "f-pron", point: "宾格 him", stem: "My grandpa's birthday is coming. I want to give ______ a mobile phone.", opts: ["him", "her", "it", "them"], key: 0, exp: "give sb sth 中 sb 用宾格；grandpa 是男性，用 him。", err: [null, "her 指女性", "it 指物", "them 指复数"] },
  { no: 100, fam: "f-whq", point: "whose 问所属", stem: "—Mike, ______ pencil case is it? —It's Lily's. Her pencil case is red.", opts: ["where", "when", "why", "whose"], key: 3, exp: "答语 It's Lily's 回答「是谁的」，问所有格用 whose。", err: ["where 问地点", "when 问时间", "why 问原因", null] },
];

export const GRAM100_FAM_DEFS = [
  { id: 'f-pron', name: '代词', note: '人称代词、物主代词、指示代词、不定代词' },
  { id: 'f-noun', name: '名词与冠词', note: 'a/an/the、名词所有格、数词与数量表达' },
  { id: 'f-prep', name: '介词', note: '时间介词 in/on/at、方位介词、固定搭配' },
  { id: 'f-conj', name: '连词与逻辑', note: 'but / so / or / because 判断前后句关系' },
  { id: 'f-whq', name: '疑问句', note: '特殊疑问词选择 + 一般疑问句助动词' },
  { id: 'f-therebe', name: 'there be 句型', note: '就近原则、单复数、否定与疑问' },
  { id: 'f-agree', name: '主谓一致', note: '第三人称单数、复数主语、be 动词' },
  { id: 'f-tense', name: '时态与动词形式', note: '现在进行 / 一般现在 / 助动词后原形' },
  { id: 'f-modal', name: '情态动词', note: 'can / must / need / should，提问与答语' },
  { id: 'f-verb', name: '动词搭配', note: 'decide to do / enjoy doing / let sb do / spend time doing' },
  { id: 'f-word', name: '词汇辨析', note: '语境选词：notebook / lonely / nod' },
  { id: 'f-comm', name: '情景交际', note: '答语得体性与提议回应' },
];

export const GRAM100_FAM_NAME = Object.fromEntries(GRAM100_FAM_DEFS.map((f) => [f.id, f.name]));

// 按类分组；顺序 = 题量降序，同量按定义顺序
export const GRAM100_BY_FAM = (() => {
  const order = GRAM100_FAM_DEFS.map((f) => f.id);
  const map = new Map();
  for (const it of GRAM100_ITEMS) {
    if (!map.has(it.fam)) map.set(it.fam, []);
    map.get(it.fam).push(it);
  }
  return [...map.entries()]
    .map(([id, items]) => ({
      fam: id,
      name: GRAM100_FAM_NAME[id],
      note: GRAM100_FAM_DEFS.find((f) => f.id === id)?.note || '',
      items,
      count: items.length,
    }))
    .sort((a, b) => b.count - a.count || order.indexOf(a.fam) - order.indexOf(b.fam));
})();

export const GRAM100_STATS = {
  total: GRAM100_ITEMS.length,
  famCount: GRAM100_BY_FAM.length,
  optsCount: GRAM100_ITEMS[0].opts.length,
};

/* 自检：结构不完整就不许构建 */
{
  if (GRAM100_ITEMS.length !== 100) throw new Error(`练习卷题数 ${GRAM100_ITEMS.length}，应为 100`);
  const nos = GRAM100_ITEMS.map((q) => q.no);
  if (JSON.stringify(nos) !== JSON.stringify(Array.from({ length: 100 }, (_, i) => i + 1))) {
    throw new Error('题号不是 1..100 连续');
  }
  for (const q of GRAM100_ITEMS) {
    if (q.opts.length !== 4) throw new Error(`第 ${q.no} 题选项数 ${q.opts.length}，应为 4`);
    if (!Number.isInteger(q.key) || q.key < 0 || q.key >= q.opts.length) throw new Error(`第 ${q.no} 题 key 非法`);
    if (q.err.length !== q.opts.length) throw new Error(`第 ${q.no} 题 err 长度与选项不一致`);
    if (q.err[q.key] !== null) throw new Error(`第 ${q.no} 题正确项 err 应为 null`);
    if (q.err.filter((e) => e === null).length !== 1) throw new Error(`第 ${q.no} 题干扰项错因缺失`);
    if (!q.exp || q.exp.length < 8) throw new Error(`第 ${q.no} 题缺解析`);
    if (!GRAM100_FAM_NAME[q.fam]) throw new Error(`第 ${q.no} 题族 ${q.fam} 未定义`);
    // 空位 1–2 个：两空的题选项是「A；B」组合式，判分仍按整项
    const blanks = (q.stem.match(/_{2,}/g) || []).length;
    if (blanks < 1 || blanks > 2) throw new Error(`第 ${q.no} 题有 ${blanks} 个空位，应为 1 或 2`);
    if (blanks === 2 && !q.opts.every((o) => o.includes(';'))) {
      throw new Error(`第 ${q.no} 题有两空，选项应为「; 」组合式`);
    }
  }
}
