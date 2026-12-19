// Exact 1,755 Strategic Flops (22,100 Raw Flops) -> 24 Masterclass Archetype Classifier
// MECE (Mutually Exclusive, Collectively Exhaustive) partition with human-readable decision-tree reasons.

import { RANKS, SUITS, cardRank, cardSuit, makeCard, parseCards } from './cards.js';
import { BOARD_DRAWERS, sortAndLabelBoards } from '../data/boardTaxonomy.js';

// Metadata for all 24 Masterclass Archetypes (sorted & labeled from single source boardTaxonomy.js)
const RAW_ARCHETYPES_24 = [
  // Group: Trips (1)
  {
    id: 'flop_jjj',
    dayLabel: '1-1',
    repFlop: 'JcJdJs',
    title: '公三条压轴面',
    group: 'trips',
    groupLabel: '抽屉1 · 特殊面',
    rule: '三张公共牌点数完全相同（AAA ～ 222）',
    quickCue: '3 张同点 → 无条件归 1-1',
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
    bucketNotes: [
      { tag: '离散高对（如 KK2/AA4 双色）', tip: '几乎无顺听牌，比母版干燥得多 → C-bet 频率可明显提高，主打 25%–33% 小注压制。' },
      { tag: 'A/K 压顶（如 A99/ATT 双色）', tip: '顶张高牌增强加注方范围优势，但大盲中对三条与听花仍在 → 小中注起步，遇 XR 别拿弱顶对硬刚。' },
    ],
  },
  {
    id: 'flop_774tt',
    dayLabel: '2-4',
    repFlop: '7c7s4s',
    title: '中低公对·双色听花',
    group: 'paired',
    groupLabel: '抽屉2 · 公对子',
    rule: '双色听花公对，且公对点数 ≤ 8（22x ～ 88x 双色）',
    quickCue: '公对 + 双色听花 + 对子≤8',
    bucketNotes: [
      { tag: 'A/K 压顶（如 A77/K66 双色）', tip: '顶张 A/K 让加注方从劣势翻为占优 → 借用 2-5 (A88r) 思路积极小注压制，仅转牌出花或遇 XR 时收紧。' },
      { tag: '紧连/中高压顶（如 887/Q77 双色）', tip: '多了顺听或高张碰撞 → 动作更偏两极化，注意保护中等超对并防大盲借听牌反击。' },
    ],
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
    dayLabel: '2-3',
    repFlop: 'TsTd4c',
    title: '中低公对·彩虹干燥',
    group: 'paired',
    groupLabel: '抽屉2 · 公对子',
    rule: '其余彩虹公对（对子 ≤ T 且不被 A/K 压低对，如 TT4r / 993r / Q77r）',
    quickCue: '公对 + 彩虹 + 中低对子(非A/K压低对)',
    bucketNotes: [
      { tag: '紧连公对（如 TT9/998/887 虹）', tip: '单牌紧挨公对，顺听牌与强二对激增 → 加注方 C-bet 略收紧 ~12%（少打纯空气），大盲可借顺听提高 XR 频率。' },
      { tag: '高牌压顶（如 Q77/J66/ATT 虹）', tip: '单张高牌压在公对头上 → 思路向 2-5 (A88r) 靠拢，加注方高张与超对优势增强，可更积极小注压制。' },
    ],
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
    bucketNotes: [
      { tag: '双高彩虹（如 KJ5/KT4/QJ4/JT4 虹）', tip: '两张 T+ 高牌带来大量顺听与顶对碰撞 → 比纯干 K94r 略降无脑小注频率，可混入更多 50%–66% 中大注两极化。' },
      { tag: 'J/T 单高彩虹（如 J62/T52 虹）', tip: '最高牌仅 J/T，大盲范围贴合度更好 → 加注方比 K72r 多过牌约 10% 弱空气，大盲 XR 空间略大。' },
    ],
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
    bucketNotes: [
      { tag: 'K 带两低离散（如 K72/K83 双色）', tip: '更像「带听花的 K94r」而非湿面 → 加注方 C-bet 频率明显高于母版，主打 33% 小注压榨。' },
      { tag: 'K 带两低紧连（如 K87/K76/K65 双色）', tip: '底牌踩在大盲连张暗三/两对/顺听区 → 少打垃圾 C-bet，中强 Kx 面对大盲 XR 需更谨慎。' },
    ],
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
    bucketNotes: [
      { tag: 'A 带高牌双色（如 AK4/AQ5/AJ6 双色）', tip: '见 A 当大王打：加注方顶对与大两对优势极强 → 比 QJ4tt 更偏高频小/中注持续施压，大盲少乱 XR。' },
      { tag: 'Q/J 双高极湿（如 QJ9/QJ8/JT8 双色）', tip: '三张挤在顺子区 + 同花听牌，极度湿润 → 加注方显著降频 C-bet、多用 66%–75% 大注保护强牌，大盲可积极反击。' },
    ],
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
    bucketNotes: [
      { tag: '底牌紧连半湿（如 Q87/J76/T65 双色）', tip: '总跨度虽 ≥5，但下两张紧连 + 听花很湿 → 加注方收紧垃圾 C-bet，面对大盲 XR 别轻敌。' },
      { tag: '9–7 高中低离散（如 962/842/742 双色）', tip: '最高牌 ≤9，大盲中小对与两对占比明显升高 → 加注方多过牌控池，大盲反击可比 Q/J 高面更积极。' },
    ],
  },
];

