// Core 52-card representation, 169-hand matrix, combo expansion, and Macau 50/100 9-max range presets.

export const RANKS = ['2', '3', '4', '5', '6', '7', '8', '9', 'T', 'J', 'Q', 'K', 'A'];
export const RANKS_DESC = ['A', 'K', 'Q', 'J', 'T', '9', '8', '7', '6', '5', '4', '3', '2'];
export const SUITS = ['c', 'd', 'h', 's'];
export const SUIT_SYMBOLS = { c: '♣', d: '♦', h: '♥', s: '♠' };
export const SUIT_NAMES = { c: '草花', d: '方块', h: '红桃', s: '黑桃' };

export const POSITIONS_9MAX = ['UTG', 'UTG+1', 'UTG+2', 'LJ', 'HJ', 'CO', 'BTN', 'SB', 'BB'];

export function makeCard(rankIdx, suitIdx) {
  return rankIdx * 4 + suitIdx;
}

export function cardRank(card) {
  return card >> 2; // 0 (2) .. 12 (A)
}

export function cardSuit(card) {
  return card & 3; // 0 (c), 1 (d), 2 (h), 3 (s)
}

function normalizeCardText(raw) {
  return String(raw ?? '')
    .trim()
    .replace(/[\s,，;；]+/g, '')
    .replace(/♠/g, 's')
    .replace(/♥/g, 'h')
    .replace(/♦/g, 'd')
    .replace(/♣/g, 'c')
    .replace(/10/g, 'T');
}

export function parseCard(str) {
  if (typeof str === 'number') return str;
  const s = normalizeCardText(str);
  if (s.length !== 2) throw new Error(`Invalid card: ${str}`);
  const r = RANKS.indexOf(s[0].toUpperCase());
  const su = SUITS.indexOf(s[1].toLowerCase());
  if (r === -1 || su === -1) throw new Error(`Invalid card: ${str}`);
  return makeCard(r, su);
}

export function parseCards(strOrArr) {
  if (Array.isArray(strOrArr)) return strOrArr.map(parseCard);
  const cleaned = normalizeCardText(strOrArr);
  if (cleaned.length % 2 !== 0) throw new Error(`Invalid cards: ${strOrArr}`);
  const out = [];
  for (let i = 0; i < cleaned.length; i += 2) {
    out.push(parseCard(cleaned.slice(i, i + 2)));
  }
  return out;
}

export function formatCard(card) {
  return RANKS[cardRank(card)] + SUITS[cardSuit(card)];
}

export function formatCardPretty(card) {
  return RANKS[cardRank(card)] + SUIT_SYMBOLS[SUITS[cardSuit(card)]];
}

// 13x13 matrix index: row 0..12 = A..2, col 0..12 = A..2
// row < col => suited, row > col => offsuit, row === col => pair
export function gridIndexToLabel(row, col) {
  const r1 = RANKS_DESC[row];
  const r2 = RANKS_DESC[col];
  if (row === col) return r1 + r2;
  if (row < col) return r1 + r2 + 's';
  return r2 + r1 + 'o';
}

export function handIdxToRowCol(idx) {
  return [Math.floor(idx / 13), idx % 13];
}

export function labelToHandIdx(label) {
  const s = label.trim();
  const r1 = RANKS_DESC.indexOf(s[0].toUpperCase());
  const r2 = RANKS_DESC.indexOf(s[1].toUpperCase());
  if (r1 === -1 || r2 === -1) return -1;
  if (s.length === 2) {
    if (r1 === r2) return r1 * 13 + r2;
    return -1; // ambiguous non-pair without s/o
  }
  const type = s[2].toLowerCase();
  const hi = Math.min(r1, r2); // lower index in RANKS_DESC means higher rank
  const lo = Math.max(r1, r2);
  if (type === 's') return hi * 13 + lo;
  if (type === 'o') return lo * 13 + hi;
  return -1;
}

export function cardsToHandIdx(c1, c2) {
  const r1 = 12 - cardRank(c1);
  const r2 = 12 - cardRank(c2);
  const s1 = cardSuit(c1);
  const s2 = cardSuit(c2);
  const hi = Math.min(r1, r2);
  const lo = Math.max(r1, r2);
  if (hi === lo) return hi * 13 + lo;
  if (s1 === s2) return hi * 13 + lo;
  return lo * 13 + hi;
}

