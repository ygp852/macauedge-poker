// Real Lightweight Postflop DCFR + True Node-Locking Exploitative Solver (River exact & Turn exact-equity).
// Runs directly in the browser in ~80-400ms with zero server/API cost.

import { expandRangeToCombos, gridIndexToLabel, handIdxToRowCol, parseCards, parseRange } from './cards.js';
import { classifyHandOnBoard, evaluate7, evaluateCards } from './evaluator.js';

// Prune huge ranges gently if combo count exceeds maxCombos so browser stays <300ms responsive
// while preserving exact hand-class representation.
function prepareCombos(rangeInput, board, maxCombos = 220) {
  const weights = typeof rangeInput === 'string' ? parseRange(rangeInput) : rangeInput;
  let combos = expandRangeToCombos(weights, board);
  if (combos.length <= maxCombos) return combos;

  // Deterministic stride sampling preserving all hand classes proportionally
  const byHand = new Map();
  for (const c of combos) {
    if (!byHand.has(c.handIdx)) byHand.set(c.handIdx, []);
    byHand.get(c.handIdx).push(c);
  }
  const ratio = maxCombos / combos.length;
  const out = [];
  for (const list of byHand.values()) {
    const keep = Math.max(1, Math.round(list.length * ratio));
    const scale = list.length / keep;
    for (let i = 0; i < keep; i++) {
      const idx = Math.floor((i * list.length) / keep);
      out.push({ ...list[idx], weight: list[idx].weight * scale });
    }
  }
  return out;
}

// Build exact OOP vs IP showdown equity matrix E[i * nIP + j] in [0, 1] and compat[i * nIP + j] in {0, 1}
// River (5 cards): exact 7-card comparison
// Turn (4 cards): exact average across all 44 valid river cards using precomputed score tables!
function buildPayoffMatrices(oopCombos, ipCombos, board) {
  const nO = oopCombos.length;
  const nI = ipCombos.length;
  const equity = new Float32Array(nO * nI);
  const compat = new Uint8Array(nO * nI);

  if (board.length === 5) {
    const oScores = new Int32Array(nO);
    const iScores = new Int32Array(nI);
    const [b0, b1, b2, b3, b4] = board;
    for (let i = 0; i < nO; i++) {
      oScores[i] = evaluate7(oopCombos[i].c1, oopCombos[i].c2, b0, b1, b2, b3, b4);
    }
    for (let j = 0; j < nI; j++) {
      iScores[j] = evaluate7(ipCombos[j].c1, ipCombos[j].c2, b0, b1, b2, b3, b4);
    }
    for (let i = 0; i < nO; i++) {
      const mO = oopCombos[i].mask;
      const sO = oScores[i];
      const rowOff = i * nI;
      for (let j = 0; j < nI; j++) {
        if ((mO & ipCombos[j].mask) !== 0n) continue;
        compat[rowOff + j] = 1;
        const sI = iScores[j];
        equity[rowOff + j] = sO > sI ? 1.0 : (sO < sI ? 0.0 : 0.5);
      }
    }
  } else if (board.length === 4) {
    // Turn exact equity over all remaining river cards
    let bMask = 0n;
    for (const c of board) bMask |= 1n << BigInt(c);
    const rivers = [];
    for (let c = 0; c < 52; c++) {
      if ((bMask & (1n << BigInt(c))) === 0n) rivers.push(c);
    }
    const nR = rivers.length; // 48
    const [b0, b1, b2, b3] = board;

    const oTable = new Int32Array(nO * nR);
    for (let i = 0; i < nO; i++) {
      const cb = oopCombos[i];
      const off = i * nR;
      for (let r = 0; r < nR; r++) {
        const rc = rivers[r];
        if (rc === cb.c1 || rc === cb.c2) oTable[off + r] = -1;
        else oTable[off + r] = evaluate7(cb.c1, cb.c2, b0, b1, b2, b3, rc);
      }
    }

    const iTable = new Int32Array(nI * nR);
    for (let j = 0; j < nI; j++) {
      const cb = ipCombos[j];
      const off = j * nR;
      for (let r = 0; r < nR; r++) {
        const rc = rivers[r];
        if (rc === cb.c1 || rc === cb.c2) iTable[off + r] = -1;
        else iTable[off + r] = evaluate7(cb.c1, cb.c2, b0, b1, b2, b3, rc);
      }
    }

    for (let i = 0; i < nO; i++) {
      const mO = oopCombos[i].mask;
      const oOff = i * nR;
      const rowOff = i * nI;
      for (let j = 0; j < nI; j++) {
        if ((mO & ipCombos[j].mask) !== 0n) continue;
        compat[rowOff + j] = 1;
        const iOff = j * nR;
        let wins = 0;
        let valid = 0;
        for (let r = 0; r < nR; r++) {
          const sO = oTable[oOff + r];
          if (sO < 0) continue;
          const sI = iTable[iOff + r];
          if (sI < 0) continue;
          valid++;
          if (sO > sI) wins += 1.0;
          else if (sO === sI) wins += 0.5;
        }
        equity[rowOff + j] = valid > 0 ? wins / valid : 0.5;
      }
    }
  } else {
    throw new Error('DCFR solver requires Turn (4 cards) or River (5 cards) board.');
  }

  // Also precompute baseline average equity of every combo vs opponent's initial range
  const oopBaseEq = new Float32Array(nO);
  for (let i = 0; i < nO; i++) {
    let wSum = 0, eSum = 0;
    const rowOff = i * nI;
    for (let j = 0; j < nI; j++) {
      if (!compat[rowOff + j]) continue;
      const w = ipCombos[j].weight;
      wSum += w;
      eSum += w * equity[rowOff + j];
    }
    oopBaseEq[i] = wSum > 0 ? eSum / wSum : 0.5;
  }

  const ipBaseEq = new Float32Array(nI);
  for (let j = 0; j < nI; j++) {
    let wSum = 0, eSum = 0;
    for (let i = 0; i < nO; i++) {
      if (!compat[i * nI + j]) continue;
      const w = oopCombos[i].weight;
      wSum += w;
      eSum += w * (1 - equity[i * nI + j]);
    }
    ipBaseEq[j] = wSum > 0 ? eSum / wSum : 0.5;
  }

  return { equity, compat, oopBaseEq, ipBaseEq };
}

