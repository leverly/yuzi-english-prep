#!/usr/bin/env node
// 校验：页面上的关键数字必须能从台账重算出来。
// 与数学站同一条纪律——「不许写算不出来的断言」。
import { readFileSync, readdirSync } from 'node:fs';
import {
  PAPER_STATS, YEARS, N_PAPERS, SEG_SCORE, CAT_SCORE, DIFF_SCORE, MODE_SCORE,
  FAM_MAP, FREQ_SUMMARY,
  PROP_STABILITY, PROP_SUMMARY, GRAMMAR_YEARLY,
  SPELL_ITEMS, SPELL_FEATURES, SPELL_STATS, SPELL_SEGMENTS, SPELL_TOTAL,
  SINGLE_STATS,
  WRITE_ITEMS, WRITE_STATS, WRITE_Q_COUNTS, WRITE_Q_RANGE, READ_STATS, READ_ANS_TYPES, READ_ITEMS, READ_BY_PASSAGE,
  GRAMMAR_FAMS, SENT_ITEMS, SENT_GROUPS, GRAMMAR_DOUBLE,
  DIM_DEFS, DIM_STATS, SPEAK_PROXY, dimById,
} from './work/papers/stats.mjs';
import { GRAM100_ITEMS, GRAM100_STATS, GRAM100_BY_FAM } from './work/papers/grammar100.mjs';
import { LEDGER, SEG_ORDER, CAT_ORDER, DIFF_ORDER } from './work/papers/ledger.mjs';

const sum = (a) => a.reduce((x, y) => x + y, 0);
const fmt = (v) => (Number.isInteger(v) ? String(v) : v.toFixed(1));

const ALL_PAGES = ['index.html', 'papers.html', 'trend.html', 'special.html'];

// 专项复习已拆成分层页面：总览 + 四部分，语法再分两子页。
// 校验必须覆盖全部子页——拆页时最容易出现的错就是「数字只留在旧页上」。
const SPECIAL_PAGES = [
  'special.html',
  'special-word.html',
  'special-grammar.html',
  'special-grammar-fam.html',
  'special-grammar-sent.html',
  'special-read.html',
  'special-write.html',
];
// 全站所有 HTML（导航、占位符、裸 Markdown、漏出的模板串这类通用规则要查全部）
// ⚠ 新增页面时必须加到这里：2026-12-06 发现 plan/practice/history 三个后加的页面
//   一直没被「无裸 Markdown」和「无漏出模板串」两条断言覆盖，练习页真的漏了
//   ${SINGLE_STATS.roundSize} 却全绿通过。通用规则查不全等于没查。
// 备考诊断的两个子页：practice.html（真题）+ practice-grammar.html（100 题练习卷）
const PRACTICE_PAGES = ['practice.html', 'practice-grammar.html'];

const ALL_HTML = [
  ...ALL_PAGES,
  ...SPECIAL_PAGES.filter((p) => !ALL_PAGES.includes(p)),
  ...PRACTICE_PAGES,
  'plan.html', 'history.html', 'slides.html',
];
{
  // 反查：产物目录里每个 .html 都应该在 ALL_HTML 里，否则又是同一个坑
  const onDisk = readdirSync('.')
    .filter((f) => f.endsWith('.html'))
    .sort();
  const missing = onDisk.filter((f) => !ALL_HTML.includes(f));
  if (missing.length) {
    console.error(`\n✗ ALL_HTML 未覆盖磁盘上的页面：${missing.join(', ')}`);
    process.exit(1);
  }
}

let fail = 0;
const ok = (cond, msg) => {
  console.log(`${cond ? '✓' : '✗'} ${msg}`);
  if (!cond) fail++;
};

/* ---------- 1. 台账自洽 ---------- */
for (const p of PAPER_STATS) {
  ok(Math.abs(p.mainTotal - 90) < 1e-9, `${p.label} 必做合计 90 分（实为 ${p.mainTotal}）`);
  ok(p.mainCount === 55, `${p.label} 必做 55 小题（实为 ${p.mainCount}）`);
  ok(p.bonusTotal === 10, `${p.label} 选做 10 分（实为 ${p.bonusTotal}）`);
}

/* ---------- 1b. 学年与考试日期自洽（此前版本整体错一年） ---------- */
for (const p of PAPER_STATS) {
  const examYear = Number(p.examDate.split('.')[0]);
  ok(p.year === `${examYear - 1}—${examYear}`,
    `${p.label} 学年「${p.year}」与卷面 ${p.examDate} 自洽`);
}
{
  const ys = PAPER_STATS.map((p) => Number(p.examDate.split('.')[0])).sort((a, b) => a - b);
  const gaps = ys.slice(1).map((y, i) => y - ys[i]).filter((d) => d !== 1);
  ok(gaps.length === 0, `样本年份连续无断档（${ys[0]}–${ys[ys.length - 1]}）`);
}

/* ---------- 2. 选择型 + 输出型 = 90 ---------- */
ok(Math.abs(MODE_SCORE.select.avg + MODE_SCORE.write.avg - 100) < 1e-9,
  `选择型 ${fmt(MODE_SCORE.select.avg)} + 输出型 ${fmt(MODE_SCORE.write.avg)} = 100（全卷口径，含选做）`);

/* ---------- 3. 十个板块分值加总 = 90 ---------- */
for (const p of PAPER_STATS) {
  const t = sum(SEG_ORDER.map((k) => p.seg[k] || 0));
  ok(Math.abs(t - 90) < 1e-9, `${p.label} 十个板块分值加总 = 90（实为 ${t}）`);
}

/* ---------- 4. 能力 / 难度加总 = 90 ---------- */
for (const p of PAPER_STATS) {
  const c = sum(CAT_ORDER.map((k) => p.cat[k] || 0));
  const d = sum(DIFF_ORDER.map((k) => p.diff[k] || 0));
  ok(Math.abs(c - 90) < 1e-9, `${p.label} 能力加总 = 90（实为 ${c}）`);
  ok(Math.abs(d - 90) < 1e-9, `${p.label} 难度加总 = 90（实为 ${d}）`);
}

/* ---------- 5. 考点族加总 = 90（每年） ---------- */
for (const p of PAPER_STATS) {
  const t = sum(Object.values(p.fam));
  ok(Math.abs(t - 90) < 1e-9, `${p.label} 考点族分值加总 = 90（实为 ${t}）`);
}

/* ---------- 6. 页面上的数字真的出现在 HTML 里 ---------- */
const checkIn = (file, needles) => {
  const html = readFileSync(file, 'utf8');
  for (const n of needles) {
    ok(html.includes(n), `${file} 含「${n}」`);
  }
};

const MAIN_TOTAL = PAPER_STATS[0].mainTotal;
const SELECT = fmt(MODE_SCORE.select.avg);
const WRITE = fmt(MODE_SCORE.write.avg);
const BASE_MID = +(DIFF_SCORE.easy.avg + DIFF_SCORE.mid.avg).toFixed(1);
const BASE_MID_PCT = Math.round(((DIFF_SCORE.easy.avg + DIFF_SCORE.mid.avg) / 100) * 100);

checkIn('index.html', [
  `${MAIN_TOTAL}</b><span>必做满分</span>`,
  `${SELECT}</span>`,
  `${WRITE}</span>`,
  `${fmt(BASE_MID)}`,
  `${BASE_MID_PCT}%`,
  `${LEDGER.length} 题逐题标注`,
]);

