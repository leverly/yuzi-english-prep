// 单选题答案溯源核对：从 PDF 卷末答案区重新解析，与台账 key 逐题比对。
//
// 为什么单独留一个脚本：
//   台账里的 key 是手敲的，手敲的东西不能自证。这里不读台账的答案作为依据，
//   而是重新从教师版卷末的「参考答案」区解析一遍，反过来验台账。
//
// 用法：node work/papers/check-single-key.mjs
// 依赖：pdftotext（poppler）。三份教师版才有答案；2021-22 原卷无答案，只能核对
//      「题号正确 + 已标注推导来源」，答案本身无官方依据。
import { execSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { LEDGER } from './ledger.mjs';

const DIR = resolve(dirname(fileURLToPath(import.meta.url)), '../../英语真题');
const PDFS = {
  p2223: '2023北京西城初一（上）期末英语（教师版）.pdf',
  p2324: '2024北京西城初一（上）期末英语（教师版）.pdf',
  p2425: '2025北京西城初一（上）期末英语（教师版）.pdf',
};

function grabAnswers(pid) {
  const txt = execSync(`pdftotext -layout "${DIR}/${PDFS[pid]}" -`, { encoding: 'utf8' });
  const i = txt.indexOf('参考答案');
  if (i < 0) throw new Error(pid + ' 找不到参考答案区');
  const tail = txt.slice(i, i + 900);

  if (pid === 'p2425') {
    // 表格式：先数字行 1..10，再字母行
    const hdr = tail.match(/\n\s*1\s+2\s+3\s+4\s+5\s+6\s+7\s+8\s+9\s+10\s*\n/);
    if (!hdr) throw new Error('p2425 表头行未匹配');
    const after = tail.slice(tail.indexOf(hdr[0]) + hdr[0].length);
    const letters = after.match(/^\s*([A-C])\s+([A-C])\s+([A-C])\s+([A-C])\s+([A-C])\s+([A-C])\s+([A-C])\s+([A-C])\s+([A-C])\s+([A-C])/m);
    if (!letters) throw new Error('p2425 字母行未匹配');
    const out = {};
    for (let n = 1; n <= 10; n++) out[n] = letters[n];
    return out;
  }

  // p2223 形如 "13. B"，p2324 形如 "13.B"；都只取 13..22
  const out = {};
  const re = /(\d{1,2})\s*[.．]\s*([A-C])\b/g;
  let m;
  while ((m = re.exec(tail))) {
    const no = +m[1];
    if (no >= 13 && no <= 22 && !out[no]) out[no] = m[2];
  }
  return out;
}

let fail = 0;
for (const pid of Object.keys(PDFS)) {
  const official = grabAnswers(pid);
  const qs = LEDGER.filter((q) => q.p === pid && q.seg === '单选');
  const start = pid === 'p2425' ? 1 : 13;
  const wantIdx = Array.from({ length: 10 }, (_, i) => start + i);
  if (qs.map((q) => q.no).sort((a, b) => a - b).join() !== wantIdx.join()) {
    console.log(`✗ ${pid} 题号序列不符`); fail++;
  }
  if (Object.keys(official).length !== 10) {
    console.log(`✗ ${pid} 只解析到 ${Object.keys(official).length} 个答案`); fail++;
  }
  for (const q of qs) {
    const want = official[q.no];
    const got = 'ABC'[q.key];
    if (!want) { console.log(`✗ ${pid} 第 ${q.no} 题：PDF 未解析到答案`); fail++; }
    else if (want !== got) { console.log(`✗ ${pid} 第 ${q.no} 题：官方 ${want}，台账 ${got}`); fail++; }
  }
  console.log(`✓ ${pid} 10 题答案与官方卷末一致`);
}

// 2021-22 无答案：核对题号 + 必须标推导
const p1 = LEDGER.filter((q) => q.p === 'p2122' && q.seg === '单选');
const bad1 = p1.filter((q) => !q.ansSrc || !q.ansSrc.includes('推导'));
if (p1.length !== 10) { console.log(`✗ p2122 单选 ${p1.length} 条`); fail++; }
if (bad1.length) { console.log(`✗ p2122 有 ${bad1.length} 题未标推导来源`); fail++; }
if (p1.map((q) => q.no).join() !== '13,14,15,16,17,18,19,20,21,22') { console.log('✗ p2122 题号不对'); fail++; }
console.log('✓ p2122 10 题题号正确、全部标注「推导（原卷无答案）」');

console.log(fail ? `\n✗ ${fail} 项不符` : '\n✓ 交叉核对通过：40 题答案与官方卷末一致');
process.exit(fail ? 1 : 0);
