// 北京市西城区初一(上)英语期末真题 · 逐题标注台账
//
// ⚠ 学年口径（2026-11-25 修正，此前版本标错一年）：
//   文件名里的年份 = **考试举行的年份（1 月）**，学年要往前推一年。
//   例：「2024北京西城初一（上）期末」是 2024.1 考，属 **2023-2024 学年**。
//   本台账按学年标注，逐份核对卷面首页日期。
//
// 口径（四套卷逐份核对首页与卷面，一致）：
//   必做 90 分 / 55 小题 + 选做 10 分（计入总分，卷面封顶 90）
//   考试 100 分钟
//
// 必做骨架（四套完全一致）：
//   听力一 听选    8 × 1.5 = 12
//   听力二 听填    4 × 2   =  8
//   三 单项填空    10 × 1  = 10
//   四 完形（一）选词 4 × 1 = 4
//     完形（二）选择 6 × 1 = 6
//   五 阅读选择    11 × 2  = 22   （A 篇 3 + B 篇 4 + C 篇 4）
//   六 阅读简答    4 × 2   =  8
//   七 音标填词    4 × 1   =  4
//   八 汉译英      3 × 2   =  6
//   九 文段表达    1 × 10  = 10
//   --------------------------------------------------
//   合计 90 分 / 55 小题
//
// 字段：
//   p     卷 id
//   no    该卷小题号（2024-25 卷单选从 1 重新编号，卷间题号不可互认）
//   seg   板块（见 SEG_ORDER）
//   fam   考点族（见 FAM_DEFS）
//   topic 具体考点，人读用
//   cat   能力层次：识记 / 理解 / 应用 / 综合
//   diff  难度：easy / mid / hard
//   mode  作答方式：select 选择（只涂卡）/ write 输出（要写出文字）
//   score 分值
//   bonus 是否选做
//
// 来源核实（四套均逐份打开首页核对）：
//   p2122 北京市西城区2021—2022学年度第一学期期末试卷（2022.1）—— 无答案
//   p2223 2023北京西城初一（上）期末（2023.1）—— 教师版
//   p2324 2024北京西城初一（上）期末（2024.1）—— 教师版
//   p2425 2025北京西城初一（上）期末（2025.1）—— 教师版，与 2024-2025 docx 同卷

export const PAPERS_META = [
  {
    id: 'p2122',
    year: '2021—2022',
    label: '2021-22',
    examDate: '2022.1',
    file: '北京市西城区2022学年七年级上学期期末考试英语试卷.pdf',
    hasAnswer: false,
    answerSource: '原卷无答案',
    qTotal: 57,
    bonusLayout: '第 56、57 题各 5 分',
    note: '选做 2 题，均为简答',
  },
  {
    id: 'p2223',
    year: '2022—2023',
    label: '2022-23',
    examDate: '2023.1',
    file: '2023北京西城初一（上）期末英语（教师版）.pdf',
    hasAnswer: true,
    answerSource: '教师版（卷末附参考答案）',
    qTotal: 57,
    bonusLayout: '第 56、57 题各 5 分',
    note: '选做 2 题，均为简答',
  },
  {
    id: 'p2324',
    year: '2023—2024',
    label: '2023-24',
    examDate: '2024.1',
    file: '2024北京西城初一（上）期末英语（教师版）.pdf',
    hasAnswer: true,
    answerSource: '教师版（卷末附参考答案）',
    qTotal: 57,
    bonusLayout: '第 56、57 题各 5 分',
    note: '选做 2 题，均为简答',
  },
  {
    id: 'p2425',
    year: '2024—2025',
    label: '2024-25',
    examDate: '2025.1',
    file: '2025北京西城初一（上）期末英语（教师版）.pdf',
    hasAnswer: true,
    answerSource: '教师版（卷末附参考答案）',
    qTotal: 62,
    bonusLayout: '第十大题词形填空 4 空各 1 分；第十一大题阅读选择 3 题各 2 分',
    note: '选做 7 小题，是唯一含「词形填空」的卷子；全卷 62 题',
  },
];

/* ============================ 板块 ============================ */
export const SEG_ORDER = [
  '听选', '听填', '单选', '完形选词', '完形选择',
  '阅读选择', '阅读简答', '音标填词', '汉译英', '文段表达',
];
export const SEG_NAME = {
  '听选': '听力·选择',
  '听填': '听力·填词',
  '单选': '单项填空',
  '完形选词': '完形·选词',
  '完形选择': '完形·选择',
  '阅读选择': '阅读·选择',
  '阅读简答': '阅读·简答',
  '音标填词': '音标填词',
  '汉译英': '汉译英',
  '文段表达': '文段表达',
};

/* ============================ 教材对照（外研版七上） ============================ */
// 教材确认：外研社（新标准）七年级上册。
//
// ⚠ 当前状态：**目录未核实，模块清单留空**。
//   不凭记忆填写模块号——填错会让「这个考点在第几模块」整张表失效，
//   而读者无法自行发现。留空并显式标注「待核」是可接受的；编造不可接受。
//
// 补全方式：拿到课本目录页后，只改下面这张表，不用动任何页面代码。
//   modules: 按课本顺序列模块，如 { no: 'Module 1', title: 'My classmates', grammar: 'be 动词' }
//   famToModule: 考点族 → 模块号数组（一个族可能跨多个模块）
export const TEXTBOOK = {
  press: '外研社（新标准）',
  book: '七年级上册',
  verified: false,                    // ← 目录核实后改 true
  verifiedNote: '目录未核实：模块清单与考点对应关系均为空，页面显示「待核」',
  modules: [],                        // ← 拿到目录后填
  famToModule: {},                    // ← 拿到目录后填，如 { 'f-pron': ['Module 1'] }
};

// 教材槽位是否可用（页面据此决定显示内容还是「待核」）
export const TEXTBOOK_READY = TEXTBOOK.verified && TEXTBOOK.modules.length > 0;

/* ============================ 考点族 ============================ */
// 归族口径：按「考法」不按「题干长相」，也不按题位。
export const FAM_DEFS = [
  // ---- 听力 ----
  { id: 'f-listen-detail', name: '听力·事实细节', seg: ['听选'], note: '谁/做什么/在哪里，原文直接给答案' },
  { id: 'f-listen-num', name: '听力·数字与时间', seg: ['听选'], note: '年龄、价格、时刻、时长' },
  { id: 'f-listen-main', name: '听力·主旨与意图', seg: ['听选'], note: '「Why does the speaker give this talk」这类整体判断' },
  { id: 'f-listen-dict', name: '听力·听写填空', seg: ['听填'], note: '听到关键词并正确拼写，形式错=零分' },

  // ---- 语法（单选）----
  { id: 'f-pron', name: '代词', seg: ['单选'], note: '人称代词、物主代词、指示代词', book: null },
  { id: 'f-prep', name: '介词', seg: ['单选'], note: 'in / on / at 表时间与地点，固定搭配 for' },
  { id: 'f-conj', name: '连词与逻辑', seg: ['单选'], note: 'but / so / or / because 判断前后句关系' },
  { id: 'f-whq', name: '疑问句', seg: ['单选'], note: '特殊疑问词选择 + 一般疑问句助动词' },
  { id: 'f-therebe', name: 'there be 句型', seg: ['单选'], note: '就近原则，be 动词单复数' },
  { id: 'f-agree', name: '主谓一致', seg: ['单选'], note: '第三人称单数，一般现在时谓语形式' },
  { id: 'f-tense', name: '时态与动词形式', seg: ['单选'], note: '现在进行 / 一般现在 / 一般将来，助动词后用原形' },
  { id: 'f-neg', name: '否定句', seg: ['单选'], note: "助动词否定形式，don't / doesn't / isn't 的选择" },
  { id: 'f-adjadv', name: '形容词副词辨析', seg: ['单选'], note: 'always / never / often 一类频率副词' },
  { id: 'f-comm', name: '情景交际', seg: ['单选'], note: '答语得体性，如 You are welcome' },

  // ---- 完形 ----
  { id: 'f-cloze-word', name: '完形·选词填空', seg: ['完形选词'], note: '给方框词，选出并填字母；考词义与词性匹配' },
  { id: 'f-cloze-ctx', name: '完形·语境选择', seg: ['完形选择'], note: '三选一，靠上下文逻辑与词义' },

  // ---- 阅读 ----
  { id: 'f-read-match', name: '阅读·信息匹配', seg: ['阅读选择'], note: '人物需求 ↔ 活动/海报，一对多匹配' },
  { id: 'f-read-detail', name: '阅读·细节定位', seg: ['阅读选择'], note: '原文有明确对应句，考找得到找不到' },
  { id: 'f-read-infer', name: '阅读·推断', seg: ['阅读选择'], note: '原文没直说，要合起来推' },
  { id: 'f-read-word', name: '阅读·词义猜测', seg: ['阅读选择'], note: '划线词/短语靠上下文定意' },
  { id: 'f-read-main', name: '阅读·主旨与标题', seg: ['阅读选择'], note: 'mainly about / best heading / 寓意' },
  { id: 'f-read-answer', name: '阅读·简答（检索）', seg: ['阅读简答'], note: '问什么答什么，要成句、时态人称对' },
  { id: 'f-read-open', name: '阅读·简答（概括开放）', seg: ['阅读简答'], note: '概括全文或表明观点并给理由' },

  // ---- 书面表达 ----
  { id: 'f-spell', name: '音标拼写', seg: ['音标填词'], note: '看音标写单词，认得出还要拼得对' },
  { id: 'f-sent', name: '汉译英单句', seg: ['汉译英'], note: '给提示词，写出完整正确句子' },
  { id: 'f-write', name: '文段表达', seg: ['文段表达'], note: '不少于 40 词，内容点齐 + 语言正确' },

  // ---- 选做 ----
  { id: 'f-word-form', name: '词形填空', seg: ['阅读选择'], note: '给括号内词的正确形式，只在选做出现' },
];

export const FAM_NAME = Object.fromEntries(FAM_DEFS.map((f) => [f.id, f.name]));

