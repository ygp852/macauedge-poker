// MacauEdge 50/100 — Temporary Phase-Training Module: 1,755 Flops -> 25 Archetypes Classifier & Drill
// Self-contained module (easily removable later once the player masters instant board recognition).

import { BOARD_DRAWERS, HIGH_MONOTONE_CALIBRATION_NOTE, PAIRED_FLUSH_FILTER_NOTE } from '../data/boardTaxonomy.js';
import {
  ARCHETYPE_GROUPS,
  ARCHETYPE_MAP,
  FLOP_ARCHETYPES_25,
  buildSmartChoices,
  classifyFlopTo25,
  createShuffled1755Order,
  dealRandomFlop,
  dealStrategicFlopByIndex,
  formatFlopCode,
  getFull1755Catalog,
  sampleFlopsForArchetype,
} from '../engine/flopClassifier.js';
import { escapeHtml, formatBoardPretty, renderCards, renderRichText } from './components.js';

const STORAGE_STATS_KEY = 'macauedge_flop_classify_stats_v1';
const STORAGE_MARATHON_KEY = 'macauedge_flop_marathon_1755_v1';
const STORAGE_PREF_MODE_KEY = 'macauedge_flop_pref_mode_v1';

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

function loadPrefMode() {
  try {
    const v = localStorage.getItem(STORAGE_PREF_MODE_KEY);
    if (v === 'marathon' || v === 'drill' || v === 'map') return v;
  } catch {
    // ignore
  }
  return 'marathon';
}

function savePrefMode(mode) {
  try {
    localStorage.setItem(STORAGE_PREF_MODE_KEY, mode);
  } catch {
    // ignore
  }
}

function createFreshMarathon(completedRounds = 0) {
  return {
    order: createShuffled1755Order(),
    cursor: 0,
    correct: 0,
    wrongIndices: [],
    completedRounds,
    activeTrack: 'full', // 'full' | 'wrong'
    wrongReview: null, // { order: number[], cursor: number, correct: number, stillWrong: number[] }
  };
}

function loadMarathon(totalStrategic) {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_MARATHON_KEY) || 'null');
    if (
      raw &&
      Array.isArray(raw.order) &&
      raw.order.length === totalStrategic &&
      raw.order.every((n) => Number.isInteger(n) && n >= 0 && n < totalStrategic)
    ) {
      const validIdx = (n) => Number.isInteger(n) && n >= 0 && n < totalStrategic;
      const wrongIndices = Array.isArray(raw.wrongIndices)
        ? [...new Set(raw.wrongIndices.filter(validIdx))]
        : [];
      let wrongReview = null;
      if (raw.wrongReview && Array.isArray(raw.wrongReview.order) && raw.wrongReview.order.length > 0) {
        const wrOrder = raw.wrongReview.order.filter(validIdx);
        if (wrOrder.length > 0) {
          wrongReview = {
            order: wrOrder,
            cursor: Math.max(0, Math.min(wrOrder.length, Number(raw.wrongReview.cursor) || 0)),
            correct: Math.max(0, Number(raw.wrongReview.correct) || 0),
            stillWrong: Array.isArray(raw.wrongReview.stillWrong)
              ? [...new Set(raw.wrongReview.stillWrong.filter(validIdx))]
              : [],
          };
        }
      }
      return {
        order: raw.order,
        cursor: Math.max(0, Math.min(totalStrategic, Number(raw.cursor) || 0)),
        correct: Math.max(0, Number(raw.correct) || 0),
        wrongIndices,
        completedRounds: Math.max(0, Number(raw.completedRounds) || 0),
        activeTrack: raw.activeTrack === 'wrong' && wrongReview ? 'wrong' : 'full',
        wrongReview,
      };
    }
  } catch {
    // fallback to fresh marathon
  }
  const fresh = createFreshMarathon(0);
  saveMarathon(fresh);
  return fresh;
}

function saveMarathon(m) {
  try {
    localStorage.setItem(STORAGE_MARATHON_KEY, JSON.stringify(m));
  } catch {
    // ignore quota errors
  }
}

