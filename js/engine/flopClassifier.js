// Exact 1,755 Strategic Flops (22,100 Raw Flops) -> 24 Masterclass Archetype Classifier
// MECE (Mutually Exclusive, Collectively Exhaustive) partition with human-readable decision-tree reasons.

import { RANKS, SUITS, cardRank, cardSuit, makeCard, parseCards } from './cards.js';

// Metadata for all 24 Masterclass Archetypes (aligned 1-to-1 with BOARD_MASTERCLASSES)
export const FLOP_ARCHETYPES_24 = [
  // Group: Trips (1)
  {
    id: 'flop_jjj',
    dayLabel: 'DAY 24',
    repFlop: 'JcJdJs',
    title: '公三条压轴结构面',
    group: 'trips',
    groupLabel: '公三条（1类）',
    rule: '三张公共牌点数完全相同（AAA ～ 222）',
    quickCue: '3 张同点 → 无条件归 DAY 24',
  },
  // Group: Paired (5)
  {
    id: 'flop_kkjtt',
    dayLabel: 'DAY 20',
    repFlop: 'KhKdJh',
    title: '高公对连接听花面',
    group: 'paired',
    groupLabel: '公对子（5类）',
    rule: '双色听花公对，且公对点数 ≥ 9（99x ～ AAx 双色）',
    quickCue: '公对 + 双色听花 + 对子≥9',
  },
  {
    id: 'flop_774tt',
    dayLabel: 'DAY 9',
    repFlop: '7c7s4s',
    title: '低公对子双色面',
    group: 'paired',
    groupLabel: '公对子（5类）',
    rule: '双色听花公对，且公对点数 ≤ 8（22x ～ 88x 双色）',
    quickCue: '公对 + 双色听花 + 对子≤8',
  },
  {
    id: 'flop_a88r',
    dayLabel: 'DAY 15',
    repFlop: 'Ad8c8s',
    title: '高牌带低公对面',
    group: 'paired',
    groupLabel: '公对子（5类）',
    rule: '彩虹公对，单张高牌为 A 或 K，且公对点数 ≤ 9（如 A88r / K77r）',
    quickCue: '公对 + 彩虹 + A/K压顶 + 对子≤9',
  },
  {
    id: 'flop_qq5r',
    dayLabel: 'DAY 5',
    repFlop: 'QcQd5s',
    title: '公对子干燥面（高公对）',
    group: 'paired',
    groupLabel: '公对子（5类）',
    rule: '彩虹公对，且公对点数 ≥ J（AAx / KKx / QQx / JJx 彩虹）',
    quickCue: '公对 + 彩虹 + 对子≥J',
  },
  {
    id: 'flop_tt4r',
    dayLabel: 'DAY 22',
    repFlop: 'TsTd4c',
    title: '中公对干燥面',
    group: 'paired',
    groupLabel: '公对子（5类）',
    rule: '其余彩虹公对（对子 ≤ T 且不被 A/K 压低对，如 TT4r / 993r / Q77r）',
    quickCue: '公对 + 彩虹 + 中低对子(非A/K压低对)',
  },
  // Group: Monotone (3)
  {
    id: 'flop_ak8ccc',
    dayLabel: 'DAY 14',
    repFlop: 'AcKc8c',
    title: '双高牌/高牌单色同花面',
    group: 'monotone',
    groupLabel: '单色同花（3类）',
    rule: '三张同花色，且最高牌 ≥ Q（A / K / Q 高单色面）',
    quickCue: '单色 + 最高牌≥Q',
  },
  {
    id: 'flop_986ccc',
    dayLabel: 'DAY 23',
    repFlop: '9c8c6c',
    title: '中低单色连接极湿面',
    group: 'monotone',
    groupLabel: '单色同花（3类）',
    rule: '三张同花色，最高牌 ≤ J，且三张紧密连接（极差 ≤ 4，如 J98/986/765 单色）',
    quickCue: '单色 + 最高牌≤J + 紧连(跨度≤4)',
  },
  {
    id: 'flop_t73sss',
    dayLabel: 'DAY 6',
    repFlop: 'Ts7s3s',
    title: '单色同花面（中低离散）',
    group: 'monotone',
    groupLabel: '单色同花（3类）',
    rule: '三张同花色，最高牌 ≤ J，且牌面离散（极差 ≥ 5，如 T73/J62/952 单色）',
    quickCue: '单色 + 最高牌≤J + 离散(跨度≥5)',
  },
  // Group: Unpaired Rainbow (6)
  {
    id: 'flop_ak9r',
    dayLabel: 'DAY 19',
    repFlop: 'AsKd9c',
    title: '双顶高牌干燥彩虹面',
    group: 'rainbow',
    groupLabel: '非公对彩虹（6类）',
    rule: '无对子彩虹面，同时含 AK / AQ / KQ 双顶大牌（如 AK9r / AQ5r / KQ4r）',
    quickCue: '彩虹 + 含 AK / AQ / KQ 双顶高',
  },
  {
    id: 'flop_aj6r',
    dayLabel: 'DAY 3',
    repFlop: 'AdJc6s',
    title: 'A高大牌封顶面',
    group: 'rainbow',
    groupLabel: '非公对彩虹（6类）',
    rule: '其余 A 高彩虹面（不含 K/Q，如 AJ6r / AT4r / A83r / A54r）',
    quickCue: '彩虹 + A高(次高≤J)',
  },
  {
    id: 'flop_qt8r',
    dayLabel: 'DAY 10',
    repFlop: 'QdTc8s',
    title: '中高连接彩虹面',
    group: 'rainbow',
    groupLabel: '非公对彩虹（6类）',
    rule: '非 A 高彩虹面，最高牌在 K–T 且三张连接紧凑（极差 ≤ 4，如 KJT/QT8/J98/T97r）',
    quickCue: '彩虹 + K~T高 + 顺子紧连(跨度≤4)',
  },
  {
    id: 'flop_k94r',
    dayLabel: 'DAY 1',
    repFlop: 'Ks9h4d',
    title: '干燥静态高牌面',
    group: 'rainbow',
    groupLabel: '非公对彩虹（6类）',
    rule: '其余 K / Q / J / T 高离散彩虹面（极差 ≥ 5，如 K94r / Q72r / J63r / T52r）',
    quickCue: '彩虹 + K~T高 + 离散(跨度≥5)',
  },
  {
    id: 'flop_765r',
    dayLabel: 'DAY 21',
    repFlop: '7c6d5s',
    title: '纯低连接彩虹面',
    group: 'rainbow',
    groupLabel: '非公对彩虹（6类）',
    rule: '无对子彩虹面，最高牌 ≤ 9，且三张紧密连接（极差 ≤ 4，如 986r / 875r / 765r / 542r）',
    quickCue: '彩虹 + 最高牌≤9 + 紧连(跨度≤4)',
  },
  {
    id: 'flop_952r',
    dayLabel: 'DAY 11',
    repFlop: '9d5c2s',
    title: '低离散干燥彩虹面',
    group: 'rainbow',
    groupLabel: '非公对彩虹（6类）',
    rule: '无对子彩虹面，最高牌 ≤ 9，且牌面离散干燥（极差 ≥ 5，如 952r / 842r / 732r）',
    quickCue: '彩虹 + 最高牌≤9 + 离散(跨度≥5)',
  },
  // Group: Unpaired Two-Tone (9)
  {
    id: 'flop_kqjtt',
    dayLabel: 'DAY 7',
    repFlop: 'KhQcJh',
    title: '三张高牌连接双色面',
    group: 'twotone',
    groupLabel: '非公对双色听花（9类）',
    rule: '无对子双色听花面，三张全部是 T+ 高牌（AKQ/AKJ/KQJ/QJT/AJT 双色）',
    quickCue: '双色 + 3 张全部 ≥ T',
  },
  {
    id: 'flop_a54tt',
    dayLabel: 'DAY 13',
    repFlop: 'Ah5c4h',
    title: 'A高轮子连接听花面',
    group: 'twotone',
    groupLabel: '非公对双色听花（9类）',
    rule: 'A 高双色两低牌（次高 ≤ 9），且两低牌落入轮子区（次高 ≤ 6）或紧连（差 ≤ 2，如 A54/A63/A98tt）',
    quickCue: '双色 + A高两低 + 轮子/低牌紧连',
  },
  {
    id: 'flop_a73tt',
    dayLabel: 'DAY 8',
    repFlop: 'As7s3d',
    title: 'A高两低双色听花面',
    group: 'twotone',
    groupLabel: '非公对双色听花（9类）',
    rule: 'A 高双色两低牌（次高 7–9），且两低牌离散不连（差 ≥ 3，如 A73/A94/A83tt）',
    quickCue: '双色 + A高两低 + 离散不连',
  },
  {
    id: 'flop_kt6tt',
    dayLabel: 'DAY 12',
    repFlop: 'KdTd6c',
    title: 'K高连接双色听花面',
    group: 'twotone',
    groupLabel: '非公对双色听花（9类）',
    rule: '非三高牌的 K 高双色听花面（如 KT6/KJ5/K94/K83/KQ4 双色）',
    quickCue: '双色 + K高(非三高牌)',
  },
  {
    id: 'flop_qj4tt',
    dayLabel: 'DAY 16',
    repFlop: 'QsJd4s',
    title: '两高一低连接听花面',
    group: 'twotone',
    groupLabel: '非公对双色听花（9类）',
    rule: '双色面恰好 2 张高牌(T+) + 1 张低牌(≤9)，且最高牌为 A/Q/J（如 QJ4/QT5/JT4/AQ6/AJ5tt）',
    quickCue: '双色 + 两高(T+)配一低(A/Q/J高)',
  },
  {
    id: 'flop_j97tt',
    dayLabel: 'DAY 2',
    repFlop: 'Jh9h7c',
    title: '湿润中低连接双色面',
    group: 'twotone',
    groupLabel: '非公对双色听花（9类）',
    rule: '双色面单高牌 Q/J/T（次高 ≤ 9），且三张连接紧凑（极差 ≤ 4，如 Q98/J97/T86tt）',
    quickCue: '双色 + Q/J/T单高 + 顺子紧连(跨度≤4)',
  },
  {
    id: 'flop_542tt',
    dayLabel: 'DAY 18',
    repFlop: '5s4s2d',
    title: '超低轮子连接双色面',
    group: 'twotone',
    groupLabel: '非公对双色听花（9类）',
    rule: '无对子双色听花面，最高牌 ≤ 6（全部 6 高以下超低轮子面，如 654/542/632tt）',
    quickCue: '双色 + 最高牌 ≤ 6（超低轮子）',
  },
  {
    id: 'flop_876tt',
    dayLabel: 'DAY 4',
    repFlop: '8s7s6d',
    title: '纯低连接双色面',
    group: 'twotone',
    groupLabel: '非公对双色听花（9类）',
    rule: '双色面最高牌在 9/8/7，且三张连接紧凑（极差 ≤ 4，如 986/876/764/754tt）',
    quickCue: '双色 + 9/8/7高 + 紧连(跨度≤4)',
  },
  {
    id: 'flop_t62tt',
    dayLabel: 'DAY 17',
    repFlop: 'Tc6c2d',
    title: '中离散双色听花面',
    group: 'twotone',
    groupLabel: '非公对双色听花（9类）',
    rule: '其余 Q～7 高离散双色听花面（单高或纯低且极差 ≥ 5，如 Q72/J63/T62/952/842tt）',
    quickCue: '双色 + Q~7高 + 离散(跨度≥5)',
  },
];

