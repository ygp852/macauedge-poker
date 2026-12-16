// High-speed exact 5/6/7-card Texas Hold'em hand evaluator & structural hand/draw classifier.

import { cardRank, cardSuit } from './cards.js';

// Straight bitmask lookup table for 13-bit rank mask (bit 0 = 2 .. bit 12 = A)
const STRAIGHT_HIGH = new Int8Array(8192);
(function initStraightTable() {
  STRAIGHT_HIGH.fill(-1);
  // Wheel: A-2-3-4-5 => bits 12,0,1,2,3 => 0b1000000001111 = 4111
  const wheelMask = (1 << 12) | 0b1111;
  for (let m = 0; m < 8192; m++) {
    let best = -1;
    for (let hi = 12; hi >= 4; hi--) {
      const pattern = 0b11111 << (hi - 4);
      if ((m & pattern) === pattern) {
        best = hi;
        break;
      }
    }
    if (best === -1 && (m & wheelMask) === wheelMask) {
      best = 3; // 5-high straight
    }
    STRAIGHT_HIGH[m] = best;
  }
})();

// Precompute top 5 bits score for any 13-bit mask with >= 5 bits
const TOP5_SCORE = new Int32Array(8192);
(function initTop5Table() {
  for (let m = 0; m < 8192; m++) {
    let score = 0;
    let found = 0;
    for (let r = 12; r >= 0 && found < 5; r--) {
      if (m & (1 << r)) {
        score = (score << 4) | r;
        found++;
      }
    }
    TOP5_SCORE[m] = score;
  }
})();

// Exact evaluator for 5, 6, or 7 cards.
// Returns sortable integer: (category << 20) | tiebreaker
// Categories: 8=SF, 7=Quads, 6=FH, 5=Flush, 4=Straight, 3=Trips, 2=TwoPair, 1=Pair, 0=HighCard
export function evaluateCards(cards) {
  const n = cards.length;
  let allRanks = 0;
  let s0 = 0, s1 = 0, s2 = 0, s3 = 0;
  let c0 = 0, c1 = 0, c2 = 0, c3 = 0;
  const rankCounts = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];

  for (let i = 0; i < n; i++) {
    const card = cards[i];
    const r = card >> 2;
    const s = card & 3;
    const bit = 1 << r;
    allRanks |= bit;
    rankCounts[r]++;
    if (s === 0) { s0 |= bit; c0++; }
    else if (s === 1) { s1 |= bit; c1++; }
    else if (s === 2) { s2 |= bit; c2++; }
    else { s3 |= bit; c3++; }
  }

  // 1. Check Flush / Straight Flush
  let flushMask = 0;
  if (c0 >= 5) flushMask = s0;
  else if (c1 >= 5) flushMask = s1;
  else if (c2 >= 5) flushMask = s2;
  else if (c3 >= 5) flushMask = s3;

  if (flushMask !== 0) {
    const sfHi = STRAIGHT_HIGH[flushMask];
    if (sfHi >= 0) {
      return (8 << 20) | sfHi;
    }
  }

  // 2. Gather rank multiplicities (descending order)
  let quad = -1;
  let trip1 = -1, trip2 = -1;
  let pair1 = -1, pair2 = -1;
  for (let r = 12; r >= 0; r--) {
    const cnt = rankCounts[r];
    if (cnt === 4) {
      quad = r;
    } else if (cnt === 3) {
      if (trip1 === -1) trip1 = r;
      else if (trip2 === -1) trip2 = r;
    } else if (cnt === 2) {
      if (pair1 === -1) pair1 = r;
      else if (pair2 === -1) pair2 = r;
    }
  }

  // 3. Quads
  if (quad >= 0) {
    let kicker = 0;
    for (let r = 12; r >= 0; r--) {
      if (r !== quad && rankCounts[r] > 0) {
        kicker = r;
        break;
      }
    }
    return (7 << 20) | (quad << 4) | kicker;
  }

  // 4. Full House
  if (trip1 >= 0 && (trip2 >= 0 || pair1 >= 0)) {
    const housePair = trip2 >= 0 ? trip2 : pair1;
    return (6 << 20) | (trip1 << 4) | housePair;
  }

  // 5. Flush
  if (flushMask !== 0) {
    return (5 << 20) | TOP5_SCORE[flushMask];
  }

  // 6. Straight
  const stHi = STRAIGHT_HIGH[allRanks];
  if (stHi >= 0) {
    return (4 << 20) | stHi;
  }

  // 7. Trips
  if (trip1 >= 0) {
    let k1 = -1, k2 = -1;
    for (let r = 12; r >= 0; r--) {
      if (r !== trip1 && rankCounts[r] > 0) {
        if (k1 === -1) k1 = r;
        else { k2 = r; break; }
      }
    }
    return (3 << 20) | (trip1 << 8) | (k1 << 4) | (k2 >= 0 ? k2 : 0);
  }

  // 8. Two Pair
  if (pair1 >= 0 && pair2 >= 0) {
    let kicker = 0;
    for (let r = 12; r >= 0; r--) {
      if (r !== pair1 && r !== pair2 && rankCounts[r] > 0) {
        kicker = r;
        break;
      }
    }
    return (2 << 20) | (pair1 << 8) | (pair2 << 4) | kicker;
  }

  // 9. One Pair
  if (pair1 >= 0) {
    let score = pair1;
    let found = 0;
    for (let r = 12; r >= 0 && found < 3; r--) {
      if (r !== pair1 && rankCounts[r] > 0) {
        score = (score << 4) | r;
        found++;
      }
    }
    return (1 << 20) | score;
  }

  // 10. High Card
  return TOP5_SCORE[allRanks];
}

