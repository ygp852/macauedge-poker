// MacauEdge 50/100 River 100,000-Trial Desensitization & Human-Funnel Simulation Engine
// Combines exact 7-card showdown evaluation, real card-removal blocker counting,
// Human Behavior Funnel distortions, Macau 5% Cap 5BB rake math, 100k Monte Carlo trajectories,
// and "What-If Interval" (万一区间) sensitivity analysis.

import {
  SUITS,
  cardSuit,
  comboPretty,
  expandRangeToCombos,
  parseCard,
  parseCards,
  parseRange,
} from './cards.js';
import { evaluate7 } from './evaluator.js';

export const HKD_PER_BB = 100; // Macau 50/100 HKD cash game

// Macau 50/100 standard rake: 5% capped at 500 HKD (5 BB)
export function calcMacauRake(finalPotBB, rakeEnabled = true) {
  if (!rakeEnabled) return 0;
  return Math.min(5, Math.max(0, finalPotBB) * 0.05);
}

// Fast deterministic PRNG (xorshift32) so 100,000 trials finish in ~8-15ms
function createRng(seed) {
  let x = (seed >>> 0) || 0x9e3779b9;
  return () => {
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    return (x >>> 0) / 4294967296;
  };
}

// Expand a flexible combo specification string into concrete { c1, c2, mask, weight } combos
// Supports:
//  - Specific 4-char combos: "AsKs", "QhTh:0.5"
//  - Suit-locked suited combos: "s:AKs,KQs,QJs,T9s" or "h:A5s-A2s:0.6"
//  - Suit-excluded combos: "!s:AKs,KQs"
//  - Standard 169-hand range syntax: "AA-JJ, KQo, 98s:0.5"
export function expandFlexibleSpecs(specStr, deadMask) {
  if (!specStr || typeof specStr !== 'string') return [];
  const deadCards = [];
  for (let c = 0; c < 52; c++) {
    if ((deadMask & (1n << BigInt(c))) !== 0n) deadCards.push(c);
  }

  const comboMap = new Map();
  const addCombo = (c1, c2, weight) => {
    if (c1 === c2 || weight <= 0) return;
    const m = (1n << BigInt(c1)) | (1n << BigInt(c2));
    if ((m & deadMask) !== 0n) return;
    const lo = Math.min(c1, c2);
    const hi = Math.max(c1, c2);
    const key = lo * 52 + hi;
    const prev = comboMap.get(key);
    if (!prev || weight > prev.weight) {
      comboMap.set(key, { c1: lo, c2: hi, mask: m, weight });
    }
  };

  // Split by ';' for clauses that may have suit prefixes like "s:A5s-A2s,KQs"
  const clauses = specStr.split(';').map((s) => s.trim()).filter(Boolean);
  for (const clause of clauses) {
    let suitFilter = null; // e.g. { mode: 'only' | 'exclude', suitIdx }
    let body = clause;

    const prefixMatch = clause.match(/^(!?[cdhs]):(.*)$/i);
    if (prefixMatch) {
      const rawPrefix = prefixMatch[1].toLowerCase();
      body = prefixMatch[2].trim();
      if (rawPrefix.startsWith('!')) {
        suitFilter = { mode: 'exclude', suitIdx: SUITS.indexOf(rawPrefix[1]) };
      } else {
        suitFilter = { mode: 'only', suitIdx: SUITS.indexOf(rawPrefix[0]) };
      }
    }

    const tokens = body.split(/[,\s]+/).filter(Boolean);
    const rangeTokens = [];

    for (const rawTok of tokens) {
      let tok = rawTok;
      let weight = 1.0;
      if (tok.includes(':')) {
        const [lhs, rhs] = tok.split(':');
        tok = lhs;
        weight = Math.max(0, Math.min(1, parseFloat(rhs) || 1.0));
      }
      // Specific 4-char combo e.g. AsKs
      if (/^[2-9TJQKA][cdhs][2-9TJQKA][cdhs]$/i.test(tok)) {
        const c1 = parseCard(tok.slice(0, 2));
        const c2 = parseCard(tok.slice(2, 4));
        addCombo(c1, c2, weight);
      } else {
        rangeTokens.push(rawTok);
      }
    }

    if (rangeTokens.length > 0) {
      const weights = parseRange(rangeTokens.join(', '));
      const expanded = expandRangeToCombos(weights, deadCards);
      for (const cb of expanded) {
        const s1 = cardSuit(cb.c1);
        const s2 = cardSuit(cb.c2);
        if (suitFilter) {
          if (suitFilter.mode === 'only') {
            if (!(s1 === suitFilter.suitIdx && s2 === suitFilter.suitIdx)) continue;
          } else if (suitFilter.mode === 'exclude') {
            if (s1 === suitFilter.suitIdx && s2 === suitFilter.suitIdx) continue;
          }
        }
        addCombo(cb.c1, cb.c2, cb.weight);
      }
    }
  }

  return Array.from(comboMap.values());
}

function cardsToMask(cards) {
  let m = 0n;
  for (const c of cards) m |= 1n << BigInt(c);
  return m;
}

