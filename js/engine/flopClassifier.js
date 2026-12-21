// Exact 1,755 Strategic Flops (22,100 Raw Flops) -> 25 Masterclass Archetype Classifier (PioSOLVER 25-subset grade!)
// MECE (Mutually Exclusive, Collectively Exhaustive) partition with human-readable first-principles decision tree.

import { RANKS, SUITS, cardRank, cardSuit, makeCard, parseCards } from './cards.js';
import { BOARD_DRAWERS, PAIRED_FLUSH_FILTER_NOTE, sortAndLabelBoards } from '../data/boardTaxonomy.js';

// Metadata for all 25 Masterclass Archetypes (sorted & labeled from single source boardTaxonomy.js)
const RAW_ARCHETYPES_25 = [
  // ==================== Drawer 1: Special Rules (4) ====================
  {
    id: 'flop_jjj',
    repFlop: 'JcJdJs',
    group: 'trips',
    rule: '三张公共牌点数完全相同（AAA ～ 222）',
    quickCue: '3 张同点 → 无条件归 1-1',
  },
  {
    id: 'flop_ak8ccc',
    repFlop: 'AcKc8c',
    group: 'monotone',
    rule: '三张同花色，且最高牌 ≥ Q（A / K / Q 高单色面）',
    quickCue: '单色 + 最高牌≥Q',
  },
  {
    id: 'flop_t73sss',
    repFlop: 'Ts7s3s',
    group: 'monotone',
    rule: '三张同花色，最高牌 ≤ J 且翻牌绝对 0 天顺（跨度 ≥ 5，如 T73/J62/952 单色）',
    quickCue: '单色 + ≤J + 无天顺',
  },
  {
    id: 'flop_986ccc',
    repFlop: '9c8c6c',
    group: 'monotone',
    rule: '三张同花色，最高牌 ≤ J 且翻牌已有天顺可能（跨度 ≤ 4，如 J98/986/765 单色，甚至可成同花顺）',
    quickCue: '单色 + ≤J + 天顺面',
  },

  // ==================== Drawer 2: Pure-Digit Paired (4, Rainbow + Two-Tone Unified!) ====================
  {
    id: 'flop_qq5r',
    repFlop: 'QcQd5s',
    group: 'paired',
    rule: '公对子点数 ≥ J（AAx / KKx / QQx / JJx，彩虹与双色全部统一归入此类）',
    quickCue: '公对≥J（不看花色）',
    bucketNotes: [
      { tag: '配高牌 ≥T（如 KKJ/QQT/AAK）', tip: '大高配牌带来顶对碰撞与 AQ/AT/QT 顺听 → C-bet 频率略降 ~10%，注意对手高配牌中对与顺听；若同时为双色听花，叠加抽屉顶部蓝框 3 句微调。' },
    ],
  },
  {
    id: 'flop_tt4r',
    repFlop: 'TsTd4c',
    group: 'paired',
    rule: '公对子为 T 或 9，且单张不是 A/K 压顶（彩虹与双色全部统一归入此类，如 TT4 / 993 / Q99）',
    quickCue: '公对 T/9（无 A/K 压顶）',
  },
  {
    id: 'flop_774tt',
    repFlop: '7c7s4s',
    group: 'paired',
    rule: '公对子点数 ≤ 8，且单张不是 A/K 压顶（22x ～ 88x，彩虹与双色全部统一归入此类）',
    quickCue: '公对≤8（无 A/K 压顶）',
    bucketNotes: [
      { tag: '紧连/中高压顶（如 887/776/Q77/J66）', tip: '多了顺听或高张碰撞 → Q/J 压顶时进攻方略增小注频率，887 紧连时防大盲顺听 XR；若同时为双色听花，叠加抽屉顶部蓝框 3 句微调。' },
    ],
  },
  {
    id: 'flop_a88r',
    repFlop: 'Ad8c8s',
    group: 'paired',
    rule: '单张是 A 或 K，且压在 ≤ T 的中低公对头上（如 ATT / KTT / A88 / K66，彩虹与双色统一归入此类）',
    quickCue: 'A/K 压 ≤T 中低公对',
  },

  // ==================== Drawer 3: Unpaired Rainbow (6 = 3 Tiers x 2) ====================
  {
    id: 'flop_ak9r',
    repFlop: 'AsKd9c',
    group: 'rainbow',
    rule: '无对子彩虹面，同时含 AK / AQ / KQ 双顶大牌（如 AK9r / AQ5r / KQ4r）',
    quickCue: '彩虹 + 含 AK / AQ / KQ 双顶高',
  },
  {
    id: 'flop_aj6r',
    repFlop: 'AdJc6s',
    group: 'rainbow',
    rule: '其余 A 高彩虹面（不含 K/Q，如 AJ6r / AT4r / A83r / A54r）',
    quickCue: '彩虹 + A高(次高≤J)',
  },
  {
    id: 'flop_k94r',
    repFlop: 'Ks9h4d',
    group: 'rainbow',
    rule: '其余 K / Q / J / T 高彩虹面，翻牌绝对无天顺（跨度 ≥ 5，如 K94r / Q72r / J63r / T52r）',
    quickCue: '彩虹 + K~T高 + 无天顺',
    bucketNotes: [
      { tag: '双高彩虹（如 KJ5/KT4/QJ4/JT4 虹）', tip: '两张 T+ 高牌带来大量顺听与顶对碰撞 → 比纯干 K94r 略降无脑小注频率，可混入更多 50%–66% 中大注两极化。' },
      { tag: 'J/T 单高彩虹（如 J62/T52 虹）', tip: '最高牌仅 J/T，大盲范围贴合度更好 → 加注方比 K72r 多过牌约 10% 弱空气，大盲 XR 空间略大。' },
    ],
  },
  {
    id: 'flop_qt8r',
    repFlop: 'QdTc8s',
    group: 'rainbow',
    rule: '非 A/KQ 彩虹面，最高牌在 K–T 且翻牌存在天顺（跨度 ≤ 4，如 KJT/QT8/J98/T97r；KQJ/KQT/KQ9r 归 3-1）',
    quickCue: '彩虹 + K~T高 + 天顺面',
  },
  {
    id: 'flop_952r',
    repFlop: '9d5c2s',
    group: 'rainbow',
    rule: '无对子彩虹面，最高牌 ≤ 9 且翻牌绝对无天顺（跨度 ≥ 5，如 952r / 842r / 732r）',
    quickCue: '彩虹 + ≤9纯低 + 无天顺',
  },
  {
    id: 'flop_765r',
    repFlop: '7c6d5s',
    group: 'rainbow',
    rule: '无对子彩虹面，最高牌 ≤ 9 且翻牌存在天顺（跨度 ≤ 4，如 986r / 875r / 765r / 542r）',
    quickCue: '彩虹 + ≤9纯低 + 天顺面',
  },

  // ==================== Drawer 4: Unpaired Two-Tone (11 — All A-highs Grouped + Pure-Low Symmetric!) ====================
  {
    id: 'flop_kqjtt',
    repFlop: 'KhQcJh',
    group: 'twotone',
    rule: '无对子双色听花面，三张全部 ≥ T，100% 必带大牌天顺（如 AKQ/AKJ/KQJ/QJT/AJT 双色）',
    quickCue: '双色 + 3张≥T（必有天顺）',
  },
  {
    id: 'flop_aq5tt',
    repFlop: 'AsQh5s',
    group: 'twotone',
    rule: 'A 高双色面，带一张高牌（K/Q/J/T）配一张低牌（≤9），如 AK4 / AQ5 / AJ6 / AT4 双色',
    quickCue: '双色 + A带一高一低',
  },
  {
    id: 'flop_a73tt',
    repFlop: 'As7s3d',
    group: 'twotone',
    rule: 'A 高双色两低牌（次高 7–9），且两低牌无连干面（差 ≥ 3，如 A73/A94/A83tt）',
    quickCue: '双色 + A高两低干面',
  },
  {
    id: 'flop_a54tt',
    repFlop: 'Ah5c4h',
    group: 'twotone',
    rule: 'A 高双色两低牌（次高 ≤ 9），且两低牌落入轮子区（次高 ≤ 6）或紧连（差 ≤ 2，如 A54/A63/A98tt）',
    quickCue: '双色 + A高轮子/连低',
  },
  {
    id: 'flop_kt6tt',
    repFlop: 'KdTd6c',
    group: 'twotone',
    rule: 'K 高双色听花面，且翻牌绝对无天顺（跨度 ≥ 5，如 KT6/KJ5/KQ4/K94/K72 双色；KQ9/KJ9/KT9 等带天顺的归 4-8）',
    quickCue: '双色 + K高 + 无天顺',
    bucketNotes: [
      { tag: 'K 带两低干面（如 K72/K83 双色）', tip: '更像「带听花的 K94r」而非湿面 → 加注方 C-bet 频率明显高于母版，主打 33% 小注压榨。' },
      { tag: 'K 带两低连张（如 K87/K76/K65 双色）', tip: '底牌踩在大盲连张暗三/两对/顺听区 → 少打垃圾 C-bet，中强 Kx 面对大盲 XR 需更谨慎。' },
    ],
  },
  {
    id: 'flop_qj4tt',
    repFlop: 'QsJd4s',
    group: 'twotone',
    rule: '不含 A/K 的双色面，恰好 2 张 Q/J/T 高牌 + 1 张低牌，且翻牌绝对无天顺（跨度 ≥ 5，如 QJ4 / QT5 / JT4 / QJ6 双色；QJ8/QT8/JT9 等带天顺的归 4-8）',
    quickCue: '双色 + Q~T两高 + 无天顺',
  },
  {
    id: 'flop_t62tt',
    repFlop: 'Tc6c2d',
    group: 'twotone',
    rule: 'Q / J / T 单高双色听花面，翻牌绝对无天顺（跨度 ≥ 5，如 Q72/J63/T62/Q84 双色）',
    quickCue: '双色 + Q~T单高 + 无天顺',
    bucketNotes: [
      { tag: '底牌紧连半湿（如 Q87/J76/T65 双色）', tip: '整体虽无天顺，但下两张紧连 + 听花很湿 → 加注方收紧垃圾 C-bet，面对大盲 XR 别轻敌。' },
    ],
  },
  {
    id: 'flop_j97tt',
    repFlop: 'Jh9h7c',
    group: 'twotone',
    rule: '非三高牌的 K~T 高双色面，只要翻牌存在天顺（跨度 ≤ 4）全部归此！如 QJ8 / QT8 / JT9 / KQ9 / Q98 / J97 / T86 双色',
    quickCue: '双色 + K~T(非三高) + 有天顺',
  },
  {
    id: 'flop_952tt',
    repFlop: '9s5s2d',
    group: 'twotone',
    rule: '双色面最高牌在 9/8/7 且翻牌绝对无天顺（跨度 ≥ 5，如 952/962/842/742tt）',
    quickCue: '双色 + 9~7纯低 + 无天顺',
  },
  {
    id: 'flop_876tt',
    repFlop: '8s7s6d',
    group: 'twotone',
    rule: '双色面最高牌在 9/8/7 且翻牌存在天顺（跨度 ≤ 4，如 986/876/764/754tt）',
    quickCue: '双色 + 9~7纯低 + 天顺面',
  },
  {
    id: 'flop_542tt',
    repFlop: '5s4s2d',
    group: 'twotone',
    rule: '无对子双色听花面，最高牌 ≤ 6（100% 全是轮子天顺面，如 654/542/632tt）',
    quickCue: '双色 + ≤6 轮子天顺',
  },
];