export function comboLabel(c1, c2) {
  const [a, b] = cardRank(c1) >= cardRank(c2) ? [c1, c2] : [c2, c1];
  return formatCard(a) + formatCard(b);
}

export function comboPretty(c1, c2) {
  const [a, b] = cardRank(c1) >= cardRank(c2) ? [c1, c2] : [c2, c1];
  return formatCardPretty(a) + formatCardPretty(b);
}

// Parse standard poker range notation into Float32Array(169) with weights 0..1
// Supports: "AA-77, AKs-ATs, A5s-A2s, KQo, 98s:0.5, QJs+"
export function parseRange(rangeStr) {
  const weights = new Float32Array(169);
  if (!rangeStr || typeof rangeStr !== 'string') return weights;
  const tokens = rangeStr.split(/[,\s]+/).filter(Boolean);

  for (const rawToken of tokens) {
    let token = rawToken;
    let weight = 1.0;
    if (token.includes(':')) {
      const [handPart, wPart] = token.split(':');
      token = handPart;
      weight = Math.max(0, Math.min(1, parseFloat(wPart) || 1.0));
    }

    // Handle range with '-' e.g. AA-88, AKs-ATs, 98s-54s
    if (token.includes('-')) {
      const [startStr, endStr] = token.split('-');
      applyDashRange(weights, startStr, endStr, weight);
      continue;
    }

    // Handle '+' e.g. 77+, ATs+, AJo+, KTs+
    if (token.endsWith('+')) {
      const base = token.slice(0, -1);
      applyPlusRange(weights, base, weight);
      continue;
    }

    // Single hand e.g. AA, AKs, AKo, AK (both s & o)
    applySingleHand(weights, token, weight);
  }
  return weights;
}

function applySingleHand(weights, token, weight) {
  if (token.length === 2 && token[0] !== token[1]) {
    const idxS = labelToHandIdx(token + 's');
    const idxO = labelToHandIdx(token + 'o');
    if (idxS >= 0) weights[idxS] = weight;
    if (idxO >= 0) weights[idxO] = weight;
    return;
  }
  const idx = labelToHandIdx(token);
  if (idx >= 0) weights[idx] = weight;
}

function applyPlusRange(weights, base, weight) {
  const r1 = RANKS_DESC.indexOf(base[0].toUpperCase());
  const r2 = RANKS_DESC.indexOf(base[1].toUpperCase());
  if (r1 === -1 || r2 === -1) return;
  if (r1 === r2) {
    // Pocket pairs up to AA
    for (let r = r1; r >= 0; r--) weights[r * 13 + r] = weight;
    return;
  }
  const hi = Math.min(r1, r2);
  const lo = Math.max(r1, r2);
  const type = base.length === 3 ? base[2].toLowerCase() : 'b';
  for (let r = lo; r > hi; r--) {
    if (type === 's' || type === 'b') weights[hi * 13 + r] = weight;
    if (type === 'o' || type === 'b') weights[r * 13 + hi] = weight;
  }
}