// Build a clean, realistic game tree for the spot
// mode: 'ip_after_check' (OOP checked, IP acts first with Check / Bets, OOP Fold/Call/Raise, IP Fold/Call)
//    or 'oop_facing_bet' (Villain IP already bet `facingBet`, Hero OOP chooses Fold / Call / Raise, IP Fold/Call — wait, better:
//       even for 'oop_facing_bet', solving from IP's bet decision lets GTO find IP's real bet/bluff frequencies AND lets us node-lock IP's bluff frequency!)
//    or 'oop_first' (OOP chooses Check / Bet, IP responds)
function buildGameTree(pot, effStack, betFractions = [0.33, 0.75, 1.35], allowRaise = true, mode = 'ip_after_check') {
  const nodes = [];
  function addNode(node) {
    const id = nodes.length;
    node.id = id;
    nodes.push(node);
    return id;
  }

  // Deduplicate bet sizes capped at effStack
  const betAmts = [];
  for (const frac of betFractions) {
    const amt = Math.min(effStack, Math.max(1, Math.round(pot * frac * 10) / 10));
    if (!betAmts.some((x) => Math.abs(x - amt) < 0.5)) {
      betAmts.push(amt);
    }
  }
  betAmts.sort((a, b) => a - b);

  function fmtBetLabel(amt) {
    if (amt >= effStack - 0.5) return `All-in (${Math.round((amt / pot) * 100)}%)`;
    return `Bet ${Math.round((amt / pot) * 100)}%`;
  }

  function buildDefenseSubtree(defender, aggressor, currentPot, betAmt) {
    const foldId = addNode({
      type: 'terminal_fold',
      winner: aggressor,
      pot: currentPot,
      oopInvested: defender === 'OOP' ? 0 : betAmt,
      ipInvested: defender === 'IP' ? 0 : betAmt,
    });
    const callId = addNode({
      type: 'terminal_showdown',
      pot: currentPot + 2 * betAmt,
      oopInvested: betAmt,
      ipInvested: betAmt,
    });

    const actions = [
      { id: 'fold', label: 'Fold 弃牌', kind: 'fold', child: foldId },
      { id: 'call', label: 'Call 跟注', kind: 'call', child: callId },
    ];

    const canRaise = allowRaise && effStack > betAmt * 1.65;
    if (canRaise) {
      const raiseTo = Math.min(effStack, Math.round(betAmt * 2.6 * 10) / 10);
      const rFoldId = addNode({
        type: 'terminal_fold',
        winner: defender,
        pot: currentPot,
        oopInvested: defender === 'OOP' ? raiseTo : betAmt,
        ipInvested: defender === 'IP' ? raiseTo : betAmt,
      });
      const rCallId = addNode({
        type: 'terminal_showdown',
        pot: currentPot + 2 * raiseTo,
        oopInvested: raiseTo,
        ipInvested: raiseTo,
      });
      const aggrRespId = addNode({
        type: 'decision',
        player: aggressor,
        role: 'defense',
        facingBet: raiseTo - betAmt,
        pot: currentPot + betAmt + raiseTo,
        actions: [
          { id: 'fold', label: 'Fold 弃牌', kind: 'fold', child: rFoldId },
          { id: 'call', label: 'Call 跟注', kind: 'call', child: rCallId },
        ],
      });
      actions.push({
        id: 'raise',
        label: raiseTo >= effStack - 0.5 ? 'Raise All-in' : `Raise (${Math.round((raiseTo / pot) * 100)}%)`,
        kind: 'raise',
        amount: raiseTo,
        child: aggrRespId,
      });
    }

    return addNode({
      type: 'decision',
      player: defender,
      role: 'defense',
      facingBet: betAmt,
      pot: currentPot + betAmt,
      actions,
    });
  }

  if (mode === 'ip_after_check') {
    const checkDownId = addNode({
      type: 'terminal_showdown',
      pot,
      oopInvested: 0,
      ipInvested: 0,
    });
    const rootActions = [{ id: 'check', label: 'Check 过牌', kind: 'check', child: checkDownId }];
    for (const amt of betAmts) {
      const defId = buildDefenseSubtree('OOP', 'IP', pot, amt);
      rootActions.push({
        id: `bet_${Math.round((amt / pot) * 100)}`,
        label: fmtBetLabel(amt),
        kind: 'bet',
        amount: amt,
        frac: amt / pot,
        child: defId,
      });
    }
    const rootId = addNode({
      type: 'decision',
      player: 'IP',
      role: 'aggressor',
      pot,
      actions: rootActions,
    });
    return { nodes, rootId };
  }

  // mode === 'oop_first': OOP can Check or Bet; after OOP Check, IP can Check or Bet (2 sizes)
  const checkCheckId = addNode({
    type: 'terminal_showdown',
    pot,
    oopInvested: 0,
    ipInvested: 0,
  });
  const ipAfterCheckActions = [{ id: 'check', label: 'Check 过牌', kind: 'check', child: checkCheckId }];
  const ipBetFracs = betAmts.length > 2 ? [betAmts[0], betAmts[betAmts.length - 1]] : betAmts;
  for (const amt of ipBetFracs) {
    const defId = buildDefenseSubtree('OOP', 'IP', pot, amt);
    ipAfterCheckActions.push({
      id: `bet_${Math.round((amt / pot) * 100)}`,
      label: fmtBetLabel(amt),
      kind: 'bet',
      amount: amt,
      frac: amt / pot,
      child: defId,
    });
  }
  const ipAfterCheckId = addNode({
    type: 'decision',
    player: 'IP',
    role: 'aggressor',
    pot,
    actions: ipAfterCheckActions,
  });

  const oopRootActions = [{ id: 'check', label: 'Check 过牌', kind: 'check', child: ipAfterCheckId }];
  for (const amt of betAmts) {
    const defId = buildDefenseSubtree('IP', 'OOP', pot, amt);
    oopRootActions.push({
      id: `bet_${Math.round((amt / pot) * 100)}`,
      label: fmtBetLabel(amt),
      kind: 'bet',
      amount: amt,
      frac: amt / pot,
      child: defId,
    });
  }
  const rootId = addNode({
    type: 'decision',
    player: 'OOP',
    role: 'aggressor',
    pot,
    actions: oopRootActions,
  });
  return { nodes, rootId };
}

