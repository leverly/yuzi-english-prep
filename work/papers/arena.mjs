// 语法训练舱：100 题闯关引擎（纯前端、零依赖、零素材）
//
// 设计口径（与站点其他页不同，故单独成文件）：
//   · 学习动作本身就是游戏动作：选对 = 点亮一个语法点；没有「答题外的奖励小游戏」
//   · 不做倒计时：这是巩固练习，不是考试；压力只来自连击，不来自秒表
//   · 答错不扣分、不中断：那道题隔 4 题回来一次（当场救赎），是否「点亮」按第一次答对算
//   · 数字全部派生：区题量取 GRAM100_ITEMS，段位阈值取总题数 × 每题经验，不写死魔数
//   · 三分之一的随机：选项顺序每局重排，防背位置；错因按「你选的那一项」给
//   · 进度双写：游戏进度存 yq-arena-v1；「累计正确率」仍按 yq-gram100-v1 写，
//     学情数据页照旧能读（同一套 12 类、同一把尺子，不混口径）

export const ARENA_CSS = `

/* ============================ 语法训练舱（100 题闯关） ============================ */
/* 站点其余页面保持浅色；这里是一台深色机柜：把「练习」做成可操作的对象，
   而不是再发一张白底题卡。token 全部以 --a- 开头，不污染全站。 */
.arena{
  scroll-margin-top:76px;   /* 站点顶栏 sticky，滚到机柜时别被它盖住 */
  --a-bg:#080d1c; --a-bg-2:#0e1630; --a-panel:#141d38; --a-panel-2:#1a2444;
  --a-line:rgba(148,163,184,.20); --a-line-2:rgba(148,163,184,.34);
  --a-text:#e9eefc; --a-text-2:#aab8d8; --a-text-3:#7b8aae;
  --a-cyan:#22d3ee; --a-violet:#a78bfa; --a-lime:#a3e635;
  --a-amber:#fbbf24; --a-rose:#fb7185; --a-ok:#34d399;
  background:
    radial-gradient(120% 80% at 50% -18%,#1b2a5e 0%,rgba(11,17,38,0) 62%),
    linear-gradient(180deg,#0a1024 0%,var(--a-bg) 100%);
  border:1px solid rgba(120,145,225,.26);
  border-radius:22px; overflow:hidden; color:var(--a-text);
  box-shadow:0 28px 64px -28px rgba(8,13,28,.62), inset 0 1px 0 rgba(255,255,255,.06);
  margin:26px 0 8px;
}
.arena-top{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 18px;
  border-bottom:1px solid var(--a-line);
  background:linear-gradient(180deg,rgba(255,255,255,.045),rgba(255,255,255,0))}
.arena-brand{display:flex;align-items:baseline;gap:9px;font-size:13.4px;font-weight:700;letter-spacing:.02em}
.arena-brand small{font-family:var(--mono);font-size:10px;font-weight:600;letter-spacing:.14em;color:var(--a-text-3)}
.ab-dot{width:7px;height:7px;border-radius:50%;background:var(--a-cyan);align-self:center;
  box-shadow:0 0 10px var(--a-cyan);animation:abPulse 2.6s ease-in-out infinite}
@keyframes abPulse{0%,100%{opacity:1}50%{opacity:.3}}
.arena-snd{width:34px;height:34px;border-radius:9px;border:1px solid var(--a-line-2);background:rgba(255,255,255,.04);
  color:var(--a-text-2);font-size:14px;cursor:pointer;display:grid;place-items:center;transition:.15s var(--ease)}
.arena-snd:hover{color:var(--a-text);border-color:var(--a-cyan)}
.arena-snd[aria-pressed="false"]{opacity:.42;text-decoration:line-through}

.arena-hud{display:flex;align-items:center;gap:18px;padding:14px 18px;flex-wrap:wrap;
  border-bottom:1px solid var(--a-line);background:rgba(6,10,24,.55)}
.hud-rank{display:flex;align-items:center;gap:10px;min-width:0;flex:1}
.hr-ico{width:34px;height:34px;flex:none;border-radius:10px;display:grid;place-items:center;font-size:16px;
  color:#08111f;background:linear-gradient(140deg,var(--a-cyan),var(--a-violet));
  box-shadow:0 0 18px -4px rgba(34,211,238,.7)}
.hr-main{display:flex;flex-direction:column;min-width:0;line-height:1.35}
.hr-main b{font-size:14px;font-weight:750;letter-spacing:.01em}
.hr-main small{font-size:11.6px;color:var(--a-text-3);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.hr-main small b{font-size:11.6px;color:var(--a-amber);font-weight:750}
.hud-meter{flex:0 0 min(300px,46%);min-width:170px}
.hm-top{display:flex;justify-content:space-between;align-items:baseline;gap:8px;
  font-size:11.6px;color:var(--a-text-3);margin-bottom:6px;font-variant-numeric:tabular-nums}
.hm-top b{font-size:14px;color:var(--a-text);font-weight:780}
.hm-bar{height:7px;border-radius:4px;background:rgba(148,163,184,.16);overflow:hidden}
.hm-bar i{display:block;height:100%;border-radius:4px;
  background:linear-gradient(90deg,var(--a-cyan),var(--a-violet));
  box-shadow:0 0 12px -2px rgba(34,211,238,.8);transition:width .5s var(--ease)}

.arena-stage{padding:20px 18px 22px}

/* ---------- 地图 ---------- */
.map-head{margin-bottom:14px}
.map-title{font-size:15.5px;font-weight:760;letter-spacing:-.01em}
.map-sub{font-size:12.4px;color:var(--a-text-3);line-height:1.65;margin-top:3px}
.zone-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(206px,1fr));gap:9px}
.zone{display:flex;flex-direction:column;gap:7px;padding:13px 14px;text-align:left;
  border:1px solid var(--a-line);border-radius:13px;background:linear-gradient(165deg,var(--a-panel),rgba(20,29,56,.55));
  color:var(--a-text);font-family:inherit;cursor:pointer;transition:.16s var(--ease)}
.zone:hover{border-color:rgba(34,211,238,.55);transform:translateY(-1px);
  box-shadow:0 12px 26px -14px rgba(34,211,238,.5)}
.zone:active{transform:translateY(0) scale(.994)}
.zone-top{display:flex;align-items:center;justify-content:space-between;gap:8px}
.zone-top b{font-size:13.6px;font-weight:720}
.zone-n{font-family:var(--mono);font-size:11.4px;color:var(--a-text-3);font-variant-numeric:tabular-nums}
.zone-ok{font-style:normal;font-size:10.6px;font-weight:700;letter-spacing:.04em;color:#08111f;
  background:var(--a-lime);border-radius:999px;padding:1px 7px}
.zone-lock{font-style:normal;font-size:10.6px;color:var(--a-text-3);border:1px solid var(--a-line-2);
  border-radius:999px;padding:1px 7px}
.zone-note{font-size:11.2px;color:var(--a-text-3);line-height:1.55;min-height:2.4em;
  display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.zone-bar{height:4px;border-radius:3px;background:rgba(148,163,184,.18);overflow:hidden;margin-top:1px}
.zone-bar i{display:block;height:100%;border-radius:3px;background:var(--a-cyan);
  box-shadow:0 0 8px -2px var(--a-cyan);transition:width .45s var(--ease)}
.zone.full{border-color:rgba(163,230,53,.42)}
.zone.full .zone-bar i{background:var(--a-lime);box-shadow:0 0 8px -2px var(--a-lime)}
.zone.boss{grid-column:1/-1;border-style:dashed;border-color:rgba(167,139,250,.42);
  background:linear-gradient(120deg,rgba(167,139,250,.10),rgba(34,211,238,.06))}
.zone.boss .zone-note{min-height:0;-webkit-line-clamp:none}
.zone.boss .zone-bar i{background:linear-gradient(90deg,var(--a-violet),var(--a-cyan))}
.zone.locked{cursor:not-allowed;opacity:.62}
.zone.locked:hover{transform:none;box-shadow:none;border-color:rgba(167,139,250,.42)}
.map-foot{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-top:14px;
  padding-top:13px;border-top:1px solid var(--a-line)}
.map-note{font-size:11.4px;color:var(--a-text-3)}
.map-actions{display:flex;gap:8px;flex-wrap:wrap}

.abtn{border:1px solid var(--a-line-2);background:rgba(255,255,255,.05);color:var(--a-text);
  border-radius:10px;padding:9px 15px;font-family:inherit;font-size:12.8px;font-weight:650;
  cursor:pointer;transition:.15s var(--ease);min-height:40px}
.abtn:hover{border-color:var(--a-cyan);color:#fff;background:rgba(34,211,238,.12)}
.abtn.primary{background:linear-gradient(135deg,var(--a-cyan),var(--a-violet));color:#08111f;border-color:transparent;
  font-weight:780;box-shadow:0 10px 24px -12px rgba(34,211,238,.85)}
.abtn.primary:hover{filter:brightness(1.06);color:#08111f}
.abtn.ghost{color:var(--a-text-3);border-color:var(--a-line)}
.abtn.ghost:hover{color:var(--a-rose);border-color:var(--a-rose);background:rgba(251,113,133,.1)}
.abtn[disabled]{opacity:.45;cursor:not-allowed}

/* ---------- 答题 ---------- */
.run-top{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:14px}
.run-zone{font-size:12.6px;font-weight:700;color:var(--a-cyan);letter-spacing:.02em}
.run-dots{display:flex;gap:4px;flex:1;min-width:80px}
.run-dot{height:5px;flex:1;border-radius:3px;background:rgba(148,163,184,.2);transition:.25s var(--ease)}
.run-dot.on{background:var(--a-text-2)}
.run-dot.ok{background:var(--a-ok);box-shadow:0 0 8px -2px var(--a-ok)}
.run-dot.no{background:var(--a-rose)}
.run-dot.retry{background:rgba(251,191,36,.35)}
.run-count{font-family:var(--mono);font-size:11.4px;color:var(--a-text-3);font-variant-numeric:tabular-nums;white-space:nowrap}
.combo{display:inline-flex;align-items:center;gap:5px;font-family:var(--mono);font-size:11.6px;font-weight:700;
  color:var(--a-amber);border:1px solid rgba(251,191,36,.4);border-radius:999px;padding:2px 9px;
  background:rgba(251,191,36,.1);white-space:nowrap}
.combo.hot{color:#08111f;background:var(--a-amber);border-color:transparent;animation:comboPop .32s var(--ease)}
@keyframes comboPop{0%{transform:scale(.86)}58%{transform:scale(1.12)}100%{transform:scale(1)}}
.run-exit{margin-left:auto;background:none;border:none;color:var(--a-text-3);font-family:inherit;font-size:12px;
  cursor:pointer;padding:4px 2px}
.run-exit:hover{color:var(--a-rose)}

.q-card{border:1px solid var(--a-line);border-radius:16px;padding:20px 20px 18px;
  background:linear-gradient(170deg,var(--a-panel-2),var(--a-panel) 62%)}
.q-tag{display:inline-flex;align-items:center;gap:6px;font-size:11px;letter-spacing:.03em;
  color:var(--a-text-3);margin-bottom:12px;flex-wrap:wrap}
.q-tag i{font-style:normal;color:var(--a-cyan);border:1px solid rgba(34,211,238,.35);
  border-radius:6px;padding:1px 7px;background:rgba(34,211,238,.08)}
.q-stem{font-size:17.5px;line-height:1.9;font-weight:520;color:var(--a-text);margin-bottom:18px;
  white-space:pre-line;letter-spacing:.002em}
.q-stem u{text-decoration:none;border-bottom:2px solid var(--a-cyan);padding:0 24px;
  box-shadow:0 2px 0 -1px rgba(34,211,238,.25)}
.q-opts{display:flex;flex-direction:column;gap:9px}
.q-opt{display:flex;align-items:flex-start;gap:12px;padding:13px 15px;width:100%;text-align:left;
  border:1px solid var(--a-line-2);border-radius:11px;background:rgba(255,255,255,.035);
  color:var(--a-text);font-family:inherit;font-size:15.2px;line-height:1.6;cursor:pointer;
  transition:.14s var(--ease);min-height:48px}
.q-opt:hover:not([disabled]){border-color:var(--a-cyan);background:rgba(34,211,238,.10);
  box-shadow:0 0 0 1px rgba(34,211,238,.25), 0 10px 22px -16px var(--a-cyan)}
.q-opt-k{flex:none;width:24px;height:24px;border-radius:7px;display:grid;place-items:center;
  font-family:var(--mono);font-size:12.4px;font-weight:750;color:var(--a-text-2);
  background:rgba(148,163,184,.16)}
.q-opt[disabled]{cursor:default}
.q-opt.right{border-color:var(--a-ok);background:rgba(52,211,153,.14)}
.q-opt.right .q-opt-k{background:var(--a-ok);color:#06131a}
.q-opt.wrong{border-color:var(--a-rose);background:rgba(251,113,133,.13)}
.q-opt.wrong .q-opt-k{background:var(--a-rose);color:#1a0710}
.q-opt .q-mark{margin-left:auto;font-size:13px;font-weight:800;flex:none;line-height:1.6}
.q-opt.right .q-mark{color:var(--a-ok)}
.q-opt.wrong .q-mark{color:var(--a-rose)}
.q-opt.shake{animation:qShake .34s var(--ease)}
@keyframes qShake{0%,100%{transform:translateX(0)}18%{transform:translateX(-6px)}42%{transform:translateX(5px)}66%{transform:translateX(-3px)}84%{transform:translateX(2px)}}

.q-fb{margin-top:16px;border-radius:12px;padding:14px 16px;font-size:13.6px;line-height:1.78;
  border-left:3px solid var(--a-line-2);background:rgba(255,255,255,.04);animation:fbIn .24s var(--ease)}
@keyframes fbIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
.q-fb.ok{border-left-color:var(--a-ok);background:rgba(52,211,153,.09)}
.q-fb.no{border-left-color:var(--a-rose);background:rgba(251,113,133,.09)}
.q-fb-h{display:flex;align-items:center;gap:8px;font-weight:760;font-size:14px;margin-bottom:7px}
.q-fb-h .mk{width:20px;height:20px;border-radius:50%;display:grid;place-items:center;font-size:11.5px;
  color:#06131a;flex:none;font-weight:800}
.q-fb.ok .mk{background:var(--a-ok)}
.q-fb.no .mk{background:var(--a-rose);color:#1a0710}
.q-fb b{font-weight:750;color:#fff}
.q-exp{margin-top:9px;padding:10px 12px;border-radius:9px;background:rgba(8,13,28,.55);
  border:1px solid var(--a-line);font-size:12.9px;line-height:1.72;color:var(--a-text-2)}
.q-exp b{color:var(--a-cyan);font-weight:750;margin-right:6px}
.q-src{font-size:11px;color:var(--a-text-3);margin-top:9px;padding-top:8px;border-top:1px dashed var(--a-line)}
.q-bar{display:flex;align-items:center;gap:10px;margin-top:16px;flex-wrap:wrap}
.q-bar-note{font-size:11.4px;color:var(--a-text-3);flex:1;min-width:120px}
.q-bar .abtn{margin-left:auto}

/* 星芒：答对时从选项边缘散出，纯 CSS 粒子 */
.burst{position:absolute;left:50%;top:50%;pointer-events:none;width:0;height:0}
.burst i{position:absolute;left:0;top:0;width:5px;height:5px;border-radius:50%;
  background:var(--a-ok);box-shadow:0 0 8px var(--a-ok);
  animation:burstOut .62s var(--ease) forwards}
@keyframes burstOut{
  0%{transform:translate(0,0) scale(1);opacity:1}
  100%{transform:translate(var(--bx),var(--by)) scale(.2);opacity:0}
}
.q-opt{position:relative}

/* ---------- 结算 ---------- */
.end-hero{display:flex;align-items:flex-end;gap:16px;flex-wrap:wrap;padding-bottom:14px;
  border-bottom:1px solid var(--a-line);margin-bottom:14px}
.end-n{font-size:46px;font-weight:820;letter-spacing:-.045em;line-height:.95;font-variant-numeric:tabular-nums;
  background:linear-gradient(120deg,var(--a-cyan),var(--a-violet));-webkit-background-clip:text;background-clip:text;
  -webkit-text-fill-color:transparent}
.end-n small{font-size:18px;font-weight:700;-webkit-text-fill-color:var(--a-text-3)}
.end-side{display:flex;flex-direction:column;gap:5px;padding-bottom:4px}
.end-t{font-size:13px;font-weight:700}
.end-s{font-size:12px;color:var(--a-text-3);line-height:1.6}
.end-chips{display:flex;flex-wrap:wrap;gap:5px;margin:2px 0 14px}
.chip{font-family:var(--mono);font-size:11px;padding:2px 7px;border-radius:6px;
  border:1px solid var(--a-line-2);color:var(--a-text-3)}
.chip.ok{color:var(--a-ok);border-color:rgba(52,211,153,.4)}
.chip.no{color:var(--a-rose);border-color:rgba(251,113,133,.4)}
.chip.fix{color:var(--a-amber);border-color:rgba(251,191,36,.42)}
.end-sec-t{font-size:12.4px;font-weight:700;color:var(--a-text-2);margin:14px 0 8px;letter-spacing:.02em}
.wrong-item{border:1px solid var(--a-line);border-radius:11px;padding:12px 14px;margin-bottom:8px;
  background:rgba(255,255,255,.03);font-size:13px;line-height:1.72}
.wrong-item .wi-h{display:flex;align-items:center;gap:7px;flex-wrap:wrap;margin-bottom:6px;
  font-size:11.4px;color:var(--a-text-3)}
.wrong-item .wi-h b{font-size:12.4px;color:var(--a-text)}
.wrong-item .wi-pick{color:var(--a-rose);font-weight:700}
.wrong-item .wi-key{color:var(--a-ok);font-weight:700}
.wrong-item.fixed{border-color:rgba(251,191,36,.34);background:rgba(251,191,36,.055)}
.wrong-item .wi-fix{font-size:10.6px;font-weight:750;color:#1a1206;background:var(--a-amber);
  border-radius:999px;padding:1px 7px}
.end-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:16px;padding-top:14px;border-top:1px solid var(--a-line)}

.arena-foot{padding:0 18px 16px;font-size:11.2px;color:var(--a-text-3);line-height:1.7}
.arena-foot b{color:var(--a-text-2);font-weight:650}

.q-retry{display:inline-flex;align-items:center;gap:6px;font-size:11.4px;font-weight:650;
  color:var(--a-amber);border:1px solid rgba(251,191,36,.42);border-radius:999px;
  padding:2px 9px;margin-bottom:10px;background:rgba(251,191,36,.10)}

@media (max-width:720px){
  .arena{margin:18px 0 6px;border-radius:16px}
  .arena-hud{padding:12px 14px;gap:12px}
  .hud-meter{flex:1 1 100%;min-width:0}
  .arena-stage{padding:16px 13px 18px}
  .zone-grid{grid-template-columns:1fr 1fr;gap:7px}
  .zone{padding:11px 11px}
  .zone-top b{font-size:12.6px}
  .zone-note{display:none}
  .zone.boss .zone-note{display:-webkit-box;-webkit-line-clamp:3}
  .q-card{padding:16px 15px}
  .q-stem{font-size:15.6px}
  .q-opt{font-size:14.4px;padding:12px 13px}
  .end-n{font-size:38px}
}
@media (prefers-reduced-motion: reduce){
  .ab-dot,.hm-bar i,.zone-bar i,.run-dot,.q-opt,.q-fb,.combo.hot{animation:none;transition:none}
  .burst i{display:none}
  .q-opt.shake{animation:none}
  .zone:hover{transform:none}
}

`;