// Compute exact Villain surviving combo buckets after applying Human Behavior Funnel toggles
// and exact card removal from board + Hero's chosen suit variant.
export function buildVillainFunnelBuckets(scenario, funnelValues, heroCardsStr) {
  const board = parseCards(scenario.board);
  const hero = parseCards(heroCardsStr);
  if (board.length !== 5 || hero.length !== 2) {
    throw new Error('River scenario requires 5 board cards and 2 hero cards');
  }
  const boardMask = cardsToMask(board);
  const heroMask = cardsToMask(hero);
  if ((boardMask & heroMask) !== 0n) {
    throw new Error(`Card collision between board ${scenario.board} and hero ${heroCardsStr}`);
  }
  const deadMask = boardMask | heroMask;
  const heroScore = evaluate7(hero[0], hero[1], board[0], board[1], board[2], board[3], board[4]);

  // Compute multiplier per bucket id from active funnel toggles
  const bucketMult = {};
  for (const b of scenario.buckets) bucketMult[b.id] = 1.0;

  for (const toggle of scenario.funnels) {
    const isOn = Boolean(funnelValues[toggle.id]);
    const effects = isOn ? toggle.onMult : toggle.offMult;
    if (!effects) continue;
    for (const [bId, mult] of Object.entries(effects)) {
      if (bucketMult[bId] !== undefined) bucketMult[bId] *= mult;
    }
  }

  const buckets = [];
  let totalCombos = 0;
  let winCombos = 0;
  let tieCombos = 0;
  let loseCombos = 0;
  let blockedByHeroTotal = 0;

  for (const b of scenario.buckets) {
    // Expand without Hero cards first to measure exact blocker removal!
    const withoutHero = expandFlexibleSpecs(b.specs, boardMask);
    const withHero = expandFlexibleSpecs(b.specs, deadMask);
    const mult = bucketMult[b.id];

    const baseCombos = withoutHero.reduce((s, c) => s + c.weight, 0) * mult;
    let aliveCombos = 0;
    let bWin = 0;
    let bTie = 0;
    let bLose = 0;
    const sampleCombos = [];

    for (const cb of withHero) {
      const w = cb.weight * mult;
      if (w <= 0.0001) continue;
      aliveCombos += w;
      const vScore = evaluate7(cb.c1, cb.c2, board[0], board[1], board[2], board[3], board[4]);
      if (heroScore > vScore) bWin += w;
      else if (heroScore < vScore) bLose += w;
      else bTie += w;

      if (sampleCombos.length < 5) {
        sampleCombos.push(comboPretty(cb.c1, cb.c2));
      }
    }

    const removedByHero = Math.max(0, baseCombos - aliveCombos);
    blockedByHeroTotal += removedByHero;
    totalCombos += aliveCombos;
    winCombos += bWin;
    tieCombos += bTie;
    loseCombos += bLose;

    buckets.push({
      id: b.id,
      name: b.name,
      role: b.role, // 'nuts' | 'value' | 'medium' | 'bluff'
      color: b.color,
      baseCombos,
      aliveCombos,
      removedByHero,
      heroBeats: bWin,
      heroTies: bTie,
      heroLoses: bLose,
      callRate: b.callRate ?? 1.0,
      raiseRate: b.raiseRate ?? 0.0,
      foldToBetRate: b.foldToBetRate ?? 0.0,
      foldToRaiseRate: b.foldToRaiseRate ?? 0.0,
      sampleCombos,
    });
  }

  return {
    board,
    hero,
    heroScore,
    buckets,
    totalCombos,
    winCombos,
    tieCombos,
    loseCombos,
    heroShowdownEq: totalCombos > 0 ? (winCombos + 0.5 * tieCombos) / totalCombos : 0,
    blockedByHeroTotal,
  };
}

// Compute exact blocker delta between Hero Variant A and Variant B
export function compareSuitVariants(scenario, funnelValues) {
  if (!scenario.heroVariants || scenario.heroVariants.length < 2) return null;
  const v0 = buildVillainFunnelBuckets(scenario, funnelValues, scenario.heroVariants[0].cards);
  const v1 = buildVillainFunnelBuckets(scenario, funnelValues, scenario.heroVariants[1].cards);

  const countByRole = (res, roles) =>
    res.buckets.filter((b) => roles.includes(b.role)).reduce((s, b) => s + b.aliveCombos, 0);

  return {
    v0Value: countByRole(v0, ['nuts', 'value']),
    v1Value: countByRole(v1, ['nuts', 'value']),
    v0Bluff: countByRole(v0, ['bluff']),
    v1Bluff: countByRole(v1, ['bluff']),
    v0Eq: v0.heroShowdownEq,
    v1Eq: v1.heroShowdownEq,
  };
}

// Helper: exact river pot & call accounting for both facing_bet and facing_raise spots
export function getRiverPotAccounting(scenario, rakeEnabled = true) {
  if (scenario.spotType === 'facing_raise') {
    const potStart = scenario.potAtRiverStart ?? scenario.pot;
    const heroBet = scenario.heroInitialBet ?? 0;
    const villainRaiseTo = scenario.villainRaiseTo ?? (heroBet + (scenario.villainBet || 0));
    const callAmt = Math.max(1, Math.min(scenario.effStack - heroBet, villainRaiseTo - heroBet));
    const potBeforeCall = potStart + heroBet + villainRaiseTo;
    const finalPotIfCall = potBeforeCall + callAmt;
    const rakeIfCall = calcMacauRake(finalPotIfCall, rakeEnabled);
    const winNet = potBeforeCall - rakeIfCall;
    const breakEvenPct = (callAmt / Math.max(1e-6, winNet + callAmt)) * 100;
    return {
      isRaise: true,
      potAtRiverStart: potStart,
      heroInitialBet: heroBet,
      villainRaiseTo,
      potBeforeCall,
      callAmt,
      finalPotIfCall,
      rakeIfCall,
      winNet,
      breakEvenPct,
    };
  }
  const pot = scenario.pot;
  const bet = scenario.villainBet || 0;
  const callAmt = Math.min(scenario.effStack, bet);
  const potBeforeCall = pot + bet;
  const finalPotIfCall = potBeforeCall + callAmt;
  const rakeIfCall = calcMacauRake(finalPotIfCall, rakeEnabled);
  const winNet = potBeforeCall - rakeIfCall;
  const breakEvenPct = callAmt > 0 ? (callAmt / Math.max(1e-6, winNet + callAmt)) * 100 : 0;
  return {
    isRaise: false,
    potAtRiverStart: pot,
    heroInitialBet: 0,
    villainRaiseTo: bet,
    potBeforeCall,
    callAmt,
    finalPotIfCall,
    rakeIfCall,
    winNet,
    breakEvenPct,
  };
}