// Compute terminal EV vectors (from OOP and IP perspectives, measured relative to start-of-street pot!)
// Note: In a street starting with pot P, if OOP wins pot + 2*x after investing x, OOP's net payoff from start of street is +(P + x) or in total-pot terms:
// Standard poker EV convention: EV = share of final pot - chips invested on this street.
// So Fold => winner gets (P + oppInvested), loser gets (-myInvested). Notice EV_OOP + EV_IP = P (constant-sum = pot!).
function runDCFR(tree, oopCombos, ipCombos, matrices, opts = {}) {
  const { nodes, rootId } = tree;
  const nO = oopCombos.length;
  const nI = ipCombos.length;
  const { equity, compat } = matrices;
  const iterations = opts.iterations || 130;
  const lockedStrategies = opts.lockedStrategies || null; // Map(nodeId -> Float32Array(nHands * nActions))
  const updatePlayer = opts.updatePlayer || 'BOTH'; // 'BOTH' | 'OOP' | 'IP'
  const rakePct = opts.rakePct ?? 0;
  const rakeCapBB = opts.rakeCapBB ?? 0;

  function calcRake(matchedPot) {
    if (rakePct <= 0 || rakeCapBB <= 0) return 0;
    return Math.min(rakeCapBB, matchedPot * rakePct);
  }

  // Allocate regrets & cumulative strategy for each decision node
  const nodeState = nodes.map((node) => {
    if (node.type !== 'decision') return null;
    const nHands = node.player === 'OOP' ? nO : nI;
    const nA = node.actions.length;
    return {
      nHands,
      nA,
      regret: new Float32Array(nHands * nA),
      cumStrat: new Float32Array(nHands * nA),
      currStrat: new Float32Array(nHands * nA),
    };
  });

  function getStrategy(nodeId, out) {
    if (lockedStrategies && lockedStrategies.has(nodeId)) {
      out.set(lockedStrategies.get(nodeId));
      return;
    }
    const st = nodeState[nodeId];
    const { nHands, nA, regret } = st;
    for (let h = 0; h < nHands; h++) {
      const off = h * nA;
      let sumPos = 0;
      for (let a = 0; a < nA; a++) {
        const r = regret[off + a];
        if (r > 0) sumPos += r;
      }
      if (sumPos > 1e-9) {
        for (let a = 0; a < nA; a++) {
          const r = regret[off + a];
          out[off + a] = r > 0 ? r / sumPos : 0;
        }
      } else {
        const unif = 1 / nA;
        for (let a = 0; a < nA; a++) out[off + a] = unif;
      }
    }
  }

  // Recursive vectorized CFR evaluation returning EV for `traverser` ('OOP' or 'IP')
  // oopReach: Float32Array(nO), ipReach: Float32Array(nI)
  function evalNode(nodeId, oopReach, ipReach, iterWeight, isUpdatePass) {
    const node = nodes[nodeId];

    if (node.type === 'terminal_showdown') {
      const oopEv = new Float32Array(nO);
      const ipEv = new Float32Array(nI);
      const finalPot = node.pot;
      const netPot = Math.max(0, finalPot - calcRake(finalPot));
      const oInv = node.oopInvested;
      const iInv = node.ipInvested;

      for (let i = 0; i < nO; i++) {
        const rowOff = i * nI;
        const rO = oopReach[i];
        let sumO = 0;
        for (let j = 0; j < nI; j++) {
          if (!compat[rowOff + j]) continue;
          const rI = ipReach[j];
          const eqO = equity[rowOff + j];
          if (rI > 0) sumO += rI * (eqO * netPot - oInv);
          if (rO > 0) ipEv[j] += rO * ((1 - eqO) * netPot - iInv);
        }
        oopEv[i] = sumO;
      }
      return { oopEv, ipEv };
    }

    if (node.type === 'terminal_fold') {
      const oopEv = new Float32Array(nO);
      const ipEv = new Float32Array(nI);
      // In live Macau poker, uncalled bets are returned unraked; only matched pot is raked.
      const matchedPot = node.pot + 2 * Math.min(node.oopInvested, node.ipInvested);
      const rake = calcRake(matchedPot);
      // Winner gets original pot + opponent's chips invested - rake; loser gets -own chips invested
      const oPayoff = node.winner === 'OOP' ? (node.pot + node.ipInvested - rake) : (-node.oopInvested);
      const iPayoff = node.winner === 'IP' ? (node.pot + node.oopInvested - rake) : (-node.ipInvested);

      for (let i = 0; i < nO; i++) {
        const rowOff = i * nI;
        const rO = oopReach[i];
        let sumO = 0;
        for (let j = 0; j < nI; j++) {
          if (!compat[rowOff + j]) continue;
          const rI = ipReach[j];
          if (rI > 0) sumO += rI * oPayoff;
          if (rO > 0) ipEv[j] += rO * iPayoff;
        }
        oopEv[i] = sumO;
      }
      return { oopEv, ipEv };
    }

    // Decision node
    const st = nodeState[nodeId];
    const { nHands, nA, currStrat, regret, cumStrat } = st;
    getStrategy(nodeId, currStrat);

    const isOOP = node.player === 'OOP';
    const childOopEvs = new Array(nA);
    const childIpEvs = new Array(nA);

    for (let a = 0; a < nA; a++) {
      if (isOOP) {
        const nextOopReach = new Float32Array(nO);
        for (let i = 0; i < nO; i++) {
          nextOopReach[i] = oopReach[i] * currStrat[i * nA + a];
        }
        const res = evalNode(node.actions[a].child, nextOopReach, ipReach, iterWeight, isUpdatePass);
        childOopEvs[a] = res.oopEv;
        childIpEvs[a] = res.ipEv;
      } else {
        const nextIpReach = new Float32Array(nI);
        for (let j = 0; j < nI; j++) {
          nextIpReach[j] = ipReach[j] * currStrat[j * nA + a];
        }
        const res = evalNode(node.actions[a].child, oopReach, nextIpReach, iterWeight, isUpdatePass);
        childOopEvs[a] = res.oopEv;
        childIpEvs[a] = res.ipEv;
      }
    }

    const oopEv = new Float32Array(nO);
    const ipEv = new Float32Array(nI);

    if (isOOP) {
      for (let i = 0; i < nO; i++) {
        const off = i * nA;
        let nodeVal = 0;
        for (let a = 0; a < nA; a++) {
          nodeVal += currStrat[off + a] * childOopEvs[a][i];
        }
        oopEv[i] = nodeVal;
        if (isUpdatePass && (updatePlayer === 'BOTH' || updatePlayer === 'OOP') && !(lockedStrategies && lockedStrategies.has(nodeId))) {
          for (let a = 0; a < nA; a++) {
            regret[off + a] += childOopEvs[a][i] - nodeVal;
            cumStrat[off + a] += iterWeight * oopReach[i] * currStrat[off + a];
          }
        }
      }
      // IP EV is simply the sum over OOP's action branches (since OOP reach was already weighted by currStrat!)
      for (let a = 0; a < nA; a++) {
        const cIp = childIpEvs[a];
        for (let j = 0; j < nI; j++) ipEv[j] += cIp[j];
      }
    } else {
      for (let j = 0; j < nI; j++) {
        const off = j * nA;
        let nodeVal = 0;
        for (let a = 0; a < nA; a++) {
          nodeVal += currStrat[off + a] * childIpEvs[a][j];
        }
        ipEv[j] = nodeVal;
        if (isUpdatePass && (updatePlayer === 'BOTH' || updatePlayer === 'IP') && !(lockedStrategies && lockedStrategies.has(nodeId))) {
          for (let a = 0; a < nA; a++) {
            regret[off + a] += childIpEvs[a][j] - nodeVal;
            cumStrat[off + a] += iterWeight * ipReach[j] * currStrat[off + a];
          }
        }
      }
      for (let a = 0; a < nA; a++) {
        const cOop = childOopEvs[a];
        for (let i = 0; i < nO; i++) oopEv[i] += cOop[i];
      }
    }

    return { oopEv, ipEv };
  }

  // Initial reach = combo weights
  const initOopReach = new Float32Array(nO);
  for (let i = 0; i < nO; i++) initOopReach[i] = oopCombos[i].weight;
  const initIpReach = new Float32Array(nI);
  for (let j = 0; j < nI; j++) initIpReach[j] = ipCombos[j].weight;

  // DCFR loop (alpha = 1.5, beta = 0, gamma = 2)
  for (let t = 1; t <= iterations; t++) {
    const iterWeight = Math.pow(t / (t + 1), 2);
    evalNode(rootId, initOopReach, initIpReach, t * t, true);

    // Discount regrets (DCFR)
    const posMult = Math.pow(t, 1.5) / (Math.pow(t, 1.5) + 1);
    const negMult = 0.5;
    for (let id = 0; id < nodes.length; id++) {
      const st = nodeState[id];
      if (!st) continue;
      if (lockedStrategies && lockedStrategies.has(id)) continue;
      const reg = st.regret;
      for (let k = 0; k < reg.length; k++) {
        reg[k] *= reg[k] > 0 ? posMult : negMult;
      }
    }
    void iterWeight;
  }

  // Extract average strategies
  const avgStrategies = new Map();
  for (let id = 0; id < nodes.length; id++) {
    const st = nodeState[id];
    if (!st) continue;
    if (lockedStrategies && lockedStrategies.has(id)) {
      avgStrategies.set(id, new Float32Array(lockedStrategies.get(id)));
      continue;
    }
    const { nHands, nA, cumStrat } = st;
    const avg = new Float32Array(nHands * nA);
    for (let h = 0; h < nHands; h++) {
      const off = h * nA;
      let sum = 0;
      for (let a = 0; a < nA; a++) sum += cumStrat[off + a];
      if (sum > 1e-9) {
        for (let a = 0; a < nA; a++) avg[off + a] = cumStrat[off + a] / sum;
      } else {
        const u = 1 / nA;
        for (let a = 0; a < nA; a++) avg[off + a] = u;
      }
    }
    avgStrategies.set(id, avg);
  }

  return avgStrategies;
}

