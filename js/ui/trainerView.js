// Interactive Scenario Trainer View (Thematic Tracks + Realistic Random Mix + FSRS Smart Review)
// Emphasizes mathematical principles & opponent deviation diagnosis over rote frequency memorization.

import { MACAU_ARCHETYPES, parseCards } from '../engine/cards.js';
import { analyzeMultiwaySpot } from '../engine/rangeAnalyzer.js';
import { solveSpotWithExploit } from '../engine/solver.js';
import { getDueScenarios, loadStats, recordAttempt } from '../engine/srs.js';
import { SCENARIOS, SCENARIO_TRACKS } from '../data/scenarios.js';
import { escapeHtml, fmtSignedBB, renderCards, renderFreqBar, renderRangeBreakdownBars } from './components.js';

export function createTrainerController({ onOpenSandbox }) {
  const state = {
    mode: 'track', // 'track' | 'fsrs'
    activeTrack: 'all',
    queue: [],
    currentIndex: 0,
    selectedActionId: null,
    selectedDiag: {}, // qIdx -> optId
    submitted: false,
    liveResult: null,
    liveError: null,
    shuffleSeed: 0,
  };

  function buildQueue(keepCurrentId = null) {
    let list;
    if (state.mode === 'fsrs') {
      list = getDueScenarios(SCENARIOS).map((x) => x.scenario);
    } else if (state.activeTrack === 'all') {
      list = [...SCENARIOS];
      // Deterministic-feeling shuffle for realistic Macau mixed table simulation
      for (let i = list.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [list[i], list[j]] = [list[j], list[i]];
      }
    } else {
      list = SCENARIOS.filter((s) => s.track === state.activeTrack);
    }
    state.queue = list;
    if (keepCurrentId) {
      const idx = list.findIndex((s) => s.id === keepCurrentId);
      state.currentIndex = idx >= 0 ? idx : 0;
    } else {
      state.currentIndex = 0;
    }
    resetAttemptState();
  }

  function resetAttemptState() {
    state.selectedActionId = null;
    state.selectedDiag = {};
    state.submitted = false;
    state.liveResult = null;
    state.liveError = null;
  }

  function currentScenario() {
    if (!state.queue.length) buildQueue();
    return state.queue[state.currentIndex] || SCENARIOS[0];
  }

  function runLiveVerification(sc) {
    if (!sc.liveEngine) return null;
    try {
      if (sc.liveEngine.type === 'solver') {
        const res = solveSpotWithExploit({ ...sc.liveEngine.params, iterations: 105 });
        return { type: 'solver', data: res };
      }
      if (sc.liveEngine.type === 'range') {
        const res = analyzeMultiwaySpot(sc.liveEngine.players, sc.liveEngine.board, {
          heroHand: sc.liveEngine.heroHand,
          samples: 1400,
        });
        return { type: 'range', data: res };
      }
      if (sc.liveEngine.type === 'preflop_math') {
        const m = sc.liveEngine;
        const rakeBB = Math.min(m.rakeCapBB, m.estAvgPostflopPot * m.rakePct);
        const zeroRakeNeeded = (m.callAmt / (m.potBefore + m.callAmt)) * 100;
        const rakeDragOnCallPct = (rakeBB / m.estAvgPostflopPot) * 100;
        const effectiveEqPct = m.heroRawEqVsRange * m.heroEqRealization;
        const rakedCallShare = (m.callAmt / (m.potBefore + m.callAmt - Math.min(rakeBB * 0.5, m.potBefore * 0.3))) * 100;
        return {
          type: 'preflop_math',
          data: {
            ...m,
            rakeBB,
            zeroRakeNeeded,
            rakedCallShare,
            rakeDragOnCallPct,
            effectiveEqPct,
          },
        };
      }
    } catch (err) {
      state.liveError = err.message || String(err);
    }
    return null;
  }

  function renderLiveEnginePanel(sc) {
    if (state.liveError) {
      return `<div class="live-engine-box error">引擎验证异常：${escapeHtml(state.liveError)}</div>`;
    }
    if (!state.liveResult) return '';

    if (state.liveResult.type === 'solver') {
      const r = state.liveResult.data;
      const mp = r.mathProof;
      const isDef = r.focusNode.role === 'defense';
      return `
        <div class="live-engine-box">
          <div class="le-head">
            <div>
              <span class="le-badge">⚡ 实时 DCFR + Node-Lock 引擎验证 (${r.elapsedMs}ms)</span>
              <h4>GTO 均衡解 vs 锁定「${escapeHtml(MACAU_ARCHETYPES[sc.archetype]?.shortName || '对手')}」剥削解</h4>
            </div>
            ${sc.liveEngine.sandboxPresetId ? `<button class="btn btn-accent btn-sm" data-open-sandbox="${escapeHtml(sc.liveEngine.sandboxPresetId)}">🔬 载入沙盒自由拖滑块 →</button>` : ''}
          </div>

          <div class="math-metrics-row">
            <div class="mm-card">
              <div class="mm-label">含 5% 抽水保本胜率</div>
              <div class="mm-val">${mp.rakedPotOddsPct.toFixed(1)}%</div>
              <div class="mm-sub">零抽水 ${mp.zeroRakePotOddsPct.toFixed(1)}% · 抽水 ${mp.rakeAtCallBB.toFixed(2)}BB</div>
            </div>
            <div class="mm-card">
              <div class="mm-label">${isDef ? '对手实际诈唬占比' : '对手实际弃牌率'}</div>
              <div class="mm-val ${isDef ? (mp.villainLockedBluffPct < mp.rakedPotOddsPct - 4 ? 'text-danger' : 'text-ok') : (mp.autoProfitBluff ? 'text-ok' : 'text-warn')}">
                ${isDef ? `${(mp.villainLockedBluffPct ?? 0).toFixed(1)}%` : `${(mp.villainLockedFoldPct ?? 0).toFixed(1)}%`}
              </div>
              <div class="mm-sub">
                ${isDef
                  ? `GTO 均衡 ${(mp.villainGtoBluffPct ?? 0).toFixed(1)}%`
                  : `GTO ${(mp.villainGtoFoldPct ?? 0).toFixed(1)}% · α门槛 ${mp.alphaFoldThresholdPct.toFixed(1)}%`}
              </div>
            </div>
            <div class="mm-card">
              <div class="mm-label">剥削调整额外收益</div>
              <div class="mm-val text-ok">${fmtSignedBB(r.exploitEvGain)}</div>
              <div class="mm-sub">整手范围平均 EV: ${r.gtoVsLockedEV.toFixed(2)} → ${r.exploitVsLockedEV.toFixed(2)} BB</div>
            </div>
          </div>

          <div class="dual-strat-grid">
            <div class="ds-col">
              <div class="ds-title">⚖️ 对抗均衡高手 (GTO 范围策略)</div>
              ${renderFreqBar(r.gto.actions, r.gto.totalFreq)}
            </div>
            <div class="ds-col exploit-col">
              <div class="ds-title">🎯 锁定该澳门对手漏洞后 (最优剥削策略)</div>
              ${renderFreqBar(r.exploit.actions, r.exploit.totalFreq)}
            </div>
          </div>

          ${r.flippedHands.length > 0 ? `
            <div class="flipped-mini">
              <div class="fm-title">🔥 策略剧烈翻转的代表手牌（因对手偏移必须改打法）：</div>
              <div class="fm-chips">
                ${r.flippedHands.slice(0, 5).map((f) => `
                  <span class="fm-chip">
                    <b>${escapeHtml(f.hand)}</b>
                    <span class="muted">${escapeHtml(f.gtoAction)}</span> →
                    <span class="text-ok">${escapeHtml(f.exploitAction)}</span>
                    <em class="text-gold">(${fmtSignedBB(f.evGain)})</em>
                  </span>
                `).join('')}
              </div>
            </div>
          ` : ''}
        </div>
      `;
    }

    if (state.liveResult.type === 'range') {
      const r = state.liveResult.data;
      const ha = r.heroHandAnalysis;
      return `
        <div class="live-engine-box">
          <div class="le-head">
            <div>
              <span class="le-badge">⚡ 实时 Range vs Range / 多人蒙特卡洛验证 (${r.validTrials} 次模拟)</span>
              <h4>牌面纹理：${escapeHtml(r.texture.textureClass)}（湿润度 ${r.texture.wetness}/100）</h4>
            </div>
          </div>

          <div class="texture-tags">
            ${r.texture.tags.map((t) => `<span class="tag-pill">${escapeHtml(t)}</span>`).join('')}
          </div>

          ${ha ? `
            <div class="math-metrics-row">
              <div class="mm-card">
                <div class="mm-label">Hero 当前牌型与胜率</div>
                <div class="mm-val">${ha.equity.toFixed(1)}%</div>
                <div class="mm-sub">${escapeHtml(ha.classification.label)} ${ha.classification.drawLabel ? '· ' + escapeHtml(ha.classification.drawLabel) : ''}</div>
              </div>
              <div class="mm-card">
                <div class="mm-label">移除对手强价值组合</div>
                <div class="mm-val ${ha.valBlockedPct > ha.airBlockedPct + 3 ? 'text-ok' : ''}">${ha.valBlockedPct.toFixed(1)}%</div>
                <div class="mm-sub">阻断 ${ha.blockedValCombos.toFixed(1)} 组价值牌</div>
              </div>
              <div class="mm-card">
                <div class="mm-label">移除对手弱牌/空气</div>
                <div class="mm-val ${ha.airBlockedPct > ha.valBlockedPct + 3 ? 'text-danger' : ''}">${ha.airBlockedPct.toFixed(1)}%</div>
                <div class="mm-sub">阻断 ${ha.blockedAirCombos.toFixed(1)} 组空气牌</div>
              </div>
            </div>
            <div class="blocker-banner">🧩 阻断效应评估：${escapeHtml(ha.blockerVerdict)}</div>
          ` : ''}

          ${renderRangeBreakdownBars(r.players)}
        </div>
      `;
    }

    if (state.liveResult.type === 'preflop_math') {
      const m = state.liveResult.data;
      return `
        <div class="live-engine-box">
          <div class="le-head">
            <div>
              <span class="le-badge">💰 澳门 50/100 抽水与胜率实现数学验证</span>
              <h4>5% 抽水（封顶 500 HKD = 5BB）如何改变翻前门槛</h4>
            </div>
          </div>
          <div class="math-metrics-row">
            <div class="mm-card">
              <div class="mm-label">预估翻后平均抽水</div>
              <div class="mm-val text-warn">-${m.rakeBB.toFixed(2)} BB</div>
              <div class="mm-sub">平均池 ${m.estAvgPostflopPot}BB × 5% (Cap 5BB)</div>
            </div>
            <div class="mm-card">
              <div class="mm-label">抽水抬高的底池赔率</div>
              <div class="mm-val">${m.rakedCallShare.toFixed(1)}%</div>
              <div class="mm-sub">零抽水仅需 ${m.zeroRakeNeeded.toFixed(1)}%</div>
            </div>
            <div class="mm-card">
              <div class="mm-label">有效实现胜率 (Eq × EQR)</div>
              <div class="mm-val ${m.effectiveEqPct >= m.rakedCallShare ? 'text-ok' : 'text-danger'}">${m.effectiveEqPct.toFixed(1)}%</div>
              <div class="mm-sub">原始胜率 ${m.heroRawEqVsRange.toFixed(1)}% × EQR ${(m.heroEqRealization * 100).toFixed(0)}%</div>
            </div>
          </div>
        </div>
      `;
    }

    return '';
  }

  function render(container) {
    const sc = currentScenario();
    const arch = MACAU_ARCHETYPES[sc.archetype] || MACAU_ARCHETYPES.gto;
    const stats = loadStats();
    const dueCount = getDueScenarios(SCENARIOS).filter((x) => x.status === 'due' || x.status === 'leak').length;
    const spr = sc.pot > 0 ? sc.effStack / sc.pot : 0;

    const allDiagAnswered = sc.diagnostics.every((_, idx) => Boolean(state.selectedDiag[idx]));
    const canSubmit = Boolean(state.selectedActionId) && allDiagAnswered;

    const chosenOpt = sc.options.find((o) => o.id === state.selectedActionId);
    const diagResults = sc.diagnostics.map((q, idx) => {
      const sel = state.selectedDiag[idx];
      const ok = q.options.find((o) => o.id === sel)?.correct === true;
      return { ok, sel };
    });
    const diagCorrectCount = diagResults.filter((x) => x.ok).length;

    container.innerHTML = `
      <div class="trainer-shell">
        <!-- Top Track / Mode Bar -->
        <div class="track-bar">
          <div class="track-pills">
            ${SCENARIO_TRACKS.map((t) => {
              const active = state.mode === 'track' && state.activeTrack === t.id;
              return `<button class="track-pill ${active ? 'active' : ''}" data-track="${t.id}">${escapeHtml(t.short)}</button>`;
            }).join('')}
            <button class="track-pill fsrs-pill ${state.mode === 'fsrs' ? 'active' : ''}" data-mode-fsrs>
              🧠 智能复习 ${dueCount > 0 ? `<span class="pill-count">${dueCount}</span>` : ''}
            </button>
          </div>
          <div class="queue-nav">
            <span class="q-counter">第 <b>${state.currentIndex + 1}</b> / ${state.queue.length} 题</span>
            <button class="btn btn-ghost btn-xs" data-prev-q ${state.currentIndex === 0 ? 'disabled' : ''}>← 上一题</button>
            <button class="btn btn-ghost btn-xs" data-next-q>下一题 →</button>
            ${state.activeTrack === 'all' && state.mode === 'track' ? `<button class="btn btn-ghost btn-xs" data-reshuffle>🔀 重洗</button>` : ''}
          </div>
        </div>

        <!-- Scenario Header & Live Table Context -->
        <section class="spot-card">
          <div class="spot-meta-row">
            <span class="meta-chip street-chip">${escapeHtml(sc.street)}</span>
            <span class="meta-chip">${escapeHtml(sc.stakes)}</span>
            <span class="meta-chip">有效筹码 <b>${sc.effStack} BB</b></span>
            <span class="meta-chip">底池 <b>${sc.pot} BB</b>${sc.street !== 'Preflop' ? ` · SPR <b>${spr.toFixed(1)}</b>` : ''}</span>
            <span class="meta-chip arch-chip" style="border-color:${arch.color};color:${arch.color}">
              ${escapeHtml(arch.name)} · ${escapeHtml(arch.badge)}
            </span>
          </div>

          <h2 class="spot-title">${escapeHtml(sc.title)}</h2>

          <!-- Visual Poker Table Strip -->
          <div class="table-felt">
            <div class="felt-col">
              <div class="felt-label">Hero 位置 & 手牌</div>
              <div class="felt-hero-row">
                <span class="pos-badge hero-pos">${escapeHtml(sc.heroPos)}</span>
                ${renderCards(sc.heroHand, 'lg')}
              </div>
            </div>
            <div class="felt-col felt-board-col">
              <div class="felt-label">${sc.board ? '公共牌面 (Board)' : '翻前决策 (Preflop)'}</div>
              ${sc.board ? renderCards(sc.board, 'lg') : '<span class="preflop-pill">No Flop · No Drop 规则生效</span>'}
            </div>
            <div class="felt-col">
              <div class="felt-label">对手位置与画像</div>
              <div class="felt-villain-box">
                <div class="villain-name">${escapeHtml(sc.villainPos)}</div>
                <div class="villain-tells">${escapeHtml(arch.desc)}</div>
              </div>
            </div>
          </div>

          <div class="action-story">
            <div class="story-line"><b>行动经过：</b>${escapeHtml(sc.actionLine)}</div>
            <div class="story-note">💡 <b>桌况观察：</b>${escapeHtml(sc.tableNote)}</div>
          </div>
        </section>

        <!-- Step 1: Strategic Direction -->
        <section class="step-card">
          <div class="step-header">
            <span class="step-num">STEP 1</span>
            <h3>你的战略方向选择 <small>（不纠结 66% vs 75% 细节，重在大方向与意图）</small></h3>
          </div>
          <div class="action-options">
            ${sc.options.map((opt) => {
              const selected = state.selectedActionId === opt.id;
              let cls = 'opt-btn';
              if (selected) cls += ' selected';
              if (state.submitted) {
                if (opt.isOptimal) cls += ' opt-correct';
                else if (selected) cls += ' opt-wrong';
              }
              return `
                <button class="${cls}" data-action-id="${opt.id}" ${state.submitted ? 'disabled' : ''}>
                  <span class="opt-main">${escapeHtml(opt.label)}</span>
                  ${state.submitted ? `<span class="opt-ev">${opt.isOptimal ? '✅ 最优方向 (EV Loss 0)' : `EV 损失 -${opt.evLossBB.toFixed(2)} BB`}</span>` : ''}
                </button>
              `;
            }).join('')}
          </div>
        </section>

        <!-- Step 2: Core Mathematical Principle & Opponent Deviation Diagnosis -->
        <section class="step-card">
          <div class="step-header">
            <span class="step-num step-num-gold">STEP 2 · 核心</span>
            <h3>牌理与对手偏移诊断 <small>（答对这一步才是真正理解了「为什么」）</small></h3>
          </div>
          <div class="diag-list">
            ${sc.diagnostics.map((q, qIdx) => `
              <div class="diag-block">
                <div class="diag-q"><b>Q${qIdx + 1}.</b> ${escapeHtml(q.question)}</div>
                <div class="diag-opts">
                  ${q.options.map((o) => {
                    const sel = state.selectedDiag[qIdx] === o.id;
                    let cls = 'diag-opt';
                    if (sel) cls += ' selected';
                    if (state.submitted) {
                      if (o.correct) cls += ' opt-correct';
                      else if (sel) cls += ' opt-wrong';
                    }
                    return `
                      <button class="${cls}" data-diag-q="${qIdx}" data-diag-opt="${o.id}" ${state.submitted ? 'disabled' : ''}>
                        <span class="diag-radio">${sel ? '●' : '○'}</span>
                        <span>${escapeHtml(o.text)}</span>
                      </button>
                    `;
                  }).join('')}
                </div>
              </div>
            `).join('')}
          </div>

          ${!state.submitted ? `
            <div class="submit-row">
              <button class="btn btn-primary btn-lg" data-submit-attempt ${canSubmit ? '' : 'disabled'}>
                ${canSubmit ? '揭晓数学原理与实时引擎验证' : '请先完成上方战略选择与两道牌理诊断'}
              </button>
            </div>
          ` : ''}
        </section>

        <!-- Step 3: Deep Mathematical Breakdown & Live Engine Proof -->
        ${state.submitted ? `
          <section class="reveal-card">
            <div class="verdict-bar ${chosenOpt?.isOptimal && diagCorrectCount === sc.diagnostics.length ? 'verdict-perfect' : chosenOpt?.isOptimal ? 'verdict-good' : 'verdict-leak'}">
              <div>
                <div class="verdict-title">
                  ${chosenOpt?.isOptimal
                    ? (diagCorrectCount === sc.diagnostics.length ? '🏆 动作与牌理双重透彻！' : '✅ 动作方向正确，补齐下方牌理细节！')
                    : `⚠️ 发现 EV 漏点（损失 -${(chosenOpt?.evLossBB || 0).toFixed(2)} BB），已加入 FSRS 重点复习队列`}
                </div>
                <div class="verdict-sub">
                  牌理诊断：<b>${diagCorrectCount} / ${sc.diagnostics.length}</b> · 累计已练 ${stats.totalAttempts} 题
                </div>
              </div>
              <button class="btn btn-primary" data-next-q>下一道实战场景 →</button>
            </div>

            ${renderLiveEnginePanel(sc)}

            <div class="math-proof-card">
              <h4>📐 ${escapeHtml(sc.mathBreakdown.formulaTitle)}</h4>
              <ul class="formula-list">
                ${sc.mathBreakdown.formulaLines.map((line) => `<li>${escapeHtml(line)}</li>`).join('')}
              </ul>

              <div class="compare-two">
                <div class="cmp-box cmp-gto">
                  <div class="cmp-title">⚖️ GTO 均衡基准线</div>
                  <p>${escapeHtml(sc.mathBreakdown.gtoBaseline)}</p>
                </div>
                <div class="cmp-box cmp-exploit">
                  <div class="cmp-title">🎯 针对此对手偏移的剥削逻辑</div>
                  <p>${escapeHtml(sc.mathBreakdown.exploitShift)}</p>
                </div>
              </div>

              <div class="takeaway-box">
                <span class="takeaway-label">可迁移牌理定律</span>
                <p>${escapeHtml(sc.mathBreakdown.takeawayRule)}</p>
              </div>
            </div>
          </section>
        ` : ''}
      </div>
    `;

    // Bind events
    container.querySelectorAll('[data-track]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.mode = 'track';
        state.activeTrack = btn.dataset.track;
        buildQueue();
        render(container);
      });
    });

    const fsrsBtn = container.querySelector('[data-mode-fsrs]');
    if (fsrsBtn) {
      fsrsBtn.addEventListener('click', () => {
        state.mode = 'fsrs';
        buildQueue();
        render(container);
      });
    }

    const reshuffleBtn = container.querySelector('[data-reshuffle]');
    if (reshuffleBtn) {
      reshuffleBtn.addEventListener('click', () => {
        buildQueue();
        render(container);
      });
    }

    container.querySelectorAll('[data-prev-q]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (state.currentIndex > 0) {
          state.currentIndex--;
          resetAttemptState();
          render(container);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      });
    });

    container.querySelectorAll('[data-next-q]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.currentIndex = (state.currentIndex + 1) % state.queue.length;
        resetAttemptState();
        render(container);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });

    container.querySelectorAll('[data-action-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (state.submitted) return;
        state.selectedActionId = btn.dataset.actionId;
        render(container);
      });
    });

    container.querySelectorAll('[data-diag-q]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (state.submitted) return;
        state.selectedDiag[Number(btn.dataset.diagQ)] = btn.dataset.diagOpt;
        render(container);
      });
    });

    const submitBtn = container.querySelector('[data-submit-attempt]');
    if (submitBtn) {
      submitBtn.addEventListener('click', () => {
        if (!canSubmit || state.submitted) return;
        state.submitted = true;
        const opt = sc.options.find((o) => o.id === state.selectedActionId);
        const dOk = sc.diagnostics.filter((q, idx) => q.options.find((o) => o.id === state.selectedDiag[idx])?.correct).length;
        recordAttempt(sc, {
          isOptimal: Boolean(opt?.isOptimal),
          evLossBB: opt?.evLossBB || 0,
          diagCorrectCount: dOk,
          diagTotalCount: sc.diagnostics.length,
          chosenActionLabel: opt?.label || '',
        });
        state.liveResult = runLiveVerification(sc);
        render(container);
        setTimeout(() => {
          const rev = container.querySelector('.reveal-card');
          if (rev) rev.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 40);
      });
    }

    container.querySelectorAll('[data-open-sandbox]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (onOpenSandbox) onOpenSandbox(btn.dataset.openSandbox);
      });
    });
  }

  function jumpToScenario(scenarioId) {
    state.mode = 'track';
    state.activeTrack = 'all';
    state.queue = [...SCENARIOS];
    const idx = state.queue.findIndex((s) => s.id === scenarioId);
    state.currentIndex = idx >= 0 ? idx : 0;
    resetAttemptState();
  }

  buildQueue();
  return { render, jumpToScenario };
}
