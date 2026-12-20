// MacauEdge 50/100 — Big Blind (BB) Comprehensive Defense & Squeeze Training Lab
// Two integrated modes:
//   1) Preflop BB Defense & Squeeze First-Principles Logic (6 Macau spots + interactive 13x13 logic explainer + 8 why-quiz)
//   2) All 24 Masterclass Boards in BB Postflop Perspective (vs UTG / vs BTN / Macau 3-4 Way Multiway / BB Squeeze 3BP)

import { BB_CONTEXT_META, BB_POSTFLOP_BOARDS } from '../data/bbPostflopBoards.js';
import { BOARD_DRAWERS, HIGH_MONOTONE_CALIBRATION_NOTE, PAIRED_FLUSH_FILTER_NOTE } from '../data/boardTaxonomy.js';
import {
  BB_PREFLOP_ACTIONS,
  BB_PREFLOP_QUIZ,
  BB_PREFLOP_SPOTS,
  buildPreflopMatrix,
  explainPreflopHandLogic,
} from '../data/bbPreflopSpots.js';
import { RANKS_DESC } from '../engine/cards.js';
import { analyzeMultiwaySpot } from '../engine/rangeAnalyzer.js';
import { escapeHtml, renderCards, renderRangeBreakdownBars, renderRichText } from './components.js';

const STORAGE_BB_DONE_KEY = 'macauedge_bb_boards_done_v1';

function loadDoneSet() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_BB_DONE_KEY) || '[]');
    return new Set(Array.isArray(raw) ? raw : []);
  } catch {
    return new Set();
  }
}

function saveDoneSet(set) {
  try {
    localStorage.setItem(STORAGE_BB_DONE_KEY, JSON.stringify([...set]));
  } catch {
    // ignore storage quota errors
  }
}

function renderSplitBar(items) {
  const segs = items
    .filter((it) => it.pct > 0)
    .map(
      (it) =>
        `<div class="freq-seg" style="width:${it.pct}%;background:${it.color}" title="${escapeHtml(it.label)}: ${it.pct}%">${it.pct >= 12 ? `${it.pct}%` : ''}</div>`
    )
    .join('');

  const legend = items
    .map(
      (it) =>
        `<span class="freq-pill"><i class="dot" style="background:${it.color}"></i>${escapeHtml(it.label)} <b>${it.pct}%</b></span>`
    )
    .join('');

  return `<div class="freq-bar">${segs}</div><div class="freq-legend">${legend}</div>`;
}

function renderPreflopCellStyle(probs) {
  const pVal = Math.round((probs.value_3b || 0) * 100);
  const pBlf = Math.round((probs.bluff_3b || 0) * 100);
  const pCal = Math.round((probs.call || 0) * 100);

  const stops = [];
  let acc = 0;
  if (pVal > 0) {
    stops.push(`#e11d48 ${acc}% ${acc + pVal}%`);
    acc += pVal;
  }
  if (pBlf > 0) {
    stops.push(`#d97706 ${acc}% ${acc + pBlf}%`);
    acc += pBlf;
  }
  if (pCal > 0) {
    stops.push(`#059669 ${acc}% ${acc + pCal}%`);
    acc += pCal;
  }
  if (acc < 100) {
    stops.push(`#1e293b ${acc}% 100%`);
  }
  return `background:linear-gradient(90deg, ${stops.join(', ')})`;
}