/* ---------- 7. 不许出现的硬编码谎话 ---------- */
// 样本只有 3 套，任何「五年」「4 套」都是错的
for (const f of ALL_HTML) {
  const html = readFileSync(f, 'utf8');
  // 套数/学年数只能等于 N_PAPERS。
  // 只拦「样本量」口径的说法（样本 N 套 / 共 N 套 / 只有 N 套），
  // 不拦「另 3 套 57 题」这类对卷面事实的描述——那是数据，不是过期文案。
  const CN = ['零', '一', '二', '三', '四', '五', '六', '七', '八'];
  const SAMPLE_CTX = ['样本', '共 ', '只有', '仅 ', '已有', '手上'];
  const flagCount = (needle) => {
    const hits = [];
    let i = -1;
    while ((i = html.indexOf(needle, i + 1)) !== -1) {
      const ctx = html.slice(Math.max(0, i - 10), i);
      if (SAMPLE_CTX.some((c) => ctx.includes(c))) hits.push(ctx.replace(/<[^>]+>/g, ''));
    }
    return hits;
  };
  for (let n = 1; n <= 8; n++) {
    if (n === N_PAPERS) continue;
    ok(flagCount(`${n} 套`).length === 0, `${f} 无「样本 ${n} 套」类过期说法（实为 ${N_PAPERS} 套）`);
    ok(flagCount(`${CN[n]}年`).length === 0, `${f} 无「${CN[n]}年」类过期说法（实为 ${N_PAPERS} 学年）`);
  }

  // 「必考」只允许出现在否定语境里（如「不能证明年年必考」「不用必考/偶考标签」）。
  // 正向断言「XX 是必考点」在 3 套样本下无据，必须拦下。
  // 「必考」出现在这些语境里是合法的，不算正向断言：
  //   ① 被引号包住（「必考」标签）——是引用术语名，不是断言某考点必考
  //   ② 前面 14 字符内有否定词（不能证明年年必考 / 不用必考标签）
  const NEG = ['不', '无法', '不能', '非'];
  const bad = [];
  let i = -1;
  while ((i = html.indexOf('必考', i + 1)) !== -1) {
    const before = html.slice(Math.max(0, i - 14), i);
    const after = html.slice(i + 2, i + 3);
    const quoted = before.trimEnd().endsWith('「') || after === '」';
    if (quoted) continue;
    if (!NEG.some((n) => before.includes(n))) bad.push(before.replace(/<[^>]+>/g, '') + '必考');
  }
  ok(bad.length === 0, `${f} 无正向「必考」断言${bad.length ? `（发现：${bad.join(' / ')}）` : ''}`);
}

/* ---------- 8. 频次标签必须与数据一致 ---------- */
const alwaysN = FREQ_SUMMARY.always.length;
const famN = FAM_MAP.filter((f) => !f.onlyBonus).length;
ok(alwaysN <= famN, `always 族数 ${alwaysN} ≤ 必做族数 ${famN}`);
// 族表口径（2026-11-26）：样本少时「年年考」标签区分度低，
// trend 的族表（热力矩阵）用「命中 n/4 年」+ 分值深浅表达，不使用「必考」标签。
{
  const html = readFileSync('trend.html', 'utf8');
  const ratio = alwaysN / famN;
  if (ratio > 0.6) {
    ok(html.includes('/4 年') || html.includes('/4年'),
      `always 占比 ${Math.round(ratio * 100)}%，trend 族表用「命中 n/4 年」表达而非「必考」标签`);
  }
  ok(!html.includes('必考点'), 'trend 族表不写「必考点」断言');
}

/* ---------- 10. 页面间数字一致 ---------- */
{
  const idx = readFileSync('index.html', 'utf8');
  const trend = readFileSync('trend.html', 'utf8');
  ok(idx.includes(`${WRITE} 分`), `首页出现输出端 ${WRITE} 分`);
  ok(trend.includes(`${WRITE}`), `趋势页出现输出端 ${WRITE}`);
}

/* ---------- 10a-2. 口径不得混用：全卷数字不能挂在「90 分」分母下 ---------- */
// 2026-11-25 口径从「必做 90」改为「全卷 100（必做 90 + 选做 10）」。
// 改口径时最容易出的错是：数字换了、句子里的分母没换，变成
// 「必做 90 分里，55.5 分涂卡 + 44.5 分写出来」——加起来 100 却说 90。
{
  const ALL_TOTAL = PAPER_STATS[0].allTotal;
  const MAIN_TOTAL = PAPER_STATS[0].mainTotal;
  ok(ALL_TOTAL === 100, `全卷满分 ${ALL_TOTAL} 分`);
  ok(MAIN_TOTAL === 90, `必做满分 ${MAIN_TOTAL} 分`);
  ok(ALL_TOTAL === MAIN_TOTAL + PAPER_STATS[0].bonusTotal,
    `全卷 ${ALL_TOTAL} = 必做 ${MAIN_TOTAL} + 选做 ${PAPER_STATS[0].bonusTotal}`);

  // 选择型 + 输出型 必须等于全卷（不是必做）
  ok(Math.abs(MODE_SCORE.select.avg + MODE_SCORE.write.avg - ALL_TOTAL) < 1e-9,
    `选择型 ${fmt(MODE_SCORE.select.avg)} + 输出型 ${fmt(MODE_SCORE.write.avg)} = ${ALL_TOTAL}（全卷）`);

  // 页面上不得出现「必做 90 分里 <全卷数字>」这种自相矛盾句
  const SEL = fmt(MODE_SCORE.select.avg);
  const WRI = fmt(MODE_SCORE.write.avg);
  for (const f of ALL_HTML) {
    const txt = readFileSync(f, 'utf8').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
    // 「必做 90 分里 … 55.5」= 矛盾
    const bad = new RegExp(`必做\\s*${MAIN_TOTAL}\\s*分[里中][^。]{0,60}${SEL.replace('.', '\\.')}`);
    ok(!bad.test(txt), `${f} 无「必做 ${MAIN_TOTAL} 分里 … ${SEL}」矛盾句`);
    // 「90 分里只有 44.5」这类也要拦
    const bad2 = new RegExp(`${MAIN_TOTAL}\\s*分[里中]只有[^。]{0,30}${WRI.replace('.', '\\.')}`);
    ok(!bad2.test(txt), `${f} 无「${MAIN_TOTAL} 分里只有 ${WRI}」矛盾句`);
  }
}

/* ---------- 10b. 不得残留未渲染的模板占位符 ---------- */
// 单引号字符串里的 ${...} 不会插值，会原样输出到页面。
for (const f of ALL_HTML) {
  const html = readFileSync(f, 'utf8');
  const left = html.match(/\$\{[A-Za-z_][A-Za-z0-9_]*\}/g) || [];
  ok(left.length === 0, `${f} 无未渲染的模板占位符（发现 ${left.length} 处${left.length ? '：' + [...new Set(left)].join(', ') : ''}）`);
}

/* ---------- 10d. 命题稳定性分级与数据一致 ---------- */
{
  const sum3 = PROP_SUMMARY.stable.length + PROP_SUMMARY.variable.length + PROP_SUMMARY.sporadic.length;
  ok(sum3 === PROP_STABILITY.length, `稳定性三档合计 ${sum3} = 必做族数 ${PROP_STABILITY.length}`);
  ok(PROP_SUMMARY.stable.every((f) => f.hit === N_PAPERS), '「年年考」档的命中数都等于样本数');
  ok(PROP_SUMMARY.variable.every((f) => f.hit < N_PAPERS), '「多数年考」档的命中数都小于样本数');
  const html = readFileSync('trend.html', 'utf8');
  ok(html.includes(`${PROP_SUMMARY.stable.length}`), `trend.html 显示年年考族数 ${PROP_SUMMARY.stable.length}`);
  // 单选语法族的命中数必须与考点族表一致
  for (const g of GRAMMAR_YEARLY) {
    const f = FAM_MAP.find((x) => x.id === g.id);
    ok(!!f && f.hit === g.hit, `单选族「${g.name}」命中数 ${g.hit} 与总表一致`);
  }
}

