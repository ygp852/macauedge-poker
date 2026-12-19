// MacauEdge 50/100 — Unified 4-Drawer 24-Class Flop Taxonomy (Single Source of Truth)
// Synchronizes order, drawer grouping, codes (1-1..4-9), and memory-friendly titles
// across Daily Boards (每日一牌面), BB Defense (大盲特训), and Flop Classifier (牌面归类).
// NOTE: Underlying board IDs (e.g. 'flop_k94r') never change, so all user mastery progress is preserved 100%!

export const BOARD_DRAWERS = [
  {
    num: 1,
    id: 'special',
    shortLabel: '一、特殊面 (1-1～1-4)',
    tabLabel: '第一辑 · 特殊面 (4类)',
    fullTitle: '抽屉 1 · 特殊规则面（4 类 · 占实战 5.4%）',
    subtitle: '公三条 + 3 种单色同花——直接改变游戏规则，先集中一次学完！',
  },
  {
    num: 2,
    id: 'paired',
    shortLabel: '二、公对子 (2-1～2-5)',
    tabLabel: '第二辑 · 公对子 (5类)',
    fullTitle: '抽屉 2 · 公对子面（5 类 · 占实战 17.0%）',
    subtitle: '数字高度是主轴，听花只是小滤镜（EV 差 ≤1.2%），高对/中低对各按「虹 ↔ 双」紧挨对照。',
  },
  {
    num: 3,
    id: 'rainbow',
    shortLabel: '三、彩虹面 (3-1～3-6)',
    tabLabel: '第三辑 · 非公对彩虹 (6类)',
    fullTitle: '抽屉 3 · 非公对 · 彩虹面（6 类 · 占实战 31.1%）',
    subtitle: '极简「3 层高度 × 2 形态」：A/双顶高 → K~T 中高（干/连）→ ≤9 纯低（干/连），30 秒背死！',
  },
  {
    num: 4,
    id: 'twotone',
    shortLabel: '四、双色听花 (4-1～4-9)',
    tabLabel: '第四辑 · 非公对双色 (9类)',
    fullTitle: '抽屉 4 · 非公对 · 双色听花面（9 类 · 占实战 46.6%）',
    subtitle: '实战最大主战场！按「大牌密度/K高 → A高两低 → Q~7常规 → ≤9纯低连接」4 步分流，与彩虹彻底分开零串台。',
  },
];

