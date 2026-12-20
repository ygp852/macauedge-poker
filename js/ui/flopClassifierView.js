// MacauEdge 50/100 — Temporary Phase-Training Module: 1,755 Flops -> 25 Archetypes Classifier & Drill
// Self-contained module (easily removable later once the player masters instant board recognition).

import { BOARD_DRAWERS, HIGH_MONOTONE_CALIBRATION_NOTE, PAIRED_FLUSH_FILTER_NOTE } from '../data/boardTaxonomy.js';
import {
  ARCHETYPE_GROUPS,
  ARCHETYPE_MAP,
  FLOP_ARCHETYPES_25,
  buildSmartChoices,
  classifyFlopTo25,
  dealRandomFlop,
  formatFlopCode,
  getFull1755Catalog,
  sampleFlopsForArchetype,
} from '../engine/flopClassifier.js';
import { escapeHtml, formatBoardPretty, renderCards, renderRichText } from './components.js';

const STORAGE_STATS_KEY = 'macauedge_flop_classify_stats_v1';

function loadStats() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_STATS_KEY) || '{}');
    return {
      total: Number(raw.total) || 0,
      correct: Number(raw.correct) || 0,
      streak: Number(raw.streak) || 0,
      bestStreak: Number(raw.bestStreak) || 0,
      mistakes: Array.isArray(raw.mistakes) ? raw.mistakes.slice(0, 8) : [],
    };
  } catch {
    return { total: 0, correct: 0, streak: 0, bestStreak: 0, mistakes: [] };
  }
}

function saveStats(stats) {
  try {
    localStorage.setItem(STORAGE_STATS_KEY, JSON.stringify(stats));
  } catch {
    // ignore quota errors
  }
}

