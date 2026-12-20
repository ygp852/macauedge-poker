// MacauEdge 50/100 — Unified 4-Drawer 24-Class Flop Taxonomy (Single Source of Truth)
// Every title is self-documenting with exact rank/span boundaries so zero names mislead.
// Synchronizes order, drawer grouping, codes (1-1..4-9), and titles across all 3 pages.
// NOTE: Underlying board IDs (e.g. 'flop_k94r') never change, so all user mastery progress is preserved 100%!

import { SHORT_50BB_BY_BOARD_ID } from './short50bbContexts.js';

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
    subtitle: '数字高度是主轴，听花只是小滤镜（EV 差 ≤1.2%），每个名字已直接标明精确公对点数边界。',
  },
  {
    num: 3,
    id: 'rainbow',
    shortLabel: '三、彩虹面 (3-1～3-6)',
    tabLabel: '第三辑 · 非公对彩虹 (6类)',
    fullTitle: '抽屉 3 · 非公对 · 彩虹面（6 类 · 占实战 31.1%）',
    subtitle: '极简「3 层高度 × 2 形态」：A/双顶高 → K~T（无天顺 vs 天顺面）→ ≤9（无天顺 vs 天顺面），30 秒背死！',
  },
  {
    num: 4,
    id: 'twotone',
    shortLabel: '四、双色听花 (4-1～4-9)',
    tabLabel: '第四辑 · 非公对双色 (9类)',
    fullTitle: '抽屉 4 · 非公对 · 双色听花面（9 类 · 占实战 46.6%）',
    subtitle: '实战最大主战场！按「三高天顺/两高/其余K高 → A高两低 → Q~7天顺/无天顺 → ≤9纯低/轮子天顺」分流，直透牌理根源。',
  },
];

