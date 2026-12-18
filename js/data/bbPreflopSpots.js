// MacauEdge 50/100 — Big Blind (BB) Preflop Defense & Squeeze First-Principles Engine
// Focuses on WHY each hand class Squeezes / 3-Bets / Calls / Folds in Macau 50/100 9-max (5% Cap 5BB rake),
// rather than asking players to memorize 169-cell charts by rote.

import { gridIndexToLabel, parseRange } from '../engine/cards.js';

export const BB_PREFLOP_ACTIONS = {
  value_3b: { id: 'value_3b', label: '价值挤压 / 3-Bet', short: '价值挤压', color: '#f43f5e' },
  bluff_3b: { id: 'bluff_3b', label: '阻断诈唬挤压 / 轻 3-Bet', short: '阻断挤压', color: '#f59e0b' },
  call: { id: 'call', label: '赔率平跟（或免费过牌）', short: '平跟防守', color: '#10b981' },
  fold: { id: 'fold', label: '受抽水/位置惩罚弃牌', short: '弃牌止损', color: '#334155' },
};

export const BB_PREFLOP_SPOTS = [
  {
    id: 'bb_pf_utg',
    badge: '场景 1 · 单挑紧开',
    title: 'UTG 紧开 3.5BB → 大盲单挑防守（150BB 深筹）',
    situation: '9人桌 UTG 开 3.5BB，全场弃牌到大盲（BB）',
    potOdds: '需补 2.5BB 抢 7.5BB（理论门槛 33.3%，叠加 5% 抽水实际约 37%）',
    sizingRule: '3-Bet 尺度：13BB–14BB（无位置打 3.8x–4x，不给对手便宜进池）',
    corePrinciples: [
      '前位开局极紧（约 12–14%）：绝不拿 AJo、KQo、QJo 等容易被主导的大牌去 3-Bet 自杀，只平跟或直接弃。',
      '极化 3-Bet 结构：价值只打 QQ+/AK（加部分 JJ/AQs），诈唬只挑 A5s–A4s、K5s 这类「带 A/K 高张阻断 + 翻后能中坚果花/顺」的同花牌。',
      '5% 抽水一刀切砍底部：像 K9o、Q9o、J8o、T8o 在无抽水线上能跟，在澳门 50/100 翻后无位置被主导又交 5% 水，直接干脆弃牌！',
      '同花连张与口袋对（77–22、98s–65s）保留平跟：150BB 深筹对抗 UTG 超强范围，中暗三/隐蔽顺子能直接清对手 AA/KK 整条筹码。',
    ],
    ranges: {
      value_3b: 'AA-QQ, AKs, AKo, JJ:0.5, AQs:0.6',
      bluff_3b: 'A5s, A4s, K5s:0.6, 76s:0.4',
      call: 'JJ:0.5, TT-22, AQs:0.4, AJs-A6s, A3s-A2s, KQs-K9s, QJs-Q9s, JTs-J9s, T9s-T8s, 98s-54s, AQo-AJo, KQo',
    },
    handLogicOverrides: {
      A5s: '教科书级阻断轻 3-Bet！手里一张 A 直接删掉 UTG 25% 的 AA/AK 坚果；万一被跟注，翻后还有坚果同花和轮子顺听牌兜底，不会像 AJo 那样中顶对踢脚被碾压。',
      AJo: '典型被主导陷阱：UTG 范围里有海量 AA/KK/QQ/AK/AQ，你拿 AJo 3-Bet 只会逼弃更弱的牌、留下全压死你的强牌；直接平跟控池即可。',
      KQo: '同理，对抗 UTG 紧范围只能平跟抓单对，绝不拿来 3-Bet 隔离出纯强范围。',
      '87s': '150BB 深筹打 UTG 是极佳平跟牌（高隐含赔率清对手 AA/KK），绝不拿去 3-Bet 浪费翻牌赔率。',
    },
  },
  {
    id: 'bb_pf_btn',
    badge: '场景 2 · 宽开反击',
    title: 'BTN 偷盲开 3BB → 大盲宽防守与反击（150BB 深筹）',
    situation: '前位全弃，BTN 开 3BB 偷盲，SB 弃牌到大盲（BB）',
    potOdds: '需补 2BB 抢 6.5BB（理论门槛 30.8%，叠加 5% 抽水实际约 34.5%）',
    sizingRule: '3-Bet 尺度：12BB–13BB（4x 左右，直接把翻前死钱 0 抽水收进兜里）',
    corePrinciples: [
      '对抗 BTN 40%+ 宽范围，价值 3-Bet 大幅拓宽：99+/AJs+/KQs/AQo+ 全是清晰价值 3-Bet，惩罚按钮位大量边缘牌。',
      '为什么 3-Bet 诈唬要选「中低同花高张（A7s–A2s、K8s–K5s、Q8s、J8s）」+「顶层非同花阻断（KTo/QJo/ATo）」？因为它们既挡 BTN 的顶层跟注/4-Bet 牌，又有足够可玩性。',
      '抽水过滤线：哪怕赔率只要 31%，非同花低杂牌（96o、86o、75o、K5o–K2o、Q6o–Q2o）因为无位置实现率极低 + 5% 抽水，果断弃牌不恋战。',
      '同花任意连张与口袋对全部保留：面对 BTN 宽范围，所有口袋对和绝大多数同花牌（甚至 T7s、96s、85s）都能轻松平跟盈利。',
    ],
    ranges: {
      value_3b: 'AA-99, AKs-AJs, KQs-KJs, QJs, AKo-AQo, AJo:0.5',
      bluff_3b: 'A9s-A2s:0.5, K8s-K5s, Q8s, J8s, T8s:0.5, 97s:0.5, KJo:0.5, KTo:0.6, QJo:0.5, A9o:0.5',
      call: '88-22, ATs, A9s-A2s:0.5, KTs-K9s, K4s-K2s, QTs-Q9s, Q7s-Q4s, JTs-J9s, J7s, T9s, T7s, 98s, 96s, 87s-54s, 86s, 75s, 64s, AJo:0.5, ATo-A7o, KQo, KJo:0.5, K9o, QJo:0.5, QTo-Q9o, JTo-J9o, T9o',
    },
    handLogicOverrides: {
      KTo: '在按钮位宽开局面前，KTo 平跟翻后无位置难打，但拿来 3-Bet 时手里 K 阻断对手 KK/AK/KQ，翻前直接逼弃大量弱同花与小牌收 0 抽水死钱！',
      '99': '对抗 BTN 宽开，99 绝对不能怂着只平跟——3-Bet 到 12BB 能直接向大量 88–55、AJo、KQo、QJs 收取巨额价值并剥夺按钮位免费看牌权。',
      K4o: '很多线上教程教你守 K4o，但在澳门 5% 抽水 + 无位置环境下，K4o 中了 K 经常踢脚被反杀、没中就白交死钱，直接弃牌反而多赢钱。',
    },
  },
  {
    id: 'bb_pf_sqz1',
    badge: '场景 3 · 1开1跟挤压',
    title: 'CO 开 3.5BB + BTN 平跟 → 大盲标准挤压（Squeeze，160BB）',
    situation: 'CO 开 3.5BB，BTN 平跟 3.5BB，SB 弃牌，轮到 BB（死钱已达 8.5BB）',
    potOdds: '平跟需 2.5BB 抢 11BB（仅 22.7%），挤压到 17BB 只要双方合计弃牌 >65% 即直接印钞！',
    sizingRule: '挤压尺度：16BB–18BB（4x 开局 + 1.5x 跟注者，彻底掐死 BTN 的赔率跟注）',
    corePrinciples: [
      '「夹心饼干」数学红利：BTN 只是平跟，说明 BTN 范围已经封顶（几乎没有 AA/KK/QQ/AK）！你一挤压，CO 面对身后还有 BTN 夹击也被迫大幅弃牌！',
      '记住挤压选牌铁律——「顶部线性价值 + 高张阻断诈唬，中腰同花连张全留着便宜平跟」：绝对不要拿 76s/65s/55 去挤压！',
      '为什么 Bluff Squeeze 选 A5s–A2s、AJo、KQo、KJs？因为 BTN 的平跟范围堆满了中对（77–TT）和同花百老汇（QJs/JTs），你握着 A/K 既挡住 CO 的 4-Bet 坚果，又在翻前靠 18BB 重锤把 BTN 整片封顶范围直接打飞（0 抽水纯赚 8.5BB 死钱！）。',
      '严禁小尺度挤压（比如只打 11BB）：11BB 会同时把 CO 和 BTN 都拉进 3 人 3-Bet 池，让你无位置陷入地狱！',
    ],
    ranges: {
      value_3b: 'AA-TT, AKs-AJs, KQs, AKo-AQo',
      bluff_3b: 'A5s-A2s, KJs-KTs, QJs:0.6, AJo, KQo:0.7, ATo:0.5',
      call: '99-22, ATs-A6s, K9s-K7s, QJs:0.4, QTs-Q9s, JTs-J9s, T9s-T8s, 98s-54s, 86s, 75s, KQo:0.3, KJo, QJo, JTo',
    },
    handLogicOverrides: {
      AJo: '单挑打 UTG 不能 3-Bet，但在这里（CO 开 + BTN 跟）AJo 是顶级阻断挤压牌！它平跟打 3 人无位置池极易被顺子/两对反杀，但挤压到 17BB 直接靠 A 阻断把 8.5BB 死钱 0 抽水收进兜里！',
      '55': '绝对不要挤压！平跟只需 2.5BB 看 11BB 底池，160BB 深筹中暗三直接清台，完美隐含赔率平跟牌。',
      '76s': '不要拿同花连张做挤压诈唬！它不阻断任何 AA/KK/AK，翻前被 4-Bet 只能含泪扔掉；平跟 2.5BB 看 3 人底池才是印钞打法。',
      KTs: '极佳的阻断挤压牌：手里 K 阻断 CO 的 KK/AK，且万一被 BTN 或 CO 跟进，翻后同花+顺子可玩性远胜非同花杂牌。',
    },
  },
  {
    id: 'bb_pf_sqz3',
    badge: '场景 4 · 澳门超级死钱池',
    title: 'HJ 开 3.5BB + CO/BTN/SB 三人全跟 → 大盲核弹级挤压（180BB）',
    situation: '澳门 50/100 最高频名场面！HJ 开 3.5BB，后面 3 人一路平跟，底池已有 15BB 死钱！',
    potOdds: '平跟需 2.5BB 抢 17.5BB（仅需 14.3%！），挤压到 21BB 一旦全清翻前 0 抽水狂赚 +15BB！',
    sizingRule: '核弹挤压尺度：20BB–23BB（绝不手软！面对 3 个粘人老板，打 14BB 只会演变成 4 人巨池）',
    corePrinciples: [
      '牌桌上有 15BB 死钱（1,500 HKD）等着被 0 抽水收割！3 个平跟者范围全被封顶（没人拿 AA/KK 连续平跟 3 家），这是全扑克界最暴利的挤压窗口。',
      '挤压范围向「高张强阻断 + 线性价值」集中：JJ+/AK/AQs/AJs/KQs 全是必挤压价值；诈唬挤压极度挑剔，只用带 A 的强阻断（A5s–A4s、AQo/AJo）——因为面对 3 个老板，被其中 1 人跟进的概率比单挑高得多，纯垃圾牌挤压极易翻车！',
      '平跟范围迎来「超级大赦」：只需 2.5BB 看 17.5BB 的 7:1 超高赔率！所有口袋对（TT–22）、所有同花 A（ATs–A2s）、所有同花连张/隔张（KTs–K6s、Q9s+、J8s+、T8s+、97s+、86s+、75s+、54s）全部低成本进池抓大鱼！',
      '依然铁血弃掉垃圾非同花（A9o–A2o、K9o、Q9o、J8o）：多人池非同花单对极易被撞两对/同花反杀（反向隐含赔率极惨），赔率再好也别碰！',
    ],
    ranges: {
      value_3b: 'AA-JJ, AKs-AJs, KQs, AKo-AQo',
      bluff_3b: 'A5s-A4s, KJs:0.6, AJo:0.6, KQo:0.5',
      call: 'TT-22, ATs-A6s, A3s-A2s, KJs:0.4, KTs-K5s, QJs-Q8s, JTs-J8s, T9s-T7s, 98s-97s, 87s-54s, 86s, 75s, 64s, KQo:0.5, KJo, QJo, JTo',
    },
    handLogicOverrides: {
      JJ: '千万别偷懒平跟打 5 人底池！JJ 在 5 人翻牌圈极难受（随便掉一张 A/K/Q 就废了），必须核弹挤压到 21BB，要么翻前直接 0 抽水净收 15BB 死钱，要么单挑低 SPR 拿大超对碾压！',
      A7o: '看着 7:1 赔率心痒痒？大错特错！5 人底池里 A7o 中了 A 几乎必输给更高踢脚的 Ax 或两对，这是澳门最经典的「赔率诱饵陷阱」，果断秒弃。',
      '65s': '7:1 超级赔率 + 180BB 深筹！平跟 2.5BB 只要中顺子/同花/两对直接吃光老板后手，绝不拿去挤压。',
      A5s: '可以平跟也可以核弹挤压：对手如果整体较稳会弃，选 21BB 阻断挤压直接收 15BB 死钱；如果桌上 3 个全是死跟站老板，退回平跟抓坚果花！',
    },
  },
  {
    id: 'bb_pf_limp',
    badge: '场景 5 · 多人 Limp 隔离',
    title: '前面 3 个游客平跟 Limp（1BB）→ 大盲免费看牌 vs 狠狠隔离（150BB）',
    situation: '澳门 50/100 日常：UTG/HJ/CO/BTN 里有 3 人平跟 1BB，SB 补齐，大盲免费看牌权在手',
    potOdds: '过牌成本 0 BB！主动隔离必须建立在「翻后牌力绝对主导碾压」之上，绝不靠偷鸡！',
    sizingRule: '隔离尺度：7BB–9BB（常规 4BB + 每个 Limper 加 1.5BB，只留 1–2 个弱范围跟进来让你收割）',
    corePrinciples: [
      '核心反直觉逻辑：**多人 Limp 池在大盲绝对不搞「诈唬隔离」！** 你过牌本来就能免费看翻牌，而澳门游客 Limp 进来就是为了看翻牌，你拿 A5o/76s 隔离到 8BB 照样被 2 个人跟进，反而自己花钱把垃圾牌做大底池且没位置！',
      '隔离范围必须是「100% 纯线性强牌」：TT+/AQ+/AJs/KQs（加部分 99/AJo/KQo/KJs/QJs），目标不是逼他们全弃，而是趁他们范围里堆满 J9o/K7o/Q8o 时，把底池做大在翻后用顶对大踢脚碾压收税！',
      '中低口袋对（88–22）与全部同花连张（T9s–54s）一律 **0 成本免费过牌**！进多人池中暗三/隐蔽顺子直接设埋伏，没中一分钱不亏。',
      '小心慢打陷阱：极少数紧大叔 UTG Limp 暗藏 AA/KK（Limp-Reraise），如果隔离被前位 3-Bet 回来，除 QQ+/AK 外全部冷静尊重弃牌。',
    ],
    ranges: {
      value_3b: 'AA-TT, AKs-AJs, KQs-KJs, QJs, AKo-AQo, AJo:0.7, KQo:0.7, 99:0.5',
      bluff_3b: '',
      call: '99:0.5, 88-22, ATs-A2s, KTs-K2s, QTs-Q2s, JTs-J2s, T9s-T2s, 98s-22, 87s-54s, AJo:0.3, ATo-A2o, KQo:0.3, KJo-K2o, QJo-Q2o, JTo-J2o, T9o-32o',
    },
    handLogicOverrides: {
      KQo: '极佳的线性价值隔离牌！游客的 Limp 范围里充斥着 K8o/K9o/Q9o/QTo，你在大盲打到 8BB，翻后中 K 或 Q 踢脚全面碾压，直接收三街价值！',
      '77': '免费过牌看翻牌最香！77 隔离到 8BB 无位置被 2–3 人跟进后，翻牌几乎必掉高张极难打；免费看翻牌中 7 直接清台。',
      A5s: '在这里千万别当“诈唬隔离牌”！没有弃牌率就没有诈唬隔离，直接 0 成本免费过牌，中坚果同花或顺子吃大鱼。',
    },
  },
  {
    id: 'bb_pf_50bb',
    badge: '场景 6 · 50BB 短码游客',
    title: '短码 50BB 游客开 3.5BB + 1 人跟 → 大盲筹码深度切换（50BB 有效）',
    situation: '澳门桌上偶尔坐来 50BB 短码游客（5,000 HKD）：HJ(50BB) 开 3.5BB，BTN 跟注，轮到 BB',
    potOdds: '有效筹码仅 50BB（翻后 SPR 极低），隐含赔率腰斩，高张顶对直接变身打光怪兽！',
    sizingRule: '挤压尺度：14BB–15BB（或直接对极松短码推全下，锁定翻后 SPR≈1.2 顶对直接打光）',
    corePrinciples: [
      '筹码深度减半的第一个剧变：**砍掉所有靠“中大牌清台”的隐含赔率牌！** 像 65s、54s、44、33、22 在 150BB 深筹是印钞平跟，在 50BB 短码面前哪怕中了暗三/顺子最多也只赢 50BB，没中就白亏，直接果断弃牌！',
      '第二个剧变：**高张牌力暴涨，挤压彻底转为「线性打光重炮」！** 像 TT、99、AQo、AJo、KQo 在 50BB SPR 下中顶对就能直接全下，绝不再做花里胡哨的纯空气诈唬挤压（短码游客极爱直接推全下，你拿 A4s 诈唬挤压被推回来只能血亏 15BB 弃牌！）。',
      '面对短码游客绝不用弱同花 A（A5s–A2s）轻 3-Bet：他们跟注或直接 4-Bet 全下频率极高，你的翻前弃牌率崩塌，乖乖线性强牌收税。',
      '保留中强同花高张平跟（KQs、QJs、JTs、ATs）：中顶对在低 SPR 下直接抓游客乱打。',
    ],
    ranges: {
      value_3b: 'AA-99, AKs-ATs, KQs, AKo-AJo, KQo',
      bluff_3b: 'KJs:0.5, QJs:0.5',
      call: '88-55, A9s-A7s, KJs:0.5, KTs, QJs:0.5, QTs, JTs, T9s, 98s, ATo, KJo, QJo',
    },
    handLogicOverrides: {
      '33': '50BB 短码下立刻弃牌！按「15 倍原则（Set-mining 至少需要 15x 有效后手）」，补 2.5BB 必须能赢到 38BB+ 才勉强保本，何况你还在多人无位置，小对子立刻变负 EV！',
      A5s: '150BB 深筹的神级阻断挤压牌，在 50BB 短码游客面前必须封印！短码游客看到你挤压动不动就拿 KJ/88 直接推 50BB 全下，你拿 A5s 只能花 15BB 买教训弃牌。',
      AJo: '50BB 短码下的核心价值挤压重炮！挤压到 14BB，翻牌只要中 A 或 J 直接准备全下打光，彻底碾压短码游客的弱 A/弱 J。',
    },
  },
];