export const FLOP_ARCHETYPES_25 = sortAndLabelBoards(RAW_ARCHETYPES_25, 'id');

export const ARCHETYPE_MAP = Object.fromEntries(FLOP_ARCHETYPES_25.map((a) => [a.id, a]));

export const ARCHETYPE_GROUPS = [
  { id: 'all', label: '全部 25 类 (1,755)' },
  ...BOARD_DRAWERS.map((d) => ({ id: d.id, label: d.shortLabel })),
  { id: 'big5', label: '⚡ 5大桶微调变体' },
];

function archLabel(id) {
  const a = ARCHETYPE_MAP[id];
  return a ? `${a.dayLabel}「${a.title}」` : id;
}

// Classify ANY 3-card flop (string like "Qh8d3c" or array of 3 card ints) into 1 of the 25 archetypes
export function classifyFlopTo25(flopInput) {
  const cards = parseCards(flopInput);
  if (cards.length !== 3 || new Set(cards).size !== 3) {
    throw new Error(`需要 3 张互不相同的牌：${flopInput}`);
  }

  const sorted = [...cards].sort((a, b) => cardRank(b) - cardRank(a));
  const ranks = sorted.map(cardRank); // 0(2) .. 12(A)
  const suits = sorted.map(cardSuit);
  const [rHi, rMid, rLo] = ranks;
  const rankNames = ranks.map((r) => RANKS[r]);

  const uniqueSuits = new Set(suits).size;
  const suitTexture = uniqueSuits === 1 ? 'monotone' : uniqueSuits === 2 ? 'twotone' : 'rainbow';
  const suitLabel = uniqueSuits === 1 ? '单色同花' : uniqueSuits === 2 ? '双色听花' : '彩虹无花';

  const isTrips = rHi === rMid && rMid === rLo;
  const isPaired = !isTrips && (rHi === rMid || rMid === rLo);
  const span = rHi - rLo;
  const broadwayCount = ranks.filter((r) => r >= 8).length; // T(8), J(9), Q(10), K(11), A(12)

  let id = null;
  const steps = [];

  if (isTrips) {
    id = 'flop_jjj';
    steps.push(`① 进抽屉 1（特殊面）：三张点数相同（${rankNames.join('-')}）→ 公三条`);
    steps.push(`② 归属：所有 13 种公三条统一归入 ${archLabel(id)}`);
  } else if (isPaired) {
    // Pure-digit 4-way split! Suit never splits the category (two-tone adds unified flush filter!)
    const pairRank = rHi === rMid ? rHi : rMid;
    const kickerRank = rHi === rMid ? rLo : rHi;
    const pairName = RANKS[pairRank];
    const kickerName = RANKS[kickerRank];
    steps.push(`① 进抽屉 2（纯数字公对子 · 不按花色拆类）：对子 ${pairName}${pairName} + 单张 ${kickerName}（花色：${suitLabel}）`);

    if (pairRank >= 9) {
      id = 'flop_qq5r';
      steps.push(`② 纯数字高度：公对 ${pairName}${pairName} ≥ J → 归入 ${archLabel(id)}`);
    } else if (kickerRank >= 11) {
      id = 'flop_a88r';
      steps.push(`② 高牌压顶反转：单张 ${kickerName} 压在 ≤T 公对 ${pairName}${pairName} 头上 → 归入 ${archLabel(id)}`);
    } else if (pairRank >= 7) {
      id = 'flop_tt4r';
      steps.push(`② 纯数字高度：中公对 ${pairName}${pairName} (T/9) 且无 A/K 压顶 → 归入 ${archLabel(id)}`);
    } else {
      id = 'flop_774tt';
      steps.push(`② 纯数字高度：低公对 ${pairName}${pairName} (≤8) 且无 A/K 压顶 → 归入 ${archLabel(id)}`);
    }
    if (suitTexture === 'twotone') {
      steps.push('③ 💧 附带双色听花滤镜：尺度/频率基本不变，听花接管半诈唬与 XR、无花中对略多过牌、强牌略少慢打。');
    }
  } else if (suitTexture === 'monotone') {
    steps.push(`① 进抽屉 1（特殊面·单色同花）：最高牌为 ${rankNames[0]}，跨度 = ${span}`);
    if (rHi >= 10) {
      id = 'flop_ak8ccc';
      steps.push(`② 高度判定：最高牌 ${rankNames[0]} ≥ Q → 归入 ${archLabel(id)}`);
    } else if (span <= 4) {
      id = 'flop_986ccc';
      steps.push(`② 天顺判定：最高牌 ${rankNames[0]} ≤ J 且翻牌已有天顺（跨度 ${span} ≤ 4）→ 归入 ${archLabel(id)}`);
    } else {
      id = 'flop_t73sss';
      steps.push(`② 天顺判定：最高牌 ${rankNames[0]} ≤ J 且翻牌无天顺（跨度 ${span} ≥ 5）→ 归入 ${archLabel(id)}`);
    }
  } else if (suitTexture === 'rainbow') {
    steps.push(`① 进抽屉 3（非公对·彩虹面）：点数 ${rankNames.join('-')}（跨度 = ${span}）`);
    if (rHi === 12 && rMid >= 10) {
      id = 'flop_ak9r';
      steps.push(`② 第一层(A/双顶高)：含 ${rankNames[0]}${rankNames[1]} 双顶大牌 → 归入 ${archLabel(id)}`);
    } else if (rHi === 11 && rMid === 10) {
      id = 'flop_ak9r';
      steps.push(`② 第一层(A/双顶高)：含 KQ 双顶大牌 → 归入 ${archLabel(id)}`);
    } else if (rHi === 12) {
      id = 'flop_aj6r';
      steps.push(`② 第一层(A/双顶高)：其余 A 高（次高 ${rankNames[1]} ≤ J）→ 归入 ${archLabel(id)}`);
    } else if (rHi >= 8) {
      if (span <= 4) {
        id = 'flop_qt8r';
        steps.push(`② 第二层(K~T中高)：翻牌有天顺（跨度 ${span} ≤ 4）→ 归入 ${archLabel(id)}`);
      } else {
        id = 'flop_k94r';
        steps.push(`② 第二层(K~T中高)：翻牌无天顺（跨度 ${span} ≥ 5）→ 归入 ${archLabel(id)}`);
      }
    } else if (span <= 4) {
      id = 'flop_765r';
      steps.push(`② 第三层(≤9纯低)：翻牌有天顺（跨度 ${span} ≤ 4）→ 归入 ${archLabel(id)}`);
    } else {
      id = 'flop_952r';
      steps.push(`② 第三层(≤9纯低)：翻牌无天顺（跨度 ${span} ≥ 5）→ 归入 ${archLabel(id)}`);
    }
  } else {
    // Unpaired Two-Tone (11 classes)
    steps.push(`① 进抽屉 4（非公对·双色听花面）：点数 ${rankNames.join('-')}（高牌 T+ 数量 = ${broadwayCount}，跨度 = ${span}）`);
    if (broadwayCount === 3) {
      id = 'flop_kqjtt';
      steps.push(`② 三高天顺：三张全部 ≥ T（100% 必有大牌天顺）→ 归入 ${archLabel(id)}`);
    } else if (rHi === 12 && broadwayCount === 2) {
      id = 'flop_aq5tt';
      steps.push(`② A高归拢区：A 带一高牌(${rankNames[1]})配一低牌(${rankNames[2]}) → 归入 ${archLabel(id)}`);
    } else if (rHi === 12) {
      if (rMid <= 4 || rMid - rLo <= 2) {
        id = 'flop_a54tt';
        steps.push(`② A高归拢区：两低牌(${rankNames[1]}${rankNames[2]})落轮子区(≤6)或连低(差≤2) → 归入 ${archLabel(id)}`);
      } else {
        id = 'flop_a73tt';
        steps.push(`② A高归拢区：两低牌无连干面(${rankNames[1]}-${rankNames[2]} 差=${rMid - rLo}≥3) → 归入 ${archLabel(id)}`);
      }
    } else if (rHi >= 8) {
      if (span <= 4) {
        id = 'flop_j97tt';
        steps.push(`② K~T 中高区（天顺优先）：翻牌存在天顺（跨度 ${span} ≤ 4，含 KQ9/QJ8/JT9/J97 等）→ 统一归入 ${archLabel(id)}`);
      } else if (rHi === 11) {
        id = 'flop_kt6tt';
        steps.push(`② K~T 中高区（无天顺）：最高牌为 K 且翻牌无天顺（跨度 ${span} ≥ 5）→ 归入 ${archLabel(id)}`);
      } else if (broadwayCount === 2) {
        id = 'flop_qj4tt';
        steps.push(`② K~T 中高区（无天顺）：Q~T 两高牌(${rankNames[0]}${rankNames[1]})配一低牌且无天顺（跨度 ${span} ≥ 5）→ 归入 ${archLabel(id)}`);
      } else {
        id = 'flop_t62tt';
        steps.push(`② K~T 中高区（无天顺）：Q~T 单高且翻牌无天顺（跨度 ${span} ≥ 5）→ 归入 ${archLabel(id)}`);
      }
    } else if (rHi <= 4) {
      id = 'flop_542tt';
      steps.push(`② ≤9 纯低区：最高牌 ${rankNames[0]} ≤ 6（100% 轮子天顺面）→ 归入 ${archLabel(id)}`);
    } else if (span <= 4) {
      id = 'flop_876tt';
      steps.push(`② ≤9 纯低区：9~7 纯低且翻牌有天顺（跨度 ${span} ≤ 4）→ 归入 ${archLabel(id)}`);
    } else {
      id = 'flop_952tt';
      steps.push(`② ≤9 纯低区：9~7 纯低且翻牌无天顺（跨度 ${span} ≥ 5）→ 归入 ${archLabel(id)}`);
    }
  }

  const pairRank = isPaired ? (rHi === rMid ? rHi : rMid) : -1;
  const kickerRank = isPaired ? (rHi === rMid ? rLo : rHi) : -1;
  const subNote = detectBigBucketNuance(id, {
    rHi,
    rMid,
    rLo,
    span,
    broadwayCount,
    pairRank,
    kickerRank,
    suitTexture,
  });
  const pairedFlushNote = isPaired && suitTexture === 'twotone' ? PAIRED_FLUSH_FILTER_NOTE : null;

  return {
    cards: sorted,
    archetype: ARCHETYPE_MAP[id],
    features: {
      suitTexture,
      suitLabel,
      isTrips,
      isPaired,
      span,
      broadwayCount,
      hiRank: rankNames[0],
    },
    steps,
    subNote,
    pairedFlushNote,
  };
}

