// "One Flop A Day" Reserve-Style Masterclass View
// 5-Stage Guided Teacher Flow: Board DNA -> 6 Position/Pot Cross-Sections -> 3 Flop Lines -> 5-7 Turn Runouts -> 5 Mastery Quiz Questions.

import { analyzeBoardTexture, analyzeMultiwaySpot } from '../engine/rangeAnalyzer.js';
import { BOARD_MASTERCLASSES } from '../data/boardMasterclasses.js';
import { BOARD_DRAWERS, HIGH_MONOTONE_CALIBRATION_NOTE, PAIRED_FLUSH_FILTER_NOTE } from '../data/boardTaxonomy.js';
import { getContextHandGuide } from '../data/handThresholds.js';
import { escapeHtml, formatBoardPretty, renderCards, renderRangeBreakdownBars, renderRichText } from './components.js';

const STORAGE_BOARD_PROGRESS = 'macauedge_board_progress_v1';

function loadBoardProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_BOARD_PROGRESS);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveBoardProgress(prog) {
  try {
    localStorage.setItem(STORAGE_BOARD_PROGRESS, JSON.stringify(prog));
  } catch {
    // ignore
  }
}

const STAGES = [
  { id: 'dna', num: '1', label: '牌面基因' },
  { id: 'contexts', num: '2', label: '位置与底池横切' },
  { id: 'lines', num: '3', label: '翻牌行动线' },
  { id: 'turns', num: '4', label: '转牌分叉罗盘' },
  { id: 'quiz', num: '5', label: '半职业魔鬼验收' },
];

