// MacauEdge 50/100 — Permanent Automated Integrity & Consistency Gate
// Run via: node scripts/verify-all.mjs

import fs from 'fs';
import { BOARD_MASTERCLASSES } from '../js/data/boardMasterclasses.js';
import { getContextHandGuide } from '../js/data/handThresholds.js';
import { BB_POSTFLOP_BOARDS } from '../js/data/bbPostflopBoards.js';
import { BB_PREFLOP_SPOTS, BB_PREFLOP_QUIZ, buildPreflopMatrix } from '../js/data/bbPreflopSpots.js';
import { RIVER_SCENARIOS } from '../js/data/riverScenarios.js';
import { buildVillainFunnelBuckets, buildActionDistributions, runParallelUniverseSim } from '../js/engine/riverSim.js';
import { FLOP_ARCHETYPES_24, getFull1755Catalog, classifyFlopTo24 } from '../js/engine/flopClassifier.js';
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
if (BOARD_MASTERCLASSES.length !== 24 || BB_POSTFLOP_BOARDS.length !== 24 || FLOP_ARCHETYPES_24.length !== 24) {
  fail('Board count != 24 across pages');
}
for (let i = 0; i < 24; i++) {
  const m = BOARD_MASTERCLASSES[i];
  const b = BB_POSTFLOP_BOARDS[i];
  const f = FLOP_ARCHETYPES_24[i];
  if (m.id !== b.boardId || m.id !== f.id || m.title !== b.title || m.title !== f.title || m.dayLabel !== b.dayLabel || m.dayLabel !== f.dayLabel) {
    fail(`3-page desync at idx ${i}: ${m.id}/${b.boardId}/${f.id}`);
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

  for (const t of mc.turnRunouts) {
    const b4 = parseCards(t.board4).map(formatCard);
    const tc = parseCards(t.card).map(formatCard);
    if (b4.length !== 4 || new Set(b4).size !== 4 || b4[3] !== tc[0] || flopSet.has(tc[0])) {
      fail(`Turn collision ${mc.id}/${t.id}`);
    }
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

// 5. River Lab 12 Scenarios x all variants
for (const r of RIVER_SCENARIOS) {
  const fVals = Object.fromEntries((r.funnels || []).map((fn) => [fn.id, fn.defaultVal]));
  for (const v of r.heroVariants || []) {
    const fRes = buildVillainFunnelBuckets(r, fVals, v.cards);
    const acts = buildActionDistributions(r, fRes, fVals, true);
    const sim = runParallelUniverseSim(acts, 1000, 12345);
    if (!fRes || fRes.totalCombos <= 0 || !sim?.results?.length) fail(`River sim failed: ${r.id}/${v.cards}`);
  }
}

// 6. Parser & renderRichText beautifier tests
if (renderRichText('**66%** `876tt` AsQs Ks9h4d <script>') !== '<strong>66%</strong> <code class="inline-code">876tt</code> A♠Q♠ K♠9♥4♦ &lt;script&gt;') {
  fail('renderRichText formatting/XSS check failed');
}
if (classifyFlopTo24('10s 9h 4d').archetype.id !== 'flop_k94r') {
  fail('parseCards 10s 9h 4d failed');
}
if (classifyFlopTo24('K♠9♥4♦').archetype.id !== 'flop_k94r') {
  fail('parseCards K♠9♥4♦ failed');
}

// 7. SW assets & UTF-8 integrity check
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
  `[verify-all] PASS! 24 boards x 6 contexts (144 guides), 24 BB boards, 6 preflop matrices, 12 river scenarios, 1,755 flops, ${swAssets.length} SW assets — 0 errors.`
);