export const BOARD_TAXONOMY_24 = [
  // ==================== 抽屉 1 · 特殊规则面 (4 类) ====================
  {
    id: 'flop_jjj',
    drawer: 1,
    drawerId: 'special',
    code: '1-1',
    title: '公三条压轴面',
    subGroup: '① 公三条（0.2% · 无花色差异）',
    isBigBucket: false,
  },
  {
    id: 'flop_ak8ccc',
    drawer: 1,
    drawerId: 'special',
    code: '1-2',
    title: '单色·高牌同花',
    subGroup: '② 单色同花（5.2% · 独立成花游戏）',
    isBigBucket: false,
  },
  {
    id: 'flop_t73sss',
    drawer: 1,
    drawerId: 'special',
    code: '1-3',
    title: '单色·中低离散',
    subGroup: '② 单色同花（5.2% · 独立成花游戏）',
    isBigBucket: false,
  },
  {
    id: 'flop_986ccc',
    drawer: 1,
    drawerId: 'special',
    code: '1-4',
    title: '单色·中低紧连',
    subGroup: '② 单色同花（5.2% · 独立成花游戏）',
    isBigBucket: false,
  },

  // ==================== 抽屉 2 · 公对子面 (5 类) ====================
  {
    id: 'flop_qq5r',
    drawer: 2,
    drawerId: 'paired',
    code: '2-1',
    title: '高公对·彩虹干燥',
    subGroup: '① 高公对（彩虹 ↔ 双色）',
    isBigBucket: false,
  },
  {
    id: 'flop_kkjtt',
    drawer: 2,
    drawerId: 'paired',
    code: '2-2',
    title: '高公对·双色听花',
    subGroup: '① 高公对（彩虹 ↔ 双色）',
    isBigBucket: true,
  },
  {
    id: 'flop_tt4r',
    drawer: 2,
    drawerId: 'paired',
    code: '2-3',
    title: '中低公对·彩虹干燥',
    subGroup: '② 中低公对（彩虹 ↔ 双色）',
    isBigBucket: true,
  },
  {
    id: 'flop_774tt',
    drawer: 2,
    drawerId: 'paired',
    code: '2-4',
    title: '中低公对·双色听花',
    subGroup: '② 中低公对（彩虹 ↔ 双色）',
    isBigBucket: true,
  },
  {
    id: 'flop_a88r',
    drawer: 2,
    drawerId: 'paired',
    code: '2-5',
    title: 'A/K压低公对·彩虹',
    subGroup: '③ 高牌压低公对',
    isBigBucket: false,
  },

  // ==================== 抽屉 3 · 非公对 · 彩虹面 (6 类 = 3 层 × 2) ====================
  {
    id: 'flop_ak9r',
    drawer: 3,
    drawerId: 'rainbow',
    code: '3-1',
    title: '双顶高·彩虹干燥',
    subGroup: '第一层 · A / 双顶高（含 AK/AQ/KQ vs 其余 A 高）',
    isBigBucket: false,
  },
  {
    id: 'flop_aj6r',
    drawer: 3,
    drawerId: 'rainbow',
    code: '3-2',
    title: 'A高单高·彩虹',
    subGroup: '第一层 · A / 双顶高（含 AK/AQ/KQ vs 其余 A 高）',
    isBigBucket: false,
  },
  {
    id: 'flop_k94r',
    drawer: 3,
    drawerId: 'rainbow',
    code: '3-3',
    title: 'K~T离散·彩虹干燥',
    subGroup: '第二层 · K~T 中高（离散 ≥5 vs 紧连 ≤4）',
    isBigBucket: true,
  },
  {
    id: 'flop_qt8r',
    drawer: 3,
    drawerId: 'rainbow',
    code: '3-4',
    title: 'K~T紧连·彩虹顺面',
    subGroup: '第二层 · K~T 中高（离散 ≥5 vs 紧连 ≤4）',
    isBigBucket: false,
  },
  {
    id: 'flop_952r',
    drawer: 3,
    drawerId: 'rainbow',
    code: '3-5',
    title: '≤9纯低离散·彩虹',
    subGroup: '第三层 · ≤9 纯低（离散 ≥5 vs 紧连 ≤4）',
    isBigBucket: false,
  },
  {
    id: 'flop_765r',
    drawer: 3,
    drawerId: 'rainbow',
    code: '3-6',
    title: '≤9纯低紧连·彩虹',
    subGroup: '第三层 · ≤9 纯低（离散 ≥5 vs 紧连 ≤4）',
    isBigBucket: false,
  },

  // ==================== 抽屉 4 · 非公对 · 双色听花面 (9 类) ====================
  {
    id: 'flop_kqjtt',
    drawer: 4,
    drawerId: 'twotone',
    code: '4-1',
    title: '三高全大·双色',
    subGroup: '① 多高大牌 & K 高区（3张≥T / 2张≥T+低 / K高）',
    isBigBucket: false,
  },
  {
    id: 'flop_qj4tt',
    drawer: 4,
    drawerId: 'twotone',
    code: '4-2',
    title: '两高一低·双色',
    subGroup: '① 多高大牌 & K 高区（3张≥T / 2张≥T+低 / K高）',
    isBigBucket: true,
  },
  {
    id: 'flop_kt6tt',
    drawer: 4,
    drawerId: 'twotone',
    code: '4-3',
    title: 'K高听花·双色',
    subGroup: '① 多高大牌 & K 高区（3张≥T / 2张≥T+低 / K高）',
    isBigBucket: true,
  },
  {
    id: 'flop_a73tt',
    drawer: 4,
    drawerId: 'twotone',
    code: '4-4',
    title: 'A高离散·双色',
    subGroup: '② A 高两低区（两低牌离散 vs 轮子/紧连）',
    isBigBucket: false,
  },
  {
    id: 'flop_a54tt',
    drawer: 4,
    drawerId: 'twotone',
    code: '4-5',
    title: 'A高轮子·双色',
    subGroup: '② A 高两低区（两低牌离散 vs 轮子/紧连）',
    isBigBucket: false,
  },
  {
    id: 'flop_j97tt',
    drawer: 4,
    drawerId: 'twotone',
    code: '4-6',
    title: 'Q~T单高紧连·双色',
    subGroup: '③ Q~7 常规区（Q~T紧连 vs Q~7离散）',
    isBigBucket: false,
  },
  {
    id: 'flop_t62tt',
    drawer: 4,
    drawerId: 'twotone',
    code: '4-7',
    title: 'Q~7中低离散·双色',
    subGroup: '③ Q~7 常规区（Q~T紧连 vs Q~7离散）',
    isBigBucket: true,
  },
  {
    id: 'flop_876tt',
    drawer: 4,
    drawerId: 'twotone',
    code: '4-8',
    title: '9~7纯低紧连·双色',
    subGroup: '④ ≤9 纯低连接区（9~7紧连 vs ≤6超低轮子）',
    isBigBucket: false,
  },
  {
    id: 'flop_542tt',
    drawer: 4,
    drawerId: 'twotone',
    code: '4-9',
    title: '≤6超低轮子·双色',
    subGroup: '④ ≤9 纯低连接区（9~7紧连 vs ≤6超低轮子）',
    isBigBucket: false,
  },
];

export const TAXONOMY_MAP = Object.fromEntries(BOARD_TAXONOMY_24.map((t, idx) => [t.id, { ...t, order: idx }]));
export const DRAWER_MAP = Object.fromEntries(BOARD_DRAWERS.map((d) => [d.num, d]));

// Apply canonical order, drawer, code (1-1..4-9), and unified title to any 24-board array
export function sortAndLabelBoards(items, idKey = 'id') {
  const byId = new Map(items.map((it) => [it[idKey], it]));
  return BOARD_TAXONOMY_24.map((tax) => {
    const src = byId.get(tax.id);
    if (!src) return null;
    return {
      ...src,
      batch: tax.drawer,
      drawer: tax.drawer,
      drawerId: tax.drawerId,
      dayLabel: tax.code,
      title: tax.title,
      subGroup: tax.subGroup,
      isBigBucket: tax.isBigBucket,
    };
  }).filter(Boolean);
}