// Build 169-hand action breakdown for any spot
export function buildPreflopMatrix(spot) {
  const wVal = parseRange(spot.ranges.value_3b || '');
  const wBlf = parseRange(spot.ranges.bluff_3b || '');
  const wCal = parseRange(spot.ranges.call || '');

  const cells = [];
  let cntVal = 0;
  let cntBlf = 0;
  let cntCal = 0;
  let cntFld = 0;

  for (let idx = 0; idx < 169; idx++) {
    const row = Math.floor(idx / 13);
    const col = idx % 13;
    const label = gridIndexToLabel(row, col);
    const combos = row === col ? 6 : row < col ? 4 : 12;

    const v = wVal[idx] || 0;
    const b = wBlf[idx] || 0;
    const c = wCal[idx] || 0;
    const sum = v + b + c;
    const scale = sum > 1 ? 1 / sum : 1;

    const pv = v * scale;
    const pb = b * scale;
    const pc = c * scale;
    const pf = Math.max(0, 1 - pv - pb - pc);

    cntVal += pv * combos;
    cntBlf += pb * combos;
    cntCal += pc * combos;
    cntFld += pf * combos;

    let primary = 'fold';
    const maxP = Math.max(pv, pb, pc, pf);
    if (pv === maxP && pv > 0.01) primary = 'value_3b';
    else if (pb === maxP && pb > 0.01) primary = 'bluff_3b';
    else if (pc === maxP && pc > 0.01) primary = 'call';

    cells.push({
      idx,
      row,
      col,
      label,
      combos,
      probs: { value_3b: pv, bluff_3b: pb, call: pc, fold: pf },
      primary,
    });
  }

  const total = 1326;
  return {
    cells,
    summary: {
      value_3b: (cntVal / total) * 100,
      bluff_3b: (cntBlf / total) * 100,
      call: (cntCal / total) * 100,
      fold: (cntFld / total) * 100,
      vpip: ((cntVal + cntBlf + cntCal) / total) * 100,
      sqzTotal: ((cntVal + cntBlf) / total) * 100,
    },
  };
}

