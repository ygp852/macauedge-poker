// MacauEdge 50/100 — Permanent Automated Integrity & Consistency Gate
// Run via: node scripts/verify-all.mjs

import fs from 'fs';
import { BOARD_MASTERCLASSES } from '../js/data/boardMasterclasses.js';
import { getContextHandGuide } from '../js/data/handThresholds.js';
import { BB_POSTFLOP_BOARDS } from '../js/data/bbPostflopBoards.js';
import { BB_PREFLOP_SPOTS, BB_PREFLOP_QUIZ, buildPreflopMatrix } from '../js/data/bbPreflopSpots.js';
import { RIVER_SCENARIOS } from '../js/data/riverScenarios.js';
import { buildVillainFunnelBuckets, buildActionDistributions, runParallelUniverseSim } from '../js/engine/riverSim.js';
import { FLOP_ARCHETYPES_25, getFull1755Catalog, classifyFlopTo25, createShuffled1755Order, dealStrategicFlopByIndex } from '../js/engine/flopClassifier.js';
import { analyzeMultiwaySpot } from '../js/engine/rangeAnalyzer.js';
import { parseCards, formatCard, formatCardPretty } from '../js/engine/cards.js';
import { renderRichText, formatBoardPretty } from '../js/ui/components.js';

const errors = [];
function fail(msg) {
  errors.push(msg);
}

function parsePctMid(str) {
  const m = String(str).match(/(\d+)\s*%?\s*[–\-~]\s*(\d+)\s*%/);
  if (m) return (Number(m[1]) + Number(m[2])) / 2;
  const s = String(str).match(/(\d+)\s*%/);
  return s ? Number(s[1]) : 50;
}

// 1. Catalog & 3-page sync check
const cat = getFull1755Catalog();
if (cat.totalStrategic !== 1755 || cat.totalRaw !== 22100) {
  fail(`Catalog mismatch: ${cat.totalStrategic} / ${cat.totalRaw}`);
}
if (BOARD_MASTERCLASSES.length !== 25 || BB_POSTFLOP_BOARDS.length !== 25 || FLOP_ARCHETYPES_25.length !== 25) {
  fail('Board count != 25 across pages');
}
for (let i = 0; i < 25; i++) {
  const m = BOARD_MASTERCLASSES[i];
  const b = BB_POSTFLOP_BOARDS[i];
  const f = FLOP_ARCHETYPES_25[i];
  if (m.id !== b.boardId || m.id !== f.id || m.title !== b.title || m.title !== f.title || m.dayLabel !== b.dayLabel || m.dayLabel !== f.dayLabel) {
    fail(`3-page desync at idx ${i}: ${m.id}/${b.boardId}/${f.id}`);
  }
  // Verify taxonomy freqPct matches exact 22,100 catalog within 0.02%
  const actualPct = cat.byArchetype[m.id]?.pctOfAllFlops;
  if (Math.abs(actualPct - m.freqPct) > 0.02) {
    fail(`Freq mismatch ${m.id}: taxonomy=${m.freqPct}% vs actual=${actualPct.toFixed(2)}%`);
  }
}

// 2. All 24 Masterclasses x 6 contexts (144 spots) + turns + quiz + hand guides
const expectedCtxIds = ['utg_bb_srp', 'btn_bb_srp', 'co_btn_3bp', 'four_bet_pot', 'short_50bb', 'multiway_4way'];
const expectedCtxShorts = ['UTG vs BB', 'BTN vs BB', '3-Bet 底池', '4-Bet 底池', '50BB 短筹', '多人池'];