// Build discrete outcome distribution (in BB) for each candidate Hero action in a scenario
// Each outcome: { prob, deltaBB, tag, label }
// Baseline reference: Hero's chips already committed before this River decision are sunk (0 BB = Fold).
export function buildActionDistributions(scenario, funnelResult, funnelValues, rakeEnabled = true) {
  const pot = scenario.potAtRiverStart ?? scenario.pot;
  const effStack = scenario.effStack;
  const bet = scenario.villainBet || 0;
  const total = Math.max(1e-6, funnelResult.totalCombos);

  // Dynamic villain stickiness / raise adjustment from funnels
  const stickyMult = scenario.funnels.reduce(
    (m, t) => m * ((funnelValues[t.id] ? t.stickyMultOn : t.stickyMultOff) || 1),
    1
  );
  const bluffRaiseMult = scenario.funnels.reduce(
    (m, t) => m * ((funnelValues[t.id] ? t.bluffRaiseMultOn : t.bluffRaiseMultOff) || 1),
    1
  );

  const actions = [];

  if (scenario.spotType === 'facing_bet' || scenario.spotType === 'facing_raise') {
    const acct = getRiverPotAccounting(scenario, rakeEnabled);
    const heroCallAmt = acct.callAmt;
    const totalPotIfCall = acct.finalPotIfCall;
    const rakeBefore = calcMacauRake(acct.potAtRiverStart, rakeEnabled);
    const rakeIfCall = acct.rakeIfCall;
    const winNet = acct.winNet;
    const tieNet = (totalPotIfCall - rakeIfCall) / 2 - heroCallAmt;
    const loseNet = -heroCallAmt;

    const pWin = funnelResult.winCombos / total;
    const pTie = funnelResult.tieCombos / total;
    const pLose = Math.max(0, 1 - pWin - pTie);

    // 1. Cold Fold
    actions.push({
      id: 'fold',
      label: scenario.spotType === 'facing_raise' ? '冷血弃牌（尊重线下加注）' : '冷血弃牌（放走那部分空气）',
      shortLabel: '冷血弃牌',
      color: '#10b981',
      outcomes: [
        { prob: pWin, deltaBB: 0, tag: 'stolen', label: '被对手纯空气白偷走底池（窝囊但正常成本）' },
        { prob: pTie, deltaBB: 0, tag: 'neutral', label: '放弃平分底池' },
        { prob: pLose, deltaBB: 0, tag: 'saved', label: '成功躲开对手价值大牌' },
      ],
      painLabel: '被空气白偷次数',
      painTag: 'stolen',
      winLabel: '成功避开价值次数',
      winTag: 'saved',
      extraMeta: { rakeBefore, rakeIfCall, acct },
    });

    // 2. Hero Call
    actions.push({
      id: 'call',
      label:
        scenario.spotType === 'facing_raise'
          ? `看赔率跟注加注（补 ${heroCallAmt}BB 抢 ${acct.potBeforeCall}BB）`
          : `硬跟抓「万一」（付 ${heroCallAmt}BB 抢 ${acct.potBeforeCall}BB）`,
      shortLabel: '跟注抓鸡',
      color: '#f43f5e',
      outcomes: [
        { prob: pWin, deltaBB: winNet, tag: 'catch', label: '精准抓鸡吃下底池' },
        { prob: pTie, deltaBB: tieNet, tag: 'tie', label: '平分底池' },
        { prob: pLose, deltaBB: loseNet, tag: 'brick', label: '撞上对手真牌血亏' },
      ],
      painLabel: '撞上价值钢板次数',
      painTag: 'brick',
      winLabel: '精准抓到「万一」次数',
      winTag: 'catch',
    });

    // 3. Optional Blocker Bluff-Raise Jam (if scenario enables it)
    if (scenario.allowBluffRaise) {
      const jamAmt = Math.min(effStack, scenario.bluffRaiseTo || effStack);
      let pFold = 0;
      let pCalledWin = 0;
      let pCalledLose = 0;
      for (const b of funnelResult.buckets) {
        const wShare = b.aliveCombos / total;
        if (wShare <= 0) continue;
        // Villain folds their bluffs + medium hands + some thin value when jammed on
        const fRate = Math.max(0, Math.min(1, b.foldToRaiseRate / Math.sqrt(stickyMult)));
        pFold += wShare * fRate;
        const callShare = wShare * (1 - fRate);
        const winRatio = b.aliveCombos > 0 ? b.heroBeats / b.aliveCombos : 0;
        pCalledWin += callShare * winRatio;
        pCalledLose += callShare * (1 - winRatio);
      }
      const potIfJamFold = pot + bet;
      const rakeJamFold = calcMacauRake(potIfJamFold, rakeEnabled);
      const potIfJamCall = pot + jamAmt * 2;
      const rakeJamCall = calcMacauRake(potIfJamCall, rakeEnabled);

      actions.push({
        id: 'bluff_raise',
        label: `利用阻断牌转诈推全下（推到 ${jamAmt}BB）`,
        shortLabel: '阻断牌转诈推',
        color: '#f59e0b',
        outcomes: [
          { prob: pFold, deltaBB: potIfJamFold - rakeJamFold, tag: 'fold_win', label: '对手弃牌直接收池' },
          { prob: pCalledWin, deltaBB: pot + jamAmt - rakeJamCall, tag: 'catch', label: '被跟注但仍领先' },
          { prob: pCalledLose, deltaBB: -jamAmt, tag: 'brick', label: '被坚果秒跟清台' },
        ],
        painLabel: '被坚果抓包清台次数',
        painTag: 'brick',
        winLabel: '成功打飞对手收池次数',
        winTag: 'fold_win',
      });
    }
  } else if (scenario.spotType === 'thin_value' || scenario.spotType === 'overbet_value') {
    // Compare Check back vs Thin/Small Value Bet vs Big/Overbet Value
    const rakeCheck = calcMacauRake(pot, rakeEnabled);
    const pWinAll = funnelResult.winCombos / total;
    const pTieAll = funnelResult.tieCombos / total;
    const pLoseAll = Math.max(0, 1 - pWinAll - pTieAll);

    // Action 1: Check Back
    actions.push({
      id: 'check',
      label: '保守过牌摊牌（零额外风险）',
      shortLabel: '过牌摊牌',
      color: '#38bdf8',
      outcomes: [
        { prob: pWinAll, deltaBB: pot - rakeCheck, tag: 'showdown_win', label: '过牌赢下原底池' },
        { prob: pTieAll, deltaBB: (pot - rakeCheck) / 2, tag: 'tie', label: '平分底池' },
        { prob: pLoseAll, deltaBB: 0, tag: 'showdown_lose', label: '过牌输掉原底池（省下注）' },
      ],
      painLabel: '过牌输掉摊牌次数',
      painTag: 'showdown_lose',
      winLabel: '过牌安稳收池次数',
      winTag: 'showdown_win',
    });

    // Action 2 & 3: Configured Bet Sizes
    const betSpecs = scenario.heroBets || [
      { id: 'bet_small', label: '薄价值小注（40% 池）', shortLabel: '40% 薄价值', frac: 0.4, color: '#10b981', callMult: 1.0 },
      { id: 'bet_big', label: '大注榨干（100% 池）', shortLabel: '100% 重注', frac: 1.0, color: '#f59e0b', callMult: 0.65 },
    ];

    for (const bs of betSpecs) {
      const betAmt = Math.min(effStack, Math.round(pot * bs.frac));
      let pFold = 0;
      let pCallWin = 0;
      let pCallTie = 0;
      let pCallLose = 0;
      let pRaisedFold = 0;

      for (const b of funnelResult.buckets) {
        const wShare = b.aliveCombos / total;
        if (wShare <= 0) continue;

        const baseRaise = b.role === 'bluff' ? (b.raiseRate || 0) * bluffRaiseMult : (b.raiseRate || 0);
        const rRate = Math.min(0.95, baseRaise);
        const winRatio = b.aliveCombos > 0 ? b.heroBeats / b.aliveCombos : 0;
        const tieRatio = b.aliveCombos > 0 ? b.heroTies / b.aliveCombos : 0;
        const loseRatio = Math.max(0, 1 - winRatio - tieRatio);

        // Poker elasticity law: stronger hands (nuts / hands beating Hero) NEVER fold just because Hero bets bigger!
        // Only medium/bluff-catcher buckets fold more aggressively against larger sizing (callMult < 1).
        const isBetterBucket = b.role === 'nuts' || loseRatio > 0.6;
        const effectiveCallMult = isBetterBucket ? 1.0 : (bs.callMult ?? 1.0) * stickyMult;
        const rawCall = (b.callRate ?? 0.5) * effectiveCallMult;
        const cRate = Math.max(0, Math.min(1 - rRate, rawCall));
        const fRate = Math.max(0, 1 - rRate - cRate);

        pFold += wShare * fRate;
        pRaisedFold += wShare * rRate; // Hero Bet-Folds vs river raise

        pCallWin += wShare * cRate * winRatio;
        pCallTie += wShare * cRate * tieRatio;
        pCallLose += wShare * cRate * loseRatio;
      }

      const rakeBetCall = calcMacauRake(pot + betAmt * 2, rakeEnabled);
      const rakeBetFold = calcMacauRake(pot, rakeEnabled);

      actions.push({
        id: bs.id,
        label: bs.label.includes('BB') ? bs.label : `${bs.label}（打 ${betAmt}BB）`,
        shortLabel: bs.shortLabel,
        color: bs.color,
        outcomes: [
          { prob: pCallWin, deltaBB: pot + betAmt - rakeBetCall, tag: 'value_paid', label: '被弱牌跟注收割价值' },
          { prob: pFold, deltaBB: pot - rakeBetFold, tag: 'fold_win', label: '对手弃牌拿下原底池' },
          { prob: pCallTie, deltaBB: (pot + betAmt * 2 - rakeBetCall) / 2 - betAmt, tag: 'tie', label: '被跟注平分底池' },
          { prob: pCallLose, deltaBB: -betAmt, tag: 'value_owned', label: '撞上更好牌被跟注反杀' },
          { prob: pRaisedFold, deltaBB: -betAmt, tag: 'raised_off', label: '遭河牌加注弃牌止损' },
        ],
        painLabel: '被更好牌反杀/加注次数',
        painTag: 'value_owned_or_raised',
        winLabel: '成功榨出弱牌跟注次数',
        winTag: 'value_paid',
      });
    }
  } else if (scenario.spotType === 'bluff_jam') {
    // Missed draw / Turning showdown value into bluff
    const rakeCheck = calcMacauRake(pot, rakeEnabled);
    const pWinAll = funnelResult.winCombos / total;
    const pTieAll = funnelResult.tieCombos / total;
    const pLoseAll = Math.max(0, 1 - pWinAll - pTieAll);

    actions.push({
      id: 'give_up',
      label: '认输过牌（保留剩余摊牌或止损）',
      shortLabel: '过牌放弃',
      color: '#38bdf8',
      outcomes: [
        { prob: pWinAll, deltaBB: pot - rakeCheck, tag: 'showdown_win', label: '过牌侥幸赢下摊牌' },
        { prob: pTieAll, deltaBB: (pot - rakeCheck) / 2, tag: 'tie', label: '平分底池' },
        { prob: pLoseAll, deltaBB: 0, tag: 'showdown_lose', label: '过牌输掉底池' },
      ],
      painLabel: '过牌输掉底池次数',
      painTag: 'showdown_lose',
      winLabel: '过牌摊牌赢下次数',
      winTag: 'showdown_win',
    });

    const bluffBets = scenario.heroBets || [
      { id: 'bluff_75', label: '常规三枪偷鸡（75% 池）', shortLabel: '75% 偷鸡', frac: 0.75, color: '#f59e0b', foldMult: 1.0 },
      { id: 'bluff_140', label: '超池极化重锤（140% 池）', shortLabel: '140% 超池偷', frac: 1.4, color: '#f43f5e', foldMult: 1.28 },
    ];

    for (const bs of bluffBets) {
      const betAmt = Math.min(effStack, Math.round(pot * bs.frac));
      let pFold = 0;
      let pCallWin = 0;
      let pCallLose = 0;

      for (const b of funnelResult.buckets) {
        const wShare = b.aliveCombos / total;
        if (wShare <= 0) continue;
        // More villain stickiness reduces fold equity!
        const fRate = Math.max(0, Math.min(0.98, ((b.foldToBetRate ?? 0.4) * (bs.foldMult ?? 1.0)) / stickyMult));
        pFold += wShare * fRate;
        const cShare = wShare * (1 - fRate);
        const winRatio = b.aliveCombos > 0 ? b.heroBeats / b.aliveCombos : 0;
        pCallWin += cShare * winRatio;
        pCallLose += cShare * (1 - winRatio);
      }

      const rakeFold = calcMacauRake(pot, rakeEnabled);
      const rakeCall = calcMacauRake(pot + betAmt * 2, rakeEnabled);

      actions.push({
        id: bs.id,
        label: bs.label.includes('BB') ? bs.label : `${bs.label}（打 ${betAmt}BB）`,
        shortLabel: bs.shortLabel,
        color: bs.color,
        outcomes: [
          { prob: pFold, deltaBB: pot - rakeFold, tag: 'fold_win', label: '成功打弃对手收池' },
          { prob: pCallWin, deltaBB: pot + betAmt - rakeCall, tag: 'value_paid', label: '被更弱牌跟注赢池' },
          { prob: pCallLose, deltaBB: -betAmt, tag: 'brick', label: '被对手抓鸡清亏' },
        ],
        painLabel: '偷鸡撞墙被抓次数',
        painTag: 'brick',
        winLabel: '成功打飞对手收池次数',
        winTag: 'fold_win',
      });
    }
  }

  // Compute exact analytical EV & standard deviation per hand for each action
  for (const act of actions) {
    let ev = 0;
    let e2 = 0;
    for (const o of act.outcomes) {
      ev += o.prob * o.deltaBB;
      e2 += o.prob * o.deltaBB * o.deltaBB;
    }
    act.exactEvBB = ev;
    act.sdBB = Math.sqrt(Math.max(0, e2 - ev * ev));
  }

  return actions;
}

