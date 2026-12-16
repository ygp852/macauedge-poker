// Interactive Mathematical Exploitative Sandbox (Live DCFR + Node-Locking + Macau 5% Cap 5BB Rake Toggle)

import { MACAU_ARCHETYPES, RANKS_DESC, gridIndexToLabel } from '../engine/cards.js';
import { analyzeMultiwaySpot } from '../engine/rangeAnalyzer.js';
import { solveSpotWithExploit } from '../engine/solver.js';
import { SANDBOX_PRESETS } from '../data/sandboxPresets.js';
import {
  actionColor,
  escapeHtml,
  fmtSignedBB,
  renderCards,
  renderFreqBar,
  renderRangeBreakdownBars,
} from './components.js';

export function createSandboxController() {
  const first = SANDBOX_PRESETS[0];
  const state = {
    presetId: first.id,
    customTitle: null,
    customStory: null,
    board: first.board,
    pot: first.pot,
    effStack: first.effStack,
    heroRole: first.heroRole,
    mode: first.mode,
    focusNodeActionIdx: first.focusNodeActionIdx ?? null,
    betFractions: [...first.betFractions],
    oopRange: first.oopRange,
    ipRange: first.ipRange,
    bluffShift: first.bluffShift,
    foldShift: first.foldShift,
    rakeEnabled: true, // Macau 5% cap 5BB default ON
    showCustomEditor: false,
    matrixView: 'both', // 'both' | 'gto' | 'exploit'
    selectedHandIdx: null,
    solveResult: null,
    rangeResult: null,
    error: null,
  };

  let debounceTimer = null;

  function loadPreset(presetId) {
    const p = SANDBOX_PRESETS.find((x) => x.id === presetId) || SANDBOX_PRESETS[0];
    state.presetId = p.id;
    state.customTitle = null;
    state.customStory = null;
    state.board = p.board;
    state.pot = p.pot;
    state.effStack = p.effStack;
    state.heroRole = p.heroRole;
    state.mode = p.mode;
    state.focusNodeActionIdx = p.focusNodeActionIdx ?? null;
    state.betFractions = [...p.betFractions];
    state.oopRange = p.oopRange;
    state.ipRange = p.ipRange;
    state.bluffShift = p.bluffShift;
    state.foldShift = p.foldShift;
    state.selectedHandIdx = null;
    recompute();
  }

  function loadCustomSpot(cfg) {
    state.presetId = '__custom_from_board__';
    state.customTitle = cfg.name || '来自每日牌面课的转牌推演';
    state.customStory = cfg.story || '';
    state.board = cfg.board;
    state.pot = cfg.pot ?? 16;
    state.effStack = cfg.effStack ?? 135;
    state.heroRole = cfg.heroRole || 'IP';
    state.mode = cfg.mode || 'ip_after_check';
    state.focusNodeActionIdx = cfg.focusNodeActionIdx ?? null;
    state.betFractions = cfg.betFractions ? [...cfg.betFractions] : [0.33, 0.75, 1.35];
    state.oopRange = cfg.oopRange;
    state.ipRange = cfg.ipRange;
    state.bluffShift = cfg.bluffShift ?? 0;
    state.foldShift = cfg.foldShift ?? 0;
    state.selectedHandIdx = null;
    recompute();
  }

  function recompute() {
    state.error = null;
    try {
      state.solveResult = solveSpotWithExploit({
        board: state.board,
        oopRange: state.oopRange,
        ipRange: state.ipRange,
        pot: Number(state.pot) || 20,
        effStack: Number(state.effStack) || 100,
        betFractions: state.betFractions,
        heroRole: state.heroRole,
        mode: state.mode,
        focusNodeActionIdx: state.focusNodeActionIdx,
        bluffShift: state.bluffShift,
        foldShift: state.foldShift,
        rakePct: state.rakeEnabled ? 0.05 : 0,
        rakeCapBB: state.rakeEnabled ? 5 : 0,
        iterations: 110,
      });

      state.rangeResult = analyzeMultiwaySpot(
        [
          { id: 'oop', name: `OOP ${state.heroRole === 'OOP' ? '(Hero)' : '(对手)'}`, range: state.oopRange },
          { id: 'ip', name: `IP ${state.heroRole === 'IP' ? '(Hero)' : '(对手)'}`, range: state.ipRange },
        ],
        state.board,
        { samples: 1000 }
      );

      // Default select the top flipped hand so user immediately sees combo-level blocker breakdown!
      if (state.selectedHandIdx === null) {
        if (state.solveResult.flippedHands.length > 0) {
          state.selectedHandIdx = state.solveResult.flippedHands[0].handIdx;
        } else {
          const firstNonEmpty = state.solveResult.gto.grid.findIndex((c) => c.weight > 0.01);
          state.selectedHandIdx = firstNonEmpty >= 0 ? firstNonEmpty : null;
        }
      }
    } catch (err) {
      state.error = err.message || String(err);
      state.solveResult = null;
    }
  }

  function buildDynamicMathNarrative(r) {
    const mp = r.mathProof;
    const isDef = r.focusNode.role === 'defense';
    const hasShift = Math.abs(state.bluffShift) > 0.04 || Math.abs(state.foldShift) > 0.04;

    if (!hasShift) {
      return {
        tone: 'info',
        title: '⚖️ 当前处于 GTO 纳什均衡基准状态',
        body: isDef
          ? `面对 ${mp.refBetAmt.toFixed(1)}BB 下注，含抽水保本胜率 ${mp.rakedPotOddsPct.toFixed(1)}%，GTO 对手下注范围里精准配置了 ${(mp.villainGtoBluffPct ?? 0).toFixed(1)}% 诈唬，使你的抓鸡边界牌处于无差异点。向右或向左拖动滑块，亲眼观察均衡如何破裂！`
          : `在均衡状态下，对手面对你打 ${mp.refBetAmt.toFixed(1)}BB 弃牌率约为 ${(mp.villainGtoFoldPct ?? 0).toFixed(1)}%（接近理论 α = ${mp.alphaFoldThresholdPct.toFixed(1)}%），让你无法靠空气自动盈利。拖动「对手弃牌偏移」滑块，看策略如何从极化转为线性或全范围压榨！`,
      };
    }

    if (isDef && mp.villainLockedBluffPct !== null) {
      if (mp.villainLockedBluffPct < mp.rakedPotOddsPct - 4) {
        return {
          tone: 'danger',
          title: `🐢 触发「诈唬不足 → MDF 崩塌」定律！`,
          body: `含抽水跟注保本需对手诈唬 ≥ ${mp.rakedPotOddsPct.toFixed(1)}%，但当前锁定对手实际诈唬占比仅 ${mp.villainLockedBluffPct.toFixed(1)}%（少了 ${(mp.rakedPotOddsPct - mp.villainLockedBluffPct).toFixed(1)}%）。所有纯抓鸡牌跟注 EV 断崖为负，求解器果断将 Hero 弃牌率从 ${(r.gto.totalFreq[0] * 100).toFixed(1)}% 拉升到 ${(r.exploit.totalFreq[0] * 100).toFixed(1)}%，整手范围净多赚 ${fmtSignedBB(r.exploitEvGain)}！`,
        };
      }
      if (mp.villainLockedBluffPct > mp.rakedPotOddsPct + 4) {
        return {
          tone: 'ok',
          title: `🔥 触发「过度诈唬 → 扩大抓鸡」定律！`,
          body: `对手实际诈唬占比高达 ${mp.villainLockedBluffPct.toFixed(1)}%，显著超过含抽水保本门槛 ${mp.rakedPotOddsPct.toFixed(1)}%！你的抓鸡牌变成高额正 EV 提款机，求解器将 Hero 跟注率大幅提升，整手范围多赚 ${fmtSignedBB(r.exploitEvGain)}（点击下方高阻断/不阻断花色组合看差异）。`,
        };
      }
    }

    if (!isDef && mp.villainLockedFoldPct !== null) {
      if (mp.autoProfitBluff) {
        return {
          tone: 'ok',
          title: `⚡ 触发「过度弃牌 → α 自动盈利」定律！`,
          body: `对手面对你下注的实际弃牌率升至 ${mp.villainLockedFoldPct.toFixed(1)}%，已突破纯空气保本门槛 α = ${mp.alphaFoldThresholdPct.toFixed(1)}%！哪怕 0% 胜率的空气诈唬也能自动印钞，求解器大幅提升了你的进攻诈唬频率，额外赚取 ${fmtSignedBB(r.exploitEvGain)}！`,
        };
      }
      if (mp.villainLockedFoldPct < mp.alphaFoldThresholdPct - 6) {
        return {
          tone: 'warn',
          title: `🐟 触发「跟注站 → 极化转纯线性重价值」定律！`,
          body: `对手实际弃牌率跌至 ${mp.villainLockedFoldPct.toFixed(1)}%（远低于纯诈唬所需 α = ${mp.alphaFoldThresholdPct.toFixed(1)}%）。求解器果断将纯空气诈唬砍到接近 0%，同时大幅扩大中等成牌的薄价值下注频率与尺度，额外榨取 ${fmtSignedBB(r.exploitEvGain)}！`,
        };
      }
    }

    return {
      tone: 'info',
      title: `🎯 已检测到对手策略偏移，剥削调整额外盈利 ${fmtSignedBB(r.exploitEvGain)}`,
      body: `相比坚持打 GTO（${r.gtoVsLockedEV.toFixed(2)} BB），针对当前锁定漏洞的最优剥削策略把整手范围期望拉升至 ${r.exploitVsLockedEV.toFixed(2)} BB（折合 +${(r.exploitEvGain * 100).toFixed(0)} BB/100）。`,
    };
  }

  function renderMatrix(summary, title, badgeClass) {
    const actions = summary.actions;
    const nA = actions.length;
    const cells = [];

    for (let r = 0; r < 13; r++) {
      for (let c = 0; c < 13; c++) {
        const idx = r * 13 + c;
        const label = gridIndexToLabel(r, c);
        const cell = summary.grid[idx];
        const isSelected = state.selectedHandIdx === idx;

        if (!cell || cell.weight < 0.01) {
          cells.push(`<div class="mcell mcell-empty ${isSelected ? 'selected' : ''}" data-hand-idx="${idx}">${label}</div>`);
          continue;
        }

        // Build horizontal stacked gradient representing exact action frequencies
        let stops = [];
        let acc = 0;
        for (let a = 0; a < nA; a++) {
          const pct = (cell.probs[a] || 0) * 100;
          if (pct < 0.2) continue;
          const col = actionColor(actions[a].kind, a);
          stops.push(`${col} ${acc.toFixed(1)}% ${(acc + pct).toFixed(1)}%`);
          acc += pct;
        }
        const bgStyle = stops.length > 0 ? `background:linear-gradient(90deg, ${stops.join(', ')})` : '';
        const titleTip = `${label}: ` + actions.map((a, i) => `${a.label} ${(cell.probs[i] * 100).toFixed(0)}% (EV ${cell.evs[i].toFixed(1)})`).join(' | ');
        cells.push(
          `<button class="mcell mcell-filled ${isSelected ? 'selected' : ''}" style="${bgStyle}" data-hand-idx="${idx}" title="${escapeHtml(titleTip)}">${label}</button>`
        );
      }
    }

    return `
      <div class="matrix-panel">
        <div class="matrix-head">
          <span class="matrix-badge ${badgeClass}">${title}</span>
          <span class="matrix-hint">点击任意手牌格查看具体花色阻断差异</span>
        </div>
        <div class="matrix-grid">${cells.join('')}</div>
      </div>
    `;
  }

  function renderComboInspector(r) {
    if (state.selectedHandIdx === null) return '';
    const gCell = r.gto.grid[state.selectedHandIdx];
    const eCell = r.exploit.grid[state.selectedHandIdx];
    if (!gCell || gCell.weight < 0.01) {
      return `<div class="combo-inspector empty">点击矩阵中带颜色的手牌（如 KJo / AQo / QJs），即可拆解其所有花色组合的 GTO vs 剥削策略与阻断牌 EV 差异。</div>`;
    }

    const [row, col] = [Math.floor(state.selectedHandIdx / 13), state.selectedHandIdx % 13];
    const handLabel = gridIndexToLabel(row, col);
    const actions = r.exploit.actions;

    // Pair up combos between GTO and Exploit
    const rows = eCell.combos.map((ec, idx) => {
      const gc = gCell.combos[idx] || ec;
      let gBest = 0, eBest = 0;
      for (let a = 1; a < actions.length; a++) {
        if (gc.probs[a] > gc.probs[gBest]) gBest = a;
        if (ec.probs[a] > ec.probs[eBest]) eBest = a;
      }
      const evCols = actions.map((a, aIdx) => {
        const evVal = ec.evs[aIdx];
        const isBestEv = evVal >= Math.max(...ec.evs) - 0.05;
        return `<td class="${isBestEv ? 'best-ev' : ''}">${evVal.toFixed(2)}</td>`;
      }).join('');

      return `
        <tr>
          <td class="combo-cards-td">${renderCards([ec.c1, ec.c2], 'xs')}</td>
          <td class="muted">${escapeHtml(ec.bucket)}</td>
          <td><span class="mini-act" style="border-color:${actionColor(actions[gBest].kind, gBest)}">${escapeHtml(actions[gBest].label)} ${(gc.probs[gBest] * 100).toFixed(0)}%</span></td>
          <td><span class="mini-act strong" style="background:${actionColor(actions[eBest].kind, eBest)}22;border-color:${actionColor(actions[eBest].kind, eBest)}">${escapeHtml(actions[eBest].label)} ${(ec.probs[eBest] * 100).toFixed(0)}%</span></td>
          ${evCols}
        </tr>
      `;
    }).join('');

    return `
      <div class="combo-inspector">
        <div class="ci-head">
          <h4>🔍 花色阻断微观透视：<b>${handLabel}</b>（共 ${eCell.combos.length} 组可用组合）</h4>
          <span class="muted">观察同手牌不同花色如何因「阻断对手价值 vs 阻断对手诈唬」产生巨大 EV 差距</span>
        </div>
        <div class="table-scroll">
          <table class="ci-table">
            <thead>
              <tr>
                <th>具体花色</th>
                <th>牌型档位</th>
                <th>GTO 主动作</th>
                <th>剥削最优动作</th>
                ${actions.map((a) => `<th>${escapeHtml(a.label)} EV</th>`).join('')}
              </tr>
            </thead>
            <tbody>${rows}</tbody>
          </table>
        </div>
      </div>
    `;
  }

  function render(container) {
    if (!state.solveResult && !state.error) recompute();
    const preset = SANDBOX_PRESETS.find((x) => x.id === state.presetId) || SANDBOX_PRESETS[0];
    const r = state.solveResult;
    const narrative = r ? buildDynamicMathNarrative(r) : null;

    const bluffPctLabel = state.bluffShift === 0
      ? '0% (GTO 均衡)'
      : state.bluffShift < 0
        ? `${Math.round(state.bluffShift * 100)}% (诈唬不足)`
        : `+${Math.round(state.bluffShift * 100)}% (过度诈唬)`;

    const foldPctLabel = state.foldShift === 0
      ? '0% (GTO 均衡)'
      : state.foldShift < 0
        ? `${Math.round(state.foldShift * 100)}% (铁头跟注站)`
        : `+${Math.round(state.foldShift * 100)}% (过度弃牌)`;

    container.innerHTML = `
      <div class="sandbox-shell">
        <!-- Preset Strip -->
        <div class="preset-bar">
          <div class="preset-list">
            ${SANDBOX_PRESETS.map((p) => `
              <button class="preset-btn ${p.id === state.presetId ? 'active' : ''}" data-preset="${p.id}">
                <span class="pb-name">${escapeHtml(p.name)}</span>
                <span class="pb-tag">${escapeHtml(p.tag)}</span>
              </button>
            `).join('')}
          </div>
        </div>

        <!-- Spot Summary & Controls Panel -->
        <section class="sb-control-card">
          <div class="sb-top-row">
            <div class="sb-board-info">
              <div class="sb-meta-pills">
                <span class="meta-chip street-chip">${state.board.length / 2 === 5 ? 'River' : 'Turn'}</span>
                <span class="meta-chip">Hero: <b>${state.heroRole}</b></span>
                <span class="meta-chip">底池 <b>${state.pot} BB</b></span>
                <span class="meta-chip">有效后手 <b>${state.effStack} BB</b> (SPR ${(state.effStack / Math.max(1, state.pot)).toFixed(1)})</span>
                ${r ? `<span class="meta-chip ok-chip">⚡ DCFR 求解 ${r.elapsedMs}ms</span>` : ''}
              </div>
              <div class="sb-cards-line">
                ${renderCards(state.board, 'md')}
                <p class="sb-story">${state.customTitle ? `<b class="text-gold">[${escapeHtml(state.customTitle)}]</b> ` : ''}${escapeHtml(state.customStory || preset.story)}</p>
              </div>
            </div>
            <div class="sb-top-actions">
              <label class="rake-toggle" title="切换澳门 5% 抽水 (Cap 500 HKD = 5BB) 与零抽水，实时观察底池赔率与 EV 偏移">
                <input type="checkbox" id="sbRakeToggle" ${state.rakeEnabled ? 'checked' : ''} />
                <span class="rt-track"></span>
                <span class="rt-text">澳门抽水 5% (Cap 5BB)</span>
              </label>
              <button class="btn btn-ghost btn-xs" id="sbToggleEditor">
                ${state.showCustomEditor ? '▲ 收起自定义参数' : '⚙️ 自定义牌面 / 筹码 / 范围'}
              </button>
            </div>
          </div>

          ${state.showCustomEditor ? `
            <div class="custom-editor">
              <div class="ce-grid">
                <label>公共牌 (4张转牌/5张河牌)
                  <input type="text" id="ceBoard" value="${escapeHtml(state.board)}" placeholder="例如 Ks9h4d2c7s" />
                </label>
                <label>当前底池 (BB)
                  <input type="number" id="cePot" value="${state.pot}" min="2" max="400" step="1" />
                </label>
                <label>有效剩余筹码 (BB)
                  <input type="number" id="ceStack" value="${state.effStack}" min="5" max="500" step="5" />
                </label>
                <label>Hero 视角
                  <select id="ceHeroRole">
                    <option value="OOP" ${state.heroRole === 'OOP' ? 'selected' : ''}>OOP (先行动/防守方)</option>
                    <option value="IP" ${state.heroRole === 'IP' ? 'selected' : ''}>IP (后行动/位置优势)</option>
                  </select>
                </label>
                <label>节点模式
                  <select id="ceMode">
                    <option value="ip_after_check" ${state.mode === 'ip_after_check' ? 'selected' : ''}>OOP过牌 → IP进攻 / OOP防守</option>
                    <option value="oop_first" ${state.mode === 'oop_first' ? 'selected' : ''}>OOP 先行动 (含主动领打 Donk)</option>
                  </select>
                </label>
              </div>
              <div class="ce-ranges">
                <label>OOP 范围
                  <textarea id="ceOopRange" rows="2">${escapeHtml(state.oopRange)}</textarea>
                </label>
                <label>IP 范围
                  <textarea id="ceIpRange" rows="2">${escapeHtml(state.ipRange)}</textarea>
                </label>
              </div>
              <div class="ce-footer">
                <button class="btn btn-primary btn-sm" id="ceApplyBtn">应用并重新 DCFR 求解</button>
              </div>
            </div>
          ` : ''}

          <!-- Core Sliders Box -->
          <div class="sliders-panel">
            <div class="arch-quick-row">
              <span class="aq-label">一键切换澳门对手画像：</span>
              ${Object.values(MACAU_ARCHETYPES).map((a) => {
                const isMatch = Math.abs(state.bluffShift - a.bluffShift) < 0.06 && Math.abs(state.foldShift - a.foldShift) < 0.06;
                return `<button class="arch-btn ${isMatch ? 'active' : ''}" style="--ac:${a.color}" data-arch="${a.id}">${escapeHtml(a.shortName)}</button>`;
              }).join('')}
            </div>

            <div class="sliders-grid">
              <div class="slider-box">
                <div class="sl-head">
                  <span class="sl-title">🎭 对手诈唬偏移 (Bluff Frequency)</span>
                  <span class="sl-val ${state.bluffShift < -0.15 ? 'text-danger' : state.bluffShift > 0.15 ? 'text-ok' : ''}" id="bluffValText">${bluffPctLabel}</span>
                </div>
                <input type="range" id="sbBluffSlider" min="-1" max="1" step="0.05" value="${state.bluffShift}" />
                <div class="sl-scale">
                  <span>🐢 -100% 绝不诈唬</span>
                  <span>⚖️ GTO 均衡</span>
                  <span>🔥 +100% 疯狂过诈</span>
                </div>
              </div>

              <div class="slider-box">
                <div class="sl-head">
                  <span class="sl-title">🛡️ 对手弃牌偏移 (Fold Frequency)</span>
                  <span class="sl-val ${state.foldShift < -0.15 ? 'text-warn' : state.foldShift > 0.15 ? 'text-ok' : ''}" id="foldValText">${foldPctLabel}</span>
                </div>
                <input type="range" id="sbFoldSlider" min="-1" max="1" step="0.05" value="${state.foldShift}" />
                <div class="sl-scale">
                  <span>🐟 -100% 铁头跟注站</span>
                  <span>⚖️ GTO 均衡</span>
                  <span>⚡ +100% 极易弃牌</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        ${state.error ? `<div class="live-engine-box error">求解失败：${escapeHtml(state.error)}</div>` : ''}

        ${r ? `
          <!-- Live Dynamic Mathematical Principle Banner -->
          <section class="narrative-banner tone-${narrative.tone}">
            <div class="nb-title">${narrative.title}</div>
            <p class="nb-body">${narrative.body}</p>
          </section>

          <!-- 4 Live Mathematical Proof KPI Cards -->
          <section class="sb-kpi-grid">
            <div class="mm-card">
              <div class="mm-label">底池赔率（保本所需胜率）</div>
              <div class="mm-val">${r.mathProof.rakedPotOddsPct.toFixed(1)}%</div>
              <div class="mm-sub">
                ${state.rakeEnabled
                  ? `含 5% 抽水 (-${r.mathProof.rakeAtCallBB.toFixed(2)}BB) · 零抽水为 ${r.mathProof.zeroRakePotOddsPct.toFixed(1)}%`
                  : `当前已关闭抽水 · 澳门实局将抬高门槛`}
              </div>
            </div>

            <div class="mm-card">
              <div class="mm-label">理论 MDF / 诈唬 α 门槛</div>
              <div class="mm-val">${r.mathProof.mdfPct.toFixed(1)}% / ${r.mathProof.alphaFoldThresholdPct.toFixed(1)}%</div>
              <div class="mm-sub">防守需 MDF ${r.mathProof.mdfPct.toFixed(1)}% · 纯空气下注需弃 ≥ ${r.mathProof.alphaFoldThresholdPct.toFixed(1)}%</div>
            </div>

            <div class="mm-card">
              <div class="mm-label">${r.focusNode.role === 'defense' ? '对手下注范围实际诈唬占比' : '对手面对下注实际弃牌率'}</div>
              <div class="mm-val ${r.focusNode.role === 'defense'
                ? (r.mathProof.villainLockedBluffPct < r.mathProof.rakedPotOddsPct - 4 ? 'text-danger' : 'text-ok')
                : (r.mathProof.autoProfitBluff ? 'text-ok' : 'text-warn')}">
                ${r.focusNode.role === 'defense'
                  ? `${(r.mathProof.villainLockedBluffPct ?? 0).toFixed(1)}%`
                  : `${(r.mathProof.villainLockedFoldPct ?? 0).toFixed(1)}%`}
              </div>
              <div class="mm-sub">
                ${r.focusNode.role === 'defense'
                  ? `GTO 均衡为 ${(r.mathProof.villainGtoBluffPct ?? 0).toFixed(1)}%（偏离 ${((r.mathProof.villainLockedBluffPct ?? 0) - (r.mathProof.villainGtoBluffPct ?? 0)).toFixed(1)}%）`
                  : `GTO 均衡为 ${(r.mathProof.villainGtoFoldPct ?? 0).toFixed(1)}% ${r.mathProof.autoProfitBluff ? '· ⚡ 已触发自动盈利' : ''}`}
              </div>
            </div>

            <div class="mm-card highlight-ev-card">
              <div class="mm-label">剥削调整净增 EV</div>
              <div class="mm-val text-ok">${fmtSignedBB(r.exploitEvGain)}</div>
              <div class="mm-sub">
                GTO 打法 ${r.gtoVsLockedEV.toFixed(2)} BB → 剥削打法 ${r.exploitVsLockedEV.toFixed(2)} BB（+${(r.exploitEvGain * 100).toFixed(0)} BB/100）
              </div>
            </div>
          </section>

          <!-- Overall Range Strategy Shift Comparison -->
          <section class="sb-compare-card">
            <div class="dual-strat-grid">
              <div class="ds-col">
                <div class="ds-title">⚖️ Hero GTO 均衡总频率（${r.heroRole} · ${r.focusNode.role === 'defense' ? `面对 ${r.focusNode.facingBet.toFixed(1)}BB 下注` : '主动决策'}）</div>
                ${renderFreqBar(r.gto.actions, r.gto.totalFreq)}
              </div>
              <div class="ds-col exploit-col">
                <div class="ds-title">🎯 Hero 最优剥削总频率（针对当前滑块偏移）</div>
                ${renderFreqBar(r.exploit.actions, r.exploit.totalFreq)}
              </div>
            </div>

            <div class="villain-shift-strip">
              <div class="vs-col">
                <span class="vs-lbl">🔍 ${escapeHtml(r.villainComparison.nodeLabel)} · GTO 基准</span>
                ${renderFreqBar(r.villainComparison.gto.actions, r.villainComparison.gto.totalFreq, true)}
              </div>
              <div class="vs-col">
                <span class="vs-lbl">🔒 ${escapeHtml(r.villainComparison.nodeLabel)} · 当前锁定状态</span>
                ${renderFreqBar(r.villainComparison.locked.actions, r.villainComparison.locked.totalFreq, true)}
              </div>
            </div>
          </section>

          <!-- Top Flipped Hands -->
          ${r.flippedHands.length > 0 ? `
            <section class="sb-flipped-card">
              <div class="sf-head">
                <h4>🔥 因对手偏移而策略剧烈翻转的手牌（点击查看具体花色组合与阻断牌 EV）</h4>
                <span class="muted">按单手剥削 EV 增量排序</span>
              </div>
              <div class="flipped-cards-grid">
                ${r.flippedHands.slice(0, 8).map((f) => `
                  <button class="flip-item ${state.selectedHandIdx === f.handIdx ? 'active' : ''}" data-hand-idx="${f.handIdx}">
                    <div class="fi-top">
                      <span class="fi-hand">${escapeHtml(f.hand)}</span>
                      <span class="fi-gain text-ok">${fmtSignedBB(f.evGain)}</span>
                    </div>
                    <div class="fi-bucket">${escapeHtml(f.bucket)}</div>
                    <div class="fi-shift">
                      <span class="muted">${escapeHtml(f.gtoAction)} ${(f.gtoProb * 100).toFixed(0)}%</span>
                      <span>→</span>
                      <b class="text-gold">${escapeHtml(f.exploitAction)} ${(f.exploitProb * 100).toFixed(0)}%</b>
                    </div>
                  </button>
                `).join('')}
              </div>
            </section>
          ` : ''}

          <!-- 13x13 Dual Matrices + Combo Blocker Inspector -->
          <section class="sb-matrix-section">
            <div class="matrix-toolbar">
              <h4>📊 13×13 范围策略对比矩阵（Hero: ${r.heroRole}）</h4>
              <div class="seg-btns">
                <button class="seg-btn ${state.matrixView === 'both' ? 'active' : ''}" data-mview="both">双视图对照</button>
                <button class="seg-btn ${state.matrixView === 'exploit' ? 'active' : ''}" data-mview="exploit">仅剥削解</button>
                <button class="seg-btn ${state.matrixView === 'gto' ? 'active' : ''}" data-mview="gto">仅 GTO</button>
              </div>
            </div>

            <div class="matrix-legend-bar">
              ${r.exploit.actions.map((a, idx) => `<span class="freq-pill"><i class="dot" style="background:${actionColor(a.kind, idx)}"></i>${escapeHtml(a.label)}</span>`).join('')}
            </div>

            <div class="matrices-wrap view-${state.matrixView}">
              ${state.matrixView !== 'exploit' ? renderMatrix(r.gto, '⚖️ GTO 均衡解', 'badge-gto') : ''}
              ${state.matrixView !== 'gto' ? renderMatrix(r.exploit, '🎯 锁定对手漏洞 · 剥削解', 'badge-exploit') : ''}
            </div>

            ${renderComboInspector(r)}
          </section>

          <!-- Range vs Range Structural Comparison -->
          ${state.rangeResult ? `
            <section class="sb-range-section">
              <div class="sf-head">
                <h4>🧱 双方范围结构 & 坚果优势透视（${escapeHtml(state.rangeResult.texture.textureClass)} · 湿润度 ${state.rangeResult.texture.wetness}/100）</h4>
                <span class="muted">看清谁有范围优势、谁有坚果优势、谁被封顶</span>
              </div>
              <p class="texture-hint">${escapeHtml(state.rangeResult.texture.principleHint)}</p>
              ${renderRangeBreakdownBars(state.rangeResult.players)}
            </section>
          ` : ''}
        ` : ''}
      </div>
    `;

    // Bind events
    container.querySelectorAll('[data-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        loadPreset(btn.dataset.preset);
        render(container);
      });
    });

    const rakeToggle = container.querySelector('#sbRakeToggle');
    if (rakeToggle) {
      rakeToggle.addEventListener('change', () => {
        state.rakeEnabled = rakeToggle.checked;
        recompute();
        render(container);
      });
    }

    const editorToggle = container.querySelector('#sbToggleEditor');
    if (editorToggle) {
      editorToggle.addEventListener('click', () => {
        state.showCustomEditor = !state.showCustomEditor;
        render(container);
      });
    }

    const applyBtn = container.querySelector('#ceApplyBtn');
    if (applyBtn) {
      applyBtn.addEventListener('click', () => {
        state.board = container.querySelector('#ceBoard').value.trim();
        state.pot = Math.max(2, Number(container.querySelector('#cePot').value) || 20);
        state.effStack = Math.max(5, Number(container.querySelector('#ceStack').value) || 100);
        state.heroRole = container.querySelector('#ceHeroRole').value;
        state.mode = container.querySelector('#ceMode').value;
        state.oopRange = container.querySelector('#ceOopRange').value.trim();
        state.ipRange = container.querySelector('#ceIpRange').value.trim();
        state.focusNodeActionIdx = null;
        state.selectedHandIdx = null;
        recompute();
        render(container);
      });
    }

    container.querySelectorAll('[data-arch]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const a = MACAU_ARCHETYPES[btn.dataset.arch];
        if (!a) return;
        state.bluffShift = a.bluffShift;
        state.foldShift = a.foldShift;
        recompute();
        render(container);
      });
    });

    const bluffSlider = container.querySelector('#sbBluffSlider');
    const foldSlider = container.querySelector('#sbFoldSlider');
    const onSliderInput = () => {
      state.bluffShift = Number(bluffSlider.value);
      state.foldShift = Number(foldSlider.value);
      const bv = container.querySelector('#bluffValText');
      const fv = container.querySelector('#foldValText');
      if (bv) bv.textContent = state.bluffShift === 0 ? '0% (GTO 均衡)' : `${state.bluffShift > 0 ? '+' : ''}${Math.round(state.bluffShift * 100)}%`;
      if (fv) fv.textContent = state.foldShift === 0 ? '0% (GTO 均衡)' : `${state.foldShift > 0 ? '+' : ''}${Math.round(state.foldShift * 100)}%`;

      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        recompute();
        render(container);
      }, 120);
    };
    if (bluffSlider) bluffSlider.addEventListener('input', onSliderInput);
    if (foldSlider) foldSlider.addEventListener('input', onSliderInput);

    container.querySelectorAll('[data-mview]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.matrixView = btn.dataset.mview;
        render(container);
      });
    });

    container.querySelectorAll('[data-hand-idx]').forEach((el) => {
      el.addEventListener('click', () => {
        state.selectedHandIdx = Number(el.dataset.handIdx);
        render(container);
      });
    });
  }

  return { render, loadPreset, loadCustomSpot };
}
