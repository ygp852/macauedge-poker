// MacauEdge 50/100 — Temporary Phase-Training Module: 1,755 Flops -> 24 Archetypes Classifier & Drill
// Self-contained module (easily removable later once the player masters instant board recognition).

import {
  ARCHETYPE_GROUPS,
  ARCHETYPE_MAP,
  FLOP_ARCHETYPES_24,
  buildSmartChoices,
  classifyFlopTo24,
  dealRandomFlop,
  formatFlopCode,
  getFull1755Catalog,
  sampleFlopsForArchetype,
} from '../engine/flopClassifier.js';
import { escapeHtml, renderCards } from './components.js';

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
      state.lookupResult = classifyFlopTo24(rawStr);
    } catch (err) {
      state.lookupResult = null;
      state.lookupError = `格式有误：请输入 3 张互不相同的牌（例如 Qh8d3c、As5s2d、7c7h4d）。${err?.message || ''}`;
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

  function renderHero() {
    const acc = stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0;
    return `
      <section class="fc-hero-banner">
        <div class="fc-hb-left">
          <div class="fc-stage-tag">⏳ 阶段性专项特训 · 熟练后可随时移除</div>
          <h2>🧩 1,755 牌面 → 24 类归属速判</h2>
          <p>把德州扑克全部 <b>1,755 种战略翻牌</b>（22,100 种真实发牌）100% 无缝隙映射到你的 24 个母版类里：先看懂 3 步秒判树，再用随机发牌练成 2 秒肌肉反射。</p>
        </div>
        <div class="rv-mode-switch">
          <button class="rv-mode-btn ${state.mode === 'map' ? 'active' : ''}" data-fcmode="map">
            🗺️ 24 类全景图谱（1,755 种全覆盖）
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
        ? FLOP_ARCHETYPES_24
        : FLOP_ARCHETYPES_24.filter((a) => a.group === state.mapGroup);

    // Group visible archetypes by skeleton group
    const groupOrder = [
      { id: 'trips', title: '骨架 1 · 公三条（1 类 · 13 种战略牌面 · 占实战 0.24%）' },
      { id: 'paired', title: '骨架 2 · 公对子（5 类 · 312 种战略牌面 · 占实战 16.94%）' },
      { id: 'monotone', title: '骨架 3 · 单色同花（3 类 · 286 种战略牌面 · 占实战 5.18%）' },
      { id: 'rainbow', title: '骨架 4 · 非公对彩虹（6 类 · 286 种战略牌面 · 占实战 31.06%）' },
      { id: 'twotone', title: '骨架 5 · 非公对双色听花（9 类 · 858 种战略牌面 · 占实战 46.59%）' },
    ];

    container.innerHTML = `
      ${renderHero()}

      <section class="bb-card">
        <div class="bb-pr-title">🧭 3 步秒判决策树（上桌 2 秒把任意 1,755 种翻牌归进 24 类！）</div>
        <div class="dna-points" style="grid-template-columns:repeat(3,minmax(0,1fr));margin-bottom:14px">
          <div class="dna-point">
            <span class="dp-num">第1步</span>
            <p><b>先看骨架（定大区）</b>：公三条(1类) / 公对子(5类) / 单色同花(3类) / 彩虹无花(6类) / 双色听花(9类) —— 1 秒砍掉 80% 干扰项！</p>
          </div>
          <div class="dna-point">
            <span class="dp-num">第2步</span>
            <p><b>再看最高牌高度</b>：A高、K高、双高(T+)、中高(Q/J/T)、低牌(9/8/7) 或 超低轮子(≤6)，立刻锁死范围优势在谁手里。</p>
          </div>
          <div class="dna-point">
            <span class="dp-num">第3步</span>
            <p><b>最后看连接极差（最高−最低）</b>：<b>极差 ≤ 4 = 紧连顺面</b>（大盲反击/湿润面）；<b>极差 ≥ 5 = 离散干燥面</b>（加注方小注压制）。</p>
          </div>
        </div>

        <div class="fc-lookup-box">
          <div class="fc-lk-head">
            <span>🔍 <b>任意翻牌归属查询器</b>（随手输 3 张牌，立刻看它归哪一类 + 判定步骤）</span>
            <div class="fc-lk-presets">
              ${['TsTd9c', 'Qh8h7c', 'KdJh5c', 'Ah7h7c', 'AsKh4s', 'Qh8d3c']
                .map((code) => `<button class="btn-sm" data-lkpreset="${code}">${code}</button>`)
                .join('')}
            </div>
          </div>
          <div class="fc-lk-row">
            <input type="text" id="fcLookupInput" class="fc-lk-input" value="${escapeHtml(state.lookupInput)}" placeholder="输入3张牌，如 Qh8d3c 或 Ks 9h 4d" />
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
                        <span class="pill pill-gold">${escapeHtml(state.lookupResult.archetype.dayLabel)}</span>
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
                  </div>
                `
                : ''
          }
        </div>
      </section>

      <section class="bb-card">
        <div class="rv-sec-head">
          <div>
            <h3>🗺️ 24 类完整覆盖表（精确合计：${catalog.totalStrategic.toLocaleString()} 种战略牌面 / ${catalog.totalRaw.toLocaleString()} 副发牌 = 100.0%）</h3>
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

        ${groupOrder
          .filter((grp) => visibleArchs.some((a) => a.group === grp.id))
          .map((grp) => {
            const list = visibleArchs.filter((a) => a.group === grp.id);
            return `
              <div class="fc-group-block">
                <h4 class="fc-group-title">${escapeHtml(grp.title)}</h4>
                <div class="fc-arch-grid">
                  ${list
                    .map((arch) => {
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
                              <b>${b.strategicCount}</b> 种 · <b>${b.pctOfAllFlops.toFixed(1)}%</b>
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
                                .map(
                                  (cards) => `<span class="fc-s-chip">${renderCards(cards, 'xs')}</span>`
                                )
                                .join('')}
                            </div>
                          </div>
                          ${
                            arch.bucketNotes
                              ? `
                                <div class="fc-nuance-box">
                                  <div class="fc-nb-title">🔧 桶内微调方向（保持 24 类不拆，刷到下列变体时略调）：</div>
                                  ${arch.bucketNotes
                                    .map(
                                      (n) =>
                                        `<div class="fc-nb-item"><b>${escapeHtml(n.tag)}</b>：${escapeHtml(n.tip)}</div>`
                                    )
                                    .join('')}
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
                    })
                    .join('')}
                </div>
              </div>
            `;
          })
          .join('')}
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

    const groupDefs = [
      { id: 'trips', label: '公三条 (1)' },
      { id: 'paired', label: '公对子 (5)' },
      { id: 'monotone', label: '单色同花 (3)' },
      { id: 'rainbow', label: '彩虹非对 (6)' },
      { id: 'twotone', label: '双色听花 (9)' },
    ];

    container.innerHTML = `
      ${renderHero()}

      <section class="bb-card">
        <div class="fc-drill-topbar">
          <div class="fc-drill-controls">
            <div class="fc-diff-switch">
              <button class="rv-scale-btn ${state.difficulty === 'choice4' ? 'active' : ''}" data-diff="choice4">🎯 4选1 混淆速判</button>
              <button class="rv-scale-btn ${state.difficulty === 'all24' ? 'active' : ''}" data-diff="all24">🔥 全 24 类盲选</button>
            </div>
            <div class="fc-filter-bar">
              ${ARCHETYPE_GROUPS.filter((g) => g.id !== 'trips')
                .map(
                  (g) => `
                <button class="batch-tab ${state.drillGroup === g.id ? 'active' : ''}" data-drillgrp="${g.id}">
                  ${escapeHtml(g.label)}
                </button>`
                )
                .join('')}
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
          <div class="fc-ds-label">发牌员刚翻出这 3 张翻牌（按真实 22,100 副牌概率随机发出）—— 请在 3 秒内判断它属于 24 类中的哪一类！</div>
          <div class="fc-ds-cards">${renderCards(deal.cards, 'lg')}</div>
          <div class="fc-ds-hint">
            提示：先看骨架（${answered ? escapeHtml(deal.features.suitLabel) : '公对 / 单色 / 彩虹 / 双色'}）→ 再看最高牌 → 最后看极差跨度（≤4 紧连 / ≥5 离散）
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
                        </div>
                        <div class="fc-c4-sub">
                          <span class="muted">母版代表：</span>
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
                ${groupDefs
                  .map((g) => {
                    const items = FLOP_ARCHETYPES_24.filter((a) => a.group === g.id);
                    return `
                      <div class="fc-all24-group">
                        <div class="fc-a24-lbl">${escapeHtml(g.label)}</div>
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
                                  <small class="muted">${escapeHtml(arch.repFlop)}</small>
                                </button>
                              `;
                            })
                            .join('')}
                        </div>
                      </div>
                    `;
                  })
                  .join('')}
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
                  .map(
                    (m) => `
                  <div class="fc-m-item">
                    <div class="fc-m-left">
                      ${renderCards(m.flop, 'xs')}
                      <span>你选：<b class="text-danger">${escapeHtml(m.pickedLabel)}</b> → 正解：<b class="text-ok">${escapeHtml(m.correctLabel)}</b></span>
                    </div>
                    <span class="muted" style="font-size:11.5px">${escapeHtml(m.cue)}</span>
                  </div>`
                  )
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
