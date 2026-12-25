// MacauEdge 50/100 — Unified 4-Drawer 25-Class Flop Taxonomy (Single Source of Truth)
// Aligned with PioSOLVER's classic 25-flop subset precision:
//   Drawer 1 (4): Special rules (Trips + 3 Monotone)
//   Drawer 2 (4): Pure-digit Paired boards (rainbow + two-tone unified with flush-draw micro-filter!)
//   Drawer 3 (6): Unpaired Rainbow (3 height tiers x 2: No-Straight vs Flopped-Straight)
//   Drawer 4 (11): Unpaired Two-Tone (All 3 A-highs grouped together + Pure Low symmetric with Rainbow!)

import { SHORT_50BB_BY_BOARD_ID } from './short50bbContexts.js';
import { EXTRA_TURN_RUNOUTS_BY_BOARD_ID } from './extraTurnRunouts.js';

export const PAIRED_FLUSH_FILTER_NOTE = {
  title: '💧 公对子·双色听花统一微调滤镜（不按花色拆类，只需记 3 句！）',
  summary:
    '在公对子面上，从「彩虹」变成「双色听花」时，**总频率与 25%–33% 小注尺度基本不变（EV 差 ≤1.2%）**，只需微调 3 点：① **同花听牌**（尤其坚果听花）直接接管进攻方半诈唬与防守方 X/R 诈唬名额；② **无同花牌的夹心对子**略多过牌控池；③ **明三条（Trips）**比彩虹面略少慢打，防转牌掉第三张同花冻死行动。',
};

export const HIGH_MONOTONE_CALIBRATION_NOTE = {
  title: '⚠️ 单色高牌代表性校准：A♣K♣8♣ 仅占本类 6.6%，81% 实战是「单高单色」',
  summary:
    '母版 `A♣K♣8♣` 同时锁死 A♣/K♣（属进攻方极强上限）；遇占本类 **81.3%** 的单高单色（如 `A84 / K84 / Q84` 单色）请牢记 3 句回调：① **尺度不变**：仍打 **25%–33% 极小注 + 过牌**，严禁大注；② **频率回调**：BB 坚果其实略反超，UTG 频率须从 65%–75% 回调至 **45%–55%**（Q 高单色在 3BP/4BP 视同 `1-3` 控池）；③ **谁没上桌谁当老大**：K/Q 高单色看 **A 花**阻断，单 A 高看 **K 花**阻断！',
};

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
    shortLabel: '二、公对子 (2-1～2-4)',
    tabLabel: '第二辑 · 纯数字公对子 (4类)',
    fullTitle: '抽屉 2 · 公对子面（纯数字 4 类 · 占实战 16.9%）',
    subtitle: '彻底不按花色分流！0.5 秒只看数字（≥J / T·9 / ≤8 / A·K压顶），遇到双色听花统一套用 3 句听花滤镜即可。',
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
    shortLabel: '四、双色听花 (4-1～4-11)',
    tabLabel: '第四辑 · 非公对双色 (11类)',
    fullTitle: '抽屉 4 · 非公对 · 双色听花面（11 类 · 占实战 46.6%）',
    subtitle: '与彩虹抽屉 100% 同构「天顺优先」：三高+全部A高 → K~T（无天顺3档 vs 天顺统一桶）→ ≤9（无天顺 vs 天顺）。',
  },
];