export const BOARD_TAXONOMY_24 = [
  // ==================== 抽屉 1 · 特殊规则面 (4 类) ====================
  {
    id: 'flop_jjj',
    drawer: 1,
    drawerId: 'special',
    code: '1-1',
    title: '公三条（AAA~222）',
    subGroup: '① 公三条（0.2% · 全部 13 种同点）',
    freqPct: 0.24,
    isBigBucket: false,
  },
  {
    id: 'flop_ak8ccc',
    drawer: 1,
    drawerId: 'special',
    code: '1-2',
    title: '单色·A/K/Q高（≥Q）',
    subGroup: '② 单色同花（5.2% · ≥Q 高牌 vs ≤J 无天顺/天顺花）',
    freqPct: 3.00,
    isBigBucket: false,
  },
  {
    id: 'flop_t73sss',
    drawer: 1,
    drawerId: 'special',
    code: '1-3',
    title: '单色·≤J 无天顺',
    subGroup: '② 单色同花（5.2% · ≥Q 高牌 vs ≤J 无天顺/天顺花）',
    freqPct: 1.45,
    isBigBucket: false,
  },
  {
    id: 'flop_986ccc',
    drawer: 1,
    drawerId: 'special',
    code: '1-4',
    title: '单色·≤J 天顺花面',
    subGroup: '② 单色同花（5.2% · ≥Q 高牌 vs ≤J 无天顺/天顺花）',
    freqPct: 0.72,
    isBigBucket: false,
  },

  // ==================== 抽屉 2 · 公对子面 (5 类) ====================
  {
    id: 'flop_qq5r',
    drawer: 2,
    drawerId: 'paired',
    code: '2-1',
    title: '高公对≥J·彩虹',
    subGroup: '① 高公对（彩虹≥J ↔ 双色≥9）',
    freqPct: 2.61,
    isBigBucket: false,
  },
  {
    id: 'flop_kkjtt',
    drawer: 2,
    drawerId: 'paired',
    code: '2-2',
    title: '中高公对≥9·双色',
    subGroup: '① 高公对（彩虹≥J ↔ 双色≥9）',
    freqPct: 3.91,
    isBigBucket: true,
  },
  {
    id: 'flop_tt4r',
    drawer: 2,
    drawerId: 'paired',
    code: '2-3',
    title: '中低公对≤T·彩虹',
    subGroup: '② 中低公对（彩虹≤T ↔ 双色≤8）',
    freqPct: 5.00,
    isBigBucket: true,
  },
  {
    id: 'flop_774tt',
    drawer: 2,
    drawerId: 'paired',
    code: '2-4',
    title: '低公对≤8·双色',
    subGroup: '② 中低公对（彩虹≤T ↔ 双色≤8）',
    freqPct: 4.56,
    isBigBucket: true,
  },
  {
    id: 'flop_a88r',
    drawer: 2,
    drawerId: 'paired',
    code: '2-5',
    title: 'A/K压低对≤9·彩虹',
    subGroup: '③ 高牌压低公对（单牌 A/K + 对子 ≤9）',
    freqPct: 0.87,
    isBigBucket: false,
  },

  // ==================== 抽屉 3 · 非公对 · 彩虹面 (6 类 = 3 层 × 2) ====================
  {
    id: 'flop_ak9r',
    drawer: 3,
    drawerId: 'rainbow',
    code: '3-1',
    title: '彩虹·AK/AQ/KQ双顶高',
    subGroup: '第一层 · A / 双顶高（含 AK/AQ/KQ vs 其余 A 高）',
    freqPct: 3.37,
    isBigBucket: false,
  },
  {
    id: 'flop_aj6r',
    drawer: 3,
    drawerId: 'rainbow',
    code: '3-2',
    title: '彩虹·其余A高（非AK/AQ）',
    subGroup: '第一层 · A / 双顶高（含 AK/AQ/KQ vs 其余 A 高）',
    freqPct: 4.89,
    isBigBucket: false,
  },
  {
    id: 'flop_k94r',
    drawer: 3,
    drawerId: 'rainbow',
    code: '3-3',
    title: '彩虹·K~T 无天顺',
    subGroup: '第二层 · K~T 中高（无天顺 vs 天顺面）',
    freqPct: 14.44,
    isBigBucket: true,
  },
  {
    id: 'flop_qt8r',
    drawer: 3,
    drawerId: 'rainbow',
    code: '3-4',
    title: '彩虹·K~T 天顺面',
    subGroup: '第二层 · K~T 中高（无天顺 vs 天顺面）',
    freqPct: 2.28,
    isBigBucket: false,
  },
  {
    id: 'flop_952r',
    drawer: 3,
    drawerId: 'rainbow',
    code: '3-5',
    title: '彩虹·≤9 无天顺',
    subGroup: '第三层 · ≤9 纯低（无天顺 vs 天顺面）',
    freqPct: 3.04,
    isBigBucket: false,
  },
  {
    id: 'flop_765r',
    drawer: 3,
    drawerId: 'rainbow',
    code: '3-6',
    title: '彩虹·≤9 天顺面',
    subGroup: '第三层 · ≤9 纯低（无天顺 vs 天顺面）',
    freqPct: 3.04,
    isBigBucket: false,
  },

  // ==================== 抽屉 4 · 非公对 · 双色听花面 (9 类) ====================
  {
    id: 'flop_kqjtt',
    drawer: 4,
    drawerId: 'twotone',
    code: '4-1',
    title: '双色·三高天顺（3张≥T）',
    subGroup: '① 多高大牌 & K 高区（三高天顺 / A·Q·J两高一低 / 其余K高）',
    freqPct: 1.63,
    isBigBucket: false,
  },
  {
    id: 'flop_qj4tt',
    drawer: 4,
    drawerId: 'twotone',
    code: '4-2',
    title: '双色·两高一低（A/Q/J高）',
    subGroup: '① 多高大牌 & K 高区（三高天顺 / A·Q·J两高一低 / 其余K高）',
    freqPct: 9.12,
    isBigBucket: true,
  },
  {
    id: 'flop_kt6tt',
    drawer: 4,
    drawerId: 'twotone',
    code: '4-3',
    title: '双色·其余K高（非三高）',
    subGroup: '① 多高大牌 & K 高区（三高天顺 / A·Q·J两高一低 / 其余K高）',
    freqPct: 8.47,
    isBigBucket: true,
  },
  {
    id: 'flop_a73tt',
    drawer: 4,
    drawerId: 'twotone',
    code: '4-4',
    title: '双色·A高两低干面',
    subGroup: '② A 高两低区（两低干面 vs 轮子/连低）',
    freqPct: 1.95,
    isBigBucket: false,
  },
  {
    id: 'flop_a54tt',
    drawer: 4,
    drawerId: 'twotone',
    code: '4-5',
    title: '双色·A高轮子/连低',
    subGroup: '② A 高两低区（两低干面 vs 轮子/连低）',
    freqPct: 2.61,
    isBigBucket: false,
  },
  {
    id: 'flop_j97tt',
    drawer: 4,
    drawerId: 'twotone',
    code: '4-6',
    title: '双色·Q~T 单高天顺',
    subGroup: '③ Q~7 常规区（Q~T单高天顺 vs Q~7无天顺）',
    freqPct: 1.63,
    isBigBucket: false,
  },
  {
    id: 'flop_t62tt',
    drawer: 4,
    drawerId: 'twotone',
    code: '4-7',
    title: '双色·Q~7 无天顺',
    subGroup: '③ Q~7 常规区（Q~T单高天顺 vs Q~7无天顺）',
    freqPct: 16.62,
    isBigBucket: true,
  },
  {
    id: 'flop_876tt',
    drawer: 4,
    drawerId: 'twotone',
    code: '4-8',
    title: '双色·9~7 纯低天顺',
    subGroup: '④ ≤9 低牌天顺区（9~7纯低天顺 vs ≤6轮子天顺）',
    freqPct: 2.93,
    isBigBucket: false,
  },
  {
    id: 'flop_542tt',
    drawer: 4,
    drawerId: 'twotone',
    code: '4-9',
    title: '双色·≤6 轮子天顺',
    subGroup: '④ ≤9 低牌天顺区（9~7纯低天顺 vs ≤6轮子天顺）',
    freqPct: 1.63,
    isBigBucket: false,
  },
];