// First-Principles automatic logic explainer for ANY of the 169 hands in ANY of the 6 spots!
export function explainPreflopHandLogic(spot, cell) {
  const label = cell.label;
  const isPair = label.length === 2;
  const isSuited = label.endsWith('s');
  const isOffsuit = label.endsWith('o');
  const r1 = label[0];
  const r2 = label[1];

  if (spot.handLogicOverrides && spot.handLogicOverrides[label]) {
    return {
      headline: `${label} · ${BB_PREFLOP_ACTIONS[cell.primary].label}`,
      reason: spot.handLogicOverrides[label],
      pillars: derivePillars(spot, cell, { isPair, isSuited, isOffsuit, r1, r2 }),
    };
  }

  let reason = '';
  if (cell.primary === 'value_3b') {
    if (spot.id === 'bb_pf_limp') {
      reason = `${label} 在多人 Limp 池拥有碾压级翻后牌力主导权！不要免费放 4 个人进来偷鸡，直接隔离到 8BB 趁游客拿着弱 Ax/Kx/Qx 进池收割价值。`;
    } else if (spot.id === 'bb_pf_50bb') {
      reason = `在 50BB 短码有效筹码下，${label} 是绝对的线性重炮——挤压做小 SPR 后，翻牌只要中顶对/超对就能轻松打光，碾压短码游客的边缘范围。`;
    } else {
      reason = `${label} 属于清晰的价值挤压/3-Bet 梯队：既有翻前 0 抽水直接收走死钱的红利，被跟注后在 3-Bet 底池依然具备顶层牌力优势，千万别偷懒平跟把多人带进翻牌！`;
    }
  } else if (cell.primary === 'bluff_3b') {
    if (r1 === 'A' || r1 === 'K') {
      reason = `${label} 是标准的高张阻断诈唬挤压牌！手里握着 ${r1} 直接砍掉对手大量 ${r1}${r1}/AK 4-Bet 坚果，且平跟进多人无位置底池容易踢脚被主导——拿来挤压既能靠高弃牌率 0 抽水收死钱，万一被跟也有${isSuited ? '坚果同花/顶对可玩性' : '顶对兜底'}。`;
    } else {
      reason = `${label} 属于精选的同花连接轻 3-Bet/挤压组合：面对前位较宽范围时，翻前直接收割死钱，被跟注后在低 SPR 3-Bet 池拥有优秀的听花/听顺可玩性，用于平衡价值范围。`;
    }
  } else if (cell.primary === 'call') {
    if (spot.id === 'bb_pf_limp') {
      reason = `前面全平跟时你拥有 0 成本免费过牌权！${label} 既不够强到隔离做大无位置底池，又完全没必要弃牌，直接免费看翻牌设埋伏（中大牌清台、没中零成本弃）。`;
    } else if (isPair) {
      reason = `${label} 口袋对是教科书级平跟牌！绝对不要拿中低口袋对去挤压诈唬（零高张阻断、被 4-Bet 只能扔）；留着吃大盲折扣赔率进池中暗三清台，收益远超挤压！`;
    } else if (isSuited) {
      reason = `${label} 同花结构具备优秀的翻后 Equity 实现率与隐含赔率：不需要冒风险挤压，用大盲极好底池赔率平跟进池，中同花/顺子/两对直接反杀前位高牌。`;
    } else {
      reason = `${label} 具备足够的单对高张牌力抵消大盲折扣赔率，但在当前位置对抗下拿来 3-Bet/挤压容易撞上更强范围被主导，稳健平跟控池打翻后最优。`;
    }
  } else {
    if (spot.id === 'bb_pf_50bb' && (isPair || isSuited)) {
      reason = `深度警报！${label} 在 150BB 深筹时是极佳平跟牌，但面对 50BB 短码时「隐含赔率腰斩」——中了大牌最多只赢 50BB，不够覆盖没中时的持续失血，果断弃牌！`;
    } else if (isOffsuit) {
      reason = `典型的「澳门 5% 抽水 + 无位置陷阱牌」！${label} 非同花结构翻后极难实现胜率（中单对容易踢脚被反杀、没中只能弃），无抽水线上勉强能守，在澳门 50/100 叠加上 5% 抽水后长期铁亏，冷血秒弃！`;
    } else {
      reason = `${label} 牌力太弱且在无位置下极易被对手更强同花/大牌主导，即使大盲赔率看起来不错，叠加澳门 5% 抽水后长期为负 EV，直接弃牌止损。`;
    }
  }

  return {
    headline: `${label} · ${BB_PREFLOP_ACTIONS[cell.primary].label}`,
    reason,
    pillars: derivePillars(spot, cell, { isPair, isSuited, isOffsuit, r1, r2 }),
  };
}

