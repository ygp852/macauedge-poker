// MacauEdge 50/100 — River 100,000-Trial Desensitization & Human-Funnel Lab View
// Two integrated modes:
//   1) 12 Macau 50/100 River Master Scenarios (Human Behavior Funnel + 1-Click Suit Blocker Flip + 100k Parallel Universe Chart + What-If Interval)
//   2) Universal Free-Form 100k River Calculator (Post-session live hand check)

import { RIVER_CATEGORIES, RIVER_SCENARIOS } from '../data/riverScenarios.js';
import {
  HKD_PER_BB,
  analyzeWhatIfBand,
  buildActionDistributions,
  buildVillainFunnelBuckets,
  compareSuitVariants,
  formatHKD,
  formatTotalBB,
  runCustomRiverCalc,
  runParallelUniverseSim,
} from '../engine/riverSim.js';
import { escapeHtml, fmtSignedBB, renderCards } from './components.js';

const STORAGE_EXPLORED_KEY = 'macauedge_river_explored_v1';

function loadExploredSet() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_EXPLORED_KEY) || '[]');
    return new Set(Array.isArray(raw) ? raw : []);
  } catch {
    return new Set();
  }
}

function saveExploredSet(set) {
  try {
    localStorage.setItem(STORAGE_EXPLORED_KEY, JSON.stringify([...set]));
  } catch {
    // ignore quota errors
  }
}

function renderMultiCurveSvg(simResult) {
  const { results, trials } = simResult;
  const padL = 66;
  const padR = 22;
  const padT = 22;
  const padB = 30;
  const width = 760;
  const height = 248;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  let minY = 0;
  let maxY = 0;
  for (const r of results) {
    for (const pt of r.points) {
      if (pt.bb < minY) minY = pt.bb;
      if (pt.bb > maxY) maxY = pt.bb;
    }
  }
  const span = Math.max(10, maxY - minY);
  minY -= span * 0.12;
  maxY += span * 0.14;

  const toX = (n) => padL + (n / Math.max(1, trials)) * plotW;
  const toY = (bb) => padT + ((maxY - bb) / Math.max(1e-6, maxY - minY)) * plotH;

  const fmtAxisBB = (v) => {
    if (Math.abs(v) < 0.5) return '0';
    const sign = v > 0 ? '+' : '-';
    const abs = Math.abs(v);
    if (abs >= 10000) return `${sign}${(abs / 10000).toFixed(abs >= 100000 ? 0 : 1)}万BB`;
    if (abs >= 1000) return `${sign}${(abs / 1000).toFixed(1)}kBB`;
    return `${sign}${Math.round(abs)}BB`;
  };

  const yGridVals = [maxY - span * 0.08, (maxY + minY) / 2, 0, minY + span * 0.08]
    .filter((v, idx, arr) => arr.findIndex((o) => Math.abs(o - v) < span * 0.14) === idx)
    .sort((a, b) => b - a);

  const xTickFracs = [0, 0.25, 0.5, 0.75, 1];
  const fmtX = (frac) => {
    const n = Math.round(trials * frac);
    if (n === 0) return '0手';
    if (n >= 10000) return `${(n / 10000).toFixed(n % 10000 === 0 ? 0 : 1)}万手`;
    return `${n.toLocaleString()}手`;
  };

  const zeroY = toY(0);

  const pathsHtml = results
    .map((r) => {
      const d = r.points
        .map((pt, i) => `${i === 0 ? 'M' : 'L'}${toX(pt.n).toFixed(1)},${toY(pt.bb).toFixed(1)}`)
        .join(' ');
      const last = r.points[r.points.length - 1];
      const lx = toX(last.n);
      const ly = toY(last.bb);
      const isBest = r.id === simResult.bestId;
      return `
        <path d="${d}" fill="none" stroke="${r.color}" stroke-width="${isBest ? 3 : 2.1}" stroke-opacity="${isBest ? 1 : 0.88}" stroke-linejoin="round" />
        <circle cx="${lx.toFixed(1)}" cy="${ly.toFixed(1)}" r="${isBest ? 5 : 3.8}" fill="${r.color}" stroke="#090e1a" stroke-width="1.5" />
      `;
    })
    .join('');

  return `
    <div class="rv-chart-wrap">
      <div class="rv-chart-head">
        <span class="rv-chart-title">📈 ${trials.toLocaleString()} 次平行宇宙累计盈亏轨迹（澳门 50/100，1BB = 100 HKD）</span>
        <div class="rv-chart-legend">
          ${results
            .map(
              (r) => `
            <span class="rv-leg-item ${r.id === simResult.bestId ? 'best' : ''}">
              <i class="dot" style="background:${r.color}"></i>
              ${escapeHtml(r.shortLabel)} <b>${formatTotalBB(r.totalBB)}</b>
            </span>`
            )
            .join('')}
        </div>
      </div>
      <svg class="rv-chart-svg" viewBox="0 0 ${width} ${height}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="10万次累计盈亏对比曲线">
        ${yGridVals
          .map((v) => {
            const yy = toY(v);
            const isZero = Math.abs(v) < 0.001;
            return `
              <line x1="${padL}" y1="${yy.toFixed(1)}" x2="${width - padR}" y2="${yy.toFixed(1)}"
                stroke="${isZero ? 'rgba(148,163,184,0.45)' : 'rgba(148,163,184,0.14)'}"
                stroke-width="${isZero ? 1.4 : 1}"
                stroke-dasharray="${isZero ? 'none' : '4,4'}" />
              <text x="${padL - 8}" y="${(yy + 4).toFixed(1)}" text-anchor="end" font-size="10.5" fill="#94a3b8">${fmtAxisBB(v)}</text>
            `;
          })
          .join('')}
        ${xTickFracs
          .map((f) => {
            const xx = padL + f * plotW;
            return `
              <line x1="${xx.toFixed(1)}" y1="${padT}" x2="${xx.toFixed(1)}" y2="${height - padB}" stroke="rgba(148,163,184,0.08)" stroke-width="1" />
              <text x="${xx.toFixed(1)}" y="${height - 9}" text-anchor="middle" font-size="10.5" fill="#94a3b8">${fmtX(f)}</text>
            `;
          })
          .join('')}
        ${
          zeroY >= padT && zeroY <= height - padB
            ? `<text x="${width - padR}" y="${(zeroY - 5).toFixed(1)}" text-anchor="end" font-size="10" fill="#64748b">0 EV 基准线</text>`
            : ''
        }
        ${pathsHtml}
      </svg>
    </div>
  `;
}