// Run genuine stochastic Monte Carlo trials (100 / 1,000 / 100,000) with shared opponent-hand draws
// so different Hero actions are compared on the EXACT same sequence of 100,000 parallel universes!
export function runParallelUniverseSim(actions, trials = 100000, seed = 20261218) {
  const rng = createRng(seed);
  const STEPS = 100;
  const checkpointEvery = Math.max(1, Math.floor(trials / STEPS));

  // Pre-build cumulative probability tables per action
  const tables = actions.map((act) => {
    let acc = 0;
    return act.outcomes.map((o) => {
      acc += o.prob;
      return { cum: acc, deltaBB: o.deltaBB, tag: o.tag };
    });
  });

  const results = actions.map((act) => ({
    id: act.id,
    label: act.label,
    shortLabel: act.shortLabel,
    color: act.color,
    exactEvBB: act.exactEvBB,
    sdBB: act.sdBB,
    painLabel: act.painLabel,
    winLabel: act.winLabel,
    totalBB: 0,
    totalHKD: 0,
    evPerHandBB: 0,
    painCount: 0,
    winCount: 0,
    tagCounts: {},
    points: [{ n: 0, bb: 0 }],
  }));

  const cumBB = new Float64Array(actions.length);

  for (let t = 1; t <= trials; t++) {
    // Common random number u so all actions face the same universe draw variance!
    const u = rng();
    for (let a = 0; a < actions.length; a++) {
      const tbl = tables[a];
      let picked = tbl[tbl.length - 1];
      for (let k = 0; k < tbl.length; k++) {
        if (u <= tbl[k].cum) {
          picked = tbl[k];
          break;
        }
      }
      cumBB[a] += picked.deltaBB;
      const res = results[a];
      res.tagCounts[picked.tag] = (res.tagCounts[picked.tag] || 0) + 1;
    }

    if (t % checkpointEvery === 0 || t === trials) {
      for (let a = 0; a < actions.length; a++) {
        results[a].points.push({ n: t, bb: cumBB[a] });
      }
    }
  }

  for (let a = 0; a < actions.length; a++) {
    const act = actions[a];
    const res = results[a];
    res.totalBB = cumBB[a];
    res.totalHKD = cumBB[a] * HKD_PER_BB;
    res.evPerHandBB = cumBB[a] / trials;

    if (act.painTag === 'value_owned_or_raised') {
      res.painCount = (res.tagCounts.value_owned || 0) + (res.tagCounts.raised_off || 0);
    } else {
      res.painCount = res.tagCounts[act.painTag] || 0;
    }
    res.winCount = res.tagCounts[act.winTag] || 0;
  }

  // Sort copy by exactEvBB to determine theoretical best & runner-up
  const ranked = [...results].sort((a, b) => b.exactEvBB - a.exactEvBB);
  const best = ranked[0];
  const second = ranked[1] || ranked[0];

  // Normal approximation of "short-run deception probability":
  // How often does the inferior action accidentally beat the best action over N=100 hands vs N=100,000 hands?
  const diffEv = best.exactEvBB - second.exactEvBB;
  const approxDiffSd = Math.max(1e-3, Math.hypot(best.sdBB, second.sdBB) * 0.72);
  const deceptionProb100 = diffEv <= 0.01 ? 0.5 : normalCdf((-diffEv * Math.sqrt(100)) / approxDiffSd);
  const deceptionProb100k = diffEv <= 0.01 ? 0.5 : normalCdf((-diffEv * Math.sqrt(100000)) / approxDiffSd);

  return {
    trials,
    seed,
    results,
    bestId: best.id,
    secondId: second.id,
    edgePerHandBB: best.exactEvBB - second.exactEvBB,
    edgeTotalBB: best.totalBB - second.totalBB,
    edgeTotalHKD: best.totalHKD - second.totalHKD,
    deceptionProb100,
    deceptionProb100k,
  };
}