export const BOARD_TAXONOMY_25 = [
  // ==================== 抽屉 1 · 特殊规则面 (4 类 · 5.41%) ====================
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

  // ==================== 抽屉 2 · 纯数字公对子面 (4 类 · 16.94%) ====================
  {
    id: 'flop_qq5r',
    drawer: 2,
    drawerId: 'paired',
    code: '2-1',
    title: '高公对 ≥J（虹+双色）',
    subGroup: '① 按公对高度直切（≥J 高公对 → T/9 中公对 → ≤8 低公对）',
    freqPct: 5.21,
    isBigBucket: true,
  },
  {
    id: 'flop_tt4r',
    drawer: 2,
    drawerId: 'paired',
    code: '2-2',
    title: '中公对 T/9（无A/K压顶）',
    subGroup: '① 按公对高度直切（≥J 高公对 → T/9 中公对 → ≤8 低公对）',
    freqPct: 2.17,
    isBigBucket: false,
  },
  {
    id: 'flop_774tt',
    drawer: 2,
    drawerId: 'paired',
    code: '2-3',
    title: '低公对 ≤8（无A/K压顶）',
    subGroup: '① 按公对高度直切（≥J 高公对 → T/9 中公对 → ≤8 低公对）',
    freqPct: 7.60,
    isBigBucket: true,
  },
  {
    id: 'flop_a88r',
    drawer: 2,
    drawerId: 'paired',
    code: '2-4',
    title: 'A/K 压中低对（≤T对）',
    subGroup: '② 高牌压顶反转（A/K 压在 ≤T 公对头上 · 虹+双色）',
    freqPct: 1.95,
    isBigBucket: false,
  },

  // ==================== 抽屉 3 · 非公对 · 彩虹面 (6 类 · 31.06%) ====================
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

  // ==================== 抽屉 4 · 非公对 · 双色听花面 (11 类 · 46.59%) ====================
  {
    id: 'flop_kqjtt',
    drawer: 4,
    drawerId: 'twotone',
    code: '4-1',
    title: '双色·三高天顺（3张≥T）',
    subGroup: '① 三高天顺 & 全部 A 高区（4 类）',
    freqPct: 1.63,
    isBigBucket: false,
  },
  {
    id: 'flop_aq5tt',
    drawer: 4,
    drawerId: 'twotone',
    code: '4-2',
    title: '双色·A带一高（A+高+低）',
    subGroup: '① 三高天顺 & 全部 A 高区（4 类）',
    freqPct: 5.21,
    isBigBucket: false,
  },
  {
    id: 'flop_a73tt',
    drawer: 4,
    drawerId: 'twotone',
    code: '4-3',
    title: '双色·A高两低干面',
    subGroup: '① 三高天顺 & 全部 A 高区（4 类）',
    freqPct: 1.95,
    isBigBucket: false,
  },
  {
    id: 'flop_a54tt',
    drawer: 4,
    drawerId: 'twotone',
    code: '4-4',
    title: '双色·A高轮子/连低',
    subGroup: '① 三高天顺 & 全部 A 高区（4 类）',
    freqPct: 2.61,
    isBigBucket: false,
  },
  {
    id: 'flop_kt6tt',
    drawer: 4,
    drawerId: 'twotone',
    code: '4-5',
    title: '双色·K高 无天顺',
    subGroup: '② K~T 中高区（与彩虹同构：3档无天顺 → 1个统一天顺桶！）',
    freqPct: 7.98,
    isBigBucket: true,
  },
  {
    id: 'flop_qj4tt',
    drawer: 4,
    drawerId: 'twotone',
    code: '4-6',
    title: '双色·Q~T 两高无天顺',
    subGroup: '② K~T 中高区（与彩虹同构：3档无天顺 → 1个统一天顺桶！）',
    freqPct: 2.77,
    isBigBucket: false,
  },
  {
    id: 'flop_t62tt',
    drawer: 4,
    drawerId: 'twotone',
    code: '4-7',
    title: '双色·Q~T 单高无天顺',
    subGroup: '② K~T 中高区（与彩虹同构：3档无天顺 → 1个统一天顺桶！）',
    freqPct: 12.05,
    isBigBucket: true,
  },
  {
    id: 'flop_j97tt',
    drawer: 4,
    drawerId: 'twotone',
    code: '4-8',
    title: '双色·K~T 天顺面（非三高）',
    subGroup: '② K~T 中高区（与彩虹同构：3档无天顺 → 1个统一天顺桶！）',
    freqPct: 3.26,
    isBigBucket: false,
  },
  {
    id: 'flop_952tt',
    drawer: 4,
    drawerId: 'twotone',
    code: '4-9',
    title: '双色·9~7 纯低无天顺',
    subGroup: '③ ≤9 纯低区（与彩虹抽屉对称：无天顺 → 纯低天顺 → 轮子天顺）',
    freqPct: 4.56,
    isBigBucket: false,
  },
  {
    id: 'flop_876tt',
    drawer: 4,
    drawerId: 'twotone',
    code: '4-10',
    title: '双色·9~7 纯低天顺',
    subGroup: '③ ≤9 纯低区（与彩虹抽屉对称：无天顺 → 纯低天顺 → 轮子天顺）',
    freqPct: 2.93,
    isBigBucket: false,
  },
  {
    id: 'flop_542tt',
    drawer: 4,
    drawerId: 'twotone',
    code: '4-11',
    title: '双色·≤6 轮子天顺',
    subGroup: '③ ≤9 纯低区（与彩虹抽屉对称：无天顺 → 纯低天顺 → 轮子天顺）',
    freqPct: 1.63,
    isBigBucket: false,
  },
];