function derivePillars(spot, cell, { isPair, isSuited, isOffsuit, r1 }) {
  const blockerTag =
    r1 === 'A' || r1 === 'K'
      ? `带 ${r1} 高张阻断（削减对手 AA/KK/AK 约 25%）`
      : isPair
        ? '中低口袋对（零高张阻断，靠中暗三清台）'
        : '无顶张阻断（靠翻后同花/顺子连通性实现胜率）';

  const rakeTag =
    cell.primary === 'value_3b' || cell.primary === 'bluff_3b'
      ? '翻前直接收割死钱 = 0% 抽水纯利润！'
      : cell.primary === 'fold'
        ? '澳门 5% Cap 5BB 抽水压低底池实际赔率，直接淘汰底部边际牌'
        : spot.id === 'bb_pf_limp'
          ? '0 成本过牌看免费翻牌，绝不为弱牌主动交筹码'
          : '翻后隐含赔率足以跑赢 5% 抽水成本';

  const postflopTag = isSuited
    ? '同花可玩性高（后门花+坚果听牌，多街实现率强）'
    : isPair
      ? '暗三隐蔽性强（适合深筹反杀大超对）'
      : isOffsuit
        ? '非同花结构脆弱（无位置极易被踢脚主导，忌做大边缘池）'
        : '高牌力主导';

  return [
    { label: '阻断属性', text: blockerTag },
    { label: '澳门抽水视角', text: rakeTag },
    { label: '翻后可玩性', text: postflopTag },
  ];
}