// Evaluate exact per-combo EVs and per-action EVs for a fixed strategy profile
function evaluateProfile(tree, strategies, oopCombos, ipCombos, matrices, rakeOpts = {}) {
  const { nodes, rootId } = tree;
  const nO = oopCombos.length;
  const nI = ipCombos.length;
  const { equity, compat } = matrices;
  const rakePct = rakeOpts.rakePct ?? 0;
  const rakeCapBB = rakeOpts.rakeCapBB ?? 0;
  const calcRake = (matchedPot) => (rakePct > 0 && rakeCapBB > 0 ? Math.min(rakeCapBB, matchedPot * rakePct) : 0);

  const nodeActionEvs = new Map(); // nodeId -> Array(nA) of Float32Array(nHands) (normalized by opp compatible reach!)
  const nodeReachOpp = new Map(); // nodeId -> Float32Array(nHands) total opponent compatible reach at that node

  function traverse(nodeId, oopReach, ipReach) {
    const node = nodes[nodeId];
    if (node.type === 'terminal_showdown') {
      const oopEv = new Float32Array(nO);
      const ipEv = new Float32Array(nI);
      const finalPot = node.pot;
      const netPot = Math.max(0, finalPot - calcRake(finalPot));
      const oInv = node.oopInvested;
      const iInv = node.ipInvested;
      for (let i = 0; i < nO; i++) {
        const rowOff = i * nI;
        const rO = oopReach[i];
        let sumO = 0;
        for (let j = 0; j < nI; j++) {
          if (!compat[rowOff + j]) continue;
          const rI = ipReach[j];
          const eqO = equity[rowOff + j];
          if (rI > 0) sumO += rI * (eqO * netPot - oInv);
          if (rO > 0) ipEv[j] += rO * ((1 - eqO) * netPot - iInv);
        }
        oopEv[i] = sumO;
      }
      return { oopEv, ipEv };
    }
    if (node.type === 'terminal_fold') {
      const oopEv = new Float32Array(nO);
      const ipEv = new Float32Array(nI);
      const matchedPot = node.pot + 2 * Math.min(node.oopInvested, node.ipInvested);
      const rake = calcRake(matchedPot);
      const oPayoff = node.winner === 'OOP' ? (node.pot + node.ipInvested - rake) : (-node.oopInvested);
      const iPayoff = node.winner === 'IP' ? (node.pot + node.oopInvested - rake) : (-node.ipInvested);
      for (let i = 0; i < nO; i++) {
        const rowOff = i * nI;
        const rO = oopReach[i];
        let sumO = 0;
        for (let j = 0; j < nI; j++) {
          if (!compat[rowOff + j]) continue;
          const rI = ipReach[j];
          if (rI > 0) sumO += rI * oPayoff;
          if (rO > 0) ipEv[j] += rO * iPayoff;
        }
        oopEv[i] = sumO;
      }
      return { oopEv, ipEv };
    }

    const strat = strategies.get(nodeId);
    const isOOP = node.player === 'OOP';
    const nA = node.actions.length;
    const nHands = isOOP ? nO : nI;

    // Compute total compatible opponent reach at this node for proper EV normalization
    const oppMass = new Float32Array(nHands);
    if (isOOP) {
      for (let i = 0; i < nO; i++) {
        const rowOff = i * nI;
        let m = 0;
        for (let j = 0; j < nI; j++) if (compat[rowOff + j]) m += ipReach[j];
        oppMass[i] = m;
      }
    } else {
      for (let j = 0; j < nI; j++) {
        let m = 0;
        for (let i = 0; i < nO; i++) if (compat[i * nI + j]) m += oopReach[i];
        oppMass[j] = m;
      }
    }
    nodeReachOpp.set(nodeId, oppMass);

    const actionEvs = new Array(nA);
    const oopEv = new Float32Array(nO);
    const ipEv = new Float32Array(nI);

    for (let a = 0; a < nA; a++) {
      if (isOOP) {
        const nextOop = new Float32Array(nO);
        for (let i = 0; i < nO; i++) nextOop[i] = oopReach[i] * strat[i * nA + a];
        const res = traverse(node.actions[a].child, nextOop, ipReach);
        const norm = new Float32Array(nO);
        for (let i = 0; i < nO; i++) {
          oopEv[i] += strat[i * nA + a] * res.oopEv[i];
          norm[i] = oppMass[i] > 1e-9 ? res.oopEv[i] / oppMass[i] : 0;
        }
        for (let j = 0; j < nI; j++) ipEv[j] += res.ipEv[j];
        actionEvs[a] = norm;
      } else {
        const nextIp = new Float32Array(nI);
        for (let j = 0; j < nI; j++) nextIp[j] = ipReach[j] * strat[j * nA + a];
        const res = traverse(node.actions[a].child, oopReach, nextIp);
        const norm = new Float32Array(nI);
        for (let j = 0; j < nI; j++) {
          ipEv[j] += strat[j * nA + a] * res.ipEv[j];
          norm[j] = oppMass[j] > 1e-9 ? res.ipEv[j] / oppMass[j] : 0;
        }
        for (let i = 0; i < nO; i++) oopEv[i] += res.oopEv[i];
        actionEvs[a] = norm;
      }
    }

    nodeActionEvs.set(nodeId, actionEvs);
    return { oopEv, ipEv };
  }

  const initOopReach = new Float32Array(nO);
  for (let i = 0; i < nO; i++) initOopReach[i] = oopCombos[i].weight;
  const initIpReach = new Float32Array(nI);
  for (let j = 0; j < nI; j++) initIpReach[j] = ipCombos[j].weight;

  const rootRes = traverse(rootId, initOopReach, initIpReach);

  // Compute total pair mass for overall Range EV
  let totalPairWeight = 0;
  let totalOopEv = 0;
  let totalIpEv = 0;
  for (let i = 0; i < nO; i++) {
    const rowOff = i * nI;
    for (let j = 0; j < nI; j++) {
      if (compat[rowOff + j]) totalPairWeight += initOopReach[i] * initIpReach[j];
    }
    totalOopEv += initOopReach[i] * rootRes.oopEv[i];
  }
  for (let j = 0; j < nI; j++) {
    totalIpEv += initIpReach[j] * rootRes.ipEv[j];
  }

  return {
    oopRangeEV: totalPairWeight > 0 ? totalOopEv / totalPairWeight : 0,
    ipRangeEV: totalPairWeight > 0 ? totalIpEv / totalPairWeight : 0,
    nodeActionEvs,
    nodeReachOpp,
  };
}

