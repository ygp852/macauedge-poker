// Real Range-vs-Range & Multiway (2-4 players) Analyzer, Board Texture Engine, and Blocker Calculator.

import { cardRank, cardSuit, expandRangeToCombos, parseCards, parseRange } from './cards.js';
import { classifyHandOnBoard, evaluateCards } from './evaluator.js';

export const BUCKET_META = [
  { id: 'monster', name: '坚果/超强 (三条+)', short: '三条+', color: '#ef4444' },
  { id: 'two_pair', name: '两对', short: '两对', color: '#f97316' },
  { id: 'overpair', name: '超对', short: '超对', color: '#f59e0b' },
  { id: 'top_pair_good', name: '顶对好踢脚', short: '强顶对', color: '#eab308' },
  { id: 'top_pair_weak', name: '顶对弱踢脚', short: '弱顶对', color: '#84cc16' },
  { id: 'mid_pair', name: '中对/二高对', short: '中对', color: '#22c55e' },
  { id: 'weak_made', name: '弱对/底对', short: '弱对', color: '#14b8a6' },
  { id: 'strong_draw', name: '强听牌 (花/两头)', short: '强听牌', color: '#38bdf8' },
  { id: 'weak_draw', name: '弱听牌 (卡顺)', short: '弱听牌', color: '#818cf8' },
  { id: 'air', name: '高牌/空气', short: '空气', color: '#64748b' },
];

// Analyze board texture structurally for poker principles teaching
export function analyzeBoardTexture(boardCards) {
  const board = Array.isArray(boardCards) ? boardCards : parseCards(boardCards);
  const ranks = board.map(cardRank).sort((a, b) => b - a);
  const suits = board.map(cardSuit);
  const suitCounts = [0, 0, 0, 0];
  for (const s of suits) suitCounts[s]++;
  const maxSuit = Math.max(...suitCounts);

  const rankCounts = new Int8Array(13);
  for (const r of ranks) rankCounts[r]++;
  const maxRankCount = Math.max(...rankCounts);

  const uniqueRanks = [...new Set(ranks)].sort((a, b) => b - a);
  const highCard = uniqueRanks[0];

  // Connectedness score: count pairs of unique ranks within gap <= 4
  let closePairs = 0;
  for (let i = 0; i < uniqueRanks.length; i++) {
    for (let j = i + 1; j < uniqueRanks.length; j++) {
      const gap = uniqueRanks[i] - uniqueRanks[j];
      if (gap <= 2) closePairs += 2;
      else if (gap <= 4) closePairs += 1;
    }
  }
  // Wheel connectedness if Ace present with low cards (2..5)
  if (uniqueRanks.includes(12)) {
    const lows = uniqueRanks.filter((r) => r <= 3).length;
    if (lows >= 2) closePairs += 2;
  }

  const isPaired = maxRankCount >= 2;
  const isMonotone = maxSuit >= 3 && board.length === 3 || maxSuit >= 4;
  const isFlushPossible = maxSuit >= 3;
  const isTwoTone = !isMonotone && maxSuit === 2;
  const isRainbow = maxSuit === 1;

  // Dynamic vs Static score (0 = super dry/static, 100 = super wet/dynamic)
  let wetness = 15;
  if (isMonotone) wetness += 35;
  else if (isTwoTone) wetness += 18;
  wetness += Math.min(40, closePairs * 9);
  if (isPaired) wetness -= 18;
  if (highCard === 12 && uniqueRanks[1] <= 7) wetness -= 12; // A-low-low dry
  wetness = Math.max(5, Math.min(98, wetness));

  const tags = [];
  if (highCard >= 11) tags.push('高牌面 (A/K)');
  else if (highCard >= 8) tags.push('中高牌面 (Q/J/T)');
  else tags.push('中低牌面 (9以下)');

  if (isPaired) tags.push(maxRankCount >= 3 ? '公三条面' : '公对子面');
  if (isMonotone) tags.push(board.length === 3 ? '单色同花面' : '四张同花/成花面');
  else if (isFlushPossible && board.length > 3) tags.push('听花完成面');
  else if (isTwoTone) tags.push('双色听花面');
  else tags.push('彩虹面');

  if (closePairs >= 4) tags.push('高连接/强顺面');
  else if (closePairs >= 2) tags.push('中等连接');
  else tags.push('干燥孤立');

  let textureClass = '中等动态面';
  let principleHint = '范围与坚果分布相对均衡，需要结合位置与有效筹码深度灵活选择尺度和过牌频率。';
  if (wetness <= 32) {
    textureClass = '干燥静态面 (Dry / Static)';
    principleHint = '牌面极难在转河牌改变强弱排序。拥有范围优势的一方通常适合高频率、小尺度（25%~33%）下注施压，逼迫对手放弃大量无权益空气。';
  } else if (wetness >= 65) {
    textureClass = '湿润动态面 (Wet / Dynamic)';
    principleHint = '强听牌与两对/顺子密集，转河牌极易翻盘。进攻方应大幅降低无脑高频 C-bet，改用高比例过牌保护，下注时更偏向大尺度（66%~100%+）极化以保护权益并挤压听牌赔率。';
  }

  return {
    wetness,
    textureClass,
    tags,
    isPaired,
    isMonotone,
    isTwoTone,
    isRainbow,
    isFlushPossible,
    highCard,
    principleHint,
  };
}