export function createFlopClassifierController({ onJumpBoard, onJumpBbBoard } = {}) {
  const catalog = getFull1755Catalog();
  const stats = loadStats();

  const state = {
    mode: 'drill', // 'map' | 'drill'
    mapGroup: 'all',
    lookupInput: 'Qh8d3c',
    lookupResult: null,
    lookupError: null,
    sampleSeedTick: 0,
    // Drill state
    difficulty: 'choice4', // 'choice4' | 'all24'
    drillGroup: 'all',
    currentDeal: null,
    choices4: [],
    pickedId: null,
  };

  function runLookup(rawStr) {
    state.lookupInput = rawStr;
    state.lookupError = null;
    try {
      state.lookupResult = classifyFlopTo25(rawStr);
    } catch (err) {
      state.lookupResult = null;
      state.lookupError = `格式有误：请输入 3 张互不相同的牌（支持 Qh8d3c、10s 9h 4d 或 K♠9♥4♦）。${err?.message || ''}`;
    }
  }

  function dealNext() {
    const deal = dealRandomFlop({ groupFilter: state.drillGroup });
    state.currentDeal = deal;
    state.choices4 = buildSmartChoices(deal.archetype.id);
    state.pickedId = null;
  }

  runLookup(state.lookupInput);
  dealNext();

  function renderSubNoteBanner(subNote) {
    if (!subNote) return '';
    if (subNote.isVariant) {
      return `
        <div class="fc-nuance-live">
          <div class="fc-nl-head">
            <span class="fc-big-badge">⚡ 大桶微调提示</span>
            <b>${escapeHtml(subNote.tag)}</b>
          </div>
          <div class="fc-nl-body">${escapeHtml(subNote.direction)}</div>
        </div>
      `;
    }
    return `
      <div class="fc-nuance-std">
        <span class="fc-std-dot">✅</span>
        <span><b>${escapeHtml(subNote.tag)}</b>：${escapeHtml(subNote.direction)}</span>
      </div>
    `;
  }

  function renderPairedFlushBanner(pairedFlushNote) {
    if (!pairedFlushNote) return '';
    return `
      <div class="paired-flush-box" style="margin-top:8px">
        <div class="pfb-title">${escapeHtml(pairedFlushNote.title)}</div>
        <p>${renderRichText(pairedFlushNote.summary)}</p>
      </div>
    `;
  }

  function renderHero() {
    const acc = stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0;
    return `
      <section class="fc-hero-banner">
        <div class="fc-hb-left">
          <div class="fc-stage-tag">⏳ 阶段性专项特训 · 对标 PioSOLVER 25 子集</div>
          <h2>🧩 1,755 牌面 → 25 类归属速判</h2>
          <p>把德州扑克全部 <b>1,755 种战略翻牌</b>（22,100 种真实发牌）100% 无缝隙映射到你的 25 个终极母版类里：先看懂 4 抽屉秒判树，再用随机发牌练成 2 秒肌肉反射。</p>
        </div>
        <div class="rv-mode-switch">
          <button class="rv-mode-btn ${state.mode === 'map' ? 'active' : ''}" data-fcmode="map">
            🗺️ 25 类全景图谱（1,755 种全覆盖）
          </button>
          <button class="rv-mode-btn ${state.mode === 'drill' ? 'active' : ''}" data-fcmode="drill">
            ⚡ 随机发牌归类特训${stats.total > 0 ? `（${acc}%）` : ''}
          </button>
        </div>
      </section>
    `;
  }

  function renderMapMode(container) {
    const visibleArchs =
      state.mapGroup === 'all'
        ? FLOP_ARCHETYPES_25
        : state.mapGroup === 'big5'
          ? FLOP_ARCHETYPES_25.filter((a) => a.isBigBucket)
          : FLOP_ARCHETYPES_25.filter((a) => a.drawerId === state.mapGroup);

    const renderArchCard = (arch) => {
      const b = catalog.byArchetype[arch.id];
      const samples = sampleFlopsForArchetype(arch.id, 4);
      return `
        <div class="fc-arch-card">
          <div class="fc-ac-head">
            <div class="fc-ac-title-wrap">
              <span class="dc-day">${escapeHtml(arch.dayLabel)}</span>
              <span class="fc-ac-name">${escapeHtml(arch.title)}</span>
              ${arch.bucketNotes ? '<span class="fc-big-badge">大桶·含微调</span>' : ''}
            </div>
            <span class="fc-ac-stat">
              <b>${b.strategicCount}</b> 种 · <span class="dc-freq">占 ${escapeHtml(arch.freqText)}</span>
            </span>
          </div>
          <div class="fc-ac-rep">
            <span class="muted">母版：</span>
            ${renderCards(arch.repFlop, 'xs')}
            <span class="fc-cue-pill">${escapeHtml(arch.quickCue)}</span>
          </div>
          <p class="fc-ac-rule">${escapeHtml(arch.rule)}</p>
          <div class="fc-ac-samples">
            <span class="muted">同家族随机牌面：</span>
            <div class="fc-sample-chips">
              ${samples
                .map((cards) => `<span class="fc-s-chip">${renderCards(cards, 'xs')}</span>`)
                .join('')}
            </div>
          </div>
          ${
            arch.bucketNotes
              ? `
                <div class="fc-nuance-box">
                  <div class="fc-nb-title">🔧 桶内微调方向（保持 25 类极简不拆，刷到下列变体时略调）：</div>
                  ${arch.bucketNotes
                    .map(
                      (n) =>
                        `<div class="fc-nb-item"><b>${escapeHtml(n.tag)}</b>：${escapeHtml(n.tip)}</div>`
                    )
                    .join('')}
                </div>
              `
              : arch.isHighMonotone
                ? `
                <div class="paired-flush-box" style="margin-top:8px">
                  <div class="pfb-title">${escapeHtml(HIGH_MONOTONE_CALIBRATION_NOTE.title)}</div>
                  <p>${renderRichText(HIGH_MONOTONE_CALIBRATION_NOTE.summary)}</p>
                </div>
              `
                : ''
          }
          <div class="fc-ac-links">
            <button class="btn-sm" data-jump-board="${arch.id}">📚 每日牌面</button>
            <button class="btn-sm" data-jump-bb="${arch.id}">🛡️ 大盲视角</button>
          </div>
        </div>
      `;
    };

    const renderDrawerSection = (drawer) => {
      const list = visibleArchs.filter((a) => a.drawerId === drawer.id);
      if (list.length === 0) return '';
      // Group cards inside this drawer by subGroup (so Rainbow <-> Two-tone sit side-by-side!)
      const subOrder = [];
      for (const a of list) {
        if (!subOrder.includes(a.subGroup)) subOrder.push(a.subGroup);
      }
      return `
        <div class="fc-group-block">
          <div class="fc-drawer-head">
            <h4 class="fc-group-title">${escapeHtml(drawer.fullTitle)}</h4>
            <div class="muted" style="font-size:12px">${escapeHtml(drawer.subtitle)}</div>
          </div>
          ${subOrder
            .map((sg) => {
              const subList = list.filter((a) => a.subGroup === sg);
              return `
                <div class="fc-sub-block">
                  <div class="fc-subgroup-lbl">${escapeHtml(sg)}</div>
                  <div class="fc-arch-grid">
                    ${subList.map(renderArchCard).join('')}
                  </div>
                </div>
              `;
            })
            .join('')}
        </div>
      `;
    };

    container.innerHTML = `
      ${renderHero()}

      <section class="bb-card">
        <div class="bb-pr-title">🧭 4 大物理抽屉（0.5 秒靠花色/对子零交叉分流，彻底不串台！）</div>
        <div class="dna-points" style="margin-bottom:14px">
          <div class="dna-point">
            <span class="dp-num">抽屉1</span>
            <p><b>特殊规则面（4类 · 5.4%）</b>：公三条(1-1) + 单色同花(1-2～1-4) —— 换了游戏规则，最先单独拎出！</p>
          </div>
          <div class="dna-point">
            <span class="dp-num">抽屉2</span>
            <p><b>纯数字公对子（4类 · 16.9%）</b>：彻底不看花色！直切 ≥J(2-1) / T·9(2-2) / ≤8(2-3) / A·K压中低对(2-4)，双色统一套听花滤镜。</p>
          </div>
          <div class="dna-point">
            <span class="dp-num">抽屉3</span>
            <p><b>非公对·彩虹面（6类 · 31.1%）</b>：超整齐 <b>3 层 × 2</b>（A/双顶高 → K~T 无天顺/天顺面 → ≤9 无天顺/天顺面），30 秒背死！</p>
          </div>
          <div class="dna-point">
            <span class="dp-num">抽屉4</span>
            <p><b>非公对·双色听花（11类 · 46.6%）</b>：三高天顺 + 全部A高(4-1～4-4) → <b>K~T 天顺优先</b>（无天顺3档 4-5～4-7 vs 统一天顺 4-8）→ <b>≤9 纯低与彩虹对称</b>(4-9～4-11)。</p>
          </div>
        </div>

        <div class="fc-lookup-box">
          <div class="fc-lk-head">
            <span>🔍 <b>任意翻牌归属查询器</b>（随手输 3 张牌，立刻看它归哪一类 + 判定步骤）</span>
            <div class="fc-lk-presets">
              ${['QsJd8s', 'TsTd9c', 'Qh8h7c', 'KdJh5c', 'Ah7h7c', 'AsKh4s']
                .map((code) => `<button class="btn-sm" data-lkpreset="${code}">${code}</button>`)
                .join('')}
            </div>
          </div>
          <div class="fc-lk-row">
            <input type="text" id="fcLookupInput" class="fc-lk-input" value="${escapeHtml(state.lookupInput)}" placeholder="输入3张牌，如 Qh8d3c、10s 9h 4d 或 K♠9♥4♦" />
            <button class="btn btn-primary btn-sm" id="fcLookupBtn">查归属</button>
          </div>
          ${
            state.lookupError
              ? `<div class="fc-lk-err">${escapeHtml(state.lookupError)}</div>`
              : state.lookupResult
                ? `
                  <div class="fc-lk-res">
                    <div class="fc-lkr-top">
                      <div class="fc-lkr-cards">
                        ${renderCards(state.lookupResult.cards, 'md')}
                        <span class="fc-arrow">→</span>
                        <span class="pill pill-gold">${escapeHtml(state.lookupResult.archetype.dayLabel)} · 占 ${escapeHtml(state.lookupResult.archetype.freqText)}</span>
                        <b>${escapeHtml(state.lookupResult.archetype.title)}</b>
                        <span class="muted">（母版 ${renderCards(state.lookupResult.archetype.repFlop, 'xs')}）</span>
                      </div>
                      <div class="fc-lkr-actions">
                        <button class="btn-sm" data-jump-board="${state.lookupResult.archetype.id}">📚 去每日牌面</button>
                        <button class="btn-sm" data-jump-bb="${state.lookupResult.archetype.id}">🛡️ 去大盲特训</button>
                      </div>
                    </div>
                    <div class="fc-lkr-steps">
                      ${state.lookupResult.steps.map((st) => `<div>${escapeHtml(st)}</div>`).join('')}
                    </div>
                    ${renderSubNoteBanner(state.lookupResult.subNote)}
                    ${renderPairedFlushBanner(state.lookupResult.pairedFlushNote)}
                  </div>
                `
                : ''
          }
        </div>
      </section>

      <section class="bb-card">
        <div class="rv-sec-head">
          <div>
            <h3>🗺️ 25 类完整覆盖表（精确合计：${catalog.totalStrategic.toLocaleString()} 种战略牌面 / ${catalog.totalRaw.toLocaleString()} 副发牌 = 100.0%）</h3>
            <p class="muted">每一类都附带明确分类边界与随机真实牌面样本，帮你建立「看一眼就知道归哪类」的分类感。</p>
          </div>
          <button class="btn-sm" id="fcRefreshSamplesBtn">🎲 换一批随机示例</button>
        </div>

        <div class="rv-cat-bar">
          ${ARCHETYPE_GROUPS.map(
            (g) => `
            <button class="batch-tab ${state.mapGroup === g.id ? 'active' : ''}" data-mapgrp="${g.id}">
              ${escapeHtml(g.label)}
            </button>`
          ).join('')}
        </div>

        ${
          state.mapGroup === 'big5'
            ? `
              <div class="fc-nuance-live" style="margin-bottom:12px">
                <div class="fc-nl-head">
                  <span class="fc-big-badge">⚡ 5 大桶记忆备忘</span>
                  <b>把双色 K~T 天顺彻底归拢后，全套仅剩这 5 个大桶（占 47.3%）需要记住「桶内微调方向」</b>
                </div>
                <div class="fc-nl-body">其余 20 个纯净桶（含 4-6 QJ4tt 无天顺！）结构高度一致，直接按母版打即可；公对子抽屉全部 4 类遇到双色听花时统一套用「💧 3 句听花滤镜」！</div>
              </div>
            `
            : state.mapGroup === 'paired'
              ? `
                <div class="paired-flush-box" style="margin-bottom:12px">
                  <div class="pfb-title">${escapeHtml(PAIRED_FLUSH_FILTER_NOTE.title)}</div>
                  <p>${renderRichText(PAIRED_FLUSH_FILTER_NOTE.summary)}</p>
                </div>
              `
              : ''
        }

        ${BOARD_DRAWERS.map(renderDrawerSection).join('')}
      </section>
    `;

    bindMapEvents(container);
  }

  function renderDrillMode(container) {
    const deal = state.currentDeal;
    const answered = state.pickedId !== null;
    const isCorrect = answered && state.pickedId === deal.archetype.id;
    const acc = stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0;
    const bucketInfo = catalog.byArchetype[deal.archetype.id];

    container.innerHTML = `
      ${renderHero()}

      <section class="bb-card">
        <div class="fc-drill-topbar">
          <div class="fc-drill-controls">
            <div class="fc-diff-switch">
              <button class="rv-scale-btn ${state.difficulty === 'choice4' ? 'active' : ''}" data-diff="choice4">🎯 4选1 混淆速判</button>
              <button class="rv-scale-btn ${state.difficulty === 'all24' ? 'active' : ''}" data-diff="all24">🔥 全 25 类盲选</button>
            </div>
            <div class="fc-filter-bar">
              ${ARCHETYPE_GROUPS.map(
                (g) => `
                <button class="batch-tab ${state.drillGroup === g.id ? 'active' : ''}" data-drillgrp="${g.id}">
                  ${escapeHtml(g.label)}
                </button>`
              ).join('')}
            </div>
          </div>

          <div class="fc-stats-bar">
            <span>已练 <b>${stats.total}</b></span>
            <span>正确率 <b class="${acc >= 80 ? 'text-ok' : 'text-gold'}">${acc}%</b></span>
            <span>连胜 <b class="text-gold">🔥 ${stats.streak}</b>（最高 ${stats.bestStreak}）</span>
            ${stats.total > 0 ? '<button class="btn-sm" id="fcResetStatsBtn">清零</button>' : ''}
          </div>
        </div>

        <div class="fc-deal-stage">
          <div class="fc-ds-label">
            ${
              state.drillGroup === 'big5'
                ? '⚡ 专练 5 大桶微调变体 —— 判断它归入哪一类，并记牢金色微调方向！'
                : '发牌员刚翻出这 3 张翻牌（按真实 22,100 副牌概率随机发出）—— 3 秒内把它放进对应的记忆抽屉！'
            }
          </div>
          <div class="fc-ds-cards">${renderCards(deal.cards, 'lg')}</div>
          <div class="fc-ds-hint">
            0.5 秒进抽屉：抽屉1 特殊面（三条/单色）→ 抽屉2 纯数字公对子（4类）→ 抽屉3 彩虹 3×2（6类）→ 抽屉4 双色听花（11类）${answered ? ` · 本手花色：${escapeHtml(deal.features.suitLabel)}` : ''}
          </div>
        </div>

        ${
          state.difficulty === 'choice4'
            ? `
              <div class="fc-choices4-grid">
                ${state.choices4
                  .map((arch, idx) => {
                    const letters = ['A', 'B', 'C', 'D'];
                    let cls = 'fc-c4-btn';
                    if (answered) {
                      if (arch.id === deal.archetype.id) cls += ' is-correct';
                      else if (arch.id === state.pickedId) cls += ' is-wrong';
                      else cls += ' is-dim';
                    }
                    return `
                      <button class="${cls}" data-answer="${arch.id}" ${answered ? 'disabled' : ''}>
                        <div class="fc-c4-top">
                          <span class="opt-letter">${letters[idx]}</span>
                          <span class="dc-day">${escapeHtml(arch.dayLabel)}</span>
                          <span class="fc-c4-title">${escapeHtml(arch.title)}</span>
                          <span class="dc-freq" style="margin-left:auto">${escapeHtml(arch.freqText)}</span>
                        </div>
                        <div class="fc-c4-sub">
                          <span class="muted">母版：</span>
                          ${renderCards(arch.repFlop, 'xs')}
                        </div>
                      </button>
                    `;
                  })
                  .join('')}
              </div>
            `
            : `
              <div class="fc-all24-wrap">
                ${BOARD_DRAWERS.map((d) => {
                  const items = FLOP_ARCHETYPES_25.filter((a) => a.drawerId === d.id);
                  return `
                    <div class="fc-all24-group">
                      <div class="fc-a24-lbl">${escapeHtml(d.fullTitle)}</div>
                      <div class="fc-a24-btns">
                        ${items
                          .map((arch) => {
                            let cls = 'fc-a24-btn';
                            if (answered) {
                              if (arch.id === deal.archetype.id) cls += ' is-correct';
                              else if (arch.id === state.pickedId) cls += ' is-wrong';
                              else cls += ' is-dim';
                            }
                            return `
                              <button class="${cls}" data-answer="${arch.id}" ${answered ? 'disabled' : ''}>
                                <span class="dc-day">${escapeHtml(arch.dayLabel)}</span>
                                <span>${escapeHtml(arch.title)}</span>
                                <small class="muted">${escapeHtml(formatBoardPretty(arch.repFlop))} · 占 ${escapeHtml(arch.freqText)}</small>
                              </button>
                            `;
                          })
                          .join('')}
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>
            `
        }

        ${
          answered
            ? `
              <div class="fc-feedback-box ${isCorrect ? 'ok' : 'bad'}">
                <div class="fc-fb-head">
                  <div class="fc-fb-verdict">
                    ${
                      isCorrect
                        ? `✅ 秒判正确！归属：<b>${escapeHtml(deal.archetype.dayLabel)} · ${escapeHtml(deal.archetype.title)}</b>`
                        : `❌ 判错了！你选了「${escapeHtml(ARCHETYPE_MAP[state.pickedId]?.dayLabel || '')} ${escapeHtml(ARCHETYPE_MAP[state.pickedId]?.title || '')}」，正确归属是：<b>${escapeHtml(deal.archetype.dayLabel)} · ${escapeHtml(deal.archetype.title)}</b>`
                    }
                  </div>
                  <button class="btn btn-primary" id="fcNextDealBtn">⚡ 下一手发牌 →</button>
                </div>

                <div class="fc-fb-compare">
                  <div class="fc-fbc-pair">
                    <span class="muted">本手随机牌</span>
                    ${renderCards(deal.cards, 'md')}
                  </div>
                  <span class="fc-arrow">≈</span>
                  <div class="fc-fbc-pair">
                    <span class="muted">对应母版（该类共 ${bucketInfo.strategicCount} 种，占实战 ${bucketInfo.pctOfAllFlops.toFixed(1)}%）</span>
                    ${renderCards(deal.archetype.repFlop, 'md')}
                  </div>
                </div>

                <div class="fc-fb-steps">
                  ${deal.steps.map((st) => `<div>${escapeHtml(st)}</div>`).join('')}
                  <div class="muted" style="margin-top:4px">口诀速记：<b>${escapeHtml(deal.archetype.quickCue)}</b></div>
                </div>
                ${renderSubNoteBanner(deal.subNote)}
                ${renderPairedFlushBanner(deal.pairedFlushNote)}

                <div class="fc-fb-links">
                  <button class="btn-sm" data-jump-board="${deal.archetype.id}">📚 去「每日一牌面」复习 ${escapeHtml(deal.archetype.dayLabel)}</button>
                  <button class="btn-sm" data-jump-bb="${deal.archetype.id}">🛡️ 去「大盲特训」看 ${escapeHtml(deal.archetype.dayLabel)} 防守</button>
                </div>
              </div>
            `
            : `
              <div class="stage-footer">
                <button class="btn-sm" id="fcSkipDealBtn">🎲 换一手牌</button>
              </div>
            `
        }
      </section>

      ${
        stats.mistakes.length > 0
          ? `
            <section class="bb-card">
              <div class="rv-sec-head" style="margin-bottom:10px">
                <div>
                  <h3>📌 最近混淆错题本（最容易搞混的边界都在这）</h3>
                </div>
              </div>
              <div class="fc-mistakes-list">
                ${stats.mistakes
                  .map((m) => {
                    const pArch = m.pickedId ? ARCHETYPE_MAP[m.pickedId] : null;
                    let cArch = null;
                    if (m.flop) {
                      try {
                        cArch = classifyFlopTo25(m.flop).archetype;
                      } catch {
                        cArch = null;
                      }
                    }
                    if (!cArch && m.correctId) cArch = ARCHETYPE_MAP[m.correctId] || null;
                    const pickedTxt = pArch ? `${pArch.dayLabel} ${pArch.title}` : m.pickedLabel;
                    const correctTxt = cArch ? `${cArch.dayLabel} ${cArch.title}` : m.correctLabel;
                    const cueTxt = cArch ? cArch.quickCue : m.cue;
                    return `
                  <div class="fc-m-item">
                    <div class="fc-m-left">
                      ${renderCards(m.flop, 'xs')}
                      <span>你选：<b class="text-danger">${escapeHtml(pickedTxt)}</b> → 正解：<b class="text-ok">${escapeHtml(correctTxt)}</b></span>
                    </div>
                    <span class="muted" style="font-size:11.5px">${escapeHtml(cueTxt)}</span>
                  </div>`;
                  })
                  .join('')}
              </div>
            </section>
          `
          : ''
      }
    `;

    bindDrillEvents(container);
  }

  function bindCommon(container) {
    container.querySelectorAll('[data-fcmode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.mode = btn.dataset.fcmode;
        render(container);
      });
    });

    container.querySelectorAll('[data-jump-board]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (onJumpBoard) onJumpBoard(btn.dataset.jumpBoard);
      });
    });

    container.querySelectorAll('[data-jump-bb]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (onJumpBbBoard) onJumpBbBoard(btn.dataset.jumpBb);
      });
    });
  }

  function bindMapEvents(container) {
    bindCommon(container);

    container.querySelectorAll('[data-mapgrp]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.mapGroup = btn.dataset.mapgrp;
        render(container);
      });
    });

    const refreshBtn = container.querySelector('#fcRefreshSamplesBtn');
    if (refreshBtn) {
      refreshBtn.addEventListener('click', () => {
        state.sampleSeedTick += 1;
        render(container);
      });
    }

    const lkInput = container.querySelector('#fcLookupInput');
    const lkBtn = container.querySelector('#fcLookupBtn');
    const triggerLookup = () => {
      if (!lkInput) return;
      runLookup(lkInput.value);
      render(container);
    };
    if (lkBtn) lkBtn.addEventListener('click', triggerLookup);
    if (lkInput) {
      lkInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') triggerLookup();
      });
    }

    container.querySelectorAll('[data-lkpreset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        runLookup(btn.dataset.lkpreset);
        render(container);
      });
    });
  }

  function bindDrillEvents(container) {
    bindCommon(container);

    container.querySelectorAll('[data-diff]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.difficulty = btn.dataset.diff;
        render(container);
      });
    });

    container.querySelectorAll('[data-drillgrp]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.drillGroup = btn.dataset.drillgrp;
        dealNext();
        render(container);
      });
    });

    container.querySelectorAll('[data-answer]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (state.pickedId !== null) return;
        const picked = btn.dataset.answer;
        state.pickedId = picked;
        const correctArch = state.currentDeal.archetype;
        stats.total += 1;
        if (picked === correctArch.id) {
          stats.correct += 1;
          stats.streak += 1;
          if (stats.streak > stats.bestStreak) stats.bestStreak = stats.streak;
        } else {
          stats.streak = 0;
          const pArch = ARCHETYPE_MAP[picked];
          stats.mistakes.unshift({
            flop: formatFlopCode(state.currentDeal.cards),
            pickedId: picked,
            correctId: correctArch.id,
            pickedLabel: pArch ? `${pArch.dayLabel} ${pArch.title}` : picked,
            correctLabel: `${correctArch.dayLabel} ${correctArch.title}`,
            cue: correctArch.quickCue,
          });
          stats.mistakes = stats.mistakes.slice(0, 8);
        }
        saveStats(stats);
        render(container);
      });
    });

    const nextBtn = container.querySelector('#fcNextDealBtn');
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        dealNext();
        render(container);
      });
    }

    const skipBtn = container.querySelector('#fcSkipDealBtn');
    if (skipBtn) {
      skipBtn.addEventListener('click', () => {
        dealNext();
        render(container);
      });
    }

    const resetBtn = container.querySelector('#fcResetStatsBtn');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        stats.total = 0;
        stats.correct = 0;
        stats.streak = 0;
        stats.bestStreak = 0;
        stats.mistakes = [];
        saveStats(stats);
        render(container);
      });
    }
  }

  function render(container) {
    if (state.mode === 'map') {
      renderMapMode(container);
    } else {
      renderDrillMode(container);
    }
  }

  return { render };
}