export const ARCHETYPE_MAP = Object.fromEntries(FLOP_ARCHETYPES_24.map((a) => [a.id, a]));

export const ARCHETYPE_GROUPS = [
  { id: 'all', label: '全部 1,755 种' },
  { id: 'twotone', label: '双色听花 (858)' },
  { id: 'paired', label: '公对子 (312)' },
  { id: 'rainbow', label: '彩虹非对 (286)' },
  { id: 'monotone', label: '单色同花 (286)' },
  { id: 'trips', label: '公三条 (13)' },
];

// Classify ANY 3-card flop (string like "Qh8d3c" or array of 3 card ints) into 1 of the 24 archetypes
// Returns { archetype, features, steps[] } explaining the exact decision tree path!
export function classifyFlopTo24(flopInput) {
  const cards = parseCards(flopInput);
  if (cards.length !== 3 || new Set(cards).size !== 3) {
    throw new Error(`需要 3 张互不相同的牌：${flopInput}`);
  }

  // Sort descending by rank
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
    steps.push(`① 牌型骨架：三张点数全部相同（${rankNames.join('-')}）→ 公三条`);
    steps.push('② 结论：所有 13 种公三条统一归入 DAY 24「公三条压轴结构面」');
  } else if (isPaired) {
    const pairRank = rHi === rMid ? rHi : rMid;
    const kickerRank = rHi === rMid ? rLo : rHi;
    const pairName = RANKS[pairRank];
    const kickerName = RANKS[kickerRank];
    steps.push(`① 牌型骨架：公对子（对子 ${pairName}${pairName} + 单张 ${kickerName}），花色为「${suitLabel}」`);

    if (suitTexture === 'twotone') {
      if (pairRank >= 7) {
        // 9 is index 7
        id = 'flop_kkjtt';
        steps.push(`② 对子高度：公对 ${pairName}${pairName} ≥ 9 且带双色听花 → 归入 DAY 20「高公对连接听花面」`);
      } else {
        id = 'flop_774tt';
        steps.push(`② 对子高度：公对 ${pairName}${pairName} ≤ 8 且带双色听花 → 归入 DAY 9「低公对子双色面」`);
      }
    } else {
      // Rainbow paired
      if ((kickerRank === 12 || kickerRank === 11) && pairRank <= 7) {
        id = 'flop_a88r';
        steps.push(`② 结构特征：高牌 ${kickerName} 压顶 + 低公对 ${pairName}${pairName} (≤9) 彩虹 → 归入 DAY 15「高牌带低公对面」`);
      } else if (pairRank >= 9) {
        // J is index 9
        id = 'flop_qq5r';
        steps.push(`② 对子高度：高公对 ${pairName}${pairName} (≥J) 干燥彩虹 → 归入 DAY 5「公对子干燥面」`);
      } else {
        id = 'flop_tt4r';
        steps.push(`② 对子高度：中低公对 ${pairName}${pairName} (≤T 且非 A/K 压低对) 彩虹 → 归入 DAY 22「中公对干燥面」`);
      }
    }
  } else if (suitTexture === 'monotone') {
    steps.push(`① 牌型骨架：三张同花色「单色同花面」，最高牌为 ${rankNames[0]}，极差跨度 = ${span}`);
    if (rHi >= 10) {
      // Q(10), K(11), A(12)
      id = 'flop_ak8ccc';
      steps.push(`② 高度判定：最高牌 ${rankNames[0]} ≥ Q → 归入 DAY 14「双高牌/高牌单色同花面」`);
    } else if (span <= 4) {
      id = 'flop_986ccc';
      steps.push(`② 连接度判定：最高牌 ${rankNames[0]} ≤ J 且三张紧连（极差 ${span} ≤ 4）→ 归入 DAY 23「中低单色连接极湿面」`);
    } else {
      id = 'flop_t73sss';
      steps.push(`② 连接度判定：最高牌 ${rankNames[0]} ≤ J 且牌面离散（极差 ${span} ≥ 5）→ 归入 DAY 6「单色同花面（中低离散）」`);
    }
  } else if (suitTexture === 'rainbow') {
    steps.push(`① 牌型骨架：非公对「彩虹面」，点数 ${rankNames.join('-')}（极差跨度 = ${span}）`);
    if (rHi === 12 && rMid >= 10) {
      // AKx / AQx
      id = 'flop_ak9r';
      steps.push(`② 顶高判定：同时含 ${rankNames[0]}${rankNames[1]} 双顶大牌 → 归入 DAY 19「双顶高牌干燥彩虹面」`);
    } else if (rHi === 11 && rMid === 10) {
      // KQx
      id = 'flop_ak9r';
      steps.push('② 顶高判定：同时含 KQ 双顶大牌 → 归入 DAY 19「双顶高牌干燥彩虹面」');
    } else if (rHi === 12) {
      id = 'flop_aj6r';
      steps.push(`② 顶高判定：A 高彩虹面（次高 ${rankNames[1]} ≤ J）→ 归入 DAY 3「A高大牌封顶面」`);
    } else if (rHi >= 8) {
      // K(11), Q(10), J(9), T(8)
      if (span <= 4) {
        id = 'flop_qt8r';
        steps.push(`② 连接度判定：最高牌 ${rankNames[0]} (K–T) 且紧连（极差 ${span} ≤ 4）→ 归入 DAY 10「中高连接彩虹面」`);
      } else {
        id = 'flop_k94r';
        steps.push(`② 连接度判定：最高牌 ${rankNames[0]} (K–T) 且离散（极差 ${span} ≥ 5）→ 归入 DAY 1「干燥静态高牌面」`);
      }
    } else if (span <= 4) {
      id = 'flop_765r';
      steps.push(`② 低牌连接判定：最高牌 ${rankNames[0]} ≤ 9 且紧连（极差 ${span} ≤ 4）→ 归入 DAY 21「纯低连接彩虹面」`);
    } else {
      id = 'flop_952r';
      steps.push(`② 低牌离散判定：最高牌 ${rankNames[0]} ≤ 9 且离散（极差 ${span} ≥ 5）→ 归入 DAY 11「低离散干燥彩虹面」`);
    }
  } else {
    // Unpaired Two-Tone
    steps.push(`① 牌型骨架：非公对「双色听花面」，点数 ${rankNames.join('-')}（高牌 T+ 数量 = ${broadwayCount}，极差 = ${span}）`);
    if (broadwayCount === 3) {
      id = 'flop_kqjtt';
      steps.push('② 高牌密度：三张全部 ≥ T（全百老汇双色）→ 归入 DAY 7「三张高牌连接双色面」');
    } else if (rHi === 11) {
      // K high (not 3 broadways)
      id = 'flop_kt6tt';
      steps.push(`② K 高听花判定：最高牌为 K 且非三高牌 → 归入 DAY 12「K高连接双色听花面」`);
    } else if (broadwayCount === 2) {
      // A+high+low, Q+high+low, J+T+low
      id = 'flop_qj4tt';
      steps.push(`② 高低结构：两高牌(${rankNames[0]}${rankNames[1]})配一低牌(${rankNames[2]})双色 → 归入 DAY 16「两高一低连接听花面」`);
    } else if (rHi === 12) {
      // A high + 2 low cards (rMid <= 7 i.e. <= 9)
      if (rMid <= 4 || rMid - rLo <= 2) {
        // 6 is index 4
        id = 'flop_a54tt';
        steps.push(`② 轮子/低连判定：A 高配两低牌(${rankNames[1]}${rankNames[2]})处于轮子区(≤6)或紧连(差≤2) → 归入 DAY 13「A高轮子连接听花面」`);
      } else {
        id = 'flop_a73tt';
        steps.push(`② 离散低牌判定：A 高配两离散低牌(${rankNames[1]}-${rankNames[2]} 差=${rMid - rLo}≥3) → 归入 DAY 8「A高两低双色听花面」`);
      }
    } else if (rHi >= 8) {
      // Q(10), J(9), T(8) single broadway + 2 low
      if (span <= 4) {
        id = 'flop_j97tt';
        steps.push(`② 湿润连接判定：单高牌 ${rankNames[0]} (Q–T) 且紧连（极差 ${span} ≤ 4）→ 归入 DAY 2「湿润中低连接双色面」`);
      } else {
        id = 'flop_t62tt';
        steps.push(`② 离散判定：单高牌 ${rankNames[0]} (Q–T) 且离散（极差 ${span} ≥ 5）→ 归入 DAY 17「中离散双色听花面」`);
      }
    } else if (rHi <= 4) {
      // 6 high or lower (6=4, 5=3, 4=2)
      id = 'flop_542tt';
      steps.push(`② 超低轮子判定：最高牌 ${rankNames[0]} ≤ 6 → 归入 DAY 18「超低轮子连接双色面」`);
    } else if (span <= 4) {
      // 9 / 8 / 7 high connected
      id = 'flop_876tt';
      steps.push(`② 纯低连接判定：最高牌 ${rankNames[0]} (9–7) 且紧连（极差 ${span} ≤ 4）→ 归入 DAY 4「纯低连接双色面」`);
    } else {
      id = 'flop_t62tt';
      steps.push(`② 中低离散判定：最高牌 ${rankNames[0]} (9–7) 且离散（极差 ${span} ≥ 5）→ 归入 DAY 17「中离散双色听花面」`);
    }
  }

  return {
    archetype: ARCHETYPE_MAP[id],
    cards: sorted,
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
  };
}