for (const mc of BOARD_MASTERCLASSES) {
  const flopCards = parseCards(mc.flop).map(formatCard);
  const flopSet = new Set(flopCards);
  const flopPrettySet = new Set(parseCards(mc.flop).map(formatCardPretty));
  const flopPrettyStr = formatBoardPretty(mc.flop);
  const isRainbow = new Set([mc.flop[1], mc.flop[3], mc.flop[5]]).size === 3;

  if (JSON.stringify(mc.contexts.map((c) => c.id)) !== JSON.stringify(expectedCtxIds)) {
    fail(`${mc.id}: context IDs mismatch`);
  }
  if (JSON.stringify(mc.contexts.map((c) => c.short)) !== JSON.stringify(expectedCtxShorts)) {
    fail(`${mc.id}: context shorts mismatch`);
  }

  const utgMid = parsePctMid(mc.contexts[0].cbetFreq);
  const btnMid = parsePctMid(mc.contexts[1].cbetFreq);

  for (const ctx of mc.contexts) {
    if (ctx.id === 'btn_bb_srp' && ctx.effStackBB !== 146) {
      fail(`${mc.id}/btn_bb_srp: effStackBB=${ctx.effStackBB} (expected 146)`);
    }
    if (ctx.id === 'multiway_4way' && ctx.players.length !== 4) {
      fail(`${mc.id}/multiway_4way: players.length=${ctx.players.length}`);
    }
    const res = analyzeMultiwaySpot(ctx.players, mc.flop, { samples: 120 });
    if (res.validTrials < 50) fail(`${mc.id}/${ctx.id}: low MC trials`);

    const g = getContextHandGuide(mc, ctx);
    if (!g) { fail(`${mc.id}/${ctx.id}: missing hand guide`); continue; }
    const allTxt = Object.values(g).join(' | ').replace(/\d+(?:\.\d+)?\s*BB/g, 'NUM_BLINDS');

    if (ctx.id === 'btn_bb_srp') {
      if (btnMid > utgMid + 2 && (!g.ipThreshold.includes('高于 UTG') || g.ipThreshold.includes('过牌池扩大'))) {
        fail(`${mc.id}/btn_bb_srp: BTN > UTG direction mismatch`);
      }
      if (btnMid < utgMid - 2 && !g.ipThreshold.includes('比 UTG 回落')) {
        fail(`${mc.id}/btn_bb_srp: BTN < UTG direction mismatch`);
      }
    }
    if (ctx.id === 'co_btn_3bp' && /\b(UTG|BB)\b/.test(allTxt)) fail(`${mc.id}/co_btn_3bp: UTG/BB role leak`);
    if (['four_bet_pot', 'short_50bb', 'multiway_4way'].includes(ctx.id) && /\b(UTG|BTN|BB|CO)\b/.test(allTxt)) {
      fail(`${mc.id}/${ctx.id}: role leak`);
    }

    for (const [k, v] of Object.entries(g)) {
      const html = renderRichText(v);
      if (html.includes('**') || html.includes('`')) fail(`MD leak ${mc.id}/${ctx.id}.${k}`);
      if (isRainbow && /同花听牌|小听花|坚果听花|顺花双抽/.test(v)) fail(`Rainbow flush leak ${mc.id}/${ctx.id}.${k}`);
      const stripped = v.replaceAll(flopPrettyStr, '');
      for (const m of stripped.matchAll(/([AKQJT98765432][♠♥♦♣])/g)) {
        if (flopPrettySet.has(m[1]) && !v.includes(m[1] + ' 在牌面') && !v.includes('无 ' + m[1] + ' 阻断')) {
          fail(`Guide suit collision ${mc.id}/${ctx.id}.${k}: ${m[1]}`);
        }
      }
    }
  }

  const turnCardSet = new Set();
  const flopSuits = [mc.flop[1], mc.flop[3], mc.flop[5]];
  const twoToneSuit = flopSuits.find((s, i) => flopSuits.indexOf(s) !== i) || null;
  let offsuitAOver = false;
  let offsuitKOver = false;
  for (const t of mc.turnRunouts) {
    const b4 = parseCards(t.board4).map(formatCard);
    const tc = parseCards(t.card).map(formatCard);
    if (b4.length !== 4 || new Set(b4).size !== 4 || b4[3] !== tc[0] || flopSet.has(tc[0])) {
      fail(`Turn collision ${mc.id}/${t.id}`);
    }
    if (turnCardSet.has(tc[0])) fail(`Duplicate turn card ${mc.id}/${t.id}`);
    turnCardSet.add(tc[0]);
    const tr = analyzeMultiwaySpot(
      [{ id: 'oop', name: 'OOP', range: t.oopRange }, { id: 'ip', name: 'IP', range: t.ipRange }],
      t.board4,
      { samples: 120 },
    );
    if (tr.validTrials < 30) fail(`Turn MC low trials ${mc.id}/${t.id}: ${tr.validTrials}`);
    const tAll = [t.tag, t.title, t.impact, t.ipPlan, t.oopPlan, t.macauTip].join(' ');
    if (/沙盒|刚聊过|我们聊|截图/.test(tAll)) fail(`Dead/conversational leak ${mc.id}/${t.id}`);
    if (!/[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/u.test(t.tag || '')) fail(`Turn tag missing emoji ${mc.id}/${t.id}`);
    if ((t.tag || '').length > 34) fail(`Turn tag too long (${t.tag.length} chars) ${mc.id}/${t.id}`);
    const b4Pretty = parseCards(t.board4).map(formatCardPretty);
    const b4PrettySet = new Set(b4Pretty);
    const strippedTurn = tAll
      .replaceAll(b4Pretty.join(''), '')
      .replaceAll(flopPrettyStr, '')
      .replaceAll(t.board4, '')
      .replaceAll(mc.flop, '');
    for (const m of strippedTurn.matchAll(/(?:最后\s*1\s*张|唯一(?:一张)?)\s*\*?\*?([AKQJT98765432][♠♥♦♣])/g)) {
      if (b4PrettySet.has(m[1])) fail(`Impossible last/only card ${m[1]} on board ${b4Pretty.join('')} in ${mc.id}/${t.id}`);
    }
    for (const m of strippedTurn.matchAll(/([AKQJT98765432][♠♥♦♣])x/g)) {
      if (b4PrettySet.has(m[1])) fail(`Turn card+x suit collision ${m[0]} on ${mc.id}/${t.id}`);
    }
    const ipEq = tr.players[1].equity;
    if (ipEq < 42 && /大超对.*(猛榨|横推|大步领先|重注收割|稳如泰山)/.test(t.title + t.impact)) {
      fail(`Turn equity-vs-text contradiction ${mc.id}/${t.id}: IP=${ipEq.toFixed(1)}%`);
    }
    const isFlushCompleting = twoToneSuit && t.card[1] === twoToneSuit;
    const flopHasA = mc.flop.includes('A');
    const flopHasK = mc.flop.includes('K');
    const flopHasQ = mc.flop.includes('Q');
    const flopHasJ = mc.flop.includes('J');
    const flopHas54 = mc.flop.includes('5') && mc.flop.includes('4');
    if (!isFlushCompleting && !flopHasA && !flopHasK && !flopHasQ && !flopHas54 && !(flopHasJ && t.card[0] === 'K' && mc.flop.includes('T'))) {
      if (t.card[0] === 'A') offsuitAOver = true;
      if (t.card[0] === 'K') offsuitKOver = true;
    }
  }
  if (offsuitAOver && offsuitKOver) {
    fail(`Redundant offsuit A+K overcard turns on ${mc.id}`);
  }

  // Paired-turn completeness gate:
  // - All 20 unpaired flops must cover Top + Mid + Bottom paired turns
  // - All 4 paired flops (drawer 2) must cover Trips-on-Board + Double-Paired turns
  // - Trips flop (1-1 flop_jjj) must cover Quads turn + >=4 kicker turns
  const fRanks = [mc.flop[0], mc.flop[2], mc.flop[4]];
  const fRankCounts = {};
  for (const r of fRanks) fRankCounts[r] = (fRankCounts[r] || 0) + 1;
  const turnRanks = new Set(mc.turnRunouts.map((t) => t.card[0]));
  if (Object.keys(fRankCounts).length === 3) {
    for (const [label, rank] of [['top', fRanks[0]], ['mid', fRanks[1]], ['bottom', fRanks[2]]]) {
      if (!turnRanks.has(rank)) {
        fail(`Missing ${label} paired turn (${rank}) on unpaired board ${mc.id}`);
      }
    }
    if (mc.turnRunouts.length < 6) {
      fail(`Unpaired board ${mc.id} has only ${mc.turnRunouts.length} turns (expected >= 6)`);
    }
  } else if (Object.keys(fRankCounts).length === 2) {
    const pairRank = Object.keys(fRankCounts).find((r) => fRankCounts[r] === 2);
    const singleRank = Object.keys(fRankCounts).find((r) => fRankCounts[r] === 1);
    if (!turnRanks.has(pairRank)) fail(`Missing trips-on-board turn (${pairRank}) on paired board ${mc.id}`);
    if (!turnRanks.has(singleRank)) fail(`Missing double-paired turn (${singleRank}) on paired board ${mc.id}`);
    if (mc.turnRunouts.length < 6) {
      fail(`Paired board ${mc.id} has only ${mc.turnRunouts.length} turns (expected >= 6)`);
    }
  } else {
    if (!turnRanks.has(fRanks[0])) fail(`Missing quads turn (${fRanks[0]}) on trips board ${mc.id}`);
    if (mc.turnRunouts.length < 5) fail(`Trips board ${mc.id} has only ${mc.turnRunouts.length} turns (expected >= 5)`);
  }

  for (let qi = 0; qi < mc.quiz.length; qi++) {
    const q = mc.quiz[qi];
    if (q.options.filter((o) => o.correct).length !== 1) fail(`Quiz correct count ${mc.id} Q${qi + 1}`);
    if (q.cards) {
      const bc = parseCards(q.board || mc.flop).map(formatCard);
      const hc = parseCards(q.cards).map(formatCard);
      if (new Set([...bc, ...hc]).size !== bc.length + hc.length) fail(`Quiz collision ${mc.id} Q${qi + 1}`);
    }
  }
}

// 3. BB Postflop Boards (splits, collisions, donk wording)
for (const bb of BB_POSTFLOP_BOARDS) {
  const fSet = new Set(parseCards(bb.flop).map(formatCard));
  const bPretty = parseCards(bb.flop).map(formatCardPretty);
  const bPrettySet = new Set(bPretty);
  const bPrettyStr = bPretty.join('');

  for (const [cid, c] of Object.entries(bb.contexts)) {
    const sum = Object.values(c.actionSplit).reduce((s, v) => s + v, 0);
    if (sum !== 100) fail(`BB split != 100: ${bb.boardId}/${cid}`);

    const fields = [c.why, c.xrBluffs || '', c.donkRule || '', c.keyHands || '', c.pitfall];
    for (const txt of fields) {
      const html = renderRichText(txt);
      if (html.includes('**') || html.includes('`')) fail(`BB MD leak ${bb.boardId}/${cid}`);
      const stripped = txt.replaceAll(bb.flop, '').replaceAll(bPrettyStr, '');
      for (const m of stripped.matchAll(/\b([AKQJT98765432][shdc])([AKQJT98765432][shdc])\b/g)) {
        if (fSet.has(m[1]) || fSet.has(m[2])) fail(`BB ASCII collision ${bb.boardId}/${cid}: ${m[0]}`);
      }
      for (const m of stripped.matchAll(/([AKQJT98765432][♠♥♦♣])([AKQJT98765432][♠♥♦♣shdc])/g)) {
        const c1 = m[1];
        const c2 = m[2].replace('s', '♠').replace('h', '♥').replace('d', '♦').replace('c', '♣');
        if (bPrettySet.has(c1) || bPrettySet.has(c2)) fail(`BB pretty collision ${bb.boardId}/${cid}: ${m[0]}`);
      }
    }
  }
  for (let qi = 0; qi < bb.quiz.length; qi++) {
    const q = bb.quiz[qi];
    if (q.correct < 0 || q.correct >= q.options.length) fail(`BB quiz idx ${bb.boardId} Q${qi + 1}`);
    if (q.hand) {
      const bc = parseCards(bb.flop).map(formatCard);
      const hc = parseCards(q.hand).map(formatCard);
      if (new Set([...bc, ...hc]).size !== bc.length + hc.length) fail(`BB quiz collision ${bb.boardId} Q${qi + 1}`);
    }
  }
}

// 4. BB Preflop Matrices & Quiz
for (const s of BB_PREFLOP_SPOTS) {
  const m = buildPreflopMatrix(s);
  if (m.cells.length !== 169) fail(`Preflop cells != 169: ${s.id}`);
}
for (const q of BB_PREFLOP_QUIZ) {
  if (q.correct < 0 || q.correct >= q.options.length) fail(`Preflop quiz idx: ${q.id}`);
}

// 5. River Lab 12 Scenarios x all variants (using real defaultOn funnels!)
const riverBestBySpot = {};
for (const r of RIVER_SCENARIOS) {
  const fVals = Object.fromEntries((r.funnels || []).map((fn) => [fn.id, Boolean(fn.defaultOn)]));
  for (const v of r.heroVariants || []) {
    const fRes = buildVillainFunnelBuckets(r, fVals, v.cards);
    const acts = buildActionDistributions(r, fRes, fVals, true);
    const sim = runParallelUniverseSim(acts, 1000, 12345);
    if (!fRes || fRes.totalCombos <= 0 || !sim?.results?.length) fail(`River sim failed: ${r.id}/${v.cards}`);
    const byId = Object.fromEntries(sim.results.map((x) => [x.id, x.exactEvBB]));
    riverBestBySpot[`${r.id}:${v.cards}`] = { bestId: sim.bestId, byId };
  }
}
// Key teaching-direction sanity checks (prevents title vs math contradictions!)
if (riverBestBySpot['rv-1:Kh Qc']?.bestId !== 'fold' || riverBestBySpot['rv-1:Kd Qs']?.bestId !== 'call') {
  fail('River rv-1 blocker flip broken');
}
if (riverBestBySpot['rv-3:Kd Kc']?.bestId !== 'fold' || riverBestBySpot['rv-3:9s 9c']?.bestId !== 'call') {
  fail('River rv-3 KK fold vs 99 call broken');
}
if (riverBestBySpot['rv-8:Qd Js']?.bestId !== 'bet_35' || riverBestBySpot['rv-8:Qs Td']?.bestId === 'bet_75') {
  fail('River rv-8 thin value sizing order broken');
}
if (riverBestBySpot['rv-11:Ah 9c']?.bestId === 'give_up' || riverBestBySpot['rv-11:As 9c']?.bestId !== 'give_up') {
  fail('River rv-11 Ah vs As blocker flip broken');
}
if (riverBestBySpot['rv-12:Th 8h']?.bestId !== 'bluff_150' || riverBestBySpot['rv-12:8h 6h']?.bestId !== 'give_up') {
  fail(`River rv-12 T8 jam vs 86 check broken: ${JSON.stringify([riverBestBySpot['rv-12:Th 8h'], riverBestBySpot['rv-12:8h 6h']])}`);
}

// 6. Parser, 25-class routing & renderRichText beautifier tests
if (renderRichText('**66%** `876tt` AsQs Ks9h4d <script>') !== '<strong>66%</strong> <code class="inline-code">876tt</code> A♠Q♠ K♠9♥4♦ &lt;script&gt;') {
  fail('renderRichText formatting/XSS check failed');
}
if (classifyFlopTo25('10s 9h 4d').archetype.id !== 'flop_k94r') fail('classify 10s 9h 4d failed');
if (classifyFlopTo25('K♠9♥4♦').archetype.id !== 'flop_k94r') fail('classify K♠9♥4♦ failed');
if (classifyFlopTo25('AsQh5s').archetype.id !== 'flop_aq5tt') fail('classify AsQh5s -> flop_aq5tt failed');
if (classifyFlopTo25('9s5s2d').archetype.id !== 'flop_952tt') fail('classify 9s5s2d -> flop_952tt failed');
if (classifyFlopTo25('QsJd8s').archetype.id !== 'flop_j97tt') fail('classify QsJd8s -> 4-8 flop_j97tt (straight-first!) failed');
if (classifyFlopTo25('JsTd9s').archetype.id !== 'flop_j97tt') fail('classify JsTd9s -> 4-8 flop_j97tt (straight-first!) failed');
if (classifyFlopTo25('KsQd9s').archetype.id !== 'flop_j97tt') fail('classify KsQd9s -> 4-8 flop_j97tt (straight-first!) failed');
if (classifyFlopTo25('QsJd4s').archetype.id !== 'flop_qj4tt') fail('classify QsJd4s -> 4-6 flop_qj4tt (no-straight) failed');
if (classifyFlopTo25('KdTd6c').archetype.id !== 'flop_kt6tt') fail('classify KdTd6c -> 4-5 flop_kt6tt (no-straight) failed');
if (classifyFlopTo25('KhKdJh').archetype.id !== 'flop_qq5r') fail('classify KhKdJh -> pure-digit 2-1 flop_qq5r failed');
if (!classifyFlopTo25('KhKdJh').pairedFlushNote) fail('KhKdJh missing pairedFlushNote');
if (classifyFlopTo25('QcQd5s').pairedFlushNote) fail('QcQd5s rainbow should not have pairedFlushNote');
if (classifyFlopTo25('AsTsTd').archetype.id !== 'flop_a88r') fail('classify AsTsTd -> 2-4 flop_a88r failed');

// Verify 1,755 full-marathon shuffle bijection & strategic deal by index
const order1755 = createShuffled1755Order();
if (order1755.length !== 1755 || new Set(order1755).size !== 1755) {
  fail(`createShuffled1755Order invalid: len=${order1755.length}, unique=${new Set(order1755).size}`);
}
const sampleDeal0 = dealStrategicFlopByIndex(order1755[0]);
const sampleDealLast = dealStrategicFlopByIndex(order1755[1754]);
if (!sampleDeal0?.archetype?.id || !sampleDealLast?.archetype?.id || sampleDeal0.strategicIdx !== order1755[0]) {
  fail('dealStrategicFlopByIndex failed');
}

// Check every example flop inside each board's familyName classifies back to that exact archetype!
for (const b of BOARD_MASTERCLASSES) {
  const examples = [...(b.familyName || '').matchAll(/\b([AKQJT2-9]{3})(r|tt|sss)\b/g)];
  for (const m of examples) {
    const [, ranks, suitType] = m;
    let cards;
    if (ranks[0] === ranks[1]) {
      cards = suitType === 'r' ? [ranks[0] + 's', ranks[1] + 'h', ranks[2] + 'd'] : [ranks[0] + 's', ranks[1] + 'h', ranks[2] + 'h'];
    } else if (ranks[1] === ranks[2]) {
      cards = suitType === 'r' ? [ranks[0] + 's', ranks[1] + 'h', ranks[2] + 'd'] : [ranks[0] + 'h', ranks[1] + 's', ranks[2] + 'h'];
    } else {
      const suits = suitType === 'r' ? ['s', 'h', 'd'] : suitType === 'tt' ? ['s', 's', 'd'] : ['s', 's', 's'];
      cards = [ranks[0] + suits[0], ranks[1] + suits[1], ranks[2] + suits[2]];
    }
    const res = classifyFlopTo25(cards.join(''));
    if (res.archetype.id !== b.id) {
      fail(`familyName example mismatch on ${b.dayLabel} ${b.id}: ${m[0]} classifies to ${res.archetype.dayLabel} ${res.archetype.id}`);
    }
  }
}

// Structural poker-theory guardrails on Hand Guides (zero impossible sets/draws on Trips & Paired boards!)
for (const b of BOARD_MASTERCLASSES) {
  const isTrips = b.id === 'flop_jjj';
  const isPaired = b.drawer === 2;
  const isRainbow = new Set([b.flop[1], b.flop[3], b.flop[5]]).size === 3;
  for (const c of b.contexts) {
    const gTxt = JSON.stringify(getContextHandGuide(b, c));
    if (/无需急着保护/.test(gTxt)) fail(`Sloppy protection claim in ${b.dayLabel}/${c.id}`);
    if (isTrips) {
      for (const kw of ['暗三', '两对', '顺听', '听顺', '卡顺', '两头顺', '听花']) {
        if (new RegExp(`(?<!无|零|0\\s*|没有|不含)${kw}`).test(gTxt)) {
          fail(`Impossible hand type "${kw}" on Trips ${b.dayLabel}/${c.id}`);
        }
      }
    }
    if (isPaired) {
      if (/(?<!无|零|0\s*|没有|不含)暗三/.test(gTxt)) {
        fail(`Impossible "暗三" on Paired board ${b.dayLabel}/${c.id}`);
      }
      if (isRainbow && /(两头顺|强顺听|弱卡顺|坚果同花听牌)/.test(gTxt)) {
        fail(`Impossible draw on Rainbow Paired board ${b.dayLabel}/${c.id}`);
      }
    }
  }
}

// Check zero stale "24 类 / 24 大 / 24 母版 / 24 个" in UI views
for (const uiFile of ['js/ui/boardStudyView.js', 'js/ui/bbDefenseView.js', 'js/ui/flopClassifierView.js', 'manifest.webmanifest']) {
  const uiTxt = fs.readFileSync(uiFile, 'utf8');
  if (/24\s*[类大个母]|\/\s*24/.test(uiTxt)) fail(`Stale 24-class copy in ${uiFile}`);
}

// 7. SW assets, app.js live-APK refresh safety & UTF-8 integrity check
const appTxt = fs.readFileSync('./js/app.js', 'utf8');
if (/meta\?\.mode\s*===\s*'offline'|buildMeta\?\.mode\s*===\s*'offline'/.test(appTxt)) {
  fail('js/app.js must gate offline APK update check by isBundledNativeLocal, not buildMeta.mode');
}
const swTxt = fs.readFileSync('./sw.js', 'utf8');
const swAssets = [...swTxt.matchAll(/'\.\/([^']+)'/g)].map((m) => m[1]);
for (const p of swAssets) {
  if (!fs.existsSync(p)) fail(`sw.js missing asset: ${p}`);
}
const manifestTxt = fs.readFileSync('./manifest.webmanifest', 'utf8');
if (/剥削沙盒|24 天/.test(manifestTxt)) fail('manifest.webmanifest has stale copy');

if (errors.length > 0) {
  console.error('VERIFY FAILED with', errors.length, 'error(s):');
  for (const e of errors) console.error('  -', e);
  process.exit(1);
}

console.log(
  `[verify-all] PASS! 25 boards x 6 contexts (150 guides), 25 BB boards, 6 preflop matrices, 12 river scenarios, 1,755 flops (22,100 raw), ${swAssets.length} SW assets — 0 errors.`
);
