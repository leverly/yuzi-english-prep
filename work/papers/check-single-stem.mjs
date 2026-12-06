// 单选题干溯源核对：把台账 stemText 按空白与换行切段，逐段要求在该卷 PDF 文本中连续出现。
//
// 为什么：题干是手敲进台账的，必须能证明它真的来自这份卷，而不是凭印象改写或串卷。
// 切段是为了绕开 PDF 分页与排版差异，但每段仍要求连续命中——不是「只查单词在不在」。
// 选项同样逐条核对。
//
// 用法：node work/papers/check-single-stem.mjs
// 依赖：pdftotext（poppler）
import { execSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { LEDGER } from './ledger.mjs';

const DIR = resolve(dirname(fileURLToPath(import.meta.url)), '../../英语真题');

const norm = (s) => s
  .replace(/[‘’′]/g, "'")
  .replace(/[“”]/g, '"')
  .replace(/[—–]/g, '-')
  .replace(/！/g, '!')
  .replace(/？/g, '?')
  .replace(/，/g, ',')
  .replace(/\u00a0/g, ' ')
  .replace(/[ \t]+/g, ' ')
  .replace(/\s*\n\s*/g, ' ')
  .trim();

const squash = (s) => norm(s).replace(/ /g, '');

let fail = 0, segPass = 0, segTotal = 0;

for (const pid of ['p2122', 'p2223', 'p2324', 'p2425']) {
  const meta = (await import('./ledger.mjs')).PAPERS_META.find((p) => p.id === pid);
  const pdf = norm(execSync(`pdftotext -layout "${DIR}/${meta.file}" - 2>/dev/null`, { encoding: 'utf8' }));
  const pdfSquash = squash(pdf);
  const qs = LEDGER.filter((q) => q.p === pid && q.seg === '单选');

  for (const q of qs) {
    const segs = q.stemText.split(/_{2,}|\n/).map((s) => s.trim()).filter((s) => squash(s).length > 4);
    for (const seg of segs) {
      segTotal++;
      if (pdfSquash.includes(squash(seg))) segPass++;
      else { console.log(`✗ ${pid} 第 ${q.no} 题片段找不到：${seg.slice(0, 60)}`); fail++; }
    }
    for (const opt of q.opts) {
      if (!pdfSquash.includes(squash(opt))) {
        console.log(`✗ ${pid} 第 ${q.no} 题选项「${opt}」不在卷面`); fail++;
      }
    }
  }
}

console.log(`题干片段命中 ${segPass}/${segTotal}，问题 ${fail} 项`);
process.exit(fail ? 1 : 0);