// Build Villain Node-Locked strategies from GTO baseline + semantic poker exploit biases!
// bluffShift: -1 (never bluffs) to +1 (over-bluffs massively)
// foldShift: -1 (calling station never folds made hands) to +1 (nit/fit-or-fold overfolds heavily)
function buildLockedVillainStrategies(tree, gtoStrategies, villainRole, matrices, bluffShift, foldShift) {
  const locked = new Map();
  const baseEq = villainRole === 'OOP' ? matrices.oopBaseEq : matrices.ipBaseEq;

  for (const node of tree.nodes) {
    if (node.type !== 'decision' || node.player !== villainRole) continue;
    const gto = gtoStrategies.get(node.id);
    const nA = node.actions.length;
    const nHands = baseEq.length;
    const mod = new Float32Array(gto.length);

    for (let h = 0; h < nHands; h++) {
      const off = h * nA;
      const eq = baseEq[h];
      for (let a = 0; a < nA; a++) mod[off + a] = gto[off + a];

      if (node.role === 'aggressor' && Math.abs(bluffShift) > 0.01) {
        // Check is index 0, bets are 1..nA-1
        const isBluffCandidate = eq < 0.36;
        const isThinValue = eq >= 0.48 && eq < 0.68;

        if (isBluffCandidate) {
          if (bluffShift < 0) {
            // Reduce bluff betting frequency by |bluffShift|, move to check
            const keepMult = Math.max(0.02, 1 + bluffShift);
            let shifted = 0;
            for (let a = 1; a < nA; a++) {
              const oldP = mod[off + a];
              const newP = oldP * keepMult;
              shifted += oldP - newP;
              mod[off + a] = newP;
            }
            mod[off + 0] += shifted;
          } else {
            // Increase bluff betting frequency (LAG over-bluffs missed hands!)
            const checkP = mod[off + 0];
            const addBluff = checkP * Math.min(0.85, bluffShift * 0.72);
            mod[off + 0] -= addBluff;
            // Put added bluffs into medium/big bet sizes
            const targetIdx = nA >= 3 ? nA - 1 : 1;
            mod[off + targetIdx] += addBluff;
          }
        } else if (isThinValue && bluffShift < -0.45) {
          // Very nitty players also check back medium thin-value slightly more
          const shift = mod[off + nA - 1] * 0.35;
          mod[off + nA - 1] -= shift;
          mod[off + 0] += shift;
        }
      }

      if (node.role === 'defense' && Math.abs(foldShift) > 0.01) {
        // Index 0 = fold, 1 = call, 2 (optional) = raise
        if (foldShift > 0) {
          // Over-folding: non-nutted hands fold much more
          if (eq < 0.78) {
            const nonFold = 1 - mod[off + 0];
            const extraFold = nonFold * Math.min(0.85, foldShift * (eq < 0.55 ? 1.15 : 0.65));
            if (nonFold > 1e-6) {
              const scale = (nonFold - extraFold) / nonFold;
              mod[off + 0] += extraFold;
              for (let a = 1; a < nA; a++) mod[off + a] *= scale;
            }
          }
        } else {
          // Calling station (under-folding): hands with any showdown value / bluff-catcher call much more!
          if (eq >= 0.16) {
            const foldP = mod[off + 0];
            const reducedFold = foldP * Math.min(0.92, Math.abs(foldShift) * (eq >= 0.35 ? 1.35 : 0.85));
            mod[off + 0] -= reducedFold;
            mod[off + 1] += reducedFold;
          }
        }

        // Also adjust bluff-raising frequency on defense if bluffShift < 0
        if (nA >= 3 && bluffShift < -0.2 && eq < 0.40) {
          const oldRaise = mod[off + 2];
          const keep = oldRaise * Math.max(0.05, 1 + bluffShift);
          mod[off + 2] = keep;
          mod[off + 0] += oldRaise - keep;
        }
      }

      // Normalize safely
      let s = 0;
      for (let a = 0; a < nA; a++) {
        mod[off + a] = Math.max(0, mod[off + a]);
        s += mod[off + a];
      }
      if (s > 1e-9) {
        for (let a = 0; a < nA; a++) mod[off + a] /= s;
      } else {
        mod[off + 0] = 1;
      }
    }

    locked.set(node.id, mod);
  }

  return locked;
}