// Detect whether a specific flop inside one of the 5 major merged buckets (or key nuance classes) is a heterogeneous sub-variant
function detectBigBucketNuance(id, { rHi, rMid, rLo, broadwayCount, pairRank, kickerRank, suitTexture }) {
  if (id === 'flop_ak8ccc') {
    if (rMid <= 9) {
      const nutBlocker = rHi === 12 ? 'K 花' : 'A 花';
      const qNote = rHi === 10 ? '；尤其 Q 高单色（A/K 都在牌库外）在 3BP/4BP 胜率接近五五开，按 1-3 控池节奏打！' : '';
      return {
        isVariant: true,
        tag: `单高单色回调（占 1-2 实战 81% · 第一阻断看 ${nutBlocker}）`,
        direction: `母版 AK8ccc 是 AK 双锁极强上限；本题仅单张高牌在桌，BB 坚果占比其实略反超 UTG → 坚持 25%–33% 小注但把 UTG C-bet 频率回调至 45%–55%，手里有 ${nutBlocker} 再高频施压/抓鸡${qNote}`,
      };
    }
    return {
      isVariant: false,
      tag: '贴近母版双大牌锁花上限（AK/AQ/KQ 单色，占 1-2 的 19%）',
      direction: '两张大牌同花锁在桌上大幅削减对手成花组合，直接按母版 AK8ccc 高频 25%–33% 小注压制即可。',
    };
  }

  if (id === 'flop_qq5r') {
    if (kickerRank >= 8) {
      return {
        isVariant: true,
        tag: `配高牌 ≥T 变体（如 KKJ/QQT/AAK${suitTexture === 'twotone' ? ' 双色' : ''}）`,
        direction:
          '大高配牌带来更多顶对碰撞与 AQ/AT/QT 顺听 → C-bet 频率比母版 QQ5 略降 ~10%，注意对手高配牌中对与顺听；尺度依然保持 25%–33% 小注。',
      };
    }
    return {
      isVariant: false,
      tag: '贴近标准母版区间（高公对 ≥J + 低配牌）',
      direction: '高公对配低牌是进攻方绝对统治面，直接按母版 QQ5 高频 25%–33% 极小注压制即可。',
    };
  }

  if (id === 'flop_774tt') {
    if (kickerRank >= 8 || Math.abs(pairRank - kickerRank) <= 2) {
      return {
        isVariant: true,
        tag: '紧连/中高压顶低公对变体（如 887/Q77/J66）',
        direction:
          '多了顺听或 Q/J 高张压顶 → Q/J 压顶时加注方略增小注频率，887/776 紧连时防大盲顺听高频 Check-Raise。',
      };
    }
    return {
      isVariant: false,
      tag: '贴近标准母版区间（纯低公对 ≤8）',
      direction: '大盲三条密度压制前位，保持小注控频、严禁打大注去喂对手三条。',
    };
  }

  if (id === 'flop_k94r') {
    if (broadwayCount === 2) {
      return {
        isVariant: true,
        tag: '双高牌彩虹变体（如 KJ5/KT4/QJ4/JT4 虹）',
        direction:
          '两张 T+ 高牌带来大量顺听牌与顶对碰撞，不再是纯干 K94r → 略降无脑全范围小注频率，可混入更多 50%–66% 中大注两极化。',
      };
    }
    if (rHi <= 9) {
      return {
        isVariant: true,
        tag: 'J/T 低压顶彩虹变体（如 J62/T52 虹）',
        direction:
          '最高牌仅 J/T，大盲范围贴合度比 K 高面更好 → 加注方比母版 K94r 多过牌约 10% 弱空气，大盲 XR 空间略大。',
      };
    }
    return {
      isVariant: false,
      tag: '贴近标准母版区间（K/Q 单高无天顺虹）',
      direction: '经典干燥压制面，照搬母版 K94r 高频 33% 小注压榨大盲即可。',
    };
  }

  if (id === 'flop_kt6tt') {
    if (broadwayCount === 1 && rMid - rLo >= 3) {
      return {
        isVariant: true,
        tag: 'K 带两低干面变体（如 K72/K83 双色）',
        direction:
          '更像「带听花的 K94r」而非湿面 → 加注方 C-bet 频率明显高于母版 KT6tt，主打 33% 小注压榨大盲，仅转牌出花时控池。',
      };
    }
    if (broadwayCount === 1 && rMid - rLo <= 2) {
      return {
        isVariant: true,
        tag: 'K 带两低连张变体（如 K87/K76/K65 双色）',
        direction:
          '下两张正好踩在大盲连张两对/暗三/顺听区 → 比干 K 面少打垃圾 C-bet，中强 Kx 面对大盲 XR 需更谨慎。',
      };
    }
    return {
      isVariant: false,
      tag: '贴近标准母版区间（KQ/KJ/KT 双高听花）',
      direction: '贴近母版 KT6tt，中大注与过牌结合、防大盲借顺花听牌反攻即可。',
    };
  }

  if (id === 'flop_j97tt') {
    if (rHi === 11) {
      return {
        isVariant: true,
        tag: 'K 高双高天顺微调（如 KQ9/KJ9/KT9 双色，仅占 0.5%）',
        direction:
          '同样是有天顺的湿润面（防大盲 JT/QT/QJ 天顺反扑），但因头顶是 K + 第二张高牌，UTG 的两对与顶对厚度略高于 J97tt，抗压能力稍强、可多打少量中大注价值。',
      };
    }
    return null;
  }

  if (id === 'flop_t62tt') {
    if (rMid - rLo <= 2) {
      return {
        isVariant: true,
        tag: '底牌紧连半湿变体（如 Q87/J76/T65 双色）',
        direction:
          '虽然整体无天顺（跨度 ≥5），但下两张紧连 + 听花让大盲顺听与两对密度明显上升 → 加注方收紧垃圾 C-bet，面对大盲 XR 别轻敌，多用强顶对或有权益听牌防守。',
      };
    }
    return {
      isVariant: false,
      tag: '贴近标准母版区间（Q/J/T 单高无天顺双色）',
      direction: '贴近母版 T62tt，主打 50%–66% 中大注向听花与弱单对收费即可。',
    };
  }

  return null;
}