export function arenaScript(bank) {
  return `<script>
(function(){
  var BANK = ${JSON.stringify(bank)};
  var LET = BANK.letters;
  var PFX = BANK.prefix || 'g100';
  var LS_GAME = BANK.gameKey;
  var LS_HIST = BANK.storeKey;
  var TOTAL = BANK.questions.length;
  var ZONES = BANK.fams;
  var RUN_SIZE = BANK.runSize;
  var MIX_SIZE = BANK.mixSize;
  var XP_OK = BANK.xpPer;
  var XP_FIX = BANK.xpFix;
  var XP_REP = BANK.xpRep;
  var SESSION_START = Date.now();
  var RM = false;
  try { RM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch(e){}

  var Q = {};
  BANK.questions.forEach(function(q){ Q[q.id] = q; });

  var stage = document.getElementById(PFX + '-body');
  var hudEl = document.getElementById('arena-hud');
  var sndEl = document.getElementById('arena-snd');
  if (!stage || !hudEl) return;

  /* ---------- 档位：阈值由总题数派生 ---------- */
  var MAXCORE = TOTAL * XP_OK;
  var RANKS = [
    { n: '语法学徒', xp: 0 },
    { n: '语法新兵', xp: Math.round(MAXCORE * 0.15) },
    { n: '语法巧手', xp: Math.round(MAXCORE * 0.40) },
    { n: '语法精锐', xp: Math.round(MAXCORE * 0.65) },
    { n: '语法大师', xp: Math.round(MAXCORE * 0.85) },
    { n: '语法宗师', xp: MAXCORE, full: true }
  ];

  /* ---------- 存档 ---------- */
  function blank(){ return { v:1, lit:{}, first:{}, xp:0, bestCombo:0, boss:0, sound:1 }; }
  function load(){
    try {
      var o = JSON.parse(localStorage.getItem(LS_GAME));
      if (o && typeof o === 'object') return o;
    } catch(e){}
    return blank();
  }
  var G = load();
  G.lit = G.lit || {}; G.first = G.first || {};
  if (typeof G.xp !== 'number') G.xp = 0;
  if (typeof G.bestCombo !== 'number') G.bestCombo = 0;
  if (G.sound === undefined) G.sound = 1;
  function saveG(){ try { localStorage.setItem(LS_GAME, JSON.stringify(G)); } catch(e){} }

  function litN(){
    var n = 0;
    for (var k in G.lit) { if (G.lit[k] && Q[k]) n++; }
    return n;
  }
  function zoneLit(z){
    var n = 0;
    z.ids.forEach(function(id){ if (G.lit[id]) n++; });
    return n;
  }
  function zonesStarted(){
    var n = 0;
    ZONES.forEach(function(z){ if (zoneLit(z) > 0) n++; });
    return n;
  }
  /* 终章解锁条件：点亮 30% 的题。原方案「每区至少 1 题」要 12 局才开得出来，
     第一周根本见不到；按总量 30% 大约 4~5 局，既够远也够得着。 */
  var BOSS_AT = Math.round(TOTAL * 0.3);
  var BOSS_PASS = 0.8;   // 终章通过线：一遍过 80%

  function rankInfo(){
    var lit = litN(), i = 0;
    for (var k = 0; k < RANKS.length; k++) {
      var r = RANKS[k];
      if (r.full) { if (lit >= TOTAL) i = k; }
      else if (G.xp >= r.xp) i = k;
    }
    var cur = RANKS[i];
    var nx = RANKS[Math.min(i + 1, RANKS.length - 1)];
    var pct = 0, hint = '';
    if (cur.full) {
      pct = 100; hint = '全部 ' + TOTAL + ' 个语法点已点亮';
    } else if (nx.full) {
      pct = Math.round((lit / TOTAL) * 100);
      hint = '再点亮 <b>' + (TOTAL - lit) + '</b> 题晋升「' + nx.n + '」';
    } else {
      pct = Math.round(((G.xp - cur.xp) / (nx.xp - cur.xp)) * 100);
      hint = '再 <b>' + (nx.xp - G.xp) + '</b> XP 晋升「' + nx.n + '」';
    }
    return { i: i, cur: cur, pct: Math.max(0, Math.min(100, pct)), hint: hint };
  }

  function renderHUD(){
    var rk = rankInfo(), lit = litN();
    var litPct = Math.round((lit / TOTAL) * 100);   // 条 = 点亮进度；段位进度只在文案里
    hudEl.innerHTML =
      '<div class="hud-rank">' +
        '<span class="hr-ico">' + (rk.i + 1) + '</span>' +
        '<span class="hr-main"><b>' + esc(rk.cur.n) + '</b><small>' + rk.hint + '</small></span>' +
      '</div>' +
      '<div class="hud-meter">' +
        '<div class="hm-top"><span>已点亮 <b>' + lit + '</b> / ' + TOTAL + '</span><span>' + litPct + '%</span></div>' +
        '<div class="hm-bar"><i style="width:' + litPct + '%"></i></div>' +
      '</div>';
  }

  /* ---------- 小工具 ---------- */
  function esc(s){
    return String(s).replace(/[&<>"']/g, function(c){
      return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
    });
  }
  function stemHTML(s){ return esc(s).replace(/_{2,}/g, '<u></u>'); }
  function shuffle(a){
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function expHTML(q){
    return q.exp ? '<div class="q-exp"><b>解析</b>' + esc(q.exp) + '</div>' : '';
  }
  function srcHTML(q){
    return '<div class="q-src">考点：' + esc(q.topic) + '　' + esc(q.note || '') + '</div>';
  }

  /* ---------- 音效：WebAudio 合成，不加载素材 ---------- */
  var AC = null;
  function ac(){
    if (AC) return AC;
    try {
      var C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      AC = new C();
    } catch(e){ AC = null; }
    return AC;
  }
  function beep(f, delay, dur, type, vol){
    var c = ac(); if (!c) return;
    try {
      var t0 = c.currentTime + delay;
      var o = c.createOscillator(), g = c.createGain();
      o.type = type || 'sine';
      o.frequency.setValueAtTime(f, t0);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(vol || 0.05, t0 + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g); g.connect(c.destination);
      o.start(t0); o.stop(t0 + dur + 0.03);
    } catch(e){}
  }
  function sfx(kind){
    if (!G.sound) return;
    if (kind === 'ok') { beep(660, 0, .09, 'sine', .05); beep(880, .07, .13, 'sine', .045); }
    else if (kind === 'no') { beep(196, 0, .13, 'triangle', .05); beep(147, .1, .16, 'triangle', .04); }
    else if (kind === 'fix') { beep(523, 0, .1, 'sine', .04); beep(784, .09, .14, 'sine', .04); }
    else if (kind === 'combo') { beep(784, 0, .08, 'sine', .04); beep(988, .08, .08, 'sine', .04); beep(1175, .16, .15, 'sine', .04); }
    else if (kind === 'win') { [523,659,784,1047].forEach(function(f, i){ beep(f, i * .09, .18, 'sine', .05); }); }
  }
  if (sndEl) {
    sndEl.onclick = function(){
      G.sound = G.sound ? 0 : 1;
      saveG();
      sndEl.setAttribute('aria-pressed', G.sound ? 'true' : 'false');
      sndEl.textContent = G.sound ? '♪' : '♪';
      if (G.sound) sfx('ok');
    };
    sndEl.setAttribute('aria-pressed', G.sound ? 'true' : 'false');
  }

  /* ---------- 星芒 ---------- */
  function burst(btn){
    if (!btn || RM) return;
    var b = document.createElement('span');
    b.className = 'burst';
    for (var i = 0; i < 8; i++) {
      var s = document.createElement('i');
      var a = Math.random() * Math.PI * 2, r = 26 + Math.random() * 32;
      s.style.setProperty('--bx', Math.round(Math.cos(a) * r) + 'px');
      s.style.setProperty('--by', Math.round(Math.sin(a) * r) + 'px');
      s.style.animationDelay = (Math.random() * 0.06) + 's';
      b.appendChild(s);
    }
    btn.appendChild(b);
    setTimeout(function(){ if (b.parentNode) b.parentNode.removeChild(b); }, 820);
  }

  /* ---------- 开局 ---------- */
  var run = null;

  function startRun(kind, famId){
    var ids = [], label = '';
    if (kind === 'zone') {
      var z = null;
      ZONES.forEach(function(x){ if (x.id === famId) z = x; });
      if (!z) return;
      var unlit = z.ids.filter(function(id){ return !G.lit[id]; });
      var pool = unlit.length ? unlit : z.ids;
      ids = shuffle(pool).slice(0, Math.min(RUN_SIZE, pool.length));
      label = z.name;
    } else if (kind === 'random') {
      var all = BANK.questions.map(function(q){ return q.id; });
      var un = all.filter(function(id){ return !G.lit[id]; });
      var p2 = un.length ? un : all;
      ids = shuffle(p2).slice(0, Math.min(MIX_SIZE, p2.length));
      label = '随机 ' + MIX_SIZE + ' 题';
    } else {
      ids = shuffle(BANK.questions.map(function(q){ return q.id; })).slice(0, MIX_SIZE);
      label = '终章 · 混合战场';
    }
    if (!ids.length) return;
    run = {
      kind: kind, famId: famId, label: label, plan: ids.length,
      queue: ids.map(function(id){ return { id: id, retry: false, ans: null }; }),
      idx: 0, firstOk: 0, fixed: 0, xp: 0, combo: 0, maxCombo: 0,
      wrong: [], started: Date.now(), saved: false, rankBefore: rankInfo().i
    };
    renderQ();
    try {
      var shell = stage.closest('.arena') || stage;
      shell.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' });
    } catch(e){}
  }

  /* ---------- 答题界面 ---------- */
  function dotsHTML(){
    var html = '';
    for (var i = 0; i < run.queue.length; i++) {
      var e = run.queue[i], cls = 'run-dot';
      if (e.ans) cls += e.ans.ok ? ' ok' : ' no';
      else if (i === run.idx) cls += ' on';
      else if (e.retry) cls += ' retry';
      html += '<span class="' + cls + '"></span>';
    }
    return html;
  }

  function renderQ(){
    if (!run) return renderMap();
    var cur = run.queue[run.idx];
    if (!cur) return renderResult();
    var q = Q[cur.id];
    if (!cur.ord) cur.ord = shuffle([0,1,2,3].slice(0, q.opts.length));
    var ans = cur.ans;
    var okD = cur.ord.indexOf(q.key);
    var retryNote = cur.retry
      ? '<div class="q-retry">这题刚才错过了 · 再答一次</div>' : '';

    // 显示顺序 = cur.ord（打乱后的原下标）；判分与错因都按原下标找，别拿显示位当原下标
    var optsHTML = cur.ord.map(function(orig, d){
      var text = q.opts[orig], cls = 'q-opt', mark = '';
      if (ans) {
        if (orig === q.key) { cls += ' right'; mark = '✓'; }
        else if (orig === ans.orig) { cls += ' wrong'; mark = '✕'; }
      }
      return '<button class="' + cls + '" data-d="' + d + '"' + (ans ? ' disabled' : '') + '>' +
        '<span class="q-opt-k">' + LET[d] + '</span><span>' + esc(text) + '</span>' +
        (mark ? '<span class="q-mark">' + mark + '</span>' : '') +
      '</button>';
    }).join('');

    var fb = '';
    if (ans) {
      if (ans.ok) {
        fb = '<div class="q-fb ok" role="status" aria-live="polite"><div class="q-fb-h"><span class="mk">✓</span>' +
          (cur.retry ? '补回来了' : '答对了') + '</div>' +
          '正确答案 <b>' + LET[okD] + '. ' + esc(q.opts[q.key]) + '</b>' + expHTML(q) + srcHTML(q) + '</div>';
      } else {
        var why = q.err[ans.orig];
        fb = '<div class="q-fb no" role="status" aria-live="polite"><div class="q-fb-h"><span class="mk">✕</span>差一点</div>' +
          '你选了 <b>' + LET[ans.d] + '. ' + esc(q.opts[ans.orig]) + '</b>' +
          (why ? '<div style="margin-top:5px">→ ' + esc(why) + '</div>' : '') +
          '<div style="margin-top:7px">正确答案是 <b>' + LET[okD] + '. ' + esc(q.opts[q.key]) + '</b></div>' +
          expHTML(q) + srcHTML(q) + '</div>';
      }
    }

    var comboHTML = run.combo >= 2
      ? '<span class="combo' + (run.combo >= 4 ? ' hot' : '') + '">连击 x' + run.combo + '</span>' : '';
    var last = run.idx === run.queue.length - 1;
    var bar = '<div class="q-bar">' +
      '<span class="q-bar-note">' + (ans
        ? (ans.ok
            ? (cur.retry ? '补对点亮了，但不算「一遍过」' : '点亮一个语法点 · 答对就往下走')
            : '这题会隔几题回来一次，不用急着记住')
        : '选一个，立即判分') + '</span>' +
      (ans ? '<button class="abtn primary" id="arena-next">' + (last ? '看结算' : '下一题 →') + '</button>' : '') +
    '</div>';

    stage.innerHTML =
      '<div class="run-top">' +
        '<span class="run-zone">' + esc(run.label) + '</span>' +
        '<span class="run-dots">' + dotsHTML() + '</span>' +
        comboHTML +
        '<span class="run-count">第 ' + Math.min(run.idx + 1, run.queue.length) + ' / ' + run.queue.length + '</span>' +
        '<button class="run-exit" id="arena-exit">← 地图</button>' +
      '</div>' +
      '<div class="q-card">' +
        '<div class="q-tag"><i>' + esc(q.famName) + '</i><span>第 ' + q.no + ' 题</span></div>' +
        retryNote +
        '<div class="q-stem">' + stemHTML(q.stem) + '</div>' +
        '<div class="q-opts">' + optsHTML + '</div>' +
        fb + bar +
      '</div>';

    stage.querySelectorAll('.q-opt').forEach(function(b){
      b.onclick = function(){ pick(+b.dataset.d, b); };
    });
    if (ans) {
      var fbEl = stage.querySelector('.q-fb');
      if (fbEl) try { fbEl.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'nearest' }); } catch(e){}
    }
    var nx = document.getElementById('arena-next');
    if (nx) nx.onclick = advance;
    var ex = document.getElementById('arena-exit');
    if (ex) ex.onclick = renderMap;
  }


  /* ---------- 判分 ---------- */
  function comboBonus(c){ return c >= 8 ? 10 : c >= 5 ? 6 : c >= 3 ? 3 : 0; }

  function pick(d, btn){
    var cur = run.queue[run.idx];
    if (!cur || cur.ans) return;
    var q = Q[cur.id];
    var orig = cur.ord[d];
    var ok = orig === q.key;
    cur.ans = { d: d, orig: orig, ok: ok };

    var wasLit = !!G.lit[cur.id];
    var gain = 0;

    if (ok) {
      run.combo++;
      if (run.combo > run.maxCombo) run.maxCombo = run.combo;
      if (!cur.retry) {
        // 「一遍过」= 本局第一次作答就答对，与以前是否点亮无关。
        // 终章抽到的题常常是已点亮的老题，若这里只对新题计数，会出现
        // 「显示 16/20 却判没过」——两处口径必须先统一。
        run.firstOk++;
        if (!wasLit) { G.first[cur.id] = 1; G.lit[cur.id] = 1; gain = XP_OK + comboBonus(run.combo); }
        else { gain = XP_REP; }
      } else {
        // 只有「本该点亮但第一次答错」的题补回来才算 fixed；
        // 早就点亮过的老题再答一次，只是复习，不进本局战果
        if (!wasLit) { run.fixed++; G.lit[cur.id] = 1; gain = XP_FIX; }
        else gain = XP_REP;
        // 标到原始那条上：结算页据此把「补回来的」与「仍然错的」分开
        run.queue.forEach(function(e){ if (e.id === cur.id && !e.retry) e.fixed = true; });
      }
      run.xp += gain; G.xp += gain;
      sfx(cur.retry ? 'fix' : 'ok');
      if (run.combo === 3 || run.combo === 5 || run.combo === 8) sfx('combo');
    } else {
      run.combo = 0;
      sfx('no');
      if (!cur.retry) {
        var dup = false;
        for (var i = run.idx + 1; i < run.queue.length; i++) if (run.queue[i].id === cur.id) dup = true;
        if (!dup) {
          var at = Math.min(run.idx + 4, run.queue.length);
          run.queue.splice(at, 0, { id: cur.id, retry: true, ans: null });
        }
        run.wrong.push({ id: cur.id, d: d, orig: orig });
      }
    }
    saveG();
    renderHUD();
    renderQ();
    if (ok && btn) {
      var right = stage.querySelector('.q-opt.right');
      burst(right || btn);
    }
  }

  function advance(){
    var cur = run && run.queue[run.idx];
    if (!cur || !cur.ans) return;
    run.idx++;
    renderQ();
  }

  /* ---------- 地图 ---------- */
  function renderMap(){
    // 中途退出：已答的题要记进学情，否则「答了 5 题回地图」这 5 题永远不算数
    if (run && !run.saved) {
      var any = run.queue.some(function(e){ return !e.retry && e.ans; });
      if (any) writeHistory();
    }
    run = null;
    renderHUD();
    var started = zonesStarted(), zn = ZONES.length, lit0 = litN(), bossOk = lit0 >= BOSS_AT;
    var zonesHTML = ZONES.map(function(z){
      var n = zoneLit(z), full = n === z.ids.length;
      var pct = Math.round((n / z.ids.length) * 100);
      return '<button class="zone' + (full ? ' full' : '') + '" data-zone="' + z.id + '">' +
        '<span class="zone-top"><b>' + esc(z.name) + '</b>' +
          (full ? '<i class="zone-ok">全亮</i>' : '<span class="zone-n">' + n + ' / ' + z.ids.length + '</span>') +
        '</span>' +
        '<span class="zone-note">' + esc(z.note || '') + '</span>' +
        '<span class="zone-bar"><i style="width:' + pct + '%"></i></span>' +
      '</button>';
    }).join('');

    var bossHTML = '<button class="zone boss' + (bossOk ? '' : ' locked') + '" data-boss="1">' +
      '<span class="zone-top"><b>终章 · 混合战场</b>' +
        (bossOk ? '<span class="zone-n">' + MIX_SIZE + ' 题</span>' : '<i class="zone-lock">未解锁</i>') +
      '</span>' +
      '<span class="zone-note">' + (bossOk
        ? '十二个语法区混在一起，' + MIX_SIZE + ' 题。检验是不是真会了，而不是刚背完。'
        : '先点亮 ' + BOSS_AT + ' 个语法点再开战（已点亮 ' + lit0 + ' / ' + BOSS_AT + '）') + '</span>' +
      '<span class="zone-bar"><i style="width:' + Math.round(Math.min(1, lit0 / BOSS_AT) * 100) + '%"></i></span>' +
    '</button>';

    stage.innerHTML =
      '<div class="map-head"><div class="map-title">选一个语法区开局</div>' +
      '<div class="map-sub">每局最多 ' + RUN_SIZE + ' 题，先出还没点亮的。答错不扣分，那道题隔几题会回来一次。</div></div>' +
      '<div class="zone-grid">' + zonesHTML + bossHTML + '</div>' +
      '<div class="map-foot"><span class="map-note">' +
        (litN() >= TOTAL ? '整份练习卷已全部点亮 · ' : '点亮 = 这道题答对过（当场补回也算）· ') +
        '进度存在这台设备</span>' +
      '<span class="map-actions"><button class="abtn" id="arena-rand">随机 ' + MIX_SIZE + ' 题</button></span></div>';

    stage.querySelectorAll('[data-zone]').forEach(function(b){
      b.onclick = function(){ startRun('zone', b.dataset.zone); };
    });
    var boss = stage.querySelector('[data-boss]');
    if (boss) boss.onclick = function(){ if (bossOk) startRun('boss'); };
    document.getElementById('arena-rand').onclick = function(){ startRun('random'); };
    if (run === null) { /* map idle */ }
  }

  /* ---------- 结算 ---------- */
  function writeHistory(){
    if (!LS_HIST || run.saved) return;
    run.saved = true;
    var store;
    try { store = JSON.parse(localStorage.getItem(LS_HIST)) || { rounds: [], fam: {} }; }
    catch(e){ store = { rounds: [], fam: {} }; }
    store.rounds = store.rounds || []; store.fam = store.fam || {};
    var n = 0, ok = 0;
    run.queue.forEach(function(e){
      if (e.retry || !e.ans) return;
      n++;
      var fam = Q[e.id].fam;
      store.fam[fam] = store.fam[fam] || { total: 0, ok: 0 };
      store.fam[fam].total++;
      if (e.ans.ok) { ok++; store.fam[fam].ok++; }
    });
    if (n) {
      store.rounds.push({ at: Date.now(), n: n, ok: ok, mode: run.kind });
      try { localStorage.setItem(LS_HIST, JSON.stringify(store)); } catch(e){}
    }
  }

  function renderResult(){
    var snap = run;               // 结算按钮要用，先存下来（结尾会清 run）
    writeHistory();
    if (run.maxCombo > G.bestCombo) G.bestCombo = run.maxCombo;
    var rkAfter = rankInfo().i;
    var plan = run.plan;
    var planEntries = run.queue.filter(function(e){ return !e.retry; });
    var firstOk = planEntries.filter(function(e){ return e.ans && e.ans.ok; }).length;
    var passLine = Math.ceil(plan * BOSS_PASS);
    // 判定与显示必须同源：都读 firstOk / plan，不能一个读 run.firstOk 一个重算
    var bossPassed = plan > 0 && firstOk >= passLine;
    if (run.kind === 'boss' && bossPassed) G.boss = 1;
    saveG();
    renderHUD();

    var xp = run.xp, combo = run.maxCombo;

    var chips = planEntries.map(function(e){
      var cls = e.ans ? (e.ans.ok ? 'ok' : (e.fixed ? 'fix' : 'no')) : '';
      return '<span class="chip ' + cls + '">' + e.id.replace(/^g/, '') + '</span>';
    }).join('');

    var fixedSet = {};
    planEntries.forEach(function(e){ if (e.fixed) fixedSet[e.id] = 1; });
    var wrongHTML = run.wrong.map(function(w){
      var q = Q[w.id];
      var why = q.err[w.orig];
      var fixed = !!fixedSet[w.id];
      return '<div class="wrong-item' + (fixed ? ' fixed' : '') + '">' +
        '<div class="wi-h"><b>' + esc(q.famName) + '</b> · 第 ' + q.no + ' 题' +
          (fixed ? '<span class="wi-fix">已补回</span>' : '') +
          '<span class="wi-pick">你选了「' + esc(q.opts[w.orig]) + '」</span>' +
          '<span class="wi-key">正确「' + esc(q.opts[q.key]) + '」</span></div>' +
        '<div style="color:var(--a-text);margin-bottom:5px">' + esc(q.stem) + '</div>' +
        (why ? '<div>→ ' + esc(why) + '</div>' : '') +
        expHTML(q) +
      '</div>';
    }).join('');

    var zoneNow = null;
    if (run.kind === 'zone') {
      ZONES.forEach(function(z){ if (z.id === run.famId) zoneNow = z; });
    }
    var fullLine = zoneNow && zoneLit(zoneNow) === zoneNow.ids.length
      ? '<div class="end-s" style="color:var(--a-lime)">「' + esc(zoneNow.name) + '」全亮：' + zoneNow.ids.length + ' 题都点亮了。</div>' : '';

    var rankLine = rkAfter > run.rankBefore
      ? '<div class="end-s" style="color:var(--a-amber)">段位提升 → ' + esc(RANKS[rkAfter].n) + '</div>' : '';

    var bossLine = run.kind === 'boss'
      ? (bossPassed
          ? '<div class="end-s" style="color:var(--a-lime)">终章通过：一遍过 ' + firstOk + ' / ' + plan + '（线是 ' + passLine + '）</div>'
          : '<div class="end-s">终章还没过：一遍过要到 ' + passLine + ' 题，本局 ' + firstOk + ' 题。再来一次。</div>')
      : '';

    var rest = '';
    if (Date.now() - run.started > 0 && (Date.now() - SESSION_START) > 20 * 60 * 1000) {
      rest = '<div class="end-s" style="margin-top:10px">已经练了 ' + Math.round((Date.now() - SESSION_START) / 60000) +
        ' 分钟。站起来看看远处，再回来接着闯。</div>';
    }

    var againLabel = run.kind === 'zone' ? '再来一局' : (run.kind === 'boss' ? '再战终章' : '再来一局');

    stage.innerHTML =
      '<div class="end-hero">' +
        '<span class="end-n">' + firstOk + '<small> / ' + plan + '</small></span>' +
        '<span class="end-side"><span class="end-t">一遍过</span>' +
          '<span class="end-s">本局 +' + xp + ' XP · 最高连击 x' + combo +
          (run.fixed ? ' · 补回 ' + run.fixed + ' 题' : '') + '</span>' +
          rankLine + bossLine + fullLine + rest +
        '</span>' +
      '</div>' +
      '<div class="end-chips">' + chips + '</div>' +
      '<div class="end-s" style="margin-top:-6px;margin-bottom:4px">数字是卷面题号：' +
        '<span class="chip ok" style="margin:0 2px">一遍对</span>' +
        '<span class="chip fix" style="margin:0 2px">补回</span>' +
        '<span class="chip no" style="margin:0 2px">仍错</span></div>' +
      (wrongHTML
        ? '<div class="end-sec-t">本局错过的题' +
          (run.fixed ? '（' + run.fixed + ' 题已当场补回）' : '') +
          ' · 都会再出</div>' + wrongHTML
        : '<div class="end-s">这一局没错题。</div>') +
      '<div class="end-actions">' +
        '<button class="abtn primary" id="arena-again">' + againLabel + '</button>' +
        '<button class="abtn" id="arena-map">回到地图</button>' +
      '</div>';

    document.getElementById('arena-map').onclick = renderMap;

    if (run.kind === 'boss' && G.boss) sfx('win');
    else if (firstOk === plan) sfx('win');
    run = null;
    // 结算按钮重新绑定：此刻 run 已清空，必须用快照决定「再来一局」开哪个范围
    document.getElementById('arena-again').onclick = function(){
      if (snap.kind === 'zone') startRun('zone', snap.famId);
      else if (snap.kind === 'boss') startRun('boss');
      else startRun('random');
    };
  }

  /* ---------- 键盘 ---------- */
  document.addEventListener('keydown', function(e){
    if (!run) return;
    var cur = run.queue[run.idx];
    if (!cur) return;
    var k = e.key;
    if (/^[1-4]$/.test(k)) { e.preventDefault(); pick(+k - 1); return; }
    var p = LET.indexOf(k.toUpperCase());
    if (p >= 0 && p < Q[cur.id].opts.length) { e.preventDefault(); pick(p); return; }
    if (k === 'Enter' || k === ' ') {
      if (cur.ans) { e.preventDefault(); advance(); }
      else { e.preventDefault(); }
    }
    if (k === 'Escape') { e.preventDefault(); renderMap(); }
  });

  /* ---------- 启动 ---------- */
  renderHUD();
  renderMap();
})();
<\/script>`;
}