export const FLOP_ARCHETYPES_24 = sortAndLabelBoards(RAW_ARCHETYPES_24, 'id');

export const ARCHETYPE_MAP = Object.fromEntries(FLOP_ARCHETYPES_24.map((a) => [a.id, a]));

export const ARCHETYPE_GROUPS = [
  { id: 'all', label: '全部 24 类 (1,755)' },
  ...BOARD_DRAWERS.map((d) => ({ id: d.id, label: d.shortLabel })),
  { id: 'big7', label: '⚡ 7大桶易混变体' },
];

function archLabel(id) {
  const a = ARCHETYPE_MAP[id];
  return a ? `${a.dayLabel}「${a.title}」` : id;
}

// Classify ANY 3-card flop (string like "Qh8d3c" or array of 3 card ints) into 1 of the 24 archetypes
// Returns { archetype, features, steps[], subNote } explaining the exact decision tree path!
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
    steps.push(`① 进抽屉 1（特殊面）：三张点数相同（${rankNames.join('-')}）→ 公三条`);
    steps.push(`② 归属：所有 13 种公三条统一归入 ${archLabel(id)}`);
  } else if (isPaired) {
    const pairRank = rHi === rMid ? rHi : rMid;
    const kickerRank = rHi === rMid ? rLo : rHi;
    const pairName = RANKS[pairRank];
    const kickerName = RANKS[kickerRank];
    steps.push(`① 进抽屉 2（公对子）：对子 ${pairName}${pairName} + 单张 ${kickerName}，花色为「${suitLabel}」`);

    if (suitTexture === 'twotone') {
      if (pairRank >= 7) {
        id = 'flop_kkjtt';
        steps.push(`② 高度+花色：高公对 ${pairName}${pairName} (≥9) 双色听花 → 归入 ${archLabel(id)}`);
      } else {
        id = 'flop_774tt';
        steps.push(`② 高度+花色：中低公对 ${pairName}${pairName} (≤8) 双色听花 → 归入 ${archLabel(id)}`);
      }
    } else if ((kickerRank === 12 || kickerRank === 11) && pairRank <= 7) {
      id = 'flop_a88r';
      steps.push(`② 高度+花色：高牌 ${kickerName} 压低公对 ${pairName}${pairName} (≤9) 彩虹 → 归入 ${archLabel(id)}`);
    } else if (pairRank >= 9) {
      id = 'flop_qq5r';
      steps.push(`② 高度+花色：高公对 ${pairName}${pairName} (≥J) 彩虹干燥 → 归入 ${archLabel(id)}`);
    } else {
      id = 'flop_tt4r';
      steps.push(`② 高度+花色：中低公对 ${pairName}${pairName} (≤T 且非 A/K 压低对) 彩虹 → 归入 ${archLabel(id)}`);
    }
  } else if (suitTexture === 'monotone') {
    steps.push(`① 进抽屉 1（特殊面·单色同花）：最高牌为 ${rankNames[0]}，极差跨度 = ${span}`);
    if (rHi >= 10) {
      id = 'flop_ak8ccc';
      steps.push(`② 高度判定：最高牌 ${rankNames[0]} ≥ Q → 归入 ${archLabel(id)}`);
    } else if (span <= 4) {
      id = 'flop_986ccc';
      steps.push(`② 连接度判定：最高牌 ${rankNames[0]} ≤ J 且紧连（极差 ${span} ≤ 4）→ 归入 ${archLabel(id)}`);
    } else {
      id = 'flop_t73sss';
      steps.push(`② 连接度判定：最高牌 ${rankNames[0]} ≤ J 且离散（极差 ${span} ≥ 5）→ 归入 ${archLabel(id)}`);
    }
  } else if (suitTexture === 'rainbow') {
    if (rHi === 12 && rMid >= 10) {
      id = 'flop_ak9r';
      steps.push(`① 进抽屉 3（非公对·高牌区）：点数 ${rankNames.join('-')}，花色「彩虹」`);
      steps.push(`② 数字结构：含 ${rankNames[0]}${rankNames[1]} 双顶大牌 → 归入 ${archLabel(id)}`);
    } else if (rHi === 11 && rMid === 10) {
      id = 'flop_ak9r';
      steps.push(`① 进抽屉 3（非公对·高牌区）：点数 ${rankNames.join('-')}，花色「彩虹」`);
      steps.push(`② 数字结构：含 KQ 双顶大牌 → 归入 ${archLabel(id)}`);
    } else if (rHi === 12) {
      id = 'flop_aj6r';
      steps.push(`① 进抽屉 3（非公对·高牌区）：点数 ${rankNames.join('-')}，花色「彩虹」`);
      steps.push(`② 数字结构：A 高单高牌（次高 ${rankNames[1]} ≤ J）→ 归入 ${archLabel(id)}`);
    } else if (rHi >= 8) {
      if (span <= 4) {
        id = 'flop_qt8r';
        steps.push(`① 进抽屉 4（非公对·连接/低牌区）：点数 ${rankNames.join('-')}，花色「彩虹」（极差 ${span}）`);
        steps.push(`② 数字结构：最高牌 ${rankNames[0]} (K–T) 且紧连（极差 ${span} ≤ 4）→ 归入 ${archLabel(id)}`);
      } else {
        id = 'flop_k94r';
        steps.push(`① 进抽屉 3（非公对·高牌区）：点数 ${rankNames.join('-')}，花色「彩虹」（极差 ${span}）`);
        steps.push(`② 数字结构：最高牌 ${rankNames[0]} (K–T) 且离散（极差 ${span} ≥ 5）→ 归入 ${archLabel(id)}`);
      }
    } else if (span <= 4) {
      id = 'flop_765r';
      steps.push(`① 进抽屉 4（非公对·连接/低牌区）：点数 ${rankNames.join('-')}，花色「彩虹」（极差 ${span}）`);
      steps.push(`② 数字结构：纯低牌（≤9）且紧连（极差 ${span} ≤ 4）→ 归入 ${archLabel(id)}`);
    } else {
      id = 'flop_952r';
      steps.push(`① 进抽屉 4（非公对·连接/低牌区）：点数 ${rankNames.join('-')}，花色「彩虹」（极差 ${span}）`);
      steps.push(`② 数字结构：纯低牌（≤9）且离散（极差 ${span} ≥ 5）→ 归入 ${archLabel(id)}`);
    }
  } else {
    // Unpaired Two-Tone
    if (broadwayCount === 3) {
      id = 'flop_kqjtt';
      steps.push(`① 进抽屉 3（非公对·高牌区）：点数 ${rankNames.join('-')}，花色「双色听花」`);
      steps.push(`② 数字结构：三张全部 ≥ T（全百老汇双色）→ 归入 ${archLabel(id)}`);
    } else if (rHi === 11) {
      id = 'flop_kt6tt';
      steps.push(`① 进抽屉 3（非公对·高牌区）：点数 ${rankNames.join('-')}，花色「双色听花」`);
      steps.push(`② 数字结构：K 高非三高牌双色 → 归入 ${archLabel(id)}`);
    } else if (broadwayCount === 2) {
      id = 'flop_qj4tt';
      steps.push(`① 进抽屉 3（非公对·高牌区）：点数 ${rankNames.join('-')}，花色「双色听花」`);
      steps.push(`② 数字结构：两高牌(${rankNames[0]}${rankNames[1]})配一低牌(${rankNames[2]})双色 → 归入 ${archLabel(id)}`);
    } else if (rHi === 12) {
      steps.push(`① 进抽屉 3（非公对·高牌区）：点数 ${rankNames.join('-')}，花色「双色听花」`);
      if (rMid <= 4 || rMid - rLo <= 2) {
        id = 'flop_a54tt';
        steps.push(`② 数字结构：A 高配轮子(≤6)或紧连两低牌(${rankNames[1]}${rankNames[2]}) → 归入 ${archLabel(id)}`);
      } else {
        id = 'flop_a73tt';
        steps.push(`② 数字结构：A 高配离散两低牌(${rankNames[1]}-${rankNames[2]} 差=${rMid - rLo}≥3) → 归入 ${archLabel(id)}`);
      }
    } else if (rHi >= 8) {
      if (span <= 4) {
        id = 'flop_j97tt';
        steps.push(`① 进抽屉 4（非公对·连接/低牌区）：点数 ${rankNames.join('-')}，花色「双色听花」（极差 ${span}）`);
        steps.push(`② 数字结构：单高牌 ${rankNames[0]} (Q–T) 且紧连（极差 ${span} ≤ 4）→ 归入 ${archLabel(id)}`);
      } else {
        id = 'flop_t62tt';
        steps.push(`① 进抽屉 3（非公对·高牌区）：点数 ${rankNames.join('-')}，花色「双色听花」（极差 ${span}）`);
        steps.push(`② 数字结构：单高牌 ${rankNames[0]} (Q–T) 且离散（极差 ${span} ≥ 5）→ 归入 ${archLabel(id)}`);
      }
    } else if (rHi <= 4) {
      id = 'flop_542tt';
      steps.push(`① 进抽屉 4（非公对·连接/低牌区）：点数 ${rankNames.join('-')}，花色「双色听花」`);
      steps.push(`② 数字结构：超低轮子区（最高牌 ${rankNames[0]} ≤ 6）→ 归入 ${archLabel(id)}`);
    } else if (span <= 4) {
      id = 'flop_876tt';
      steps.push(`① 进抽屉 4（非公对·连接/低牌区）：点数 ${rankNames.join('-')}，花色「双色听花」（极差 ${span}）`);
      steps.push(`② 数字结构：纯低牌 ${rankNames[0]} (9–7) 且紧连（极差 ${span} ≤ 4）→ 归入 ${archLabel(id)}`);
    } else {
      id = 'flop_t62tt';
      steps.push(`① 进抽屉 3（非公对·高牌区）：点数 ${rankNames.join('-')}，花色「双色听花」（极差 ${span}）`);
      steps.push(`② 数字结构：9–7 高且离散（极差 ${span} ≥ 5）→ 归入 ${archLabel(id)}`);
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
  });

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
    subNote,
  };
}