export const TAXONOMY_MAP = Object.fromEntries(BOARD_TAXONOMY_24.map((t, idx) => [t.id, { ...t, order: idx }]));
export const DRAWER_MAP = Object.fromEntries(BOARD_DRAWERS.map((d) => [d.num, d]));

export function formatFreqPct(pct) {
  return pct < 1 ? `${pct.toFixed(2)}%` : `${pct.toFixed(1)}%`;
}

const UNIFORM_CONTEXT_SHORTS = [
  'UTG vs BB',
  'BTN vs BB',
  '3-Bet 底池',
  '4-Bet 底池',
  '50BB 短筹',
  '多人池',
];

// Apply canonical order, drawer, code (1-1..4-9), freq, uniform 6-context order/names, and unified title
export function sortAndLabelBoards(items, idKey = 'id') {
  const byId = new Map(items.map((it) => [it[idKey], it]));
  return BOARD_TAXONOMY_24.map((tax) => {
    const src = byId.get(tax.id);
    if (!src) return null;
    let normalizedContexts = src.contexts;
    if (Array.isArray(src.contexts)) {
      const base = src.contexts.filter((c) => c.id !== 'short_50bb' && c.id !== 'short_50bb_spot');
      const shortCtx = SHORT_50BB_BY_BOARD_ID[tax.id];
      const combined =
        shortCtx && base.length >= 5
          ? [...base.slice(0, 4), shortCtx, base[4]]
          : base;
      normalizedContexts = combined.map((c, ci) => ({
        ...c,
        short: UNIFORM_CONTEXT_SHORTS[ci] || c.short,
      }));
    }
    return {
      ...src,
      contexts: normalizedContexts,
      batch: tax.drawer,
      drawer: tax.drawer,
      drawerId: tax.drawerId,
      dayLabel: tax.code,
      title: tax.title,
      subGroup: tax.subGroup,
      freqPct: tax.freqPct,
      freqText: formatFreqPct(tax.freqPct),
      isBigBucket: tax.isBigBucket,
    };
  }).filter(Boolean);
}