export function createBbDefenseController() {
  const doneSet = loadDoneSet();
  const analysisCache = new Map();

  const state = {
    mode: 'preflop', // 'preflop' | 'postflop'
    // Preflop state
    spotId: BB_PREFLOP_SPOTS[2].id, // Default to iconic "CO Open + BTN Call Squeeze" spot!
    selectedHandLabel: 'A5s',
    pfQuizAnswers: {},
    pfQuizSubmitted: false,
    // Postflop 24-board state
    batch: 'd1', // 'd1' | 'd2' | 'd3' | 'd4' | 'all'
    boardId: BB_POSTFLOP_BOARDS[0].boardId,
    ctxId: 'multiway', // Default highlight Macau 3-4 way or vs_utg; let user switch freely
    boardQuizAnswers: {}, // { [boardId]: { 0: optIdx, 1: optIdx } }
    boardQuizSubmitted: {}, // { [boardId]: true }
  };

  function getSpot() {
    return BB_PREFLOP_SPOTS.find((s) => s.id === state.spotId) || BB_PREFLOP_SPOTS[0];
  }

  function getBoard() {
    return BB_POSTFLOP_BOARDS.find((b) => b.boardId === state.boardId) || BB_POSTFLOP_BOARDS[0];
  }

  function getCachedAnalysis(board, ctxId) {
    const key = `${board.boardId}__${ctxId}`;
    if (analysisCache.has(key)) return analysisCache.get(key);
    const ctxMeta = BB_CONTEXT_META.find((c) => c.id === ctxId) || BB_CONTEXT_META[0];
    const res = analyzeMultiwaySpot(ctxMeta.players, board.flop, { samples: 650 });
    analysisCache.set(key, res);
    return res;
  }

  function getValidDoneCount() {
    return BB_POSTFLOP_BOARDS.filter((b) => doneSet.has(b.boardId)).length;
  }

  function renderTopHero() {
    const validDone = getValidDoneCount();
    const totalBoards = BB_POSTFLOP_BOARDS.length;
    return `
      <section class="bb-hero-banner">
        <div class="bb-hb-left">
          <h2>🛡️ 大盲（BB）综合防守与挤压特训</h2>
          <p>拒绝死背范围表！用第一性原理吃透「翻前挤压选牌 + 澳门 5% 抽水过滤」，再把 ${totalBoards} 大母版牌面全部切换到大盲无位置防守、多人池与挤压 3BP 视角打穿。</p>
        </div>
        <div class="rv-mode-switch">
          <button class="rv-mode-btn ${state.mode === 'preflop' ? 'active' : ''}" data-bbmode="preflop">
            🃏 翻前防守 & 挤压逻辑（6 场景）
          </button>
          <button class="rv-mode-btn ${state.mode === 'postflop' ? 'active' : ''}" data-bbmode="postflop">
            🛡️ ${totalBoards} 母版牌面 · 大盲翻后（已通 ${validDone}/${totalBoards}）
          </button>
        </div>
      </section>
    `;
  }

  function renderPreflopMode(container) {
    const spot = getSpot();
    const matrix = buildPreflopMatrix(spot);
    const selectedCell =
      matrix.cells.find((c) => c.label === state.selectedHandLabel) ||
      matrix.cells.find((c) => c.primary === 'bluff_3b') ||
      matrix.cells[0];
    const handInfo = explainPreflopHandLogic(spot, selectedCell);

    // Highlighted contrast hands tailored per spot
    const contrastHands =
      spot.id === 'bb_pf_sqz1' || spot.id === 'bb_pf_sqz3'
        ? ['JJ', 'A5s', 'AJo', 'KTs', '76s', '55', 'A7o']
        : spot.id === 'bb_pf_limp'
          ? ['KQo', 'AJo', 'TT', '77', 'A5s', '76s']
          : spot.id === 'bb_pf_50bb'
            ? ['AJo', 'KQo', 'TT', 'A5s', '65s', '33']
            : ['A5s', 'AJo', 'KQo', '99', '87s', 'K4o'];

    const quizAnsweredCount = Object.keys(state.pfQuizAnswers).length;
    const quizScore = BB_PREFLOP_QUIZ.reduce(
      (acc, q) => acc + (state.pfQuizAnswers[q.id] === q.correct ? 1 : 0),
      0
    );

    container.innerHTML = `
      ${renderTopHero()}

      <section class="bb-card">
        <div class="bb-spot-strip">
          ${BB_PREFLOP_SPOTS.map(
            (s) => `
            <button class="bb-spot-btn ${s.id === spot.id ? 'active' : ''}" data-pfspot="${s.id}">
              <span class="bb-sb-badge">${escapeHtml(s.badge)}</span>
              <span class="bb-sb-title">${escapeHtml(s.title)}</span>
            </button>`
          ).join('')}
        </div>

        <div class="bb-pf-head">
          <div>
            <span class="pill pill-gold">${escapeHtml(spot.badge)}</span>
            <h3 class="bb-pf-title">${escapeHtml(spot.title)}</h3>
            <p class="muted" style="margin:4px 0 0">${escapeHtml(spot.situation)}</p>
          </div>
          <div class="bb-pf-formulas">
            <div class="bb-formula-pill"><b>📐 底池赔率：</b>${escapeHtml(spot.potOdds)}</div>
            <div class="bb-formula-pill hi"><b>💰 澳门尺度：</b>${escapeHtml(spot.sizingRule)}</div>
          </div>
        </div>

        <div class="bb-principles-box">
          <div class="bb-pr-title">🧠 先抓这 4 条第一性原理（不用背 169 格表，现场直接推导！）</div>
          <div class="dna-points" style="margin-bottom:0">
            ${spot.corePrinciples
              .map(
                (p, i) => `
              <div class="dna-point">
                <span class="dp-num">0${i + 1}</span>
                <p>${renderRichText(p)}</p>
              </div>`
              )
              .join('')}
          </div>
        </div>
      </section>

      <section class="bb-card">
        <div class="rv-sec-head">
          <div>
            <h3>🔍 逻辑验证图谱（点击任意一手牌，看它「为什么」挤压 / 平跟 / 弃牌）</h3>
            <p class="muted">总防守 VPIP：<b>${matrix.summary.vpip.toFixed(1)}%</b> · 挤压/3-Bet 合计：<b>${matrix.summary.sqzTotal.toFixed(1)}%</b>（价值 ${matrix.summary.value_3b.toFixed(1)}% + 阻断诈唬 ${matrix.summary.bluff_3b.toFixed(1)}%）· 平跟/过牌：<b>${matrix.summary.call.toFixed(1)}%</b></p>
          </div>
          <div class="bb-contrast-pills">
            <span class="muted" style="font-size:12px">典型对照：</span>
            ${contrastHands
              .map(
                (h) => `
              <button class="btn-sm ${selectedCell.label === h ? 'btn-active-gold' : ''}" data-pickhand="${h}">${h}</button>`
              )
              .join('')}
          </div>
        </div>

        <div class="bb-matrix-layout">
          <div class="bb-matrix-panel">
            <div class="bb-mat-legend">
              ${Object.values(BB_PREFLOP_ACTIONS)
                .map(
                  (a) => `<span><i class="dot" style="background:${a.color}"></i>${escapeHtml(a.short)}</span>`
                )
                .join('')}
            </div>
            <div class="bb-13x13">
              ${matrix.cells
                .map((c) => {
                  const isSel = c.label === selectedCell.label;
                  const isDarkText = c.primary === 'bluff_3b';
                  return `
                    <button
                      class="bb-cell ${isSel ? 'selected' : ''} ${isDarkText ? 'dark-txt' : ''}"
                      style="${renderPreflopCellStyle(c.probs)}"
                      data-pickhand="${c.label}"
                      title="${c.label}: 价值${Math.round(c.probs.value_3b * 100)}% 阻断${Math.round(c.probs.bluff_3b * 100)}% 跟${Math.round(c.probs.call * 100)}% 弃${Math.round(c.probs.fold * 100)}%"
                    >${c.label}</button>
                  `;
                })
                .join('')}
            </div>
          </div>

          <div class="bb-hand-inspector">
            <div class="bb-hi-head">
              <span class="bb-hi-hand">${escapeHtml(selectedCell.label)}</span>
              <div>
                <div class="bb-hi-title">${escapeHtml(handInfo.headline)}</div>
                <div class="bb-hi-sub">
                  价值挤压 <b>${Math.round(selectedCell.probs.value_3b * 100)}%</b> ·
                  阻断挤压 <b>${Math.round(selectedCell.probs.bluff_3b * 100)}%</b> ·
                  平跟 <b>${Math.round(selectedCell.probs.call * 100)}%</b> ·
                  弃牌 <b>${Math.round(selectedCell.probs.fold * 100)}%</b>
                </div>
              </div>
            </div>

            <div class="bb-hi-reason">
              <b>核心逻辑拆解：</b>${renderRichText(handInfo.reason)}
            </div>

            <div class="bb-hi-pillars">
              ${handInfo.pillars
                .map(
                  (pl) => `
                <div class="bb-pillar-item">
                  <span class="bb-pl-lbl">${escapeHtml(pl.label)}</span>
                  <span class="bb-pl-txt">${escapeHtml(pl.text)}</span>
                </div>`
                )
                .join('')}
            </div>
          </div>
        </div>
      </section>

      <section class="bb-card">
        <div class="rv-sec-head">
          <div>
            <h3>🎯 翻前大盲 & 挤压「为什么」逻辑速测（8 题）</h3>
            <p class="muted">不考死记硬背，专考你是否真正吃透「阻断牌、死钱 0 抽水、多人赔率陷阱与 50BB 短码切换」。</p>
          </div>
          ${
            state.pfQuizSubmitted
              ? `<span class="bs-progress-pill">得分：<b>${quizScore} / ${BB_PREFLOP_QUIZ.length}</b></span>`
              : `<span class="pill">已答 ${quizAnsweredCount} / ${BB_PREFLOP_QUIZ.length}</span>`
          }
        </div>

        <div class="bb-quiz-list">
          ${BB_PREFLOP_QUIZ.map((q, idx) => renderQuizItem(q, idx, state.pfQuizAnswers[q.id], state.pfQuizSubmitted, 'pfq')).join('')}
        </div>

        <div class="stage-footer">
          ${
            state.pfQuizSubmitted
              ? `<button class="btn btn-sm" id="bbPfQuizReset">🔄 重新测验</button>`
              : `<button class="btn btn-primary" id="bbPfQuizSubmit">✅ 提交翻前逻辑测验（${quizAnsweredCount}/${BB_PREFLOP_QUIZ.length}）</button>`
          }
        </div>
      </section>
    `;

    bindPreflopEvents(container);
  }

  function renderPostflopMode(container) {
    const board = getBoard();
    const ctxData = board.contexts[state.ctxId] || board.contexts.multiway;
    const analysis = getCachedAnalysis(board, state.ctxId);

    const batches = [
      ...BOARD_DRAWERS.map((d) => ({
        id: `d${d.num}`,
        drawerNum: d.num,
        label: d.tabLabel,
      })),
      { id: 'all', drawerNum: null, label: `全部 ${BB_POSTFLOP_BOARDS.length} 类总览` },
    ];
    const activeBatch = batches.find((b) => b.id === state.batch) || batches[0];
    const visibleBoards =
      activeBatch.drawerNum === null
        ? BB_POSTFLOP_BOARDS
        : BB_POSTFLOP_BOARDS.filter((b) => b.drawer === activeBatch.drawerNum);

    const isSqueezeCtx = state.ctxId === 'squeeze_oop';
    const splitItems = isSqueezeCtx
      ? [
          { label: '小 C-bet (25–33%)', pct: ctxData.actionSplit.cbetSmall, color: '#f59e0b' },
          { label: '重注/保护 (55–75%)', pct: ctxData.actionSplit.cbetBig, color: '#f43f5e' },
          { label: '过牌控池/抓鸡', pct: ctxData.actionSplit.check, color: '#38bdf8' },
        ]
      : [
          { label: '直接弃牌', pct: ctxData.actionSplit.fold, color: '#475569' },
          { label: '平跟防守', pct: ctxData.actionSplit.call, color: '#10b981' },
          { label: 'Check-Raise 反击', pct: ctxData.actionSplit.xr, color: '#f43f5e' },
          ...(ctxData.actionSplit.donk > 0
            ? [{ label: '主动 Donk 领打', pct: ctxData.actionSplit.donk, color: '#f59e0b' }]
            : []),
        ];

    const secondCardTitle = isSqueezeCtx
      ? '🎯 挤压后关键手牌分工'
      : state.ctxId === 'multiway'
        ? '⚡ 多人池 Donk 领打法则'
        : '🎯 Check-Raise 诈唬选牌密码';
    const secondCardBody = isSqueezeCtx
      ? ctxData.keyHands
      : state.ctxId === 'multiway'
        ? ctxData.donkRule
        : ctxData.xrBluffs;

    const bAns = state.boardQuizAnswers[board.boardId] || {};
    const bSub = Boolean(state.boardQuizSubmitted[board.boardId]);
    const bScore = board.quiz.reduce((acc, q, qi) => acc + (bAns[qi] === q.correct ? 1 : 0), 0);

    container.innerHTML = `
      ${renderTopHero()}

      <section class="bb-card">
        <div class="bs-cur-top">
          <div>
            <h3 class="bs-cur-title">🛡️ ${BB_POSTFLOP_BOARDS.length} 大母版牌面 · 大盲（BB）无位置防守 & 反击图谱</h3>
            <p class="bs-cur-sub">同一套 ${BB_POSTFLOP_BOARDS.length} 个经典翻牌面，全面切换至大盲视角：对比单挑 UTG、单挑 BTN、澳门 3–4 人多人池与翻前挤压 3BP！</p>
          </div>
          <span class="bs-progress-pill">已通关 <b>${getValidDoneCount()} / ${BB_POSTFLOP_BOARDS.length}</b> 个大盲牌面</span>
        </div>

        <div class="batch-tabs">
          ${batches
            .map(
              (bt) => `
            <button class="batch-tab ${state.batch === bt.id ? 'active' : ''}" data-bbbatch="${bt.id}">
              ${escapeHtml(bt.label)}
            </button>`
            )
            .join('')}
        </div>

        <div class="day-cards-strip ${state.batch === 'all' ? 'strip-all' : ''}">
          ${visibleBoards
            .map((b) => {
              const active = b.boardId === board.boardId;
              const mastered = doneSet.has(b.boardId);
              return `
                <button class="day-card ${active ? 'active' : ''} ${mastered ? 'mastered' : ''}" data-bbboard="${b.boardId}">
                  <div class="dc-head">
                    <span class="dc-day">${escapeHtml(b.dayLabel)}</span>
                    <span class="dc-freq">${escapeHtml(b.freqText)}</span>
                  </div>
                  <div class="dc-cards">${renderCards(b.flop, 'xs')}</div>
                  <div class="dc-title">${mastered ? '✅ ' : ''}${escapeHtml(b.title)}</div>
                  <div><span class="bb-status-dot kind-${b.bbStatusKind}">${escapeHtml(b.bbStatus)}</span></div>
                </button>
              `;
            })
            .join('')}
        </div>
      </section>

      <section class="bb-card">
        <div class="bb-board-hero">
          <div class="bb-bh-left">
            ${renderCards(board.flop, 'lg')}
            <div>
              <div class="bb-bh-tags">
                <span class="pill pill-gold">${escapeHtml(board.dayLabel)} · 占 ${escapeHtml(board.freqText)} · 大盲防守</span>
                <span class="bb-status-pill kind-${board.bbStatusKind}">${escapeHtml(board.bbStatus)}</span>
              </div>
              <h3 class="bb-bh-title">${escapeHtml(board.title)}</h3>
            </div>
          </div>
          <div class="bb-bh-nav">
            <button class="btn-sm" id="bbPrevBoard">← 上一牌面</button>
            <button class="btn-sm" id="bbNextBoard">下一牌面 →</button>
          </div>
        </div>

        <div class="dna-points dna-points-3col">
          ${board.coreLogic
            .map(
              (pt, idx) => `
            <div class="dna-point">
              <span class="dp-num">0${idx + 1}</span>
              <p>${renderRichText(pt)}</p>
            </div>`
            )
            .join('')}
        </div>

        ${
          board.isPairedDrawer
            ? `
          <div class="paired-flush-box" style="margin-bottom:14px">
            <div class="pfb-title">${escapeHtml(PAIRED_FLUSH_FILTER_NOTE.title)}</div>
            <p>${renderRichText(PAIRED_FLUSH_FILTER_NOTE.summary)}</p>
          </div>
        `
            : board.isHighMonotone
              ? `
          <div class="paired-flush-box" style="margin-bottom:14px">
            <div class="pfb-title">${escapeHtml(HIGH_MONOTONE_CALIBRATION_NOTE.title)}</div>
            <p>${renderRichText(HIGH_MONOTONE_CALIBRATION_NOTE.summary)}</p>
          </div>
        `
              : ''
        }

        <div class="ctx-tabs-row">
          <div class="ctx-tabs">
            ${BB_CONTEXT_META.map(
              (cm) => `
              <button class="ctx-tab ${state.ctxId === cm.id ? 'active' : ''}" data-bbctx="${cm.id}">
                <span class="ct-short">${escapeHtml(cm.short)}</span>
                <span class="ct-sub">${escapeHtml(cm.sub)}</span>
              </button>`
            ).join('')}
          </div>
        </div>

        <div class="bb-ctx-headline">
          <b>🧭 本场景大盲定调：</b>${escapeHtml(ctxData.headline)}
        </div>

        <div class="bb-split-box">
          <div class="bb-split-lbl">${isSqueezeCtx ? 'BB 挤压后 OOP 翻牌进攻结构' : 'BB 面对下注 / 行动推荐频率结构'}</div>
          ${renderSplitBar(splitItems)}
        </div>

        <div class="live-engine-box" style="margin:14px 0">
          <div class="le-head">
            <div>
              <span class="le-badge">⚡ 实时 Range vs Range 数学验证（含真实 3 人多人池胜率计算）</span>
              <h4>${escapeHtml(BB_CONTEXT_META.find((c) => c.id === state.ctxId)?.short || '')} — 实时手牌结构与坚果占比</h4>
            </div>
          </div>
          ${renderRangeBreakdownBars(analysis.players)}
        </div>

        <div class="line-flow-grid">
          <div class="lf-card">
            <div class="lf-tag">📐 为什么这样打（底层逻辑）</div>
            <p>${renderRichText(ctxData.why)}</p>
          </div>
          <div class="lf-card lf-card-hi">
            <div class="lf-tag">${secondCardTitle}</div>
            <p>${renderRichText(secondCardBody)}</p>
          </div>
          <div class="lf-card bb-pitfall-card">
            <div class="lf-tag">⚠️ 澳门 50/100 踩坑警告</div>
            <p>${renderRichText(ctxData.pitfall)}</p>
          </div>
        </div>
      </section>

      <section class="bb-card">
        <div class="rv-sec-head">
          <div>
            <h3>🔥 ${escapeHtml(board.dayLabel)} 大盲魔鬼实战考题（2 题通关打卡）</h3>
            <p class="muted">围绕本牌面的大盲单挑反击、多人池弃留与挤压 3BP 决策，全部答对自动点亮本牌面通关！</p>
          </div>
          ${bSub ? `<span class="bs-progress-pill">本题得分：<b>${bScore} / ${board.quiz.length}</b></span>` : ''}
        </div>

        <div class="bb-quiz-list">
          ${board.quiz
            .map((q, qi) => renderQuizItem({ ...q, id: `${board.boardId}_${qi}` }, qi, bAns[qi], bSub, 'bq', qi))
            .join('')}
        </div>

        <div class="stage-footer">
          ${
            bSub
              ? `<button class="btn btn-sm" id="bbBoardQuizRetry">🔄 重做这两题</button>`
              : `<button class="btn btn-primary" id="bbBoardQuizSubmit">✅ 提交验证并打卡</button>`
          }
        </div>
      </section>
    `;

    bindPostflopEvents(container, board);
  }

  function renderQuizItem(q, idx, pickedIdx, submitted, prefix, localIdx = null) {
    const letters = ['A', 'B', 'C', 'D'];
    return `
      <div class="bb-q-block">
        <div class="pro-q-meta">
          <span class="pro-q-idx">Q${idx + 1}</span>
          ${q.hand ? `<span class="pro-q-cards">你的手牌：${renderCards(q.hand, 'xs')}</span>` : ''}
        </div>
        <p class="bb-q-text">${renderRichText(q.q)}</p>
        <div class="bb-q-opts">
          ${q.options
            .map((opt, oi) => {
              let cls = 'diag-opt';
              if (pickedIdx === oi) cls += ' selected';
              if (submitted) {
                if (oi === q.correct) cls += ' opt-correct';
                else if (pickedIdx === oi && oi !== q.correct) cls += ' opt-wrong';
              }
              return `
                <button class="${cls}" data-${prefix}="${localIdx !== null ? localIdx : q.id}" data-opt="${oi}">
                  <span class="opt-letter">${letters[oi] || oi + 1}</span>
                  <span>${renderRichText(opt.replace(/^[A-D]\.\s*/, ''))}</span>
                </button>
              `;
            })
            .join('')}
        </div>
        ${
          submitted
            ? `<div class="quiz-explain ${pickedIdx === q.correct ? 'qe-ok' : 'qe-bad'}">
                <b>${pickedIdx === q.correct ? '✅ 逻辑完全正确！' : '💡 关键逻辑纠偏：'}</b>${renderRichText(q.explain)}
              </div>`
            : ''
        }
      </div>
    `;
  }

  function bindCommonEvents(container) {
    container.querySelectorAll('[data-bbmode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.mode = btn.dataset.bbmode;
        render(container);
      });
    });
  }

  function bindPreflopEvents(container) {
    bindCommonEvents(container);

    container.querySelectorAll('[data-pfspot]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.spotId = btn.dataset.pfspot;
        const sp = getSpot();
        const overrideKeys = Object.keys(sp.handLogicOverrides || {});
        if (overrideKeys.length > 0) state.selectedHandLabel = overrideKeys[0];
        render(container);
      });
    });

    container.querySelectorAll('[data-pickhand]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.selectedHandLabel = btn.dataset.pickhand;
        render(container);
      });
    });

    container.querySelectorAll('[data-pfq]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (state.pfQuizSubmitted) return;
        state.pfQuizAnswers[btn.dataset.pfq] = Number(btn.dataset.opt);
        render(container);
      });
    });

    const subBtn = container.querySelector('#bbPfQuizSubmit');
    if (subBtn) {
      subBtn.addEventListener('click', () => {
        state.pfQuizSubmitted = true;
        render(container);
      });
    }

    const resetBtn = container.querySelector('#bbPfQuizReset');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        state.pfQuizAnswers = {};
        state.pfQuizSubmitted = false;
        render(container);
      });
    }
  }

  function bindPostflopEvents(container, board) {
    bindCommonEvents(container);

    container.querySelectorAll('[data-bbbatch]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.batch = btn.dataset.bbbatch;
        if (state.batch !== 'all') {
          const drawerNum = Number(state.batch.replace('d', ''));
          const curBoard = BB_POSTFLOP_BOARDS.find((b) => b.boardId === state.boardId);
          if (!curBoard || curBoard.drawer !== drawerNum) {
            const firstInDrawer = BB_POSTFLOP_BOARDS.find((b) => b.drawer === drawerNum);
            if (firstInDrawer) state.boardId = firstInDrawer.boardId;
          }
        }
        render(container);
      });
    });

    container.querySelectorAll('[data-bbboard]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.boardId = btn.dataset.bbboard;
        render(container);
      });
    });

    container.querySelectorAll('[data-bbctx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.ctxId = btn.dataset.bbctx;
        render(container);
      });
    });

    const prevBtn = container.querySelector('#bbPrevBoard');
    const nextBtn = container.querySelector('#bbNextBoard');
    const curIdx = BB_POSTFLOP_BOARDS.findIndex((b) => b.boardId === board.boardId);
    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        const nextIdx = (curIdx - 1 + BB_POSTFLOP_BOARDS.length) % BB_POSTFLOP_BOARDS.length;
        const nb = BB_POSTFLOP_BOARDS[nextIdx];
        state.boardId = nb.boardId;
        if (state.batch !== 'all') state.batch = `d${nb.drawer}`;
        render(container);
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        const nextIdx = (curIdx + 1) % BB_POSTFLOP_BOARDS.length;
        const nb = BB_POSTFLOP_BOARDS[nextIdx];
        state.boardId = nb.boardId;
        if (state.batch !== 'all') state.batch = `d${nb.drawer}`;
        render(container);
      });
    }

    container.querySelectorAll('[data-bq]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (state.boardQuizSubmitted[board.boardId]) return;
        if (!state.boardQuizAnswers[board.boardId]) state.boardQuizAnswers[board.boardId] = {};
        state.boardQuizAnswers[board.boardId][Number(btn.dataset.bq)] = Number(btn.dataset.opt);
        render(container);
      });
    });

    const subBtn = container.querySelector('#bbBoardQuizSubmit');
    if (subBtn) {
      subBtn.addEventListener('click', () => {
        state.boardQuizSubmitted[board.boardId] = true;
        const ans = state.boardQuizAnswers[board.boardId] || {};
        const allOk = board.quiz.every((q, qi) => ans[qi] === q.correct);
        if (allOk) {
          doneSet.add(board.boardId);
          saveDoneSet(doneSet);
        }
        render(container);
      });
    }

    const retryBtn = container.querySelector('#bbBoardQuizRetry');
    if (retryBtn) {
      retryBtn.addEventListener('click', () => {
        state.boardQuizAnswers[board.boardId] = {};
        state.boardQuizSubmitted[board.boardId] = false;
        render(container);
      });
    }
  }

  function render(container) {
    if (state.mode === 'postflop') {
      renderPostflopMode(container);
    } else {
      renderPreflopMode(container);
    }
  }

  function jumpToBoard(boardId) {
    const target = BB_POSTFLOP_BOARDS.find((b) => b.boardId === boardId);
    if (!target) return;
    state.mode = 'postflop';
    state.boardId = boardId;
    state.batch = `d${target.drawer}`;
  }

  return { render, jumpToBoard };
}