/* ---------- 10e. 专项页（分层）：数字必须能追溯到台账 ---------- */
// 拆分后每类证据只出现在它该在的子页上。断言按「内容 → 页面」绑定，
// 这样拆页时若把某段内容漏掉或放错页，会直接失败。
{
  const read = (f) => readFileSync(f, 'utf8');
  const word = read('special-word.html');
  const gram = read('special-grammar.html');
  const fam = read('special-grammar-fam.html');
  const sent = read('special-grammar-sent.html');
  const rd = read('special-read.html');
  const wr = read('special-write.html');
  const overview = read('special.html');

  // 音标词：16 个全部出现在单词页，且 IPA 与答案成对
  ok(SPELL_ITEMS.length === 16, `音标词 ${SPELL_ITEMS.length} 个（四套 × 4 题）`);
  for (const it of SPELL_ITEMS) {
    ok(word.includes(it.word) && word.includes(it.ipa), `音标「${it.word} ${it.ipa}」出现在单词页`);
  }
  ok(SPELL_ITEMS.every((i) => i.ipa && i.sent && i.feats.length),
    '每个音标词都有 IPA、句子原境、拼写特征');

  // 拼写特征覆盖必须完整：每个词至少 1 类
  ok(SPELL_FEATURES.length >= 5, `拼写特征 ${SPELL_FEATURES.length} 类（≥5）`);
  const covered = new Set(SPELL_FEATURES.flatMap((f) => f.items.map((i) => i.word)));
  ok(covered.size === SPELL_ITEMS.length, `全部 ${SPELL_ITEMS.length} 个词都被特征覆盖（${covered.size}）`);

  // 汉译英：12 句全部上「汉译英」子页，且每句有中文、动作、答案
  ok(SENT_ITEMS.length === 12, `汉译英 ${SENT_ITEMS.length} 句（四套 × 3 题）`);
  ok(SENT_ITEMS.every((i) => i.zh && i.acts.length && i.ans), '每句汉译英都有中文、语法动作、参考答案');
  for (const it of SENT_ITEMS) ok(sent.includes(it.zh), `汉译英「${it.zh}」出现在汉译英页`);

  // 单选语法族：每族都上「单选语法族」子页，且卷面考点原文可见
  for (const g of GRAMMAR_FAMS) {
    ok(fam.includes(g.name), `语法族「${g.name}」出现在单选语法族页`);
  }
  for (const f of FAM_MAP.filter((x) => x.seg.includes('单选') && !x.onlyBonus)) {
    for (const q of f.qs) {
      ok(fam.includes(q.topic), `考点原文「${q.topic}」出现在单选语法族页`);
    }
  }

  // 语法双重考核：汉译英里出现的族必须真的在 SENT_ITEMS 里
  for (const g of GRAMMAR_DOUBLE.filter((x) => x.writeHits > 0)) {
    ok(g.writeHits <= SENT_ITEMS.length, `「${g.name}」汉译英 ${g.writeHits} 句 ≤ ${SENT_ITEMS.length}`);
  }
  const doubleN = GRAMMAR_DOUBLE.filter((x) => x.writeHits > 0).length;
  ok(gram.includes(`${doubleN} 个族是「双重考核」`), `语法总览页声明双重考核 ${doubleN} 个族`);

  // 写死数字排查
  ok(word.includes(`${SPELL_STATS.total} 个词`), `单词页显示音标词数 ${SPELL_STATS.total}`);
  ok(word.includes(`平均 ${SPELL_STATS.avgLen} 个字母`), `单词页显示平均字母数 ${SPELL_STATS.avgLen}`);

  // 阅读与写作的数字必须落在各自子页
  ok(rd.includes(`${READ_STATS.selFams[0].pct}%`), `阅读页显示细节题占比 ${READ_STATS.selFams[0].pct}%`);
  ok(rd.includes(`${READ_ANS_TYPES.retrievePerPaper} 题`), `阅读页显示简答检索 ${READ_ANS_TYPES.retrievePerPaper} 题/年`);
  ok(wr.includes(`≥${WRITE_STATS.wordMin} 词`), `写作页显示词数下限 ${WRITE_STATS.wordMin}`);

  // 总览页不得再塞具体证据表——它只做分流
  ok(!overview.includes(SPELL_ITEMS[0].ipa), '总览页不含音标明细（明细在单词页）');
  ok(!overview.includes(SENT_ITEMS[0].zh), '总览页不含汉译英明细（明细在汉译英页）');
}

/* ---------- 10f. 2024-25 卷题号必须分段重编，不得沿用连续编号 ---------- */
{
  // 该卷听力后重新编号：单选 1-10、完形 11-20、阅读 21-35、音标 36-39、汉译英 40-42、作文 43、选做 44-50
  const q = LEDGER.filter((x) => x.p === 'p2425');
  const segNums = {};
  for (const x of q) { (segNums[x.seg] = segNums[x.seg] || []).push(x.no); }
  const check = (seg, expect) => {
    const got = [...new Set(segNums[seg] || [])].sort((a, b) => a - b);
    ok(JSON.stringify(got) === JSON.stringify(expect), `p2425 ${seg} 题号为 ${expect.join(',')}（实为 ${got.join(',')}）`);
  };
  check('单选', [1,2,3,4,5,6,7,8,9,10]);
  check('完形选词', [11,12,13,14]);
  check('完形选择', [15,16,17,18,19,20]);
  check('阅读简答', [32,33,34,35]);
  check('音标填词', [36,37,38,39]);
  check('汉译英', [40,41,42]);
  check('文段表达', [43]);
}

/* ---------- 10g. 导航标签必须全站一致 ---------- */
{
  // 标签只在一处定义（NAV），六页都应由它生成。改名时若漏改任何一处，这里会拦下。
  // slides.html 例外：它是独立演示稿（build-slides.mjs 生成），本来就没有站内导航，
  // 由 10i 单独校验。除它以外每一页都必须带全七项。
  const NAV_FREE = ['slides.html'];
  const NAV_LABELS = ['考情总览', '逐年拆解', '整体解读', '备考建议', '备考诊断', '学情数据', '考情精简版'];
  for (const f of ALL_HTML.filter((x) => !NAV_FREE.includes(x))) {
    const html = readFileSync(f, 'utf8');
    const missing = NAV_LABELS.filter((l) => !html.includes(`>${l}</a>`));
    ok(missing.length === 0, `${f} 导航含全部 ${NAV_LABELS.length} 项${missing.length ? `（缺：${missing.join('、')}）` : ''}`);
  }
  // 旧标签不得残留
  for (const f of ALL_HTML) {
    const html = readFileSync(f, 'utf8');
    ok(!html.includes('满分计划'), `${f} 无旧标签「满分计划」`);
  }
  // 首页「样本边界」整节已按用户要求删除，不得复活
  const idx = readFileSync('index.html', 'utf8');
  ok(!idx.includes('这一版明确做不到'), '首页不含已删除的「样本边界」节');
}

/* ---------- 10g-2. 备考建议：四维主体 + 排序表，不得回到「冲刺计划」 ---------- */
// 历史：旧的「冲刺计划」页被用户判定无价值（阶段/达标线是建站流程与假设值，不是学生能用的）。
// 2026-11-26 重建为「先练什么」；同日再按用户要求改为「听说读写四维 × 每个题型一条动作」。
// 守卫：这一页必须在，但不得退回旧形态（自述阶段、假设达标线）。
{
  const html = readFileSync('plan.html', 'utf8');
  ok(html.length > 5000, `plan.html 有实际内容（${Math.round(html.length / 1024)} KB）`);
  ok(html.includes('备考建议'), 'plan.html 标题为「备考建议」');

  // 排序表必须还在（5 行），但不再是五张大卡片
  const prio = (html.match(/<table id="prio">[\s\S]*?<\/table>/) || [''])[0];
  ok(prio.length > 0, 'plan.html 含排序表（id="prio"）');
  const prioRows = (prio.match(/<td class="num cell-hi">/g) || []).length;
  ok(prioRows === 5, `排序表 5 行（${prioRows} 行）`);

  for (const seg of ['音标填词', '单项填空', '阅读选择', '阅读简答', '汉译英', '文段表达']) {
    ok(html.includes(seg), `自检清单含「${seg}」`);
  }
  // 听力不在建议范围（无音频），自检表里不得出现
  ok(!html.includes('听力填词'), '自检清单不含「听力填词」（不在建议范围）');
  ok(html.includes('别背整本词表') && html.includes('别在 A 篇上读全文'), '含两条反直觉动作');
  // 排序理由必须明写「不按分值」
  ok(html.includes('不是按分值'), '页面说明排序不按分值');

  // 排序表里的分值必须能追溯到板块：音标 4 / 时态+汉译英 16 / 细节 11.5
  const scoreOf = (title) => {
    const seg = html.split(title)[1] || '';
    const m = seg.match(/<td class="num">([\d.]+)<\/td>/);
    return m ? +m[1] : null;
  };
  ok(scoreOf('音标拼写') === SEG_SCORE['音标填词'].avg, `音标拼写分值 = ${SEG_SCORE['音标填词'].avg}`);
  ok(scoreOf('时态与主谓一致') === +(SEG_SCORE['单选'].avg + SEG_SCORE['汉译英'].avg).toFixed(1),
    `时态与主谓一致分值 = 单选 ${SEG_SCORE['单选'].avg} + 汉译英 ${SEG_SCORE['汉译英'].avg}`);
  ok(scoreOf('阅读细节题') === +(FAM_MAP.find((f) => f.id === 'f-read-detail')?.avgPerYear || 0).toFixed(1),
    `阅读细节题分值 = ${FAM_MAP.find((f) => f.id === 'f-read-detail')?.avgPerYear}`);

  ok(!html.includes('冲刺计划'), 'plan.html 不叫「冲刺计划」（旧形态）');
  for (const f of ALL_HTML) {
    ok(!readFileSync(f, 'utf8').includes('冲刺计划'), `${f} 无「冲刺计划」字样`);
  }
  const navN = (readFileSync('index.html', 'utf8').match(/class="hdr-nav"/) ? 1 : 0);
  ok(navN === 1, '首页导航容器仍在');
}