// Compute structural bucket breakdown for a single player's range on a board
export function computeRangeBreakdown(weights, board, deadCards = []) {
  const allDead = [...board, ...deadCards];
  const combos = expandRangeToCombos(weights, allDead);
  const counts = {};
  for (const m of BUCKET_META) counts[m.id] = 0;

  let totalWeight = 0;
  let nutWeight = 0; // monster + two_pair + overpair (or sets+ on paired/wet)
  let strongPlusWeight = 0; // monster + two_pair + overpair + top_pair_good
  let drawWeight = 0;

  for (const combo of combos) {
    const cls = classifyHandOnBoard(combo.c1, combo.c2, board);
    counts[cls.bucket] = (counts[cls.bucket] || 0) + combo.weight;
    totalWeight += combo.weight;
    if (cls.bucket === 'monster' || cls.bucket === 'two_pair') {
      nutWeight += combo.weight;
    }
    if (cls.bucket === 'monster' || cls.bucket === 'two_pair' || cls.bucket === 'overpair' || cls.bucket === 'top_pair_good') {
      strongPlusWeight += combo.weight;
    }
    if (cls.drawType !== 'none') {
      drawWeight += combo.weight;
    }
  }

  const pcts = {};
  for (const m of BUCKET_META) {
    pcts[m.id] = totalWeight > 0 ? (counts[m.id] / totalWeight) * 100 : 0;
  }

  return {
    totalCombos: totalWeight,
    counts,
    pcts,
    nutShare: totalWeight > 0 ? (nutWeight / totalWeight) * 100 : 0,
    strongPlusShare: totalWeight > 0 ? (strongPlusWeight / totalWeight) * 100 : 0,
    drawShare: totalWeight > 0 ? (drawWeight / totalWeight) * 100 : 0,
    combos,
  };
}

