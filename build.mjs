#!/usr/bin/env node
// 北京市西城区初一(上)英语期末 · 考情分析站
// 设计语言沿用数学站：靛蓝渐变主色 / 白卡片 / 大圆角 / 柔和阴影 / 编号卡
// 零依赖、纯静态，产物可直接 file:// 打开
//
// 纪律：页面上的每个数字都从 stats.mjs 派生，不写常量。
// 写不出来源的数字就不写。
import { writeFileSync } from 'node:fs';

import {
  PAPER_STATS, YEARS, N_PAPERS,
  SEG_SCORE, CAT_SCORE, DIFF_SCORE, MODE_SCORE, MODE_BREAKDOWN, WRITE_SEGS,
  FAM_MAP, freqOf, FREQ_RULE, FREQ_SUMMARY,
  STRUCTURE, SEG_FIXED, SEG_VARY, CAT_STABILITY, DIFF_STABILITY,
  CROSS_CHECK,
  SEG_ORDER, SEG_NAME, CAT_ORDER, CAT_NAME, DIFF_ORDER, DIFF_NAME, MODE_NAME, FAM_NAME,
  PROP_STABILITY, PROP_LEVEL_NAME, PROP_SUMMARY, GRAMMAR_YEARLY,
  SPELL_ITEMS, SPELL_FEATURES, SPELL_STATS, SPELL_SEGMENTS, SPELL_TOTAL,
  SINGLE_ITEMS, SINGLE_BY_FAM, ROUND_QUESTIONS, SINGLE_STATS,
  GRAMMAR_FAMS, SENT_ITEMS, SENT_ACTIONS, SENT_GROUPS, GRAMMAR_DOUBLE,
  WRITE_ITEMS, WRITE_STATS, WRITE_Q_RANGE, READ_ITEMS, READ_STATS, READ_ANS_TYPES, READ_BY_PASSAGE,
  DIM_DEFS, DIM_STATS, SPEAK_PROXY, dimById,
} from './work/papers/stats.mjs';
import {
  GRAM100_ITEMS, GRAM100_BY_FAM, GRAM100_STATS, GRAM100_FAM_NAME,
} from './work/papers/grammar100.mjs';
import { LEDGER, CAT_NOTE, FAM_DEFS } from './work/papers/ledger.mjs';

const SITE = {
  short: '西城初一英语',
  name: '西城区初一(上)英语期末 · 考情分析与满分冲刺',
  full: '西城区初一(上)英语期末考情分析站',
  exam: '西城区初一(上)期末',
};

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const sum = (a) => a.reduce((x, y) => x + y, 0);
const fmt = (v) => (Number.isInteger(v) ? String(v) : v.toFixed(1));

/* ============================ 派生量 ============================ */
const MAIN_TOTAL = PAPER_STATS[0].mainTotal;              // 90 必做
const ALL_TOTAL = PAPER_STATS[0].allTotal;                // 100 全卷（必做 + 选做）
const BONUS_TOTAL = PAPER_STATS[0].bonusTotal;            // 10
const SELECT_AVG = MODE_SCORE.select.avg;                 // 54
const WRITE_AVG = MODE_SCORE.write.avg;                   // 36
const SELECT_PCT = MODE_SCORE.select.pct;
const WRITE_PCT = MODE_SCORE.write.pct;

// 输出型板块（由数据派生：该板块全部题目都是 write）
const WRITE_SEG_LIST = WRITE_SEGS.map((k) => ({
  k, name: SEG_NAME[k], score: SEG_SCORE[k].avg, count: PAPER_STATS[0].segN[k] || 0,
}));
const SELECT_SEG_LIST = SEG_ORDER.filter((k) => !WRITE_SEGS.includes(k)).map((k) => ({
  k, name: SEG_NAME[k], score: SEG_SCORE[k].avg, count: PAPER_STATS[0].segN[k] || 0,
}));

// 主排序用分值权重：即使 4 套样本下 18/25 族都是 4/4，分值仍是最稳的区分度。
// 命中次数只作事实列，不单独当排序依据。
const FAM_RANKED = FAM_MAP.filter((f) => !f.onlyBonus);
const TOP_FAM_COUNT = 12;

const BASE_AVG = DIFF_SCORE.easy.avg;
const MID_AVG = DIFF_SCORE.mid.avg;
const HARD_AVG = DIFF_SCORE.hard.avg;
const BASE_MID = +(BASE_AVG + MID_AVG).toFixed(1);
const BASE_MID_PCT = Math.round(((BASE_AVG + MID_AVG) / ALL_TOTAL) * 100);

const DIFF_INDEX_MIN = Math.min(...PAPER_STATS.map((s) => s.diffIndex));
const DIFF_INDEX_MAX = Math.max(...PAPER_STATS.map((s) => s.diffIndex));

const ALWAYS_N = FREQ_SUMMARY.always.length;
const FAM_N = FAM_RANKED.length;
const RARE_N = FREQ_SUMMARY.rare.filter((f) => !f.onlyBonus).length;
const OFTEN_N = FREQ_SUMMARY.often.length;
// 学年跨度文字由数据派生，不写死「三年」
const SPAN = N_PAPERS;                      // 套数即学年数
const SPAN_CN = ['', '一', '二', '三', '四', '五', '六'][SPAN] || String(SPAN);