// Aggregate a node's per-combo strategy & EVs into the 13x13 matrix + overall action frequencies
function summarizeNodeForHero(node, strat, actionEvs, combos, board) {
  const nA = node.actions.length;
  const grid = new Array(169).fill(null).map(() => ({
    weight: 0,
    probs: new Float32Array(nA),
    evs: new Float32Array(nA),
    combos: [],
  }));
  const totalFreq = new Float32Array(nA);
  let totalWeight = 0;

  for (let h = 0; h < combos.length; h++) {
    const cb = combos[h];
    const w = cb.weight;
    const off = h * nA;
    const cell = grid[cb.handIdx];
    cell.weight += w;
    totalWeight += w;

    const comboProbs = [];
    const comboEvs = [];
    for (let a = 0; a < nA; a++) {
      const p = strat[off + a];
      const ev = actionEvs ? actionEvs[a][h] : 0;
      cell.probs[a] += w * p;
      cell.evs[a] += w * ev;
      totalFreq[a] += w * p;
      comboProbs.push(p);
      comboEvs.push(ev);
    }

    cell.combos.push({
      label: cb.label,
      pretty: cb.pretty,
      c1: cb.c1,
      c2: cb.c2,
      bucket: classifyHandOnBoard(cb.c1, cb.c2, board).label,
      probs: comboProbs,
      evs: comboEvs,
    });
  }

  for (let i = 0; i < 169; i++) {
    const cell = grid[i];
    if (cell.weight > 0) {
      for (let a = 0; a < nA; a++) {
        cell.probs[a] /= cell.weight;
        cell.evs[a] /= cell.weight;
      }
    }
  }
  if (totalWeight > 0) {
    for (let a = 0; a < nA; a++) totalFreq[a] /= totalWeight;
  }

  return {
    nodeId: node.id,
    player: node.player,
    actions: node.actions.map((a) => ({ id: a.id, label: a.label, kind: a.kind, amount: a.amount })),
    totalFreq: Array.from(totalFreq),
    grid,
  };
}