function renderWhatIfGauge(band, lo, hi, axisLabel) {
  const maxAxis = Math.max(60, Math.min(100, Math.ceil(Math.max(hi, band.breakEvenPct) / 10) * 10 + 15));
  const loPct = Math.min(100, (lo / maxAxis) * 100);
  const hiPct = Math.min(100, (hi / maxAxis) * 100);
  const bePct = Math.min(100, (band.breakEvenPct / maxAxis) * 100);

  return `
    <div class="rv-whatif-gauge">
      <div class="rv-wg-labels">
        <span>0%</span>
        <span>${axisLabel}（临界翻转线：<b>${band.breakEvenPct.toFixed(1)}%</b>）</span>
        <span>${maxAxis}%</span>
      </div>
      <div class="rv-wg-track">
        <div class="rv-wg-band zone-${band.zone}" style="left:${loPct.toFixed(1)}%;width:${Math.max(2, hiPct - loPct).toFixed(1)}%" title="你的万一怀疑区间 ${lo}% ~ ${hi}%">
          <span>${lo}%～${hi}%</span>
        </div>
        <div class="rv-wg-be" style="left:${bePct.toFixed(1)}%" title="数学保本线 ${band.breakEvenPct.toFixed(1)}%">
          <em>${band.breakEvenPct.toFixed(1)}%</em>
        </div>
      </div>
    </div>
  `;
}