function applyDashRange(weights, startStr, endStr, weight) {
  const r1a = RANKS_DESC.indexOf(startStr[0].toUpperCase());
  const r2a = RANKS_DESC.indexOf(startStr[1].toUpperCase());
  const r1b = RANKS_DESC.indexOf(endStr[0].toUpperCase());
  const r2b = RANKS_DESC.indexOf(endStr[1].toUpperCase());
  if (r1a === -1 || r2a === -1 || r1b === -1 || r2b === -1) return;

  const typeA = startStr.length === 3 ? startStr[2].toLowerCase() : (r1a === r2a ? 'p' : 'b');

  // Pocket pairs: AA-77
  if (r1a === r2a && r1b === r2b) {
    const lo = Math.min(r1a, r1b);
    const hi = Math.max(r1a, r1b);
    for (let r = lo; r <= hi; r++) weights[r * 13 + r] = weight;
    return;
  }

  // Same high card: AKs-ATs
  if (r1a === r1b) {
    const lo = Math.min(r2a, r2b);
    const hi = Math.max(r2a, r2b);
    for (let r = lo; r <= hi; r++) {
      if (r === r1a) continue;
      const top = Math.min(r1a, r);
      const bot = Math.max(r1a, r);
      if (typeA === 's' || typeA === 'b') weights[top * 13 + bot] = weight;
      if (typeA === 'o' || typeA === 'b') weights[bot * 13 + top] = weight;
    }
    return;
  }

  // Connectors / gappers: 98s-54s or T8s-64s
  const gapA = Math.abs(r2a - r1a);
  const gapB = Math.abs(r2b - r1b);
  if (gapA === gapB) {
    const topStart = Math.min(Math.min(r1a, r2a), Math.min(r1b, r2b));
    const topEnd = Math.max(Math.min(r1a, r2a), Math.min(r1b, r2b));
    for (let t = topStart; t <= topEnd; t++) {
      const b = t + gapA;
      if (b > 12) break;
      if (typeA === 's' || typeA === 'b') weights[t * 13 + b] = weight;
      if (typeA === 'o' || typeA === 'b') weights[b * 13 + t] = weight;
    }
  }
}

export function rangeToPercent(weights) {
  let combos = 0;
  for (let row = 0; row < 13; row++) {
    for (let col = 0; col < 13; col++) {
      const w = weights[row * 13 + col];
      if (w <= 0) continue;
      const mult = row === col ? 6 : (row < col ? 4 : 12);
      combos += mult * w;
    }
  }
  return (combos / 1326) * 100;
}

export function rangeToComboCount(weights, deadMask = 0n) {
  let count = 0;
  for (let c1 = 0; c1 < 52; c1++) {
    if ((deadMask & (1n << BigInt(c1))) !== 0n) continue;
    for (let c2 = c1 + 1; c2 < 52; c2++) {
      if ((deadMask & (1n << BigInt(c2))) !== 0n) continue;
      const w = weights[cardsToHandIdx(c1, c2)];
      if (w > 0) count += w;
    }
  }
  return count;
}

export function expandRangeToCombos(weights, deadCards = []) {
  let deadMask = 0n;
  for (const c of deadCards) deadMask |= (1n << BigInt(c));

  const combos = [];
  for (let c1 = 0; c1 < 52; c1++) {
    if ((deadMask & (1n << BigInt(c1))) !== 0n) continue;
    for (let c2 = c1 + 1; c2 < 52; c2++) {
      if ((deadMask & (1n << BigInt(c2))) !== 0n) continue;
      const handIdx = cardsToHandIdx(c1, c2);
      const weight = weights[handIdx];
      if (weight > 0.001) {
        combos.push({
          c1,
          c2,
          mask: (1n << BigInt(c1)) | (1n << BigInt(c2)),
          weight,
          handIdx,
          label: comboLabel(c1, c2),
          pretty: comboPretty(c1, c2),
        });
      }
    }
  }
  return combos;
}

export function serializeRange(weights) {
  const parts = [];
  for (let i = 0; i < 169; i++) {
    const w = weights[i];
    if (w > 0.01) {
      const [r, c] = handIdxToRowCol(i);
      const lbl = gridIndexToLabel(r, c);
      parts.push(w >= 0.99 ? lbl : `${lbl}:${w.toFixed(2)}`);
    }
  }
  return parts.join(', ');
}

// Authentic Macau 50/100 9-Max Range Presets (High Rake 5% cap 5BB / 500 HKD, 100-200bb Regular & 50bb Short-Stack Tourist)
export const MACAU_RAKE_DEFAULT = {
  pct: 0.05,
  capBB: 5.0, // 500 HKD cap at 50/100
  label: '澳门 50/100 (5% · Cap 5BB)',
};