// Deterministic seeded PRNG for reproducible fast Monte Carlo on Flop/Multiway
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Multiway (2 to 4 players) Range vs Range(s) Equity & Structural Analysis
// players: [{ id, name, range (Float32Array or string) }]
export function analyzeMultiwaySpot(players, boardInput, opts = {}) {
  const board = Array.isArray(boardInput) ? boardInput : parseCards(boardInput);
  const heroHand = opts.heroHand ? (Array.isArray(opts.heroHand) ? opts.heroHand : parseCards(opts.heroHand)) : null;
  const deadCards = heroHand || [];
  const samples = opts.samples || (board.length === 5 ? 1600 : 1800);

  const playerInfos = players.map((p, idx) => {
    const weights = typeof p.range === 'string' ? parseRange(p.range) : p.range;
    // Exclude hero's exact hand from villains if heroHand is provided and idx > 0
    const extraDead = heroHand && idx > 0 ? heroHand : [];
    const breakdown = computeRangeBreakdown(weights, board, extraDead);
    // Build cumulative weight distribution for O(log N) weighted sampling
    const cdf = new Float64Array(breakdown.combos.length);
    let acc = 0;
    for (let i = 0; i < breakdown.combos.length; i++) {
      acc += breakdown.combos[i].weight;
      cdf[i] = acc;
    }
    return {
      ...p,
      weights,
      breakdown,
      cdf,
      totalW: acc,
    };
  });

  // Remaining deck excluding board
  let boardMask = 0n;
  for (const c of board) boardMask |= 1n << BigInt(c);
  const deck = [];
  for (let c = 0; c < 52; c++) {
    if ((boardMask & (1n << BigInt(c))) === 0n) deck.push(c);
  }

  const nPlayers = playerInfos.length;
  const equitySums = new Float64Array(nPlayers);
  let validTrials = 0;

  // Seed based on board cards so results are deterministic & flicker-free
  let seed = 1337;
  for (const c of board) seed = seed * 53 + c + 1;
  const rng = mulberry32(seed);

  function sampleCombo(pInfo) {
    if (pInfo.totalW <= 0) return null;
    const r = rng() * pInfo.totalW;
    let lo = 0, hi = pInfo.cdf.length - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (pInfo.cdf[mid] < r) lo = mid + 1;
      else hi = mid;
    }
    return pInfo.breakdown.combos[lo];
  }

  const cardsNeeded = 5 - board.length;
  const scores = new Int32Array(nPlayers);
  const chosenCombos = new Array(nPlayers);
  const runout = new Int32Array(5);
  for (let i = 0; i < board.length; i++) runout[i] = board[i];

  let attempts = 0;
  const maxAttempts = samples * 4;
  while (validTrials < samples && attempts < maxAttempts) {
    attempts++;
    let usedMask = boardMask;
    let collision = false;

    for (let p = 0; p < nPlayers; p++) {
      const combo = sampleCombo(playerInfos[p]);
      if (!combo || (usedMask & combo.mask) !== 0n) {
        collision = true;
        break;
      }
      usedMask |= combo.mask;
      chosenCombos[p] = combo;
    }
    if (collision) continue;

    // Sample remaining runout cards
    for (let k = 0; k < cardsNeeded; k++) {
      let card;
      let tries = 0;
      do {
        card = deck[Math.floor(rng() * deck.length)];
        tries++;
      } while ((usedMask & (1n << BigInt(card))) !== 0n && tries < 60);
      usedMask |= 1n << BigInt(card);
      runout[board.length + k] = card;
    }

    // Evaluate all players
    let bestScore = -1;
    let winnersCount = 0;
    for (let p = 0; p < nPlayers; p++) {
      const cb = chosenCombos[p];
      const sc = evaluateCards([cb.c1, cb.c2, runout[0], runout[1], runout[2], runout[3], runout[4]]);
      scores[p] = sc;
      if (sc > bestScore) {
        bestScore = sc;
        winnersCount = 1;
      } else if (sc === bestScore) {
        winnersCount++;
      }
    }

    const share = 1 / winnersCount;
    for (let p = 0; p < nPlayers; p++) {
      if (scores[p] === bestScore) equitySums[p] += share;
    }
    validTrials++;
  }

  const results = playerInfos.map((p, idx) => ({
    id: p.id,
    name: p.name,
    equity: validTrials > 0 ? (equitySums[idx] / validTrials) * 100 : 100 / nPlayers,
    totalCombos: p.breakdown.totalCombos,
    nutShare: p.breakdown.nutShare,
    strongPlusShare: p.breakdown.strongPlusShare,
    drawShare: p.breakdown.drawShare,
    pcts: p.breakdown.pcts,
    counts: p.breakdown.counts,
  }));

  const texture = analyzeBoardTexture(board);

  // Compute Range Advantage & Nut Advantage (Player 0 vs average of Villains)
  const fairShare = 100 / nPlayers;
  const heroEq = results[0].equity;
  const maxVillainNut = Math.max(...results.slice(1).map((r) => r.nutShare));
  const heroNut = results[0].nutShare;

  const rangeAdv = heroEq - fairShare; // > +3% = Hero Range Adv, < -3% = Villain Range Adv
  const nutAdv = heroNut - maxVillainNut; // > +3% = Hero Nut Adv, < -3% = Villain Nut Adv

  // Optional Hero specific hand equity & blocker analysis
  let heroHandAnalysis = null;
  if (heroHand && heroHand.length === 2) {
    heroHandAnalysis = analyzeHeroHandAndBlockers(heroHand, playerInfos.slice(1), board);
  }

  return {
    board,
    texture,
    players: results,
    rangeAdv,
    nutAdv,
    heroHandAnalysis,
    validTrials,
  };
}