export function createRiverLabController() {
  const explored = loadExploredSet();
  const first = RIVER_SCENARIOS[0];

  function defaultFunnelMap(scenario) {
    const map = {};
    for (const f of scenario.funnels) map[f.id] = Boolean(f.defaultOn);
    return map;
  }

  const state = {
    mode: 'scenarios', // 'scenarios' | 'calculator'
    category: 'all',
    scenarioId: first.id,
    heroVariantIdx: 0,
    funnelValues: defaultFunnelMap(first),
    trials: 100000,
    seed: 20261218,
    rakeEnabled: true,
    whatIfLo: first.defaultWhatIf?.lo ?? 10,
    whatIfHi: first.defaultWhatIf?.hi ?? 25,
    // Free-form calculator state
    calcMode: 'facing_bet', // 'facing_bet' | 'own_bet'
    calcPot: 100,
    calcBet: 80,
    calcPointPct: 18,
    calcEqWhenCalled: 0,
    calcCheckEq: 12,
    calcLo: 10,
    calcHi: 25,
  };

  explored.add(first.id);
  saveExploredSet(explored);

  function getScenario() {
    return RIVER_SCENARIOS.find((s) => s.id === state.scenarioId) || RIVER_SCENARIOS[0];
  }

  function selectScenario(id) {
    const sc = RIVER_SCENARIOS.find((s) => s.id === id);
    if (!sc) return;
    state.scenarioId = sc.id;
    state.heroVariantIdx = 0;
    state.funnelValues = defaultFunnelMap(sc);
    state.whatIfLo = sc.defaultWhatIf?.lo ?? 10;
    state.whatIfHi = sc.defaultWhatIf?.hi ?? 25;
    explored.add(sc.id);
    saveExploredSet(explored);
  }

  function renderScenarioMode(container) {
    const sc = getScenario();
    const hv = sc.heroVariants[state.heroVariantIdx] || sc.heroVariants[0];
    const funnelRes = buildVillainFunnelBuckets(sc, state.funnelValues, hv.cards);
    const variantCompare = compareSuitVariants(sc, state.funnelValues);
    const actions = buildActionDistributions(sc, funnelRes, state.funnelValues, state.rakeEnabled);
    const sim = runParallelUniverseSim(actions, state.trials, state.seed);

    const bestRes = sim.results.find((r) => r.id === sim.bestId) || sim.results[0];
    const secondRes = sim.results.find((r) => r.id === sim.secondId) || sim.results[0];

    // What-if interval calibration for this scenario
    const isFacing = sc.spotType === 'facing_bet' || sc.spotType === 'facing_raise';
    const refBet = isFacing
      ? sc.villainBet
      : Math.min(sc.effStack, Math.round(sc.pot * ((sc.heroBets?.[0]?.frac) || 0.75)));
    const whatIfBand = analyzeWhatIfBand({
      mode: isFacing ? 'facing_bet' : 'own_bet',
      potBB: sc.pot,
      betBB: refBet,
      minPct: state.whatIfLo,
      maxPct: state.whatIfHi,
      eqWhenCalledPct: sc.spotType === 'bluff_jam' ? 4 : Math.round(funnelRes.heroShowdownEq * 100),
      rakeEnabled: state.rakeEnabled,
    });

    const filteredScenarios =
      state.category === 'all'
        ? RIVER_SCENARIOS
        : RIVER_SCENARIOS.filter((s) => s.category === state.category);

    const isCappedPot = sc.pot >= 100;
    const isMacauPreset = sc.funnels.every((f) => Boolean(state.funnelValues[f.id]) === Boolean(f.defaultOn));
    const isGtoPreset = sc.funnels.every((f) => Boolean(state.funnelValues[f.id]) === false);

    // Blocker diff text between Variant 0 and Variant 1
    let blockerDiffHtml = '';
    if (variantCompare) {
      const valDiff = variantCompare.v1Value - variantCompare.v0Value;
      const eqDiff = (variantCompare.v1Eq - variantCompare.v0Eq) * 100;
      blockerDiffHtml = `
        <div class="rv-blocker-diff">
          <span>🔬 <b>花色/手牌阻断实测对比</b>：切换对照组后，对手价值组合 <b>${variantCompare.v0Value.toFixed(1)} → ${variantCompare.v1Value.toFixed(1)} 组</b>（${valDiff >= 0 ? '+' : ''}${valDiff.toFixed(1)}），你对抗到达范围胜率 <b>${(variantCompare.v0Eq * 100).toFixed(1)}% → ${(variantCompare.v1Eq * 100).toFixed(1)}%</b>（${eqDiff >= 0 ? '+' : ''}${eqDiff.toFixed(1)}%）</span>
        </div>
      `;
    }

    container.innerHTML = `
      ${renderTopHeader()}

      <section class="rv-selector-card">
        <div class="rv-cat-bar">
          ${RIVER_CATEGORIES.map(
            (c) => `
            <button class="batch-tab ${state.category === c.id ? 'active' : ''}" data-cat="${c.id}">
              ${escapeHtml(c.label)}
            </button>`
          ).join('')}
        </div>
        <div class="rv-scenario-strip">
          ${filteredScenarios
            .map((item) => {
              const active = item.id === sc.id;
              const seen = explored.has(item.id);
              return `
                <button class="rv-sc-card ${active ? 'active' : ''}" data-sc="${item.id}">
                  <div class="rv-sc-top">
                    <span class="rv-sc-badge">${escapeHtml(item.badge)}</span>
                    ${seen ? '<span class="dc-done">✓</span>' : ''}
                  </div>
                  <div class="rv-sc-cards">${renderCards(item.board, 'xs')}</div>
                  <div class="rv-sc-title">${escapeHtml(item.title)}</div>
                </button>
              `;
            })
            .join('')}
        </div>
      </section>

      <section class="rv-table-card">
        <div class="rv-table-head">
          <div>
            <span class="pill pill-gold">${escapeHtml(sc.badge)}</span>
            <span class="pill">${escapeHtml(sc.positions)}</span>
            <span class="pill">${escapeHtml(sc.stackLine)}</span>
            <h2 class="rv-spot-title">${escapeHtml(sc.title)}</h2>
          </div>
          <label class="rake-toggle-pill ${state.rakeEnabled ? 'on' : ''}">
            <input type="checkbox" id="rvRakeToggle" ${state.rakeEnabled ? 'checked' : ''} />
            <span>澳门 5% 抽水(Cap 5BB)</span>
            <em class="rake-tag">${
              !state.rakeEnabled
                ? '已关'
                : isCappedPot
                  ? '底池≥100BB · 边池0%抽水'
                  : '未满Cap · 边池收5%'
            }</em>
          </label>
        </div>

        <p class="rv-story">${escapeHtml(sc.story)}</p>

        <div class="rv-felt-grid">
          <div class="rv-felt-board">
            <div class="rv-felt-lbl">河牌 5 张公共牌</div>
            <div class="rv-felt-cards">${renderCards(sc.board, 'lg')}</div>
            <div class="rv-felt-pot">
              底池 <b>${sc.pot} BB</b>（${(sc.pot * HKD_PER_BB).toLocaleString()} HKD）
              ${sc.villainBet ? ` · 对手下注 <b>${sc.villainBet} BB</b>（${(sc.villainBet * HKD_PER_BB).toLocaleString()} HKD）` : ` · 后手有效 <b>${sc.effStack} BB</b>`}
            </div>
          </div>

          <div class="rv-variant-box">
            <div class="rv-felt-lbl">🔄 一键换花色 / 手牌对照（真算阻断牌删除数）</div>
            <div class="rv-variant-btns">
              ${sc.heroVariants
                .map(
                  (v, idx) => `
                <button class="rv-var-btn ${idx === state.heroVariantIdx ? 'active' : ''}" data-variant="${idx}">
                  <div class="rv-var-top">
                    ${renderCards(v.cards, 'sm')}
                    <span class="rv-var-tag">${escapeHtml(v.tag)}</span>
                  </div>
                  <div class="rv-var-hint">${escapeHtml(v.hint)}</div>
                </button>`
                )
                .join('')}
            </div>
            ${blockerDiffHtml}
          </div>
        </div>
      </section>

      <section class="rv-funnel-card">
        <div class="rv-sec-head">
          <div>
            <h3>1. 人类行为漏斗（替代无意义的河牌 GTO 表）</h3>
            <p class="muted">勾选对手前两街犯下的真实澳门习惯，实时把对手存活到河牌的组合桶捏出真实形状。</p>
          </div>
          <div class="rv-preset-btns">
            <button class="btn-sm ${isMacauPreset ? 'btn-active-emerald' : ''}" id="rvPresetMacau">🇲🇴 澳门 50/100 现实</button>
            <button class="btn-sm ${isGtoPreset ? 'btn-active-gold' : ''}" id="rvPresetGto">🤖 理想 GTO 对手</button>
          </div>
        </div>

        <div class="rv-funnel-list">
          ${sc.funnels
            .map((f) => {
              const checked = Boolean(state.funnelValues[f.id]);
              return `
                <label class="rv-funnel-item ${checked ? 'on' : ''}">
                  <input type="checkbox" class="rv-funnel-cb" data-fid="${f.id}" ${checked ? 'checked' : ''} />
                  <div>
                    <div class="rv-fi-title">${escapeHtml(f.label)}</div>
                    <div class="rv-fi-desc">${escapeHtml(f.desc)}</div>
                  </div>
                </label>
              `;
            })
            .join('')}
        </div>

        <div class="rv-buckets-panel">
          <div class="rv-bp-head">
            <span>对手穿过前两街存活到河牌的真实组合桶（总计 <b>${funnelRes.totalCombos.toFixed(1)} 组</b>）</span>
            <span>你的手牌胜率：<b>${(funnelRes.heroShowdownEq * 100).toFixed(1)}%</b> · 被你阻断删掉 <b>${funnelRes.blockedByHeroTotal.toFixed(1)} 组</b></span>
          </div>
          <div class="rv-bucket-bars">
            ${funnelRes.buckets
              .map((b) => {
                const share = funnelRes.totalCombos > 0 ? (b.aliveCombos / funnelRes.totalCombos) * 100 : 0;
                return `
                  <div class="rv-b-row">
                    <div class="rv-b-meta">
                      <span class="rv-b-name"><i class="dot" style="background:${b.color}"></i>${escapeHtml(b.name)}</span>
                      <span class="rv-b-nums">
                        存活 <b>${b.aliveCombos.toFixed(1)} 组</b> (${share.toFixed(1)}%)
                        ${b.removedByHero > 0.05 ? `<em class="rv-blocked-tag">被你删掉 -${b.removedByHero.toFixed(1)} 组</em>` : ''}
                      </span>
                    </div>
                    <div class="rv-b-track">
                      <div class="rv-b-fill" style="width:${Math.min(100, share).toFixed(1)}%;background:${b.color}"></div>
                    </div>
                    ${b.sampleCombos.length > 0 ? `<div class="rv-b-samples">代表组合：${b.sampleCombos.join(' · ')}</div>` : ''}
                  </div>
                `;
              })
              .join('')}
          </div>
        </div>
      </section>

      <section class="rv-sim-card">
        <div class="rv-sec-head">
          <div>
            <h3>2. 平行宇宙账单对比（专治「万一这一次呢」）</h3>
            <p class="muted">先切到 100 手看短期运气怎么骗人，再切到 100,000 手看大数定律把港币账单碾平！</p>
          </div>
          <div class="rv-scale-bar">
            ${[
              { n: 100, label: '100 手（短期错觉）' },
              { n: 1000, label: '1,000 手（半年实盘）' },
              { n: 100000, label: '100,000 手（大数铁律）' },
            ]
              .map(
                (opt) => `
              <button class="rv-scale-btn ${state.trials === opt.n ? 'active' : ''}" data-trials="${opt.n}">
                ${opt.label}
              </button>`
              )
              .join('')}
            <button class="btn-sm" id="rvReseedBtn" title="换一批平行宇宙随机种子重新模拟">🎲 重摇</button>
          </div>
        </div>

        ${renderMultiCurveSvg(sim)}

        <div class="rv-action-cards">
          ${sim.results
            .map((r) => {
              const isBest = r.id === sim.bestId;
              const diffVsBestHKD = r.totalHKD - bestRes.totalHKD;
              const diffVsSecondHKD = r.totalHKD - secondRes.totalHKD;
              return `
                <div class="rv-act-card ${isBest ? 'is-best' : ''}" style="--act-accent:${r.color}">
                  <div class="rv-ac-top">
                    <span class="rv-ac-name">${escapeHtml(r.label)}</span>
                    ${isBest ? '<span class="rv-best-tag">🏆 10万手最优解</span>' : `<span class="rv-loss-tag">少赚 ${formatHKD(diffVsBestHKD)}</span>`}
                  </div>
                  <div class="rv-ac-main-num ${r.totalHKD >= 0 ? 'text-ok' : 'text-danger'}">
                    ${formatHKD(r.totalHKD)}
                  </div>
                  <div class="rv-ac-sub">
                    每手理论 EV：<b>${fmtSignedBB(r.exactEvBB)}</b>（${formatHKD(r.exactEvBB * HKD_PER_BB)}/手）
                    ${isBest ? ` · 净甩第二名 <b>${formatHKD(diffVsSecondHKD)}</b>` : ''}
                  </div>
                  <div class="rv-ac-side-effects">
                    <div class="rv-se-row">
                      <span>${escapeHtml(r.winLabel)}</span>
                      <b class="text-ok">${r.winCount.toLocaleString()} 次</b>
                    </div>
                    <div class="rv-se-row">
                      <span>${escapeHtml(r.painLabel)}</span>
                      <b class="text-warn">${r.painCount.toLocaleString()} 次</b>
                    </div>
                  </div>
                </div>
              `;
            })
            .join('')}
        </div>

        <div class="rv-deception-banner">
          <div class="rv-db-icon">🧠</div>
          <div>
            <strong>为什么你上桌总觉得「万一这一次呢」？看看数学错觉率：</strong>
            <p>
              在 <b>100 手</b>的短期样本里，次优动作「${escapeHtml(secondRes.shortLabel)}」靠运气反而赢过最优解「${escapeHtml(bestRes.shortLabel)}」的概率高达
              <b class="text-gold">${(sim.deceptionProb100 * 100).toFixed(1)}%</b>（所以偶尔抓爽一次或偷爽一次极易让人形成错误肌肉记忆）；
              但一旦拉到 <b>100,000 手</b>，次优动作翻盘的概率骤降至
              <b class="text-ok">${(sim.deceptionProb100k * 100).toFixed(2)}%</b>！
              选择最优解「<b>${escapeHtml(bestRes.shortLabel)}</b>」，必须坦然接受那 <b>${bestRes.painCount.toLocaleString()} 次</b>「${escapeHtml(bestRes.painLabel)}」——那不是你打错了，而是你稳稳多赚 <b class="text-ok">${formatHKD(sim.edgeTotalHKD)}</b> 必须支付的「数学保险费」。
            </p>
          </div>
        </div>
      </section>

      <section class="rv-whatif-card">
        <div class="rv-sec-head">
          <div>
            <h3>3. 「万一区间」安全垫雷达（不用猜准单点，拉出你的怀疑区间！）</h3>
            <p class="muted">
              ${
                isFacing
                  ? '拉动你的心理怀疑范围：从「我觉得他平时最少多少诈唬」到「万一他今天上头最多多少诈唬」，看决策会不会翻转。'
                  : '拉动你对对手弃牌率的猜测区间：从「最粘人下限」到「最爱弃上限」，看下注会不会跨过保本线。'
              }
            </p>
          </div>
        </div>

        <div class="rv-whatif-sliders">
          <label class="rv-wi-slider">
            <span>保守下限：<b>${state.whatIfLo}%</b></span>
            <input type="range" id="rvWiLo" min="0" max="85" step="1" value="${state.whatIfLo}" />
          </label>
          <label class="rv-wi-slider">
            <span>担心「万一」上限：<b>${state.whatIfHi}%</b></span>
            <input type="range" id="rvWiHi" min="0" max="90" step="1" value="${state.whatIfHi}" />
          </label>
        </div>

        ${renderWhatIfGauge(whatIfBand, Math.min(state.whatIfLo, state.whatIfHi), Math.max(state.whatIfLo, state.whatIfHi), isFacing ? '对手河牌诈唬率' : '对手弃牌率')}

        <div class="rv-verdict-box zone-${whatIfBand.zone}">
          <div class="rv-vb-title">${escapeHtml(whatIfBand.title)}</div>
          <p>${escapeHtml(whatIfBand.advice)}</p>
        </div>

        <div class="rv-antitilt-box">
          <span class="rv-at-badge">⚡ 实战锚点</span>
          <p>${escapeHtml(sc.antiTiltQuestion)}</p>
        </div>
      </section>
    `;

    bindScenarioEvents(container);
  }

  function renderCalculatorMode(container) {
    const res = runCustomRiverCalc({
      calcMode: state.calcMode,
      potBB: state.calcPot,
      betBB: state.calcBet,
      pointPct: state.calcPointPct,
      eqWhenCalledPct: state.calcEqWhenCalled,
      checkShowdownEqPct: state.calcCheckEq,
      whatIfLo: state.calcLo,
      whatIfHi: state.calcHi,
      trials: state.trials,
      rakeEnabled: state.rakeEnabled,
      seed: state.seed,
    });

    const isFacing = state.calcMode === 'facing_bet';
    const bestRes = res.sim.results.find((r) => r.id === res.sim.bestId) || res.sim.results[0];
    const secondRes = res.sim.results.find((r) => r.id === res.sim.secondId) || res.sim.results[0];

    container.innerHTML = `
      ${renderTopHeader()}

      <section class="rv-calc-card">
        <div class="rv-sec-head">
          <div>
            <h3>🧮 澳门 50/100 河牌万能 10 万次算账器</h3>
            <p class="muted">刚下桌有一手河牌还在纠结？随便填底池、下注额和你猜的「万一区间」，立刻跑 10 万次港币账单！</p>
          </div>
          <label class="rake-toggle-pill ${state.rakeEnabled ? 'on' : ''}">
            <input type="checkbox" id="rvCalcRakeToggle" ${state.rakeEnabled ? 'checked' : ''} />
            <span>澳门 5% 抽水(Cap 5BB)</span>
            <em class="rake-tag">${!state.rakeEnabled ? '已关' : state.calcPot >= 100 ? '已满Cap' : '边池抽5%'}</em>
          </label>
        </div>

        <div class="rv-calc-mode-tabs">
          <button class="batch-tab ${isFacing ? 'active' : ''}" data-cmode="facing_bet">🛡️ 面对对手下注（硬跟抓鸡 vs 冷血弃牌）</button>
          <button class="batch-tab ${!isFacing ? 'active' : ''}" data-cmode="own_bet">🗡️ 我主动下注（偷鸡 / 薄价值 vs 过牌）</button>
        </div>

        <div class="rv-calc-inputs">
          <label class="rv-inp-box">
            <span>河牌底池大小（BB）</span>
            <input type="number" id="rcPot" min="4" max="600" step="2" value="${state.calcPot}" />
            <small>= ${(state.calcPot * HKD_PER_BB).toLocaleString()} HKD</small>
          </label>
          <label class="rv-inp-box">
            <span>${isFacing ? '对手下注额（BB）' : '你准备下注额（BB）'}</span>
            <input type="number" id="rcBet" min="2" max="500" step="2" value="${state.calcBet}" />
            <small>${Math.round((state.calcBet / Math.max(1, state.calcPot)) * 100)}% 底池 · ${(state.calcBet * HKD_PER_BB).toLocaleString()} HKD</small>
          </label>
          <label class="rv-inp-box">
            <span>${isFacing ? '你估计对手真实诈唬率（%）' : '你估计对手弃牌率（%）'}</span>
            <input type="range" id="rcPoint" min="0" max="90" step="1" value="${state.calcPointPct}" />
            <small><b>${state.calcPointPct}%</b>（保本临界线：${res.band.breakEvenPct.toFixed(1)}%）</small>
          </label>
          ${
            !isFacing
              ? `
            <label class="rv-inp-box">
              <span>被跟注后你的胜率（0%=纯偷鸡，55%=薄价值）</span>
              <input type="range" id="rcEqCalled" min="0" max="100" step="1" value="${state.calcEqWhenCalled}" />
              <small><b>${state.calcEqWhenCalled}%</b></small>
            </label>
            <label class="rv-inp-box">
              <span>如果直接过牌，你的摊牌胜率（%）</span>
              <input type="range" id="rcCheckEq" min="0" max="100" step="1" value="${state.calcCheckEq}" />
              <small><b>${state.calcCheckEq}%</b></small>
            </label>
          `
              : ''
          }
        </div>

        <div class="rv-whatif-sliders">
          <label class="rv-wi-slider">
            <span>「万一区间」下限：<b>${state.calcLo}%</b></span>
            <input type="range" id="rcLo" min="0" max="85" step="1" value="${state.calcLo}" />
          </label>
          <label class="rv-wi-slider">
            <span>「万一区间」上限：<b>${state.calcHi}%</b></span>
            <input type="range" id="rcHi" min="0" max="95" step="1" value="${state.calcHi}" />
          </label>
        </div>

        ${renderWhatIfGauge(res.band, Math.min(state.calcLo, state.calcHi), Math.max(state.calcLo, state.calcHi), isFacing ? '对手河牌诈唬率' : '对手弃牌率')}

        <div class="rv-verdict-box zone-${res.band.zone}">
          <div class="rv-vb-title">${escapeHtml(res.band.title)}</div>
          <p>${escapeHtml(res.band.advice)}</p>
        </div>
      </section>

      <section class="rv-sim-card">
        <div class="rv-sec-head">
          <div>
            <h3>平行宇宙港币账单（实时 10 万次）</h3>
          </div>
          <div class="rv-scale-bar">
            ${[
              { n: 100, label: '100 手' },
              { n: 1000, label: '1,000 手' },
              { n: 100000, label: '100,000 手' },
            ]
              .map(
                (opt) => `
              <button class="rv-scale-btn ${state.trials === opt.n ? 'active' : ''}" data-trials="${opt.n}">
                ${opt.label}
              </button>`
              )
              .join('')}
            <button class="btn-sm" id="rvReseedBtn">🎲 重摇</button>
          </div>
        </div>

        ${renderMultiCurveSvg(res.sim)}

        <div class="rv-action-cards">
          ${res.sim.results
            .map((r) => {
              const isBest = r.id === res.sim.bestId;
              const diffHKD = r.totalHKD - bestRes.totalHKD;
              const advHKD = r.totalHKD - secondRes.totalHKD;
              return `
                <div class="rv-act-card ${isBest ? 'is-best' : ''}" style="--act-accent:${r.color}">
                  <div class="rv-ac-top">
                    <span class="rv-ac-name">${escapeHtml(r.label)}</span>
                    ${isBest ? '<span class="rv-best-tag">🏆 长期最优解</span>' : `<span class="rv-loss-tag">少赚 ${formatHKD(diffHKD)}</span>`}
                  </div>
                  <div class="rv-ac-main-num ${r.totalHKD >= 0 ? 'text-ok' : 'text-danger'}">
                    ${formatHKD(r.totalHKD)}
                  </div>
                  <div class="rv-ac-sub">
                    每手理论 EV：<b>${fmtSignedBB(r.exactEvBB)}</b>（${formatHKD(r.exactEvBB * HKD_PER_BB)}/手）
                    ${isBest ? ` · 净优势 <b>${formatHKD(advHKD)}</b>` : ''}
                  </div>
                  <div class="rv-ac-side-effects">
                    <div class="rv-se-row">
                      <span>${escapeHtml(r.winLabel)}</span>
                      <b class="text-ok">${r.winCount.toLocaleString()} 次</b>
                    </div>
                    <div class="rv-se-row">
                      <span>${escapeHtml(r.painLabel)}</span>
                      <b class="text-warn">${r.painCount.toLocaleString()} 次</b>
                    </div>
                  </div>
                </div>
              `;
            })
            .join('')}
        </div>
      </section>
    `;

    bindCalculatorEvents(container);
  }

  function renderTopHeader() {
    return `
      <section class="rv-hero-banner">
        <div class="rv-hb-left">
          <h2>🌊 河牌 10 万次脱敏实验室</h2>
          <p>放弃无意义的河牌 GTO 范围表：用「人类行为漏斗」还原澳门 50/100 真实组合桶，用 100,000 次平行宇宙港币账单治好「万一这一次呢」。</p>
        </div>
        <div class="rv-mode-switch">
          <button class="rv-mode-btn ${state.mode === 'scenarios' ? 'active' : ''}" data-rvmode="scenarios">
            🌊 12 大澳门河牌母版（已练 ${explored.size}/${RIVER_SCENARIOS.length}）
          </button>
          <button class="rv-mode-btn ${state.mode === 'calculator' ? 'active' : ''}" data-rvmode="calculator">
            🧮 万能 10 万次算账器
          </button>
        </div>
      </section>
    `;
  }

  function bindCommonEvents(container) {
    container.querySelectorAll('[data-rvmode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.mode = btn.dataset.rvmode;
        render(container);
      });
    });

    container.querySelectorAll('[data-trials]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.trials = Number(btn.dataset.trials) || 100000;
        render(container);
      });
    });

    const reseedBtn = container.querySelector('#rvReseedBtn');
    if (reseedBtn) {
      reseedBtn.addEventListener('click', () => {
        state.seed = (Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0;
        render(container);
      });
    }
  }

  function bindScenarioEvents(container) {
    bindCommonEvents(container);

    container.querySelectorAll('[data-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.category = btn.dataset.cat;
        const list =
          state.category === 'all'
            ? RIVER_SCENARIOS
            : RIVER_SCENARIOS.filter((s) => s.category === state.category);
        if (list.length > 0 && !list.some((s) => s.id === state.scenarioId)) {
          selectScenario(list[0].id);
        }
        render(container);
      });
    });

    container.querySelectorAll('[data-sc]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectScenario(btn.dataset.sc);
        render(container);
      });
    });

    container.querySelectorAll('[data-variant]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.heroVariantIdx = Number(btn.dataset.variant) || 0;
        render(container);
      });
    });

    const rakeToggle = container.querySelector('#rvRakeToggle');
    if (rakeToggle) {
      rakeToggle.addEventListener('change', () => {
        state.rakeEnabled = rakeToggle.checked;
        render(container);
      });
    }

    container.querySelectorAll('.rv-funnel-cb').forEach((cb) => {
      cb.addEventListener('change', () => {
        state.funnelValues[cb.dataset.fid] = cb.checked;
        render(container);
      });
    });

    const presetMacau = container.querySelector('#rvPresetMacau');
    if (presetMacau) {
      presetMacau.addEventListener('click', () => {
        state.funnelValues = defaultFunnelMap(getScenario());
        render(container);
      });
    }

    const presetGto = container.querySelector('#rvPresetGto');
    if (presetGto) {
      presetGto.addEventListener('click', () => {
        const sc = getScenario();
        const off = {};
        for (const f of sc.funnels) off[f.id] = false;
        state.funnelValues = off;
        render(container);
      });
    }

    const wiLo = container.querySelector('#rvWiLo');
    const wiHi = container.querySelector('#rvWiHi');
    if (wiLo) {
      wiLo.addEventListener('input', () => {
        state.whatIfLo = Number(wiLo.value);
        render(container);
      });
    }
    if (wiHi) {
      wiHi.addEventListener('input', () => {
        state.whatIfHi = Number(wiHi.value);
        render(container);
      });
    }
  }

  function bindCalculatorEvents(container) {
    bindCommonEvents(container);

    container.querySelectorAll('[data-cmode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.calcMode = btn.dataset.cmode;
        if (state.calcMode === 'facing_bet') {
          state.calcPointPct = 18;
          state.calcLo = 10;
          state.calcHi = 25;
        } else {
          state.calcPointPct = 55;
          state.calcEqWhenCalled = 0;
          state.calcCheckEq = 10;
          state.calcLo = 40;
          state.calcHi = 65;
        }
        render(container);
      });
    });

    const rakeToggle = container.querySelector('#rvCalcRakeToggle');
    if (rakeToggle) {
      rakeToggle.addEventListener('change', () => {
        state.rakeEnabled = rakeToggle.checked;
        render(container);
      });
    }

    const bindNum = (sel, key, minVal) => {
      const el = container.querySelector(sel);
      if (!el) return;
      el.addEventListener('change', () => {
        state[key] = Math.max(minVal, Number(el.value) || minVal);
        render(container);
      });
    };
    const bindRange = (sel, key) => {
      const el = container.querySelector(sel);
      if (!el) return;
      el.addEventListener('input', () => {
        state[key] = Number(el.value);
        render(container);
      });
    };

    bindNum('#rcPot', 'calcPot', 4);
    bindNum('#rcBet', 'calcBet', 2);
    bindRange('#rcPoint', 'calcPointPct');
    bindRange('#rcEqCalled', 'calcEqWhenCalled');
    bindRange('#rcCheckEq', 'calcCheckEq');
    bindRange('#rcLo', 'calcLo');
    bindRange('#rcHi', 'calcHi');
  }

  function render(container) {
    if (state.mode === 'calculator') {
      renderCalculatorMode(container);
    } else {
      renderScenarioMode(container);
    }
  }

  return { render };
}