// Fast specialized 7-card evaluator without array allocations
const _buf7 = new Int32Array(7);
export function evaluate7(c0, c1, c2, c3, c4, c5, c6) {
  _buf7[0] = c0; _buf7[1] = c1; _buf7[2] = c2;
  _buf7[3] = c3; _buf7[4] = c4; _buf7[5] = c5; _buf7[6] = c6;
  return evaluateCards(_buf7);
}

export function scoreCategory(score) {
  return score >> 20;
}

export const CATEGORY_NAMES_ZH = [
  '高牌',
  '一对',
  '两对',
  '三条',
  '顺子',
  '同花',
  '葫芦',
  '四条',
  '同花顺',
];

// Structural classification tailored for poker principles teaching (牌理结构分类)
// Returns { bucket, label, isNutted, isStrongMade, isMediumMade, isWeakMade, drawType, drawLabel }
export function classifyHandOnBoard(c1, c2, board) {
  const all = [c1, c2, ...board];
  const score = evaluateCards(all);
  const cat = scoreCategory(score);

  const r1 = cardRank(c1);
  const r2 = cardRank(c2);
  const s1 = cardSuit(c1);
  const s2 = cardSuit(c2);
  const hiHole = Math.max(r1, r2);
  const loHole = Math.min(r1, r2);
  const isPocket = r1 === r2;

  const boardRanks = board.map(cardRank).sort((a, b) => b - a);
  const topBoard = boardRanks[0];
  const secondBoard = boardRanks[1];
  const boardRankCounts = new Int8Array(13);
  const boardSuitCounts = new Int8Array(4);
  for (const bc of board) {
    boardRankCounts[cardRank(bc)]++;
    boardSuitCounts[cardSuit(bc)]++;
  }
  const boardPaired = boardRankCounts.some((x) => x >= 2);

  // Detect draws on flop/turn (board length 3 or 4)
  let drawType = 'none';
  let drawLabel = '';
  if (board.length === 3 || board.length === 4) {
    // Flush draw check
    let hasFD = false;
    let hasNutFD = false;
    for (let su = 0; su < 4; su++) {
      const holeMatch = (s1 === su ? 1 : 0) + (s2 === su ? 1 : 0);
      if (holeMatch > 0 && boardSuitCounts[su] + holeMatch === 4) {
        hasFD = true;
        // Check if holding Ace (or King if Ace on board) of that suit
        const aceOnBoard = board.some((bc) => cardSuit(bc) === su && cardRank(bc) === 12);
        const heroHasAce = (s1 === su && r1 === 12) || (s2 === su && r2 === 12);
        const heroHasKing = (s1 === su && r1 === 11) || (s2 === su && r2 === 11);
        if (heroHasAce || (aceOnBoard && heroHasKing)) hasNutFD = true;
      }
    }

    // Straight draw check (count how many distinct ranks out of 13 complete a straight that wasn't already made)
    let straightOutsRanks = 0;
    if (cat < 4) {
      let mask = 0;
      for (const c of all) mask |= 1 << cardRank(c);
      let boardMask = 0;
      for (const bc of board) boardMask |= 1 << cardRank(bc);
      for (let r = 0; r < 13; r++) {
        if (mask & (1 << r)) continue;
        if (STRAIGHT_HIGH[mask | (1 << r)] >= 0 && STRAIGHT_HIGH[boardMask | (1 << r)] < STRAIGHT_HIGH[mask | (1 << r)]) {
          straightOutsRanks++;
        }
      }
    }
    const hasOESD = straightOutsRanks >= 2;
    const hasGutshot = straightOutsRanks === 1;

    if (hasFD && (hasOESD || hasGutshot)) {
      drawType = 'combo';
      drawLabel = hasNutFD ? '坚果听花+顺听' : '强组合听牌';
    } else if (hasNutFD) {
      drawType = 'nfd';
      drawLabel = '坚果同花听牌';
    } else if (hasFD) {
      drawType = 'fd';
      drawLabel = '同花听牌';
    } else if (hasOESD) {
      drawType = 'oesd';
      drawLabel = '两头顺听牌';
    } else if (hasGutshot) {
      drawType = 'gs';
      drawLabel = '卡顺听牌';
    }
  }

  // Classify Made Hand Bucket
  if (cat >= 6) {
    return {
      bucket: 'monster',
      label: CATEGORY_NAMES_ZH[cat],
      tier: 6,
      drawType,
      drawLabel,
    };
  }
  if (cat === 5) {
    // Check if flush uses at least one hole card
    const flushSuit = [0, 1, 2, 3].find((su) => boardSuitCounts[su] + (s1 === su ? 1 : 0) + (s2 === su ? 1 : 0) >= 5);
    const usesHole = s1 === flushSuit || s2 === flushSuit;
    if (!usesHole) {
      return { bucket: 'air', label: '公牌同花(无提升)', tier: 0, drawType, drawLabel };
    }
    return { bucket: 'monster', label: '同花', tier: 6, drawType, drawLabel };
  }
  if (cat === 4) {
    return { bucket: 'monster', label: '顺子', tier: 5, drawType, drawLabel };
  }
  if (cat === 3) {
    const isSet = isPocket && boardRankCounts[r1] === 1;
    const usesHole = boardRankCounts[r1] === 2 || boardRankCounts[r2] === 2 || isSet;
    if (!usesHole) {
      return { bucket: 'weak_made', label: '公牌三条', tier: 1, drawType, drawLabel };
    }
    return {
      bucket: 'monster',
      label: isSet ? '暗三 (Set)' : '明三 (Trips)',
      tier: 5,
      drawType,
      drawLabel,
    };
  }
  if (cat === 2) {
    const holeHits = (boardRankCounts[r1] > 0 ? 1 : 0) + (r2 !== r1 && boardRankCounts[r2] > 0 ? 1 : 0);
    if (!boardPaired && holeHits === 2) {
      return { bucket: 'two_pair', label: '两对', tier: 4, drawType, drawLabel };
    }
    if (boardPaired) {
      // Pocket pair higher than board pair or hitting unpaired card
      if (isPocket && r1 > topBoard) {
        return { bucket: 'top_pair_good', label: '公对+超对', tier: 3, drawType, drawLabel };
      }
      if (holeHits >= 1 && (boardRankCounts[r1] === 1 || boardRankCounts[r2] === 1)) {
        const hitRank = boardRankCounts[r1] === 1 ? r1 : r2;
        if (hitRank === topBoard) {
          return { bucket: 'top_pair_good', label: '公对+顶对', tier: 3, drawType, drawLabel };
        }
        return { bucket: 'mid_pair', label: '公对+中/弱对', tier: 2, drawType, drawLabel };
      }
      if (isPocket) {
        return { bucket: 'mid_pair', label: '公对+口袋对', tier: 2, drawType, drawLabel };
      }
      return { bucket: 'weak_made', label: '公牌两对', tier: 1, drawType, drawLabel };
    }
    return { bucket: 'two_pair', label: '两对', tier: 4, drawType, drawLabel };
  }
  if (cat === 1) {
    if (boardPaired) {
      // Just board pair, high card kicker
      return {
        bucket: hiHole === 12 ? 'weak_made' : 'air',
        label: hiHole === 12 ? '公对+A高' : '仅公牌对子',
        tier: 0,
        drawType,
        drawLabel,
      };
    }
    if (isPocket) {
      if (r1 > topBoard) return { bucket: 'overpair', label: '超对 (Overpair)', tier: 4, drawType, drawLabel };
      if (r1 > secondBoard) return { bucket: 'mid_pair', label: '二高口袋对', tier: 2, drawType, drawLabel };
      return { bucket: 'weak_made', label: '小口袋对', tier: 1, drawType, drawLabel };
    }
    // Hit one card on board
    const hitR = boardRankCounts[r1] > 0 ? r1 : r2;
    const kicker = hitR === r1 ? r2 : r1;
    if (hitR === topBoard) {
      if (kicker >= 9) { // J+ kicker
        return { bucket: 'top_pair_good', label: '顶对好踢脚 (TPGK)', tier: 3, drawType, drawLabel };
      }
      return { bucket: 'top_pair_weak', label: '顶对弱踢脚 (TPWK)', tier: 2, drawType, drawLabel };
    }
    if (hitR === secondBoard) {
      return { bucket: 'mid_pair', label: '中对 (Middle Pair)', tier: 2, drawType, drawLabel };
    }
    return { bucket: 'weak_made', label: '底对/弱对', tier: 1, drawType, drawLabel };
  }

  // High Card
  if (drawType === 'combo' || drawType === 'nfd' || drawType === 'fd' || drawType === 'oesd') {
    return { bucket: 'strong_draw', label: drawLabel, tier: 1, drawType, drawLabel };
  }
  if (drawType === 'gs') {
    return { bucket: 'weak_draw', label: '卡顺/听牌', tier: 0, drawType, drawLabel };
  }
  if (hiHole > topBoard && loHole > topBoard) {
    return { bucket: 'air', label: '两张高牌 (Overcards)', tier: 0, drawType, drawLabel };
  }
  if (hiHole === 12) {
    return { bucket: 'air', label: 'A高空气', tier: 0, drawType, drawLabel };
  }
  return { bucket: 'air', label: '纯空气 (Air)', tier: 0, drawType, drawLabel };
}