// Standard Normal CDF (Abramowitz & Stegun approximation)
function normalCdf(z) {
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const d = 0.3989422804 * Math.exp((-z * z) / 2);
  const p =
    d *
    t *
    (0.31938153 +
      t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  return z > 0 ? 1 - p : p;
}

// Analyze Hero's "What-If Worry Interval" (万一区间) with exact EV(Action) - EV(Baseline) math!
// Modes:
//   - 'facing_bet'   : sweep Villain bluff % -> EV(Call) vs Fold (0)
//   - 'facing_raise' : sweep Villain bluff-raise % with exact potBeforeCall & callAmt -> EV(Call) vs Fold (0)
//   - 'value_bet'    : sweep Hero equity when called % -> EV(Bet) - EV(Check) (shows 50.0% vs ~52.5% Macau rake threshold!)
//   - 'own_bet'      : sweep Villain fold % -> exact EV(Bet) - EV(Check) (for bluffs & custom calc)
export function analyzeWhatIfBand({
  mode = 'facing_bet',
  potBB = 100,
  potBeforeCallBB = null, // explicit for facing_raise
  betBB = 80,
  minPct = 10,
  maxPct = 25,
  eqWhenCalledPct = 0,
  checkShowdownEqPct = 0,
  villainCallSharePct = 55, // used in value_bet to estimate marginal BB edge
  rakeEnabled = true,
}) {
  const lo = Math.min(minPct, maxPct);
  const hi = Math.max(minPct, maxPct);

  if (mode === 'facing_bet' || mode === 'facing_raise') {
    const potOnTable = potBeforeCallBB !== null ? potBeforeCallBB : potBB + betBB;
    const finalPotIfCall = potOnTable + betBB;
    const rakeCall = calcMacauRake(finalPotIfCall, rakeEnabled);
    const winNet = potOnTable - rakeCall;
    const loseNet = -betBB;
    const breakEvenPct = (betBB / Math.max(1e-6, winNet + betBB)) * 100;
    const evAtLo = (lo / 100) * winNet + (1 - lo / 100) * loseNet;
    const evAtHi = (hi / 100) * winNet + (1 - hi / 100) * loseNet;

    let zone = 'sensitive';
    let title = '';
    let advice = '';

    if (hi < breakEvenPct - 0.5) {
      zone = 'safe_fold';
      title = '🛡️ 铁血弃牌安全区（你的「万一上限」仍远不够买单）';
      advice = `哪怕对手真的抽风上头到你担心的上限 ${hi}%，硬跟抓鸡每手依然亏损 ${evAtHi.toFixed(1)} BB（10万手亏 ${formatHKD(Math.abs(evAtHi * 100000 * HKD_PER_BB)).replace(/^\+/, '')}）。他必须疯狂到 ${breakEvenPct.toFixed(1)}% 以上你才刚保本，放心冷血弃牌！`;
    } else if (lo > breakEvenPct + 0.5) {
      zone = 'safe_call';
      title = '💰 铁血抓鸡印钞区（全区间正 EV）';
      advice = `即使按你最保守的下限 ${lo}% 估，跟注每手仍净赚 +${evAtLo.toFixed(1)} BB（高于保本线 ${breakEvenPct.toFixed(1)}%）。哪怕还会撞钢板，长期坚决抓鸡！`;
    } else if (Math.max(Math.abs(evAtLo), Math.abs(evAtHi)) <= 4.5) {
      zone = 'zero_stress';
      title = '⚖️ 零负担刀尖边缘局（别内耗，怎么选都几乎 0 误差）';
      advice = `在 ${lo}%～${hi}% 这段怀疑区间里，跟注与弃牌的 EV 差只在 ${evAtLo.toFixed(1)} BB 到 +${evAtHi.toFixed(1)} BB 之间微弱摆动。无论这一手结果输赢，决策质量都过关，凭阻断牌和现场直觉定即可，严禁上头！`;
    } else {
      zone = 'sensitive';
      title = `⚠️ 临界敏感区（生死翻转点 ${breakEvenPct.toFixed(1)}% 就在你的区间内）`;
      advice = `区间下限 ${lo}% 时硬跟亏 ${Math.abs(evAtLo).toFixed(1)} BB，上限 ${hi}% 时硬跟赚 +${evAtHi.toFixed(1)} BB。决定胜负的关键是数清对手河牌到底凑不凑得够 ${breakEvenPct.toFixed(1)}% 的空气组合，并优先看手里的阻断牌花色。`;
    }

    return {
      mode,
      breakEvenPct,
      evAtLo,
      evAtHi,
      zone,
      title,
      advice,
      winNet,
      loseNet,
      rakeCall,
    };
  }

  if (mode === 'value_bet') {
    // Thin value / overbet value: when Villain folds, Bet and Check both win pot - rakeCheck (same!).
    // The marginal gain of betting vs checking comes purely from the portion where Villain CALLS (c):
    //   EV(Bet | Called) - EV(Check | Called) = eqC * (betBB - marginalRake) - (1 - eqC) * betBB
    //   => Break-even equity when called = betBB / (2 * betBB - marginalRake)
    //   (50.0% if pot >= 100BB already capped; ~52.6% if uncapped and 5% marginal rake applies!)
    const rakeCheck = calcMacauRake(potBB, rakeEnabled);
    const rakeCall = calcMacauRake(potBB + betBB * 2, rakeEnabled);
    const marginalRake = Math.max(0, rakeCall - rakeCheck);
    const breakEvenPct = Math.min(99, (betBB / Math.max(1e-6, 2 * betBB - marginalRake)) * 100);
    const callShare = Math.max(0.1, Math.min(1, villainCallSharePct / 100));

    const evalMarginalEdge = (eqCalledPct) => {
      const q = eqCalledPct / 100;
      const edgeWhenCalled = q * (betBB - marginalRake) - (1 - q) * betBB;
      return callShare * edgeWhenCalled;
    };
    const evAtLo = evalMarginalEdge(lo);
    const evAtHi = evalMarginalEdge(hi);

    let zone = 'sensitive';
    let title = '';
    let advice = '';
    const rakeNote =
      marginalRake > 0.01
        ? `当前底池未满 100BB Cap，边池额外被抽 ${marginalRake.toFixed(2)}BB（5%），把薄价值保本线从 50.0% 抬高到了 ${breakEvenPct.toFixed(1)}%！`
        : '当前底池已满 100BB 抽水封顶（或已关抽水），河牌边池 0% 抽水，被跟注胜率只要过 50.0% 就纯赚！';

    if (lo > breakEvenPct + 0.5) {
      zone = 'safe_call';
      title = '💰 铁血薄价值印钞区（全区间优于过牌）';
      advice = `${rakeNote} 即使按你最悲观的下限（被跟注胜率 ${lo}%），下注仍比过牌每手多赚 +${evAtLo.toFixed(1)} BB（10万手多赚 ${formatHKD(evAtLo * 100000 * HKD_PER_BB).replace(/^\+/, '')}）！`;
    } else if (hi < breakEvenPct - 0.5) {
      zone = 'safe_fold';
      title = '🛡️ 止损过牌区（被跟注时大多撞更强牌）';
      advice = `${rakeNote} 即便按最乐观上限 ${hi}% 算，下注依然比过牌每手少赚 ${Math.abs(evAtHi).toFixed(1)} BB。直接过牌摊牌保本！`;
    } else {
      zone = 'sensitive';
      title = `⚠️ 薄价值临界线：${breakEvenPct.toFixed(1)}%（落在你的猜测区间内）`;
      advice = `${rakeNote} 当对手跟注粘性高（被跟胜率超过 ${breakEvenPct.toFixed(1)}%）时果断下注收税；面对极紧大叔则过牌控池。`;
    }

    return {
      mode,
      breakEvenPct,
      evAtLo,
      evAtHi,
      zone,
      title,
      advice,
      marginalRake,
      rakeCall,
    };
  }

  // Own Bet mode (Bluff / Custom Bet vs Check): sweep Villain Fold % from lo..hi
  // EXACT comparison: netEdge(f) = EV(Bet) - EV(Check)
  const rakeCheck = calcMacauRake(potBB, rakeEnabled);
  const rakeCall = calcMacauRake(potBB + betBB * 2, rakeEnabled);
  const eqC = eqWhenCalledPct / 100;
  const eqCheck = checkShowdownEqPct / 100;
  const evCheck = eqCheck * (potBB - rakeCheck);
  const evIfCalled = eqC * (potBB + betBB - rakeCall) - (1 - eqC) * betBB;
  const evIfFold = potBB - rakeCheck;

  const evalEdge = (foldPct) => {
    const f = foldPct / 100;
    const evBet = f * evIfFold + (1 - f) * evIfCalled;
    return evBet - evCheck;
  };
  const evAtLo = evalEdge(lo);
  const evAtHi = evalEdge(hi);

  // Solve f * evIfFold + (1 - f) * evIfCalled = evCheck => f = (evCheck - evIfCalled) / (evIfFold - evIfCalled)
  const denom = evIfFold - evIfCalled;
  let breakEvenPct = 100;
  if (denom > 1e-6) {
    breakEvenPct = Math.min(100, Math.max(0, ((evCheck - evIfCalled) / denom) * 100));
  } else if (evIfCalled >= evCheck) {
    breakEvenPct = 0;
  }

  let zone = 'sensitive';
  let title = '';
  let advice = '';

  if (evAtLo > 0.5) {
    zone = 'safe_call';
    title = '💰 铁血下注印钞区（哪怕对手最粘人仍优于过牌）';
    advice = `对比过牌摊牌（EV ${evCheck.toFixed(1)} BB），即便对手只弃牌 ${lo}%（高于保本线 ${breakEvenPct.toFixed(1)}%），你打 ${betBB}BB 仍比过牌每手多赚 +${evAtLo.toFixed(1)} BB（10万手多赚 ${formatHKD(evAtLo * 100000 * HKD_PER_BB).replace(/^\+/, '')}）！`;
  } else if (evAtHi < -0.5) {
    zone = 'safe_fold';
    title = '🛡️ 止损过牌区（下注怎么都跑不赢过牌摊牌）';
    advice = `对比过牌摊牌（EV ${evCheck.toFixed(1)} BB），即便对手弃牌率高达 ${hi}%，打 ${betBB}BB 仍比过牌每手少赚 ${Math.abs(evAtHi).toFixed(1)} BB（需至少 ${breakEvenPct.toFixed(1)}% 弃牌率才反超过牌）。老实过牌！`;
  } else {
    zone = 'sensitive';
    title = `⚠️ 下注反超过牌的弃牌生死线：${breakEvenPct.toFixed(1)}%`;
    advice = `下限 ${lo}% 时比过牌少赚 ${Math.abs(evAtLo).toFixed(1)} BB，上限 ${hi}% 时比过牌多赚 +${evAtHi.toFixed(1)} BB。重点看你手里有没有阻断对手坚果、以及对手愿不愿意弃掉单对！`;
  }

  return {
    mode,
    breakEvenPct,
    evAtLo,
    evAtHi,
    zone,
    title,
    advice,
    evCheck,
    evIfCalled,
    evIfFold,
    rakeCall,
  };
}

// Universal Free-Form 100k River Calculator (for live post-session hand check)
export function runCustomRiverCalc({
  calcMode = 'facing_bet', // 'facing_bet' | 'own_bet'
  potBB = 100,
  betBB = 80,
  pointPct = 18, // Facing bet: Villain bluff % | Own bet: Villain fold %
  eqWhenCalledPct = 0, // Own bet: Hero equity when called (0% = pure bluff, 55% = thin value)
  checkShowdownEqPct = 0, // Own bet: Hero showdown equity if checking back
  whatIfLo = 10,
  whatIfHi = 25,
  trials = 100000,
  rakeEnabled = true,
  seed = 20261218,
}) {
  const p = Math.max(0, Math.min(100, pointPct)) / 100;
  const actions = [];

  if (calcMode === 'facing_bet') {
    const rakeCall = calcMacauRake(potBB + betBB * 2, rakeEnabled);
    const winNet = potBB + betBB - rakeCall;
    const loseNet = -betBB;
    actions.push(
      {
        id: 'fold',
        label: '冷血弃牌（锁定 0 EV，不赌「万一」）',
        shortLabel: '冷血弃牌',
        color: '#10b981',
        outcomes: [
          { prob: p, deltaBB: 0, tag: 'stolen', label: '被对手纯空气白偷' },
          { prob: 1 - p, deltaBB: 0, tag: 'saved', label: '躲开对手价值大牌' },
        ],
        painLabel: '被空气白偷次数',
        painTag: 'stolen',
        winLabel: '避开价值大牌次数',
        winTag: 'saved',
      },
      {
        id: 'call',
        label: `硬跟抓鸡（付 ${betBB}BB 搏 ${Math.round(winNet)}BB）`,
        shortLabel: '硬跟抓鸡',
        color: '#f43f5e',
        outcomes: [
          { prob: p, deltaBB: winNet, tag: 'catch', label: '抓到「万一」偷鸡' },
          { prob: 1 - p, deltaBB: loseNet, tag: 'brick', label: '撞上对手真牌' },
        ],
        painLabel: '撞上真牌钢板次数',
        painTag: 'brick',
        winLabel: '精准抓到偷鸡次数',
        winTag: 'catch',
      }
    );
  } else {
    const rakeCheck = calcMacauRake(potBB, rakeEnabled);
    const rakeCall = calcMacauRake(potBB + betBB * 2, rakeEnabled);
    const eqCheck = Math.max(0, Math.min(100, checkShowdownEqPct)) / 100;
    const eqCalled = Math.max(0, Math.min(100, eqWhenCalledPct)) / 100;

    actions.push(
      {
        id: 'check',
        label: `过牌摊牌（胜率 ${checkShowdownEqPct}%）`,
        shortLabel: '过牌摊牌',
        color: '#38bdf8',
        outcomes: [
          { prob: eqCheck, deltaBB: potBB - rakeCheck, tag: 'showdown_win', label: '过牌摊牌赢下原底池' },
          { prob: 1 - eqCheck, deltaBB: 0, tag: 'showdown_lose', label: '过牌输掉底池' },
        ],
        painLabel: '过牌输掉摊牌次数',
        painTag: 'showdown_lose',
        winLabel: '过牌收池次数',
        winTag: 'showdown_win',
      },
      {
        id: 'bet',
        label: `主动下注 ${betBB}BB（逼弃 ${pointPct}% / 被跟胜率 ${eqWhenCalledPct}%）`,
        shortLabel: `下注 ${betBB}BB`,
        color: '#f59e0b',
        outcomes: [
          { prob: p, deltaBB: potBB - rakeCheck, tag: 'fold_win', label: '对手弃牌直接收池' },
          { prob: (1 - p) * eqCalled, deltaBB: potBB + betBB - rakeCall, tag: 'value_paid', label: '被弱牌跟注收割' },
          { prob: (1 - p) * (1 - eqCalled), deltaBB: -betBB, tag: 'brick', label: '被更强牌抓包亏掉下注' },
        ],
        painLabel: '被抓包/撞更强牌次数',
        painTag: 'brick',
        winLabel: '弃牌收池+弱牌跟注次数',
        winTag: 'fold_win',
      }
    );
  }

  for (const act of actions) {
    let ev = 0;
    let e2 = 0;
    for (const o of act.outcomes) {
      ev += o.prob * o.deltaBB;
      e2 += o.prob * o.deltaBB * o.deltaBB;
    }
    act.exactEvBB = ev;
    act.sdBB = Math.sqrt(Math.max(0, e2 - ev * ev));
  }

  const sim = runParallelUniverseSim(actions, trials, seed);
  // Also count combined wins for own_bet
  if (calcMode === 'own_bet') {
    const betRes = sim.results.find((r) => r.id === 'bet');
    if (betRes) {
      betRes.winCount = (betRes.tagCounts.fold_win || 0) + (betRes.tagCounts.value_paid || 0);
    }
  }

  const band = analyzeWhatIfBand({
    mode: calcMode,
    potBB,
    betBB,
    minPct: whatIfLo,
    maxPct: whatIfHi,
    eqWhenCalledPct,
    checkShowdownEqPct,
    rakeEnabled,
  });

  return { actions, sim, band };
}

export function formatHKD(hkd) {
  const sign = hkd > 0.5 ? '+' : hkd < -0.5 ? '-' : '';
  const abs = Math.abs(hkd);
  if (abs >= 1e8) return `${sign}${(abs / 1e8).toFixed(2)} 亿 HKD`;
  if (abs >= 1e4) return `${sign}${(abs / 1e4).toFixed(1)} 万 HKD`;
  return `${sign}${Math.round(abs).toLocaleString()} HKD`;
}

export function formatTotalBB(bb) {
  const sign = bb > 0.05 ? '+' : bb < -0.05 ? '-' : '';
  const abs = Math.abs(bb);
  if (abs >= 1e4) return `${sign}${(abs / 1e4).toFixed(1)} 万 BB`;
  return `${sign}${Math.round(abs).toLocaleString()} BB`;
}