/* ============================ 能力层次 ============================ */
export const CAT_ORDER = ['识记', '理解', '应用', '综合'];
export const CAT_NAME = { '识记': '识记', '理解': '理解', '应用': '应用', '综合': '综合' };
export const CAT_NOTE = {
  '识记': '认得出、拼得对。补救＝默写与听写',
  '理解': '听得懂、读得懂。补救＝精读与证据句',
  '应用': '用对形式。补救＝句型改写操练',
  '综合': '概括、推断、成篇。补救＝仿写与提纲',
};

/* ============================ 难度 ============================ */
export const DIFF_ORDER = ['easy', 'mid', 'hard'];
export const DIFF_NAME = { easy: '基础', mid: '中档', hard: '较难' };

/* ============================ 作答方式 ============================ */
export const MODE_NAME = { select: '选择型', write: '输出型' };

/* ============================ 逐题台账 ============================ */
// 57 题卷题号区间：
//   1-8 听选   9-12 听填   13-22 单选   23-26 完形选词   27-32 完形选择
//   33-43 阅读选择   44-47 阅读简答   48-51 音标   52-54 汉译英   55 文段
//   56-57 选做
// 62 题卷（2024-25）：单选从 1 重新编号，另加第十一大题。

export const LEDGER = [
  // ==================== 2021-2022（无答案） ====================
  { p: 'p2122', no: 1, seg: '听选', fam: 'f-listen-num', topic: '年龄数字', cat: '理解', diff: 'easy', mode: 'select', score: 1.5 },
  { p: 'p2122', no: 2, seg: '听选', fam: 'f-listen-detail', topic: '班级信息', cat: '理解', diff: 'easy', mode: 'select', score: 1.5 },
  { p: 'p2122', no: 3, seg: '听选', fam: 'f-listen-detail', topic: '想要的食物', cat: '理解', diff: 'easy', mode: 'select', score: 1.5 },
  { p: 'p2122', no: 4, seg: '听选', fam: 'f-listen-num', topic: '午餐价格', cat: '理解', diff: 'easy', mode: 'select', score: 1.5 },
  { p: 'p2122', no: 5, seg: '听选', fam: 'f-listen-detail', topic: '人物爱好', cat: '理解', diff: 'easy', mode: 'select', score: 1.5 },
  { p: 'p2122', no: 6, seg: '听选', fam: 'f-listen-main', topic: '谈话主题', cat: '综合', diff: 'mid', mode: 'select', score: 1.5 },
  { p: 'p2122', no: 7, seg: '听选', fam: 'f-listen-num', topic: '上学时刻', cat: '理解', diff: 'easy', mode: 'select', score: 1.5 },
  { p: 'p2122', no: 8, seg: '听选', fam: 'f-listen-detail', topic: '周末活动', cat: '理解', diff: 'mid', mode: 'select', score: 1.5 },

  { p: 'p2122', no: 9, seg: '听填', fam: 'f-listen-dict', topic: 'or 并列结构填词', cat: '识记', diff: 'mid', mode: 'write', score: 2 },
  { p: 'p2122', no: 10, seg: '听填', fam: 'f-listen-dict', topic: 'do word exercises', cat: '识记', diff: 'mid', mode: 'write', score: 2 },
  { p: 'p2122', no: 11, seg: '听填', fam: 'f-listen-dict', topic: '复习动作（小标题）', cat: '识记', diff: 'mid', mode: 'write', score: 2 },
  { p: 'p2122', no: 12, seg: '听填', fam: 'f-listen-dict', topic: 'after ... hours', cat: '识记', diff: 'mid', mode: 'write', score: 2 },

  { p: 'p2122', no: 13, seg: '单选', fam: 'f-pron', topic: '人称代词 he', cat: '应用', diff: 'easy', mode: 'select', score: 1, stemText: 'My father is a manager. ______ works in a hotel.', opts: ['She', 'He', 'It'], key: 1, ansSrc: '推导（原卷无答案）', errTags: ['没看主语是 father（男性），按「人」先想到 she', null, '把人当物，it 只能指物'] },
  { p: 'p2122', no: 14, seg: '单选', fam: 'f-pron', topic: '物主代词 her', cat: '应用', diff: 'easy', mode: 'select', score: 1, stemText: 'My grandma can\'t find ______ glasses, so she asks me for help.', opts: ['his', 'its', 'her'], key: 2, ansSrc: '推导（原卷无答案）', errTags: ['物主代词与主语人称不一致：grandma 是女性却用 his', '把人当成物，用了 its', null] },
  { p: 'p2122', no: 15, seg: '单选', fam: 'f-prep', topic: '时刻前用 at', cat: '应用', diff: 'easy', mode: 'select', score: 1, stemText: 'We usually start lessons ______ 8:00 am from Monday to Friday.', opts: ['at', 'in', 'on'], key: 0, ansSrc: '推导（原卷无答案）', errTags: [null, '把 at / in / on 的时间用法混了：in 接月份、年份、季节，不接具体时刻', 'on 只接具体日期和星期，不接时刻'] },
  { p: 'p2122', no: 16, seg: '单选', fam: 'f-pron', topic: '指示代词 This', cat: '应用', diff: 'easy', mode: 'select', score: 1, stemText: '______ is Mrs. Brown. Come and say hello.', opts: ['This', 'That', 'These'], key: 0, ansSrc: '推导（原卷无答案）', errTags: [null, '近指远指没分清：当面介绍人用 This，不是 That', '单复数没对上：后文是 is，主语不能用 These'] },
  { p: 'p2122', no: 17, seg: '单选', fam: 'f-therebe', topic: 'there is a cup', cat: '应用', diff: 'easy', mode: 'select', score: 1, stemText: 'There ______ a cup of hot water on the table. Please be careful!', opts: ['be', 'is', 'are'], key: 1, ansSrc: '推导（原卷无答案）', errTags: ['忘了 be 要按后面主语变位', null, '没看主语 a cup 是单数（there be 就近原则）'] },
  { p: 'p2122', no: 18, seg: '单选', fam: 'f-agree', topic: '三单 goes', cat: '应用', diff: 'mid', mode: 'select', score: 1, stemText: 'Mr. Lee usually ______ for a walk after dinner.', opts: ['go', 'goes', 'is going'], key: 1, ansSrc: '推导（原卷无答案）', errTags: ['第三人称单数漏了 -s', null, '把 usually 表习惯的动作当成了现在进行'] },
  { p: 'p2122', no: 19, seg: '单选', fam: 'f-tense', topic: '现在进行 are sleeping', cat: '应用', diff: 'mid', mode: 'select', score: 1, stemText: 'It\'s one o\'clock at night now. Most people ______.', opts: ['sleep', 'sleeps', 'are sleeping'], key: 2, ansSrc: '推导（原卷无答案）', errTags: ['没抓住 now 这个进行时信号', '既漏了进行时，又给复数主语加了 -s', null] },
  { p: 'p2122', no: 20, seg: '单选', fam: 'f-whq', topic: '疑问词 Where', cat: '应用', diff: 'easy', mode: 'select', score: 1, stemText: '—______ is the library?\n—It\'s on the left of the playground.', opts: ['Where', 'When', 'What'], key: 0, ansSrc: '推导（原卷无答案）', errTags: [null, '疑问词混淆：答语给的是地点，不是时间', '疑问词混淆：没看答语是地点'] },
  { p: 'p2122', no: 21, seg: '单选', fam: 'f-tense', topic: '现在进行 is running', cat: '应用', diff: 'mid', mode: 'select', score: 1, stemText: 'Look at the cat! It ______ a ball.', opts: ['is running after', 'runs after', 'run after'], key: 0, ansSrc: '推导（原卷无答案）', errTags: [null, '漏了进行时：Look! 提示动作正在发生', '既漏进行时，又没给 it 加 -s'] },
  { p: 'p2122', no: 22, seg: '单选', fam: 'f-comm', topic: '答谢用语（判断语义得体）', cat: '理解', diff: 'easy', mode: 'select', score: 1, stemText: '—Thank you for helping me print the document.\n—______.', opts: ['See you next time', 'Sorry to hear that', 'You are welcome'], key: 2, ansSrc: '推导（原卷无答案）', errTags: ['答谢用语的答语记混，误用告别语', '答谢用语的答语记混，误用听到坏消息时的应答', null] },

  { p: 'p2122', no: 23, seg: '完形选词', fam: 'f-cloze-word', topic: '名词 winter', cat: '理解', diff: 'mid', mode: 'select', score: 1 },
  { p: 'p2122', no: 24, seg: '完形选词', fam: 'f-cloze-word', topic: '动词 snows（三单）', cat: '理解', diff: 'mid', mode: 'select', score: 1 },
  { p: 'p2122', no: 25, seg: '完形选词', fam: 'f-cloze-word', topic: '动词 stops（三单）', cat: '理解', diff: 'mid', mode: 'select', score: 1 },
  { p: 'p2122', no: 26, seg: '完形选词', fam: 'f-cloze-word', topic: '形容词 big', cat: '理解', diff: 'mid', mode: 'select', score: 1 },

  { p: 'p2122', no: 27, seg: '完形选择', fam: 'f-cloze-ctx', topic: '房间名词', cat: '理解', diff: 'easy', mode: 'select', score: 1 },
  { p: 'p2122', no: 28, seg: '完形选择', fam: 'f-cloze-ctx', topic: '动物名词', cat: '理解', diff: 'easy', mode: 'select', score: 1 },
  { p: 'p2122', no: 29, seg: '完形选择', fam: 'f-cloze-ctx', topic: '位置名词', cat: '理解', diff: 'easy', mode: 'select', score: 1 },
  { p: 'p2122', no: 30, seg: '完形选择', fam: 'f-cloze-ctx', topic: '形容词 small', cat: '理解', diff: 'mid', mode: 'select', score: 1 },
  { p: 'p2122', no: 31, seg: '完形选择', fam: 'f-cloze-ctx', topic: '动词 make a pet', cat: '理解', diff: 'mid', mode: 'select', score: 1 },
  { p: 'p2122', no: 32, seg: '完形选择', fam: 'f-cloze-ctx', topic: '形容词 ready', cat: '理解', diff: 'mid', mode: 'select', score: 1 },

  { p: 'p2122', no: 33, seg: '阅读选择', fam: 'f-read-detail', topic: '海报信息定位', cat: '理解', diff: 'easy', mode: 'select', score: 2 , evLoc: 'A 篇 长颈鹿海报' , stemText: '______ favorite animal is the giraffe.' },
  { p: 'p2122', no: 34, seg: '阅读选择', fam: 'f-read-detail', topic: '动物习性定位', cat: '理解', diff: 'easy', mode: 'select', score: 2 , evLoc: 'A 篇 豹的海报' , stemText: 'Which animal sleeps on trees?' },
  { p: 'p2122', no: 35, seg: '阅读选择', fam: 'f-read-detail', topic: '原因细节', cat: '理解', diff: 'mid', mode: 'select', score: 2 , evLoc: 'A 篇 壁虎海报' , stemText: 'Why do people welcome the house gecko?' },
  { p: 'p2122', no: 36, seg: '阅读选择', fam: 'f-read-detail', topic: '谈话内容', cat: '理解', diff: 'easy', mode: 'select', score: 2 , evLoc: 'B 篇 第2段首句' , stemText: 'On the way home Nancy and Mary talk about ______.' },
  { p: 'p2122', no: 37, seg: '阅读选择', fam: 'f-read-detail', topic: '打电话原因', cat: '理解', diff: 'mid', mode: 'select', score: 2 , evLoc: 'B 篇 电话段' , stemText: 'Why does Mary call Nancy?' },
  { p: 'p2122', no: 38, seg: '阅读选择', fam: 'f-read-infer', topic: '撒谎动机推断', cat: '综合', diff: 'mid', mode: 'select', score: 2 , evLoc: 'B 篇 撒谎段' , stemText: 'Nancy lies because she doesn’t want to ______.' },
  { p: 'p2122', no: 39, seg: '阅读选择', fam: 'f-read-infer', topic: '人物性格推断', cat: '综合', diff: 'mid', mode: 'select', score: 2 , evLoc: 'B 篇 首段+结尾' , stemText: 'What do you know about Mary from the story?' },
  { p: 'p2122', no: 40, seg: '阅读选择', fam: 'f-read-detail', topic: '打哈欠条件', cat: '理解', diff: 'mid', mode: 'select', score: 2 , evLoc: 'C 篇 第2段' , stemText: 'According to the passage, some people yawn when ______.' },
  { p: 'p2122', no: 41, seg: '阅读选择', fam: 'f-read-detail', topic: '第四段细节', cat: '理解', diff: 'mid', mode: 'select', score: 2 , evLoc: 'C 篇 第4段' , stemText: 'From Paragraph 4, we know ______.' },
  { p: 'p2122', no: 42, seg: '阅读选择', fam: 'f-read-infer', topic: '女性推断', cat: '综合', diff: 'mid', mode: 'select', score: 2 , evLoc: 'C 篇 第6段' , stemText: 'What can we learn about women from the passage?' },
  { p: 'p2122', no: 43, seg: '阅读选择', fam: 'f-read-main', topic: '全文主旨', cat: '综合', diff: 'mid', mode: 'select', score: 2 , evLoc: 'C 篇 首句+全篇' , stemText: 'What is the passage mainly about?' },

  { p: 'p2122', no: 44, seg: '阅读简答', fam: 'f-read-answer', topic: '人们对蚂蚁的感受', cat: '应用', diff: 'easy', mode: 'write', score: 2 , evLoc: '简答 首段', refAns: 'We usually feel angry about them'  , stemText: 'How do people usually feel about ants according to the writer?' },
  { p: 'p2122', no: 45, seg: '阅读简答', fam: 'f-read-answer', topic: '蚂蚁遇到障碍怎么做', cat: '应用', diff: 'easy', mode: 'write', score: 2 , evLoc: '简答 Never give up 段', refAns: 'They just keep going'  , stemText: 'What do ants do when something is in front of them?' },
  { p: 'p2122', no: 46, seg: '阅读简答', fam: 'f-read-answer', topic: '负荷太大时怎么做', cat: '应用', diff: 'easy', mode: 'write', score: 2 , evLoc: '简答 Ask for help 段', refAns: 'It signals to the others for help'  , stemText: 'What does the ant do when a load is too big?' },
  { p: 'p2122', no: 47, seg: '阅读简答', fam: 'f-read-open', topic: '蚂蚁教给我们什么（概括）', cat: '综合', diff: 'hard', mode: 'write', score: 2 , evLoc: '简答 全文（概括）', refAns: 'They teach us to never give up, to ask for help, and to plan ahead'  , stemText: 'What can ants teach us?' },

  { p: 'p2122', no: 48, seg: '音标填词', fam: 'f-spell', topic: 'check', cat: '识记', diff: 'easy', mode: 'write', score: 1 , ipa: '[tʃek]', sent: 'His father often goes on the Internet to ___ the times of trains.', spell: ['字母组合 ch', 'ck 收尾'] },
  { p: 'p2122', no: 49, seg: '音标填词', fam: 'f-spell', topic: 'sweet', cat: '识记', diff: 'easy', mode: 'write', score: 1 , ipa: '[swiːt]', sent: 'Candy and cola are ___ food and drink.', spell: ['ee 组合'] },
  { p: 'p2122', no: 50, seg: '音标填词', fam: 'f-spell', topic: 'spring', cat: '识记', diff: 'easy', mode: 'write', score: 1 , ipa: '[sprɪŋ]', sent: 'My parents take me on a trip in ___ every year.', spell: ['三辅音丛 spr'] },
  { p: 'p2122', no: 51, seg: '音标填词', fam: 'f-spell', topic: 'panda', cat: '识记', diff: 'easy', mode: 'write', score: 1 , ipa: '[ˈpændə]', sent: 'The ___ eats about 30 kilos of bamboo a day.', spell: ['短元音 æ'] },

  { p: 'p2122', no: 52, seg: '汉译英', fam: 'f-sent', topic: 'have a break 句型', cat: '应用', diff: 'mid', mode: 'write', score: 2 , zh: '休息的时间到了。', hint: 'have a break', acts: ['固定搭配 have a break', 'It is time to do'], ans: "It's time to have a break." },
  { p: 'p2122', no: 53, seg: '汉译英', fam: 'f-sent', topic: 'too much meat 主谓', cat: '应用', diff: 'mid', mode: 'write', score: 2 , zh: '吃太多肉对儿童不好。', hint: 'too much meat', acts: ['主谓一致', 'too much + 不可数', 'be bad for'], ans: 'Eating too much meat is bad for children.' },
  { p: 'p2122', no: 54, seg: '汉译英', fam: 'f-sent', topic: '现在进行 wait for', cat: '应用', diff: 'mid', mode: 'write', score: 2 , zh: '她正在等公共汽车。', hint: 'wait for', acts: ['现在进行时', '固定搭配 wait for'], ans: 'She is waiting for a bus.' },

  { p: 'p2122', no: 55, seg: '文段表达', fam: 'f-write', topic: '介绍一位家庭成员（≥40 词）', cat: '综合', diff: 'hard', mode: 'write', score: 10 , scene: '介绍一位家庭成员', titleHint: 'My ______', questions: 'How old is he/she? / What is his/her job? / What does he/she like?', promptWords: 'teacher, manager, do sports, travel', essay: null },

  { p: 'p2122', no: 56, seg: '阅读简答', fam: 'f-read-answer', topic: 'Haley 在门口等的原因', cat: '应用', diff: 'mid', mode: 'write', score: 5, bonus: true , evLoc: '选做 第2段', refAns: 'Because they have to work on their science project today' , stemText: 'Why is Haley sitting by the mailbox?' },
  { p: 'p2122', no: 57, seg: '阅读简答', fam: 'f-read-open', topic: '最喜欢哪个人物及理由（开放）', cat: '综合', diff: 'hard', mode: 'write', score: 5, bonus: true , evLoc: '选做 全文（开放）', refAns: '开放题，参考答案未给统一答案' , stemText: 'Who do you like best, Sam, Kevin or Haley?' },

  // ==================== 2022-2023（教师版） ====================
  { p: 'p2223', no: 1, seg: '听选', fam: 'f-listen-detail', topic: '礼物送给谁', cat: '理解', diff: 'easy', mode: 'select', score: 1.5 },
  { p: 'p2223', no: 2, seg: '听选', fam: 'f-listen-detail', topic: '买什么礼物', cat: '理解', diff: 'easy', mode: 'select', score: 1.5 },
  { p: 'p2223', no: 3, seg: '听选', fam: 'f-listen-detail', topic: 'Betty 在做什么', cat: '理解', diff: 'easy', mode: 'select', score: 1.5 },
  { p: 'p2223', no: 4, seg: '听选', fam: 'f-listen-detail', topic: 'Betty 常用电脑做什么', cat: '理解', diff: 'easy', mode: 'select', score: 1.5 },
  { p: 'p2223', no: 5, seg: '听选', fam: 'f-listen-detail', topic: '寒假计划', cat: '理解', diff: 'easy', mode: 'select', score: 1.5 },
  { p: 'p2223', no: 6, seg: '听选', fam: 'f-listen-detail', topic: '如何获取更多信息', cat: '理解', diff: 'mid', mode: 'select', score: 1.5 },
  { p: 'p2223', no: 7, seg: '听选', fam: 'f-listen-detail', topic: '父亲周六做什么', cat: '理解', diff: 'easy', mode: 'select', score: 1.5 },
  { p: 'p2223', no: 8, seg: '听选', fam: 'f-listen-detail', topic: '谁喜欢科学', cat: '理解', diff: 'mid', mode: 'select', score: 1.5 },

  { p: 'p2223', no: 9, seg: '听填', fam: 'f-listen-dict', topic: 'Beijing Zoo 历史年数', cat: '识记', diff: 'mid', mode: 'write', score: 2 },
  { p: 'p2223', no: 10, seg: '听填', fam: 'f-listen-dict', topic: 'the ___ Hall', cat: '识记', diff: 'mid', mode: 'write', score: 2 },
  { p: 'p2223', no: 11, seg: '听填', fam: 'f-listen-dict', topic: 'eating and ___ outside', cat: '识记', diff: 'mid', mode: 'write', score: 2 },
  { p: 'p2223', no: 12, seg: '听填', fam: 'f-listen-dict', topic: 'comfortable and ___ life', cat: '识记', diff: 'mid', mode: 'write', score: 2 },

  { p: 'p2223', no: 13, seg: '单选', fam: 'f-pron', topic: '宾格代词 her', cat: '应用', diff: 'easy', mode: 'select', score: 1, stemText: 'My aunt is very kind and friendly, so we all like _______.', opts: ['she', 'her', 'hers'], key: 1, errTags: ['宾格位置用了主格 she', null, '名词性物主代词 hers 不能再带宾语，而 like 后面正缺宾语'] },
  { p: 'p2223', no: 14, seg: '单选', fam: 'f-therebe', topic: 'Is there any orange juice', cat: '应用', diff: 'mid', mode: 'select', score: 1, stemText: '—_______ there any orange juice in the fridge?\n—No, but there is some apple juice. Would you like some?', opts: ['Is', 'Are', 'Have'], key: 0, errTags: [null, '没看 orange juice 不可数，误用 are', '把 there be 句型与 have 混了'] },
  { p: 'p2223', no: 15, seg: '单选', fam: 'f-agree', topic: 'Elephants live 复数主语用原形', cat: '应用', diff: 'mid', mode: 'select', score: 1, stemText: 'Elephants _______ in groups in Africa and Asia.', opts: ['live', 'lives', 'is living'], key: 0, errTags: [null, '三单规则用反了：Elephants 是复数', '复数主语配了单数谓语 is living'] },
  { p: 'p2223', no: 16, seg: '单选', fam: 'f-prep', topic: '星期前用 on', cat: '应用', diff: 'easy', mode: 'select', score: 1, stemText: 'We have history _______ Thursday. It\'s one of my favorite subjects.', opts: ['in', 'at', 'on'], key: 2, errTags: ['星期前误用 in', 'at 只接具体时刻，不接星期', null] },
  { p: 'p2223', no: 17, seg: '单选', fam: 'f-agree', topic: '三单 goes', cat: '应用', diff: 'mid', mode: 'select', score: 1, stemText: 'Jack loves reading and he often _______ to the bookstore.', opts: ['go', 'goes', 'is going'], key: 1, errTags: ['三单漏了 -s', null, '把 often 表习惯的动作当成了现在进行'] },
  { p: 'p2223', no: 18, seg: '单选', fam: 'f-conj', topic: '因果连词 so（判断前后句逻辑）', cat: '理解', diff: 'mid', mode: 'select', score: 1, stemText: 'The carrot is good for eyes, _______ my mom often cooks it for me.', opts: ['so', 'but', 'because'], key: 0, errTags: [null, '前后句关系判反：这里是因果，不是转折', '因果方向搞反：because 后面跟原因，而这里后面是结果'] },
  { p: 'p2223', no: 19, seg: '单选', fam: 'f-whq', topic: '疑问词 What', cat: '应用', diff: 'easy', mode: 'select', score: 1, stemText: '—_______ do you do to celebrate your grandparent\'s birthday?\n—We usually make noodles and buy special presents.', opts: ['What', 'Why', 'Where'], key: 0, errTags: [null, '疑问词混淆：答语说的是「做什么」，不是「为什么」', '疑问词混淆：答语是活动内容，不是地点'] },
  { p: 'p2223', no: 20, seg: '单选', fam: 'f-tense', topic: '现在进行 is singing', cat: '应用', diff: 'mid', mode: 'select', score: 1, stemText: '—Listen! Someone _______ in the classroom.\n—It\'s beautiful.', opts: ['sing', 'is singing', 'are singing'], key: 1, errTags: ['漏了进行时：Listen! 提示正在发生', null, 'Someone 作主语按单数，不能用 are'] },
  { p: 'p2223', no: 21, seg: '单选', fam: 'f-tense', topic: '现在进行 am drawing', cat: '应用', diff: 'mid', mode: 'select', score: 1, stemText: '—What are you doing, Mary?\n—I _______ a map of China. It is my geography homework.', opts: ['draw', 'am drawing', 'draws'], key: 1, errTags: ['漏了进行时：问句 already 用了 are doing', null, '既漏进行时，又给 I 加了 -s'] },
  { p: 'p2223', no: 22, seg: '单选', fam: 'f-neg', topic: "三单否定 doesn't", cat: '应用', diff: 'mid', mode: 'select', score: 1, stemText: 'My mother _______ work at weekends, so we have time to visit my grandparents.', opts: ['isn\'t', 'don\'t', 'doesn\'t'], key: 2, errTags: ['把实义动词的否定与 be 的否定混了', '第三人称单数的否定用了 don\'t', null] },

  { p: 'p2223', no: 23, seg: '完形选词', fam: 'f-cloze-word', topic: '名词 friends', cat: '理解', diff: 'mid', mode: 'select', score: 1 },
  { p: 'p2223', no: 24, seg: '完形选词', fam: 'f-cloze-word', topic: '动词 introduce yourself', cat: '理解', diff: 'mid', mode: 'select', score: 1 },
  { p: 'p2223', no: 25, seg: '完形选词', fam: 'f-cloze-word', topic: '名词 interests', cat: '理解', diff: 'mid', mode: 'select', score: 1 },
  { p: 'p2223', no: 26, seg: '完形选词', fam: 'f-cloze-word', topic: '动词 like（三单）', cat: '理解', diff: 'mid', mode: 'select', score: 1 },

  { p: 'p2223', no: 27, seg: '完形选择', fam: 'f-cloze-ctx', topic: '形容词 afraid', cat: '理解', diff: 'mid', mode: 'select', score: 1 },
  { p: 'p2223', no: 28, seg: '完形选择', fam: 'f-cloze-ctx', topic: '频率副词 never', cat: '理解', diff: 'mid', mode: 'select', score: 1 },
  { p: 'p2223', no: 29, seg: '完形选择', fam: 'f-cloze-ctx', topic: '名词 plan', cat: '理解', diff: 'mid', mode: 'select', score: 1 },
  { p: 'p2223', no: 30, seg: '完形选择', fam: 'f-cloze-ctx', topic: '名词 drink', cat: '理解', diff: 'mid', mode: 'select', score: 1 },
  { p: 'p2223', no: 31, seg: '完形选择', fam: 'f-cloze-ctx', topic: '动词 share', cat: '理解', diff: 'mid', mode: 'select', score: 1 },
  { p: 'p2223', no: 32, seg: '完形选择', fam: 'f-cloze-ctx', topic: '动词 love', cat: '理解', diff: 'mid', mode: 'select', score: 1 },

  { p: 'p2223', no: 33, seg: '阅读选择', fam: 'f-read-detail', topic: '各国早餐表格定位', cat: '理解', diff: 'easy', mode: 'select', score: 2 , evLoc: 'A 篇 Japan 栏' , stemText: 'In Japan children love _______ for breakfast.' },
  { p: 'p2223', no: 34, seg: '阅读选择', fam: 'f-read-detail', topic: '哪国吃奶酪面包火腿', cat: '理解', diff: 'easy', mode: 'select', score: 2 , evLoc: 'A 篇 Brazil 栏' , stemText: 'Children ________ usually eat cheese, bread and ham for breakfast.' },
  { p: 'p2223', no: 35, seg: '阅读选择', fam: 'f-read-detail', topic: '哪道菜快捷易做', cat: '理解', diff: 'easy', mode: 'select', score: 2 , evLoc: 'A 篇 Italy 栏' , stemText: '_______ is perfect for the family because it is quick and easy to make.' },
  { p: 'p2223', no: 36, seg: '阅读选择', fam: 'f-read-detail', topic: '邀请函来自谁', cat: '理解', diff: 'easy', mode: 'select', score: 2 , evLoc: 'B 篇 首段' , stemText: 'Ava got the invitation from _______.' },
  { p: 'p2223', no: 37, seg: '阅读选择', fam: 'f-read-detail', topic: 'Ava 不想去派对的原因', cat: '理解', diff: 'mid', mode: 'select', score: 2 , evLoc: 'B 篇 中段' , stemText: 'Ava didn’t want to go to the pool party because _______.' },
  { p: 'p2223', no: 38, seg: '阅读选择', fam: 'f-read-detail', topic: '母亲说了什么', cat: '理解', diff: 'mid', mode: 'select', score: 2 , evLoc: 'B 篇 母亲段' , stemText: 'What did Ava’s mother tell her to do?' },
  { p: 'p2223', no: 39, seg: '阅读选择', fam: 'f-read-main', topic: '故事寓意（诚实）', cat: '综合', diff: 'mid', mode: 'select', score: 2 , evLoc: 'B 篇 父亲段+结尾' , stemText: 'What lesson can we learn from the story?' },
  { p: 'p2223', no: 40, seg: '阅读选择', fam: 'f-read-detail', topic: '作者幼年开始跑步的原因', cat: '理解', diff: 'mid', mode: 'select', score: 2 , evLoc: 'C 篇 第2段' , stemText: 'Why did the writer start running at an early age?' },
  { p: 'p2223', no: 41, seg: '阅读选择', fam: 'f-read-word', topic: 'at an all-time high 释义', cat: '综合', diff: 'mid', mode: 'select', score: 2 , evLoc: 'C 篇 第6段' , stemText: 'The underlined phrase “at an all-time high” probably means _______.' },
  { p: 'p2223', no: 42, seg: '阅读选择', fam: 'f-read-infer', topic: '作者情况推断', cat: '综合', diff: 'mid', mode: 'select', score: 2 , evLoc: 'C 篇 首段' , stemText: 'What can we know about the writer?' },
  { p: 'p2223', no: 43, seg: '阅读选择', fam: 'f-read-main', topic: '全文主旨', cat: '综合', diff: 'mid', mode: 'select', score: 2 , evLoc: 'C 篇 首段' , stemText: 'What’s the passage mainly about?' },

  { p: 'p2223', no: 44, seg: '阅读简答', fam: 'f-read-answer', topic: '科学家的特殊帮手', cat: '应用', diff: 'easy', mode: 'write', score: 2 , evLoc: '简答 第1段', refAns: 'Tiger sharks'  , stemText: 'Who are the scientists’ unusual helpers in the passage?' },
  { p: 'p2223', no: 45, seg: '阅读简答', fam: 'f-read-answer', topic: '为何难找到海草', cat: '应用', diff: 'easy', mode: 'write', score: 2 , evLoc: '简答 第3段', refAns: 'Because the water is too deep and not clear enough'  , stemText: 'Why is it hard for the scientists to find the sea grasses?' },
  { p: 'p2223', no: 46, seg: '阅读简答', fam: 'f-read-answer', topic: '科学家如何找到相机', cat: '应用', diff: 'mid', mode: 'write', score: 2 , evLoc: '简答 第4段', refAns: 'By tracking signals'  , stemText: 'How did the scientists find the floating cameras?' },
  { p: 'p2223', no: 47, seg: '阅读简答', fam: 'f-read-open', topic: '末段作者想告诉我们什么（概括）', cat: '综合', diff: 'hard', mode: 'write', score: 2 , evLoc: '简答 末段', refAns: 'Large underwater animals are useful in helping to learn more about life under the sea'  , stemText: 'What does the writer want to tell us in the last paragraph?' },

  { p: 'p2223', no: 48, seg: '音标填词', fam: 'f-spell', topic: 'cut', cat: '识记', diff: 'easy', mode: 'write', score: 1 , ipa: '[kʌt]', sent: "Sam, let's ___ the big birthday cake together.", spell: ['短元音 ʌ'] },
  { p: 'p2223', no: 49, seg: '音标填词', fam: 'f-spell', topic: 'film', cat: '识记', diff: 'easy', mode: 'write', score: 1 , ipa: '[fɪlm]', sent: 'Would you like to see a ___ with me this Sunday?', spell: ['短元音 ɪ'] },
  { p: 'p2223', no: 50, seg: '音标填词', fam: 'f-spell', topic: 'funny', cat: '识记', diff: 'easy', mode: 'write', score: 1 , ipa: '[ˈfʌni]', sent: 'When you are sad, try to read some ___ stories.', spell: ['双写 nn', 'y 收尾'] },
  { p: 'p2223', no: 51, seg: '音标填词', fam: 'f-spell', topic: 'driver', cat: '识记', diff: 'easy', mode: 'write', score: 1 , ipa: '[ˈdraɪvə]', sent: 'My uncle is a ___ and he works for a bus company.', spell: ['辅音丛 dr', 'er 弱读'] },

  { p: 'p2223', no: 52, seg: '汉译英', fam: 'f-sent', topic: '现在进行 clean 句型', cat: '应用', diff: 'mid', mode: 'write', score: 2 , zh: '学生们正在打扫教室。', hint: 'clean', acts: ['现在进行时'], ans: 'The students are cleaning the classroom.' },
  { p: 'p2223', no: 53, seg: '汉译英', fam: 'f-sent', topic: 'often + 三单 watch', cat: '应用', diff: 'mid', mode: 'write', score: 2 , zh: 'Jack 经常和他爸爸一起看足球比赛。', hint: 'watch', acts: ['主谓一致（三单）', '频率副词 often'], ans: 'Jack often watches football matches with his dad.' },
  { p: 'p2223', no: 54, seg: '汉译英', fam: 'f-sent', topic: 'there be 句型', cat: '应用', diff: 'mid', mode: 'write', score: 2 , zh: '图书馆里有许多新书。', hint: 'there be', acts: ['there be 句型'], ans: 'There are many new books in the library.' },

  { p: 'p2223', no: 55, seg: '文段表达', fam: 'f-write', topic: '家庭欢乐时刻发言稿（≥40 词）', cat: '综合', diff: 'hard', mode: 'write', score: 10 , scene: '家庭欢乐时刻发言稿', titleHint: 'My Family Fun Time', questions: 'When is your family fun time? / What do you and your family usually do? / What do you think of your family fun time?', promptWords: 'weekend, talk, exercise, movie, warm, love', essay: null },

  { p: 'p2223', no: 56, seg: '阅读简答', fam: 'f-read-answer', topic: 'Grace 的问题是什么', cat: '应用', diff: 'mid', mode: 'write', score: 5, bonus: true , evLoc: '选做 第1段', refAns: 'Her friends laughed at her dream of becoming a firefighter' , stemText: 'What was Grace’s problem?' },
  { p: 'p2223', no: 57, seg: '阅读简答', fam: 'f-read-open', topic: '问题如何解决（概括）', cat: '综合', diff: 'hard', mode: 'write', score: 5, bonus: true , evLoc: '选做 末段', refAns: 'Her mom searched online, Grace emailed the firefighter, and Constance came to her birthday' , stemText: 'How was the problem solved?' },

  // ==================== 2023-2024（教师版） ====================
  { p: 'p2324', no: 1, seg: '听选', fam: 'f-listen-num', topic: '哥哥年龄', cat: '理解', diff: 'easy', mode: 'select', score: 1.5 },
  { p: 'p2324', no: 2, seg: '听选', fam: 'f-listen-detail', topic: '父亲职业', cat: '理解', diff: 'easy', mode: 'select', score: 1.5 },
  { p: 'p2324', no: 3, seg: '听选', fam: 'f-listen-detail', topic: '最喜欢的动物', cat: '理解', diff: 'easy', mode: 'select', score: 1.5 },
  { p: 'p2324', no: 4, seg: '听选', fam: 'f-listen-detail', topic: '放学后的计划', cat: '理解', diff: 'easy', mode: 'select', score: 1.5 },
  { p: 'p2324', no: 5, seg: '听选', fam: 'f-listen-num', topic: '科学课在周几', cat: '理解', diff: 'easy', mode: 'select', score: 1.5 },
  { p: 'p2324', no: 6, seg: '听选', fam: 'f-listen-detail', topic: '喜欢历史的原因', cat: '理解', diff: 'mid', mode: 'select', score: 1.5 },
  { p: 'p2324', no: 7, seg: '听选', fam: 'f-listen-detail', topic: '独白信息判断', cat: '理解', diff: 'mid', mode: 'select', score: 1.5 },
  { p: 'p2324', no: 8, seg: '听选', fam: 'f-listen-main', topic: '讲话目的', cat: '综合', diff: 'mid', mode: 'select', score: 1.5 },

  { p: 'p2324', no: 9, seg: '听填', fam: 'f-listen-dict', topic: 'It helps us ___ , remember', cat: '识记', diff: 'mid', mode: 'write', score: 2 },
  { p: 'p2324', no: 10, seg: '听填', fam: 'f-listen-dict', topic: "It's always ___ to get a letter", cat: '识记', diff: 'mid', mode: 'write', score: 2 },
  { p: 'p2324', no: 11, seg: '听填', fam: 'f-listen-dict', topic: 'Typing saves ___', cat: '识记', diff: 'mid', mode: 'write', score: 2 },
  { p: 'p2324', no: 12, seg: '听填', fam: 'f-listen-dict', topic: 'just need to ___ a few keys', cat: '识记', diff: 'mid', mode: 'write', score: 2 },

  { p: 'p2324', no: 13, seg: '单选', fam: 'f-pron', topic: '代词 She', cat: '应用', diff: 'easy', mode: 'select', score: 1, stemText: '—Who\'s the girl over there?\n—________ is my new classmate, Betty.', opts: ['He', 'She', 'It'], key: 1, errTags: ['没看 the girl 是女性', null, '指人用了 it'] },
  { p: 'p2324', no: 14, seg: '单选', fam: 'f-prep', topic: '时刻前用 at', cat: '应用', diff: 'easy', mode: 'select', score: 1, stemText: '—Miss Lee, when do we have lunch?\n—Lunch is usually ________ 12:00, after the fourth class.', opts: ['at', 'on', 'in'], key: 0, errTags: [null, '时刻前误用 on', '时刻前误用 in'] },
  { p: 'p2324', no: 15, seg: '单选', fam: 'f-prep', topic: 'be bad for 固定搭配', cat: '应用', diff: 'easy', mode: 'select', score: 1, stemText: 'Don\'t eat too much chocolate. It is bad ________ your teeth.', opts: ['to', 'with', 'for'], key: 2, errTags: ['固定搭配记错：be bad for，不是 be bad to', '固定搭配记错：be bad for，不是 be bad with', null] },
  { p: 'p2324', no: 16, seg: '单选', fam: 'f-whq', topic: 'How many 修饰可数名词', cat: '应用', diff: 'mid', mode: 'select', score: 1, stemText: '—________ books do you read every month, Mike?\n—Two or three.', opts: ['How much', 'How many', 'How old'], key: 1, errTags: ['可数不可数混了：books 可数，不用 How much', null, '疑问词搞错：How old 问年龄'] },
  { p: 'p2324', no: 17, seg: '单选', fam: 'f-tense', topic: '助动词后用原形 have', cat: '应用', diff: 'mid', mode: 'select', score: 1, stemText: '—Do you ________ fruit and vegetables every day, Tony?\n—Yes, because they can keep me healthy.', opts: ['have', 'has', 'having'], key: 0, errTags: [null, '助动词 do 后面仍用了三单形式', '助动词后面用了 -ing'] },
  { p: 'p2324', no: 18, seg: '单选', fam: 'f-therebe', topic: 'there are + 复数', cat: '应用', diff: 'easy', mode: 'select', score: 1, stemText: 'My school is very beautiful. There ________ lots of flowers and trees around it.', opts: ['have', 'is', 'are'], key: 2, errTags: ['把 there be 与 have 混了', '没看 lots of flowers 是复数', null] },
  { p: 'p2324', no: 19, seg: '单选', fam: 'f-agree', topic: 'People 后谓语用原形 buy', cat: '应用', diff: 'mid', mode: 'select', score: 1, stemText: 'People in China usually ________ train tickets on the Internet.', opts: ['buy', 'buys', 'are buying'], key: 0, errTags: [null, '把 People 当成单数', '把 usually 表习惯的动作当成了现在进行'] },
  { p: 'p2324', no: 20, seg: '单选', fam: 'f-agree', topic: 'it 后三单 eats', cat: '应用', diff: 'mid', mode: 'select', score: 1, stemText: 'The panda likes to eat bamboo, and it sometimes ________ other plants.', opts: ['eat', 'eats', 'is eating'], key: 1, errTags: ['it 作主语漏了三单 -s', null, '把 sometimes 表习惯的动作当成了现在进行'] },
  { p: 'p2324', no: 21, seg: '单选', fam: 'f-tense', topic: '现在进行 am looking', cat: '应用', diff: 'mid', mode: 'select', score: 1, stemText: '—What are you doing, Tom?\n—I ________ for my cat. I can\'t find it anywhere.', opts: ['look', 'looks', 'am looking'], key: 2, errTags: ['漏了进行时：问句 already 用了 are doing', '既漏进行时，又给 I 加了 -s', null] },
  { p: 'p2324', no: 22, seg: '单选', fam: 'f-whq', topic: '疑问词 Where', cat: '应用', diff: 'easy', mode: 'select', score: 1, stemText: '—Linda! ________ is your mom?\n—She is in the dining room.', opts: ['What', 'Where', 'How'], key: 1, errTags: ['疑问词混淆：答语给的是地点，不是「什么」', null, '疑问词混淆：How 问方式或状况，答语是地点'] },

  { p: 'p2324', no: 23, seg: '完形选词', fam: 'f-cloze-word', topic: '名词 playground', cat: '理解', diff: 'mid', mode: 'select', score: 1 },
  { p: 'p2324', no: 24, seg: '完形选词', fam: 'f-cloze-word', topic: '副词 fast', cat: '理解', diff: 'mid', mode: 'select', score: 1 },
  { p: 'p2324', no: 25, seg: '完形选词', fam: 'f-cloze-word', topic: '动词 share', cat: '理解', diff: 'mid', mode: 'select', score: 1 },
  { p: 'p2324', no: 26, seg: '完形选词', fam: 'f-cloze-word', topic: '副词 finally', cat: '理解', diff: 'mid', mode: 'select', score: 1 },

  { p: 'p2324', no: 27, seg: '完形选择', fam: 'f-cloze-ctx', topic: '形容词 ready', cat: '理解', diff: 'mid', mode: 'select', score: 1 },
  { p: 'p2324', no: 28, seg: '完形选择', fam: 'f-cloze-ctx', topic: '名词 questions', cat: '理解', diff: 'mid', mode: 'select', score: 1 },
  { p: 'p2324', no: 29, seg: '完形选择', fam: 'f-cloze-ctx', topic: '动词 gets up', cat: '理解', diff: 'mid', mode: 'select', score: 1 },
  { p: 'p2324', no: 30, seg: '完形选择', fam: 'f-cloze-ctx', topic: '名词 schoolbag', cat: '理解', diff: 'mid', mode: 'select', score: 1 },
  { p: 'p2324', no: 31, seg: '完形选择', fam: 'f-cloze-ctx', topic: '形容词 heavy feet（固定搭配）', cat: '应用', diff: 'mid', mode: 'select', score: 1 },
  { p: 'p2324', no: 32, seg: '完形选择', fam: 'f-cloze-ctx', topic: '动词 smiles', cat: '理解', diff: 'mid', mode: 'select', score: 1 },

  { p: 'p2324', no: 33, seg: '阅读选择', fam: 'f-read-match', topic: '匹配：爱动植物 → 自然营', cat: '理解', diff: 'easy', mode: 'select', score: 2 , evLoc: 'A 篇 Winter Nature Camp' , stemText: '___33___ I love animals and plants and I want to know about their life in winter.' },
  { p: 'p2324', no: 34, seg: '阅读选择', fam: 'f-read-match', topic: '匹配：想玩单板 → 雪上运动营', cat: '理解', diff: 'easy', mode: 'select', score: 2 , evLoc: 'A 篇 Snow Sports Camp' , stemText: '___34___ I\'m interested in snowboarding and I want to try cool sports with new friends.' },
  { p: 'p2324', no: 35, seg: '阅读选择', fam: 'f-read-match', topic: '匹配：爱动手 → 雪艺术营', cat: '理解', diff: 'easy', mode: 'select', score: 2 , evLoc: 'A 篇 Snow Art Camp' , stemText: '___35___ I enjoy making things and I\'d like to use snow to make great artwork.' },
  { p: 'p2324', no: 36, seg: '阅读选择', fam: 'f-read-detail', topic: 'Emma 家夏天的传统', cat: '理解', diff: 'easy', mode: 'select', score: 2 , evLoc: 'B 篇 第1段' , stemText: 'Emma’s family always ________ in summer.' },
  { p: 'p2324', no: 37, seg: '阅读选择', fam: 'f-read-detail', topic: '阁楼里发现了什么', cat: '理解', diff: 'easy', mode: 'select', score: 2 , evLoc: 'B 篇 第2段' , stemText: 'What do Emma and her cousins find in the attic?' },
  { p: 'p2324', no: 38, seg: '阅读选择', fam: 'f-read-detail', topic: '听完故事后的感受', cat: '理解', diff: 'mid', mode: 'select', score: 2 , evLoc: 'B 篇 第5段' , stemText: 'Emma feels ________ after listening to her grandma share stories.' },
  { p: 'p2324', no: 39, seg: '阅读选择', fam: 'f-read-main', topic: '作者主要想告诉我们', cat: '综合', diff: 'mid', mode: 'select', score: 2 , evLoc: 'B 篇 第2+4段' , stemText: 'The writer mainly wants to tell us ________.' },
  { p: 'p2324', no: 40, seg: '阅读选择', fam: 'f-read-detail', topic: '如何养成健康习惯', cat: '理解', diff: 'mid', mode: 'select', score: 2 , evLoc: 'C 篇 第1段' , stemText: 'We can work healthy exercise and eating habits into our lives by ________.' },
  { p: 'p2324', no: 41, seg: '阅读选择', fam: 'f-read-infer', topic: '从全文可以得知', cat: '综合', diff: 'mid', mode: 'select', score: 2 , evLoc: 'C 篇 第3段' , stemText: 'What can we learn from this passage?' },
  { p: 'p2324', no: 42, seg: '阅读选择', fam: 'f-read-word', topic: 'occasionally 释义', cat: '综合', diff: 'mid', mode: 'select', score: 2 , evLoc: 'C 篇 第5段 上下文' , stemText: 'The underlined word “occasionally” in Paragraph 5 probably means ________.' },
  { p: 'p2324', no: 43, seg: '阅读选择', fam: 'f-read-main', topic: '作者写作目的', cat: '综合', diff: 'mid', mode: 'select', score: 2 , evLoc: 'C 篇 首段末句' , stemText: 'Why does the writer write this passage?' },

  { p: 'p2324', no: 44, seg: '阅读简答', fam: 'f-read-answer', topic: '12 颗葡萄象征什么', cat: '应用', diff: 'easy', mode: 'write', score: 2 , evLoc: '简答 第2段', refAns: 'These 12 grapes stand for the 12 months of the year'  , stemText: 'What do the 12 grapes stand for in Spain?' },
  { p: 'p2324', no: 45, seg: '阅读简答', fam: 'f-read-answer', topic: '日本为何送钱', cat: '应用', diff: 'easy', mode: 'write', score: 2 , evLoc: '简答 第3段', refAns: 'To bring good luck and welcome the New Year'  , stemText: 'Why do people in Japan give money as a New Year’s gif?' },
  { p: 'p2324', no: 46, seg: '阅读简答', fam: 'f-read-answer', topic: '加拿大怎么庆祝', cat: '应用', diff: 'easy', mode: 'write', score: 2 , evLoc: '简答 第4段', refAns: 'By jumping into the sea'  , stemText: 'How do some people in Canada celebrate the new year?' },
  { p: 'p2324', no: 47, seg: '阅读简答', fam: 'f-read-open', topic: '全文主要讲什么（概括）', cat: '综合', diff: 'mid', mode: 'write', score: 2 , evLoc: '简答 首段', refAns: 'Some ways and traditions to celebrate the coming new year'  , stemText: 'What is the passage mainly about?' },

  { p: 'p2324', no: 48, seg: '音标填词', fam: 'f-spell', topic: 'map', cat: '识记', diff: 'easy', mode: 'write', score: 1 , ipa: '[mæp]', sent: 'There is a ___ on the wall in my room.', spell: ['短元音 æ'] },
  { p: 'p2324', no: 49, seg: '音标填词', fam: 'f-spell', topic: 'party', cat: '识记', diff: 'easy', mode: 'write', score: 1 , ipa: '[ˈpɑːti]', sent: 'I usually hold a ___ at home on my birthday.', spell: ['ar 组合'] },
  { p: 'p2324', no: 50, seg: '音标填词', fam: 'f-spell', topic: 'fish', cat: '识记', diff: 'easy', mode: 'write', score: 1 , ipa: '[fɪʃ]', sent: "Meat and ___ are healthy food but too much meat isn't healthy.", spell: ['sh 组合'] },
  { p: 'p2324', no: 51, seg: '音标填词', fam: 'f-spell', topic: 'big', cat: '识记', diff: 'easy', mode: 'write', score: 1 , ipa: '[bɪg]', sent: 'In the evening before Spring Festival we usually have a ___ family dinner.', spell: ['短元音 ɪ'] },

  { p: 'p2324', no: 52, seg: '汉译英', fam: 'f-sent', topic: 'be good at 句型', cat: '应用', diff: 'mid', mode: 'write', score: 2 , zh: '大明擅长踢足球。', hint: 'be good at', acts: ['固定搭配 be good at + 动名词'], ans: 'Daming is good at playing football.' },
  { p: 'p2324', no: 53, seg: '汉译英', fam: 'f-sent', topic: "It's time to do 句型", cat: '应用', diff: 'mid', mode: 'write', score: 2 , zh: '到了大扫除的时间了。', hint: 'do some cleaning', acts: ['固定句式 It is time to do'], ans: "It's time to do some cleaning." },
  { p: 'p2324', no: 54, seg: '汉译英', fam: 'f-sent', topic: 'get ready for 现在进行', cat: '应用', diff: 'mid', mode: 'write', score: 2 , zh: '我们正在为春节做准备。', hint: 'get ready for', acts: ['现在进行时', '固定搭配 get ready for'], ans: 'We are getting ready for the Spring Festival.' },

  { p: 'p2324', no: 55, seg: '文段表达', fam: 'f-write', topic: '感谢某人并说明做法与理由（≥40 词）', cat: '综合', diff: 'hard', mode: 'write', score: 10 , scene: '感谢某人并说明做法与理由', titleHint: '', questions: 'Who do you want to thank? / What do you want to do for him/her? / Why do you want to do so?', promptWords: 'present, book, like reading, show', essay: 'I want to buy some fish and books for my mother. I am getting fatter and fatter, while my mom is getting thinner and thinner. She should eat more fish and other delicious food. And she likes reading books. So I want to give her favourite books to thank her. I think it is good for her body and spirits.' },

  { p: 'p2324', no: 56, seg: '阅读简答', fam: 'f-read-answer', topic: '列出四项有意义的活动', cat: '应用', diff: 'mid', mode: 'write', score: 5, bonus: true , evLoc: '选做 末段', refAns: 'Building a special place / making reading or exercise plans / making up a game / learning something new' , stemText: 'According to Dr.' },
  { p: 'p2324', no: 57, seg: '阅读简答', fam: 'f-read-open', topic: '无聊是好是坏 + 至少两条理由', cat: '综合', diff: 'hard', mode: 'write', score: 5, bonus: true , evLoc: '选做 全文（开放）', refAns: '开放题；参考答案未给统一答案，需表明观点 + 至少两条理由' , stemText: 'Do you think boredom is a good thing or a bad thing?' },

  // ==================== 2024-2025（教师版，62 题卷，单选从 1 重新编号） ====================
  { p: 'p2425', no: 1, seg: '听选', fam: 'f-listen-detail', topic: '同行人物', cat: '理解', diff: 'easy', mode: 'select', score: 1.5 },
  { p: 'p2425', no: 2, seg: '听选', fam: 'f-listen-num', topic: '停留时长', cat: '理解', diff: 'easy', mode: 'select', score: 1.5 },
  { p: 'p2425', no: 3, seg: '听选', fam: 'f-listen-detail', topic: '想要的宠物', cat: '理解', diff: 'easy', mode: 'select', score: 1.5 },
  { p: 'p2425', no: 4, seg: '听选', fam: 'f-listen-detail', topic: '照看宠物的人', cat: '理解', diff: 'easy', mode: 'select', score: 1.5 },
  { p: 'p2425', no: 5, seg: '听选', fam: 'f-listen-detail', topic: '参加的社团', cat: '理解', diff: 'easy', mode: 'select', score: 1.5 },
  { p: 'p2425', no: 6, seg: '听选', fam: 'f-listen-detail', topic: '女孩将要做的事', cat: '理解', diff: 'easy', mode: 'select', score: 1.5 },
  { p: 'p2425', no: 7, seg: '听选', fam: 'f-listen-detail', topic: '独白信息判断', cat: '理解', diff: 'mid', mode: 'select', score: 1.5 },
  { p: 'p2425', no: 8, seg: '听选', fam: 'f-listen-main', topic: '讲话目的', cat: '综合', diff: 'mid', mode: 'select', score: 1.5 },

  { p: 'p2425', no: 9, seg: '听填', fam: 'f-listen-dict', topic: 'turn a big ___ into', cat: '识记', diff: 'mid', mode: 'write', score: 2 },
  { p: 'p2425', no: 10, seg: '听填', fam: 'f-listen-dict', topic: 'ask your ___ for help', cat: '识记', diff: 'mid', mode: 'write', score: 2 },
  { p: 'p2425', no: 11, seg: '听填', fam: 'f-listen-dict', topic: '___ your time', cat: '识记', diff: 'mid', mode: 'write', score: 2 },
  { p: 'p2425', no: 12, seg: '听填', fam: 'f-listen-dict', topic: 'about ___ minutes', cat: '识记', diff: 'mid', mode: 'write', score: 2 },

  { p: 'p2425', no: 1, seg: '单选', fam: 'f-pron', topic: '代词 she（官方标注：代词辨析）', cat: '应用', diff: 'easy', mode: 'select', score: 1, stemText: 'My sister is a doctor and ________ works in a hospital near her home.', opts: ['he', 'she', 'they'], key: 1, errTags: ['没看主语是 sister（女性）', null, '单数主语用了复数代词'] },
  { p: 'p2425', no: 2, seg: '单选', fam: 'f-prep', topic: '介词 in + 季节', cat: '应用', diff: 'easy', mode: 'select', score: 1, stemText: 'People usually plant trees and flowers ________ spring.', opts: ['in', 'on', 'to'], key: 0, errTags: [null, '季节前误用 on', '介词搭配错：不接 to'] },
  { p: 'p2425', no: 3, seg: '单选', fam: 'f-conj', topic: '并列连词 but（判断前后句逻辑）', cat: '理解', diff: 'mid', mode: 'select', score: 1, stemText: 'Parents\' love may be silent, ________ it is always there for us.', opts: ['so', 'or', 'but'], key: 2, errTags: ['判成因果：前后是让步转折，不是因果', '判成选择关系', null] },
  { p: 'p2425', no: 4, seg: '单选', fam: 'f-adjadv', topic: '频率副词 never（判断语义）', cat: '理解', diff: 'mid', mode: 'select', score: 1, stemText: 'I ________ eat too much sweet food because it\'s bad for my teeth.', opts: ['always', 'never', 'often'], key: 1, errTags: ['语义反了：后半句说坏处，说明是从不吃', null, '语义不通：often 与 because 的坏处对不上'] },
  { p: 'p2425', no: 5, seg: '单选', fam: 'f-whq', topic: '一般疑问句助动词 Does', cat: '应用', diff: 'easy', mode: 'select', score: 1, stemText: '—________ Tony play the piano every day?\n—Yes, he does.', opts: ['Does', 'Do', 'Is'], key: 0, errTags: [null, '第三人称单数的疑问句用了 Do', '实义动词的疑问句用了 be 动词'] },
  { p: 'p2425', no: 6, seg: '单选', fam: 'f-therebe', topic: 'there are + 复数', cat: '应用', diff: 'easy', mode: 'select', score: 1, stemText: '________ over 200 kinds of pigeons in the world.', opts: ['There is', 'There are', 'There be'], key: 1, errTags: ['没看 kinds 是复数', null, '忘了 there be 里 be 要变位'] },
  { p: 'p2425', no: 7, seg: '单选', fam: 'f-whq', topic: '特殊疑问词 Where', cat: '应用', diff: 'easy', mode: 'select', score: 1, stemText: '—________ are we going for our school trip next week, Emma?\n—We are going to the Great Wall.', opts: ['Where', 'Why', 'How'], key: 0, errTags: [null, '疑问词混淆：答语给的是地点，不是原因', '疑问词混淆：How 问方式，答语是地点'] },
  { p: 'p2425', no: 8, seg: '单选', fam: 'f-agree', topic: '三单 listens', cat: '应用', diff: 'mid', mode: 'select', score: 1, stemText: 'My grandpa loves Beijing Opera and he ________ it on the radio every evening.', opts: ['listen to', 'listens to', 'listening to'], key: 1, errTags: ['第三人称单数漏了 -s', null, '谓语位置用了 -ing'] },
  { p: 'p2425', no: 9, seg: '单选', fam: 'f-tense', topic: '现在进行 are playing', cat: '应用', diff: 'mid', mode: 'select', score: 1, stemText: '—Where are the boys?\n—Look! They ________ basketball on the playground.', opts: ['are playing', 'play', 'played'], key: 0, errTags: [null, '漏了进行时：Look! 提示正在发生', '时态错：next 无，这里说的是此刻，用了过去时'] },
  { p: 'p2425', no: 10, seg: '单选', fam: 'f-tense', topic: '一般将来 is going to', cat: '应用', diff: 'mid', mode: 'select', score: 1, stemText: 'Tina ________ her uncle\'s farm next weekend.', opts: ['visits', 'visited', 'is going to visit'], key: 2, errTags: ['漏了将来时：next weekend 是将来信号', '时态错：next weekend 是将来，用了过去时', null] },

  { p: 'p2425', no: 11, seg: '完形选词', fam: 'f-cloze-word', topic: '动词 come', cat: '理解', diff: 'mid', mode: 'select', score: 1 },
  { p: 'p2425', no: 12, seg: '完形选词', fam: 'f-cloze-word', topic: '形容词 big', cat: '理解', diff: 'mid', mode: 'select', score: 1 },
  { p: 'p2425', no: 13, seg: '完形选词', fam: 'f-cloze-word', topic: '动词 sit on eggs', cat: '理解', diff: 'mid', mode: 'select', score: 1 },
  { p: 'p2425', no: 14, seg: '完形选词', fam: 'f-cloze-word', topic: '名词 eggs', cat: '理解', diff: 'mid', mode: 'select', score: 1 },

  { p: 'p2425', no: 15, seg: '完形选择', fam: 'f-cloze-ctx', topic: '名词 bed', cat: '理解', diff: 'mid', mode: 'select', score: 1 },
  { p: 'p2425', no: 16, seg: '完形选择', fam: 'f-cloze-ctx', topic: '动词 hit an idea（固定搭配）', cat: '应用', diff: 'mid', mode: 'select', score: 1 },
  { p: 'p2425', no: 17, seg: '完形选择', fam: 'f-cloze-ctx', topic: '副词 excitedly', cat: '理解', diff: 'mid', mode: 'select', score: 1 },
  { p: 'p2425', no: 18, seg: '完形选择', fam: 'f-cloze-ctx', topic: '形容词 worried', cat: '理解', diff: 'mid', mode: 'select', score: 1 },
  { p: 'p2425', no: 19, seg: '完形选择', fam: 'f-cloze-ctx', topic: '名词 storm', cat: '理解', diff: 'mid', mode: 'select', score: 1 },
  { p: 'p2425', no: 20, seg: '完形选择', fam: 'f-cloze-ctx', topic: '动词 weathered（难词搭配）', cat: '应用', diff: 'hard', mode: 'select', score: 1 },

  { p: 'p2425', no: 21, seg: '阅读选择', fam: 'f-read-match', topic: '需求匹配：喜欢唱歌 → 音乐', cat: '理解', diff: 'easy', mode: 'select', score: 2 , evLoc: 'A 篇 Music Journey' , stemText: '___21___ I am good at singing. I want to learn more about Chinese music.' },
  { p: 'p2425', no: 22, seg: '阅读选择', fam: 'f-read-match', topic: '需求匹配：去英国 → 文化', cat: '理解', diff: 'easy', mode: 'select', score: 2 , evLoc: 'A 篇 Culture Corner' , stemText: '___22___ I am going to visit England this winter holiday, so I would like to learn something about English culture.' },
  { p: 'p2425', no: 23, seg: '阅读选择', fam: 'f-read-match', topic: '需求匹配：想户外运动', cat: '理解', diff: 'easy', mode: 'select', score: 2 , evLoc: 'A 篇 Sports Fun' , stemText: '___23___ I spend most of my free time indoors and I want to do some outdoor sports.' },
  { p: 'p2425', no: 24, seg: '阅读选择', fam: 'f-read-detail', topic: 'Molly 挑什么苹果', cat: '理解', diff: 'easy', mode: 'select', score: 2 , evLoc: 'B 篇 首段' , stemText: 'What kind of apples did Molly pick?' },
  { p: 'p2425', no: 25, seg: '阅读选择', fam: 'f-read-detail', topic: 'Molly 的情绪', cat: '理解', diff: 'easy', mode: 'select', score: 2 , evLoc: 'B 篇 中段' , stemText: 'When Sam shook his apples into the pot, Molly felt ________.' },
  { p: 'p2425', no: 26, seg: '阅读选择', fam: 'f-read-detail', topic: '拒绝品尝的原因', cat: '理解', diff: 'mid', mode: 'select', score: 2 , evLoc: 'B 篇 后段' , stemText: 'Molly refused to taste the apple sauce at first because ________.' },
  { p: 'p2425', no: 27, seg: '阅读选择', fam: 'f-read-main', topic: '故事寓意', cat: '综合', diff: 'mid', mode: 'select', score: 2 , evLoc: 'B 篇 父亲的话' , stemText: 'What lesson could Molly learm from this experience?' },
  { p: 'p2425', no: 28, seg: '阅读选择', fam: 'f-read-detail', topic: '关于秘密的事实', cat: '理解', diff: 'mid', mode: 'select', score: 2 , evLoc: 'C 篇 第2段' , stemText: 'What do we know about secrets from the passage?' },
  { p: 'p2425', no: 29, seg: '阅读选择', fam: 'f-read-word', topic: 'strengthen the bond with 释义', cat: '综合', diff: 'mid', mode: 'select', score: 2 , evLoc: 'C 篇 第4段 上下文' , stemText: 'The words “strengthen the bond with” in Paragraph 4 are closest in meaning to ________.' },
  { p: 'p2425', no: 30, seg: '阅读选择', fam: 'f-read-main', topic: '末段最佳标题', cat: '综合', diff: 'mid', mode: 'select', score: 2 , evLoc: 'C 篇 末段' , stemText: 'Which of the following would be the best heading for the last paragraph?' },
  { p: 'p2425', no: 31, seg: '阅读选择', fam: 'f-read-infer', topic: '作者观点推断', cat: '综合', diff: 'mid', mode: 'select', score: 2 , evLoc: 'C 篇 末段' , stemText: 'The writer probably agrees that ________.' },

  { p: 'p2425', no: 32, seg: '阅读简答', fam: 'f-read-answer', topic: '何时加入观鸟社', cat: '应用', diff: 'easy', mode: 'write', score: 2 , evLoc: '简答 第1段', refAns: 'At the beginning of Grade 7'  , stemText: 'When did the writer join the birdwatching club?' },
  { p: 'p2425', no: 33, seg: '阅读简答', fam: 'f-read-answer', topic: '常在哪里观鸟', cat: '应用', diff: 'easy', mode: 'write', score: 2 , evLoc: '简答 第2段', refAns: 'In a park near his home'  , stemText: 'Where did the writer often watch birds in his free time?' },
  { p: 'p2425', no: 34, seg: '阅读简答', fam: 'f-read-answer', topic: '去年夏天的旅行', cat: '应用', diff: 'easy', mode: 'write', score: 2 , evLoc: '简答 第3段', refAns: 'A ten-day birdwatching trip to Yunnan'  , stemText: 'What trip did the writer go on last summer?' },
  { p: 'p2425', no: 35, seg: '阅读简答', fam: 'f-read-open', topic: '是否想尝试观鸟及理由（开放）', cat: '综合', diff: 'hard', mode: 'write', score: 2 , evLoc: '简答 末段（开放）', refAns: 'Yes. Because it is interesting'  , stemText: 'Would you like to try birdwatching in your free time?' },

  { p: 'p2425', no: 36, seg: '音标填词', fam: 'f-spell', topic: 'rest', cat: '识记', diff: 'easy', mode: 'write', score: 1 , ipa: '[rest]', sent: "It's going to get dark. The workers will take a ___.", spell: ['短元音 e'] },
  { p: 'p2425', no: 37, seg: '音标填词', fam: 'f-spell', topic: 'dish', cat: '识记', diff: 'easy', mode: 'write', score: 1 , ipa: '[dɪʃ]', sent: "The Lion's Head is a special ___ at Spring Festival.", spell: ['sh 组合', '短元音 ɪ'] },
  { p: 'p2425', no: 38, seg: '音标填词', fam: 'f-spell', topic: 'feed', cat: '识记', diff: 'easy', mode: 'write', score: 1 , ipa: '[fiːd]', sent: 'The girl went to the park to ___ the pigeons.', spell: ['ee 组合'] },
  { p: 'p2425', no: 39, seg: '音标填词', fam: 'f-spell', topic: 'smell', cat: '识记', diff: 'easy', mode: 'write', score: 1 , ipa: '[smel]', sent: 'Rescue dogs have a strong sense of ___.', spell: ['辅音丛 sm', '双写 ll'] },

  { p: 'p2425', no: 40, seg: '汉译英', fam: 'f-sent', topic: 'be good for 句型', cat: '应用', diff: 'mid', mode: 'write', score: 2 , zh: '茶有益于我们的健康。', hint: 'good for, health', acts: ['固定搭配 be good for'], ans: 'Tea is good for our health.' },
  { p: 'p2425', no: 41, seg: '汉译英', fam: 'f-sent', topic: 'it is + adj + to do', cat: '应用', diff: 'mid', mode: 'write', score: 2 , zh: '在学习中，思考很重要。', hint: 'important, in learning', acts: ['固定句式 It is + adj + to do'], ans: 'It is important to think in learning.' },
  { p: 'p2425', no: 42, seg: '汉译英', fam: 'f-sent', topic: 'try their best 主谓', cat: '应用', diff: 'mid', mode: 'write', score: 2 , zh: '老师们总是尽力帮助我们。', hint: 'try their best', acts: ['主谓一致（复数 + 原形）', '频率副词 always'], ans: 'Teachers always try their best to help us.' },

  { p: 'p2425', no: 43, seg: '文段表达', fam: 'f-write', topic: '介绍喜欢的传统节日（≥40 词）', cat: '综合', diff: 'hard', mode: 'write', score: 10 , scene: '介绍喜欢的传统节日', titleHint: '', questions: 'What is your favorite traditional Chinese festival? / How do you usually celebrate it?', promptWords: 'take place, enjoy, have a big meal, family reunion', essay: 'Spring Festival is my favorite festival. It usually happens in January or February. My family celebrate it by doing many interesting and meaningful activities. We often clean the house and buy a lot of food before the festival. On Spring Festival Eve, we get together and have a big reunion dinner. Jiaozi is a must, and we also prepare many other delicious dishes. Everyone wears new clothes and kids always get lucky money from the elders as a symbol of good wishes for good luck, health and prosperity in the new year. I like Spring Festival, because it makes me feel warm and loved.' },

  { p: 'p2425', no: 44, seg: '阅读选择', fam: 'f-word-form', topic: '(sun) → sunny', cat: '应用', diff: 'mid', mode: 'write', score: 1, bonus: true , evLoc: '选做 第1段 (sun)', refAns: 'sunny' , stemText: 'It\'s ___44___ (sun) now, but please take a raincoat.' },
  { p: 'p2425', no: 45, seg: '阅读选择', fam: 'f-word-form', topic: '(rain) → will rain', cat: '应用', diff: 'mid', mode: 'write', score: 1, bonus: true , evLoc: '选做 第1段 (rain)', refAns: 'will rain' , stemText: "I'm sure it ___45___ (rain) later." },
  { p: 'p2425', no: 46, seg: '阅读选择', fam: 'f-word-form', topic: '(come) → comes', cat: '应用', diff: 'mid', mode: 'write', score: 1, bonus: true , evLoc: '选做 第2段 (come)', refAns: 'comes' , stemText: 'Water ___46___ (come) into the air from the leaves, and becomes clouds.' },
  { p: 'p2425', no: 47, seg: '阅读选择', fam: 'f-word-form', topic: '(tree) → trees', cat: '应用', diff: 'mid', mode: 'write', score: 1, bonus: true , evLoc: '选做 第3段 (tree)', refAns: 'trees' , stemText: 'These ___47___ (tree) can live for thousands of years.' },
  { p: 'p2425', no: 48, seg: '阅读选择', fam: 'f-read-detail', topic: '暴食症事实细节', cat: '理解', diff: 'mid', mode: 'select', score: 2, bonus: true , evLoc: '选做 第2段', refAns: 'It can lead to health problems' , stemText: 'What can we learn about binge eating from the passage?' },
  { p: 'p2425', no: 49, seg: '阅读选择', fam: 'f-read-main', topic: '第三段主旨', cat: '综合', diff: 'mid', mode: 'select', score: 2, bonus: true , evLoc: '选做 第3段', refAns: 'Why it is important to study binge eating' , stemText: 'What does the writer mainly want to tell us in Paragraph 3?' },
  { p: 'p2425', no: 50, seg: '阅读选择', fam: 'f-read-infer', topic: '什么情况下会暴食（推断）', cat: '综合', diff: 'mid', mode: 'select', score: 2, bonus: true , evLoc: '选做 第6段', refAns: 'arguing with a good friend' , stemText: 'A 14-year-old teenager might binge eat after ___________.' },
];