function shuffleArray(arr) {
  const cp = [...arr];
  for (let i = cp.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cp[i], cp[j]] = [cp[j], cp[i]];
  }
  return cp;
}

export function createFlopClassifierController({ onJumpBoard, onJumpBbBoard } = {}) {
  const catalog = getFull1755Catalog();
  const stats = loadStats();
  let marathon = loadMarathon(catalog.totalStrategic);

  const state = {
    mode: loadPrefMode(), // 'marathon' | 'drill' | 'map'
    mapGroup: 'all',
    lookupInput: 'Qh8d3c',
    lookupResult: null,
    lookupError: null,
    sampleSeedTick: 0,
    // Shared Drill & Marathon state
    difficulty: 'choice4', // 'choice4' | 'all24'
    drillGroup: 'all',
    currentDeal: null,
    choices4: [],
    pickedId: null,
    confirmResetMarathon: false,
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
    state.confirmResetMarathon = false;
    state.pickedId = null;
    if (state.mode === 'marathon') {
      if (marathon.activeTrack === 'wrong' && marathon.wrongReview) {
        const wr = marathon.wrongReview;
        if (wr.cursor >= wr.order.length) {
          state.currentDeal = null;
          state.choices4 = [];
          return;
        }
        const deal = dealStrategicFlopByIndex(wr.order[wr.cursor]);
        state.currentDeal = deal;
        state.choices4 = buildSmartChoices(deal.archetype.id);
        return;
      }
      if (marathon.cursor >= marathon.order.length) {
        state.currentDeal = null;
        state.choices4 = [];
        return;
      }
      const deal = dealStrategicFlopByIndex(marathon.order[marathon.cursor]);
      state.currentDeal = deal;
      state.choices4 = buildSmartChoices(deal.archetype.id);
      return;
    }
    const deal = dealRandomFlop({ groupFilter: state.drillGroup });
    state.currentDeal = deal;
    state.choices4 = buildSmartChoices(deal.archetype.id);
  }

  function startWrongReview(sourceIndices) {
    const unique = [...new Set(sourceIndices)];
    if (unique.length === 0) return;
    marathon.wrongReview = {
      order: shuffleArray(unique),
      cursor: 0,
      correct: 0,
      stillWrong: [],
    };
    marathon.activeTrack = 'wrong';
    saveMarathon(marathon);
    state.mode = 'marathon';
    savePrefMode('marathon');
    dealNext();
  }

  runLookup(state.lookupInput);
  dealNext();

  function renderSubNoteBanner(subNote, isBigBucket = true) {
    if (!subNote) return '';
    if (subNote.isVariant) {
      return `
        <div class="fc-nuance-live">
          <div class="fc-nl-head">
            <span class="fc-big-badge">${isBigBucket ? '⚡ 5大桶微调' : '⚡ 实战微调提示'}</span>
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
          <p>把德州扑克全部 <b>1,755 种战略翻牌</b>（22,100 种真实发牌）100% 无缝隙映射到你的 25 个终极母版类里：支持 <b>1,755 全通关乱序断点续刷 + 错题专清</b>，彻底练成 2 秒肌肉反射。</p>
        </div>
        <div class="rv-mode-switch">
          <button class="rv-mode-btn ${state.mode === 'marathon' ? 'active' : ''}" data-fcmode="marathon">
            🏆 1,755 全通关（${marathon.cursor}/${catalog.totalStrategic}）
          </button>
          <button class="rv-mode-btn ${state.mode === 'drill' ? 'active' : ''}" data-fcmode="drill">
            ⚡ 无限随机特训${stats.total > 0 ? `（${acc}%）` : ''}
          </button>
          <button class="rv-mode-btn ${state.mode === 'map' ? 'active' : ''}" data-fcmode="map">
            🗺️ 25 类全景图谱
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
                    ${renderSubNoteBanner(state.lookupResult.subNote, state.lookupResult.archetype.isBigBucket)}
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

  function renderMarathonHeader(answered) {
    const isWrongTrack = marathon.activeTrack === 'wrong' && marathon.wrongReview;
    if (isWrongTrack) {
      const wr = marathon.wrongReview;
      const done = wr.cursor;
      const total = wr.order.length;
      const pct = total > 0 ? Math.min(100, (done / total) * 100) : 100;
      const wrAcc = done > 0 ? Math.round((wr.correct / done) * 100) : 0;
      const rem = Math.max(0, total - done);
      return `
        <div class="fc-marathon-card is-wrong-track">
          <div class="fc-mc-top">
            <div class="fc-mc-title">🔥 错题专清训练（乱序再练一遍） · 已刷 ${done} / ${total} 道（${pct.toFixed(0)}%）</div>
            <div class="fc-mc-actions">
              <button class="btn-sm" id="fcBackToFullBtn">← 返回 1,755 主进度（${marathon.cursor}/${marathon.order.length}）</button>
            </div>
          </div>
          <div class="fc-m-progress-track">
            <div class="fc-m-progress-fill" style="width:${pct.toFixed(1)}%"></div>
          </div>
          <div class="fc-mc-meta">
            <span>剩余待清：<b>${rem}</b> 道</span>
            <span>本轮攻克率：<b class="${wrAcc >= 80 ? 'text-ok' : 'text-gold'}">${done > 0 ? `${wrAcc}%` : '—'}</b></span>
            <span>仍错需再刷：<b class="text-danger">${wr.stillWrong.length}</b> 道</span>
            <span>💾 答对自动移出错题池 · 断点自动保存</span>
          </div>
        </div>
      `;
    }

    const done = marathon.cursor;
    const total = marathon.order.length;
    const pct = total > 0 ? Math.min(100, (done / total) * 100) : 0;
    const mAcc = done > 0 ? Math.round((marathon.correct / done) * 100) : 0;
    const rem = Math.max(0, total - done);
    const wrongCnt = marathon.wrongIndices.length;

    return `
      <div class="fc-marathon-card">
        <div class="fc-mc-top">
          <div class="fc-mc-title">
            🏆 1,755 战略翻牌乱序全通关 · 已刷 ${done.toLocaleString()} / ${total.toLocaleString()} 种（${pct.toFixed(1)}%）${marathon.completedRounds > 0 ? ` · 已通关 ${marathon.completedRounds} 轮` : ''}
          </div>
          <div class="fc-mc-actions">
            ${
              wrongCnt > 0
                ? `<button class="btn-sm" id="fcStartWrongReviewBtn">🔥 专练错题（${wrongCnt}）</button>`
                : ''
            }
            ${
              state.confirmResetMarathon
                ? `
                  <span class="fc-confirm-inline">
                    确认清空 ${done} 题进度并重新乱序？
                    <button class="btn-sm" id="fcConfirmResetYesBtn">确认重开</button>
                    <button class="btn-sm" id="fcConfirmResetNoBtn">取消</button>
                  </span>
                `
                : done > 0
                  ? `<button class="btn-sm" id="fcAskResetMarathonBtn">🔄 重新洗牌开新轮</button>`
                  : ''
            }
          </div>
        </div>
        <div class="fc-m-progress-track">
          <div class="fc-m-progress-fill" style="width:${pct.toFixed(2)}%"></div>
        </div>
        <div class="fc-mc-meta">
          <span>剩余未刷：<b>${rem.toLocaleString()}</b> 种</span>
          <span>本轮正确率：<b class="${mAcc >= 85 ? 'text-ok' : 'text-gold'}">${done > 0 ? `${mAcc}%` : '—'}</b></span>
          <span>待复训错题：<b class="${wrongCnt > 0 ? 'text-danger' : 'text-ok'}">${wrongCnt}</b> 道</span>
          <span>💾 每题自动断点存档（随时关闭明天接着刷${answered ? ' · 本题已存盘' : ''}）</span>
        </div>
      </div>
    `;
  }

  function renderMarathonCompleteCard() {
    const isWrongTrack = marathon.activeTrack === 'wrong' && marathon.wrongReview;
    if (isWrongTrack) {
      const wr = marathon.wrongReview;
      const total = wr.order.length;
      const wrAcc = total > 0 ? Math.round((wr.correct / total) * 100) : 100;
      const stillCnt = wr.stillWrong.length;
      return `
        <div class="fc-m-complete-card">
          <h3>${stillCnt === 0 ? '🎉 恭喜！本批错题已全部清零！' : `🔥 错题复训完成：攻克 ${wr.correct} / ${total} 道（${wrAcc}%）`}</h3>
          <p>
            ${
              stillCnt === 0
                ? `刚才这 <b>${total}</b> 道易混翻牌你已经 100% 全部拿下！肌肉记忆彻底稳固。`
                : `还有 <b>${stillCnt}</b> 道顽固错题刚才又卡壳了——趁热打铁立刻再刷一遍，把它们彻底消灭！`
            }
          </p>
          <div class="fc-m-complete-btns">
            ${
              stillCnt > 0
                ? `<button class="btn btn-primary" id="fcRedoStillWrongBtn">🔥 再刷剩下 ${stillCnt} 道顽固错题 →</button>`
                : ''
            }
            <button class="btn ${stillCnt === 0 ? 'btn-primary' : 'btn-ghost'}" id="fcBackToFullBtn">
              ${marathon.cursor >= marathon.order.length ? '🏆 返回 1,755 通关面板' : `← 返回继续 1,755 主进度（第 ${marathon.cursor + 1} / ${marathon.order.length} 题）`}
            </button>
          </div>
        </div>
      `;
    }

    const total = marathon.order.length;
    const acc = total > 0 ? Math.round((marathon.correct / total) * 100) : 0;
    const wrongCnt = marathon.wrongIndices.length;
    return `
      <div class="fc-m-complete-card">
        <h3>🏆 1,755 种战略翻牌全部通关！（第 ${Math.max(1, marathon.completedRounds)} 轮完成）</h3>
        <p>
          你已经不重不漏把德州扑克全部 <b>1,755 种战略翻牌</b> 完整过了一遍！<br />
          本轮总正确率 <b class="text-ok">${acc}%</b>（答对 ${marathon.correct.toLocaleString()} / ${total.toLocaleString()}），当前累计错题 <b class="${wrongCnt > 0 ? 'text-danger' : 'text-ok'}">${wrongCnt}</b> 道。
        </p>
        <div class="fc-m-complete-btns">
          ${
            wrongCnt > 0
              ? `<button class="btn btn-primary" id="fcStartWrongReviewBtn">🔥 立刻专练这 ${wrongCnt} 道错题（再刷一遍）→</button>`
              : ''
          }
          <button class="btn ${wrongCnt === 0 ? 'btn-primary' : 'btn-ghost'}" id="fcStartNewRoundBtn">
            🔄 重新乱序开启新一轮 1,755 全通关
          </button>
        </div>
      </div>
    `;
  }

  function renderDrillMode(container) {
    const isMarathon = state.mode === 'marathon';
    const isWrongTrack = isMarathon && marathon.activeTrack === 'wrong' && Boolean(marathon.wrongReview);
    const deal = state.currentDeal;
    const answered = state.pickedId !== null;
    const isCorrect = answered && deal && state.pickedId === deal.archetype.id;
    const acc = stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0;
    const bucketInfo = deal ? catalog.byArchetype[deal.archetype.id] : null;

    // Current card ordinal label in marathon mode
    let dealPrompt = '';
    if (isWrongTrack && deal) {
      const wr = marathon.wrongReview;
      const ord = Math.min(wr.order.length, answered ? wr.cursor : wr.cursor + 1);
      dealPrompt = `🔥 错题复训第 ${ord} / ${wr.order.length} 题 —— 这手牌之前判错过，这次 3 秒内把它放进正确抽屉！`;
    } else if (isMarathon && deal) {
      const ord = Math.min(marathon.order.length, answered ? marathon.cursor : marathon.cursor + 1);
      dealPrompt = `🏆 1,755 全通关第 ${ord.toLocaleString()} / ${marathon.order.length.toLocaleString()} 种（乱序不重不漏）—— 3 秒内把它放进对应抽屉！`;
    } else if (state.drillGroup === 'big5') {
      dealPrompt = '⚡ 专练 5 大桶微调变体 —— 判断它归入哪一类，并记牢金色微调方向！';
    } else {
      dealPrompt = '发牌员刚翻出这 3 张翻牌（按真实 22,100 副牌概率随机发出）—— 3 秒内把它放进对应的记忆抽屉！';
    }

    container.innerHTML = `
      ${renderHero()}

      <section class="bb-card">
        <div class="fc-drill-topbar">
          <div class="fc-drill-controls">
            <div class="fc-diff-switch">
              <button class="rv-scale-btn ${state.difficulty === 'choice4' ? 'active' : ''}" data-diff="choice4">🎯 4选1 混淆速判</button>
              <button class="rv-scale-btn ${state.difficulty === 'all24' ? 'active' : ''}" data-diff="all24">🔥 全 25 类盲选</button>
            </div>
            ${
              !isMarathon
                ? `
                  <div class="fc-filter-bar">
                    ${ARCHETYPE_GROUPS.map(
                      (g) => `
                      <button class="batch-tab ${state.drillGroup === g.id ? 'active' : ''}" data-drillgrp="${g.id}">
                        ${escapeHtml(g.label)}
                      </button>`
                    ).join('')}
                  </div>
                `
                : ''
            }
          </div>

          <div class="fc-stats-bar">
            <span>总练习 <b>${stats.total}</b></span>
            <span>正确率 <b class="${acc >= 80 ? 'text-ok' : 'text-gold'}">${acc}%</b></span>
            <span>连胜 <b class="text-gold">🔥 ${stats.streak}</b>（最高 ${stats.bestStreak}）</span>
            ${stats.total > 0 && !isMarathon ? '<button class="btn-sm" id="fcResetStatsBtn">清零</button>' : ''}
          </div>
        </div>

        ${isMarathon ? renderMarathonHeader(answered) : ''}

        ${
          !deal
            ? renderMarathonCompleteCard()
            : `
              <div class="fc-deal-stage">
                <div class="fc-ds-label">${escapeHtml(dealPrompt)}</div>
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
                              ? `✅ 秒判正确！归属：<b>${escapeHtml(deal.archetype.dayLabel)} · ${escapeHtml(deal.archetype.title)}</b>${isWrongTrack ? '（已从错题池消灭！）' : ''}`
                              : `❌ 判错了！你选了「${escapeHtml(ARCHETYPE_MAP[state.pickedId]?.dayLabel || '')} ${escapeHtml(ARCHETYPE_MAP[state.pickedId]?.title || '')}」，正确归属是：<b>${escapeHtml(deal.archetype.dayLabel)} · ${escapeHtml(deal.archetype.title)}</b>${isMarathon ? '（已自动记入错题池，最后再练一遍！）' : ''}`
                          }
                        </div>
                        <button class="btn btn-primary" id="fcNextDealBtn">${
                          (isWrongTrack && marathon.wrongReview && marathon.wrongReview.cursor >= marathon.wrongReview.order.length) ||
                          (isMarathon && !isWrongTrack && marathon.cursor >= marathon.order.length)
                            ? '🏆 查看本轮战绩 →'
                            : '⚡ 下一手发牌 →'
                        }</button>
                      </div>

                      <div class="fc-fb-compare">
                        <div class="fc-fbc-pair">
                          <span class="muted">${isMarathon ? '本手牌面' : '本手随机牌'}</span>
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
                      ${renderSubNoteBanner(deal.subNote, deal.archetype.isBigBucket)}
                      ${renderPairedFlushBanner(deal.pairedFlushNote)}

                      <div class="fc-fb-links">
                        <button class="btn-sm" data-jump-board="${deal.archetype.id}">📚 去「每日一牌面」复习 ${escapeHtml(deal.archetype.dayLabel)}</button>
                        <button class="btn-sm" data-jump-bb="${deal.archetype.id}">🛡️ 去「大盲特训」看 ${escapeHtml(deal.archetype.dayLabel)} 防守</button>
                      </div>
                    </div>
                  `
                  : !isMarathon
                    ? `
                      <div class="stage-footer">
                        <button class="btn-sm" id="fcSkipDealBtn">🎲 换一手牌</button>
                      </div>
                    `
                    : ''
              }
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
        const nextMode = btn.dataset.fcmode;
        const modeChanged = nextMode !== state.mode;
        state.mode = nextMode;
        savePrefMode(nextMode);
        if (modeChanged && (nextMode === 'marathon' || nextMode === 'drill')) {
          dealNext();
        }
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
        if (state.pickedId !== null || !state.currentDeal) return;
        const picked = btn.dataset.answer;
        state.pickedId = picked;
        const correctArch = state.currentDeal.archetype;
        const isRight = picked === correctArch.id;

        stats.total += 1;
        if (isRight) {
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

        // Persist 1,755 Marathon / Wrong-Review progress IMMEDIATELY on answer so zero progress is ever lost
        if (state.mode === 'marathon') {
          const sIdx = state.currentDeal.strategicIdx;
          if (marathon.activeTrack === 'wrong' && marathon.wrongReview) {
            const wr = marathon.wrongReview;
            if (isRight) {
              wr.correct += 1;
              marathon.wrongIndices = marathon.wrongIndices.filter((x) => x !== sIdx);
            } else {
              if (!wr.stillWrong.includes(sIdx)) wr.stillWrong.push(sIdx);
              if (!marathon.wrongIndices.includes(sIdx)) marathon.wrongIndices.push(sIdx);
            }
            wr.cursor = Math.min(wr.order.length, wr.cursor + 1);
          } else {
            if (isRight) {
              marathon.correct += 1;
            } else if (Number.isInteger(sIdx) && !marathon.wrongIndices.includes(sIdx)) {
              marathon.wrongIndices.push(sIdx);
            }
            marathon.cursor = Math.min(marathon.order.length, marathon.cursor + 1);
            if (marathon.cursor >= marathon.order.length) {
              marathon.completedRounds += 1;
            }
          }
          saveMarathon(marathon);
        }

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

    // Marathon controls
    const askResetBtn = container.querySelector('#fcAskResetMarathonBtn');
    if (askResetBtn) {
      askResetBtn.addEventListener('click', () => {
        state.confirmResetMarathon = true;
        render(container);
      });
    }
    const cancelResetBtn = container.querySelector('#fcConfirmResetNoBtn');
    if (cancelResetBtn) {
      cancelResetBtn.addEventListener('click', () => {
        state.confirmResetMarathon = false;
        render(container);
      });
    }
    const confirmResetBtn = container.querySelector('#fcConfirmResetYesBtn');
    if (confirmResetBtn) {
      confirmResetBtn.addEventListener('click', () => {
        marathon = createFreshMarathon(marathon.completedRounds);
        saveMarathon(marathon);
        dealNext();
        render(container);
      });
    }
    const startNewRoundBtn = container.querySelector('#fcStartNewRoundBtn');
    if (startNewRoundBtn) {
      startNewRoundBtn.addEventListener('click', () => {
        marathon = createFreshMarathon(marathon.completedRounds);
        saveMarathon(marathon);
        dealNext();
        render(container);
      });
    }
    const startWrongBtn = container.querySelector('#fcStartWrongReviewBtn');
    if (startWrongBtn) {
      startWrongBtn.addEventListener('click', () => {
        startWrongReview(marathon.wrongIndices);
        render(container);
      });
    }
    const redoStillWrongBtn = container.querySelector('#fcRedoStillWrongBtn');
    if (redoStillWrongBtn) {
      redoStillWrongBtn.addEventListener('click', () => {
        if (marathon.wrongReview?.stillWrong?.length) {
          startWrongReview(marathon.wrongReview.stillWrong);
          render(container);
        }
      });
    }
    const backToFullBtn = container.querySelector('#fcBackToFullBtn');
    if (backToFullBtn) {
      backToFullBtn.addEventListener('click', () => {
        marathon.activeTrack = 'full';
        saveMarathon(marathon);
        dealNext();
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