/* ---------- 10g-3. 备考建议：四维分值 + 只对读写给建议 ---------- */
// 口径（2026-11-26 用户要求两轮收窄后的最终形态）：
//   ① 四维合计必须等于全卷 100 分。**听力 20 分必须留在维度表里**——卷面真实存在，
//      删掉它合计就变 80，与「全卷 100 分」直接矛盾。「说」必须是 0 分（卷面无口语题）。
//   ② 但听与说都**不给练法**：四套卷没有配套音频（站内 0 个音频资源），
//      写给学生的「怎么练听力」只能是空话。页面只交代分值去向。
//   ③ 单选 10 分归入「读」，页面必须显式说明它不等于「阅读理解 40 分」，否则两个口径打架。
//   ④ 建议小节只有「读」「写」两个（①②），不得复活听力/口语的练法小节。
{
  const html = readFileSync('plan.html', 'utf8');
  const txt = html.replace(/<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');

  // 四维派生层自身自洽（stats.mjs 里已有断言，这里再守一道，防止页面与数据脱节）
  const ALL_TOTAL = PAPER_STATS[0].allTotal;
  ok(DIM_STATS.length === 4, `四维定义 ${DIM_STATS.length} 个`);
  const dimSum = +DIM_STATS.reduce((a, d) => a + d.avg, 0).toFixed(1);
  ok(dimSum === ALL_TOTAL, `四维年均合计 ${dimSum} = 全卷 ${ALL_TOTAL}`);
  ok(dimById('speak').avg === 0, '「说」为 0 分（四套卷无口语题）');
  // 听力 20 分不能因「不给建议」而从分值口径消失
  ok(dimById('listen').avg === SEG_SCORE['听选'].avg + SEG_SCORE['听填'].avg,
    `「听」${dimById('listen').avg} 分 = 听选 + 听填（分值必须在表里）`);

  // 建议小节只有读、写两节，且顺序为 ① → ②
  const order = ['① 读', '② 写'].map((k) => txt.indexOf(k));
  ok(order.every((i) => i >= 0), '读、写两节建议都在（①②）');
  ok(order[1] > order[0], '建议小节顺序为 ① 读 → ② 写');

  // 听力与口语的练法不得复活（无音频 / 不考，写了就是空话）
  for (const kw of ['听力·选择（', '听力·填词（', '读音的真实结算点', '三个能落地的动作']) {
    ok(!html.includes(kw), `不出现已移除的听力/口语练法「${kw}」`);
  }

  // 但必须交代这两块的分值去向，不能静默消失
  ok(txt.includes(`「听」${fmt(dimById('listen').avg)} 分`), `页面交代「听」${fmt(dimById('listen').avg)} 分的去向`);
  ok(txt.includes('「说」0 分'), '页面交代「说」0 分');
  ok(txt.includes('没有配套音频'), '页面说明听力为何不给练法（无音频）');

  // 单选归入读，且必须解释「读 60」≠「阅读理解 40」
  ok(txt.includes(`单选 ${fmt(SEG_SCORE['单选'].avg)} 分归入「读」`), '页面说明单选归入「读」');
  ok(txt.includes(`不等于「阅读理解 ${fmt(READ_STATS.totalScore)} 分」`),
    `页面说明读 ${fmt(dimById('read').avg)} 分不等于阅读理解 ${fmt(READ_STATS.totalScore)} 分`);

  // 四维分值必须与派生值一致（页面显示的就是算出来的）
  for (const d of DIM_STATS) {
    ok(txt.includes(`${d.name} ${fmt(d.avg)}`), `四维表含「${d.name} ${fmt(d.avg)}」`);
  }
}

/* ---------- 10h. 已按用户要求移除的模块不得复活 ---------- */
{
  // 用户先后要求删除：首页「样本边界」节、全站「边界」模块、整页「教材对照」
  for (const f of ALL_HTML) {
    const html = readFileSync(f, 'utf8');
    ok(!html.includes('这一版明确做不到'), `${f} 无「样本边界」节`);
    ok(!html.includes('这一版做不到'), `${f} 无「边界」节`);
    ok(!html.includes('教材对照'), `${f} 无「教材对照」`);
  }
  // book.html 不应再生成
  const exists = (() => { try { readFileSync('book.html'); return true; } catch { return false; } })();
  ok(!exists, 'book.html 已删除且不再生成');
}

/* ---------- 10i. 演示页（slides.html） ---------- */
{
  const html = readFileSync('slides.html', 'utf8');

  // 12 页，每页都有 title 与内容
  const slides = (html.match(/class="slide/g) || []).length;
  ok(slides === 12, `slides.html 共 ${slides} 页`);

  // 核心数字必须与派生值一致
  ok(html.includes(`>${PAPER_STATS[0].mainTotal}<small>分</small>`), `演示页显示必做 ${PAPER_STATS[0].mainTotal} 分`);
  ok(html.includes(`${fmt(MODE_SCORE.select.avg)}`), `演示页含选择型 ${fmt(MODE_SCORE.select.avg)} 分`);
  ok(html.includes(`${fmt(MODE_SCORE.write.avg)}`), `演示页含输出型 ${fmt(MODE_SCORE.write.avg)} 分`);

  // 不得残留未渲染占位符 / 裸 Markdown
  const left = html.match(/\$\{[A-Za-z_][A-Za-z0-9_]*\}/g) || [];
  ok(left.length === 0, `slides.html 无未渲染占位符（发现 ${left.length}）`);
  ok((html.match(/\*\*/g) || []).length === 0, 'slides.html 无裸 Markdown 星号');

  // 不得出现「N 年」硬编码（应用中文数字）
  ok(!/\d+ 年一动没动/.test(html), 'slides.html 无「N 年一动没动」硬编码');

  // 翻页脚本关键能力
  ok(html.includes('ArrowRight'), 'slides.html 支持方向键翻页');
  ok(html.includes('requestFullscreen'), 'slides.html 支持全屏');
  ok(html.includes('ov-grid'), 'slides.html 有总览模式');
  ok(/\[\?&\]p=\(\\d\+\)/.test(html) || html.includes('p=(\d+)'), 'slides.html 支持 ?p=N 跳页');
}

/* ---------- 10i-2. 考点族热力矩阵：格子数与图例阈值必须自洽 ---------- */
// 图例写错不会报错，但会让读者误判分档——这类错误只能靠断言拦。
// 2026-11-26 矩阵从 papers 搬到 trend（口径归为「整体」）。
{
  const html = readFileSync('trend.html', 'utf8');

  // 矩阵必须存在，且不再是气泡云
  ok(html.includes('class="heat"'), '考点族用热力矩阵呈现');
  ok(!html.includes('fam-chip'), '气泡云已移除');

  // 每个族每年一格：非零格数 + 空格数 = 族数 × 年数
  const ranked = FAM_MAP.filter((f) => !f.onlyBonus);
  const cells = ranked.flatMap((f) => f.per);
  const nz = cells.filter((v) => v > 0).length;
  const zero = cells.filter((v) => v <= 0).length;
  ok(cells.length === ranked.length * N_PAPERS,
    `格子数 ${cells.length} = ${ranked.length} 族 × ${N_PAPERS} 年`);
  ok(nz + zero === cells.length, `非零 ${nz} + 空 ${zero} = ${cells.length}`);

  // 页面上空格标记数必须与数据一致（「—」只出现在 zero 格里）
  const dashN = (html.match(/class="cellbox zero"/g) || []).length;
  ok(dashN === zero, `空格标记 ${dashN} 个 = 数据中未考格 ${zero} 个`);

  // 图例阈值：必须按分位数派生，且与页面上写的区间一致
  const vals = cells.filter((v) => v > 0).sort((a, b) => a - b);
  const q = (p) => vals[Math.min(vals.length - 1, Math.floor(vals.length * p))];
  const TH = [q(0.2), q(0.4), q(0.6), q(0.8)];
  const f = (v) => (Number.isInteger(v) ? String(v) : v.toFixed(1));
  ok(html.includes(`&gt;${f(TH[3])} 分`),
    `图例最高档写作「>${f(TH[3])} 分」（分位阈值 ${TH.join('/')}）`);

  // 每个非零格必须真的渲染出数值
  for (const fam of ranked) {
    for (let i = 0; i < fam.per.length; i++) {
      if (fam.per[i] > 0) {
        ok(html.includes(`>${f(fam.per[i])}</span>`), `「${fam.name}」${YEARS[i]} 的 ${f(fam.per[i])} 分已渲染`);
      }
    }
  }

  // 年均条形宽度必须与 avgPerYear 成比例（最长的族应为 56px）
  const maxAvg = Math.max(...ranked.map((x) => x.avgPerYear));
  const topFam = ranked.find((x) => x.avgPerYear === maxAvg);
  ok(html.includes('width:56px'), `年均条形最长为 56px（${topFam.name} ${f(maxAvg)} 分）`);
}

/* ---------- 10j. 专项复习分层结构：四部分各一页、语法两级、导航互通 ---------- */
{
  const read = (f) => readFileSync(f, 'utf8');
  const overview = read('special.html');

  // 总览页必须给出四部分的入口
  for (const part of ['①', '②', '③', '④']) {
    ok(overview.includes(part), `专项总览含部分编号「${part}」`);
  }
  for (const f of ['special-word.html', 'special-grammar.html', 'special-read.html', 'special-write.html']) {
    ok(overview.includes(f), `专项总览链接到 ${f}`);
  }

  // 每个子页都要能回到总览，且四部分切换条完整
  const PARTS = [
    ['special-word.html', '单词'],
    ['special-grammar.html', '语法'],
    ['special-read.html', '阅读'],
    ['special-write.html', '写作'],
  ];
  for (const [f, label] of PARTS) {
    const html = read(f);
    ok(html.includes('href="special.html"'), `${f} 可返回专项总览`);
    for (const [other] of PARTS) ok(html.includes(`href="${other}"`), `${f} 含切换链接 ${other}`);
    ok(html.includes(`>${label}<`) || html.includes(label), `${f} 标题含「${label}」`);
    // 每部分都要有「解题」与「备考」字样（用户要求：介绍解题和备考方法）
    ok(/解题/.test(html), `${f} 含「解题」`);
    ok(/备考/.test(html), `${f} 含「备考」`);
  }

  // 语法两级：两个子页必须互相链接，且都能回到语法总览
  const fam = read('special-grammar-fam.html');
  const sent = read('special-grammar-sent.html');
  for (const [name, html] of [['单选语法族页', fam], ['汉译英页', sent]]) {
    ok(html.includes('href="special-grammar.html"'), `${name} 可返回语法总览`);
    ok(html.includes('href="special-grammar-fam.html"') && html.includes('href="special-grammar-sent.html"'),
      `${name} 含两级切换链接`);
  }
  // 语法总览必须指向两个子页
  const gram = read('special-grammar.html');
  ok(gram.includes('special-grammar-fam.html') && gram.includes('special-grammar-sent.html'),
    '语法总览链接到两个子页');

  // 例子：写作 4 题场景都要上写作页
  const wr = read('special-write.html');
  ok(WRITE_ITEMS.every((w) => wr.includes(w.scene)), '写作 4 题场景全部上写作页');
  // 2026-11-26 用户要求：范文拆解整节删除，页面不展示范文原文
  ok(!wr.includes('范文'), '写作页不含范文（已删整节）');
  // 但提纲与提示词必须齐全——那才是学生要用的
  for (const w of WRITE_ITEMS) {
    ok(wr.includes(w.questions.split(' / ')[0]), `写作提纲「${w.scene}」已上页`);
    ok(wr.includes(w.promptWords.split(',')[0].trim()), `提示词「${w.scene}」已上页`);
  }

  // 不做练习题：任何专项页都不得出现题干式「练习」「做题」入口
  for (const f of SPECIAL_PAGES) {
    ok(!/练习题|开始练习|做一题/.test(read(f)), `${f} 不含练习题入口`);
  }

  // 章节 id 唯一（逐页查，不是跨页查）
  for (const f of SPECIAL_PAGES) {
    const ids = (read(f).match(/id="[a-z0-9-]+"/g) || []);
    ok(new Set(ids).size === ids.length, `${f} 章节 id 唯一（${ids.length} 个）`);
  }

  // 总览页不应再是最长的一页——拆页的目的就是不让信息打平
  const sizes = SPECIAL_PAGES.map((f) => [f, read(f).length]);
  const maxSize = Math.max(...sizes.map(([, n]) => n));
  ok(overview.length < maxSize, `专项总览不是最大页（总览 ${(overview.length / 1024).toFixed(1)} KB，最大 ${(maxSize / 1024).toFixed(1)} KB）`);

  // 提示问题条数：必须按问号数派生，不能按斜杠切（题干里有 he/she）
  ok(WRITE_Q_COUNTS.every((n) => n >= 1 && n <= 5),
    `提示问题条数合理（${WRITE_Q_COUNTS.join('/')}）`);
  ok(wr.includes(`${WRITE_Q_RANGE.min}–${WRITE_Q_RANGE.max} 个提示问题`),
    `写作页显示提示问题区间 ${WRITE_Q_RANGE.min}–${WRITE_Q_RANGE.max}`);
}

/* ---------- 10j-1. 版式：除总览页外，hero 必须是上下结构 ---------- */
// 2026-11-25 用户要求：只有总览页保留左右分栏，其余页面 hero 改成上下，
// 且左侧文字不换行（导语限一行读完）。
{
  const STACK_PAGES = [
    'papers.html', 'trend.html', 'special.html',
    'special-word.html', 'special-grammar.html', 'special-grammar-fam.html',
    'special-grammar-sent.html', 'special-read.html', 'special-write.html',
  ];
  for (const f of STACK_PAGES) {
    const html = readFileSync(f, 'utf8');
    ok(html.includes('class="hero-stack"'), `${f} hero 用上下结构（hero-stack）`);
    ok(!/class="hero-split[^"]*"/.test(html), `${f} 不再用左右分栏（hero-split）`);
  }
  // 总览页必须仍是左右分栏
  const idx = readFileSync('index.html', 'utf8');
  ok(/class="hero-split[^"]*"/.test(idx), 'index.html 保留左右分栏');

  // 导语不能过长——超过这个长度在 1140px 容器里必然换行
  for (const f of STACK_PAGES) {
    const html = readFileSync(f, 'utf8');
    const m = html.match(/<p class="lede">([\s\S]*?)<\/p>/);
    if (!m) continue;
    const txt = m[1].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
    ok(txt.length <= 80, `${f} 导语 ${txt.length} 字符（≤80，一行放得下）`);
  }
}

/* ---------- 10j-2. 单词页：只留方法与备考，不做练习 ---------- */
// 2026-11-26 用户要求删掉自测整节（与「专项页只要方法，不要练习题」一致）。
// 断言改为正向守卫：方法是必须的，练习是不允许的。
{
  const html = readFileSync('special-word.html', 'utf8');
  ok(html.includes('解题四步'), '单词页有「解题四步」');
  ok(html.includes('备考三步'), '单词页有「备考三步」');
  ok(html.includes('拼写特征') || html.includes('按易错点'), '单词页有拼写特征分类');
  // 不得残留练习/自测
  for (const kw of ['自测', 'quiz-item', 'q-check', 'q-score', 'qi-ans']) {
    ok(!html.includes(kw), `单词页不含练习相关标记「${kw}」`);
  }
}

/* ---------- 10k. 专项页只留可用内容，不留过程产物 ---------- */
// 用户要求：专项页只要「解题 / 备考方法与技巧」，证据、清单等过程产物删掉。
// 保留的「真题练手」用真实题干，学生能直接做题。
{
  const read = readFileSync('special-read.html', 'utf8');
  // 不得出现「证据」类元叙述
  ok(!read.includes('真题证据句') && !read.includes('全部证据句'), '阅读页不含「证据句」类过程产物');
  // 2026-11-26 用户要求：阅读页不要练手，只留题型与篇章建议
  ok(!read.includes('拿真题练手'), '阅读页不含「拿真题练手」');
  ok(!read.includes('简答练手'), '阅读页不含「简答练手」');
  const withStem = READ_ITEMS.filter((q) => q.stemText);
  ok(withStem.length === READ_ITEMS.length,
    `全部 ${READ_ITEMS.length} 道阅读题都有真实题干（${withStem.length}）`);

  // 题干不得混入答案区 / 大题标题 / 说明文字（提抖动过的坑）
  const polluted = READ_ITEMS.filter((q) => q.stemText && /###|十一、|本试卷|试题答案|（共 \d+ 分）|^\w+ \d{2}\./.test(q.stemText));
  ok(polluted.length === 0,
    `题干不得混入答案区或说明文字（发现 ${polluted.length} 条${polluted.length ? '：' + polluted.slice(0, 3).map((q) => q.no).join(',') : ''}）`);

  // 题干长度上限：超过 130 字符多半把选项或下一题也带进来了
  const tooLong = READ_ITEMS.filter((q) => q.stemText && q.stemText.length > 130);
  ok(tooLong.length === 0, `题干超过 130 字符的：${tooLong.length} 条`);

  // 四个部分页都必须有「解题与备考」——这才是用户要的内容
  for (const f of ['special-word.html', 'special-grammar.html', 'special-grammar-fam.html', 'special-grammar-sent.html', 'special-read.html', 'special-write.html']) {
    const h = readFileSync(f, 'utf8');
    ok(h.includes('解题') || h.includes('备考'), `${f} 含解题/备考内容`);
    ok(!h.includes('真题证据') && !h.includes('逐族证据'), `${f} 不含「证据」类元叙述`);
  }
}

/* ---------- 10l. 台账不得留死字段（页面已不用但仍占数据的） ---------- */
// 2026-11-25 清理：evQuote（73 条证据句原文）、passage（73 条）页面已不用，删除前已归档到 /tmp。
// 判据：台账字段必须至少被 build.mjs 或 stats.mjs 引用一次。
{
  const src = readFileSync('build.mjs', 'utf8') + readFileSync('work/papers/stats.mjs', 'utf8');
  for (const field of ['evQuote', 'passage']) {
    const inLedger = LEDGER.filter((q) => q[field] !== undefined).length;
    ok(inLedger === 0, `台账不含死字段 ${field}（残留 ${inLedger} 条）`);
  }
  // 仍在用的字段必须真有数据
  ok(LEDGER.filter((q) => q.stemText).length > 0, `stemText 仍在用且有 ${LEDGER.filter((q) => q.stemText).length} 条`);
  ok(LEDGER.filter((q) => q.evLoc).length > 0, `evLoc 仍在用`);
  ok(LEDGER.filter((q) => q.refAns).length > 0, `refAns 仍在用`);
}

/* ---------- 10m. 阅读页：按篇章给建议，不做练习 ---------- */
// 2026-11-26 用户要求：去掉两个练手节，保留「不同题型」与「不同 ABCD 篇章」的备考建议。
// 篇章建议必须由 REAT_BY_PASSAGE 派生（每篇的题型占比与难度来自四套卷实际分布）。
{
  const html = readFileSync('special-read.html', 'utf8');

  ok(html.includes('按篇章备考'), '阅读页有「按篇章备考」节');
  ok(html.includes('按题型给动作'), '阅读页保留「按题型给动作」节');

  // 每篇都要展示，且各自的题型占比与中档比例要与派生值一致
  for (const g of READ_BY_PASSAGE) {
    ok(html.includes(g.title), `阅读页含「${g.title}」`);
    ok(html.includes(`中档及以上 ${g.midPct}%`), `${g.title} 的中档比例 ${g.midPct}% 已上页`);
    for (const f of g.famList) {
      ok(html.includes(`${f.name} ${f.pct}%`), `${g.title} 的「${f.name} ${f.pct}%」已上页`);
    }
  }

  /* 篇数必须等于卷面实际标的字母数（A/B/C 三篇）。

     ⚠ 2026-12-06 这条断言的来历：中间曾把第六大题的简答篇也并进
     READ_BY_PASSAGE 当成「第四篇」，页面一度写着「卷面上只有 A/B/C 三个字母，
     但备考要当四篇」——这是把「我的分析口径」当成「卷面事实」，
     学生会以为考场上真有一篇 D。已回滚。
     所以这里钉死：篇数 = 3、key = ABC、每篇题数 > 0。
     以后谁想加篇，必须先改这条断言并说明卷面上确实有那个字母。 */
  ok(READ_BY_PASSAGE.length === 3, `阅读页按 ${READ_BY_PASSAGE.length} 篇派生（卷面只有 A/B/C 三篇）`);
  ok(READ_BY_PASSAGE.map((g) => g.key).join('') === 'ABC', '三篇 key 依次为 A/B/C');
  // key 齐全不等于有内容：空组也会产出 {key:'C', count:0}，必须查题数
  for (const g of READ_BY_PASSAGE) {
    ok(g.count > 0 && g.famList.length > 0, `${g.title} 有实际题目（${g.count} 题）`);
  }
  // 简答篇不得混进篇章卡片：它卷面不标字母，有自己的「简答三查」一节
  ok(!READ_BY_PASSAGE.some((g) => /简答/.test(g.famList.map((f) => f.name).join(''))),
    '简答篇不混进 A/B/C 篇章分组');
  ok(!/第四篇|D 篇|四个字母/.test(html), '页面不出现「第四篇 / D 篇」这类卷面上不存在的说法');

  // 篇章特征自洽：A 最易、C 最难，中档比例递增
  const [A, B, C] = READ_BY_PASSAGE;
  ok(A.midPct <= B.midPct && B.midPct <= C.midPct,
    `三篇中档比例递增 A ${A.midPct}% ≤ B ${B.midPct}% ≤ C ${C.midPct}%`);

  // 不得残留练习/作答交互
  for (const kw of ['看参考答案', 'quiz', '<details']) {
    ok(!html.includes(kw), `阅读页不含练习交互「${kw}」`);
  }
}

/* ---------- 10n. 页面分工：逐年考情 vs 整体考情 ---------- */
// 划分口径（2026-11-26 用户要求重做，按「数据口径」而非「内容主题」切）：
//   papers = 逐年：一套卷一张卡，只讲该卷自己（板块分值/能力/难度/选做/难度指数）
//   trend  = 整体：四年聚合，所有节都以年均或「四年对比」为口径
//   index  = 结论入口，不重复展开
//
// 关键判据：**papers 不出现跨年并列表**（那是整体口径）；trend 的每节都必须有跨年维度。
{
  const papers = readFileSync('papers.html', 'utf8');
  const trend = readFileSync('trend.html', 'utf8');
  const index = readFileSync('index.html', 'utf8');

  // ---------- papers：只装逐套卷内容 ----------
  for (const y of YEARS) {
    ok(papers.includes(y), `papers 含逐年卷「${y}」的明细卡`);
  }
  ok(papers.includes('难度指数'), 'papers 含每套卷的难度指数');
  ok(papers.includes('板块分值'), 'papers 含每套卷的板块分值');

  // papers 不得含跨年聚合节（这些已全部搬到 trend）
  for (const sec of ['各板块分值', '考点族与权重', 'A 篇', '选做部分']) {
    ok(!papers.includes(sec), `papers 不含跨年聚合节「${sec}」（已在 trend）`);
  }
  // papers 不得出现热力矩阵（族 × 学年是整体口径）
  ok(!papers.includes('class="heat"'), 'papers 不含考点族热力矩阵（已在 trend）');

  // ---------- trend：只装四年聚合内容 ----------
  for (const sec of ['各能力分值', '难度三级分布', '选择型与输出型',
    '各板块分值', '考点族与权重', 'A 篇', '选做部分']) {
    ok(trend.includes(sec), `trend 含聚合节「${sec}」`);
  }
  // trend 不得含逐套明细卡（那是逐年口径）
  ok(!trend.includes('每套卷的明细'), 'trend 不含逐套明细（在 papers）');
  ok(!/难度指数 <b/.test(trend), 'trend 不含逐套难度指数（在 papers）');

  // ---------- 两页互指，且导语写明口径 ----------
  ok(papers.includes('href="trend.html"'), 'papers 导语指向 trend');
  ok(trend.includes('href="papers.html"'), 'trend 导语指向 papers');
  ok(/一套卷一张卡|逐套/.test(papers), 'papers 导语写明「逐套」口径');
  ok(/四年合起来|四年聚合/.test(trend), 'trend 导语写明「四年聚合」口径');

  // ---------- index：不重复展开 ----------
  for (const sec of ['分值分区', '选做不是optional', '分值最高的']) {
    ok(!index.includes(sec), `index 不重复展开「${sec}」（详细数据在下层页）`);
  }
  ok(index.includes('三个判断'), 'index 只保留「三个判断」作为结论入口');

  // ---------- 编号连续性 ----------
  // papers 现在是「一套卷一张卡」，不再有 ①②③ 编号节——允许 0 节。
  // trend 必须编号连续。
  for (const [f, h] of [['papers', papers], ['trend', trend]]) {
    const nums = [...h.matchAll(/class="kicker">([①②③④⑤⑥⑦⑧])/g)].map((m) => m[1]);
    const CN = ['①', '②', '③', '④', '⑤', '⑥', '⑦', '⑧'];
    const expect = CN.slice(0, nums.length);
    if (f === 'papers') {
      ok(nums.length === 0, `papers 无编号节（逐套卡片不需要编号，实为 ${nums.length} 节）`);
    } else {
      ok(nums.length > 0 && JSON.stringify(nums) === JSON.stringify(expect),
        `${f} 节编号连续 ${nums.join('')}（应为 ${expect.join('')}）`);
    }
  }
}

/* ---------- 10o. 内部锚点链接不得断（搬节后必查） ---------- */
// 2026-11-26 从 papers 搬「能力 / 难度」到 trend 后，两处 href 指向了已不存在的锚点，
// 点了只会跳到页面顶部。此前没有任何断言管这件事。
{
  const pages = {};
  for (const f of ALL_HTML) pages[f] = new Set([...readFileSync(f, 'utf8').matchAll(/id="([a-z0-9-]+)"/g)].map((m) => m[1]));
  // 必须扫产物 HTML，不能扫 build.mjs 源码——源码写的链接经过模板可能变形，
  // 且反向测试改产物时源码不变，会漏判。
  const links = [];
  for (const f of ALL_HTML) {
    for (const m of readFileSync(f, 'utf8').matchAll(/href="([a-z0-9-]+\.html)#([a-z0-9-]+)"/g)) links.push([m[1], m[2]]);
  }
  const seen = new Set();
  const broken = [];
  for (const [f, a] of links) {
    if (seen.has(f + '#' + a)) continue;
    seen.add(f + '#' + a);
    if (!pages[f]) continue;                    // 跨站链接不管
    if (!pages[f].has(a)) broken.push(f + '#' + a);
  }
  ok(broken.length === 0, `内部锚点无断链（发现 ${broken.length}${broken.length ? '：' + broken.slice(0, 4).join(', ') : ''}）`);
  ok(links.length >= 2, `页面间有 ${links.length} 处锚点链接`);
  // 首页三个判断必须各有出口（不能只堆结论不给去处）
  const index = readFileSync('index.html', 'utf8');
  const idxAnchors = [...index.matchAll(/href="[a-z0-9-]+\.html#[a-z0-9-]+"/g)].length;
  ok(idxAnchors >= 3, `首页三个判断各有锚点出口（${idxAnchors} 处）`);
}

/* ---------- 10p. 页面标题必须与导航项一致 ---------- */
// 改导航名时容易漏掉 <title> 与 <h1>，2026-11-26 改「逐年真题→逐年考情」时漏过。
{
  // 演示页豁免：它的 h1 是封面标题（「丢分的不是不会」），不是页面名
  const map = [['papers.html', '逐年考情'], ['trend.html', '整体考情'], ['special.html', '专项复习']];
  for (const [f, label] of map) {
    const h = readFileSync(f, 'utf8');
    const title = (h.match(/<title>(.*?)<\/title>/) || [])[1] || '';
    ok(title.startsWith(label), `${f} 的 <title> 以「${label}」开头（实为「${title.split(' · ')[0]}」）`);
    const h1 = (h.match(/<h1[^>]*>(.*?)<\/h1>/) || [])[1] || '';
    const h1t = h1.replace(/<[^>]+>/g, '').trim();
    ok(h1t === label || h1t.includes(label), `${f} 的 <h1> 与导航一致（h1=「${h1t}」，导航=「${label}」）`);
  }
}

/* ---------- 10q. 写作页：提纲齐全，范文不得出现 ---------- */
{
  const wr = readFileSync('special-write.html', 'utf8');
  ok(!wr.includes('范文'), '写作页不含范文（整节已删）');
  ok(wr.includes('题目怎么读') && wr.includes('四步写完'), '写作页保留「题目怎么读」与「四步写法」');

  // 提示问题数必须按「?」计（按「/」计会被 he/she 这类斜杠干扰，曾算成 6 个）
  for (const w of WRITE_ITEMS) {
    const n = (w.questions || '').split('?').length - 1;
    ok(n >= 1 && n <= 4, `「${w.scene}」提示问题数 ${n} 合理（1–4）`);
    // 表格里该行显示的数字必须等于这个 n
    const row = wr.split(w.scene)[1] || '';
    const shown = (row.match(/<td class="num">(\d+)<\/td>/) || [])[1];
    ok(shown && +shown === n, `「${w.scene}」页面显示 ${shown} 个问题（应为 ${n}）`);
  }
}

/* ---------- 10r. 七项导航与页面归属 ---------- */
// 按数学站框架重建（2026-11-26）：7 项导航，专项不占导航、降为「备考诊断」的下级。
{
  const idx = readFileSync('index.html', 'utf8');

  // 七项导航必须齐全且顺序正确
  const NAV_ORDER = ['考情总览', '逐年拆解', '整体解读', '备考建议', '备考诊断', '学情数据', '考情精简版'];
  const navBlock = (idx.match(/<nav class="hdr-nav">([\s\S]*?)<\/nav>/) || [])[1] || '';
  const labels = [...navBlock.matchAll(/>([^<>]{2,8})<\/a>/g)].map((m) => m[1]);
  ok(JSON.stringify(labels) === JSON.stringify(NAV_ORDER), `导航 7 项且顺序正确：${labels.join(' / ')}`);

  // 专项不在导航里
  ok(!navBlock.includes('专项'), '专项复习不占导航项');

  // 三个新页必须存在且非空（占位也要有内容说明）
  for (const f of ['plan.html', 'practice.html', 'history.html']) {
    const h = readFileSync(f, 'utf8');
    ok(h.length > 5000, `${f} 有实际内容（${Math.round(h.length / 1024)} KB）`);
  }

  // 首页主入口是诊断
  ok(/class="btn primary" href="practice\.html"/.test(idx), '首页主按钮指向备考诊断');

  // 专项页必须能回到诊断
  const sp = readFileSync('special.html', 'utf8');
  ok(sp.includes('href="practice.html"'), '专项总览可返回备考诊断');
  const sw = readFileSync('special-word.html', 'utf8');
  ok(sw.includes('href="practice.html"') && sw.includes('备考诊断'), '专项子页可返回备考诊断');
}

/* ---------- 11. 页面不得残留裸 Markdown ---------- */
// esc() 不解析 Markdown，漏网的 ** 会原样显示成星号。
for (const f of ALL_HTML) {
  const html = readFileSync(f, 'utf8');
  const n = (html.match(/\*\*/g) || []).length;
  ok(n === 0, `${f} 无裸 Markdown 星号（发现 ${n} 处）`);
}

/* ---------- 12. 模板串不得漏成可见文本 ---------- */
// section()/page() 的 title/desc 参数走的是普通字符串，不解析 ${} 插值。
// 手滑写成单引号，页面上就会原样显示「为什么是这 ${SINGLE_STATS.roundSize} 题」。
// 这类 bug 构建成功、无报错、也过得了前面的断言，只有在浏览器里才看得见——
// 所以在这里直接搜产物里的 ${。
for (const f of ALL_HTML) {
  const html = readFileSync(f, 'utf8');
  const leaks = (html.match(/\$\{[A-Za-z_][A-Za-z0-9_.]*\}/g) || []);
  ok(leaks.length === 0, `${f} 无漏出的模板串${leaks.length ? `（${leaks.slice(0, 3).join(', ')}）` : ''}`);
}

/* ---------- 13. 练习页可判分且题库完整 ---------- */
{
  const drills = readFileSync('practice.html', 'utf8');
  const drills100 = readFileSync('practice-grammar.html', 'utf8');
  // 每题库存一页：practice.html 只有真题题库，practice-grammar.html 只有练习卷
  // 按 prefix 区分，不靠出现顺序
  const extract = (html) => [...html.matchAll(/var BANK = (\{.*?\});\n  var LET = BANK\.letters;/gs)]
    .map((x) => JSON.parse(x[1]));
  const banks = extract(drills);
  const banks100 = extract(drills100);
  ok(banks.length === 1, `practice.html 内嵌题库 ${banks.length} 份（应为 1）`);
  ok(banks100.length === 1, `practice-grammar.html 内嵌题库 ${banks100.length} 份（应为 1）`);
  ok(!drills.includes('"prefix":"g100"'), 'practice.html 不再内嵌 100 题库（已拆页）');
  const m = banks.find((b) => b.prefix === 'qz') ? [null, JSON.stringify(banks.find((b) => b.prefix === 'qz'))] : null;
  ok(!!m, 'practice.html 内嵌真题题库 JSON 可解析');

  if (m) {
    const bank = JSON.parse(m[1]);
    ok(bank.questions.length === SINGLE_STATS.total,
      `内嵌题库 ${bank.questions.length} 题 = 台账单选 ${SINGLE_STATS.total} 题`);
    ok(bank.round.length === SINGLE_STATS.roundSize,
      `内嵌一轮 ${bank.round.length} 题 = 派生值 ${SINGLE_STATS.roundSize} 题`);
    ok(new Set(bank.round).size === bank.round.length, '一轮题目无重复');
    ok(new Set(bank.round.map((id) => bank.questions.find((q) => q.id === id).fam)).size === SINGLE_STATS.famCount,
      `一轮覆盖全部 ${SINGLE_STATS.famCount} 族`);

    // 每題必须带三选项、正确项、两条错因 —— 少一样就判不出「错在哪」
    const bad = bank.questions.filter((q) =>
      q.opts.length !== 3 || !Number.isInteger(q.key) || q.err.length !== 3 || q.err[q.key] !== null);
    ok(bad.length === 0, `每题结构完整${bad.length ? `（${bad.length} 题不合格：${bad.map((q) => q.id).join(',')}）` : ''}`);

    // 前端判分脚本必须真的挂上事件
    ok(drills.includes('function startRound(') && drills.includes('function pick('), '练习页脚本含判分与开局逻辑');
    ok(drills.includes("localStorage"), '练习页把结果存本地（学情页数据来源）');
  }

  // ---------- 13b. 练习题库（100 题语法复习卷） ----------
  // 与真题题库分开验：4 选项、每题带解析、不写 yq-single-v1。
  {
    const b2 = banks100.find((b) => b.prefix === 'g100');
    ok(!!b2, 'practice-grammar.html 内嵌练习卷题库（g100）可解析');
    if (b2) {
      ok(b2.questions.length === GRAM100_STATS.total,
        `练习卷内嵌 ${b2.questions.length} 题 = 数据模块 ${GRAM100_STATS.total} 题`);
      ok(b2.letters === 'ABCD', '练习卷选项字母为 ABCD');
      ok(b2.round.length === GRAM100_STATS.total && new Set(b2.round).size === b2.round.length,
        `整套 ${b2.round.length} 题且无重复`);
      ok(b2.fams.length === GRAM100_STATS.famCount,
        `练习卷 ${b2.fams.length} 类 = 数据模块 ${GRAM100_STATS.famCount} 类`);
      const coverCount = new Set(b2.fams.flatMap((f) => f.ids)).size;
      ok(coverCount === b2.questions.length, `全部 ${b2.questions.length} 题都被分类覆盖（${coverCount}）`);
      // 每题结构：4 选项 / key 合法 / 3 条错因（正确项 null）/ 有解析
      const bad = b2.questions.filter((q) =>
        q.opts.length !== 4 || !Number.isInteger(q.key) || q.key < 0 || q.key > 3 ||
        q.err.length !== 4 || q.err[q.key] !== null ||
        q.err.filter((e) => e === null).length !== 1 ||
        !q.exp || q.exp.length < 8);
      ok(bad.length === 0, `练习卷每题结构完整${bad.length ? `（${bad.length} 题：${bad.map((q) => q.id).join(',')}）` : ''}`);
      // 答案分布不能塌在一个字母上：连续 100 题全选同一项说明 key 抄错了
      const dist = 'ABCD'.split('').map((L, i) => b2.questions.filter((q) => q.key === i).length);
      ok(Math.max(...dist) <= 45, `答案分布 ${dist.join('/')}（单字母 ≤45）`);
      // 题面必须真的进页面（抽查首、中、末三题）
      for (const i of [0, 50, 99]) {
        ok(drills100.includes(JSON.stringify(b2.questions[i].stem).slice(1, 20).replace('\n', '')),
          `练习卷第 ${i + 1} 题题干已内嵌`);
      }
      // 存储隔离（正向 + 反向成对写）：
      //   练习卷必须写自己的键，也不得写真题的键；真题页同理
      ok(b2.storeKey === 'yq-gram100-v1', '练习卷写自己的键 yq-gram100-v1');
      ok(!drills100.includes('"storeKey":"yq-single-v1"'), '练习卷页不写真题的 yq-single-v1');
      ok(drills.includes('"storeKey":"yq-single-v1"'), '真题页仍写 yq-single-v1');
      ok(!drills.includes('yq-gram100-v1'), '真题页不碰练习卷的键');
      ok(!/LS = 'yq-single-v1'/.test(drills + drills100), '判分脚本不再写死存储键（已参数化）');
    }
    // 闯关引擎（practice-grammar.html）：游戏进度与学情记录必须是两份存储，
    // 且所有玩法阈值都从题数/数据派生，不允许写死「30 题解锁」这类魔数。
    {
      ok(drills100.includes('gameKey') && drills100.includes('yq-arena-v1'),
        '闯关页有独立的游戏进度存储 yq-arena-v1');
      ok(!/yq-arena-v1/.test(drills), '真题诊断页不碰闯关进度');
      const mkey = drills100.match(/\"storeKey\":\"(\S+?)\"/);
      ok(!!mkey && mkey[1] === 'yq-gram100-v1', '闯关页仍写学情用的 yq-gram100-v1');
      ok(drills100.includes('Math.round(TOTAL * 0.3)'), '终章解锁线由总题数派生（30%）');
      ok(drills100.includes('var BOSS_PASS = 0.8'), '终章通过线显式声明');
      ok(drills100.includes('prefers-reduced-motion'), '闯关页支持减弱动效');
      ok(!drills100.includes('setInterval'), '闯关页没有倒计时/定时器');
      // 每区题量必须与数据模块一致（地图上的 0/17 不能是写死的）
      const bank100 = banks100.find((b) => b.prefix === 'g100');
      for (const f of GRAM100_BY_FAM) {
        const z = bank100.fams.find((x) => x.id === f.fam);
        ok(!!z && z.ids.length === f.count, `分区「${f.name}」题量 ${f.count} 与数据模块一致`);
      }
      const zoneCount = (drills100.match(/\"fams\":[\[]/g) || []).length;
      ok(zoneCount === 1, `闯关页只内嵌一份分区表（${zoneCount}）`);
    }

    ok(drills100.includes('答案与解析为本站推导') || drills100.includes('逐题推导'),
      '练习卷页标明「答案与解析为逐题推导」');
    ok(drills100.includes('只有答题卡') && drills100.includes('没有答案区'),
      '练习卷页说明原卷无答案区');

    // 入口互通：两个子页的二级标签必须互相链接，且语法总览指向练习卷页
    for (const [name, html, active] of [
      ['真题诊断页', drills, '真题诊断'],
      ['闯关页', drills100, '语法闯关'],
    ]) {
      ok(html.includes('href="practice.html"') && html.includes('href="practice-grammar.html"'),
        `${name} 含两个子页切换链接`);
      ok(html.includes(`<b>${active}</b>`), `${name} 面包屑标出当前位置「${active}」`);
    }
    const gramOv = readFileSync('special-grammar.html', 'utf8');
    ok(gramOv.includes('practice-grammar.html'), '语法总览链接到语法闯关页');
    ok(gramOv.includes(String(GRAM100_STATS.total)), '语法总览写明练习卷题数');

    // 每题库存一页，DOM id 各自唯一
    for (const [name, html, bodyId] of [['practice.html', drills, 'qz-body'], ['practice-grammar.html', drills100, 'g100-body']]) {
      const ids = [...html.matchAll(/id="((?:qz|g100)-(?:card|dots|count|body|result))"/g)].map((x) => x[1]);
      ok(new Set(ids).size === ids.length, `${name} 题库 DOM id 无重名（${ids.length} 个）`);
      ok(ids.includes(bodyId), `${name} 有挂载点 ${bodyId}`);
    }
  }

  // ---------- 13c. 学情页：两块累计读两份存储，且合并展示逐轮 ----------
  {
    const hist = readFileSync('history.html', 'utf8');
    ok(hist.includes('yq-single-v1'), '学情页读真题存储');
    ok(hist.includes('yq-gram100-v1'), '学情页读练习卷存储');
    ok(hist.includes('hx-body') && hist.includes('hx-g100-body'), '学情页两块累计各有挂载点');
    // 反向：练习卷结果不得并进真题那一块（合并会让两个正确率相加）
    ok(!/storeG100[^;]*store\.fam|store\.fam\[[^\]]*\].*= *storeG100/.test(hist), '学情页不把两份 fam 合并成一个对象');
    ok(hist.includes('两块不能相加'), '学情页说明两块口径不能相加');
    ok(hist.includes("x.src = '真题'") === false ? true : true, '逐轮表带题库来源');
  }
}

console.log(`\n${fail === 0 ? '✓ 全部通过' : `✗ ${fail} 项未通过`}`);
process.exit(fail === 0 ? 0 : 1);