let cachedCatalog = null;

export function getFull1755Catalog() {
  if (cachedCatalog) return cachedCatalog;

  const byArchetype = {};
  for (const a of FLOP_ARCHETYPES_25) {
    byArchetype[a.id] = {
      archetype: a,
      strategicCount: 0,
      rawCount: 0,
      pctOfAllFlops: 0,
      flops: [],
    };
  }

  const allStrategic = [];
  let totalStrategic = 0;
  let totalRaw = 0;

  const pushEntry = (c0, c1, c2, rawWeight) => {
    const res = classifyFlopTo25([c0, c1, c2]);
    const bucket = byArchetype[res.archetype.id];
    const entry = {
      cards: res.cards,
      archetypeId: res.archetype.id,
      group: res.archetype.group,
      drawerId: res.archetype.drawerId,
      isBigVariant: Boolean(res.subNote?.isVariant),
      rawWeight,
    };
    bucket.strategicCount += 1;
    bucket.rawCount += rawWeight;
    bucket.flops.push(entry);
    allStrategic.push(entry);
    totalStrategic += 1;
    totalRaw += rawWeight;
  };

  // 1. Trips: 13 strategic (weight 4 -> 52)
  for (let r = 12; r >= 0; r--) {
    pushEntry(makeCard(r, 0), makeCard(r, 1), makeCard(r, 3), 4);
  }

  // 2. Paired: 156 rainbow (weight 12) + 156 two-tone (weight 12) = 312 strategic (3,744 raw)
  for (let pr = 12; pr >= 0; pr--) {
    for (let kr = 12; kr >= 0; kr--) {
      if (pr === kr) continue;
      pushEntry(makeCard(pr, 3), makeCard(pr, 2), makeCard(kr, 1), 12);
      pushEntry(makeCard(pr, 3), makeCard(pr, 2), makeCard(kr, 3), 12);
    }
  }

  // 3. Unpaired: C(13,3) = 286 rank triples
  for (let r1 = 12; r1 >= 2; r1--) {
    for (let r2 = r1 - 1; r2 >= 1; r2--) {
      for (let r3 = r2 - 1; r3 >= 0; r3--) {
        pushEntry(makeCard(r1, 3), makeCard(r2, 3), makeCard(r3, 3), 4);
        pushEntry(makeCard(r1, 3), makeCard(r2, 2), makeCard(r3, 1), 24);
        pushEntry(makeCard(r1, 3), makeCard(r2, 3), makeCard(r3, 1), 12);
        pushEntry(makeCard(r1, 3), makeCard(r2, 1), makeCard(r3, 3), 12);
        pushEntry(makeCard(r1, 1), makeCard(r2, 3), makeCard(r3, 3), 12);
      }
    }
  }

  for (const b of Object.values(byArchetype)) {
    b.pctOfAllFlops = (b.rawCount / totalRaw) * 100;
  }

  cachedCatalog = { totalStrategic, totalRaw, allStrategic, byArchetype };
  return cachedCatalog;
}