export const MACAU_RANGE_PRESETS = {
  utg_open_9max: {
    name: '澳门 9人桌 UTG Open (~11%)',
    desc: '高抽水 (5% Cap 5BB) 9人桌枪口紧范围，高可玩性、减少被主导牌',
    range: 'AA-66, AKs-ATs, A5s-A4s, KQs-KTs, QJs-QTs, JTs, T9s, 98s:0.5, AKo-AQo, AJo:0.5, KQo',
  },
  hj_open_9max: {
    name: '澳门 9人桌 HJ Open (~17%)',
    desc: '高抽水中位开池，偏重同花大牌与深筹同花连张',
    range: 'AA-55, AKs-A8s, A5s-A2s, KQs-K9s, QJs-Q9s, JTs-J9s, T9s-T8s, 98s, 87s, 76s, AKo-AJo, KQo-KJo, QJo:0.5',
  },
  co_open_9max: {
    name: '澳门 9人桌 CO Open (~24%)',
    desc: 'CO位攻击范围，兼顾偷盲与深筹翻后坚果潜力',
    range: 'AA-33, AKs-A2s, KQs-K7s, QJs-Q8s, JTs-J8s, T9s-T8s, 98s-97s, 87s-86s, 76s, 65s, 54s, AKo-ATo, KQo-KTo, QJo-QTo, JTo',
  },
  btn_open_9max: {
    name: '澳门 9人桌 BTN Open (~38%)',
    desc: '庄位高位置优势范围，高抽水下避开垃圾非同花牌',
    range: 'AA-22, AKs-A2s, KQs-K4s, QJs-Q6s, JTs-J7s, T9s-T7s, 98s-96s, 87s-86s, 76s-75s, 65s-64s, 54s, AKo-A7o, KQo-K9o, QJo-Q9o, JTo-J9o, T9o, 98o',
  },
  bb_defend_vs_co: {
    name: 'BB 防守 vs CO 3.5x Open (~28%)',
    desc: '5% Cap 5BB 高抽水大尺度下 BB 明显缩紧防守，去掉负 EV 边缘牌',
    range: 'TT-22, AJs-A2s, KQs-K6s, QJs-Q8s, JTs-J8s, T9s-T8s, 98s-97s, 87s-86s, 76s, 65s, 54s, AQo-ATo, KQo-KJo, QJo, JTo',
  },
  bb_defend_vs_utg: {
    name: 'BB 防守 vs UTG 3.5x Open (~15%)',
    desc: '面对紧枪口范围，BB 偏重暗三/顺花隐含赔率，剔除被主导弱Ax/Kx',
    range: 'TT-22, AQs-ATs, A5s-A2s, KQs-KTs, QJs-QTs, JTs-J9s, T9s-T8s, 98s, 87s, 76s, 65s, 54s, AQo-AJo:0.4, KQo:0.7',
  },
  short_tourist_50bb: {
    name: '50BB 短筹游客宽跟/搏杀范围 (~42%)',
    desc: '澳门常见 5000 港币短买游客：偏爱高牌/任意对子/同花，低 SPR 易套池打光',
    range: 'JJ-22, AQs-A2s, KQs-K3s, QJs-Q5s, JTs-J7s, T9s-T7s, 98s-97s, 87s, 76s, AQo-A4o, KQo-K8o, QJo-Q9o, JTo-J9o, T9o',
  },
  live_calling_station: {
    name: '松弱老板/跟注站 Call 范围 (~48%)',
    desc: '澳门线下高频娱乐玩家：任何同花、所有口袋对、任何大牌与连张都跟',
    range: 'JJ-22, AQs-A2s, KQs-K2s, QJs-Q2s, JTs-J5s, T9s-T6s, 98s-96s, 87s-85s, 76s-75s, 65s-64s, 54s, AQo-A5o, KQo-K8o, QJo-Q8o, JTo-J8o, T9o-T8o, 98o, 87o',
  },
  live_nit_3bet: {
    name: '紧弱老派 (Nit) 3-Bet 范围 (~3.8%)',
    desc: '典型线下老派玩家 3-bet 几乎全是纯价值，缺乏诈唬平衡',
    range: 'AA-JJ, TT:0.3, AKs, AQs:0.5, AKo',
  },
  live_reg_3bet_btn: {
    name: '激进 Reg BTN 3-Bet vs CO (~10%)',
    desc: '高抽水下的极化+线性混合 3-bet 范围',
    range: 'AA-99, AKs-ATs, A5s-A4s, KQs-KTs, QJs, JTs, T9s:0.5, 98s:0.5, AKo-AQo, AJo:0.5, KQo:0.5',
  },
  live_limper_multiway: {
    name: '线下 Limp-Call 多人池范围 (~36%)',
    desc: '前位溜入并跟注加注的典型范围：帽顶无 QQ+/AK，充满中对/同花/弱连张',
    range: 'TT-22, AJs-A2s, KQs-K6s, QJs-Q7s, JTs-J7s, T9s-T7s, 98s-96s, 87s-86s, 76s-75s, 65s, 54s, AJo-A8o, KQo-K9o, QJo-Q9o, JTo-J9o, T9o',
  },
  tourist_50bb_call: {
    name: '50BB 短筹游客宽跟范围 (~42%)',
    desc: '澳门偶见短码游客：翻前爱平跟看牌，击中顶对/中对后低 SPR 下极难弃牌',
    range: 'JJ-22, AQs-A2s, KQs-K4s, QJs-Q5s, JTs-J6s, T9s-T7s, 98s-97s, 87s, 76s, AQo-A7o, KQo-K9o, QJo-Q9o, JTo-J9o, T9o',
  },
};

