// MacauEdge 50/100 — Unified 4-Drawer 24-Class Flop Taxonomy (Single Source of Truth)
// Synchronizes order, drawer grouping, codes (1-1..4-6), and memory-friendly titles
// across Daily Boards (每日一牌面), BB Defense (大盲特训), and Flop Classifier (牌面归类).
// NOTE: Underlying board IDs (e.g. 'flop_k94r') never change, so all user mastery progress is preserved 100%!

export const BOARD_DRAWERS = [
  {
    num: 1,
    id: 'special',
    shortLabel: '一、特殊面 (1-1～1-4)',
    tabLabel: '第一辑 · 特殊面 (4类)',
    fullTitle: '抽屉 1 · 特殊规则面（4 类 · 占实战 5.4%）',
    subtitle: '公三条 + 3 种单色同花——规则完全独立，先集中一次学完！',
  },
  {
    num: 2,
    id: 'paired',
    shortLabel: '二、公对子 (2-1～2-5)',
    tabLabel: '第二辑 · 公对子 (5类)',
    fullTitle: '抽屉 2 · 公对子面（5 类 · 占实战 17.0%）',
    subtitle: '数字高度是主轴，听花只是小滤镜（EV 差 ≤1.2%），高对/中低对各按「虹 ↔ 双」紧挨对照！',
  },
  {
    num: 3,
    id: 'high_unpaired',
    shortLabel: '三、高牌区 (3-1～3-9)',
    tabLabel: '第三辑 · 非公对高牌 (9类)',
    fullTitle: '抽屉 3 · 非公对 · 高牌区（9 类 · 占实战 63.1%）',
    subtitle: '实战最大主战场！先看纯数字结构（多高 / A高 / K~T离散），每组内「彩虹 ↔ 双色」紧挨对照。',
  },
  {
    num: 4,
    id: 'conn_low',
    shortLabel: '四、连接/低牌 (4-1～4-6)',
    tabLabel: '第四辑 · 连接与低牌 (6类)',
    fullTitle: '抽屉 4 · 非公对 · 连接与纯低区（6 类 · 占实战 14.6%）',
    subtitle: '中高顺面 + 纯低牌区，同样按纯数字结构排队，每组内「彩虹 ↔ 双色」紧挨对照。',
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

  // ==================== 抽屉 3 · 非公对 · 高牌区 (9 类) ====================
  {
    id: 'flop_ak9r',
    drawer: 3,
    drawerId: 'high_unpaired',
    code: '3-1',
    title: '多高牌·双顶高彩虹',
    subGroup: '① 多高大牌区（彩虹 ↔ 双色）',
    isBigBucket: false,
  },
  {
    id: 'flop_kqjtt',
    drawer: 3,
    drawerId: 'high_unpaired',
    code: '3-2',
    title: '多高牌·三高双色',
    subGroup: '① 多高大牌区（彩虹 ↔ 双色）',
    isBigBucket: false,
  },
  {
    id: 'flop_qj4tt',
    drawer: 3,
    drawerId: 'high_unpaired',
    code: '3-3',
    title: '多高牌·两高一低双色',
    subGroup: '① 多高大牌区（彩虹 ↔ 双色）',
    isBigBucket: true,
  },
  {
    id: 'flop_aj6r',
    drawer: 3,
    drawerId: 'high_unpaired',
    code: '3-4',
    title: 'A高单高·彩虹',
    subGroup: '② A 高单高区（彩虹 ↔ 双色）',
    isBigBucket: false,
  },
  {
    id: 'flop_a73tt',
    drawer: 3,
    drawerId: 'high_unpaired',
    code: '3-5',
    title: 'A高离散·双色',
    subGroup: '② A 高单高区（彩虹 ↔ 双色）',
    isBigBucket: false,
  },
  {
    id: 'flop_a54tt',
    drawer: 3,
    drawerId: 'high_unpaired',
    code: '3-6',
    title: 'A高轮子·双色',
    subGroup: '② A 高单高区（彩虹 ↔ 双色）',
    isBigBucket: false,
  },
  {
    id: 'flop_k94r',
    drawer: 3,
    drawerId: 'high_unpaired',
    code: '3-7',
    title: 'K~T离散·彩虹干燥',
    subGroup: '③ K~T 离散区（彩虹 ↔ 双色）',
    isBigBucket: true,
  },
  {
    id: 'flop_kt6tt',
    drawer: 3,
    drawerId: 'high_unpaired',
    code: '3-8',
    title: 'K高听花·双色',
    subGroup: '③ K~T 离散区（彩虹 ↔ 双色）',
    isBigBucket: true,
  },
  {
    id: 'flop_t62tt',
    drawer: 3,
    drawerId: 'high_unpaired',
    code: '3-9',
    title: 'Q~7中低离散·双色',
    subGroup: '③ K~T 离散区（彩虹 ↔ 双色）',
    isBigBucket: true,
  },

  // ==================== 抽屉 4 · 非公对 · 连接与纯低区 (6 类) ====================
  {
    id: 'flop_qt8r',
    drawer: 4,
    drawerId: 'conn_low',
    code: '4-1',
    title: '中高连接·彩虹',
    subGroup: '④ 中高顺面连接（彩虹 ↔ 双色）',
    isBigBucket: false,
  },
  {
    id: 'flop_j97tt',
    drawer: 4,
    drawerId: 'conn_low',
    code: '4-2',
    title: '中高连接·双色',
    subGroup: '④ 中高顺面连接（彩虹 ↔ 双色）',
    isBigBucket: false,
  },
  {
    id: 'flop_765r',
    drawer: 4,
    drawerId: 'conn_low',
    code: '4-3',
    title: '纯低连接·彩虹',
    subGroup: '⑤ 纯低顺面连接（彩虹 ↔ 双色）',
    isBigBucket: false,
  },
  {
    id: 'flop_876tt',
    drawer: 4,
    drawerId: 'conn_low',
    code: '4-4',
    title: '纯低连接·双色',
    subGroup: '⑤ 纯低顺面连接（彩虹 ↔ 双色）',
    isBigBucket: false,
  },
  {
    id: 'flop_542tt',
    drawer: 4,
    drawerId: 'conn_low',
    code: '4-5',
    title: '超低轮子(≤6)·双色',
    subGroup: '⑤ 纯低顺面连接（彩虹 ↔ 双色）',
    isBigBucket: false,
  },
  {
    id: 'flop_952r',
    drawer: 4,
    drawerId: 'conn_low',
    code: '4-6',
    title: '纯低离散·彩虹',
    subGroup: '⑥ 纯低离散（彩虹）',
    isBigBucket: false,
  },
];

export const TAXONOMY_MAP = Object.fromEntries(BOARD_TAXONOMY_24.map((t, idx) => [t.id, { ...t, order: idx }]));
export const DRAWER_MAP = Object.fromEntries(BOARD_DRAWERS.map((d) => [d.num, d]));

// Apply canonical order, drawer, code (1-1..4-6), and unified title to any 24-board array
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