// Detect whether a specific flop inside one of the 7 major merged buckets is a heterogeneous sub-variant
// Returns null for the 17 pure buckets; for the 7 big buckets returns { isVariant, tag, direction }
function detectBigBucketNuance(id, { rHi, rMid, rLo, broadwayCount, pairRank, kickerRank }) {
  if (id === 'flop_t62tt') {
    if (rMid - rLo <= 2) {
      return {
        isVariant: true,
        tag: '底牌紧连半湿变体（区别于干离散 T62tt）',
        direction:
          '虽然总极差 ≥5，但下两张紧连 + 听花让大盲顺听与两对密度明显上升 → 加注方收紧垃圾 C-bet，面对大盲 XR 别轻敌，多用强顶对或有权益听牌防守。',
      };
    }
    if (rHi <= 7) {
      return {
        isVariant: true,
        tag: '9–7 高中低离散变体（比 Q/J/T 高更偏大盲）',
        direction:
          '最高牌 ≤9，大盲中小对与两对比例明显升高 → 加注方减少纯高牌空气 C-bet、多过牌控池；大盲反击频率可比 Q/J 高面更积极。',
      };
    }
    return {
      isVariant: false,
      tag: '贴近标准母版区间（Q/J/T 高离散双色）',
      direction: '本类属于 7 大合并桶之一；当前这手贴近母版 T62tt，按常规小/中注压制即可（Q/J 高时顶对压制力略强）。',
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
      tag: '贴近标准母版区间（K/Q 单高干燥虹）',
      direction: '本类属于 7 大合并桶之一；当前这手正是经典干燥压制面，照搬母版 K94r 高频 33% 小注压榨大盲即可。',
    };
  }

  if (id === 'flop_qj4tt') {
    if (rHi === 12) {
      return {
        isVariant: true,
        tag: 'A 带高牌双色变体（如 AK4/AQ5/AJ6 双色）',
        direction:
          '见 A 当大王打：加注方顶对与大两对优势极强 → 比母版 QJ4tt 更偏高频小/中注持续施压，大盲不可乱 XR。',
      };
    }
    if (rLo >= 6) {
      return {
        isVariant: true,
        tag: 'Q/J 双高极湿连接变体（如 QJ9/QJ8/JT8 双色）',
        direction:
          '三张全挤在顺子区 + 同花听牌，极度湿润 → 加注方显著降频 C-bet、多用 66%–75% 大注保护强牌，大盲可积极反击。',
      };
    }
    return {
      isVariant: false,
      tag: '贴近标准母版区间（QJ/QT/JT 带低牌双色）',
      direction: '本类属于 7 大合并桶之一；当前这手贴近母版 QJ4tt，偏中大注两极化 + 适当过牌防大盲 XR 即可。',
    };
  }

  if (id === 'flop_kt6tt') {
    if (broadwayCount === 1 && rMid - rLo >= 3) {
      return {
        isVariant: true,
        tag: 'K 带两低离散偏干变体（如 K72/K83 双色）',
        direction:
          '更像「带听花的 K94r」而非湿面 → 加注方 C-bet 频率明显高于母版 KT6tt，主打 33% 小注压榨大盲，仅转牌出花时控池。',
      };
    }
    if (broadwayCount === 1 && rMid - rLo <= 2) {
      return {
        isVariant: true,
        tag: 'K 带两低紧连变体（如 K87/K76/K65 双色）',
        direction:
          '下两张正好踩在大盲连张两对/暗三/顺听区 → 比干 K 面少打垃圾 C-bet，中强 Kx 面对大盲 XR 需更谨慎。',
      };
    }
    return {
      isVariant: false,
      tag: '贴近标准母版区间（KQ/KJ/KT 双高听花）',
      direction: '本类属于 7 大合并桶之一；当前这手贴近母版 KT6tt，中大注与过牌结合、防大盲借顺花听牌反攻即可。',
    };
  }

  if (id === 'flop_tt4r') {
    if (Math.abs(pairRank - kickerRank) <= 2) {
      return {
        isVariant: true,
        tag: '近邻紧连公对变体（区别于离散母版 TT4r）',
        direction:
          '单牌紧挨公对，顺听牌与强二对激增 → 加注方 C-bet 略收紧 ~12%（少打纯空气），大盲可借顺听提高 XR 频率，转牌成顺别把超对无脑打光。',
      };
    }
    if (kickerRank > pairRank && kickerRank >= 8) {
      return {
        isVariant: true,
        tag: '高牌压顶公对变体（如 Q77/J66/ATT 虹）',
        direction:
          '单张高牌压在公对头上 → 思路向 2-5「A/K压低公对」靠拢：加注方高张顶对与超对优势明显增强，可更积极用小注压制。',
      };
    }
    return {
      isVariant: false,
      tag: '贴近标准母版区间（中低离散公对虹）',
      direction:
        '本类属于 7 大合并桶之一；当前这手贴近母版 TT4r，极度干燥、主打小注压榨即可（若为 552/332 纯低对，少拿空气死磕大盲三条）。',
    };
  }

  if (id === 'flop_774tt') {
    if (kickerRank >= 11) {
      return {
        isVariant: true,
        tag: 'A/K 压顶双色低公对（如 A77/K66 双色）',
        direction:
          '顶张是 A 或 K，加注方范围优势从劣势翻为占优 → 借用 2-5「A/K压低公对」思路积极小注压制，仅因带听花在转牌出花或遇 XR 时收紧。',
      };
    }
    if (kickerRank >= 8 || Math.abs(pairRank - kickerRank) <= 2) {
      return {
        isVariant: true,
        tag: '紧连/中高压顶低公对双色（如 887/Q77 双色）',
        direction:
          '同时存在听花与顺听/高张碰撞 → 动作比干公对更偏两极化，注意保护中等超对并尊重对手听牌反击。',
      };
    }
    return {
      isVariant: false,
      tag: '贴近标准母版区间（低公对压顶双色）',
      direction: '本类属于 7 大合并桶之一；当前这手贴近母版 774tt，大盲三条密度高，防对手借听花高频 Check-Raise。',
    };
  }

  if (id === 'flop_kkjtt') {
    if (kickerRank < pairRank && pairRank - kickerRank >= 4) {
      return {
        isVariant: true,
        tag: '离散高公对双色变体（如 KK2/AA4/QQ3 双色）',
        direction:
          '几乎无顺听牌、只有同花听牌，比母版 KKJtt 干燥得多 → 加注方 C-bet 频率可明显提高，主打 25%–33% 小注压制。',
      };
    }
    if (kickerRank > pairRank && kickerRank >= 11) {
      return {
        isVariant: true,
        tag: 'A/K 压顶双色中公对（如 A99/ATT/K99 双色）',
        direction:
          '顶张 A/K 强化加注方高张优势，但大盲中对三条与顺花听牌也在 → 小中注起步，遇 XR 别拿弱顶对硬刚。',
      };
    }
    return {
      isVariant: false,
      tag: '贴近标准母版区间（紧连高公对双色）',
      direction: '本类属于 7 大合并桶之一；当前这手贴近母版 KKJtt，顺听+花听交织，适度收紧纯空气即可。',
    };
  }

  return null;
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
      drawerId: res.archetype.drawerId,
      isBig7Variant: Boolean(res.subNote?.isVariant),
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
      : groupFilter === 'big7'
        ? cat.allStrategic.filter((e) => e.isBig7Variant)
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

  // Randomize suit permutation so the user sees authentic varied suits (♠ ♥ ♦ ♣) just like live Macau dealing!
  const perm = [0, 1, 2, 3];
  for (let i = 3; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [perm[i], perm[j]] = [perm[j], perm[i]];
  }
  const remapped = picked.cards.map((c) => makeCard(cardRank(c), perm[cardSuit(c)]));
  return classifyFlopTo24(remapped);
}

// Pick 4 smart multiple-choice options: prioritize same subGroup -> same drawer -> other drawers!
export function buildSmartChoices(correctArchetypeId) {
  const correct = ARCHETYPE_MAP[correctArchetypeId];
  const sameSub = FLOP_ARCHETYPES_24.filter(
    (a) => a.subGroup === correct.subGroup && a.id !== correct.id
  );
  const sameDrawer = FLOP_ARCHETYPES_24.filter(
    (a) => a.drawerId === correct.drawerId && a.subGroup !== correct.subGroup && a.id !== correct.id
  );
  const otherDrawers = FLOP_ARCHETYPES_24.filter((a) => a.drawerId !== correct.drawerId);

  const shuffle = (arr) => {
    const cp = [...arr];
    for (let i = cp.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [cp[i], cp[j]] = [cp[j], cp[i]];
    }
    return cp;
  };

  const distractors = [];
  for (const a of shuffle(sameSub)) {
    if (distractors.length < 3) distractors.push(a);
  }
  for (const a of shuffle(sameDrawer)) {
    if (distractors.length < 3) distractors.push(a);
  }
  for (const a of shuffle(otherDrawers)) {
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