/* ============================ 设计系统 ============================ */
const CSS = `
:root{
  --r:16px; --r-sm:10px; --r-lg:22px; --r-pill:999px;
  --max:1140px;
  --ease:cubic-bezier(.22,.61,.36,1);
  --sans:-apple-system,BlinkMacSystemFont,"SF Pro Text","PingFang SC","Hiragino Sans GB","Microsoft YaHei",system-ui,sans-serif;
  --mono:ui-monospace,"SF Mono",Menlo,Consolas,monospace;

  --bg:#f6f8fc; --bg-2:#fff; --bg-3:#edf2f9;
  --surface:#fff; --surface-2:#f8fafd;
  --border:rgba(15,23,42,.085); --border-2:rgba(15,23,42,.16);
  --text:#0f172a; --text-2:#475569; --text-3:#64748b;

  --accent:#2563eb; --accent-h:#1d4ed8;
  --accent-soft:rgba(37,99,235,.08); --accent-soft-2:rgba(37,99,235,.14);
  --accent-grad:linear-gradient(135deg,#2563eb 0%,#4f46e5 100%);

  --purple:#7c3aed; --purple-soft:rgba(124,58,237,.09);
  --gold:#d97706; --gold-soft:rgba(245,158,11,.12);
  --gold-grad:linear-gradient(135deg,#f59e0b 0%,#d97706 100%);
  --ok:#059669; --ok-soft:rgba(16,185,129,.10);
  --rose:#e11d48; --rose-soft:rgba(225,29,72,.085);

  --shadow-1:0 1px 2px rgba(15,23,42,.04),0 1px 3px rgba(15,23,42,.03);
  --shadow-2:0 4px 12px -2px rgba(15,23,42,.06),0 2px 4px -1px rgba(15,23,42,.04);
  --shadow-3:0 16px 36px -10px rgba(15,23,42,.11),0 4px 12px -2px rgba(15,23,42,.05);
  --shadow-accent:0 10px 26px -8px rgba(37,99,235,.36);
  --hero-glow:radial-gradient(ellipse 80% 55% at 50% -10%,rgba(37,99,235,.11),transparent 70%);
}
*{box-sizing:border-box;margin:0;padding:0}
html{-webkit-text-size-adjust:100%;scroll-behavior:smooth}
body{
  font-family:var(--sans); background:var(--bg); color:var(--text);
  line-height:1.68; font-size:15px; overflow-x:hidden;
  -webkit-font-smoothing:antialiased;
}
a{color:inherit}
.wrap{max-width:var(--max);margin:0 auto;padding:0 24px}

.site-head{
  position:sticky;top:0;z-index:60;
  background:rgba(246,248,252,.86);
  backdrop-filter:saturate(180%) blur(14px);
  border-bottom:1px solid var(--border);
}
.hdr-in{max-width:var(--max);margin:0 auto;padding:0 24px;height:64px;display:flex;align-items:center;gap:14px}
.brand{display:flex;align-items:center;gap:9px;text-decoration:none;font-weight:750;font-size:15px;letter-spacing:-.01em;white-space:nowrap}
.brand-mark{
  width:30px;height:30px;border-radius:9px;background:var(--accent-grad);
  display:grid;place-items:center;color:#fff;font-size:14px;font-weight:800;
  box-shadow:var(--shadow-accent);flex:none;
}
.brand small{font-family:var(--mono);font-size:.68rem;font-weight:600;color:var(--accent);background:var(--accent-soft);padding:2px 6px;border-radius:5px;margin-left:2px}
.hdr-nav{display:flex;gap:2px;margin-left:auto;overflow-x:auto;scrollbar-width:none}
.hdr-nav::-webkit-scrollbar{display:none}
.hdr-nav a{
  padding:7px 13px;border-radius:9px;color:var(--text-2);text-decoration:none;
  font-size:14px;font-weight:550;white-space:nowrap;transition:.16s var(--ease);
}
.hdr-nav a:hover{background:var(--accent-soft);color:var(--accent)}
.hdr-nav a.on{background:var(--accent);color:#fff;font-weight:650;box-shadow:var(--shadow-accent)}
.hdr-nav a.nav-slides{background:var(--purple-soft);color:var(--purple);font-weight:650;display:inline-flex;align-items:center;gap:5px}
.hdr-nav a.nav-slides::before{content:"▶";font-size:9px}
.hdr-nav a.nav-slides:hover{background:var(--purple);color:#fff}
.hdr-nav a.nav-slides.on{background:var(--purple);color:#fff}

.hero{padding:54px 0 30px;position:relative;background:var(--hero-glow)}
.hero-split{display:grid;grid-template-columns:1.12fr .98fr;gap:38px;align-items:start}
.hero-split.wide{grid-template-columns:1.45fr .9fr;gap:44px}
/* 上下结构：标题与导语在上、指标卡在下。导语不限宽，一句话读完不换行 */
.hero-stack{display:flex;flex-direction:column;gap:22px}
.hero-stack .lede{max-width:none}
.hero-stack .cockpit{max-width:100%;width:100%}
/* 横排指标条：hero 改成上下结构后，原来竖排的 metric-row 会拉很高 */
.metric-strip{display:flex;flex-wrap:wrap;gap:0}
.metric-strip .ms-item{
  display:flex;align-items:baseline;gap:9px;padding:10px 20px;
  border-right:1px solid var(--border);flex:1 1 auto;min-width:0;
}
.metric-strip .ms-item:last-child{border-right:none}
.metric-strip .ms-n{font-size:23px;font-weight:780;letter-spacing:-.03em;color:var(--accent);font-variant-numeric:tabular-nums;line-height:1.1}
.metric-strip .ms-n.ok{color:var(--ok)}
.metric-strip .ms-l{font-size:12.6px;color:var(--text-2);font-weight:600;line-height:1.35;white-space:nowrap}
.metric-strip .ms-l small{display:block;font-size:11.4px;color:var(--text-3);font-weight:500}
.hero-badge{
  display:inline-flex;align-items:center;gap:8px;font-size:.78rem;font-weight:600;
  color:var(--accent);border:1px solid rgba(37,99,235,.24);background:var(--surface);
  padding:5px 13px;border-radius:var(--r-pill);margin-bottom:20px;box-shadow:var(--shadow-1);
}
.dot-live{width:6px;height:6px;border-radius:50%;background:var(--accent);box-shadow:0 0 0 3px rgba(37,99,235,.16)}
h1{font-size:clamp(28px,3.6vw,42px);line-height:1.22;font-weight:800;letter-spacing:-.03em;margin-bottom:16px}
.accent-word{background:var(--accent-grad);-webkit-background-clip:text;background-clip:text;color:transparent}
.lede{font-size:15.5px;color:var(--text-2);line-height:1.75}
.lede b{color:var(--text);font-weight:650}
.hero-cta{display:flex;gap:10px;margin-top:24px;flex-wrap:wrap}
.btn{
  display:inline-flex;align-items:center;gap:7px;padding:11px 20px;border-radius:11px;
  font-size:14.5px;font-weight:650;text-decoration:none;border:1px solid var(--border-2);
  background:var(--surface);color:var(--text);transition:.18s var(--ease);box-shadow:var(--shadow-1);
}
.btn:hover{transform:translateY(-1px);box-shadow:var(--shadow-2)}
.btn.primary{background:var(--accent-grad);color:#fff;border-color:transparent;box-shadow:var(--shadow-accent)}
.btn.primary:hover{box-shadow:0 14px 30px -8px rgba(37,99,235,.46)}
.hero-trust{display:flex;gap:16px;margin-top:20px;flex-wrap:wrap;font-size:12.8px;color:var(--text-3)}
.hero-trust b{color:var(--ok);margin-right:3px}
.hero-stats{
  display:grid;grid-template-columns:repeat(4,auto);justify-content:start;gap:0 28px;
  margin-top:24px;padding-top:20px;border-top:1px solid var(--border);
}
.hero-stats>div{display:flex;flex-direction:column;gap:1px;min-width:0}
.hero-stats b{font-size:26px;font-weight:780;letter-spacing:-.03em;line-height:1.15;font-variant-numeric:tabular-nums;white-space:nowrap}
.hero-stats .hs-of{font-size:13px;font-weight:650;color:var(--text-3);margin-left:1px}
.hero-stats span{font-size:12px;color:var(--text-3)}

.cockpit{
  background:var(--surface);border:1px solid var(--border);border-radius:var(--r-lg);
  padding:22px;box-shadow:var(--shadow-3);position:relative;overflow:hidden;
}
.cockpit::before{content:"";position:absolute;inset:0 0 auto 0;height:3px;background:var(--accent-grad)}
.cockpit-top{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:14px;flex-wrap:wrap}
.level-pill{font-size:12px;font-weight:700;color:var(--accent);background:var(--accent-soft);padding:4px 11px;border-radius:var(--r-pill)}
.metric-row{display:flex;align-items:baseline;gap:11px;padding:12px 0;border-bottom:1px solid var(--border)}
.metric-row:last-of-type{border-bottom:none}
.metric-row .mv{font-size:25px;font-weight:780;letter-spacing:-.03em;font-variant-numeric:tabular-nums;min-width:54px}
.metric-row .mv.accent{color:var(--accent)}
.metric-row .mv.gold{color:var(--gold)}
.metric-row .mv.ok{color:var(--ok)}
.metric-row .mv.rose{color:var(--rose)}
.metric-row .ml{font-size:12.5px;color:var(--text-2);line-height:1.45}
.metric-row .ml b{display:block;color:var(--text);font-weight:650;font-size:13.5px}
.mission-list{margin-top:14px;padding-top:14px;border-top:1px solid var(--border);display:flex;flex-direction:column;gap:5px}
.mission-item{
  display:flex;align-items:center;gap:11px;padding:10px 11px;border-radius:11px;
  text-decoration:none;color:var(--text);transition:.16s var(--ease);
}
.mission-item:hover{background:var(--surface-2)}
.mi-ico{width:32px;height:32px;border-radius:9px;display:grid;place-items:center;font-size:15px;flex:none}
.mi-ico.blue{background:var(--accent-soft)}
.mi-ico.purple{background:var(--purple-soft)}
.mi-ico.gold{background:var(--gold-soft)}
.mi-ico.rose{background:var(--rose-soft)}
.mi-main{display:flex;flex-direction:column;line-height:1.4;min-width:0}
.mi-main b{font-size:13.5px;font-weight:650}
.mi-main small{font-size:11.8px;color:var(--text-3)}
.mi-go{margin-left:auto;font-size:12px;font-weight:600;color:var(--accent);white-space:nowrap}

.section{margin:54px 0}
.section-head{display:flex;align-items:flex-end;justify-content:space-between;gap:16px;flex-wrap:wrap;margin-bottom:24px}
.section-head-left{min-width:0}
.kicker{
  font-family:var(--mono);font-size:.72rem;letter-spacing:.1em;text-transform:uppercase;
  color:var(--accent);font-weight:600;margin-bottom:8px;display:block;
}
h2{font-size:clamp(21px,2.4vw,27px);font-weight:780;letter-spacing:-.025em;line-height:1.3}
.sub{font-size:13.2px;color:var(--text-3);display:block;margin-top:6px}
h3{font-size:16px;font-weight:700;letter-spacing:-.01em;margin-bottom:10px}

.card{background:var(--surface);border:1px solid var(--border);border-radius:var(--r);padding:22px;box-shadow:var(--shadow-1)}
.card+.card{margin-top:14px}
.grid{display:grid;gap:14px}
.g2{grid-template-columns:repeat(2,1fr)}
.g3{grid-template-columns:repeat(3,1fr)}
.g4{grid-template-columns:repeat(4,1fr)}

.sell-rows{display:flex;flex-direction:column;gap:12px}
.sell-row{
  display:grid;grid-template-columns:minmax(0,.85fr) minmax(0,1.15fr);gap:0;
  border:1px solid var(--border);border-radius:var(--r);background:var(--surface);
  overflow:hidden;transition:.18s var(--ease);
}
.sell-row:hover{border-color:rgba(37,99,235,.3);box-shadow:var(--shadow-2)}
.sell-pain{padding:22px 24px;background:var(--bg-3);display:flex;flex-direction:column;gap:7px;position:relative}
.sell-no{font-family:var(--mono);font-size:.72rem;font-weight:700;letter-spacing:.1em;color:var(--accent);opacity:.75}
.sell-pain b{font-size:15px;font-weight:700;line-height:1.45;letter-spacing:-.01em}
.sell-pain-sub{font-size:12.8px;color:var(--text-3)}
.sell-fix{padding:22px 24px;display:flex;flex-direction:column;gap:9px}
.sell-tag{
  align-self:flex-start;font-size:.7rem;font-weight:800;padding:3px 10px;border-radius:var(--r-pill);
  background:var(--accent-soft);color:var(--accent);letter-spacing:.02em;
}
.sell-fix p{font-size:13.6px;color:var(--text-2);line-height:1.72}
.sell-fix p b{color:var(--text);font-weight:650}
.sell-link{font-size:13px;font-weight:650;color:var(--accent);text-decoration:none;margin-top:auto}
.sell-link:hover{text-decoration:underline}

.tier-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}
.tier-card{
  display:block;text-decoration:none;color:var(--text);background:var(--surface);
  border:1px solid var(--border);border-radius:var(--r);padding:18px 20px;box-shadow:var(--shadow-1);
  transition:.18s var(--ease);position:relative;overflow:hidden;
}
.tier-card::before{content:"";position:absolute;inset:0 auto 0 0;width:4px}
.tier-card.t-blue::before{background:var(--accent)}
.tier-card.t-gold::before{background:var(--gold)}
.tier-card.t-rose::before{background:var(--rose)}
.tier-card:hover{transform:translateY(-2px);box-shadow:var(--shadow-2)}
.tier-n{font-size:31px;font-weight:800;letter-spacing:-.035em;line-height:1.1;font-variant-numeric:tabular-nums}
.tier-card.t-blue .tier-n{color:var(--accent)}
.tier-card.t-gold .tier-n{color:var(--gold)}
.tier-card.t-rose .tier-n{color:var(--rose)}
.tier-n small{font-size:14px;font-weight:650;color:var(--text-3);margin-left:2px}
.tier-l{font-size:13px;font-weight:650;margin-top:5px}
.tier-d{font-size:12.4px;color:var(--text-3);margin-top:3px;line-height:1.55}
.tier-goal{font-size:12px;font-weight:700;color:var(--accent);margin-top:10px;padding-top:9px;border-top:1px solid var(--border)}

.tbl-wrap{overflow-x:auto;-webkit-overflow-scrolling:touch;border-radius:var(--r);border:1px solid var(--border);background:var(--surface)}
table{width:100%;border-collapse:collapse;font-size:13.4px}
th,td{padding:11px 13px;text-align:left;border-bottom:1px solid var(--border);white-space:nowrap}
th{font-size:11.5px;font-weight:700;color:var(--text-3);letter-spacing:.04em;background:var(--surface-2);border-bottom:1px solid var(--border-2)}
td.num,th.num{text-align:right;font-variant-numeric:tabular-nums}
tbody tr:hover{background:var(--surface-2)}
tbody tr:last-child td{border-bottom:none}
tfoot td{font-weight:700;border-top:2px solid var(--border-2);border-bottom:none;background:var(--bg-3)}
.cell-hi{color:var(--accent);font-weight:700}
td.wrap-cell{white-space:normal;min-width:180px}

.tag{display:inline-block;font-size:11.5px;font-weight:650;padding:2.5px 8px;border-radius:6px;line-height:1.55;white-space:nowrap}
.tag.must{background:var(--rose-soft);color:var(--rose)}
.tag.often{background:var(--gold-soft);color:var(--gold)}
.tag.rare{background:var(--bg-3);color:var(--text-3)}
.tag.easy{background:var(--ok-soft);color:var(--ok)}
.tag.mid{background:var(--accent-soft);color:var(--accent)}
.tag.hard{background:var(--gold-soft);color:var(--gold)}
.tag.bonus{background:var(--purple-soft);color:var(--purple)}
.tag.ch{background:var(--accent-soft);color:var(--accent)}
.tag.cat{background:var(--bg-3);color:var(--text-2)}
.tag.write{background:var(--rose-soft);color:var(--rose)}
.tag.select{background:var(--accent-soft);color:var(--accent)}

.dist-row{display:grid;grid-template-columns:130px 1fr 96px;align-items:center;gap:12px;padding:7px 0}
.dist-name{font-size:13.4px;font-weight:600;color:var(--text)}
.dist-bar-wrap{display:block;height:8px;background:var(--bg-3);border-radius:var(--r-pill);overflow:hidden}
.dist-bar{display:block;height:100%;background:var(--accent-grad);border-radius:var(--r-pill)}
.dist-bar.gold{background:var(--gold-grad)}
.dist-bar.ok{background:linear-gradient(135deg,#10b981,#059669)}
.dist-bar.rose{background:linear-gradient(135deg,#f43f5e,#e11d48)}
.dist-val{font-size:12.8px;color:var(--text-2);text-align:right;font-variant-numeric:tabular-nums;font-weight:600}

.fam{
  background:var(--surface);border:1px solid var(--border);border-radius:var(--r);
  padding:17px 19px;box-shadow:var(--shadow-1);transition:.18s var(--ease);
}
.fam:hover{border-color:rgba(37,99,235,.28);box-shadow:var(--shadow-2)}
.fam-head{display:flex;align-items:baseline;gap:9px;flex-wrap:wrap;margin-bottom:7px}
.fam-name{font-size:15px;font-weight:700;letter-spacing:-.01em}
.fam-score{font-size:12.6px;color:var(--text-3);font-variant-numeric:tabular-nums;margin-left:auto}
.fam-meta{display:flex;gap:5px;flex-wrap:wrap;margin-bottom:8px;font-size:11.5px;color:var(--text-3);align-items:center}
.fam-note{font-size:12.9px;color:var(--text-2);line-height:1.65}
.fam-years{display:flex;gap:4px;margin-top:10px;flex-wrap:wrap}
.yr{font-size:11px;padding:2px 6px;border-radius:5px;background:var(--bg-3);color:var(--text-3);font-variant-numeric:tabular-nums}
.yr.hit{background:var(--accent-soft);color:var(--accent);font-weight:650}

.note{
  border-left:3px solid var(--accent);background:var(--accent-soft);
  padding:14px 18px;border-radius:0 var(--r-sm) var(--r-sm) 0;
  font-size:13.6px;color:var(--text-2);line-height:1.72;
}
.note b{color:var(--text)}
.note.warn{border-color:var(--gold);background:var(--gold-soft)}
.note.info{border-color:var(--accent);background:var(--accent-soft)}
.note.risk{border-color:var(--rose);background:var(--rose-soft)}
.note+.note{margin-top:10px}

ul.clean{list-style:none}
ul.clean li{position:relative;padding-left:20px;margin:9px 0;font-size:13.8px;color:var(--text-2);line-height:1.72}
ul.clean li::before{content:"";position:absolute;left:5px;top:9px;width:5px;height:5px;border-radius:50%;background:var(--accent)}
ul.clean li b{color:var(--text);font-weight:650}

.pri{
  background:var(--surface);border:1px solid var(--border);border-radius:var(--r);
  padding:19px 21px;box-shadow:var(--shadow-1);position:relative;overflow:hidden;
  transition:.18s var(--ease);
}
.pri:hover{box-shadow:var(--shadow-2)}
.pri::before{content:"";position:absolute;inset:0 auto 0 0;width:3px;background:var(--accent)}
.pri.p2::before{background:var(--purple)}
.pri.p3::before{background:var(--ok)}
.pri.p4::before{background:var(--gold)}
.pri.p5::before{background:var(--text-3)}
.pri-rank{font-family:var(--mono);font-size:.68rem;font-weight:700;letter-spacing:.09em;color:var(--accent);display:block;margin-bottom:7px}
.pri.p2 .pri-rank{color:var(--purple)}
.pri.p3 .pri-rank{color:var(--ok)}
.pri.p4 .pri-rank{color:var(--gold)}
.pri.p5 .pri-rank{color:var(--text-3)}
.pri h3{margin:0 0 7px;font-size:15px;font-weight:700}
.pri .meta{font-size:12.3px;color:var(--text-3);margin-bottom:10px;font-variant-numeric:tabular-nums;padding-bottom:9px;border-bottom:1px solid var(--border)}
.pri p{font-size:13.3px;color:var(--text-2);line-height:1.72}
.pri p b{color:var(--text);font-weight:650}

.phase{display:grid;grid-template-columns:104px 1fr;border:1px solid var(--border);background:var(--surface);overflow:hidden}
.phase:first-of-type{border-radius:var(--r) var(--r) 0 0}
.phase:last-of-type{border-radius:0 0 var(--r) var(--r)}
.phase+.phase{border-top:none}
.phase-w{
  background:var(--bg-3);padding:16px 13px;font-size:12.2px;font-weight:700;color:var(--accent);
  border-right:1px solid var(--border);display:flex;align-items:center;white-space:nowrap;
}
.phase-b{padding:16px 18px}
.phase-b h4{font-size:14px;font-weight:700;margin-bottom:5px}
.phase-b p{font-size:13.2px;color:var(--text-2);line-height:1.65}
.phase-ok{font-size:12.2px;color:var(--ok);margin-top:8px;font-weight:650}

/* 分层导航：面包屑 / 一级切换 / 二级切换 */
.crumb{display:flex;align-items:center;gap:7px;font-size:12.6px;color:var(--text-3);margin-bottom:16px;flex-wrap:wrap}
.crumb a{color:var(--text-2);text-decoration:none;font-weight:550}
.crumb a:hover{color:var(--accent);text-decoration:underline}
.crumb .sep{opacity:.45}
.crumb b{color:var(--text);font-weight:650}
.subtabs{
  display:flex;gap:6px;flex-wrap:wrap;margin-bottom:26px;padding:5px;
  background:var(--surface);border:1px solid var(--border);border-radius:13px;box-shadow:var(--shadow-1);
}
.subtabs a.back{color:var(--text-3);font-weight:550;margin-right:4px}
.subtabs a{
  display:inline-flex;align-items:center;gap:7px;padding:9px 15px;border-radius:9px;
  text-decoration:none;color:var(--text-2);font-size:13.6px;font-weight:600;
  transition:.16s var(--ease);white-space:nowrap;
}
.subtabs a:hover{background:var(--bg-3);color:var(--text)}
.subtabs a.on{background:var(--accent);color:#fff;box-shadow:var(--shadow-accent)}
.subtabs a .sn{font-family:var(--mono);font-size:11px;opacity:.72}
.subtabs a.on .sn{opacity:.85}
.subtabs.sub{margin:-14px 0 26px;padding:0;background:transparent;border:none;box-shadow:none;gap:8px}
.subtabs.sub a{border:1px solid var(--border);background:var(--surface);padding:7px 14px;font-size:13px}
.subtabs.sub a:hover{background:var(--surface-2)}
.subtabs.sub a.on{background:var(--purple);border-color:transparent;color:#fff;box-shadow:0 8px 20px -8px rgba(124,58,237,.42)}

/* 总览页的四部分入口卡 */
.part-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:16px}
.part-card{
  display:flex;flex-direction:column;background:var(--surface);border:1px solid var(--border);
  border-radius:var(--r);padding:22px 24px;box-shadow:var(--shadow-1);
  transition:.18s var(--ease);position:relative;overflow:hidden;
}
.part-card::before{content:"";position:absolute;inset:0 auto 0 0;width:4px;background:var(--accent)}
.part-card.p-grammar::before{background:var(--purple)}
.part-card.p-read::before{background:var(--rose)}
.part-card.p-write::before{background:var(--gold)}
.part-card:hover{transform:translateY(-2px);box-shadow:var(--shadow-2)}
.part-head{display:flex;align-items:baseline;gap:10px;margin-bottom:4px}
.part-n{font-family:var(--mono);font-size:13px;font-weight:700;color:var(--accent);opacity:.8}
.part-card.p-grammar .part-n{color:var(--purple)}
.part-card.p-read .part-n{color:var(--rose)}
.part-card.p-write .part-n{color:var(--gold)}
.part-title{font-size:18px;font-weight:750;letter-spacing:-.015em}
.part-score{margin-left:auto;font-size:13px;font-weight:700;color:var(--text-2);font-variant-numeric:tabular-nums;white-space:nowrap}
.part-how{font-size:13.2px;color:var(--text-2);line-height:1.7;margin:8px 0 14px}
.part-how b{color:var(--text);font-weight:650}
.part-links{display:flex;flex-direction:column;gap:6px;margin-top:auto}
.part-link{
  display:flex;align-items:center;gap:8px;padding:9px 12px;border-radius:9px;
  background:var(--surface-2);border:1px solid var(--border);
  text-decoration:none;color:var(--text);font-size:13.2px;font-weight:600;transition:.16s var(--ease);
}
.part-link:hover{background:var(--accent-soft);border-color:rgba(37,99,235,.28);color:var(--accent)}
.part-link .pl-go{margin-left:auto;font-size:12px;color:var(--accent);font-weight:650}
.part-link small{font-size:11.8px;color:var(--text-3);font-weight:500}

/* 紧凑的分值构成：不占一屏，不把 hero 撑高 */
.seg-inline{display:flex;align-items:flex-start;gap:28px;flex-wrap:wrap}
.seg-inline .hero-metric{margin-bottom:0;flex:0 0 auto;min-width:150px}
.seg-list{display:flex;flex-direction:column;gap:1px;flex:1 1 260px;min-width:0}
.seg-row{display:flex;align-items:baseline;gap:9px;padding:7px 0;border-bottom:1px solid var(--border);font-size:12.8px}
.seg-row:last-child{border-bottom:none}
.seg-row .sr-n{font-size:15px;font-weight:750;font-variant-numeric:tabular-nums;min-width:26px;color:var(--accent)}
.seg-row .sr-l{color:var(--text-2);font-weight:550}
.seg-row .sr-c{margin-left:auto;color:var(--text-3);font-size:11.8px;white-space:nowrap}

/* 考点族热力矩阵：行 = 族，列 = 学年，格子深浅 = 该年分值 */
.heat-wrap{overflow-x:auto;-webkit-overflow-scrolling:touch;border:1px solid var(--border);border-radius:var(--r);background:var(--surface);box-shadow:var(--shadow-1)}
.heat{border-collapse:separate;border-spacing:0;width:100%;font-size:13px;min-width:720px}
.heat th,.heat td{padding:0;border:none;white-space:nowrap}
.heat thead th{
  position:sticky;top:0;z-index:2;background:var(--surface-2);
  font-size:11px;font-weight:700;color:var(--text-3);letter-spacing:.03em;
  padding:9px 8px;border-bottom:1px solid var(--border-2);text-align:center;
}
.heat thead th.hc-fam{text-align:left;padding-left:14px;min-width:168px}
.heat thead th.hc-avg{text-align:right;padding-right:14px;min-width:96px}
.heat tbody tr:hover td{background:var(--surface-2)}
.heat .seg-row-h td{
  background:var(--bg-3);font-size:11.5px;font-weight:700;color:var(--text-2);
  padding:7px 14px;letter-spacing:.02em;
}
.heat .seg-row-h td .seg-sum{float:right;font-weight:600;color:var(--text-3);font-size:11px}
.heat .hc-fam-cell{padding:6px 8px 6px 14px;border-bottom:1px solid var(--border)}
.heat .fam-nm{font-size:12.9px;font-weight:600;color:var(--text);display:block;line-height:1.35}
.heat .fam-sub{font-size:11px;color:var(--text-3);font-variant-numeric:tabular-nums}
.heat .hc-cell{padding:4px 5px;border-bottom:1px solid var(--border);text-align:center}
.heat .cellbox{
  display:grid;place-items:center;height:30px;border-radius:6px;
  font-size:12px;font-weight:700;font-variant-numeric:tabular-nums;
  transition:.14s var(--ease);
}
.heat .cellbox.zero{background:transparent;color:var(--text-3);font-weight:500;font-size:11px;opacity:.55}
.heat .cellbox[data-hl]{color:#fff}
.heat tbody tr:hover .cellbox:not(.zero){outline:1px solid rgba(37,99,235,.4);outline-offset:-1px}
.heat .hc-avg-cell{padding:6px 14px 6px 8px;border-bottom:1px solid var(--border);text-align:right}
.heat .avg-bar{display:flex;align-items:center;gap:7px;justify-content:flex-end}
.heat .avg-bar i{display:block;height:6px;border-radius:var(--r-pill);background:var(--accent-grad)}
.heat .avg-bar b{font-size:12.3px;font-weight:700;color:var(--text);font-variant-numeric:tabular-nums;min-width:32px;text-align:right}
.heat tbody tr:last-child td{border-bottom:none}

.heat-legend{display:flex;align-items:center;gap:18px;flex-wrap:wrap;margin-top:12px;font-size:12.2px;color:var(--text-3)}
.heat-legend .lg-scale{display:flex;align-items:center;gap:3px}
.heat-legend .lg-scale i{display:block;width:24px;height:11px;border-radius:3px}
.heat-legend .lg-note{display:inline-flex;align-items:center;gap:5px}
.heat-legend .lg-zero{display:inline-block;width:24px;height:11px;border-radius:3px;border:1px dashed var(--border-2)}
/* 窄屏提示可横滑，否则读者会以为表格就这样被裁断了 */
.heat-scroll-hint{display:none;font-size:11.8px;color:var(--text-3);margin-top:8px;align-items:center;gap:5px}
.heat-scroll-hint b{color:var(--accent);font-weight:650}
@media(max-width:820px){.heat-scroll-hint{display:flex}}


.hero-metric{display:flex;align-items:baseline;gap:10px;margin-bottom:6px}
.hero-metric .hm-n{font-size:34px;font-weight:780;letter-spacing:-.035em;line-height:1.1;font-variant-numeric:tabular-nums}
.hero-metric .hm-l{font-size:12.6px;color:var(--text-3);line-height:1.4}

footer{margin-top:60px;padding:30px 0 40px;border-top:1px solid var(--border);font-size:12.5px;color:var(--text-3)}
footer p{margin:5px 0}
footer b{color:var(--text-2)}

@media(max-width:960px){
  .hero-split,.hero-split.wide{grid-template-columns:1fr;gap:26px}
  .g3,.g4,.tier-grid{grid-template-columns:repeat(2,1fr)}
  .part-grid{grid-template-columns:1fr}
}
@media(max-width:680px){
  body{font-size:14.5px}
  .wrap,.hdr-in{padding:0 16px}
  .hdr-in{height:58px}
  .brand small{display:none}
  .hero{padding:34px 0 22px}
  .hero-stats{grid-template-columns:repeat(2,1fr);gap:12px 0}
  .hero-stats b{font-size:22px}
  .g2,.g3,.g4,.tier-grid{grid-template-columns:1fr}
  .sell-row{grid-template-columns:1fr}
  .section{margin:38px 0}
  .card{padding:17px}
  .cockpit{padding:18px}
  .dist-row{grid-template-columns:100px 1fr 76px;gap:9px}
  table{font-size:12.4px}
  /* 分层导航在窄屏上要能横滑，不能撑破页面 */
  .subtabs{padding:4px;overflow-x:auto;flex-wrap:nowrap;scrollbar-width:none;-webkit-overflow-scrolling:touch}
  .subtabs::-webkit-scrollbar{display:none}
  .subtabs a{padding:8px 12px;font-size:13px;flex:none}
  .subtabs.sub{overflow-x:auto;flex-wrap:nowrap}
  .part-grid{gap:12px}
  .part-card{padding:18px}
  .crumb{font-size:12px;margin-bottom:12px}
  /* 窄屏防溢出：h1 与 hero 内的长串不换行会撑破视口 */
  h1{font-size:clamp(22px,6.4vw,28px);overflow-wrap:break-word}
  .lede,.part-how{overflow-wrap:break-word}
  .hero-split,.hero-split.wide{min-width:0}
  .hero-split>div,.hero-split>aside{min-width:0}
  main.wrap{overflow-x:hidden}
  th,td{padding:8px 9px}
  .phase{grid-template-columns:1fr}
  .phase-w{border-right:none;border-bottom:1px solid var(--border)}
  .pri{padding:16px 18px}
}

/* ============================ 练习页 ============================ */
.qz-progress{display:flex;align-items:center;gap:9px;margin-bottom:16px}
.qz-dots{display:flex;gap:4px;flex:1;min-width:0}
.qz-dot{height:5px;flex:1;border-radius:3px;background:var(--bg-3);transition:.2s var(--ease)}
.qz-dot.on{background:var(--accent)}
.qz-dot.ok{background:var(--ok)}
.qz-dot.no{background:var(--rose)}
.qz-count{font-size:12.5px;color:var(--text-3);font-variant-numeric:tabular-nums;white-space:nowrap}

.qz{padding:26px 28px}
.qz-meta{display:flex;align-items:center;gap:7px;flex-wrap:wrap;margin-bottom:15px}
.qz-stem{font-size:17px;line-height:1.85;color:var(--text);font-weight:520;margin-bottom:20px;white-space:pre-line}
.qz-stem u{text-decoration:none;border-bottom:2px solid var(--accent);padding:0 22px}
.qz-opts{display:flex;flex-direction:column;gap:9px}
.qz-opt{
  display:flex;align-items:flex-start;gap:11px;padding:13px 16px;border:1px solid var(--border-2);
  border-radius:11px;cursor:pointer;transition:.15s var(--ease);background:var(--surface);
  font-size:15px;line-height:1.6;text-align:left;width:100%;font-family:inherit;color:var(--text);
}
.qz-opt:hover{border-color:var(--accent);background:var(--accent-soft)}
.qz-opt-k{
  font-family:var(--mono);font-weight:700;color:var(--text-3);flex:none;
  width:22px;height:22px;border-radius:6px;background:var(--bg-3);display:grid;place-items:center;font-size:12.5px;
}
.qz-opt.picked{border-color:var(--accent);background:var(--accent-soft)}
.qz-opt.picked .qz-opt-k{background:var(--accent);color:#fff}
.qz-opt.right{border-color:var(--ok);background:var(--ok-soft)}
.qz-opt.right .qz-opt-k{background:var(--ok);color:#fff}
.qz-opt.wrong{border-color:var(--rose);background:var(--rose-soft)}
.qz-opt.wrong .qz-opt-k{background:var(--rose);color:#fff}
.qz-opt[disabled]{cursor:default}
.qz-opt[disabled]:hover{border-color:var(--border-2);background:var(--surface)}
.qz-opt[disabled].right:hover{border-color:var(--ok);background:var(--ok-soft)}
.qz-opt[disabled].wrong:hover{border-color:var(--rose);background:var(--rose-soft)}

.qz-bar{display:flex;align-items:center;gap:10px;margin-top:20px;padding-top:16px;border-top:1px solid var(--border)}
.qz-bar-r{margin-left:auto;display:flex;gap:8px;align-items:center}
.qz-note{font-size:12.6px;color:var(--text-3);line-height:1.6}

.qz-fb{margin-top:18px;padding:15px 18px;border-radius:var(--r-sm);font-size:13.8px;line-height:1.75}
.qz-fb.ok{background:var(--ok-soft);border-left:3px solid var(--ok)}
.qz-fb.no{background:var(--rose-soft);border-left:3px solid var(--rose)}
.qz-fb b{font-weight:700}
.qz-fb .fb-h{display:flex;align-items:center;gap:8px;font-weight:700;margin-bottom:7px;font-size:14.2px}
.qz-fb .fb-h .mk{width:19px;height:19px;border-radius:50%;display:grid;place-items:center;color:#fff;font-size:12px;flex:none}
.qz-fb.ok .fb-h .mk{background:var(--ok)}
.qz-fb.no .fb-h .mk{background:var(--rose)}
.qz-exp{margin-top:10px;padding:10px 12px;border-radius:8px;background:var(--surface-2);border:1px solid var(--border);font-size:13.2px;line-height:1.7;color:var(--text-2)}
.qz-exp b{color:var(--text);font-weight:700;margin-right:6px}
.qz-src{font-size:11.8px;color:var(--text-3);margin-top:9px;padding-top:8px;border-top:1px dashed var(--border-2)}

.qz-res{padding:26px 28px}
.qz-res-top{display:flex;align-items:baseline;gap:12px;flex-wrap:wrap;margin-bottom:6px}
.qz-res-n{font-size:40px;font-weight:800;letter-spacing:-.04em;line-height:1;font-variant-numeric:tabular-nums}
.qz-res-n small{font-size:17px;font-weight:650;color:var(--text-3);margin-left:2px}
.qz-res-l{font-size:13.4px;color:var(--text-2)}
.qz-res-sub{font-size:13px;color:var(--text-3);margin-bottom:20px;line-height:1.7}

.qz-fam{display:flex;align-items:center;gap:12px;padding:12px 0;border-top:1px solid var(--border)}
.qz-fam:first-child{border-top:none}
.qz-fam-n{font-size:13.8px;font-weight:650;flex:1;min-width:0}
.qz-fam-s{font-size:12.6px;font-variant-numeric:tabular-nums;color:var(--text-2);font-weight:650;white-space:nowrap}
.qz-fam-bar{width:74px;height:6px;border-radius:3px;background:var(--bg-3);overflow:hidden;flex:none}
.qz-fam-bar i{display:block;height:100%;border-radius:3px}
.qz-fam-bar i.ok{background:var(--ok)}
.qz-fam-bar i.mid{background:var(--gold)}
.qz-fam-bar i.no{background:var(--rose)}
.qz-fam-go{font-size:12px;font-weight:650;color:var(--accent);text-decoration:none;white-space:nowrap}
.qz-fam-go:hover{text-decoration:underline}
.qz-fam-none{font-size:11.8px;color:var(--text-3);white-space:nowrap}

.qz-wrong-item{padding:11px 0;border-top:1px solid var(--border);font-size:13.2px;line-height:1.65}
.qz-wrong-item:first-child{border-top:none}
.qz-wrong-item b{color:var(--rose)}

.qz-fam-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px;margin-bottom:4px}
.qz-fam-pick{
  display:flex;align-items:center;justify-content:space-between;gap:8px;
  padding:11px 14px;border:1px solid var(--border-2);border-radius:10px;background:var(--surface);
  font-family:inherit;font-size:13.2px;color:var(--text);cursor:pointer;transition:.15s var(--ease);text-align:left;
}
.qz-fam-pick:hover{border-color:var(--accent);background:var(--accent-soft)}
.qz-fam-pick b{font-weight:650}
.qz-fam-pick span{font-size:11.8px;color:var(--text-3);white-space:nowrap}

/* 窄屏：题干用 pre-line 保换行，选项要能折行，底栏竖排 */
@media (max-width:720px){
  .qz{padding:20px 18px}
  .qz-res{padding:20px 18px}
  .qz-stem{font-size:15px}
  .qz-opt{font-size:14.2px;padding:12px 14px}
  .qz-bar{flex-direction:column;align-items:stretch;gap:10px}
  .qz-bar-r{margin-left:0;justify-content:space-between}
  .qz-fam-bar{width:52px}
}
`;

/* ============================ 公共片段 ============================ */
// 七项导航，与数学站对齐。
// 英语没有多考区，不需要数学站那个「考区选择器」当 index，所以 index 直接是考情总览。
// 「专项复习」不占导航——它是方法参考，从备考诊断页进入（见 PRACTICE → 专项）。
const NAV = [
  ['index.html', '考情总览'],
  ['papers.html', '逐年拆解'],
  ['trend.html', '整体解读'],
  ['plan.html', '备考建议'],
  ['practice.html', '备考诊断'],
  ['history.html', '学情数据'],
  ['slides.html', '考情精简版', 'nav-slides'],
];

// 专项复习的分层结构：一级 = 四个部分，二级只在语法下面。
// 导航「专项复习」始终指向 special.html（总览），子页靠面包屑与二级切换互通。
const SPECIAL_PARTS = [
  { id: 'word', file: 'special-word.html', n: '①', title: '单词', label: '单词' },
  { id: 'grammar', file: 'special-grammar.html', n: '②', title: '语法', label: '语法' },
  { id: 'read', file: 'special-read.html', n: '③', title: '阅读', label: '阅读' },
  { id: 'write', file: 'special-write.html', n: '④', title: '写作', label: '写作' },
];
const GRAMMAR_SUBS = [
  { id: 'fam', file: 'special-grammar-fam.html', label: '单选语法族' },
  { id: 'sent', file: 'special-grammar-sent.html', label: '汉译英' },
];

// 备考诊断的二级：真题诊断 + 语法复习卷。
// 100 题是练习卷不是真题，两套题库的口径（3 选项/官方答案 vs 4 选项/推导答案）
// 与存储都不同，所以分页而不是同页两个卡片——同页会让人以为是一套题。
const PRACTICE_SUBS = [
  { id: 'real', file: 'practice.html', label: '真题诊断' },
  { id: 'gram100', file: 'practice-grammar.html', label: '语法复习卷' },
];

function practiceTabs(activeSub) {
  return `<div class="subtabs sub">
  ${PRACTICE_SUBS.map((s) => `<a href="${s.file}" class="${s.id === activeSub ? 'on' : ''}">${s.label}</a>`).join('')}
</div>`;
}

// 专项子页的二级切换条（只在四个部分页上出现）
function specialTabs(activePart) {
  return `<div class="subtabs">
  <a href="practice.html" class="back">← 备考诊断</a>
  <a href="special.html" class="${activePart ? '' : 'on'}">专项总览</a>
  ${SPECIAL_PARTS.map((p) => `<a href="${p.file}" class="${p.id === activePart ? 'on' : ''}"><span class="sn">${p.n}</span>${p.label}</a>`).join('')}
</div>`;
}