// 12 High-Signal Preflop BB Logic Questions (testing WHY, never rote chart memorization)
export const BB_PREFLOP_QUIZ = [
  {
    id: 'pfq-1',
    spotId: 'bb_pf_sqz1',
    hand: 'As 5s',
    q: 'CO 开 3.5BB，BTN 平跟，你在大盲拿 A♠5♠（160BB 深筹）。为什么 A5s 比 76s 更适合拿来做「诈唬挤压（Bluff Squeeze）」？',
    options: [
      'A. 因为 A5s 在 3 人底池里直接平跟的胜率比 76s 低很多',
      'B. 因为手里的 A 直接删掉对手 25% 的 AA/AK 4-Bet 坚果，且被跟注后仍有坚果同花和轮子顺兜底；而 76s 零高张阻断，留着便宜平跟更赚',
      'C. 因为 76s 绝对不能在大盲平跟，只能弃牌',
      'D. 因为 A5s 可以打 10BB 小挤压诱敌深入',
    ],
    correct: 1,
    explain:
      '第一性原理：诈唬挤压最怕撞上 4-Bet！A5s 用高张 A 显著降低被 4-Bet 概率，同时具备坚果同花潜力；而 76s 零阻断、却在多人深筹便宜平跟时隐含赔率极高，绝不该拿来当炮灰挤压。',
  },
  {
    id: 'pfq-2',
    spotId: 'bb_pf_sqz3',
    hand: 'Jc Jd',
    q: '澳门 50/100 名场面：HJ 开 3.5BB，CO/BTN/SB 连续 3 人平跟，底池已有 15BB 死钱。你在大盲拿 JJ（180BB），最核心的逻辑是什么？',
    options: [
      'A. 平跟 2.5BB 省钱看翻牌，中暗三再打大底池，没中就弃',
      'B. 挤压到 11BB 稍微筛选一下人数即可',
      'C. 核弹挤压到 20BB–22BB：既能 0 抽水直接收走 15BB 死钱，就算被 1 家跟进也锁定低 SPR 避免 5 人混战',
      'D. 直接 180BB 翻前全下防止被看翻牌',
    ],
    correct: 2,
    explain:
      'JJ 在 5 人翻牌圈极其脆弱（超过一半翻牌面会掉 A/K/Q），平跟是放弃巨额死钱红利！20–22BB 的核弹挤压既能直接 0 抽水收割 15BB 死钱，又能彻底杜绝 11BB 小挤压把全家再次拉进底池的灾难。',
  },
  {
    id: 'pfq-3',
    spotId: 'bb_pf_limp',
    hand: 'Ac 5c',
    q: '前面 3 个澳门游客平跟 1BB，SB 补齐，你在大盲拿 A♣5♣（150BB）。为什么这里「不要」拿 A5s 诈唬隔离到 8BB？',
    options: [
      'A. 因为 A5s 牌力太强，应该直接打 15BB',
      'B. 因为你过牌成本是 0 BB，且游客 Limp 进来弃牌率极低——没有翻前弃牌率就没有「诈唬隔离」，免费过牌看翻牌抓坚果花最暴利',
      'C. 因为 A5s 在多人 Limp 池只能直接弃牌',
      'D. 因为 A5s 阻断了游客的 AA，所以不能隔离',
    ],
    correct: 1,
    explain:
      '记住多人 Limp 池铁律：大盲隔离只打「纯线性强牌（TT+/AQ+/AJs/KQs/KQo）」靠翻后牌力主导收税，绝不做诈唬隔离！A5s 免费看翻牌抓坚果同花零风险、高回报。',
  },
  {
    id: 'pfq-4',
    spotId: 'bb_pf_50bb',
    hand: '4h 4d',
    q: '50BB 短码游客 HJ 开 3.5BB，BTN 跟注，你在大盲拿 44。平时 160BB 深筹你必平跟，为什么面对 50BB 短码时应当果断弃牌？',
    options: [
      'A. 因为 44 在 50BB 应该直接挤压全下偷死钱',
      'B. 因为中暗三概率只有 11.8%（约 8.5 次中 1 次），50BB 有效筹码让隐含赔率腰斩，中了也赢不够覆盖没中时的持续失血',
      'C. 因为短码游客绝对不会拿高牌跟注你的暗三',
      'D. 因为 50BB 底池不会被抽水',
    ],
    correct: 1,
    explain:
      'Set-mining（买暗三）的底线数学是「至少 15 倍有效后手原则」。面对 50BB 短码，哪怕翻牌中了暗三往往也赢不到足够倍数，且没中时 88% 直接放弃底池，必须从 150BB 思维瞬间切换成短码高张线性思维！',
  },
  {
    id: 'pfq-5',
    spotId: 'bb_pf_utg',
    hand: 'Ah Jd',
    q: '9 人桌 UTG 紧开 3.5BB，全场弃牌到你大盲拿 A♥J♦（150BB）。为什么 AJo 在对抗 CO 开+BTN 跟时能挤压，但单挑对抗 UTG 时却绝不能 3-Bet？',
    options: [
      'A. 因为 AJo 对抗 UTG 紧开范围时，3-Bet 会把你赢的弱牌全打飞、留下的全是 AA/KK/QQ/AK/AQ（被彻底主导），沦为纯粹的反向隔离',
      'B. 因为 AJo 应该直接弃牌，连平跟都不能',
      'C. 因为对抗 UTG 时只有 AA/KK 能 3-Bet',
      'D. 因为 AJo 没有红桃同花',
    ],
    correct: 0,
    explain:
      '同样的 AJo，环境决定命运！单挑 UTG 时没有额外死钱、对手顶层极厚，3-Bet AJo 只会自己撞进 AK/AQ/QQ+；但在「CO 开 + BTN 跟」挤压池里，桌上有 8.5BB 死钱且两人范围都宽得多，AJo 变成顶级高张阻断挤压武器！',
  },
  {
    id: 'pfq-6',
    spotId: 'bb_pf_sqz3',
    hand: 'As 7d',
    q: 'HJ 开 3.5BB + 后面 3 人全跟，你大盲只需补 2.5BB 就能看 17.5BB 底池（7:1 惊人赔率！）。你手里是 A♠7♦，为什么依然应该直接弃牌？',
    options: [
      'A. 因为 7:1 赔率其实只有 5% 胜率要求，A7o 应该平跟',
      'B. 因为 5 人底池中非同花弱 A 存在恐怖的「反向隐含赔率」：翻牌出 A 时极易被 AK/AQ/AJ/AT 踢脚压死输掉大底池，且无同花/顺子潜力',
      'C. 因为应该拿 A7o 挤压到 22BB 价值收割',
      'D. 因为 A7o 阻断了顺子',
    ],
    correct: 1,
    explain:
      '澳门 50/100 多人池头号输钱陷阱就是「看着 7:1 赔率拿 A7o/K8o/Q9o 平跟」！多人池要的不是“勉强中个顶对”，而是「坚果潜力（同花、顺子、暗三）」。弱非同花 Ax 在 5 人池中了 A 反而让你流血最多！',
  },
  {
    id: 'pfq-7',
    spotId: 'bb_pf_btn',
    hand: 'Kd 4c',
    q: 'BTN 开 3BB 偷盲，你在大盲拿 K♦4♣。很多线上无抽水 GTO 软件显示 K4o 可以高频平跟，为什么在澳门 50/100 建议直接弃牌？',
    options: [
      'A. 因为澳门 BTN 只拿 AA/KK 偷盲',
      'B. 因为 5% Cap 5BB 抽水会把原本 +0.05BB 刀尖边缘的垃圾非同花直接压成负 EV，加上线下无位置实现率低，切掉底部杂牌更省心赚钱',
      'C. 因为 K4o 应该拿来 3-Bet 诈唬',
      'D. 因为 K4o 不能中顺子',
    ],
    correct: 1,
    explain:
      '这是澳门 50/100 大盲防守第一课：5% 高抽水环境下，所有「线上无抽水软件里刚好 0 EV 边缘平跟的垃圾非同花（K5o–K2o、Q6o–Q2o、96o）」全部被抽水打穿成负 EV，直接冷血弃牌！',
  },
  {
    id: 'pfq-8',
    spotId: 'bb_pf_sqz1',
    hand: 'Ks Qs',
    q: 'CO 开 3.5BB + BTN 跟注，你大盲拿 K♠Q♠ 准备挤压，为什么尺度要打到 17BB–18BB，而不是很多新手爱打的 11BB–12BB？',
    options: [
      'A. 打 11BB 看起来更凶，对手更容易弃牌',
      'B. 因为打 11BB 时底池已有 19.5BB，CO 补 7.5BB 赔率极好必跟，BTN 跟着拿 4:1 赔率也必跟——结果你自己花 11BB 买了一张「无位置 3 人 3-Bet 池地狱门票」',
      'C. 因为澳门 50/100 规定最小加注必须是 18BB',
      'D. 因为 KQs 怕翻牌出 A，所以想直接推全下',
    ],
    correct: 1,
    explain:
      '记住挤压尺度黄金公式：「无位置基础 4x + 每多 1 个平跟者加 1.5x–2x」！大盲挤压必须足够痛，彻底掐死后面平跟者的赔率跟注，逼出大量翻前 0 抽水弃牌率或至少缩成单挑。',
  },
];