// Compute Hero's exact hand equity vs Villain range(s) + Blocker/Unblocker impact on Villain's value vs air!
export function analyzeHeroHandAndBlockers(heroHand, villainInfos, board) {
  const [h1, h2] = heroHand;
  const heroCls = classifyHandOnBoard(h1, h2, board);
  const heroMask = (1n << BigInt(h1)) | (1n << BigInt(h2));

  // Blocker impact against primary villain (Villain 0)
  const v0 = villainInfos[0];
  let unblockedVal = 0, blockedVal = 0;
  let unblockedMed = 0, blockedMed = 0;
  let unblockedAir = 0, blockedAir = 0;

  // Expand v0 WITHOUT excluding heroHand so we can compare before/after removal!
  const v0Full = expandRangeToCombos(v0.weights, board);
  for (const cb of v0Full) {
    const cls = classifyHandOnBoard(cb.c1, cb.c2, board);
    const isBlocked = (cb.mask & heroMask) !== 0n;
    const isVal = cls.bucket === 'monster' || cls.bucket === 'two_pair' || cls.bucket === 'overpair' || cls.bucket === 'top_pair_good';
    const isMed = cls.bucket === 'top_pair_weak' || cls.bucket === 'mid_pair' || cls.bucket === 'weak_made';

    if (isVal) {
      if (isBlocked) blockedVal += cb.weight;
      else unblockedVal += cb.weight;
    } else if (isMed) {
      if (isBlocked) blockedMed += cb.weight;
      else unblockedMed += cb.weight;
    } else {
      if (isBlocked) blockedAir += cb.weight;
      else unblockedAir += cb.weight;
    }
  }

  const totalVal = blockedVal + unblockedVal;
  const totalAir = blockedAir + unblockedAir;
  const valBlockedPct = totalVal > 0 ? (blockedVal / totalVal) * 100 : 0;
  const airBlockedPct = totalAir > 0 ? (blockedAir / totalAir) * 100 : 0;

  // Quick Hero hand equity vs villain(s)
  let boardMask = 0n;
  for (const c of board) boardMask |= 1n << BigInt(c);
  const deck = [];
  for (let c = 0; c < 52; c++) {
    if (((boardMask | heroMask) & (1n << BigInt(c))) === 0n) deck.push(c);
  }
  const rng = mulberry32(h1 * 101 + h2 * 37 + board.length * 13);
  const trials = 900;
  let eqSum = 0;
  let counted = 0;
  const cardsNeeded = 5 - board.length;
  const runout = new Int32Array(5);
  for (let i = 0; i < board.length; i++) runout[i] = board[i];

  for (let t = 0; t < trials; t++) {
    let used = boardMask | heroMask;
    let ok = true;
    const vCombos = [];
    for (const vi of villainInfos) {
      if (vi.breakdown.combos.length === 0) { ok = false; break; }
      const pick = vi.breakdown.combos[Math.floor(rng() * vi.breakdown.combos.length)];
      if ((used & pick.mask) !== 0n) { ok = false; break; }
      used |= pick.mask;
      vCombos.push(pick);
    }
    if (!ok) continue;

    for (let k = 0; k < cardsNeeded; k++) {
      let card;
      let tries = 0;
      do {
        card = deck[Math.floor(rng() * deck.length)];
        tries++;
      } while ((used & (1n << BigInt(card))) !== 0n && tries < 50);
      used |= 1n << BigInt(card);
      runout[board.length + k] = card;
    }

    const heroScore = evaluateCards([h1, h2, runout[0], runout[1], runout[2], runout[3], runout[4]]);
    let best = heroScore;
    let ties = 1;
    let heroBeat = false;
    for (const vc of vCombos) {
      const vs = evaluateCards([vc.c1, vc.c2, runout[0], runout[1], runout[2], runout[3], runout[4]]);
      if (vs > best) {
        heroBeat = true;
        break;
      } else if (vs === best) {
        ties++;
      }
    }
    if (!heroBeat) eqSum += 1 / ties;
    counted++;
  }

  let blockerVerdict = '阻断效应中性';
  if (valBlockedPct - airBlockedPct >= 4.5) {
    blockerVerdict = '优质正向阻断（大幅移除对手强价值组合，同时较少阻断对手弱牌/弃牌/诈唬范围）';
  } else if (airBlockedPct - valBlockedPct >= 4.5) {
    blockerVerdict = '反向负阻断（移除了过多对手弃牌/诈唬空气组合，反而提高对手手握强牌的相对概率）';
  }

  return {
    classification: heroCls,
    equity: counted > 0 ? (eqSum / counted) * 100 : 50,
    valBlockedPct,
    airBlockedPct,
    blockedValCombos: blockedVal,
    unblockedValCombos: unblockedVal,
    blockedAirCombos: blockedAir,
    unblockedAirCombos: unblockedAir,
    blockerVerdict,
  };
}