let cachedCatalog = null;

// Enumerate ALL 1,755 strategically distinct flops (and their exact raw counts summing to 22,100)
export function getFull1755Catalog() {
  if (cachedCatalog) return cachedCatalog;

  const byArchetype = {};
  for (const a of FLOP_ARCHETYPES_24) {
    byArchetype[a.id] = {
      archetype: a,
      strategicCount: 0,
      rawCount: 0,
      pctOfAllFlops: 0,
      flops: [], // list of { cards: [c0,c1,c2], rawWeight }
    };
  }

  const allStrategic = [];
  let totalStrategic = 0;
  let totalRaw = 0;

  const pushEntry = (c0, c1, c2, rawWeight) => {
    const res = classifyFlopTo24([c0, c1, c2]);
    const bucket = byArchetype[res.archetype.id];
    const entry = {
      cards: res.cards,
      archetypeId: res.archetype.id,
      group: res.archetype.group,
      rawWeight,
    };
    bucket.strategicCount += 1;
    bucket.rawCount += rawWeight;
    bucket.flops.push(entry);
    allStrategic.push(entry);
    totalStrategic += 1;
    totalRaw += rawWeight;
  };

  // 1. Trips: 13 strategic (each has C(4,3)=4 raw combos -> 52)
  for (let r = 12; r >= 0; r--) {
    pushEntry(makeCard(r, 0), makeCard(r, 1), makeCard(r, 3), 4);
  }

  // 2. Paired: 13 * 12 = 156 rainbow (weight 12) + 156 two-tone (weight 12) = 312 strategic (3,744 raw)
  for (let pr = 12; pr >= 0; pr--) {
    for (let kr = 12; kr >= 0; kr--) {
      if (pr === kr) continue;
      // Rainbow: pair (s, h) + kicker (d)
      pushEntry(makeCard(pr, 3), makeCard(pr, 2), makeCard(kr, 1), 12);
      // Two-tone: pair (s, h) + kicker (s)
      pushEntry(makeCard(pr, 3), makeCard(pr, 2), makeCard(kr, 3), 12);
    }
  }

  // 3. Unpaired: C(13,3) = 286 rank triples
  for (let r1 = 12; r1 >= 2; r1--) {
    for (let r2 = r1 - 1; r2 >= 1; r2--) {
      for (let r3 = r2 - 1; r3 >= 0; r3--) {
        // Monotone: weight 4
        pushEntry(makeCard(r1, 3), makeCard(r2, 3), makeCard(r3, 3), 4);
        // Rainbow: weight 24
        pushEntry(makeCard(r1, 3), makeCard(r2, 2), makeCard(r3, 1), 24);
        // Two-tone (3 distinct strategic suit positions, each weight 12 -> 36 raw)
        pushEntry(makeCard(r1, 3), makeCard(r2, 3), makeCard(r3, 1), 12); // top 2 suited
        pushEntry(makeCard(r1, 3), makeCard(r2, 1), makeCard(r3, 3), 12); // hi + lo suited
        pushEntry(makeCard(r1, 1), makeCard(r2, 3), makeCard(r3, 3), 12); // mid + lo suited
      }
    }
  }

  for (const b of Object.values(byArchetype)) {
    b.pctOfAllFlops = (b.rawCount / totalRaw) * 100;
  }

  cachedCatalog = {
    totalStrategic,
    totalRaw,
    allStrategic,
    byArchetype,
  };
  return cachedCatalog;
}