// Main Public API: Solve GTO + Exploitative Node-Lock in one crisp call!
export function solveSpotWithExploit({
  board,
  oopRange,
  ipRange,
  pot = 20, // in BB
  effStack = 60, // in BB
  betFractions = [0.33, 0.75, 1.35],
  heroRole = 'IP', // 'IP' or 'OOP'
  mode = 'ip_after_check', // 'ip_after_check' | 'oop_first'
  focusNodeActionIdx = null, // e.g. if heroRole === 'OOP' and mode === 'ip_after_check', inspect OOP defense node after IP's bet index (default medium bet)
  bluffShift = 0, // Villain bluff deviation [-1, +1]
  foldShift = 0, // Villain fold deviation [-1, +1]
  rakePct = 0.05, // Macau 5% rake
  rakeCapBB = 5, // Macau 500 HKD = 5BB cap
  iterations = 130,
}) {
  const t0 = performance.now();
  const parsedBoard = Array.isArray(board) ? board : parseCards(board);
  const oopCombos = prepareCombos(oopRange, parsedBoard, 210);
  const ipCombos = prepareCombos(ipRange, parsedBoard, 210);

  if (oopCombos.length === 0 || ipCombos.length === 0) {
    throw new Error('OOP 或 IP 范围在该牌面上没有可用手牌组合，请检查范围设置。');
  }

  const matrices = buildPayoffMatrices(oopCombos, ipCombos, parsedBoard);
  const tree = buildGameTree(pot, effStack, betFractions, true, mode);
  const rakeOpts = { rakePct, rakeCapBB };

  // 1. Solve GTO Equilibrium
  const gtoStrategies = runDCFR(tree, oopCombos, ipCombos, matrices, {
    iterations,
    updatePlayer: 'BOTH',
    rakePct,
    rakeCapBB,
  });
  const gtoEval = evaluateProfile(tree, gtoStrategies, oopCombos, ipCombos, matrices, rakeOpts);

  // Determine the primary Hero decision node to display
  let focusNodeId = tree.rootId;
  let parentBetActionIdx = null;
  if (tree.nodes[tree.rootId].player !== heroRole) {
    // Pick the child defense node after Villain's medium bet (or specified index)
    const rootNode = tree.nodes[tree.rootId];
    const betActions = rootNode.actions
      .map((a, idx) => ({ a, idx }))
      .filter((x) => x.a.kind === 'bet');
    const chosenEntry =
      focusNodeActionIdx !== null && rootNode.actions[focusNodeActionIdx]
        ? { a: rootNode.actions[focusNodeActionIdx], idx: focusNodeActionIdx }
        : betActions[Math.min(1, betActions.length - 1)] || { a: rootNode.actions[1], idx: 1 };
    focusNodeId = chosenEntry.a.child;
    parentBetActionIdx = chosenEntry.idx;
  }

  const focusNode = tree.nodes[focusNodeId];
  const heroCombos = heroRole === 'OOP' ? oopCombos : ipCombos;
  const villainRole = heroRole === 'OOP' ? 'IP' : 'OOP';

  const gtoHeroSummary = summarizeNodeForHero(
    focusNode,
    gtoStrategies.get(focusNodeId),
    gtoEval.nodeActionEvs.get(focusNodeId),
    heroCombos,
    parsedBoard
  );

  // 2. Solve Exploitative Best-Response against Node-Locked Villain
  const hasExploit = Math.abs(bluffShift) > 0.01 || Math.abs(foldShift) > 0.01;
  let exploitHeroSummary = gtoHeroSummary;
  let gtoVsLockedEV = heroRole === 'OOP' ? gtoEval.oopRangeEV : gtoEval.ipRangeEV;
  let exploitVsLockedEV = gtoVsLockedEV;
  let flippedHands = [];
  let villainGtoFreq = null;
  let villainLockedFreq = null;

  // Also grab Villain's root/primary node summary for transparency
  const rootBetIdx = Math.min(2, tree.nodes[tree.rootId].actions.length - 1);
  const villainNode = tree.nodes[tree.rootId].player === villainRole
    ? tree.nodes[tree.rootId]
    : tree.nodes[tree.nodes[tree.rootId].actions[rootBetIdx].child];
  const villainCombos = villainRole === 'OOP' ? oopCombos : ipCombos;
  const villainBaseEq = villainRole === 'OOP' ? matrices.oopBaseEq : matrices.ipBaseEq;
  villainGtoFreq = summarizeNodeForHero(villainNode, gtoStrategies.get(villainNode.id), null, villainCombos, parsedBoard);

  // Helper to measure actual bluff share inside Villain's bet range for a specific bet action
  function measureBetComposition(node, strat, actionIdx) {
    if (!strat || node.role !== 'aggressor' || actionIdx == null) return null;
    const nA = node.actions.length;
    let totalBetW = 0, bluffW = 0, valueW = 0;
    for (let h = 0; h < villainCombos.length; h++) {
      const p = strat[h * nA + actionIdx];
      if (p <= 1e-4) continue;
      const w = villainCombos[h].weight * p;
      totalBetW += w;
      const eq = villainBaseEq[h];
      if (eq < 0.36) bluffW += w;
      else if (eq >= 0.55) valueW += w;
    }
    return {
      totalBetW,
      bluffPct: totalBetW > 1e-6 ? (bluffW / totalBetW) * 100 : 0,
      valuePct: totalBetW > 1e-6 ? (valueW / totalBetW) * 100 : 0,
    };
  }

  let lockedVillainMap = null;

  if (hasExploit) {
    const lockedVillain = buildLockedVillainStrategies(tree, gtoStrategies, villainRole, matrices, bluffShift, foldShift);
    lockedVillainMap = lockedVillain;

    // Evaluate Hero's GTO strategy vs the Locked Villain (baseline before Hero adjusts)
    const mixedProfile = new Map(gtoStrategies);
    for (const [nid, st] of lockedVillain.entries()) mixedProfile.set(nid, st);
    const gtoVsLockedEval = evaluateProfile(tree, mixedProfile, oopCombos, ipCombos, matrices, rakeOpts);
    gtoVsLockedEV = heroRole === 'OOP' ? gtoVsLockedEval.oopRangeEV : gtoVsLockedEval.ipRangeEV;

    // Now run locked DCFR updating ONLY Hero to find Hero's optimal exploitative adjustment!
    const exploitStrategies = runDCFR(tree, oopCombos, ipCombos, matrices, {
      iterations: Math.max(85, Math.round(iterations * 0.75)),
      lockedStrategies: lockedVillain,
      updatePlayer: heroRole,
      rakePct,
      rakeCapBB,
    });
    const exploitEval = evaluateProfile(tree, exploitStrategies, oopCombos, ipCombos, matrices, rakeOpts);
    exploitVsLockedEV = heroRole === 'OOP' ? exploitEval.oopRangeEV : exploitEval.ipRangeEV;

    exploitHeroSummary = summarizeNodeForHero(
      focusNode,
      exploitStrategies.get(focusNodeId),
      exploitEval.nodeActionEvs.get(focusNodeId),
      heroCombos,
      parsedBoard
    );

    villainLockedFreq = summarizeNodeForHero(villainNode, lockedVillain.get(villainNode.id), null, villainCombos, parsedBoard);

    // Find hands whose strategy flipped the most between GTO and Exploit!
    const nA = focusNode.actions.length;
    for (let i = 0; i < 169; i++) {
      const gCell = gtoHeroSummary.grid[i];
      const eCell = exploitHeroSummary.grid[i];
      if (gCell.weight < 0.01) continue;

      let l1Diff = 0;
      let gBestIdx = 0, eBestIdx = 0;
      for (let a = 0; a < nA; a++) {
        l1Diff += Math.abs(eCell.probs[a] - gCell.probs[a]);
        if (gCell.probs[a] > gCell.probs[gBestIdx]) gBestIdx = a;
        if (eCell.probs[a] > eCell.probs[eBestIdx]) eBestIdx = a;
      }

      // Compute hand-level EV gain from switching GTO -> Exploit against locked villain
      let gtoHandEv = 0, expHandEv = 0;
      for (let a = 0; a < nA; a++) {
        gtoHandEv += gCell.probs[a] * eCell.evs[a];
        expHandEv += eCell.probs[a] * eCell.evs[a];
      }
      const evGain = expHandEv - gtoHandEv;

      if (l1Diff >= 0.35 || evGain >= 0.15) {
        const [r, c] = handIdxToRowCol(i);
        flippedHands.push({
          hand: gridIndexToLabel(r, c),
          handIdx: i,
          bucket: eCell.combos[0]?.bucket || '',
          gtoAction: focusNode.actions[gBestIdx].label,
          gtoProb: gCell.probs[gBestIdx],
          exploitAction: focusNode.actions[eBestIdx].label,
          exploitProb: eCell.probs[eBestIdx],
          l1Diff,
          evGain,
        });
      }
    }
    flippedHands.sort((a, b) => b.evGain - a.evGain || b.l1Diff - a.l1Diff);
    flippedHands = flippedHands.slice(0, 10);
  }

  // Compute live Mathematical Proof Metrics for the focus node!
  const refBetAmt = focusNode.role === 'defense'
    ? (focusNode.facingBet || 0)
    : (tree.nodes[tree.rootId].actions[rootBetIdx]?.amount || pot * 0.75);
  const basePotBeforeBet = focusNode.role === 'defense' ? Math.max(1, focusNode.pot - refBetAmt) : pot;
  const finalPotIfCalled = basePotBeforeBet + 2 * refBetAmt;
  const rakeAtCallBB = rakePct > 0 && rakeCapBB > 0 ? Math.min(rakeCapBB, finalPotIfCalled * rakePct) : 0;
  const zeroRakePotOddsPct = (refBetAmt / finalPotIfCalled) * 100;
  const rakedPotOddsPct = (refBetAmt / Math.max(1, finalPotIfCalled - rakeAtCallBB)) * 100;
  const mdfPct = (basePotBeforeBet / (basePotBeforeBet + refBetAmt)) * 100;
  const alphaFoldThresholdPct = (refBetAmt / (basePotBeforeBet + refBetAmt)) * 100;

  let villainGtoBluffPct = null;
  let villainLockedBluffPct = null;
  if (focusNode.role === 'defense' && parentBetActionIdx !== null) {
    const gComp = measureBetComposition(tree.nodes[tree.rootId], gtoStrategies.get(tree.rootId), parentBetActionIdx);
    const lStrat = lockedVillainMap?.get(tree.rootId) || gtoStrategies.get(tree.rootId);
    const lComp = measureBetComposition(tree.nodes[tree.rootId], lStrat, parentBetActionIdx);
    villainGtoBluffPct = gComp ? gComp.bluffPct : null;
    villainLockedBluffPct = lComp ? lComp.bluffPct : null;
  }

  const villainGtoFoldPct = villainNode.role === 'defense' ? (villainGtoFreq.totalFreq[0] || 0) * 100 : null;
  const villainLockedFoldPct = villainNode.role === 'defense' ? ((villainLockedFreq || villainGtoFreq).totalFreq[0] || 0) * 100 : null;

  const mathProof = {
    rakePct,
    rakeCapBB,
    refBetAmt,
    basePotBeforeBet,
    finalPotIfCalled,
    rakeAtCallBB,
    zeroRakePotOddsPct,
    rakedPotOddsPct,
    mdfPct,
    alphaFoldThresholdPct,
    villainGtoBluffPct,
    villainLockedBluffPct,
    villainGtoFoldPct,
    villainLockedFoldPct,
    autoProfitBluff: villainLockedFoldPct !== null && villainLockedFoldPct > alphaFoldThresholdPct + 1.5,
  };

  const elapsedMs = Math.round(performance.now() - t0);

  return {
    elapsedMs,
    pot,
    effStack,
    spr: effStack / pot,
    board: parsedBoard,
    heroRole,
    villainRole,
    rakePct,
    rakeCapBB,
    mathProof,
    focusNode: {
      id: focusNode.id,
      player: focusNode.player,
      role: focusNode.role,
      facingBet: focusNode.facingBet || 0,
      pot: focusNode.pot,
    },
    gto: gtoHeroSummary,
    exploit: exploitHeroSummary,
    gtoRangeEV: heroRole === 'OOP' ? gtoEval.oopRangeEV : gtoEval.ipRangeEV,
    gtoVsLockedEV,
    exploitVsLockedEV,
    exploitEvGain: exploitVsLockedEV - gtoVsLockedEV,
    flippedHands,
    villainComparison: {
      nodeLabel: villainNode.role === 'aggressor' ? `对手 (${villainRole}) 进攻频率` : `对手 (${villainRole}) 防守频率`,
      gto: villainGtoFreq,
      locked: villainLockedFreq || villainGtoFreq,
    },
    comboCounts: { oop: oopCombos.length, ip: ipCombos.length },
  };
}