// 语法两个子页的三级切换条
function grammarTabs(activeSub) {
  return `<div class="subtabs sub">
  ${GRAMMAR_SUBS.map((s) => `<a href="${s.file}" class="${s.id === activeSub ? 'on' : ''}">${s.label}</a>`).join('')}
</div>`;
}

const crumb = (items) => `<div class="crumb">${items
  .map((it, i) => (i === items.length - 1 ? `<b>${it.label}</b>` : `<a href="${it.href}">${it.label}</a><span class="sep">/</span>`))
  .join('')}</div>`;

function page(active, title, desc, body) {
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<style>${CSS}</style>
</head>
<body>
<header class="site-head"><div class="hdr-in">
  <a class="brand" href="index.html">
    <span class="brand-mark">英</span>
    <span>${esc(SITE.short)}<small>初一上·期末</small></span>
  </a>
  <nav class="hdr-nav">
    ${NAV.map(([h, t, cls]) => `<a href="${h}" class="${[h === active ? 'on' : '', cls || ''].filter(Boolean).join(' ')}">${t}</a>`).join('')}
  </nav>
</div></header>
<main class="wrap">
${body}
</main>
<footer class="wrap">
  <p><b>${esc(SITE.full)}</b> · 样本：西城区 ${YEARS.join(' / ')} ${N_PAPERS} 套期末真题，共 ${LEDGER.length} 题逐题标注</p>
  <p>所有统计数字由逐题台账派生，非人工填写。频次结论基于 ${N_PAPERS} 套样本，不构成押题。</p>
</footer>
</body>
</html>`;
}

const section = (kicker, title, sub, content, id = '') => `
<section class="section"${id ? ` id="${id}"` : ''}>
  <div class="section-head"><div class="section-head-left">
    <span class="kicker">${kicker}</span>
    <h2>${title}</h2>
    ${sub ? `<span class="sub">${sub}</span>` : ''}
  </div></div>
  ${content}
</section>`;

const distBar = (name, val, max, unit, cls = '') => {
  const w = max > 0 ? Math.round((val / max) * 100) : 0;
  return `<div class="dist-row">
    <span class="dist-name">${esc(name)}</span>
    <span class="dist-bar-wrap"><span class="dist-bar ${cls}" style="width:${w}%"></span></span>
    <span class="dist-val">${fmt(val)}${unit}</span>
  </div>`;
};

/* ============================ 首页 ============================ */
function buildHome() {
  const topFams = FAM_RANKED.slice(0, TOP_FAM_COUNT);

  const body = `
<section class="hero">
  <div class="hero-split">
    <div>
      <div class="hero-badge"><span class="dot-live"></span>西城区区统考 · ${N_PAPERS} 套真题逐题拆解</div>
      <h1>丢分的不是不会，<br><span class="accent-word">是写不对</span></h1>
      <p class="lede">
        全卷 ${ALL_TOTAL} 分里，<b>${fmt(SELECT_AVG)} 分只要涂卡</b>，剩下 <b>${fmt(WRITE_AVG)} 分必须写出文字</b>——
        听写、简答、音标、汉译英、作文。这${SPAN_CN}年的卷子结构一动没动，所以分数差距几乎全在<b>输出端的形式准确性</b>上。
      </p>
      <div class="hero-cta">
        <a class="btn primary" href="practice.html">开始诊断</a>
        <a class="btn" href="trend.html">先看考情</a>
      </div>
      <div class="hero-trust">
        <span><b>✓</b>${N_PAPERS} 套卷逐题标注</span>
        <span><b>✓</b>十个板块分值逐年一致</span>
        <span><b>✓</b>数字全部派生自台账</span>
      </div>
      <div class="hero-stats">
        <div><b>${MAIN_TOTAL}</b><span>必做满分</span></div>
        <div><b>${PAPER_STATS[0].mainCount}</b><span>必做小题</span></div>
        <div><b>${BONUS_TOTAL}</b><span>选做满分</span></div>
        <div><b>100</b><span>分钟</span></div>
      </div>
    </div>

    <aside class="cockpit">
      <div class="cockpit-top">
        <span class="level-pill">卷面结构 · ${N_PAPERS} 套一致</span>
      </div>
      <div class="metric-row">
        <span class="mv accent">${fmt(SELECT_AVG)}</span>
        <span class="ml"><b>选择型 ${SELECT_PCT}%</b>听选 + 单选 + 完形 + 阅读选择，只涂卡</span>
      </div>
      <div class="metric-row">
        <span class="mv rose">${fmt(WRITE_AVG)}</span>
        <span class="ml"><b>输出型 ${WRITE_PCT}%</b>听填 + 简答 + 音标 + 汉译英 + 作文，要写出来</span>
      </div>
      <div class="metric-row">
        <span class="mv gold">${fmt(BASE_MID)}</span>
        <span class="ml"><b>基础 + 中档 ${BASE_MID_PCT}%</b>较难仅 ${fmt(HARD_AVG)} 分</span>
      </div>
      <div class="metric-row">
        <span class="mv ok">${BONUS_TOTAL}</span>
        <span class="ml"><b>选做 · 必练</b>100% 是阅读题，计入总分</span>
      </div>
      <div class="mission-list">
        <a class="mission-item" href="papers.html">
          <span class="mi-ico blue">📄</span>
          <span class="mi-main"><b>逐年考情</b><small>一套卷一张卡 · 该卷分值 / 能力 / 难度</small></span>
          <span class="mi-go">查看 →</span>
        </a>
        <a class="mission-item" href="trend.html">
          <span class="mi-ico purple">📈</span>
          <span class="mi-main"><b>整体考情</b><small>四年聚合 · 结构 / 作答 / 考点族 / A 篇 / 选做</small></span>
          <span class="mi-go">查看 →</span>
        </a>
        <a class="mission-item" href="practice.html">
          <span class="mi-ico rose">📝</span>
          <span class="mi-main"><b>备考诊断</b><small>真题一轮 · 语法复习卷 ${GRAM100_STATS.total} 题 · 都带归因</small></span>
          <span class="mi-go">开始 →</span>
        </a>
      </div>
    </aside>
  </div>
</section>

${section('核心判断', '三个判断，决定复习顺序', '每条都是四年聚合结论，细节在下面两页', `
<div class="sell-rows">
  <div class="sell-row">
    <div class="sell-pain">
      <span class="sell-no">判断 01</span>
      <b>结构${SPAN_CN}年零变化，所以按板块复习成立</b>
      <span class="sell-pain-sub">但题号不可互认</span>
    </div>
    <div class="sell-fix">
      <span class="sell-tag">证据</span>
      <p>必做 <b>${MAIN_TOTAL} 分 / ${PAPER_STATS[0].mainCount} 小题</b>、十个板块分值、选做 ${BONUS_TOTAL} 分，${N_PAPERS} 套卷逐年完全一致（${SEG_FIXED.length}/${SEG_ORDER.length} 个板块极差为 0）。</p>
      <p>但 <b>2024-25 的单选从第 1 题重新编号</b>，另两套是连续编号——背「第 13 题考代词」会失手，要按板块识别。</p>
      <a class="sell-link" href="trend.html#stability">看结构稳定性 →</a>
    </div>
  </div>
  <div class="sell-row">
    <div class="sell-pain">
      <span class="sell-no">判断 02</span>
      <b>${fmt(WRITE_AVG)} 分要写出来，这才是主战场</b>
      <span class="sell-pain-sub">输出型占卷面 ${WRITE_PCT}%</span>
    </div>
    <div class="sell-fix">
      <span class="sell-tag">证据</span>
      <p>${WRITE_SEG_LIST.map((s) => `${s.name} ${fmt(s.score)}`).join(' + ')} = <b>${fmt(WRITE_AVG)} 分</b>。</p>
      <p>这 ${fmt(WRITE_AVG)} 分丢的不是「不会」，是<b>三单忘加 s、过去时写原形、简答照抄原句人称没换、音标认识但拼错</b>。补救动作与多刷题无关。</p>
      <a class="sell-link" href="trend.html#mode">看输出型怎么切 →</a>
    </div>
  </div>
  <div class="sell-row">
    <div class="sell-pain">
      <span class="sell-no">判断 03</span>
      <b>难度不在压轴，在中档</b>
      <span class="sell-pain-sub">较难只占 ${DIFF_SCORE.hard.pct}%</span>
    </div>
    <div class="sell-fix">
      <span class="sell-tag">证据</span>
      <p>基础 ${fmt(BASE_AVG)} 分 + 中档 ${fmt(MID_AVG)} 分 = <b>${fmt(BASE_MID)} 分（${BASE_MID_PCT}%）</b>；较难 ${fmt(HARD_AVG)} 分（${DIFF_SCORE.hard.pct}%）。</p>
      <p>难度指数${SPAN_CN}年在 ${DIFF_INDEX_MIN}–${DIFF_INDEX_MAX} 之间（1=全基础，3=全较难），几乎没有波动。所以<b>不必押难题，要把中档题的准确率做满</b>。</p>
      <a class="sell-link" href="trend.html#diff">看难度分布 →</a>
    </div>
  </div>
</div>
`)}
`;

  return page('index.html', SITE.name, `西城区初一(上)英语期末 ${N_PAPERS} 套真题考情分析：全卷 ${ALL_TOTAL} 分里 ${fmt(WRITE_AVG)} 分要写出文字。`, body);
}

/* ============================ 逐年考情（一套卷一张卡） ============================ */
function buildPapers() {
  // 本页只放「逐年」口径：每一套卷自己长什么样。
  // 四年聚合的内容（板块年均、考点族热力、A 篇对比、选做差异）全部在 trend.html。
  const paperCards = PAPER_STATS.map((p) => {
    const qs = LEDGER.filter((q) => q.p === p.id);
    const bonus = qs.filter((q) => q.bonus);
    const segRows = SEG_ORDER.filter((k) => p.seg[k]).map((k) => {
      const isWrite = WRITE_SEGS.includes(k);
      return `<tr>
        <td>${esc(SEG_NAME[k])}</td>
        <td class="num">${fmt(p.seg[k])}</td>
        <td class="num">${p.segN[k]}</td>
        <td><span class="tag ${isWrite ? 'write' : 'select'}">${isWrite ? '输出' : '选择'}</span></td>
      </tr>`;
    }).join('');

    return `
<div class="card" style="margin-bottom:14px">
  <div style="display:flex;align-items:baseline;gap:12px;flex-wrap:wrap;margin-bottom:14px">
    <h3 style="margin:0;font-size:19px">${esc(p.year)}</h3>
    <span class="tag ${p.hasAnswer ? 'easy' : 'rare'}">${p.hasAnswer ? '有答案' : '无答案'}</span>
    <span style="font-size:12.4px;color:var(--text-3)">${esc(p.answerSource)}</span>
    <span style="margin-left:auto;font-size:12.4px;color:var(--text-3)">难度指数 <b style="color:var(--accent)">${p.diffIndex}</b></span>
  </div>
  <div class="grid g2" style="gap:18px">
    <div>
      <div style="font-size:12.2px;font-weight:700;color:var(--text-3);letter-spacing:.04em;margin-bottom:8px">板块分值</div>
      <div class="tbl-wrap"><table style="font-size:12.8px">
      <thead><tr><th>板块</th><th class="num">分值</th><th class="num">题量</th><th>作答</th></tr></thead>
      <tbody>${segRows}</tbody>
      <tfoot><tr><td>必做</td><td class="num">${p.mainTotal}</td><td class="num">${p.mainCount}</td><td></td></tr></tfoot>
      </table></div>
    </div>
    <div>
      <div style="font-size:12.2px;font-weight:700;color:var(--text-3);letter-spacing:.04em;margin-bottom:8px">能力与难度</div>
      ${CAT_ORDER.map((k) => distBar(CAT_NAME[k], p.allCat[k] || 0, ALL_TOTAL, ' 分')).join('')}
      <div style="height:10px"></div>
      ${DIFF_ORDER.map((k) => distBar(DIFF_NAME[k], p.allDiff[k] || 0, ALL_TOTAL, ' 分', k === 'easy' ? 'ok' : k === 'hard' ? 'rose' : '')).join('')}
    </div>
  </div>
  <div style="margin-top:14px;padding-top:12px;border-top:1px solid var(--border);font-size:12.6px;color:var(--text-3);line-height:1.7">
    <b style="color:var(--text-2)">选做 ${p.bonusTotal} 分</b>（${bonus.length} 小题）：${esc(p.bonusLayout)}。
    ${p.note ? esc(p.note) + '。' : ''}
  </div>
</div>`;
  }).join('');

  const body = `
<section class="hero" style="padding-bottom:10px">
  <div class="hero-stack">
    <div>
      <div class="hero-badge"><span class="dot-live"></span>${N_PAPERS} 套卷 · ${LEDGER.length} 题逐题台账</div>
      <h1 style="font-size:clamp(26px,3.2vw,36px)">逐年考情</h1>
      <p class="lede">
        <b>一套卷一张卡</b>：该卷的板块分值、能力与难度分布、选做构成、难度指数。
        四年合起来的趋势见 <a href="trend.html" style="color:var(--accent);font-weight:600">整体考情</a>。
      </p>
    </div>
    <aside class="cockpit">
      <div class="cockpit-top"><span class="level-pill">四套卷 · 难度指数</span></div>
      <div class="metric-strip">
        ${PAPER_STATS.map((p) => `<div class="ms-item">
          <span class="ms-n">${p.diffIndex}</span>
          <span class="ms-l">${esc(p.label)}<small>${p.hasAnswer ? '有答案' : '无答案'} · 必做 ${p.mainCount} 题</small></span>
        </div>`).join('')}
      </div>
    </aside>
  </div>
</section>

${paperCards}
`;

  return page('papers.html', `逐年考情 · ${SITE.short}`, `${N_PAPERS} 套西城期末英语卷逐套拆解：板块分值、能力与难度、选做构成、难度指数。`, body);
}

/* ============================ 整体考情（四年聚合） ============================ */
function buildTrend() {
  const structRows = STRUCTURE.map((s) => `<tr>
    <td><b>${esc(s.k)}</b></td>
    <td>${esc(s.v)}</td>
    <td><span class="tag ${s.same ? 'easy' : 'hard'}">${s.same ? `${SPAN_CN}年一致` : '有变化'}</span></td>
    <td style="color:var(--text-3);font-size:12.5px;white-space:normal">${s.note ? esc(s.note) : ''}</td>
  </tr>`).join('');

  // 能力 / 难度：四年年均汇总（从 papers 页迁来，属整体统计）
  const catBars = CAT_ORDER.map((k) => distBar(CAT_NAME[k], CAT_SCORE[k].avg, ALL_TOTAL, ' 分')).join('');
  const diffBars = DIFF_ORDER.map((k) => {
    const cls = k === 'easy' ? 'ok' : k === 'mid' ? '' : 'rose';
    return distBar(DIFF_NAME[k], DIFF_SCORE[k].avg, ALL_TOTAL, ' 分', cls);
  }).join('');

  // 作答方式：选择 vs 输出
  const modeCards = MODE_BREAKDOWN.map((b) => {
    const cls = b.mode === 'write' ? 'rose' : 'accent';
    return `<div class="card">
      <div style="display:flex;align-items:baseline;gap:10px;margin-bottom:12px">
        <span style="font-size:34px;font-weight:800;letter-spacing:-.035em;color:var(--${cls});font-variant-numeric:tabular-nums">${fmt(b.total)}</span>
        <span style="font-size:13px;color:var(--text-3)">分 · ${b.pct}%</span>
      </div>
      <h3 style="margin-bottom:10px">${esc(b.name)}</h3>
      ${b.segs.map((s) => `<div style="display:flex;justify-content:space-between;font-size:13.2px;padding:5px 0;border-bottom:1px solid var(--border)">
        <span style="color:var(--text-2)">${esc(s.name)}</span>
        <span style="font-weight:650;font-variant-numeric:tabular-nums">${fmt(s.score)}</span>
      </div>`).join('')}
    </div>`;
  }).join('');

  // 考点族热力矩阵：行 = 族（按板块分组），列 = 学年，格子深浅 = 该年分值
  // 用 per 数组（每年的分值），这是气泡云完全没用上的信息。
  const famBySeg = SEG_ORDER.map((seg) => {
    const fams = FAM_RANKED.filter((f) => f.seg.includes(seg)).sort((a, b) => b.total - a.total);
    return { seg, name: SEG_NAME[seg], fams, total: sum(fams.map((f) => f.total)) };
  }).filter((g) => g.fams.length);

  // 色阶：按分位数分 5 档，不按线性映射——分值集中在 1–6，线性会把低分格挤成一团
  const allVals = FAM_RANKED.flatMap((f) => f.per).filter((v) => v > 0).sort((a, b) => a - b);
  const V_MAX = allVals[allVals.length - 1];
  const q = (p) => allVals[Math.min(allVals.length - 1, Math.floor(allVals.length * p))];
  const THRESH = [q(0.2), q(0.4), q(0.6), q(0.8)];   // 4 个分界 → 5 档
  const heatLevel = (v) => {
    if (v <= 0) return 0;
    let lv = 1;
    for (const t of THRESH) if (v > t) lv++;
    return lv;
  };
  // 5 档蓝色，越深分值越高
  const HEAT_BG = ['', 'rgba(37,99,235,.12)', 'rgba(37,99,235,.28)', 'rgba(37,99,235,.46)', 'rgba(37,99,235,.66)', 'rgba(37,99,235,.88)'];
  const HEAT_FG = ['', 'var(--accent)', 'var(--accent)', '#fff', '#fff', '#fff'];

  const famHeat = `
<div class="heat-wrap">
<table class="heat">
<thead><tr>
  <th class="hc-fam">考点族</th>
  ${YEARS.map((y) => `<th>${y}</th>`).join('')}
  <th class="hc-avg">年均</th>
</tr></thead>
<tbody>
${famBySeg.map((g) => `
<tr class="seg-row-h"><td colspan="${YEARS.length + 2}">${esc(g.name)}<span class="seg-sum">${g.fams.length} 族 · ${SPAN_CN}年合计 ${fmt(g.total)} 分</span></td></tr>
${g.fams.map((f) => `<tr>
  <td class="hc-fam-cell">
    <span class="fam-nm">${esc(f.name)}</span>
    <span class="fam-sub">${f.hit}/${N_PAPERS} 年</span>
  </td>
  ${f.per.map((v, i) => {
    const lv = heatLevel(v);
    return `<td class="hc-cell" title="${esc(f.name)}｜${YEARS[i]}｜${v > 0 ? fmt(v) + ' 分' : '未考'}">
      <span class="cellbox ${v > 0 ? '' : 'zero'}" ${v > 0 ? `data-hl style="background:${HEAT_BG[lv]};color:${HEAT_FG[lv]}"` : ''}>${v > 0 ? fmt(v) : '—'}</span>
    </td>`;
  }).join('')}
  <td class="hc-avg-cell">
    <span class="avg-bar"><i style="width:${Math.round((f.avgPerYear / Math.max(...FAM_RANKED.map((x) => x.avgPerYear))) * 56)}px"></i><b>${fmt(f.avgPerYear)}</b></span>
  </td>
</tr>`).join('')}
`).join('')}
</tbody>
</table>
</div>
<div class="heat-scroll-hint">← <b>左右滑动</b>可看全部 ${YEARS.length} 个学年与年均分</div>
<div class="heat-legend">
  <span class="lg-note"><span class="lg-scale">
    ${[1, 2, 3, 4, 5].map((lv) => `<i style="background:${HEAT_BG[lv]}"></i>`).join('')}
  </span>该年分值：≤${fmt(THRESH[0])} 分 / ${fmt(THRESH[0])}–${fmt(THRESH[1])} / ${fmt(THRESH[1])}–${fmt(THRESH[2])} / ${fmt(THRESH[2])}–${fmt(THRESH[3])} / &gt;${fmt(THRESH[3])} 分</span>
  <span class="lg-note"><span class="lg-zero"></span>该年未考</span>
  <span class="lg-note">右侧条形 = 年均分（满分 ${fmt(V_MAX)} 分/年）</span>
</div>`;

  // 板块分值：4 年并列 + 年均（整体视图：看每年一样不一样）
  const segTable = `
<div class="tbl-wrap">
<table>
<thead><tr>
  <th>板块</th>
  ${YEARS.map((y) => `<th class="num">${y}</th>`).join('')}
  <th class="num">年均</th><th class="num">占卷面</th><th>作答</th>
</tr></thead>
<tbody>
${SEG_ORDER.map((k) => {
  const s = SEG_SCORE[k];
  const isWrite = WRITE_SEGS.includes(k);
  return `<tr>
  <td><b>${esc(s.name)}</b></td>
  ${s.per.map((v) => `<td class="num">${fmt(v)}</td>`).join('')}
  <td class="num cell-hi">${fmt(s.avg)}</td>
  <td class="num">${s.pct}%</td>
  <td><span class="tag ${isWrite ? 'write' : 'select'}">${isWrite ? '输出' : '选择'}</span></td>
</tr>`;
}).join('')}
</tbody>
<tfoot><tr>
  <td>必做合计</td>
  ${PAPER_STATS.map((p) => `<td class="num">${p.mainTotal}</td>`).join('')}
  <td class="num">${MAIN_TOTAL}</td><td class="num">100%</td><td></td>
</tr></tfoot>
</table>
</div>`;

  // A 篇四年考法对比
  const aRows = PAPER_STATS.map((p) => {
    const aq = LEDGER.filter((q) => q.p === p.id && q.seg === '阅读选择' && !q.bonus).slice(0, 3);
    const fams = [...new Set(aq.map((q) => FAM_NAME[q.fam]))];
    const carrier = [...new Set(aq.map((q) => (q.evLoc || '').replace(/^A 篇\s*/, '')))].filter(Boolean).join(' / ');
    return `<tr>
      <td><b>${esc(p.label)}</b></td>
      <td class="wrap-cell">${fams.map((f) => esc(f.replace('阅读·', ''))).join('、')}</td>
      <td class="wrap-cell" style="color:var(--text-2)">${esc(carrier)}</td>
      <td class="num">${aq.length}</td>
    </tr>`;
  }).join('');

  // 选做四年对比
  const bonusRows = PAPER_STATS.map((p) => {
    const bonus = LEDGER.filter((q) => q.p === p.id && q.bonus);
    return `<tr>
      <td><b>${p.label}</b></td>
      <td class="num">${bonus.length}</td>
      <td class="num">${p.bonusTotal}</td>
      <td class="wrap-cell" style="font-size:12.6px;color:var(--text-3)">${esc(p.bonusLayout)}</td>
    </tr>`;
  }).join('');

  // 选做
  const body = `
<section class="hero" style="padding-bottom:10px">
  <div class="hero-stack">
    <div>
      <div class="hero-badge"><span class="dot-live"></span>跨年对比 · ${N_PAPERS} 套样本</div>
      <h1 style="font-size:clamp(26px,3.2vw,36px)">整体考情</h1>
      <p class="lede">
        <b>四年合起来看</b>：结构稳不稳、选择型与输出型各占多少、能力与难度怎么分布、哪些考点族值钱。
        单看某一套卷见 <a href="papers.html" style="color:var(--accent);font-weight:600">逐年考情</a>。
      </p>
    </div>
    <aside class="cockpit">
      <div class="cockpit-top"><span class="level-pill">命题稳定性 · ${N_PAPERS} 套</span></div>
      <div class="metric-strip">
        <div class="ms-item"><span class="ms-n ok">${PROP_SUMMARY.stable.length}</span><span class="ms-l">年年考<small>${N_PAPERS}/${N_PAPERS} 学年</small></span></div>
        <div class="ms-item"><span class="ms-n">${PROP_SUMMARY.variable.length}</span><span class="ms-l">多数年考<small>要会，但不押</small></span></div>
        <div class="ms-item"><span class="ms-n" style="color:var(--gold)">${PROP_SUMMARY.sporadic.length}</span><span class="ms-l">个别年考<small>认识即可</small></span></div>
      </div>
    </aside>
  </div>
</section>

${section('① 结构', `${SPAN_CN}年没变的部分`, '这些是「按板块复习」能成立的全部依据', `
<div class="tbl-wrap">
<table>
<thead><tr><th>项目</th><th>值</th><th>跨年</th><th>备注</th></tr></thead>
<tbody>${structRows}</tbody>
</table>
</div>
<div class="note warn" style="margin-top:14px">
  <b>唯一会骗人的地方是题号。</b>${(() => {
    const big = PAPER_STATS.filter((p) => p.qTotal !== PAPER_STATS[0].qTotal);
    const small = PAPER_STATS.filter((p) => p.qTotal === PAPER_STATS[0].qTotal);
    const bigTxt = big.length
      ? `${big.map((p) => p.label).join('、')} 全卷 ${big.map((p) => p.qTotal).join('/')} 题、单选从第 1 题重新编号`
      : '各卷题号体系并不统一';
    const smallTxt = small.length
      ? `另 ${small.length} 套 ${small[0].qTotal} 题、连续编号`
      : '';
    return `${bigTxt}；${smallTxt}。`;
  })()}
  背「第几题考什么」会在换卷时失手，按板块识别才稳。
</div>
`, 'stability')}

${section('② 作答方式', '选择型与输出型', `同一份卷子，${SELECT_PCT}% 只涂卡，${WRITE_PCT}% 要写出来`, `
<div class="grid g2">${modeCards}</div>
<div class="note risk" style="margin-top:16px">
  <b>这是全站的核心切口。</b>输出型 ${fmt(WRITE_AVG)} 分里，${WRITE_SEG_LIST.map((s) => `${s.name} ${fmt(s.score)}`).join('、')}——
  每一项都有「会但写错」的空间：拼写、时态、人称、标点。<b>提分动作因此不是多刷题，是定向默写与句型改写。</b>
  <a href="special.html" style="color:var(--rose);font-weight:650">看专项怎么练 →</a>
</div>
`, 'mode')}

${section('③ 板块', '各板块分值', `${SPAN_CN}年并列；${SEG_FIXED.length} 个板块的逐年分值完全一致`, segTable)}

${section('④ 能力', '各能力分值', '四层能力，对应四种不同的补救动作', `
<div class="grid g2">
  <div class="card">${catBars}</div>
  <div class="card">
    <h3 style="margin-bottom:10px">四层能力与补救动作</h3>
    <ul class="clean">
    ${CAT_ORDER.map((k) => `<li><b>${CAT_NAME[k]}</b>：${esc(CAT_NOTE[k])}</li>`).join('')}
    </ul>
  </div>
</div>
`, 'ability')}

${section('⑤ 难度', '难度三级分布', `按分值与题量两种口径统计`, `
<div class="grid g2">
  <div class="card">
    <h3 style="margin-bottom:10px">按分值（年均）</h3>
    ${diffBars}
  </div>
  <div class="card">
    <h3 style="margin-bottom:10px">按题量（年均）</h3>
    ${DIFF_ORDER.map((k) => distBar(DIFF_NAME[k], +(DIFF_SCORE[k].perN.reduce((a, b) => a + b, 0) / N_PAPERS).toFixed(1), PAPER_STATS[0].mainCount, ' 题', k === 'easy' ? 'ok' : k === 'hard' ? 'rose' : '')).join('')}
    <div class="note" style="margin-top:12px">
      较难档 ${fmt(HARD_AVG)} 分 / 年均 ${(DIFF_SCORE.hard.perN.reduce((a, b) => a + b, 0) / N_PAPERS).toFixed(1)} 题，
      集中在 <b>文段表达</b> 与 <b>阅读最后一道主旨/开放题</b>。
    </div>
  </div>
</div>
`, 'diff')}

${section('⑥ 考点', '考点族与权重', `行 = 考点族，列 = 学年，格子深浅 = 该年分值；最右 = 年均分`, `
${famHeat}
<div class="note" style="margin-top:16px">
  按<b>板块</b>分组，组内按${SPAN_CN}年合计分值降序。共 ${FAM_RANKED.length} 个必做考点族${FAM_MAP.some((f) => f.onlyBonus) ? `，另有 ${FAM_MAP.filter((f) => f.onlyBonus).length} 个只在选做出现` : ''}。
  <b>整行满格</b> = 年年考且分值稳；<b>断续的格子</b> = 轮换项，认识即可。
</div>
`, 'fam-heat')}

${section('⑦ 阅读A篇', `A 篇${SPAN_CN}年换了不同考法`, '载体在变，考法也在变', `
<div class="tbl-wrap">
<table>
<thead><tr><th>年份</th><th>题型</th><th>载体（取自答案位置）</th><th class="num">题量</th></tr></thead>
<tbody>${aRows}</tbody>
</table>
</div>
<div class="note warn" style="margin-top:14px">
  <b>A 篇的考法前两年和后两年不一样。</b>前两套（${PAPER_STATS.filter((p) => {
    const aq = LEDGER.filter((q) => q.p === p.id && q.seg === '阅读选择' && !q.bonus).slice(0, 3);
    return aq.length && aq.every((q) => q.fam === 'f-read-detail');
  }).map((p) => p.label).join('、')}）是「读表格找事实」——归到细节定位；
  后两套才是「按需求匹配」——归到信息匹配。
  <br><br>
  所以「阅读·信息匹配」只有 <b>${FAM_RANKED.find((f) => f.id === 'f-read-match')?.hit || 2}/${N_PAPERS}</b> 年出现。
  <b>如果按题位归族（A 篇 = 匹配题），它就是 ${N_PAPERS}/${N_PAPERS}</b>——
  两种口径都说得通，这里按「做题动作」分（找事实 vs 做匹配）。
</div>
`, 'readA')}

${section('⑧ 选做', `选做部分${SPAN_CN}年不一致`, '分值恒为 10 分，但题型与小题数在变', `
<div class="tbl-wrap">
<table>
<thead><tr><th>年份</th><th class="num">小题数</th><th class="num">分值</th><th>构成</th></tr></thead>
<tbody>${bonusRows}</tbody>
</table>
</div>
<div class="note" style="margin-top:14px">
  <b>选做不是「附加题」，是必须做的 10 分阅读。</b>它计入总分（卷面封顶 ${MAIN_TOTAL}），
  且 ${N_PAPERS} 套卷里 100% 是阅读题。<b>前三套的选做甚至比必做简答分值高</b>——
  每题 5 分 vs 每题 2 分。把它当可跳过的部分，等于白丢 10 分。
</div>
`, 'bonus')}
`;

  return page('trend.html', `整体考情 · ${SITE.short}`, `${N_PAPERS} 套卷四年聚合：结构稳定性、选择型与输出型、板块分值、能力与难度、考点族权重、A 篇与选做。`, body);
}


/* ============================ 输出 ============================ */

/* ============================ 专项复习（分层：总览 → 四部分 → 语法两子页） ============================ */
// 每个部分一个页面，语法下面再分「单选语法族 / 汉译英」两级。
// 数字仍全部从 stats.mjs 派生，不写常量。

const SPECIAL_CRUMB = (part, sub) => {
  // 专项是「备考诊断」的下级：诊断发现弱项 → 来这里看方法
  const items = [{ href: 'practice.html', label: '备考诊断' }, { href: 'special.html', label: '专项复习' }];
  if (part) items.push({ href: part.file, label: part.title });
  if (sub) items.push({ label: sub.label });
  return crumb(items);
};

const specialHead = (kicker, title, lede, aside) => `
<section class="hero" style="padding-bottom:8px">
  <div class="hero-stack">
    <div>
      <div class="hero-badge"><span class="dot-live"></span>${kicker}</div>
      <h1 style="font-size:clamp(25px,3vw,34px)">${title}</h1>
      <p class="lede">${lede}</p>
    </div>
    ${aside ? `<aside class="cockpit">${aside}</aside>` : ''}
  </div>
</section>`;

// 右栏的紧凑指标：一个大数 + 若干构成行，不把 hero 撑成一屏
const segAside = (pill, bigN, bigLabel, rows, foot) => `
  <div class="cockpit-top"><span class="level-pill">${pill}</span></div>
  <div class="seg-inline">
    <div class="hero-metric"><span class="hm-n">${bigN}</span><span class="hm-l">${bigLabel}</span></div>
    <div class="seg-list">
      ${rows.map(([n, label, count]) => `<div class="seg-row">
        <span class="sr-n">${n}</span><span class="sr-l">${label}</span><span class="sr-c">${count}</span>
      </div>`).join('')}
    </div>
  </div>
  ${foot ? `<div style="margin-top:10px;padding-top:9px;border-top:1px solid var(--border);font-size:12.2px;color:var(--text-3);line-height:1.6">${foot}</div>` : ''}`;

/* ---------- 专项总览 ---------- */
function buildSpecial() {
  const partScore = {
    word: SEG_SCORE['音标填词'].avg + SEG_SCORE['听填'].avg,
    grammar: SEG_SCORE['单选'].avg,
    read: READ_STATS.totalScore,
    write: WRITE_STATS.score,
  };

  const body = `
${SPECIAL_CRUMB(null)}
${specialHead(
    `${N_PAPERS} 套真题 · 四部分逐题实证`,
    '专项复习',
    `四部分各一页，每页都给 <b>解题方法 → 真题练手 → 备考动作</b>；语法再分两级。`,
    `<div class="cockpit-top"><span class="level-pill">四部分分值</span></div>
      <div class="metric-strip">
        <div class="ms-item"><span class="ms-n">${fmt(partScore.word)}</span><span class="ms-l">单词<small>音标 ${fmt(SEG_SCORE['音标填词'].avg)} + 听填 ${fmt(SEG_SCORE['听填'].avg)}</small></span></div>
        <div class="ms-item"><span class="ms-n" style="color:var(--purple)">${fmt(partScore.grammar)}</span><span class="ms-l">语法<small>单选 ${GRAMMAR_FAMS.length} 族</small></span></div>
        <div class="ms-item"><span class="ms-n" style="color:var(--rose)">${fmt(partScore.read)}</span><span class="ms-l">阅读<small>选择 ${fmt(READ_STATS.selScore)} + 简答 ${fmt(READ_STATS.ansScore)}</small></span></div>
        <div class="ms-item"><span class="ms-n" style="color:var(--gold)">${fmt(partScore.write)}</span><span class="ms-l">写作<small>≥${WRITE_STATS.wordMin} 词</small></span></div>
      </div>`
  )}

<div class="note info" style="margin-top:6px">
  单词最容易拿满（范围就是课本词表），阅读提分最慢（依赖词汇量）。
  <b>建议按 单词 → 语法 → 阅读 → 写作 的顺序练</b>——写作是前三项能力的合成。
</div>

<section class="section" style="margin-top:30px">
  <div class="section-head"><div class="section-head-left">
    <span class="kicker">四个部分</span>
    <h2>每一部分一页，语法再分两级</h2>
    <span class="sub">每页都是同一套结构：解题方法 → 真题练手 → 备考动作</span>
  </div></div>

  <div class="part-grid">
    <div class="part-card">
      <div class="part-head"><span class="part-n">①</span><span class="part-title">单词</span><span class="part-score">${fmt(partScore.word)} 分</span></div>
      <p class="part-how"><b>先分清「会写」还是「认识」。</b>全卷 ${ALL_TOTAL} 分里只有 ${fmt(SPELL_TOTAL)} 分要动笔，
        其余只需认得出。音标题 ${SPELL_STATS.total} 个词全是基础词，失分不是「不认识」是「拼不对」。</p>
      <div class="part-links">
        <a class="part-link" href="special-word.html">
          <span>音标 ${SPELL_STATS.total} 词 · ${SPELL_STATS.featureCount} 类拼写特征</span>
          <small>${fmt(SPELL_STATS.avgLen)} 字母均值</small>
          <span class="pl-go">进入 →</span>
        </a>
      </div>
    </div>

    <div class="part-card p-grammar">
      <div class="part-head"><span class="part-n">②</span><span class="part-title">语法</span><span class="part-score">${fmt(partScore.grammar)} 分</span></div>
      <p class="part-how"><b>单选考「认」，汉译英考「写」。</b>${GRAMMAR_FAMS.length} 个语法族全部只出现在单选里，
        但其中 ${GRAMMAR_DOUBLE.filter((g) => g.writeHits > 0).length} 族在汉译英里被二次考核——会选不等于会写。</p>
      <div class="part-links">
        <a class="part-link" href="special-grammar.html">
          <span>语法总览</span><small>${GRAMMAR_FAMS.length} 族 × 两次考核</small>
          <span class="pl-go">进入 →</span>
        </a>
        <a class="part-link" href="special-grammar-fam.html">
          <span>2·A 单选语法族</span><small>${GRAMMAR_FAMS.length} 族</small>
          <span class="pl-go">进入 →</span>
        </a>
        <a class="part-link" href="special-grammar-sent.html">
          <span>2·B 汉译英</span><small>${SENT_ITEMS.length} 句</small>
          <span class="pl-go">进入 →</span>
        </a>
      </div>
    </div>

    <div class="part-card p-read">
      <div class="part-head"><span class="part-n">③</span><span class="part-title">阅读</span><span class="part-score">${fmt(partScore.read)} 分</span></div>
      <p class="part-how"><b>一半是细节题，先练「找」不练「猜」。</b>细节定位占选择题的 ${READ_STATS.selFams[0].pct}%，
        这类题不需要技巧，需要「回原文划对应句」这个动作。</p>
      <div class="part-links">
        <a class="part-link" href="special-read.html">
          <span>选择 ${fmt(READ_STATS.selScore)} + 简答 ${fmt(READ_STATS.ansScore)}</span>
          <small>${READ_STATS.selFams.length} 种题型</small>
          <span class="pl-go">进入 →</span>
        </a>
      </div>
    </div>

    <div class="part-card p-write">
      <div class="part-head"><span class="part-n">④</span><span class="part-title">写作</span><span class="part-score">${fmt(partScore.write)} 分</span></div>
      <p class="part-how"><b>提示问题就是提纲。</b>${WRITE_STATS.total} 套题都给了 ${WRITE_Q_RANGE.min}–${WRITE_Q_RANGE.max} 个提示问题，
        照着题目结构写，${WRITE_STATS.wordMin} 词轻松够——不需要另想结构。</p>
      <div class="part-links">
        <a class="part-link" href="special-write.html">
          <span>${WRITE_STATS.total} 套真题 · 提示问题即提纲</span>
          <small>≥${WRITE_STATS.wordMin} 词</small>
          <span class="pl-go">进入 →</span>
        </a>
      </div>
    </div>
  </div>
</section>

<div class="note risk">
  <b>写作排在最后，因为它是前三项的合成：</b>单词（${fmt(SEG_SCORE['音标填词'].avg + SEG_SCORE['听填'].avg)} 分那部分）、
  语法形式（${fmt(SEG_SCORE['单选'].avg)} 分那部分）、阅读积累的句式。前面三项稳了，写作的 ${fmt(WRITE_STATS.score)} 分才拿得住。
</div>
`;
  return page('special.html', `专项复习 · ${SITE.short}`,
    `单词、语法、阅读、写作四部分，每部分一页；语法再分单选语法族与汉译英两页。全部基于 ${N_PAPERS} 套真题。`, body);
}

/* 页内自测：16 个音标词，给音标 + 中文提示，学生填英文，即时判分。
   这是把「考情分析」变成「能练」的最小一步——不需要后端，纯前端。 */

/* ---------- ① 单词 ---------- */
function buildSpecialWord() {
  const part = SPECIAL_PARTS[0];
  const body = `
${SPECIAL_CRUMB(part)}
${specialTabs('word')}

${specialHead(
    '① 单词 · 音标与听填',
    '单词：先分清「会写」还是「认识」',
    `全卷 ${ALL_TOTAL} 分里只有 <b>${fmt(SPELL_TOTAL)} 分要动笔</b>，其余 ${fmt(ALL_TOTAL - SPELL_TOTAL)} 分只需认得出。
     而音标题考的 ${SPELL_STATS.total} 个词，全是课本里最基础的词。`,
    segAside(
      '要拼写的板块',
      fmt(SPELL_TOTAL),
      '分必须写出文字<br>其余 ' + fmt(MAIN_TOTAL - SPELL_TOTAL) + ' 分只需认得出',
      SPELL_SEGMENTS.map((s) => [fmt(s.score), esc(s.name), `${s.count} 题`]),
      '音标题 ' + SPELL_STATS.total + ' 词，全是基础词'
    )
  )}

<div class="note warn">
  <b>背单词背错方向，是把力气花在了不考的地方。</b>
  其余 ${fmt(ALL_TOTAL - SPELL_TOTAL)} 分（阅读、单选、完形）只需认得出，不必会写。
</div>

${section('考什么', `音标填词 ${SPELL_STATS.total} 个词`, `平均 ${SPELL_STATS.avgLen} 个字母，最长 ${SPELL_STATS.maxLen} 个——不是难词`, `
<div class="tbl-wrap">
<table>
<thead><tr><th>年份</th><th class="num">题号</th><th>音标</th><th>答案</th><th class="num">字母</th><th>句子原境</th><th>拼写特征</th></tr></thead>
<tbody>
${SPELL_ITEMS.map((it) => `<tr>
  <td class="num" style="color:var(--text-3)">${esc(PAPER_STATS.find((p) => p.id === it.p).label)}</td>
  <td class="num" style="color:var(--text-3)">${it.no}</td>
  <td><b style="font-family:var(--mono);font-size:13.4px">${esc(it.ipa)}</b></td>
  <td><b style="color:var(--accent)">${esc(it.word)}</b></td>
  <td class="num">${it.len}</td>
  <td class="wrap-cell" style="color:var(--text-3);font-size:12.6px">${esc(it.sent)}</td>
  <td style="white-space:normal">${it.feats.map((f) => `<span class="tag cat" style="margin-right:4px">${esc(f)}</span>`).join('')}</td>
</tr>`).join('')}
</tbody>
</table>
</div>
<div class="note warn" style="margin-top:14px">
  <b>这些不是难词，是最基础的词。</b>最短 ${SPELL_STATS.minLen} 个字母（cut / map / big）。
  所以音标题的失分<b>不是「不认识」，是「拼不对」</b>。
</div>
`, 'w-evidence')}

${section('解题与备考', `按易错点归成 ${SPELL_STATS.featureCount} 类`, '解题动作：看音标 → 定音节 → 拼字母 → 查形式', `
<div class="grid g2">
  <div class="card">
    <h3 style="margin-bottom:10px">解题四步</h3>
    <ul class="clean">
      <li><b>看音标定元音。</b>先确定重读元音是哪个字母组合（${SPELL_FEATURES.slice(0, 3).map((f) => esc(f.name)).join(' / ')} 是最常见的三类）。</li>
      <li><b>数音节。</b>${SPELL_STATS.avgLen} 个字母平均 1–2 个音节，音节数对不上就是拼错了。</li>
      <li><b>查辅音丛。</b>spring 的 spr、driver 的 dr、smell 的 sm——漏一个字母就零分。</li>
      <li><b>查形式。</b>空前有 a / an 还是复数？句子的时态要不要加 -s / -ed？<b>这一步最容易丢分。</b></li>
    </ul>
  </div>
  <div class="card">
    <h3 style="margin-bottom:10px">备考三步</h3>
    <ul class="clean">
      <li><b>不背整本词表。</b>按上面 ${SPELL_STATS.featureCount} 类特征分批练，先练词数最多的三类。</li>
      <li><b>听写而不是默看。</b>看着单词背是「认读」，听写才是「拼写」——考的是后者。</li>
      <li><b>错词进本子，隔日回抽。</b>当天对的题不算掌握，隔一天还能写对才算。</li>
    </ul>
  </div>
</div>
<div class="grid g3" style="margin-top:14px">
${SPELL_FEATURES.slice(0, 6).map((f) => `<div class="card" style="padding:15px 17px">
  <div style="display:flex;align-items:baseline;gap:8px;margin-bottom:8px">
    <b style="font-size:14px">${esc(f.name)}</b>
    <span style="font-size:12px;color:var(--text-3);margin-left:auto">${f.count} 词</span>
  </div>
  <div style="display:flex;flex-wrap:wrap;gap:5px">
    ${f.items.map((i) => `<span style="font-family:var(--mono);font-size:12.4px;background:var(--accent-soft);color:var(--accent);padding:2px 7px;border-radius:5px">${esc(i.word)}</span>`).join('')}
  </div>
</div>`).join('')}
</div>
`)}
`;
  return page('special.html', `单词专项 · ${SITE.short}`,
    `音标填词 ${SPELL_STATS.total} 词、听填 ${fmt(SEG_SCORE['听填'].avg)} 分：解题四步与备考三步。`, body);
}

/* ---------- ② 语法总览 ---------- */
function buildSpecialGrammar() {
  const part = SPECIAL_PARTS[1];
  const doubleN = GRAMMAR_DOUBLE.filter((g) => g.writeHits > 0).length;
  const body = `
${SPECIAL_CRUMB(part)}
${specialTabs('grammar')}
${grammarTabs('')}

${specialHead(
    '② 语法 · 两级入口',
    '语法：单选考「认」，汉译英考「写」',
    `同一批语法能力，在卷面上被考核两次：单选里选出来，汉译英里写出来。
     <b>${GRAMMAR_FAMS.length} 个语法族全部只出现在单项填空</b>，但 ${doubleN} 族在汉译英里被二次考核。`,
    segAside(
      '同一能力 · 两次考核',
      fmt(SEG_SCORE['单选'].avg + SEG_SCORE['汉译英'].avg),
      '分都落在语法能力上<br>一半靠选、一半靠写',
      [
        [fmt(SEG_SCORE['单选'].avg), '单选 · 只涂卡', `${GRAMMAR_FAMS.length} 族`],
        [fmt(SEG_SCORE['汉译英'].avg), '汉译英 · 要写出', `${SENT_ITEMS.length} 句`],
      ],
      `其中 <b style="color:var(--rose)">${doubleN}</b> 个族两处都考——既要会选又要会写`
    )
  )}

<div class="note risk">
  <b>${GRAMMAR_FAMS.length} 个语法族全部只出现在单项填空里，产出分为 0。</b>
  但这不等于语法只在单选考 ${fmt(SEG_SCORE['单选'].avg)} 分——它换了名字出现在汉译英和文段表达里。
  <b>会选不等于会写，这是两个动作。</b>
</div>

<section class="section" style="margin-top:30px">
  <div class="section-head"><div class="section-head-left">
    <span class="kicker">两次考核</span>
    <h2>哪些族只考「认」，哪些要「写」</h2>
    <span class="sub">单选命中 ${N_PAPERS} 套全中的族，按年均分排序</span>
  </div></div>
  <div class="tbl-wrap">
  <table>
  <thead><tr>
    <th>语法族</th><th class="num">年均分</th>
    ${YEARS.map((y) => `<th class="num">${y}</th>`).join('')}
    <th>单选命中</th><th class="num">汉译英出现</th><th>判定</th>
  </tr></thead>
  <tbody>
  ${GRAMMAR_DOUBLE.map((g) => `<tr>
    <td><b>${esc(g.name)}</b></td>
    <td class="num cell-hi">${fmt(g.avgPerYear)}</td>
    ${g.per.map((v) => `<td class="num" style="color:${v > 0 ? 'var(--text)' : 'var(--text-3)'}">${v > 0 ? fmt(v) : '—'}</td>`).join('')}
    <td><span class="yr ${g.hit === N_PAPERS ? 'hit' : ''}">${g.hit}/${N_PAPERS}</span></td>
    <td class="num" style="font-weight:${g.writeHits ? 700 : 400};color:${g.writeHits ? 'var(--rose)' : 'var(--text-3)'}">${g.writeHits || '—'}</td>
    <td><span class="tag ${g.level === 'stable' ? 'easy' : g.level === 'variable' ? 'mid' : 'rare'}">${PROP_LEVEL_NAME[g.level]}</span></td>
  </tr>`).join('')}
  </tbody>
  </table>
  </div>
  <div class="note info" style="margin-top:14px">
    <b>${doubleN} 个族是「双重考核」</b>：${GRAMMAR_DOUBLE.filter((g) => g.writeHits > 0).map((g) => `${esc(g.name)}（单选 ${g.hit}/${N_PAPERS} + 汉译英 ${g.writeHits} 句）`).join('、')}。
    这几族既要会选又要会写，<b>优先级高于只在单选出现的族</b>。
  </div>
</section>

<section class="section" style="margin-top:26px">
  <div class="section-head"><div class="section-head-left">
    <span class="kicker">两种练法</span>
    <h2>「认」和「写」分开练</h2>
    <span class="sub">先练「写」的那一侧——会写自然也会选，反过来不成立</span>
  </div></div>
  <div class="part-grid">
    <div class="part-card p-grammar">
      <div class="part-head"><span class="part-n">2·A</span><span class="part-title">单选语法族</span><span class="part-score">${fmt(SEG_SCORE['单选'].avg)} 分</span></div>
      <p class="part-how">${GRAMMAR_FAMS.length} 个族各考几题、考点是什么、哪 ${GRAMMAR_FAMS.filter((g) => g.level === 'stable').length} 个年年考。
        这一页回答「单选到底考什么」，以及每族该练哪个动作。</p>
      <div class="part-links">
        <a class="part-link" href="special-grammar-fam.html">
          <span>${GRAMMAR_FAMS.length} 族 · ${N_PAPERS} 套逐题</span>
          <small>${PROP_LEVEL_NAME.stable} ${GRAMMAR_FAMS.filter((g) => g.level === 'stable').length} / 轮换 ${GRAMMAR_FAMS.filter((g) => g.level !== 'stable').length}</small>
          <span class="pl-go">进入 →</span>
        </a>
        <a class="part-link" href="practice-grammar.html">
          <span>语法复习卷 ${GRAM100_STATS.total} 题 · 每题带解析</span>
          <small>按 ${GRAM100_STATS.famCount} 类练 · 4 选项</small>
          <span class="pl-go">去做 →</span>
        </a>
      </div>
    </div>
    <div class="part-card p-grammar">
      <div class="part-head"><span class="part-n">2·B</span><span class="part-title">汉译英</span><span class="part-score">${fmt(SEG_SCORE['汉译英'].avg)} 分</span></div>
      <p class="part-how">${SENT_ITEMS.length} 句逐句拆解：提示词是什么、要求哪个语法动作、参考答案怎么写。
        这一页回答「语法被写出来时长什么样」，以及固定搭配为什么是主战场。</p>
      <div class="part-links">
        <a class="part-link" href="special-grammar-sent.html">
          <span>${SENT_ITEMS.length} 句 · ${SENT_GROUPS.length} 类动作</span>
          <small>固定搭配 ${SENT_GROUPS.find((g) => g.id === 'colloc')?.count || 0} 句最多</small>
          <span class="pl-go">进入 →</span>
        </a>
      </div>
    </div>
  </div>
</section>

${section('解题与备考', '两条总原则，两级页面各自展开', '先分清动作，再分页练', `
<div class="grid g2">
  <div class="card">
    <h3 style="margin-bottom:10px">解题：先判断是「认」还是「写」</h3>
    <ul class="clean">
      <li><b>单选题问自己：能不能只靠排除？</b>能排除出来的，说明你「认」得，但未必「写」得出。</li>
      <li><b>汉译英题问自己：提示词给了什么骨架？</b>提示词是 <code style="font-family:var(--mono);font-size:12.4px">there be</code> 就不要换句型。</li>
      <li><b>两处都错的族才是真弱项。</b>单选对、汉译英错 = 会选不会写，这是${fmt(SEG_SCORE['汉译英'].avg)} 分丢分的主要形态。</li>
    </ul>
  </div>
  <div class="card">
    <h3 style="margin-bottom:10px">备考：两条腿一起走</h3>
    <ul class="clean">
      <li><b>单选侧按族刷。</b>先练${PROP_LEVEL_NAME.stable}的 ${GRAMMAR_FAMS.filter((g) => g.level === 'stable').length} 族，它们 ${N_PAPERS} 套全中。</li>
      <li><b>写侧按句改。</b>拿一个基础句改成三单 / 过去 / 否定 / 疑问，一次覆盖四族。</li>
      <li><b>双重考核族优先。</b>${GRAMMAR_DOUBLE.filter((g) => g.writeHits > 0).map((g) => esc(g.name)).join(' / ')} 两处都考，投入回报最高。</li>
    </ul>
  </div>
</div>
`)}
`;
  return page('special.html', `语法专项 · ${SITE.short}`,
    `语法分两级：单选 ${GRAMMAR_FAMS.length} 族与汉译英 ${SENT_ITEMS.length} 句，同一能力的两次考核。`, body);
}

/* ---------- 2·A 单选语法族 ---------- */
function buildSpecialGrammarFam() {
  const part = SPECIAL_PARTS[1];
  const sub = GRAMMAR_SUBS[0];
  const famNote = (id) => FAM_MAP.find((f) => f.id === id)?.note || '';
  const famTopics = (id) => FAM_MAP.find((f) => f.id === id)?.qs || [];

  const body = `
${SPECIAL_CRUMB(part, sub)}
${specialTabs('grammar')}
${grammarTabs('fam')}

${specialHead(
    '2·A 单选语法族',
    `${GRAMMAR_FAMS.length} 个族的考点`,
    `单选 ${fmt(SEG_SCORE['单选'].avg)} 分、每年 ${PAPER_STATS[0].segN['单选'] || 10} 题。
     下面按「年均分 × 命中年数」排，每族给出考点原文，<b>不按语法书章节排</b>——按卷面实际考法排。`,
    segAside(
      '族的分档',
      `${GRAMMAR_FAMS.length}`,
      '个语法族<br>全部只出现在单选',
      [
        [`${GRAMMAR_FAMS.filter((g) => g.level === 'stable').length}`, PROP_LEVEL_NAME.stable, `${N_PAPERS}/${N_PAPERS} 年`],
        [`${GRAMMAR_FAMS.filter((g) => g.level === 'variable').length}`, PROP_LEVEL_NAME.variable, '多数年'],
        [`${GRAMMAR_FAMS.filter((g) => g.level === 'sporadic').length}`, PROP_LEVEL_NAME.sporadic, '个别年'],
      ],
      '前两档要练到会用，第三档认识即可'
    )
  )}

<div class="note warn">
  <b>${PROP_LEVEL_NAME.stable}的 ${GRAMMAR_FAMS.filter((g) => g.level === 'stable').length} 族是骨架，其余 ${GRAMMAR_FAMS.filter((g) => g.level !== 'stable').length} 族是轮换。</b>
  轮换项不要当必考背——${N_PAPERS} 套样本里它们最多出现 2 次。
</div>

${section('各族考点', `${GRAMMAR_FAMS.length} 族 · 每年考几题`, '每族列出卷面实际考过的考点', `
<div class="grid g2">
${GRAMMAR_FAMS.map((g) => {
  const qs = famTopics(g.id);
  return `<div class="fam">
  <div class="fam-head">
    <span class="fam-name">${esc(g.name)}</span>
    <span class="fam-score">年均 ${fmt(g.avgPerYear)} 分</span>
  </div>
  <div class="fam-meta">
    <span class="tag ${g.level === 'stable' ? 'easy' : g.level === 'variable' ? 'mid' : 'rare'}">${PROP_LEVEL_NAME[g.level]}</span>
    <span>${g.hit}/${N_PAPERS} 套命中</span>
  </div>
  <div class="fam-note">${esc(famNote(g.id))}</div>
  <div class="fam-years">
    ${g.per.map((v, i) => `<span class="yr ${v > 0 ? 'hit' : ''}" title="${YEARS[i]}">${YEARS[i].slice(2)} ${v > 0 ? v + ' 题' : '—'}</span>`).join('')}
  </div>
  <div style="margin-top:10px;padding-top:9px;border-top:1px solid var(--border);font-size:12.2px;color:var(--text-3);line-height:1.65">
    <b style="color:var(--text-2)">卷面考点：</b>${qs.map((q) => esc(q.topic)).join(' · ')}
  </div>
</div>`;
}).join('')}
</div>
`)}

${section('解题与备考', '先分「形式题」和「语境题」', '两种错的修法不一样', `
<div class="grid g2">
  <div class="card">
    <h3 style="margin-bottom:10px">解题动作</h3>
    <ul class="clean">
      <li><b>先定考什么。</b>看选项差异：四个选项是同一个词的不同形式 → 考形式；是四个不同词 → 考语境。</li>
      <li><b>形式题查三处。</b>主语单复数、时间状语、空前助动词——这三处决定动词形式。</li>
      <li><b>语境题回句意。</b>把选项逐个代进句子读一遍，读不通的直接排除，不靠「感觉」。</li>
      <li><b>标出线索词。</b>在题干上圈出决定答案的那个词（时间词 / 主语 / 提示词），圈不出来就是猜的。</li>
    </ul>
  </div>
  <div class="card">
    <h3 style="margin-bottom:10px">备考动作</h3>
    <ul class="clean">
      <li><b>按族练，不按题号练。</b>换卷时单选可能从第 1 题重新编号，背「第 13 题考代词」会失手。</li>
      <li><b>先练${PROP_LEVEL_NAME.stable}的 ${GRAMMAR_FAMS.filter((g) => g.level === 'stable').length} 族。</b>它们四年全中，年均分也最高。</li>
      <li><b>双重考核族优先。</b>${GRAMMAR_DOUBLE.filter((g) => g.writeHits > 0).map((g) => esc(g.name)).join(' / ')} 在汉译英里还要写一遍。</li>
      <li><b>错题只记「错在哪一处」。</b>是形式选错还是语境读错——两类错的修法完全不同。</li>
    </ul>
  </div>
</div>
`)}
`;
  return page('special.html', `单选语法族 · ${SITE.short}`,
    `${GRAMMAR_FAMS.length} 个语法族：各族考点、形式题与语境题的解法。`, body);
}

/* ---------- 2·B 汉译英 ---------- */
function buildSpecialGrammarSent() {
  const part = SPECIAL_PARTS[1];
  const sub = GRAMMAR_SUBS[1];
  const collocN = SENT_GROUPS.find((g) => g.id === 'colloc')?.count || 0;
  const maxGroup = Math.max(...SENT_GROUPS.map((g) => g.count));

  const body = `
${SPECIAL_CRUMB(part, sub)}
${specialTabs('grammar')}
${grammarTabs('sent')}

${specialHead(
    '2·B 汉译英',
    `${SENT_ITEMS.length} 句：语法真正被「写」出来的地方`,
    `汉译英 ${fmt(SEG_SCORE['汉译英'].avg)} 分、每年 ${PAPER_STATS[0].segN['汉译英'] || 3} 句。
     每句都标了提示词和实际要求的语法动作——<b>提示词就是骨架，不要自己换说法</b>。`,
    segAside(
      '动作分布',
      SENT_ITEMS.length,
      '句汉译英<br>每句 1–2 个语法动作',
      SENT_GROUPS.map((g) => [g.count, esc(g.label), `${g.count} 句`]),
      `固定搭配 ${collocN} 句最多——它最容易补`
    )
  )}

<div class="note warn">
  <b>固定搭配 ${collocN} 句，比任何单一语法规则都多。</b>
  汉译英的主战场不是「语法规则」，是<b>短语能不能直接写出来</b>。
</div>

${section('真题练手', `${SENT_ITEMS.length} 句：中文 → 英文`, '先自己做，再对参考答案', `
<div class="tbl-wrap">
<table>
<thead><tr><th>年份</th><th class="num">题号</th><th>中文原句</th><th>提示词</th><th>语法动作</th><th>参考答案</th></tr></thead>
<tbody>
${SENT_ITEMS.map((it) => `<tr>
  <td style="color:var(--text-3);font-size:12.4px">${esc(PAPER_STATS.find((p) => p.id === it.p).label)}</td>
  <td class="num" style="color:var(--text-3)">${it.no}</td>
  <td class="wrap-cell"><b>${esc(it.zh)}</b></td>
  <td class="wrap-cell" style="font-family:var(--mono);font-size:12.4px;color:var(--text-3)">${esc(it.hint)}</td>
  <td style="white-space:normal">${it.acts.map((a) => `<span class="tag write" style="margin-right:4px;margin-bottom:3px">${esc(a)}</span>`).join('')}</td>
  <td class="wrap-cell" style="font-size:12.6px;color:var(--ok)">${esc(it.ans)}</td>
</tr>`).join('')}
</tbody>
</table>
</div>
`, 'g-sent')}

${section('动作频次', `${SENT_GROUPS.length} 类动作，固定搭配最多`, '一句可能同时考两个动作，所以频次合计大于句数', `
<div class="card">
  ${SENT_GROUPS.map((g) => distBar(g.label, g.count, maxGroup, ' 句')).join('')}
</div>
<div class="note info" style="margin-top:14px">
  <b>按这个顺序练：</b>${SENT_GROUPS.map((g) => `${esc(g.label)}（${g.count}）`).join(' > ')}。
  固定搭配占比最高，也最容易补——它是「背了就会」的那一类。
</div>
`)}

${section('解题与备考', '解题动作：先定句型，再套词，最后查一致性', '不刷语法题册，只做「一句多改」', `
<div class="grid g2">
  <div class="card">
    <h3 style="margin-bottom:10px">汉译英解题三步</h3>
    <ul class="clean">
      <li><b>看提示词定句型。</b>提示词就是骨架：给 <code style="font-family:var(--mono);font-size:12.4px">be good at</code> 就用 be good at，给 <code style="font-family:var(--mono);font-size:12.4px">there be</code> 就用 there be——不要自己换说法。</li>
      <li><b>套词后查主谓一致。</b>主语是单数还是复数？${GRAMMAR_DOUBLE.find((g) => g.id === 'f-agree')?.writeHits || 3} 句汉译英都在考这个。</li>
      <li><b>最后查时态与标点。</b>句末有没有句号？中文的「正在」= 现在进行时，别写成一般现在时。</li>
    </ul>
  </div>
  <div class="card">
    <h3 style="margin-bottom:10px">备考：一句多改</h3>
    <p style="font-size:13.2px;color:var(--text-2);line-height:1.75">
      拿一个基础句，改成四种形式——<b>三单 / 过去 / 否定 / 疑问</b>。<br><br>
      <code style="font-family:var(--mono);font-size:12.4px;background:var(--bg-3);padding:2px 6px;border-radius:4px">She is waiting for the bus.</code><br>
      → <code style="font-family:var(--mono);font-size:12.4px">He waits for the bus.</code>（三单）<br>
      → <code style="font-family:var(--mono);font-size:12.4px">She waited for the bus.</code>（过去）<br>
      → <code style="font-family:var(--mono);font-size:12.4px">She isn't waiting for the bus.</code>（否定）<br>
      → <code style="font-family:var(--mono);font-size:12.4px">Is she waiting for the bus?</code>（疑问）
    </p>
    <p style="font-size:12.8px;color:var(--text-3);margin-top:10px;line-height:1.7">
      <b>为什么有效：</b>一次操练覆盖时态、主谓一致、否定句、疑问句四族——
      正好是单选占比最高的四族，而且是在「写」的场景下练。
    </p>
  </div>
</div>
`)}
`;
  return page('special.html', `汉译英专项 · ${SITE.short}`,
    `${SENT_ITEMS.length} 句汉译英：解题三步、一句多改练法，以及固定搭配为何是主战场。`, body);
}

/* ---------- ③ 阅读 ---------- */
function buildSpecialRead() {
  // 三篇的备考卡：颜色与结论都由 READ_BY_PASSAGE 派生。
  // 读法由「体裁」决定，不是由字母决定。体裁判定依据四套卷原文（逐份读过开头与结构）：
  //   A 海报/表格/信息栏（posters / Breakfast around the world / camp 介绍 / 活动匹配）
  //   B 记叙文（Nancy & Mary、Sarah 的邀请函、Emma 家、Apple Day）
  //   C 说明文/议论文（打哈欠传染、跑步感受、健康体重、秘密）
  // 第六大题的简答篇不在这里——卷面不标字母，单独在「简答」一节讲。
  const PASSAGE_META = {
    A: {
      color: 'ok', line: 'var(--ok)', goal: '必须全对',
      genre: '海报 / 表格 / 信息栏',
      how: '扫读定位——带着题干回原文找',
      read: 'A 篇几乎全是基础题，不需要通读。逐个题干定位即可。',
      why: '信息是分块列出来的，没有句子之间的逻辑要跟，所以「找」比「读」快。',
    },
    B: {
      color: 'mid', line: 'var(--accent)', goal: '错 1 题以内',
      genre: '记叙文（故事）',
      how: '顺序读——记叙文靠情节推进',
      read: 'B 篇一半以上是中档，先理清人物与事件顺序，再做题。',
      why: '题目常问「为什么这么做」，答案藏在情节先后里，跳读会丢掉因果。',
    },
    C: {
      color: 'hard', line: 'var(--rose)', goal: '允许错 1 题',
      genre: '说明文 / 议论文',
      how: '先通读再做题——说明文不给结构就做不了题',
      read: 'C 篇全部中档，必须通读抓结构；跳读会全线失分。',
      why: '主旨、推断、词义三类题合计占 69%，都要靠段落之间的关系，单句定位找不到。',
    },
  };
  const passageCards = READ_BY_PASSAGE.map((g) => {
    const m = PASSAGE_META[g.key];
    const tags = g.famList.map((f) => `<span class="tag cat" style="margin-right:4px">${esc(f.name)} ${f.pct}%</span>`).join('');
    return `<div class="card" style="border-left:3px solid ${m.line}">
    <div style="display:flex;align-items:baseline;gap:8px;margin-bottom:4px">
      <h3 style="margin:0;font-size:17px">${esc(g.title)}</h3>
      <span style="font-size:12px;color:var(--text-3);margin-left:auto">每年 ${g.perPaper} 题 · ${fmt(g.scorePerYear)} 分</span>
    </div>
    <div style="font-size:12.4px;color:${m.line};font-weight:650;margin-bottom:7px">${esc(m.genre)}</div>
    <div style="font-size:12.6px;color:var(--text-2);line-height:1.8;margin-bottom:9px">${tags}</div>
    <div style="font-size:12.8px;color:var(--text-2);line-height:1.75;padding:9px 11px;background:var(--surface-2);border-radius:8px">
      <b style="color:var(--text)">中档及以上 ${g.midPct}%</b>${g.hardPct ? ` · 较难 ${g.hardPct}%` : ''}<br>${m.read}
    </div>
    <div style="margin-top:9px;font-size:12.7px;color:var(--text-2);line-height:1.65">
      <b style="color:${m.line}">${esc(m.goal)}</b> · ${esc(m.how)}
    </div>
    <div style="margin-top:7px;font-size:12.3px;color:var(--text-3);line-height:1.6">${m.why}</div>
  </div>`;
  }).join('');


  const part = SPECIAL_PARTS[2];
  const selTotal = READ_STATS.selFams.reduce((a, f) => a + f.count, 0);
  const body = `
${SPECIAL_CRUMB(part)}
${specialTabs('read')}

${specialHead(
    '③ 阅读',
    '阅读：一半是细节题，先练「找」不练「猜」',
    `阅读 ${fmt(READ_STATS.totalScore)} 分 = 选择 ${fmt(READ_STATS.selScore)} + 简答 ${fmt(READ_STATS.ansScore)}。
     细节定位占选择题的 ${READ_STATS.selFams[0].pct}%——<b>这类题不需要技巧，需要「回原文划对应句」这个动作</b>。`,
    segAside(
      '阅读构成',
      fmt(READ_STATS.totalScore),
      '分阅读<br>选择 ' + fmt(READ_STATS.selScore) + ' + 简答 ' + fmt(READ_STATS.ansScore),
      [
        [fmt(READ_STATS.selScore), '选择 · 年均分', `${READ_STATS.selCount} 题/年`],
        [fmt(READ_STATS.ansScore), '简答 · 年均分', `${READ_STATS.ansCount} 题/年`],
      ],
      `${READ_STATS.selFams.length} 种题型，细节定位占 ${READ_STATS.selFams[0].pct}%`
    )
  )}

${section('题型分布', `阅读选择 ${selTotal} 题怎么分`, '四年合计，按题量排', `
<div class="grid g2">
  <div class="card">
    <h3 style="margin-bottom:12px">阅读选择题型分布（四年 ${selTotal} 题）</h3>
    ${READ_STATS.selFams.map((f) => distBar(f.name, f.count, READ_STATS.selFams[0].count, ' 题')).join('')}
  </div>
  <div class="card">
    <h3 style="margin-bottom:12px">阅读简答：${READ_STATS.ansCount} 题 ${fmt(READ_STATS.ansScore)} 分</h3>
    <div style="font-size:13.4px;color:var(--text-2);line-height:1.9">
      <div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--border)">
        <span><b>前三题：检索</b>（问什么答什么）</span><span style="font-weight:700;color:var(--accent)">${READ_ANS_TYPES.retrievePerPaper} 题 / ${fmt(READ_ANS_TYPES.retrieveScore)} 分</span>
      </div>
      <div style="display:flex;justify-content:space-between;padding:6px 0">
        <span><b>末题：概括或开放</b>（全文/看法）</span><span style="font-weight:700;color:var(--rose)">${READ_ANS_TYPES.openPerPaper} 题 / ${fmt(READ_ANS_TYPES.openScore)} 分</span>
      </div>
    </div>
    <div class="note" style="margin-top:14px;font-size:12.8px">
      <b>末题四年分别是</b>：蚂蚁教我们什么 / 末段作者想说什么 / 全文主要讲什么 / 是否想尝试观鸟及理由。
      <b>永远考「概括」，不考「找」。</b>
    </div>
  </div>
</div>
<div class="note info" style="margin-top:16px">
  <b>细节题占 ${READ_STATS.selFams[0].pct}%，是阅读选择的一半。</b>
  这类题不需要技巧，需要「回原文找」这个动作——<b>每道题在原文划出对应句</b>，划不出来就是靠猜。
</div>
`, 'r-evidence')}




${section('按篇章备考', `A / B / C 三篇，三种读法`, '每篇考什么、怎么读，都由四套卷的实际分布与原文体裁决定', `
<div class="grid g3" style="gap:14px">
${passageCards}
</div>
<style>
/* 网格里的卡片不该互相顶开：全局 .card+.card{margin-top:14px} 是给竖排用的，
   放进网格会让第 2–3 张卡比第 1 张低 14px，一行卡片参差不齐。 */
#r-passage .card+.card{margin-top:0}
</style>
<div class="note info" style="margin-top:16px">
  <b>三篇的读法完全不同，不能用同一套流程：</b>
  A 篇<b>扫读定位</b>（带着题干回原文找），B 篇<b>顺序读</b>（记叙文靠情节推进），
  C 篇<b>先通读再做题</b>（说明文不给结构就做不了题）。
  <b>把顺序搞反，等于在 C 篇上浪费了 A 篇的时间。</b>
</div>
`, 'r-passage')}

${section('解题与备考', '按题型给动作，不背「阅读技巧」', '五种题型，五种动作', `
<div class="tbl-wrap">
<table>
<thead><tr><th>题型</th><th class="num">占比</th><th>解题动作</th><th>常见错因</th></tr></thead>
<tbody>
${READ_STATS.selFams.map((f) => {
  const act = {
    'f-read-detail': ['回原文划出对应句，在题号旁标段落号', '凭印象选；同义替换没认出来'],
    'f-read-main': ['看首段末句 + 各段首句 + 末段；先用排除法去掉「太窄」和「太宽」', '选了只讲某一段的选项'],
    'f-read-infer': ['推断的答案一定能在原文找到支撑，找不到支撑的选项直接排除', '选了「看似合理但文中没说」的'],
    'f-read-match': ['先看题干里的关键词，再回各段找同义改写；匹配题不要逐句读', '把「相关」当成「匹配」'],
    'f-read-word': ['看划线词前后一句：同义复现 / 反义对比 / 举例说明', '凭「背过的意思」直选，不看上下文'],
  }[f.id] || ['回原文定位', '凭感觉选'];
  return `<tr>
  <td><b>${esc(f.name.replace('阅读·', ''))}</b></td><td class="num">${f.pct}%</td>
  <td class="wrap-cell">${act[0]}</td>
  <td class="wrap-cell">${act[1]}</td>
</tr>`;
}).join('')}
</tbody>
</table>
</div>
<div class="grid g2" style="margin-top:16px">
  <div class="card">
    <h3 style="margin-bottom:10px">简答三查</h3>
    <ul class="clean">
      <li><b>查问什么。</b>问 Why 不要答 What，问 When 不要答 Where。</li>
      <li><b>查人称时态。</b>问句是 he，答案不能照抄原文的 I；问句过去时，答案跟着过去时。</li>
      <li><b>查是否抄多了。</b>原文一整句里只要那个短语，就只写那个短语。</li>
    </ul>
    <div class="note" style="margin-top:12px;font-size:12.6px">
      <b>答短语还是完整句？</b>官方答案两种都有：<code style="font-family:var(--mono)">Tiger sharks.</code> 是短语，
      也有整套给完整句的。<b>别硬凑完整句</b>——宁可短而准，不要长而错。
    </div>
  </div>
  <div class="card">
    <h3 style="margin-bottom:10px">末题两句话模板</h3>
    <p style="font-size:13.2px;color:var(--text-2);line-height:1.75">
      <b>概括型</b>（全文讲什么）：<br>
      <code style="font-family:var(--mono);font-size:12.4px">The passage is about ______.</code><br><br>
      <b>开放型</b>（你想不想试）：<br>
      <code style="font-family:var(--mono);font-size:12.4px">Yes. Because ______.</code><br><br>
      <b>关键：</b>表态明确 + 理由具体。参考答案给的就是 <code style="font-family:var(--mono);font-size:12.4px">Yes. Because it is interesting.</code>——两句就是满分。
    </p>
  </div>
</div>
`, 'r-how')}
`;
  return page('special.html', `阅读专项 · ${SITE.short}`,
    `阅读 ${fmt(READ_STATS.totalScore)} 分：${READ_STATS.selFams.length} 种题型占比、简答检索与概括，以及每种题的解题动作。`, body);
}

/* ---------- ④ 写作 ---------- */
function buildSpecialWrite() {
  const part = SPECIAL_PARTS[3];
  const body = `
${SPECIAL_CRUMB(part)}
${specialTabs('write')}

${specialHead(
    '④ 写作',
    '写作：提示问题就是提纲，照抄题目结构',
    `文段表达 ${fmt(WRITE_STATS.score)} 分、≥${WRITE_STATS.wordMin} 词。
     ${WRITE_STATS.total} 套题都给了 ${WRITE_Q_RANGE.min}–${WRITE_Q_RANGE.max} 个提示问题——<b>每个问题写 1–2 句，${WRITE_STATS.wordMin} 词轻松够</b>。`,
    segAside(
      '文段表达',
      fmt(WRITE_STATS.score),
      '分<br>必做最后一题',
      [
        [WRITE_STATS.wordMin, '词数下限', '四套一致'],
        [`${WRITE_Q_RANGE.min}–${WRITE_Q_RANGE.max}`, '提示问题', '每题一个问题即一段'],
      ],
      '提示问题就是提纲，不需要另想结构'
    )
  )}

${section('题目怎么读', `${WRITE_STATS.total} 套：话题与提纲`, '提示问题 = 现成提纲', `
<div class="tbl-wrap">
<table>
<thead><tr><th>年份</th><th>话题</th><th>提示问题（= 提纲）</th><th>提示词</th><th class="num">提示问题数</th></tr></thead>
<tbody>
${WRITE_ITEMS.map((w) => `<tr>
  <td style="color:var(--text-3);font-size:12.4px">${esc(PAPER_STATS.find((p) => p.id === w.p).label)}</td>
  <td class="wrap-cell"><b>${esc(w.scene)}</b></td>
  <td class="wrap-cell" style="font-size:12.6px;color:var(--text-2)">${esc(w.questions)}</td>
  <td class="wrap-cell" style="font-family:var(--mono);font-size:12.2px;color:var(--text-3)">${esc(w.promptWords)}</td>
  <td class="num">${(w.questions || '').split('?').length - 1}</td>
</tr>`).join('')}
</tbody>
</table>
</div>
<div class="note warn" style="margin-top:14px">
  <b>${N_PAPERS} 套题都给了 ${WRITE_Q_RANGE.min}–${WRITE_Q_RANGE.max} 个提示问题，这就是现成的提纲。</b>
  每个问题写 1–2 句，${WRITE_STATS.wordMin} 词轻松够——不需要另想结构。
</div>
`, 'w-prompt')}

${section('解题与备考', '四步写完，最后一步决定分数', '内容分靠提纲，语言分靠检查', `
<div class="grid g2">
  <div class="card">
    <h3 style="margin-bottom:10px">解题四步</h3>
    <ul class="clean">
      <li><b>读提示问题，抄成提纲。</b>${WRITE_STATS.total} 套题都有 ${WRITE_Q_RANGE.min}–${WRITE_Q_RANGE.max} 个提示问题，一个问题是正文一段。</li>
      <li><b>每段写 1–2 句。</b>第一句回应问题，第二句给细节（原因/例子/感受）。</li>
      <li><b>套提示词。</b>题目给的提示词是「可以用的词」，不是必须全用——挑 2–3 个用得顺的。</li>
      <li><b>检查三件事。</b>动词形式（三单/过去）、名词单复数、句末标点。<b>这一步最容易丢分。</b></li>
    </ul>
  </div>
  <div class="card">
    <h3 style="margin-bottom:10px">备考三步</h3>
    <ul class="clean">
      <li><b>背「结构」不背句子。</b>话题每年换，但「提示问题 → 逐条回答」的结构不变。</li>
      <li><b>限时 10 分钟写 ${WRITE_STATS.wordMin} 词。</b>写作在卷面最后，时间通常被前面挤掉——必须练到 10 分钟内完成。</li>
      <li><b>写完必自查。</b>按上面「检查三件事」逐条过，养成习惯后每次能捡回 1–2 分。</li>
    </ul>
  </div>
</div>
<div class="note risk" style="margin-top:16px">
  <b>写作是前三项的合成：</b>单词（${fmt(SEG_SCORE['音标填词'].avg + SEG_SCORE['听填'].avg)} 分那部分）、语法形式（${fmt(SEG_SCORE['单选'].avg)} 分那部分）、
  阅读积累的句式。所以它排在最后——前面三项稳了，写作的 ${fmt(WRITE_STATS.score)} 分才拿得住。
</div>
`)}
`;
  return page('special.html', `写作专项 · ${SITE.short}`,
    `文段表达 ${fmt(WRITE_STATS.score)} 分：${WRITE_STATS.total} 套真题的提纲怎么读，以及四步写法与自查清单。`, body);
}


/* ============================ 占位页（分步建设中） ============================ */
// 导航先立起来，内容按步骤填。占位页明确写「这一步还没做」，不放无意义内容。
function placeholderPage(active, h1, lede, todo) {
  const body = `
<section class="hero" style="padding-bottom:10px">
  <div class="hero-stack">
    <div>
      <div class="hero-badge"><span class="dot-live"></span>分步建设中</div>
      <h1 style="font-size:clamp(26px,3.2vw,36px)">${esc(h1)}</h1>
      <p class="lede">${lede}</p>
    </div>
  </div>
</section>

<section class="section">
  <div class="section-head"><div class="section-head-left">
    <span class="kicker">待建内容</span>
    <h2>这一页要放什么</h2>
    <span class="sub">按规划逐项填，填完一项勾一项</span>
  </div></div>
  <ul class="clean">
    ${todo.map((t) => `<li>${t}</li>`).join('')}
  </ul>
  <div class="note warn" style="margin-top:18px">
    <b>当前状态：占位。</b>导航已经指向这里，但内容还没做。
    先立导航是为了让整体形态可见，不代表这些功能已完成。
  </div>
</section>`;
  return page(active, `${h1} · ${SITE.short}`, `${h1}（建设中）`, body);
}

function buildPlan() {
  // 页面结构（2026-11-26 用户要求）：按听说读写四维组织，落到每个题型一条动作。
  // 四维的数字全部来自 stats.mjs 的 DIM_STATS，页面不写常量。
  //
  // 覆盖范围（2026-11-26 用户要求「不需要听力」后再收窄）：
  //   「听」20 分与「说」0 分只交代分值去向，不给练法——
  //   听力没有配套音频（站内 0 个音频资源），写给学生的「怎么练听力」只能是空话；
  //   口语根本没考。本页只对「读」「写」两维给动作。
  //
  // 两个口径必须在页面上说明，否则读者会误读：
  //   ① 听力 20 分是真的、口语 0 分是真的，两者都不在本页建议范围内。
  //   ② 单选 10 分归入「读」——它是「读句子选词」，不是篇章阅读；
  //      「阅读 40 分」指的仍是阅读理解大题，与「读 60」不冲突。
  const PAGE_SKIP = { listen: '不在本页', speak: '不考' };
  const F = (id) => FAM_MAP.find((f) => f.id === id) || { avgPerYear: 0, hit: 0, name: '' };
  const D = (id) => dimById(id);

  // 维度构成表：每行一个板块，写清年均分、题数、难度、四套是否固定
  const dimTable = (dim) => `
<div class="tbl-wrap">
<table>
<thead><tr><th>题型</th><th class="num">年均分</th><th class="num">题/年</th><th>难度分布（分/年）</th><th>四套</th></tr></thead>
<tbody>
${dim.segBreakdown.map((s) => `<tr>
  <td><b>${esc(s.name)}</b></td>
  <td class="num cell-hi">${fmt(s.avg)}</td>
  <td class="num">${fmt(s.perYearN)}</td>
  <td class="wrap-cell" style="color:var(--text-2);font-size:12.6px">${DIFF_ORDER.filter((k) => s.diff[k]).map((k) => `${DIFF_NAME[k]} ${fmt(s.diff[k])}`).join(' · ') || '—'}</td>
  <td>${s.fixed ? '<span class="tag easy">固定</span>' : '<span class="tag often">有浮动</span>'}</td>
</tr>`).join('')}
<tr style="background:var(--bg-3)">
  <td><b>合计</b></td>
  <td class="num"><b>${fmt(dim.avg)}</b></td>
  <td class="num"><b>${fmt(dim.qPerYear)}</b></td>
  <td class="wrap-cell" style="color:var(--text-3);font-size:12.4px">${DIFF_ORDER.filter((k) => dim.diff[k]).map((k) => `${DIFF_NAME[k]} ${fmt(dim.diff[k])}`).join(' · ')}</td>
  <td>${dim.fixed ? '<span class="tag easy">固定</span>' : '<span class="tag often">有浮动</span>'}</td>
</tr>
</tbody>
</table>
</div>`;

  // 题型动作卡：依据 / 怎么做 / 别这么做
  const actCard = (title, meta, basis, todo, dont) => `
<div class="card">
  <h3 style="margin-bottom:7px">${esc(title)}</h3>
  <div class="meta" style="font-size:12.3px;color:var(--text-3);font-variant-numeric:tabular-nums;padding-bottom:9px;border-bottom:1px solid var(--border);margin-bottom:10px">${esc(meta)}</div>
  <p style="margin-bottom:8px;font-size:13.3px;color:var(--text-2);line-height:1.72"><b style="color:var(--text-3);font-size:12px">依据</b><br>${basis}</p>
  <p style="margin-bottom:8px;font-size:13.3px;color:var(--text-2);line-height:1.72"><b style="color:var(--ok);font-size:12px">怎么做</b><br>${todo}</p>
  <p style="font-size:13.3px;color:var(--text-2);line-height:1.72"><b style="color:var(--rose);font-size:12px">别这么做</b><br>${dont}</p>
</div>`;

  const listen = D('listen');
  const speak = D('speak');
  const read = D('read');
  const write = D('write');

  // 排序不是按分值排，是按「形式错的空间」排——这是英语和数学最大的不同。
  // 数学靠「算得对不对」，英语靠「写得规不规范」；后者能在短期靠定向操练补上。
  const PRIO = [
    {
      rank: '第一优先', title: '音标拼写', score: SEG_SCORE['音标填词'].avg,
      why: `${SPELL_STATS.total} 个词、平均 ${SPELL_STATS.avgLen} 字母、最短 ${SPELL_STATS.minLen} 个——全是课本最基础的词。`,
      do: '按 16 类拼写特征分批听写，先练词数最多的三类。',
      dont: '不要背整本词表。音标题不考难词，背难词对这道题零收益。',
      basis: '题型固定、范围明确（课本词表）、不依赖理解能力——4 分里最容易拿满的一项。',
    },
    {
      rank: '第二优先', title: '固定搭配', score: 5,
      why: `${SENT_ITEMS.length} 句汉译英里，固定搭配出现 ${SENT_GROUPS.find((g) => g.id === 'colloc')?.count || 5} 句，比任何单一语法规则都多。`,
      do: '把 be good at / be good for / get ready for / wait for / have a break 五个短语练到能直接写出来。',
      dont: '不要先啃语法体系。汉译英丢分多是「短语写不出来」，不是「规则不知道」。',
      basis: '背了就能用，不需要推理——全卷性价比最高的投入。',
    },
    {
      rank: '第三优先', title: '时态与主谓一致', score: +(SEG_SCORE['单选'].avg + SEG_SCORE['汉译英'].avg).toFixed(1),
      why: `两个族都是单选 ${N_PAPERS}/${N_PAPERS} 年考、汉译英里各出现 3 句，是仅有的「双重考核」族。`,
      do: '一句多改：把 She is waiting for the bus. 改成三单 / 过去 / 否定 / 疑问四种。',
      dont: '不要只做单选题。单选考「认」，汉译英考「写」，会选不等于会写。',
      basis: '单选 10 分 + 汉译英 6 分，两处共 16 分，是「双重考核」里分值最高的一对。',
    },
    {
      rank: '第四优先', title: '阅读细节题', score: +F('f-read-detail').avgPerYear.toFixed(1),
      why: `细节定位占阅读选择的 ${READ_STATS.selFams[0].pct}%，是最大的一块，且一半是中档。`,
      do: '每道细节题在原文划出对应句，划不出来就标「靠猜」。',
      dont: '不要先练技巧。细节题不需要技巧，需要「回原文找」这个动作。',
      basis: '这类题的失分几乎全是「凭印象选」，不是「读不懂」。',
    },
    {
      rank: '第五优先', title: 'C 篇与末题', score: +F('f-read-open').avgPerYear.toFixed(1),
      why: `C 篇全部是中档（${READ_BY_PASSAGE[2].midPct}%），简答末题年均 ${READ_ANS_TYPES.openPerPaper} 题。`,
      do: 'C 篇先通读抓结构再做题；末题用两句话模板（概括型 / 开放型）。',
      dont: '不要用做 A 篇的办法做 C 篇。三篇读法不同，顺序搞反等于白花时间。',
      basis: '这是全卷最难的部分，目标不是全对，是「不漏大类」。',
    },
  ];

  const body = `
<section class="hero" style="padding-bottom:10px">
  <div class="hero-stack">
    <div>
      <div class="hero-badge"><span class="dot-live"></span>读 ${fmt(read.avg)} 分 + 写 ${fmt(write.avg)} 分 · 每个题型一条动作</div>
      <h1 style="font-size:clamp(26px,3.2vw,36px)">备考建议</h1>
      <p class="lede">
        按题型给动作，每条都落到一个能重复练的操作上，不是「多读多写」。
        英语丢分不是「算错」，是「写错」——这也是为什么 ${fmt(write.avg)} 分的「写」单独一维。
      </p>
    </div>
  </div>
</section>

${section('四维分值', `全卷 ${ALL_TOTAL} 分怎么分`, '四套卷的板块构成完全一致，所以四维分值也固定', `
<div class="tbl-wrap">
<table>
<thead><tr><th>维度</th><th class="num">年均分</th><th>由哪些题型组成</th><th>本页</th></tr></thead>
<tbody>
${DIM_STATS.map((d) => `<tr>
  <td><b style="font-size:15px">${esc(d.name)}</b></td>
  <td class="num cell-hi" style="font-size:15px">${fmt(d.avg)}</td>
  <td class="wrap-cell" style="color:var(--text-2);font-size:12.8px">${
    d.segBreakdown.length === 0
      ? `<b>卷面没有口语题</b>——四套卷检索「口语 / 朗读 / 人机 / 口头」全部 0 命中，是纯笔试`
      : d.segBreakdown.map((s) => `${esc(s.name)} ${fmt(s.avg)}`).join(' + ')
  }</td>
  <td style="white-space:nowrap">${
    PAGE_SKIP[d.id]
      ? `<span class="tag rare">${esc(PAGE_SKIP[d.id])}</span>`
      : d.id === 'speak' ? '<span class="tag rare">不考</span>' : '<span class="tag easy">有建议</span>'
  }</td>
</tr>`).join('')}
<tr style="background:var(--bg-3)">
  <td><b>合计</b></td><td class="num"><b>${fmt(DIM_STATS.reduce((a, d) => a + d.avg, 0))}</b></td>
  <td class="wrap-cell" style="color:var(--text-3);font-size:12.4px">四维合计恒等于全卷分；四套卷板块构成一致，所以四维分值也固定</td>
  <td></td>
</tr>
</tbody>
</table>
</div>
<div class="note info" style="margin-top:14px">
  <b>两个口径先说清，不然会误读：</b>
  ① <b>「听」${fmt(listen.avg)} 分</b> 和 <b>「说」0 分</b> 都不给建议。听力的分数是真的，但四套卷没有配套音频，
  没法自己练；口语根本没考。这两块只交代分值去向，<b>不写练法</b>。
  ② <b>单选 ${fmt(SEG_SCORE['单选'].avg)} 分归入「读」</b>，因为它是「读句子选词」。这里说的「读 ${fmt(read.avg)} 分」不等于「阅读理解 ${fmt(READ_STATS.totalScore)} 分」——后者只是读里的一个大题。
</div>
`)}

${section('先练什么', '顺序不按分值排', '按「能不能靠操练补上」排，不按分多少排', `
<div class="note info">
  <b>全卷 ${ALL_TOTAL} 分，输出型占 ${fmt(WRITE_AVG)} 分。</b>
  这 ${fmt(WRITE_AVG)} 分丢的不是「不会」，是三单忘加 s、过去时写原形、简答照抄原句、音标认识但拼错。
  <b>这类错有一个共同点：知道规则也不保证写对，必须靠定向操练固化。</b>
  所以顺序是「先练能练稳的」，不是「先练分多的」——这就是为什么第一优先只有 ${fmt(SEG_SCORE['音标填词'].avg)} 分。
</div>
<div class="tbl-wrap" style="margin-top:16px">
<table id="prio">
<thead><tr><th>顺序</th><th>练什么</th><th class="num">守住分值</th><th>为什么排这个位置（不是按分值排）</th></tr></thead>
<tbody>
${PRIO.map((p, i) => `<tr>
  <td class="num cell-hi">${i + 1}</td>
  <td><b>${esc(p.title)}</b></td>
  <td class="num">${fmt(p.score)}</td>
  <td class="wrap-cell" style="color:var(--text-2);font-size:12.6px">${esc(p.basis)}</td>
</tr>`).join('')}
</tbody>
</table>
</div>
`)}

${section('① 读', `${fmt(read.avg)} 分 · 全卷最大的一块`, '含单选与完形：都是「读一段文字后作答」，只是文字长短不同', `
${dimTable(read)}
<div class="note info" style="margin-top:14px">
  <b>这一维里 ${fmt(read.avg)} 分，有 ${fmt(SEG_SCORE['单选'].avg + SEG_SCORE['完形选词'].avg + SEG_SCORE['完形选择'].avg)} 分是「短文字」，${fmt(READ_STATS.totalScore)} 分是「篇章阅读」。</b>
  两者练法不同：短文字考「一句话里形式对不对」，篇章考「信息找不找得到」。
</div>
<div class="grid g2" style="gap:14px;margin-top:16px">
${actCard('单项填空（' + fmt(SEG_SCORE['单选'].avg) + ' 分 / ' + fmt(SEG_SCORE['单选'].perN[0]) + ' 题）',
    `时态 ${fmt(F('f-tense').avgPerYear)} · 主谓一致 ${fmt(F('f-agree').avgPerYear)} · 代词 ${fmt(F('f-pron').avgPerYear)} · 疑问句 ${fmt(F('f-whq').avgPerYear)} · 介词 ${fmt(F('f-prep').avgPerYear)} · there be ${fmt(F('f-therebe').avgPerYear)}`,
    `时态与主谓一致是这一块最重的两族（合计 ${fmt(F('f-tense').avgPerYear + F('f-agree').avgPerYear)} 分），且 ${N_PAPERS}/${N_PAPERS} 年都考。它们不止在单选考：汉译英里这两族又各出现 ${SENT_GROUPS.find((g) => g.id === 'tense').count} 句，所以「先练什么」把它们排到了第三优先。`,
    '两步定答案：<b>先看主语</b>（单数还是复数、第几人称）定谓语形式，<b>再看时间状语</b>（now / every day / next week）定时态。两步都定了再去看选项。',
    '不要靠「读起来顺」选。这一块 ' + fmt(read.segBreakdown[0].diff.easy || 0) + ' 分是基础题，全是规则题，语感在这没用。')}
${actCard('完形（' + fmt(SEG_SCORE['完形选词'].avg + SEG_SCORE['完形选择'].avg) + ' 分 / ' + fmt(SEG_SCORE['完形选词'].perN[0] + SEG_SCORE['完形选择'].perN[0]) + ' 题）',
    `选词 ${fmt(SEG_SCORE['完形选词'].avg)}（全中档）+ 选择 ${fmt(SEG_SCORE['完形选择'].avg)}（${fmt((read.segBreakdown[2].diff.mid || 0))} 分中档）`,
    `选词填空 ${fmt(read.segBreakdown[1].diff.mid || 0)} 分全部是中档——它考的不是词义，是「这个位置该放什么词性」。`,
    '选词：先把方框里的词按词性分类（名/动/形/副），再看每个空的前后词定词性，最后才挑词义。选择：先通读一遍抓大意，再逐空回看前后两句。',
    '不要先看选项再读文章。选项会带偏判断；先读完整段知道在讲什么，很多空自然就定了。')}
${actCard('阅读·选择（' + fmt(SEG_SCORE['阅读选择'].avg) + ' 分 / ' + fmt(read.segBreakdown[3].perYearN) + ' 题）',
    `细节 ${READ_STATS.selFams[0].pct}% · 主旨 ${READ_STATS.selFams[1].pct}% · 推断 ${READ_STATS.selFams[2].pct}% · 匹配 ${READ_STATS.selFams[3].pct}%`,
    `细节定位占 ${READ_STATS.selFams[0].pct}%、年均 ${fmt(F('f-read-detail').avgPerYear)} 分，是最大的一块；A 篇中档及以上只有 ${READ_BY_PASSAGE[0].midPct}%，C 篇 ${READ_BY_PASSAGE[2].midPct}%。`,
    '每道细节题回原文划出对应句，划不出来就在题号旁标「猜」。主旨题看首末段和每段第一句；推断题要「原文没直说但能合起来推」，不能凭常识。',
    '别在 A 篇上读全文。A 篇中档只有 ' + READ_BY_PASSAGE[0].midPct + '%，通读是浪费时间——带着题干回原文定位就够，把省下的时间给 C 篇。')}
${actCard('阅读·简答（' + fmt(SEG_SCORE['阅读简答'].avg) + ' 分 / ' + fmt(read.segBreakdown[4].perYearN) + ' 题）',
    `检索 ${fmt(F('f-read-answer').avgPerYear)} 分 · 概括开放 ${fmt(F('f-read-open').avgPerYear)} 分；必做 ${fmt(PAPER_STATS[0].seg['阅读简答'])} 分，选做另计`,
    `检索题年均 ${fmt(F('f-read-answer').avgPerYear)} 分、${READ_ANS_TYPES.retrievePerPaper} 题，是主体；概括开放题 ${READ_ANS_TYPES.openPerPaper} 题/年，全是较难。`,
    '检索题：问什么答什么，<b>用完整句</b>回答，注意把原文的人称换过来（问 the writer 就答 I/he）。概括题用两句模板：第一句说「讲了什么」，第二句说「所以/说明什么」。开放题必须先表态再给理由。',
    '不要照抄整句原文当答案。抄原句通常人称和时态都对不上，阅卷会按「未作答」处理。')}
</div>
`)}

${section('② 写', `${fmt(write.avg)} 分 · 全要动笔`, '这一维的失分几乎全是形式错：拼写、时态、单复数', `
${dimTable(write)}
<div class="grid g2" style="gap:14px;margin-top:16px">
${actCard('音标填词（' + fmt(SEG_SCORE['音标填词'].avg) + ' 分 / ' + fmt(SEG_SCORE['音标填词'].perN[0]) + ' 题）',
    `${SPELL_STATS.total} 词 · 平均 ${SPELL_STATS.avgLen} 字母 · 最短 ${SPELL_STATS.minLen} · 最长 ${SPELL_STATS.maxLen} · ${SPELL_STATS.featureCount} 类拼写特征`,
    `四套 ${SPELL_STATS.total} 个词全是课本基础词，平均 ${SPELL_STATS.avgLen} 个字母——失分不是「不认识」，是「拼不对」。`,
    '按拼写特征分批听写：先练词数最多的三类（' + SPELL_FEATURES.slice(0, 3).map((f) => f.name).join(' / ') + '）。写完必查两件事：空前是 a / an 还是复数、有没有双写字母。',
    '别背整本词表。音标题不考难词，背难词对这道题零收益；要练的是「听到读音能拼对」。')}
${actCard('汉译英（' + fmt(SEG_SCORE['汉译英'].avg) + ' 分 / ' + fmt(SEG_SCORE['汉译英'].perN[0]) + ' 题）',
    `${SENT_ITEMS.length} 句里：固定搭配 ${SENT_GROUPS.find((g) => g.id === 'colloc').count} · 现在进行 ${SENT_GROUPS.find((g) => g.id === 'tense').count} · 主谓一致 ${SENT_GROUPS.find((g) => g.id === 'agree').count} · 固定句式 ${SENT_GROUPS.find((g) => g.id === 'pattern').count} · there be ${SENT_GROUPS.find((g) => g.id === 'therebe').count}`,
    `固定搭配出现 ${SENT_GROUPS.find((g) => g.id === 'colloc').count} 句，比任何单一语法规则都多——提示词已经给了短语，要练的是「把短语放进句子里还对」。`,
    '三查：提示词短语用对了吗、主谓一致查了吗、句末句号写了吗。练法用「一句多改」：把同一句改成三单 / 过去 / 否定 / 疑问四种形式各写一遍。',
    '不要只做单选题。单选考「认」，汉译英考「写」，会选不等于会写——这是「双重考核」族最容易漏掉的一半。')}
${actCard('文段表达（' + fmt(WRITE_STATS.score) + ' 分 / 1 题）',
    `${WRITE_STATS.total} 套全是「提示问题」型 · 不少于 ${WRITE_STATS.wordMin} 词 · 提示问题 ${WRITE_Q_RANGE.min}–${WRITE_Q_RANGE.max} 个`,
    `四套的题目话题每年换（${WRITE_STATS.scenes.slice(0, 2).join('、')}…），但结构完全一样：给 ${WRITE_Q_RANGE.min}–${WRITE_Q_RANGE.max} 个提示问题，逐条回答凑成 ${WRITE_STATS.wordMin} 词。`,
    '按提示问题编号分段：一个问题一段，每段先直接回答再补一句原因或细节。写完按顺序自查动词形式、名词单复数、字数够不够 ' + WRITE_STATS.wordMin + '。',
    '不要背范文套话题。话题每年换，能套的只有结构；背整篇遇到新话题会用不上，还会挤掉自己组织语言的时间。')}
</div>
`)}
${(() => {
    // 自检清单：分值全部派生，不写死。
    // 只列「本页给了建议」的板块——听力不在建议范围（无音频），不进来。
    const CHK = [
      ['音标填词', SEG_SCORE['音标填词'].avg, '空前有 a / an 还是复数？拼写里的双写字母查了吗？'],
      ['单项填空', SEG_SCORE['单选'].avg, '主语是单数还是复数？时间状语对应哪个时态？'],
      ['阅读选择', SEG_SCORE['阅读选择'].avg, '每道细节题在原文划出证据句了吗？划不出的是不是靠猜？'],
      ['阅读简答', SEG_SCORE['阅读简答'].avg, '问什么答什么？人称换过来了？有没有照抄整句？'],
      ['汉译英', SEG_SCORE['汉译英'].avg, '提示词句型用对了吗？主谓一致查了吗？句末有句号吗？'],
      ['文段表达', SEG_SCORE['文段表达'].avg, `提示问题逐条回应了吗？动词形式、名词单复数、字数够 ${WRITE_STATS.wordMin} 吗？`],
    ];
    const chkSum = +CHK.reduce((a, r) => a + r[1], 0).toFixed(1);
    // 清单外的分：听力 20（无音频，本页不给练法）+ 完形 10（纯选择题，无「交卷前检查」动作）
    const outSegs = ['听选', '听填', '完形选词', '完形选择'];
    const outSum = +outSegs.reduce((a, k) => a + SEG_SCORE[k].avg, 0).toFixed(1);
    const outText = outSegs.map((k) => `${SEG_NAME[k]} ${fmt(SEG_SCORE[k].avg)}`).join(' + ');
    return section('自检', '考前按板块过一遍', '按板块检查，不按题号', `
<div class="tbl-wrap">
<table>
<thead><tr><th>板块</th><th class="num">分值</th><th>交卷前检查什么</th></tr></thead>
<tbody>
${CHK.map(([n, v, tip]) => `<tr><td><b>${esc(n)}</b></td><td class="num">${fmt(v)}</td><td class="wrap-cell">${esc(tip)}</td></tr>`).join('')}
</tbody>
</table>
</div>
<div class="note warn" style="margin-top:14px">
  <b>按板块检查，不按题号。</b>2024-25 的单选从第 1 题重新编号，
  背「第 13 题考代词」会在换卷时失手。
</div>
<div class="note" style="margin-top:10px">
  清单里的板块合计 <b>${fmt(chkSum)} 分</b>；其余 ${fmt(outSum)} 分是${outText}。
  听力那 ${fmt(SEG_SCORE['听选'].avg + SEG_SCORE['听填'].avg)} 分没有配套音频，本站不给练法；
  完形 ${fmt(SEG_SCORE['完形选词'].avg + SEG_SCORE['完形选择'].avg)} 分是纯选择题，没有「交卷前检查」这个动作，只能靠做题时一次选对。
</div>
`);
  })()}
`;
  return page('plan.html', `备考建议 · ${SITE.short}`,
    `按题型给动作：读 ${fmt(dimById('read').avg)} 分 + 写 ${fmt(dimById('write').avg)} 分，每个题型一条可重复的操作。听力与口语只交代分值去向。`, body);
}

function buildPractice() {
  // 页面结构（2026-12-06）：三轮闭环 —— 做一轮 → 看弱在哪个族 → 进该族的题。
  //
  // 范围诚实：
  //   只有单选 40 题做成了可练可判分的（题面 + 三选项 + 官方答案 + 干扰项错因）。
  //   其余板块（阅读 51 / 完形 40 / 听填 16）台账里有题号与考点，但没有选项和干扰项，
  //   判不出「错在哪」；音标与汉译英已在专项页做成自评。本页不假装它们能练。
  const derivedInRound = ROUND_QUESTIONS.filter((q) => q.ansSrc).length;

  // 题目 JSON 内嵌给前端：题库是静态数据，不需要请求
  const bank = {
    questions: SINGLE_ITEMS.map((q) => ({
      id: q.id,
      fam: q.fam,
      famName: q.famName,
      topic: q.topic,
      stem: q.stemText,
      opts: q.opts,
      key: q.key,
      err: q.errTags,
      year: q.year,
      no: q.no,
      deriv: !!q.ansSrc,
      src: `${q.year} 第 ${q.no} 题${q.ansSrc ? ' · 答案为推导' : ''}`,
      note: `来源：${q.year} 第 ${q.no} 题${q.ansSrc ? '（原卷无答案，答案为推导）' : '（官方答案）'}`,
    })),
    round: ROUND_QUESTIONS.map((q) => q.id),
    fams: SINGLE_BY_FAM.map((f) => ({
      id: f.fam,
      name: f.name,
      ids: f.items.map((q) => q.id),
      avg: f.avgPerYear,
    })),
    letters: 'ABC',
    storeKey: 'yq-single-v1',
    sourceLabel: '四套真题',
    emptyHint: '选一个，立即判分',
    prefix: 'qz',
    autoStart: true,
  };

  const body = `
<p class="crumb"><a href="practice.html">备考诊断</a><span class="sep">/</span><b>真题诊断</b></p>
${practiceTabs('real')}
<section class="hero" style="padding-bottom:8px">
  <div class="hero-stack">
    <div>
      <div class="hero-badge"><span class="dot-live"></span>单选 ${SINGLE_STATS.famCount} 族 · ${SINGLE_STATS.total} 题真题</div>
      <h1 style="font-size:clamp(25px,3vw,34px)">练一轮，看弱在哪个族</h1>
      <p class="lede">
        ${SINGLE_STATS.roundSize} 题覆盖全部 ${SINGLE_STATS.famCount} 个语法族，全部选自四套真题。
        每题做错会告诉你<b>错在哪个动作</b>——不是「错了」，是「三单漏了 s」还是「把 usually 当成进行时」。
      </p>
    </div>
  </div>
</section>

<div class="note warn">
  <b>本页只能练单选。</b>阅读 ${SEG_SCORE['阅读选择'].avg ? '' : ''}51 题、完形 40 题、听填 16 题在台账里只有题号与考点，
  没有选项和干扰项，判不出「错在哪」——把它们做成练习就是假装能判分。
  音标与汉译英已做成自评，在<a href="special.html" style="color:var(--accent-soft-text,var(--accent));font-weight:650">专项复习</a>。
  想按语法点补练，去<b><a href="practice-grammar.html" style="color:var(--accent-soft-text,var(--accent));font-weight:650">语法复习卷 ${GRAM100_STATS.total} 题</a></b>（4 选项、每题带解析）。
</div>

${section('开始', `${SINGLE_STATS.roundSize} 道单选`, `${SINGLE_STATS.famCount} 族各 1–2 题，做完自动归因`, `
<div class="card qz" id="qz-card">
  <div class="qz-progress">
    <div class="qz-dots" id="qz-dots"></div>
    <span class="qz-count" id="qz-count"></span>
  </div>
  <div id="qz-body"></div>
</div>
<div id="qz-result"></div>
`, 'drill')}

${section('这一轮怎么出题', `为什么是这 ${SINGLE_STATS.roundSize} 题`, '取题规则写在代码里，不是手挑的', `
<div class="tbl-wrap">
<table>
<thead><tr><th>语法族</th><th class="num">真题题数</th><th class="num">年均分</th><th class="num">本轮取</th><th>取自</th></tr></thead>
<tbody>
${SINGLE_BY_FAM.map((f) => `<tr>
  <td><b>${esc(f.name)}</b></td>
  <td class="num">${f.items.length}</td>
  <td class="num">${fmt(f.avgPerYear)}</td>
  <td class="num cell-hi">${f.roundPick.length}</td>
  <td style="white-space:normal;font-size:12.4px;color:var(--text-3)">${f.roundPick.map((q) => `${esc(q.year)} 第 ${q.no} 题`).join('、')}</td>
</tr>`).join('')}
</tbody>
<tfoot><tr><td>合计</td><td class="num">${SINGLE_STATS.total}</td><td class="num">${fmt(SINGLE_BY_FAM.reduce((a, f) => a + f.avgPerYear, 0))}</td><td class="num">${SINGLE_STATS.roundSize}</td><td>—</td></tr></tfoot>
</table>
</div>
<div class="note" style="margin-top:14px">
  <b>两条取题规则。</b>
  一、大族取 2 题、只有 1 题的小族全取——所以一轮能覆盖全部 ${SINGLE_STATS.famCount} 族，而不是被时态族（${SINGLE_BY_FAM[0].items.length} 题）占满。
  二、同族优先取有官方答案的题：${SINGLE_STATS.official} 题有官方答案，${SINGLE_STATS.derived} 题（2021-22 卷）原卷无答案、答案为推导。
  本轮 ${SINGLE_STATS.roundSize} 题里只有 ${derivedInRound} 题属于后者。
</div>
`)}

`;
  return page('practice.html', `备考诊断 · ${SITE.short}`,
    `单选 ${SINGLE_STATS.famCount} 族 ${SINGLE_STATS.total} 题真题，一轮 ${SINGLE_STATS.roundSize} 题覆盖全部族，做错按干扰项归因。`,
    body + drillScript(bank));
}

/* ---------- 备考诊断 · 语法复习卷（独立页） ---------- */
// 为什么独立成页而不是挂在真题诊断页尾：
//   两套题库的选项数（3 / 4）、答案来源（官方 / 推导）、分类体系（10 族 / 12 类）、
//   存储键都不同。同页两个卡片会让人以为「练的是同一套题的两部分」。
//   分页后每页只讲一件事，二级标签负责互通。
function buildPracticeGrammar() {
  const famCount = GRAM100_STATS.famCount;
  const total = GRAM100_STATS.total;
  const maxCount = Math.max(...GRAM100_BY_FAM.map((f) => f.count));

  const body = `
<p class="crumb"><a href="practice.html">备考诊断</a><span class="sep">/</span><b>语法复习卷</b></p>
${practiceTabs('gram100')}

<section class="hero" style="padding-bottom:8px">
  <div class="hero-stack">
    <div>
      <div class="hero-badge"><span class="dot-live"></span>练习卷 · ${total} 题 · ${famCount} 类语法点</div>
      <h1 style="font-size:clamp(25px,3vw,34px)">按语法点练，每题给解析</h1>
      <p class="lede">
        ${total} 道单选覆盖全册 ${famCount} 类语法点。选完立即判分，给出正确答案 + 解析；
        选错还会指出你那一项错在哪。可挑一类练，也可整套连做。
      </p>
    </div>
  </div>
</section>

<div class="note warn">
  <b>这是练习卷，不是真题。</b>来自《初一英语·期末语法复习单选 100 题》，
  覆盖全册重点、${famCount} 类语法点，比真题诊断更全更细。
  原卷<b>只有答题卡、没有答案区</b>，所以下面的答案与解析是本站逐题推导的——发现疑问请以课本规则核对。
  真题口径的分析与诊断在<a href="practice.html" style="color:var(--accent-soft-text,var(--accent));font-weight:650">真题诊断</a>页，两页不混算。
</div>

${section('开始', `${total} 题`, '按类练或整套连做，答完立即给解析', `
<div class="card qz" id="g100-card">
  <div class="qz-progress">
    <div class="qz-dots" id="g100-dots"></div>
    <span class="qz-count" id="g100-count"></span>
  </div>
  <div id="g100-body"></div>
</div>
<div id="g100-result"></div>
`, 'gram100')}

${section('分类与题量', `${famCount} 类 · 各几题`, '分类按考法归并，不按题号', `
<div class="tbl-wrap">
<table>
<thead><tr><th>语法类</th><th>考什么</th><th class="num">题数</th><th class="num">占比</th></tr></thead>
<tbody>
${GRAM100_BY_FAM.map((f) => `<tr>
  <td><b>${esc(f.name)}</b></td>
  <td class="wrap-cell" style="font-size:12.6px;color:var(--text-2)">${esc(f.note)}</td>
  <td class="num cell-hi">${f.count}</td>
  <td class="num">${Math.round((f.count / total) * 100)}%</td>
</tr>`).join('')}
</tbody>
<tfoot><tr><td>合计</td><td>—</td><td class="num">${total}</td><td class="num">100%</td></tr></tfoot>
</table>
</div>
<div class="note" style="margin-top:14px">
  <b>分类口径与真题页的 10 族不同。</b>这里按「语法点」切成 ${famCount} 类
  （含情态动词、名词与冠词、动词搭配、词汇辨析这些真题单选里少见的类），
  所以两页的正确率不能相加，也不共用一份累计。
  题量最多的类是${esc(GRAM100_BY_FAM[0].name)}（${GRAM100_BY_FAM[0].count} 题，${Math.round((GRAM100_BY_FAM[0].count / total) * 100)}%），
  最少的类各有 ${Math.min(...GRAM100_BY_FAM.map((f) => f.count))} 题——小类错 1 题就是 0%，
  看正确率时先看样本够不够。
</div>
`)}
`;
  return page('practice-grammar.html', `语法复习卷 · ${SITE.short}`,
    `语法复习 ${total} 题练习卷，${famCount} 类语法点，4 选项，每题带解析。`,
    body + drillScript(practice100Bank()));
}

/* 练习卷题库：100 题语法复习单选（4 选项）。
   与真题诊断的差别，全部体现在这个对象里：
     · letters 'ABCD'：四选项
     · storeKey 'yq-gram100-v1'：独立一份，不写真题的 yq-single-v1 ——
       这 12 类不是真题的 10 个族，混进同一份 localStorage 会让学情页把两种口径累加在一起。
       学情页读两份、分两块展示，不合并。
     · autoStart false：进来先挑范围（按类 / 整套），不直接压 100 题 */
function practice100Bank() {
  return {
    questions: GRAM100_ITEMS.map((q) => ({
      id: `g${q.no}`,
      fam: q.fam,
      famName: GRAM100_FAM_NAME[q.fam],
      topic: q.point,
      stem: q.stem,
      opts: q.opts,
      key: q.key,
      err: q.err,
      exp: q.exp,
      no: q.no,
      src: `练习卷第 ${q.no} 题`,
      note: `来源：语法复习 100 题 第 ${q.no} 题（答案与解析为本站推导）`,
    })),
    round: GRAM100_ITEMS.map((q) => `g${q.no}`),
    fams: GRAM100_BY_FAM.map((f) => ({
      id: f.fam,
      name: f.name,
      ids: f.items.map((q) => `g${q.no}`),
    })),
    letters: 'ABCD',
    storeKey: 'yq-gram100-v1',
    storeNote: '结果存在这台设备的浏览器里，学情数据页单独统计这一块。',
    sourceLabel: '语法复习卷',
    emptyHint: '选一个，立即判分并给出解析',
    prefix: 'g100',
    autoStart: false,
    // 100 题是「按类练」的练习卷，不是诊断：全对时不该说「换一组题再验一次」
    famUnit: '类',
    allOkText: '这一轮全对。整套连做过一遍，' + GRAM100_STATS.famCount + ' 类都稳了，再回上面的真题诊断验一次。',
  };
}

/* 练习页脚本：纯前端判分。
   同一页挂两个题库（40 题真题诊断 + 100 题语法复习卷），
   差异全部从 bank 读，脚本里不写死字母表、族数、存储键。
   设计取舍：
     · 不做倒计时、不做连续答对特效 —— 诊断要的是「暴露弱项」，不是刷分数。
     · 答错不只给正确答案，一定给「你选了 X，说明你把什么当成了什么」。
     · 一轮做完出族级结果，弱族（正确率 < 100%）直接给「练这一族」入口。
     · 只在 localStorage 存「每族历史正确率」，不存题面，不跨设备。
       bank.storeKey 为 null 时完全不写存储——练习卷的族分类与真题族不是同一套口径，
       写进 yq-single-v1 会让学情页把两种题的族混着累加。 */
function drillScript(bank) {
  return `
<script>
(function(){
  var BANK = ${JSON.stringify(bank)};
  var LET = BANK.letters;
  // 同一页可以挂两个题库：所有 DOM id 带前缀，互不串
  var PFX = BANK.prefix || 'qz';
  var Q = {};
  BANK.questions.forEach(function(q){ Q[q.id] = q; });

  var root = document.getElementById(PFX + '-body');
  var dots = document.getElementById(PFX + '-dots');
  var countEl = document.getElementById(PFX + '-count');
  var resEl = document.getElementById(PFX + '-result');
  var cardEl = document.getElementById(PFX + '-card');
  if (!root) return;

  var LS = BANK.storeKey;
  // 结果页措辞：真题页叫「族」，练习卷叫「类」——两套分类不是一回事，不能都叫族
  var UNIT = BANK.famUnit || '族';
  // lastMode / lastFam 记住这次点的范围，「再练一轮」重开同一范围，
  // 不能把「词汇辨析 3 题」练完又一下压整套 100 题。
  var state = { queue: [], idx: 0, answers: [], mode: 'round', famLabel: '' };

  /* ---------- 存储：只记族级正确率 ---------- */
  function load() {
    try { return JSON.parse(localStorage.getItem(LS)) || { rounds: [], fam: {} }; }
    catch(e){ return { rounds: [], fam: {} }; }
  }
  function save(o){ try { if (LS) localStorage.setItem(LS, JSON.stringify(o)); } catch(e){} }

  /* ---------- 渲染 ---------- */
  function esc(s){
    return String(s).replace(/[&<>"']/g, function(c){
      return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
    });
  }
  // 题干里的连续下划线 → 加宽的空位；换行保留
  function stemHTML(s){
    return esc(s).replace(/_{2,}/g, '<u></u>');
  }
  // 题源：真题卷给出「年份 第 N 题」，练习卷给出「练习卷第 N 题」
  function srcText(q){ return q.src || ''; }
  function srcNote(q){ return q.note || ''; }

  function renderDots(){
    var n = state.queue.length;
    var html = '';
    for (var i = 0; i < n; i++) {
      var a = state.answers[i];
      var cls = 'qz-dot' + (a === undefined ? (i === state.idx ? ' on' : '') : (a.ok ? ' ok' : ' no'));
      html += '<span class="' + cls + '"></span>';
    }
    dots.innerHTML = html;
    countEl.textContent = '第 ' + Math.min(state.idx + 1, n) + ' / ' + n + ' 题';
  }

  function renderQ(){
    var q = Q[state.queue[state.idx]];
    if (!q) return renderResult();
    renderDots();

    var rec = state.answers[state.idx];
    var done = !!rec;
    var optsHTML = q.opts.map(function(t, i){
      var cls = 'qz-opt';
      if (done) {
        if (i === q.key) cls += ' right';
        else if (i === rec.picked) cls += ' wrong';
      } else if (rec && rec.picked === i) cls += ' picked';
      return '<button class="' + cls + '" data-i="' + i + '"' + (done ? ' disabled' : '') + '>' +
        '<span class="qz-opt-k">' + LET[i] + '</span><span>' + esc(t) + '</span></button>';
    }).join('');

    var meta = '<span class="tag cat">' + esc(q.famName) + '</span>' +
      (q.diff ? '<span class="tag ' + (q.diff === 'easy' ? 'easy' : q.diff === 'mid' ? 'mid' : 'hard') + '">' +
        (q.diff === 'easy' ? '易' : q.diff === 'mid' ? '中' : '难') + '</span>' : '') +
      '<span style="font-size:12px;color:var(--text-3);margin-left:auto">' + esc(srcText(q)) + '</span>';

    var expHTML = q.exp ? '<div class="qz-exp"><b>解析</b>' + esc(q.exp) + '</div>' : '';

    var fb = '';
    if (done) {
      if (rec.ok) {
        fb = '<div class="qz-fb ok"><div class="fb-h"><span class="mk">✓</span>对</div>' +
          '正确答案 <b>' + LET[q.key] + '. ' + esc(q.opts[q.key]) + '</b>' + expHTML +
          '<div class="qz-src">考点：' + esc(q.topic) + '　' + esc(srcNote(q)) + '</div></div>';
      } else {
        // 关键：错因来自「你选的那一项」，不是笼统的「这题考什么」
        var why = q.err[rec.picked];
        fb = '<div class="qz-fb no"><div class="fb-h"><span class="mk">✗</span>错在动作，不在这题</div>' +
          '<div style="margin-bottom:6px">你选了 <b>' + LET[rec.picked] + '. ' + esc(q.opts[rec.picked]) + '</b></div>' +
          (why ? '<div style="margin-bottom:6px">→ <b>' + esc(why) + '</b></div>' : '') +
          '<div>正确答案是 <b style="color:var(--ok)">' + LET[q.key] + '. ' + esc(q.opts[q.key]) + '</b></div>' + expHTML +
          '<div class="qz-src">考点：' + esc(q.topic) + '　' + esc(srcNote(q)) + '</div></div>';
      }
    }

    var last = state.idx === state.queue.length - 1;
    var bar = '<div class="qz-bar">' +
      '<span class="qz-note">' + (done ? '错了就往下走，一轮结束看整体' : BANK.emptyHint) + '</span>' +
          '<span class="qz-bar-r">' +
        (done && !last ? '<button class="btn primary" id="' + PFX + '-next">下一题 →</button>' : '') +
        (done && last ? '<button class="btn primary" id="' + PFX + '-finish">看结果</button>' : '') +
      '</span></div>';

    root.innerHTML = '<div class="qz-meta">' + meta + '</div>' +
      '<div class="qz-stem">' + stemHTML(q.stem) + '</div>' +
      '<div class="qz-opts">' + optsHTML + '</div>' + fb + bar;

    root.querySelectorAll('.qz-opt').forEach(function(b){
      b.onclick = function(){ pick(+b.dataset.i); };
    });
    var nx = document.getElementById(PFX + '-next');
    if (nx) nx.onclick = function(){ state.idx++; renderQ(); };
    var fin = document.getElementById(PFX + '-finish');
    if (fin) fin.onclick = renderResult;
  }

  function pick(i){
    var qi = state.idx;
    if (state.answers[qi]) return;                 // 一题只能选一次
    var q = Q[state.queue[qi]];
    state.answers[qi] = { picked: i, ok: i === q.key };
    renderQ();
  }

  /* ---------- 结果：按族归因 ---------- */
  function renderResult(){
    renderDots();
    countEl.textContent = '已完成 ' + state.answers.filter(Boolean).length + ' / ' + state.queue.length;
    // 出结果时把最后一题的题目卡收掉：否则结果上方还挂着「第 17 题」的题干与反馈，
    // 读者会以为结果里那条红框是题目的一部分。
    root.innerHTML = '';

    var byFam = {};
    state.answers.forEach(function(a, i){
      if (!a) return;
      var q = Q[state.queue[i]];
      if (!byFam[q.fam]) byFam[q.fam] = { id: q.fam, name: q.famName, total: 0, ok: 0 };
      byFam[q.fam].total++;
      if (a.ok) byFam[q.fam].ok++;
    });

    var fams = Object.keys(byFam).map(function(k){ return byFam[k]; })
      .sort(function(a, b){ return (a.ok / a.total) - (b.ok / b.total) || b.total - a.total; });

    var totalN = fams.reduce(function(a, f){ return a + f.total; }, 0);
    var okN = fams.reduce(function(a, f){ return a + f.ok; }, 0);
    var weak = fams.filter(function(f){ return f.ok < f.total; });
    var solid = fams.filter(function(f){ return f.ok === f.total; });

    var famHTML = fams.map(function(f){
      var rate = f.ok / f.total;
      var cls = rate === 1 ? 'ok' : rate >= 0.5 ? 'mid' : 'no';
      var meta = BANK.fams.find(function(x){ return x.id === f.id; });
      // 「练这一族」点进去是把该族全部题排上（含本轮已做过的），
      // 标签报的就该是这个数，不能报「本族还没做过的题数」——两者不一致就是骗人。
      var all = meta ? meta.ids.length : f.total;
      // 全对时不给练入口：诊断的目的是找到弱族，全对还催着练就是刷题。
      var tail = rate === 1
        ? '<span class="qz-fam-none">' + (all > f.total ? '本' + UNIT + '共 ' + all + ' 题，本轮已对' : '本' + UNIT + '已练完') + '</span>'
        : '<a class="qz-fam-go" href="#" data-fam="' + f.id + '">练这一' + UNIT + '（' + all + ' 题）→</a>';
      return '<div class="qz-fam">' +
        '<span class="qz-fam-n">' + esc(f.name) + '</span>' +
        '<span class="qz-fam-bar"><i class="' + cls + '" style="width:' + Math.round(rate * 100) + '%"></i></span>' +
        '<span class="qz-fam-s">' + f.ok + '/' + f.total + '</span>' + tail +
        '</div>';
    }).join('');

    var wrongHTML = state.answers.map(function(a, i){
      if (!a || a.ok) return '';
      var q = Q[state.queue[i]];
      var why = q.err[a.picked];
      return '<div class="qz-wrong-item"><b>' + esc(q.famName) + '</b> · ' + esc(q.src) + '：' +
        '选了 <b>' + LET[a.picked] + '</b>，' + esc(why || '（无错因标注）') + '</div>';
    }).join('');

    var head = totalN === 0
      ? '<div class="qz-res-top"><span class="qz-res-n">—</span></div><div class="qz-res-sub">还没做题。</div>'
      : '<div class="qz-res-top">' +
          '<span class="qz-res-n">' + okN + '<small>/' + totalN + '</small></span>' +
          '<span class="qz-res-l">' + (okN === totalN ? '全对' : weak.length + ' 个' + UNIT + '有错') + '</span>' +
        '</div>' +
        '<div class="qz-res-sub">' +
          (okN === totalN
            ? BANK.allOkText || '这一轮全对。换成下一组题再验一次——同一族换一年还能全对，才算掌握。'
            : '按' + UNIT + '正确率从低到高排。<b>只练有错的' + UNIT + '</b>，全对的' + UNIT + '不用重做。') +
        '</div>';

    resEl.innerHTML = '<div class="card qz-res">' + head +
      (totalN ? '<div style="margin-bottom:6px">' + famHTML + '</div>' : '') +
      (wrongHTML ? '<div style="margin-top:20px;padding-top:16px;border-top:1px solid var(--border)">' +
        '<div style="font-size:13px;font-weight:700;margin-bottom:4px">这一轮的错题</div>' + wrongHTML + '</div>' : '') +
      '<div class="qz-bar"><span class="qz-note">' + (LS ? (BANK.storeNote || '结果只存在这台设备的浏览器里，不上传。') : '本页不记练习记录。') + '</span>' +
      '<span class="qz-bar-r"><button class="btn" id="' + PFX + '-again">再练一轮</button></span></div>' +
      '</div>';

    // 存一轮：族级累计，供学情页用。storeKey 为 null 的题库不落盘（见函数头注释）
    if (LS) {
      var store = load();
      store.rounds.push({ at: Date.now(), n: totalN, ok: okN, mode: state.mode });
      fams.forEach(function(f){
        if (!store.fam[f.id]) store.fam[f.id] = { total: 0, ok: 0 };
        store.fam[f.id].total += f.total;
        store.fam[f.id].ok += f.ok;
      });
      save(store);
    }

    resEl.querySelectorAll('[data-fam]').forEach(function(a){
      a.onclick = function(e){ e.preventDefault(); startFam(a.dataset.fam); };
    });
    var again = document.getElementById(PFX + '-again');
    if (again) again.onclick = function(){
      if (state.mode === 'fam' && state.famId) startFam(state.famId);
      else startRound(true);
    };
    resEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* ---------- 三种开局 ---------- */
  // 一轮：固定 17 题，覆盖全部族
  // scroll 只在用户主动开局时执行：首屏进来不该被拽到题目中间，
  // 那是页面顶部的 hero 与「本页只能练单选」的说明，跳过了读者就不知道范围。
  function startRound(scroll){
    state = { queue: BANK.round.slice(), idx: 0, answers: [], mode: 'round', famLabel: '' };
    resEl.innerHTML = '';
    renderQ();
    if (scroll) cardEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  // 单族：把该族所有题都排上（含一轮里没抽到的）
  function startFam(famId){
    var f = BANK.fams.find(function(x){ return x.id === famId; });
    if (!f) return;
    state = { queue: f.ids.slice(), idx: 0, answers: [], mode: 'fam', famLabel: f.name, famId: f.id };
    resEl.innerHTML = '';
    renderQ();
    cardEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* 题库首页：先让用户挑范围（分类练 / 整套），而不是一进来就压 100 题。
     只有 autoStart === false 的题库走这里。 */
  function renderIntro(){
    dots.innerHTML = '';
    countEl.textContent = '';
    var fams = BANK.fams.map(function(f){
      return '<button class="qz-fam-pick" data-fam="' + f.id + '">' +
        '<b>' + esc(f.name) + '</b><span>' + f.ids.length + ' 题</span></button>';
    }).join('');
    root.innerHTML =
      '<div style="font-size:13.4px;color:var(--text-2);line-height:1.75;margin-bottom:16px">' +
        '按类练一小块，或整套连做。每题选完立即判分，给出<b>正确答案 + 解析</b>；选错的还会指出你那一项错在哪。' +
      '</div>' +
      '<div class="qz-fam-grid">' + fams + '</div>' +
      '<div class="qz-bar"><span class="qz-note">共 ' + BANK.questions.length + ' 题 · ' + BANK.fams.length + ' 类</span>' +
        '<span class="qz-bar-r"><button class="btn primary" id="' + PFX + '-all">整套 ' + BANK.questions.length + ' 题 →</button></span></div>';
    root.querySelectorAll('.qz-fam-pick').forEach(function(b){
      b.onclick = function(){ startFam(b.dataset.fam); };
    });
    document.getElementById(PFX + '-all').onclick = function(){ startRound(true); };
  }

  if (BANK.autoStart === false) renderIntro();
  else startRound(false);
})();
<\/script>`;
}

function buildHistory() {
  // 数据来自两处 localStorage：
  //   yq-single-v1    ← practice.html（40 题真题，10 族）
  //   yq-gram100-v1   ← practice-grammar.html（100 题练习卷，12 类）
  // 两份**分开统计、分两块展示**，不合并：族的定义不同（10 族按卷面考法，
  // 12 类含情态动词/名词与冠词/动词搭配/词汇辨析），合并会把两套口径混成一个数。
  // 页面本身是静态的，数字全在前端算；没有数据时显示「还没练过」而不是 0。
  const body = `
<section class="hero" style="padding-bottom:8px">
  <div class="hero-stack">
    <div>
      <div class="hero-badge"><span class="dot-live"></span>练习记录 · 存在这台设备</div>
      <h1 style="font-size:clamp(25px,3vw,34px)">看的是「同一处第二次还错不错」</h1>
      <p class="lede">
        两个题库分开记账：真题 ${SINGLE_STATS.total} 题（${SINGLE_STATS.famCount} 族）
        与语法复习卷 ${GRAM100_STATS.total} 题（${GRAM100_STATS.famCount} 类）。
        每练一轮累加一次——这里看的是<b>累计</b>，不是最后一轮。
      </p>
    </div>
  </div>
</section>

<div class="note warn">
  <b>两块不能相加。</b>真题族按卷面考法分 ${SINGLE_STATS.famCount} 族，练习卷按语法点分 ${GRAM100_STATS.famCount} 类，
  两套分类不是一回事（练习卷含情态动词、名词与冠词、动词搭配、词汇辨析这些真题单选里少见的类）。
  把两块并成一个正确率，等于把两种尺子量出的长度相加。
</div>

${section('真题', '真题各族的累计正确率', `四套真题 ${SINGLE_STATS.total} 题 · 跨轮累加`, `
<div class="card" id="hx-card"><div id="hx-body"><p style="color:var(--text-3);font-size:13.5px">读取中…</p></div></div>
`, 'cumulative')}

${section('练习卷', '语法复习卷各类的累计正确率', `练习卷 ${GRAM100_STATS.total} 题 · 跨轮累加`, `
<div class="card" id="hx-g100-card"><div id="hx-g100-body"><p style="color:var(--text-3);font-size:13.5px">读取中…</p></div></div>
`)}

${section('逐轮', '每一轮做了什么', '两个题库合在一张表，最近 12 轮，新的在前', `
<div class="card" id="hx-rounds"><p style="color:var(--text-3);font-size:13.5px">读取中…</p></div>
`)}
`;
  return page('history.html', `学情数据 · ${SITE.short}`,
    `真题 ${SINGLE_STATS.famCount} 族与语法复习卷 ${GRAM100_STATS.famCount} 类累计正确率、逐轮记录，数据存在本机浏览器。`,
    body + historyScript());
}

/* 学情页脚本：读两份彼此独立的 localStorage，分两块渲染。
   口径：
     · 族/类级 total/ok 是跨轮累加，不是最后一轮
     · 样本 <2 的族标「样本少」，不参与「最弱」判定——
       小族一轮只有 1 题，错 1 题就是 0%，据此下结论会误伤
     · 并列必须认：只能报「并列最弱 N 个」，不能取排序第一个冒充唯一最弱
     · 没有数据时说「还没练过」，不显示 0%
     · 两块永不合并：族与类是两套尺子，加总没有意义 */
function historyScript() {
  return `
<script>
(function(){
  var LS_REAL = 'yq-single-v1';
  var LS_G100 = 'yq-gram100-v1';
  var realEl = document.getElementById('hx-body');
  var g100El = document.getElementById('hx-g100-body');
  var roundEl = document.getElementById('hx-rounds');
  if (!realEl) return;

  function esc(s){
    return String(s).replace(/[&<>"']/g, function(c){
      return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
    });
  }
  function read(key){
    try { return JSON.parse(localStorage.getItem(key)) || null; } catch(e){ return null; }
  }

  /* 一块累计的通用渲染：unit 是「族」或「类」，用于措辞 */
  function renderBlock(el, store, NAMES, unit, emptyHTML){
    if (!store || !store.fam || !Object.keys(store.fam).length) {
      el.innerHTML = emptyHTML;
      return;
    }
    var rows = Object.keys(store.fam).map(function(id){
      var v = store.fam[id];
      return { id: id, name: NAMES[id] || id, total: v.total, ok: v.ok, rate: v.total ? v.ok / v.total : 0 };
    }).sort(function(a, b){ return a.rate - b.rate || b.total - a.total; });

    var totN = rows.reduce(function(a, r){ return a + r.total; }, 0);
    var okN = rows.reduce(function(a, r){ return a + r.ok; }, 0);
    var reliable = rows.filter(function(r){ return r.total >= 2; });
    var minRate = reliable.length ? reliable[0].rate : 0;
    var weakestGroup = reliable.filter(function(r){ return r.rate === minRate; });
    var weakestNames = weakestGroup.map(function(r){ return esc(r.name); });
    var weakestText = !reliable.length
      ? '各' + unit + '累计样本都还不足 2 题，暂时判不出最弱' + unit + '——小' + unit + '一轮只有 1 题，错 1 题就是 0%，据此下结论会误伤。'
      : minRate === 1
        ? '累计各' + unit + '全对，没有弱' + unit + '。'
        : (weakestGroup.length > 1
          ? '累计并列最弱的 ' + weakestGroup.length + ' 个' + unit + '：<b style="color:var(--rose)">' +
            weakestNames.join('、') + '</b>（各 ' + weakestGroup[0].ok + '/' + weakestGroup[0].total + '）。'
          : '累计最弱的' + unit + '是 <b style="color:var(--rose)">' + weakestNames[0] + '</b>（' +
            weakestGroup[0].ok + '/' + weakestGroup[0].total + '）。');

    var head = '<div style="display:flex;align-items:baseline;gap:12px;flex-wrap:wrap;margin-bottom:6px">' +
      '<span style="font-size:38px;font-weight:800;letter-spacing:-.04em;line-height:1;font-variant-numeric:tabular-nums">' +
        okN + '<small style="font-size:16px;font-weight:650;color:var(--text-3);margin-left:2px">/' + totN + '</small></span>' +
      '<span style="font-size:13.4px;color:var(--text-2)">累计答对（' + (store.rounds ? store.rounds.length : 0) + ' 轮）</span>' +
      '</div>' +
      '<div style="font-size:13px;color:var(--text-3);line-height:1.7;margin-bottom:18px">' + weakestText + '</div>';

    var rowsHTML = rows.map(function(r){
      var cls = r.rate === 1 ? 'ok' : r.rate >= 0.5 ? 'mid' : 'no';
      var note = r.total < 2 ? '<span style="font-size:11.6px;color:var(--text-3);white-space:nowrap">样本少</span>'
        : (r.rate === 1 ? '<span style="font-size:11.6px;color:var(--ok);white-space:nowrap">稳</span>'
        : r.rate >= 0.5 ? '<span style="font-size:11.6px;color:var(--gold);white-space:nowrap">不稳</span>'
        : '<span style="font-size:11.6px;color:var(--rose);white-space:nowrap">弱</span>');
      return '<div class="qz-fam">' +
        '<span class="qz-fam-n">' + esc(r.name) + '</span>' +
        '<span class="qz-fam-bar"><i class="' + cls + '" style="width:' + Math.round(r.rate * 100) + '%"></i></span>' +
        '<span class="qz-fam-s">' + r.ok + '/' + r.total + '</span>' + note +
        '</div>';
    }).join('');

    el.innerHTML = head + rowsHTML +
      '<div style="margin-top:14px;padding-top:13px;border-top:1px solid var(--border);font-size:12.2px;color:var(--text-3);line-height:1.7">' +
      '样本少于 2 题的' + unit + '标「样本少」，不参与最弱' + unit + '判定。想让它进判定，去练习页把这一' + unit + '补练一轮。</div>';
  }

  /* 族/类名映射：从两个题库的数据模块取，避免两处硬编码 */
  var NAMES_REAL = ${JSON.stringify(Object.fromEntries(SINGLE_BY_FAM.map((f) => [f.fam, f.name])))};
  var NAMES_G100 = ${JSON.stringify(Object.fromEntries(GRAM100_BY_FAM.map((f) => [f.fam, f.name])))};

  var storeReal = read(LS_REAL);
  var storeG100 = read(LS_G100);

  renderBlock(realEl, storeReal, NAMES_REAL, '族',
    '<p style="color:var(--text-2);font-size:13.8px;line-height:1.75">还没有真题诊断记录。' +
    '<a href="practice.html" style="color:var(--accent);font-weight:650">先做一轮真题诊断</a>，' +
    '做完回到这里就能看到各族累计正确率。</p>');
  renderBlock(g100El, storeG100, NAMES_G100, '类',
    '<p style="color:var(--text-2);font-size:13.8px;line-height:1.75">还没有练习卷记录。' +
    '<a href="practice-grammar.html" style="color:var(--accent);font-weight:650">去语法复习卷挑一类练</a>，' +
    '做完回到这里就能看到各类累计正确率。</p>');

  /* 逐轮：两份合并展示（每一轮只属于一个题库，合并是安全的；累计正确率才不能合并） */
  var rounds = [];
  if (storeReal && storeReal.rounds) storeReal.rounds.forEach(function(r){ rounds.push({ src: '真题', r: r }); });
  if (storeG100 && storeG100.rounds) storeG100.rounds.forEach(function(r){ rounds.push({ src: '练习卷', r: r }); });
  rounds.sort(function(a, b){ return b.r.at - a.r.at; });
  rounds = rounds.slice(0, 12);

  roundEl.innerHTML = rounds.length
    ? '<div class="tbl-wrap"><table><thead><tr><th>时间</th><th>题库</th><th class="num">答对</th><th class="num">题数</th><th class="num">正确率</th></tr></thead><tbody>' +
      rounds.map(function(x){
        var r = x.r;
        var d = new Date(r.at);
        var p = r.n ? Math.round((r.ok / r.n) * 100) : 0;
        return '<tr><td>' + d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' +
          String(d.getDate()).padStart(2,'0') + ' ' + String(d.getHours()).padStart(2,'0') + ':' +
          String(d.getMinutes()).padStart(2,'0') + '</td><td>' + x.src +
          '</td><td class="num">' + r.ok + '</td><td class="num">' + r.n + '</td><td class="num">' + p + '%</td></tr>';
      }).join('') + '</tbody></table></div>'
    : '<p style="color:var(--text-3);font-size:13.5px">暂无记录。</p>';
})();
<\/script>`;
}

const pages = {
  'index.html': buildHome(),
  'papers.html': buildPapers(),
  'trend.html': buildTrend(),
  'special.html': buildSpecial(),
  'special-word.html': buildSpecialWord(),
  'special-grammar.html': buildSpecialGrammar(),
  'special-grammar-fam.html': buildSpecialGrammarFam(),
  'special-grammar-sent.html': buildSpecialGrammarSent(),
  'special-read.html': buildSpecialRead(),
  'special-write.html': buildSpecialWrite(),
  'plan.html': buildPlan(),
  'practice.html': buildPractice(),
  'practice-grammar.html': buildPracticeGrammar(),
  'history.html': buildHistory(),
};

for (const [name, html] of Object.entries(pages)) {
  writeFileSync(name, html, 'utf8');
  console.log(`  ${name}  ${(html.length / 1024).toFixed(1)} KB`);
}
console.log(`\n✓ 生成 ${Object.keys(pages).length} 页`);