// Deal a genuinely random 3-card flop (with randomized suits!) weighted by REAL live-poker probabilities
export function dealRandomFlop({ groupFilter = 'all' } = {}) {
  const cat = getFull1755Catalog();
  const pool =
    groupFilter === 'all'
      ? cat.allStrategic
      : cat.allStrategic.filter((e) => e.group === groupFilter);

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

  // Randomize suit permutation so the user sees authentic varied suits (♠ ♥ ♦ ♣) just like live Macau dealing!
  const perm = [0, 1, 2, 3];
  for (let i = 3; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [perm[i], perm[j]] = [perm[j], perm[i]];
  }
  const remapped = picked.cards.map((c) => makeCard(cardRank(c), perm[cardSuit(c)]));
  return classifyFlopTo24(remapped);
}

// Pick 4 smart multiple-choice options: 1 correct + 3 most-confusable distractors from the SAME or adjacent skeleton group!
export function buildSmartChoices(correctArchetypeId) {
  const correct = ARCHETYPE_MAP[correctArchetypeId];
  const sameGroup = FLOP_ARCHETYPES_24.filter(
    (a) => a.group === correct.group && a.id !== correct.id
  );
  const otherGroups = FLOP_ARCHETYPES_24.filter((a) => a.group !== correct.group);

  const shuffle = (arr) => {
    const cp = [...arr];
    for (let i = cp.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [cp[i], cp[j]] = [cp[j], cp[i]];
    }
    return cp;
  };

  const distractors = [];
  for (const a of shuffle(sameGroup)) {
    if (distractors.length < 3) distractors.push(a);
  }
  for (const a of shuffle(otherGroups)) {
    if (distractors.length < 3) distractors.push(a);
  }

  return shuffle([correct, ...distractors]);
}

// Pick N random example flops from a specific archetype (with varied suits)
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

// Format a card int array into canonical string e.g. "Ks9h4d"
export function formatFlopCode(cards) {
  return cards.map((c) => RANKS[cardRank(c)] + SUITS[cardSuit(c)]).join('');
}
