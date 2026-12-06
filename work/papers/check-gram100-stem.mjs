// 100 题练习卷的题干/选项溯源：把数据模块里的 stem 与 opts 逐条拿回 PDF 文本里比对。
//
// 为什么：这 100 题是从 PDF 逐行解析来的，题干和选项都是「机器搬运」而非手敲，
// 但搬运也会出错（第 17 题行首空位被裁掉、第 58 题句末空位丢失都发生过）。
// 答案可以推导，题面不能推导——题面必须能在原卷里找到。
//
// 用法：node work/papers/check-gram100-stem.mjs
// 依赖：pdftotext（poppler）
import { execSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { GRAM100_ITEMS } from './grammar100.mjs';

const DIR = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const PDF = '初一英语-期末语法复习单选100题-练习卷.pdf';

const norm = (s) => s
  .replace(/[‘’′]/g, "'")
  .replace(/[“”]/g, '"')
  .replace(/[—–]/g, '-')
  .replace(/[！？，。；：（）]/g, (c) => ({ '！': '!', '？': '?', '，': ',', '。': '.', '；': ';', '：': ':', '（': '(', '）': ')' }[c]))
  .replace(/\u00a0/g, ' ')
  .replace(/[ \t]+/g, ' ')
  .trim();

const squash = (s) => norm(s).replace(/\s+/g, '');

const pdf = squash(execSync(`pdftotext -layout "${DIR}/${PDF}" -`, { encoding: 'utf8' }));
let fail = 0, segTotal = 0, segPass = 0;

for (const q of GRAM100_ITEMS) {
  // 题干按空位切成片段，每段都要在原卷里连续命中
  const segs = q.stem.split(/_{2,}/).map((s) => squash(s)).filter((s) => s.length > 3);
  for (const seg of segs) {
    segTotal++;
    if (pdf.includes(seg)) segPass++;
    else {
      console.log(`✗ 第 ${q.no} 题题干片段找不到：${seg.slice(0, 50)}`);
      fail++;
    }
  }
  for (const opt of q.opts) {
    if (!pdf.includes(squash(opt))) {
      console.log(`✗ 第 ${q.no} 题选项「${opt}」不在卷面`);
      fail++;
    }
  }
}

console.log(`\n题干片段命中 ${segPass}/${segTotal}，问题 ${fail} 项`);
process.exit(fail === 0 ? 0 : 1);