export const TAXONOMY_MAP = Object.fromEntries(BOARD_TAXONOMY_25.map((t, idx) => [t.id, { ...t, order: idx }]));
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

// Apply canonical 25-class order, drawer, code (1-1..4-11), freq, uniform 6-context order/names, and unified title
export function sortAndLabelBoards(items, idKey = 'id') {
  const byId = new Map(items.map((it) => [it[idKey], it]));
  return BOARD_TAXONOMY_25.map((tax) => {
    const item = byId.get(tax.id);
    if (!item) return null;
    const base = {
      ...item,
      batch: tax.drawer,
      drawer: tax.drawer,
      drawerId: tax.drawerId,
      subGroup: tax.subGroup,
      dayLabel: tax.code,
      code: tax.code,
      title: tax.title,
      freqPct: tax.freqPct,
      freqText: formatFreqPct(tax.freqPct),
      isBigBucket: tax.isBigBucket,
      isPairedDrawer: tax.drawer === 2,
      isHighMonotone: tax.id === 'flop_ak8ccc',
    };

    // Standardize all 25 masterclass boards to the exact 6 uniform contexts & fixed order
    if (Array.isArray(item.contexts)) {
      const ctxList = [...item.contexts];
      const short50 = SHORT_50BB_BY_BOARD_ID[tax.id];
      if (short50 && !ctxList.some((c) => c.id === 'short_50bb')) {
        ctxList.splice(4, 0, short50);
      }
      base.contexts = ctxList.map((c, idx) => ({
        ...c,
        short: UNIFORM_CONTEXT_SHORTS[idx] || c.short,
      }));
    }

    // Merge 25-board turn runout expansion & tag each turn into 'trend' vs 'paired' (ordered Top -> Mid -> Bottom)
    if (Array.isArray(item.turnRunouts) && typeof item.flop === 'string' && item.flop.length === 6) {
      const flopRanks = [item.flop[0], item.flop[2], item.flop[4]];
      const rankFreq = {};
      for (const r of flopRanks) rankFreq[r] = (rankFreq[r] || 0) + 1;
      const isTripsFlop = Object.keys(rankFreq).length === 1;
      const isPairedFlop = Object.keys(rankFreq).length === 2;

      const existingIds = new Set(item.turnRunouts.map((t) => t.id));
      const extras = (EXTRA_TURN_RUNOUTS_BY_BOARD_ID[tax.id] || []).filter((t) => !existingIds.has(t.id));
      const merged = [...item.turnRunouts, ...extras].map((t) => {
        const r = t.card?.[0];
        let turnGroup = 'trend';
        let pairRankOrder = 99;
        if (isTripsFlop) {
          if (r === flopRanks[0]) {
            turnGroup = 'paired';
            pairRankOrder = 0;
          }
        } else if (isPairedFlop) {
          if (rankFreq[r] === 2) {
            turnGroup = 'paired';
            pairRankOrder = 0; // 公对再叠变公三条
          } else if (rankFreq[r] === 1) {
            turnGroup = 'paired';
            pairRankOrder = 1; // 叠单张变双公对
          }
        } else {
          const idx = flopRanks.indexOf(r);
          if (idx !== -1) {
            turnGroup = 'paired';
            pairRankOrder = idx; // 0=叠顶, 1=叠中, 2=叠底
          }
        }
        return { ...t, turnGroup, pairRankOrder };
      });

      const trendTurns = merged.filter((t) => t.turnGroup === 'trend');
      const pairedTurns = merged
        .filter((t) => t.turnGroup === 'paired')
        .sort((a, b) => a.pairRankOrder - b.pairRankOrder);
      base.turnRunouts = [...trendTurns, ...pairedTurns];
    }

    return base;
  }).filter(Boolean);
}