export function dealRandomFlop({ groupFilter = 'all' } = {}) {
  const cat = getFull1755Catalog();
  const pool =
    groupFilter === 'all'
      ? cat.allStrategic
      : groupFilter === 'big5'
        ? cat.allStrategic.filter((e) => e.isBigVariant && ARCHETYPE_MAP[e.archetypeId]?.isBigBucket)
        : cat.allStrategic.filter((e) => e.drawerId === groupFilter);

  const totalW = pool.reduce((s, e) => s + e.rawWeight, 0);
  let r = Math.random() * totalW;
  let picked = pool[pool.length - 1];
  for (const e of pool) {
    r -= e.rawWeight;
    if (r <= 0) {
      picked = e;
      break;
    }
  }

  const perm = [0, 1, 2, 3];
  for (let i = 3; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [perm[i], perm[j]] = [perm[j], perm[i]];
  }
  const remapped = picked.cards.map((c) => makeCard(cardRank(c), perm[cardSuit(c)]));
  return classifyFlopTo25(remapped);
}

// Create a Fisher-Yates shuffled order covering ALL 1,755 strategic flops (0..1754) exactly once
export function createShuffled1755Order() {
  const cat = getFull1755Catalog();
  const order = Array.from({ length: cat.totalStrategic }, (_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

// Deal a specific strategic flop by its index (0..1754) with a fresh random 4-suit permutation
// (preserves 100% strategic isomorphism while giving natural table suit variety)
export function dealStrategicFlopByIndex(strategicIdx) {
  const cat = getFull1755Catalog();
  const safeIdx = Math.max(0, Math.min(cat.allStrategic.length - 1, Number(strategicIdx) || 0));
  const entry = cat.allStrategic[safeIdx];
  const perm = [0, 1, 2, 3];
  for (let i = 3; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [perm[i], perm[j]] = [perm[j], perm[i]];
  }
  const remapped = entry.cards.map((c) => makeCard(cardRank(c), perm[cardSuit(c)]));
  const res = classifyFlopTo25(remapped);
  return { ...res, strategicIdx: safeIdx };
}

export function buildSmartChoices(correctArchetypeId) {
  const correct = ARCHETYPE_MAP[correctArchetypeId];
  const sameSub = FLOP_ARCHETYPES_25.filter((a) => a.subGroup === correct.subGroup && a.id !== correct.id);
  const sameDrawer = FLOP_ARCHETYPES_25.filter(
    (a) => a.drawerId === correct.drawerId && a.subGroup !== correct.subGroup && a.id !== correct.id
  );
  const otherDrawers = FLOP_ARCHETYPES_25.filter((a) => a.drawerId !== correct.drawerId);

  const shuffle = (arr) => {
    const cp = [...arr];
    for (let i = cp.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [cp[i], cp[j]] = [cp[j], cp[i]];
    }
    return cp;
  };

  const distractors = [];
  for (const a of shuffle(sameSub)) if (distractors.length < 3) distractors.push(a);
  for (const a of shuffle(sameDrawer)) if (distractors.length < 3) distractors.push(a);
  for (const a of shuffle(otherDrawers)) if (distractors.length < 3) distractors.push(a);

  return shuffle([correct, ...distractors]);
}

export function sampleFlopsForArchetype(archetypeId, count = 4) {
  const cat = getFull1755Catalog();
  const bucket = cat.byArchetype[archetypeId];
  if (!bucket || bucket.flops.length === 0) return [];

  const chosen = [];
  const used = new Set();
  const n = Math.min(count, bucket.flops.length);
  let guard = 0;
  while (chosen.length < n && guard < 100) {
    guard++;
    const idx = Math.floor(Math.random() * bucket.flops.length);
    if (used.has(idx)) continue;
    used.add(idx);
    const perm = [0, 1, 2, 3];
    for (let i = 3; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [perm[i], perm[j]] = [perm[j], perm[i]];
    }
    chosen.push(bucket.flops[idx].cards.map((c) => makeCard(cardRank(c), perm[cardSuit(c)])));
  }
  return chosen;
}

export function formatFlopCode(cards) {
  return cards.map((c) => RANKS[cardRank(c)] + SUITS[cardSuit(c)]).join('');
}