export const MACAU_ARCHETYPES = {
  gto: {
    id: 'gto',
    name: '均衡 Reg (GTO 基准)',
    shortName: '均衡 Reg',
    badge: '平衡基准',
    color: '#38bdf8',
    bluffShift: 0,
    foldShift: 0,
    desc: '频率接近均衡，河牌按底池赔率保持合理价值/诈唬比，防守接近 MDF。',
    tells: '很少出现极端弃牌或纯空气乱砸，剥削空间有限，需靠精准阻断牌与位置取胜。',
  },
  nit: {
    id: 'nit',
    name: '紧弱老派 (Nit / ABC)',
    shortName: '紧弱老派',
    badge: '少诈唬 · 易弃牌',
    color: '#a78bfa',
    bluffShift: -0.75,
    foldShift: 0.30,
    desc: '翻前紧、翻后没中就弃（Fit-or-Fold），转河牌重注/加注几乎 90%+ 是强价值牌。',
    tells: '剥削核心：① 面对他转河牌大额下注/过牌加注果断 Overfold 掉抓鸡牌；② 在他示弱时高频小尺度抢池/施加转河压力。',
  },
  station: {
    id: 'station',
    name: '松弱老板 (Calling Station)',
    shortName: '跟注站老板',
    badge: '死跟不弃 · 少诈唬',
    color: '#fb923c',
    bluffShift: -0.60,
    foldShift: -0.45,
    desc: '翻前宽跟、翻后死抓任何顶对/中对/听牌，讨厌被诈唬所以很少弃牌，也极少主动纯诈唬。',
    tells: '剥削核心：① 彻底砍掉无权益纯诈唬；② 大幅放宽薄价值下注（Thin Value）并用更大尺度榨取；③ 他突然主动加注时直接敬畏弃牌。',
  },
  fitfold: {
    id: 'fitfold',
    name: '翻后弃牌型 (Fit-or-Fold)',
    shortName: '翻后弃牌型',
    badge: '爱看牌 · 怕施压',
    color: '#facc15',
    bluffShift: -0.35,
    foldShift: 0.40,
    desc: '翻前喜欢溜入或宽跟看翻牌，但只要没击中强牌，面对持续下注或二枪就会高频缴械。',
    tells: '剥削核心：① 高频低成本 C-bet 和转牌惊悚牌二枪施压；② 一旦他硬顶到底池，默认范围极强，立刻停止诈唬。',
  },
  lag: {
    id: 'lag',
    name: '激进浪人 (LAG / Maniac)',
    shortName: '激进浪人',
    badge: '过度诈唬 · 爱偷池',
    color: '#f43f5e',
    bluffShift: 0.75,
    foldShift: -0.20,
    desc: '喜欢用听牌、隔张甚至空气多街开火，极爱攻击你的过牌示弱，河牌错过听牌转诈唬率极高。',
    tells: '剥削核心：① 放宽抓鸡范围（尤其是阻断价值、不阻断错过听牌的组合）；② 用强牌多设陷阱（Check-Call Induce），把诈唬空间留给他。',
  },
};