// Deterministic shuffle so option order varies naturally without flickering on re-render
function getShuffledOptions(mcId, qIdx, options) {
  const arr = [...options];
  let seed = (qIdx + 1) * 97;
  for (let i = 0; i < mcId.length; i++) seed = (seed * 31 + mcId.charCodeAt(i)) >>> 0;
  for (let i = arr.length - 1; i > 0; i--) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const j = seed % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function createBoardStudyController() {
  const state = {
    batchFilter: 1, // 1 | 2 | 3 | 4 | 'all' — open cleanly on Drawer 1 (1-1)
    boardIdx: 0,
    stage: 'dna', // 'dna' | 'contexts' | 'lines' | 'turns' | 'quiz'
    contextIdx: 0,
    lineIdx: 0,
    turnIdx: 0,
    showContextMatrixTable: false,
    quizAnswers: {}, // qIdx -> optId
    quizSubmitted: false,
  };

  // Cache live Monte Carlo analysis per (boardId + contextId/turnId) for instant zero-lag switching
  const analysisCache = new Map();

  function getContextAnalysis(mc, ctx) {
    const key = `ctx:${mc.id}:${ctx.id}`;
    if (!analysisCache.has(key)) {
      analysisCache.set(key, analyzeMultiwaySpot(ctx.players, mc.flop, { samples: 1100 }));
    }
    return analysisCache.get(key);
  }

  function getTurnAnalysis(mc, turn) {
    const key = `turn:${mc.id}:${turn.id}`;
    if (!analysisCache.has(key)) {
      analysisCache.set(
        key,
        analyzeMultiwaySpot(
          [
            { id: 'oop', name: `OOP 防守方`, range: turn.oopRange },
            { id: 'ip', name: `IP 进攻方`, range: turn.ipRange },
          ],
          turn.board4,
          { samples: 1100 }
        )
      );
    }
    return analysisCache.get(key);
  }

  function selectBoard(idx) {
    state.boardIdx = idx;
    state.stage = 'dna';
    state.contextIdx = 0;
    state.lineIdx = 0;
    state.turnIdx = 0;
    state.showContextMatrixTable = false;
    state.quizAnswers = {};
    state.quizSubmitted = false;
  }

  function renderStageDna(mc) {
    const tex = analyzeBoardTexture(mc.flop);
    return `
      <section class="bs-stage-card">
        <div class="teacher-banner">
          <div class="tb-avatar">👨‍🏫</div>
          <div>
            <div class="tb-role">牌理私教 · 第一步：先解剖这一类翻牌的底层基因</div>
            <h3 class="tb-headline">${escapeHtml(mc.dnaLesson.headline)}</h3>
          </div>
        </div>

        <div class="dna-hero-strip">
          <div class="dna-cards-box">
            <div class="felt-label">本类母版翻牌 (Flop)</div>
            ${renderCards(mc.flop, 'lg')}
          </div>
          <div class="dna-metrics">
            <div class="dna-meter-head">
              <span>牌面类型：<b>${escapeHtml(tex.textureClass)}</b></span>
              <span>动态湿润度：<b>${tex.wetness} / 100</b></span>
            </div>
            <div class="wetness-bar">
              <div class="wetness-fill" style="width:${tex.wetness}%;background:${tex.wetness >= 65 ? '#f43f5e' : tex.wetness <= 32 ? '#10b981' : '#f59e0b'}"></div>
            </div>
            <div class="texture-tags" style="margin:8px 0 0">
              <span class="tag-pill tag-freq">📊 实战频率：${escapeHtml(mc.freqText)}</span>
              ${tex.tags.map((t) => `<span class="tag-pill">${escapeHtml(t)}</span>`).join('')}
              <span class="tag-pill">家族：${escapeHtml(mc.familyName)}</span>
            </div>
          </div>
        </div>

        <div class="dna-points">
          ${mc.dnaLesson.points.map((pt, i) => `
            <div class="dna-point">
              <span class="dp-num">0${i + 1}</span>
              <p>${renderRichText(pt)}</p>
            </div>
          `).join('')}
        </div>

        <div class="takeaway-box">
          <span class="takeaway-label">储备式学习价值</span>
          <p>${renderRichText(mc.dnaLesson.transferRule)}</p>
        </div>

        ${
          mc.isPairedDrawer
            ? `
          <div class="paired-flush-box">
            <div class="pfb-title">${escapeHtml(PAIRED_FLUSH_FILTER_NOTE.title)}</div>
            <p>${renderRichText(PAIRED_FLUSH_FILTER_NOTE.summary)}</p>
          </div>
        `
            : mc.isHighMonotone
              ? `
          <div class="paired-flush-box">
            <div class="pfb-title">${escapeHtml(HIGH_MONOTONE_CALIBRATION_NOTE.title)}</div>
            <p>${renderRichText(HIGH_MONOTONE_CALIBRATION_NOTE.summary)}</p>
          </div>
        `
              : ''
        }

        <div class="stage-footer">
          <button class="btn btn-primary" data-go-stage="contexts">下一步：把这三张牌放进 6 种不同位置与底池横切对比 →</button>
        </div>
      </section>
    `;
  }

  function renderStageContexts(mc) {
    const ctx = mc.contexts[state.contextIdx] || mc.contexts[0];
    const analysis = getContextAnalysis(mc, ctx);
    const guide = getContextHandGuide(mc, ctx);
    const spr = ctx.potBB > 0 ? ctx.effStackBB / ctx.potBB : 0;

    return `
      <section class="bs-stage-card">
        <div class="teacher-banner">
          <div class="tb-avatar">👨‍🏫</div>
          <div>
            <div class="tb-role">牌理私教 · 第二课：同一个翻牌，换了位置/底池，逻辑怎么剧烈变化？</div>
            <h3 class="tb-headline">点击下方 6 种澳门 50/100 真实构型，亲眼观察 ${escapeHtml(formatBoardPretty(mc.flop))} 的范围优势与战略切换</h3>
          </div>
        </div>

        <div class="ctx-tabs-row">
          <div class="ctx-tabs ctx-tabs-6">
            ${mc.contexts.map((c, idx) => `
              <button class="ctx-tab ${idx === state.contextIdx ? 'active' : ''}" data-ctx-idx="${idx}">
                <span class="ct-short">${escapeHtml(c.short)}</span>
                <span class="ct-sub">${escapeHtml(c.potType.split('·')[0])}</span>
              </button>
            `).join('')}
          </div>
          <button class="btn btn-ghost btn-xs" id="toggleCtxTableBtn">
            ${state.showContextMatrixTable ? '▲ 收起 6 构型对照总表' : '📋 展开全 6 种构型对照总表'}
          </button>
        </div>

        ${state.showContextMatrixTable ? `
          <div class="table-scroll" style="margin-bottom:16px">
            <table class="ci-table ctx-summary-table">
              <thead>
                <tr>
                  <th>构型场景</th>
                  <th>建议 C-Bet 频率</th>
                  <th>核心下注尺度</th>
                  <th>范围/坚果归属</th>
                </tr>
              </thead>
              <tbody>
                ${mc.contexts.map((c, idx) => `
                  <tr class="${idx === state.contextIdx ? 'active-row' : ''}">
                    <td><b>${escapeHtml(c.label)}</b></td>
                    <td class="text-gold">${escapeHtml(c.cbetFreq)}</td>
                    <td class="text-ok">${escapeHtml(c.sizing)}</td>
                    <td>${escapeHtml(c.nutAdvText)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        ` : ''}

        <!-- Active Context Deep View -->
        <div class="ctx-detail-box">
          <div class="spot-meta-row">
            <span class="meta-chip street-chip">${escapeHtml(ctx.label)}</span>
            <span class="meta-chip">${escapeHtml(ctx.potType)}</span>
            <span class="meta-chip">底池 <b>${ctx.potBB} BB</b> · 后手 <b>${ctx.effStackBB} BB</b> · SPR <b>${spr.toFixed(1)}</b></span>
            <span class="meta-chip">${renderCards(mc.flop, 'xs')}</span>
          </div>

          <div class="math-metrics-row">
            <div class="mm-card">
              <div class="mm-label">翻牌进攻建议频率</div>
              <div class="mm-val text-gold" style="font-size:16px">${escapeHtml(ctx.cbetFreq)}</div>
              <div class="mm-sub">尺度：${escapeHtml(ctx.sizing)}</div>
            </div>
            <div class="mm-card">
              <div class="mm-label">范围优势 (Range Adv)</div>
              <div class="mm-val" style="font-size:14px;line-height:1.35">${escapeHtml(ctx.rangeAdvText)}</div>
            </div>
            <div class="mm-card">
              <div class="mm-label">坚果优势 (Nut Adv)</div>
              <div class="mm-val" style="font-size:14px;line-height:1.35">${escapeHtml(ctx.nutAdvText)}</div>
            </div>
          </div>

          <div class="live-engine-box" style="margin-bottom:14px">
            <div class="le-head">
              <div>
                <span class="le-badge">⚡ 实时 Range vs Range 蒙特卡洛计算 (${analysis.validTrials} 次模拟)</span>
                <h4>在此构型下，各家真实胜率 & 牌力结构分布</h4>
              </div>
            </div>
            ${renderRangeBreakdownBars(analysis.players)}
          </div>

          <div class="compare-two">
            <div class="cmp-box cmp-gto">
              <div class="cmp-title">👨‍🏫 老师讲牌理（为什么这里这样打？）</div>
              <p>${renderRichText(ctx.teacherExplain)}</p>
            </div>
            <div class="cmp-box cmp-exploit">
              <div class="cmp-title">🎯 澳门 50/100 线下实战剥削提示</div>
              <p>${renderRichText(ctx.macauExploit)}</p>
            </div>
          </div>

          ${
            guide
              ? `
            <div class="hand-guide-section">
              <div class="hg-head">
                <div class="hg-head-title">🃏 具体手牌分工、动作临界点与高 EV 损红线</div>
                <span class="hg-head-pill">不背 169 格 · 盯死纯策略临界线与大亏禁区</span>
              </div>
              <div class="hg-dual-grid">
                <div class="hg-panel hg-ip">
                  <div class="hg-panel-title">${escapeHtml(guide.ipTitle)}</div>
                  <div class="hg-cut hg-cut-ip">
                    <b>✂️ 进攻临界线：</b>${renderRichText(guide.ipThreshold)}
                  </div>
                  <div class="hg-list">
                    <div class="hg-item">
                      <span class="hg-chip hg-chip-fire">🔥 高 EV 核心下注</span>
                      <p>${renderRichText(guide.ipCore)}</p>
                    </div>
                    <div class="hg-item">
                      <span class="hg-chip hg-chip-bolt">⚡ 优先半诈唬搭档</span>
                      <p>${renderRichText(guide.ipBluff)}</p>
                    </div>
                    <div class="hg-item">
                      <span class="hg-chip hg-chip-check">✋ 最优先过牌池</span>
                      <p>${renderRichText(guide.ipCheck)}</p>
                    </div>
                    <div class="hg-item hg-item-red">
                      <span class="hg-chip hg-chip-red">🚨 高 EV 损红线</span>
                      <p>${renderRichText(guide.ipRedline)}</p>
                    </div>
                  </div>
                </div>

                <div class="hg-panel hg-oop">
                  <div class="hg-panel-title">${escapeHtml(guide.oopTitle)}</div>
                  <div class="hg-cut hg-cut-oop">
                    <b>✂️ 防守切割线：</b>${renderRichText(guide.oopCutLine)}
                  </div>
                  <div class="hg-list">
                    <div class="hg-item">
                      <span class="hg-chip hg-chip-xr">⚔️ 价值反击 (X/R)</span>
                      <p>${renderRichText(guide.oopRaiseVal)}</p>
                    </div>
                    <div class="hg-item">
                      <span class="hg-chip hg-chip-bolt">⚡ 阻断半诈唬 (X/R)</span>
                      <p>${renderRichText(guide.oopRaiseBlf)}</p>
                    </div>
                    <div class="hg-item">
                      <span class="hg-chip hg-chip-call">✅ 稳健跟注抓鸡区</span>
                      <p>${renderRichText(guide.oopCall)}</p>
                    </div>
                    <div class="hg-item hg-item-red">
                      <span class="hg-chip hg-chip-red">🚨 弃牌临界 & 漏水红线</span>
                      <p>${renderRichText(guide.oopFoldRedline)}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          `
              : ''
          }
        </div>

        <div class="stage-footer between">
          <button class="btn btn-ghost" data-go-stage="dna">← 返回第 1 步</button>
          <button class="btn btn-primary" data-go-stage="lines">下一步：看不同翻牌行动线后的范围演变 →</button>
        </div>
      </section>
    `;
  }

  function renderStageLines(mc) {
    const line = mc.flopLines[state.lineIdx] || mc.flopLines[0];
    return `
      <section class="bs-stage-card">
        <div class="teacher-banner">
          <div class="tb-avatar">👨‍🏫</div>
          <div>
            <div class="tb-role">牌理私教 · 第三课：翻牌圈怎么行动，决定了谁带着「封顶范围」进转牌</div>
            <h3 class="tb-headline">切换 3 条典型翻牌行动线，看清楚双方范围是如何被过滤与重塑的</h3>
          </div>
        </div>

        <div class="line-selector">
          ${mc.flopLines.map((l, idx) => `
            <button class="line-btn ${idx === state.lineIdx ? 'active' : ''}" data-line-idx="${idx}">
              ${escapeHtml(l.title)}
            </button>
          `).join('')}
        </div>

        <div class="line-flow-grid">
          <div class="lf-card">
            <div class="lf-tag">① 范围过滤结果 (Range Filtering)</div>
            <p>${renderRichText(line.rangeShift)}</p>
          </div>
          <div class="lf-card">
            <div class="lf-tag">② 封顶与坚果状态 (Capped vs Uncapped)</div>
            <p>${renderRichText(line.capStatus)}</p>
          </div>
          <div class="lf-card lf-card-hi">
            <div class="lf-tag">③ 进入转牌的实战指导原则</div>
            <p>${renderRichText(line.turnRule)}</p>
          </div>
        </div>

        <div class="stage-footer between">
          <button class="btn btn-ghost" data-go-stage="contexts">← 返回第 2 步</button>
          <button class="btn btn-primary" data-go-stage="turns">下一步：转牌分叉罗盘（出不同转牌怎么打！）→</button>
        </div>
      </section>
    `;
  }

  function renderStageTurns(mc) {
    const turn = mc.turnRunouts[state.turnIdx] || mc.turnRunouts[0];
    const analysis = getTurnAnalysis(mc, turn);

    const trendItems = mc.turnRunouts
      .map((t, idx) => ({ t, idx }))
      .filter(({ t }) => t.turnGroup !== 'paired');
    const pairedItems = mc.turnRunouts
      .map((t, idx) => ({ t, idx }))
      .filter(({ t }) => t.turnGroup === 'paired');

    const pairedGroupLabel =
      mc.id === 'flop_jjj'
        ? '🎰 四条叠牌（公金刚落地）'
        : mc.isPairedDrawer
          ? '👯 叠牌家族（公对变公三条 · 叠单变双公对）'
          : '👯 叠牌家族（按「叠顶 → 叠中 → 叠底」顺序，一键对比范围反转！）';

    const renderTurnBtn = ({ t, idx }) => `
      <button class="turn-card-btn ${t.turnGroup === 'paired' ? 'turn-card-paired' : ''} ${idx === state.turnIdx ? 'active' : ''}" data-turn-idx="${idx}">
        <div class="tc-top">
          ${renderCards(t.card, 'md')}
          <div>
            <div class="tc-tag">${escapeHtml(t.tag)}</div>
            <div class="tc-name">${escapeHtml(t.title.split('：')[0])}</div>
          </div>
        </div>
      </button>
    `;

    return `
      <section class="bs-stage-card">
        <div class="teacher-banner">
          <div class="tb-avatar">👨‍🏫</div>
          <div>
            <div class="tb-role">牌理私教 · 第四课：转牌分叉罗盘 — 出不同性质的转牌，逻辑如何瞬间切换？</div>
            <h3 class="tb-headline">本牌面共配置 ${mc.turnRunouts.length} 张代表性转牌（分「牌面走势」与「叠牌家族」两区），系统掌握双方牌力分布切换</h3>
          </div>
        </div>

        <div class="turn-compass-groups">
          <div class="turn-group-block">
            <div class="turn-group-head">
              <span class="tg-title">🌊 牌面走势张（砖头 / 高张 / 成花 / 成顺）</span>
              <span class="tg-count">${trendItems.length} 张</span>
            </div>
            <div class="turn-compass-grid cols-${Math.min(4, Math.max(2, trendItems.length))}">
              ${trendItems.map(renderTurnBtn).join('')}
            </div>
          </div>

          ${pairedItems.length ? `
          <div class="turn-group-block turn-group-paired">
            <div class="turn-group-head">
              <span class="tg-title">${pairedGroupLabel}</span>
              <span class="tg-count">${pairedItems.length} 张</span>
            </div>
            <div class="turn-compass-grid cols-${Math.min(3, Math.max(1, pairedItems.length))}">
              ${pairedItems.map(renderTurnBtn).join('')}
            </div>
          </div>
          ` : ''}
        </div>

        <div class="turn-detail-box">
          <div class="td-head">
            <div class="td-cards">
              ${renderCards(mc.flop, 'md')}
              <span class="turn-plus">+</span>
              ${renderCards(turn.card, 'md')}
              <div>
                <h4>${escapeHtml(turn.title)}</h4>
                <span class="muted">牌面动态：${escapeHtml(analysis.texture.textureClass)}（湿润度 ${analysis.texture.wetness}/100）</span>
              </div>
            </div>
          </div>

          <div class="turn-impact-banner">
            <b>🧭 转牌核心影响：</b>${renderRichText(turn.impact)}
          </div>

          <div class="live-engine-box" style="margin-bottom:14px">
            <div class="le-head">
              <div>
                <span class="le-badge">⚡ 转牌落地后的实时 Range vs Range 漂移验证</span>
                <h4>OOP 防守方 vs IP 进攻方 — 转牌真实胜率与坚果占比</h4>
              </div>
            </div>
            ${renderRangeBreakdownBars(analysis.players)}
          </div>

          <div class="compare-two">
            <div class="cmp-box cmp-gto">
              <div class="cmp-title">⚔️ 进攻方 (IP) 策略切换</div>
              <p>${renderRichText(turn.ipPlan)}</p>
            </div>
            <div class="cmp-box">
              <div class="cmp-title">🛡️ 防守方 (OOP) 应对逻辑</div>
              <p>${renderRichText(turn.oopPlan)}</p>
            </div>
          </div>

          <div class="takeaway-box">
            <span class="takeaway-label">澳门 50/100 剥削实战要点</span>
            <p>${renderRichText(turn.macauTip)}</p>
          </div>
        </div>

        <div class="stage-footer between">
          <button class="btn btn-ghost" data-go-stage="lines">← 返回第 3 步</button>
          <button class="btn btn-primary" data-go-stage="quiz">下一步：进入 5 道半职业魔鬼验收考题！→</button>
        </div>
      </section>
    `;
  }

  function renderStageQuiz(mc, progress) {
    const passBar = Math.ceil(mc.quiz.length * 0.8); // 4/5 for pro exam!
    const allAnswered = mc.quiz.every((_, idx) => Boolean(state.quizAnswers[idx]));
    const correctCount = mc.quiz.filter((q, idx) => q.options.find((o) => o.id === state.quizAnswers[idx])?.correct).length;
    const passed = state.quizSubmitted && correctCount >= passBar;
    const prevRec = progress[mc.id];
    const letters = ['A', 'B', 'C', 'D'];

    return `
      <section class="bs-stage-card">
        <div class="teacher-banner pro-exam-banner">
          <div class="tb-avatar">🔥</div>
          <div>
            <div class="tb-role">牌理私教 · 第五课：半职业魔鬼验收（无送分项 · 4 选 1 深度陷阱 + 数学心算）</div>
            <h3 class="tb-headline">共 ${mc.quiz.length} 道高阶考题（涵盖组合计数、阻断牌对决、5%抽水赔率与剥削陷阱），答对 ≥ ${passBar} 题才算吃透 ${escapeHtml(formatBoardPretty(mc.flop))}！</h3>
          </div>
        </div>

        ${state.quizSubmitted ? `
          <div class="verdict-bar ${passed ? 'verdict-perfect' : 'verdict-leak'}">
            <div>
              <div class="verdict-title">
                ${passed
                  ? `🏆 硬核通关！你已真正吃透 ${mc.dayLabel} · ${mc.title}（${correctCount} / ${mc.quiz.length}）`
                  : `⚠️ 魔鬼验收未达标（${correctCount} / ${mc.quiz.length}，需 ≥ ${passBar} 题）—— 精读下方陷阱拆解再战！`}
              </div>
              <div class="verdict-sub">
                ${passed ? '这组高难度牌理已进入你的长期肌肉记忆，可以挑战下一个牌面！' : '每一道错题都藏着半职业玩家最常交学费的认知盲区，看懂陷阱比刷一百道简单题值钱。'}
              </div>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              <button class="btn btn-ghost btn-sm" id="retryQuizBtn">🔄 重考本牌面</button>
              ${state.boardIdx < BOARD_MASTERCLASSES.length - 1 ? `<button class="btn btn-primary btn-sm" id="nextDayBtn">进入下一类牌面 →</button>` : ''}
            </div>
          </div>
        ` : prevRec?.mastered ? `
          <div class="blocker-banner">🏆 你已通过本牌面验收（历史最高 ${prevRec.bestScore}/${mc.quiz.length}），欢迎随时重刷魔鬼新题！</div>
        ` : ''}

        <div class="diag-list">
          ${mc.quiz.map((q, qIdx) => {
            const sel = state.quizAnswers[qIdx];
            const isRight = q.options.find((o) => o.id === sel)?.correct;
            const opts = getShuffledOptions(mc.id, qIdx, q.options);
            return `
              <div class="diag-block pro-q-block">
                <div class="pro-q-meta">
                  <span class="pro-q-idx">考题 ${qIdx + 1} / ${mc.quiz.length}</span>
                  ${q.type ? `<span class="pro-q-type">${escapeHtml(q.type)}</span>` : ''}
                  ${q.cards ? `<span class="pro-q-cards"><small class="muted">手牌</small> ${renderCards(q.cards, 'xs')}</span>` : ''}
                  ${q.board ? `<span class="pro-q-cards"><small class="muted">牌面</small> ${renderCards(q.board, 'xs')}</span>` : ''}
                </div>
                <div class="diag-q">${renderRichText(q.question)}</div>
                <div class="diag-opts">
                  ${opts.map((o, oIdx) => {
                    const isSel = sel === o.id;
                    let cls = 'diag-opt';
                    if (isSel) cls += ' selected';
                    if (state.quizSubmitted) {
                      if (o.correct) cls += ' opt-correct';
                      else if (isSel) cls += ' opt-wrong';
                    }
                    return `
                      <button class="${cls}" data-q-idx="${qIdx}" data-q-opt="${o.id}" ${state.quizSubmitted ? 'disabled' : ''}>
                        <span class="opt-letter">${letters[oIdx] || '•'}</span>
                        <span>${renderRichText(o.text)}</span>
                      </button>
                    `;
                  }).join('')}
                </div>
                ${state.quizSubmitted ? `
                  <div class="quiz-explain ${isRight ? 'qe-ok' : 'qe-bad'}">
                    <b>${isRight ? '✅ 精准命中牌理：' : '💥 陷阱拆解与数学真相：'}</b>${renderRichText(q.explain)}
                  </div>
                ` : ''}
              </div>
            `;
          }).join('')}
        </div>

        ${!state.quizSubmitted ? `
          <div class="submit-row">
            <button class="btn btn-primary btn-lg" id="submitQuizBtn" ${allAnswered ? '' : 'disabled'}>
              ${allAnswered ? `提交 ${mc.quiz.length} 道魔鬼验收题，查看陷阱拆解` : `请先完成全部 ${mc.quiz.length} 道高阶考题`}
            </button>
          </div>
        ` : ''}

        <div class="stage-footer">
          <button class="btn btn-ghost" data-go-stage="turns">← 返回第 4 步转牌罗盘</button>
        </div>
      </section>
    `;
  }

  function render(container) {
    const prevDayStrip = container.querySelector('.day-cards-strip');
    const prevDayScrollLeft = prevDayStrip ? prevDayStrip.scrollLeft : 0;

    const mc = BOARD_MASTERCLASSES[state.boardIdx] || BOARD_MASTERCLASSES[0];
    const progress = loadBoardProgress();
    const masteredCount = BOARD_MASTERCLASSES.filter((b) => progress[b.id]?.mastered).length;

    let stageHtml = '';
    if (state.stage === 'dna') stageHtml = renderStageDna(mc);
    else if (state.stage === 'contexts') stageHtml = renderStageContexts(mc);
    else if (state.stage === 'lines') stageHtml = renderStageLines(mc);
    else if (state.stage === 'turns') stageHtml = renderStageTurns(mc);
    else stageHtml = renderStageQuiz(mc, progress);

    container.innerHTML = `
      <div class="board-study-shell">
        <!-- Curriculum Header & Day Selector -->
        <section class="bs-curriculum-bar">
          <div class="bs-cur-top">
            <div>
              <h2 class="bs-cur-title">📚 ${BOARD_MASTERCLASSES.length} 类母版精讲：4 大抽屉系统吃透全部翻牌面</h2>
              <p class="bs-cur-sub">从 1,755 种同构翻牌中提炼 ${BOARD_MASTERCLASSES.length} 大独立结构象限（精准对标 PioSOLVER 25 子集完备度），串起「牌面基因 → 6种构型横切 → 翻牌线 → 代表性转牌 → 半职业魔鬼验收」</p>
            </div>
            <div class="bs-progress-pill">
              已吃透牌面 <b>${masteredCount} / ${BOARD_MASTERCLASSES.length}</b>
            </div>
          </div>

          <div class="batch-tabs">
            ${BOARD_DRAWERS.map(
              (d) => `
              <button class="batch-tab ${state.batchFilter === d.num ? 'active' : ''}" data-batch="${d.num}">
                ${escapeHtml(d.tabLabel)}
              </button>`
            ).join('')}
            <button class="batch-tab ${state.batchFilter === 'all' ? 'active' : ''}" data-batch="all">全部 ${BOARD_MASTERCLASSES.length} 类总览</button>
          </div>
          ${
            state.batchFilter !== 'all'
              ? `<div class="muted" style="font-size:12px;margin:6px 0 8px">${escapeHtml(
                  BOARD_DRAWERS.find((d) => d.num === state.batchFilter)?.subtitle || ''
                )}</div>`
              : ''
          }

          <div class="day-cards-strip ${state.batchFilter === 'all' ? 'strip-all' : ''}">
            ${BOARD_MASTERCLASSES.map((b, idx) => {
              if (state.batchFilter !== 'all' && b.batch !== state.batchFilter) return '';
              const rec = progress[b.id];
              return `
                <button class="day-card ${idx === state.boardIdx ? 'active' : ''} ${rec?.mastered ? 'mastered' : ''}" data-day-idx="${idx}">
                  <div class="dc-head">
                    <span class="dc-day">${escapeHtml(b.dayLabel)}</span>
                    <span class="dc-freq">${rec?.mastered ? '🏆 ' : ''}${escapeHtml(b.freqText)}</span>
                  </div>
                  <div class="dc-cards">${renderCards(b.flop, 'xs')}</div>
                  <div class="dc-title">${escapeHtml(b.title)}</div>
                </button>
              `;
            }).join('')}
          </div>
        </section>

        <!-- 5-Stage Lesson Stepper -->
        <div class="stage-stepper">
          ${STAGES.map((st) => `
            <button class="st-btn ${state.stage === st.id ? 'active' : ''}" data-go-stage="${st.id}">
              <span class="st-num">${st.num}</span>
              <span class="st-lbl">${st.label}</span>
            </button>
          `).join('')}
        </div>

        <!-- Stage Body -->
        ${stageHtml}
      </div>
    `;

    // Restore horizontal scroll position on the top board selector strip
    const nextDayStrip = container.querySelector('.day-cards-strip');
    if (nextDayStrip && prevDayScrollLeft > 0) {
      nextDayStrip.scrollLeft = prevDayScrollLeft;
    }

    // Bind Batch switcher
    container.querySelectorAll('[data-batch]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = btn.dataset.batch === 'all' ? 'all' : Number(btn.dataset.batch);
        state.batchFilter = val;
        if (val !== 'all') {
          const cur = BOARD_MASTERCLASSES[state.boardIdx];
          if (!cur || cur.batch !== val) {
            const firstIdx = BOARD_MASTERCLASSES.findIndex((b) => b.batch === val);
            if (firstIdx >= 0) selectBoard(firstIdx);
          }
        }
        render(container);
      });
    });

    // Bind Day switcher
    container.querySelectorAll('[data-day-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectBoard(Number(btn.dataset.dayIdx));
        render(container);
      });
    });

    // Bind Stage stepper & Next/Prev buttons
    container.querySelectorAll('[data-go-stage]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.stage = btn.dataset.goStage;
        render(container);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });

    // Stage 2: Context tabs & matrix toggle
    container.querySelectorAll('[data-ctx-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.contextIdx = Number(btn.dataset.ctxIdx);
        render(container);
      });
    });
    const tblBtn = container.querySelector('#toggleCtxTableBtn');
    if (tblBtn) {
      tblBtn.addEventListener('click', () => {
        state.showContextMatrixTable = !state.showContextMatrixTable;
        render(container);
      });
    }

    // Stage 3: Flop lines
    container.querySelectorAll('[data-line-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.lineIdx = Number(btn.dataset.lineIdx);
        render(container);
      });
    });

    // Stage 4: Turn compass
    container.querySelectorAll('[data-turn-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.turnIdx = Number(btn.dataset.turnIdx);
        render(container);
        if (typeof window !== 'undefined' && window.innerWidth <= 680) {
          const detailBox = container.querySelector('.turn-detail-box');
          if (detailBox && typeof detailBox.scrollIntoView === 'function') {
            detailBox.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }
      });
    });

    // Stage 5: Quiz
    container.querySelectorAll('[data-q-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (state.quizSubmitted) return;
        state.quizAnswers[Number(btn.dataset.qIdx)] = btn.dataset.qOpt;
        render(container);
      });
    });

    const submitQuiz = container.querySelector('#submitQuizBtn');
    if (submitQuiz) {
      submitQuiz.addEventListener('click', () => {
        state.quizSubmitted = true;
        const passBar = Math.ceil(mc.quiz.length * 0.8);
        const score = mc.quiz.filter((q, idx) => q.options.find((o) => o.id === state.quizAnswers[idx])?.correct).length;
        const prog = loadBoardProgress();
        const prev = prog[mc.id] || { bestScore: 0, mastered: false };
        prog[mc.id] = {
          bestScore: Math.max(prev.bestScore, score),
          mastered: prev.mastered || score >= passBar,
          updatedAt: Date.now(),
        };
        saveBoardProgress(prog);
        render(container);
      });
    }

    const retryBtn = container.querySelector('#retryQuizBtn');
    if (retryBtn) {
      retryBtn.addEventListener('click', () => {
        state.quizAnswers = {};
        state.quizSubmitted = false;
        render(container);
      });
    }

    const nextDayBtn = container.querySelector('#nextDayBtn');
    if (nextDayBtn) {
      nextDayBtn.addEventListener('click', () => {
        if (state.boardIdx < BOARD_MASTERCLASSES.length - 1) {
          const nextIdx = state.boardIdx + 1;
          const nextBoard = BOARD_MASTERCLASSES[nextIdx];
          if (state.batchFilter !== 'all' && nextBoard) state.batchFilter = nextBoard.batch;
          selectBoard(nextIdx);
          render(container);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      });
    }
  }

  function jumpToBoard(boardId) {
    const idx = BOARD_MASTERCLASSES.findIndex((b) => b.id === boardId);
    if (idx < 0) return;
    const target = BOARD_MASTERCLASSES[idx];
    if (target && state.batchFilter !== 'all') state.batchFilter = target.batch;
    selectBoard(idx);
  }

  return { render, jumpToBoard };
}
