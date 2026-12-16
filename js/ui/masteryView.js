// 6-Dimension Poker Principle Mastery Radar, FSRS Review Queue, Macau 50/100 Math Calculator & Live Hand Logger.

import { MACAU_ARCHETYPES, POSITIONS_9MAX } from '../engine/cards.js';
import {
  PRINCIPLE_DIMENSIONS,
  deleteLoggedHand,
  getDueScenarios,
  loadLoggedHands,
  loadStats,
  resetStats,
  saveLoggedHand,
} from '../engine/srs.js';
import { SCENARIOS } from '../data/scenarios.js';
import { escapeHtml } from './components.js';

export function createMasteryController({ onJumpScenario }) {
  const calcState = {
    pot: 24,
    bet: 18,
    villains: 1,
    rakeOn: true,
  };

  function renderRadarSvg(stats) {
    const cx = 150, cy = 140, maxR = 95;
    const dims = PRINCIPLE_DIMENSIONS;
    const n = dims.length;

    const scores = dims.map((d) => {
      const rec = stats.dimensions[d.id];
      if (!rec || rec.attempts === 0) return 0.15; // baseline floor for visibility
      const acc = rec.correct / rec.attempts;
      const evPenalty = Math.min(0.4, (rec.totalEvLoss / rec.attempts) * 0.05);
      return Math.max(0.15, Math.min(1, acc - evPenalty));
    });

    const angleAt = (i) => -Math.PI / 2 + (i * 2 * Math.PI) / n;
    const pt = (i, r) => [cx + r * Math.cos(angleAt(i)), cy + r * Math.sin(angleAt(i))];

    const rings = [0.25, 0.5, 0.75, 1.0].map((ratio) => {
      const pts = dims.map((_, i) => pt(i, maxR * ratio).join(',')).join(' ');
      return `<polygon points="${pts}" fill="none" stroke="rgba(148,163,184,0.18)" stroke-width="1"/>`;
    }).join('');

    const axes = dims.map((_, i) => {
      const [x, y] = pt(i, maxR);
      return `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="rgba(148,163,184,0.2)" stroke-width="1"/>`;
    }).join('');

    const polyPts = scores.map((s, i) => pt(i, maxR * s).join(',')).join(' ');
    const dots = scores.map((s, i) => {
      const [x, y] = pt(i, maxR * s);
      return `<circle cx="${x}" cy="${y}" r="4" fill="#10b981" stroke="#0b101b" stroke-width="1.5"/>`;
    }).join('');

    const labels = dims.map((d, i) => {
      const [x, y] = pt(i, maxR + 22);
      const rec = stats.dimensions[d.id];
      const pctStr = rec && rec.attempts > 0 ? `${Math.round((rec.correct / rec.attempts) * 100)}%` : '--';
      const anchor = Math.abs(x - cx) < 10 ? 'middle' : x > cx ? 'start' : 'end';
      return `
        <text x="${x}" y="${y}" text-anchor="${anchor}" fill="#cbd5e1" font-size="11" font-weight="600">${escapeHtml(d.short)}</text>
        <text x="${x}" y="${y + 13}" text-anchor="${anchor}" fill="#10b981" font-size="10">${pctStr}</text>
      `;
    }).join('');

    return `
      <svg viewBox="0 0 300 285" class="radar-svg" aria-label="6维牌理能力雷达图">
        ${rings}
        ${axes}
        <polygon points="${polyPts}" fill="rgba(16,185,129,0.22)" stroke="#10b981" stroke-width="2"/>
        ${dots}
        ${labels}
      </svg>
    `;
  }

  function renderMathCalc() {
    const P = Math.max(1, Number(calcState.pot) || 20);
    const B = Math.max(0.5, Number(calcState.bet) || 15);
    const N = Math.max(1, Math.min(4, Number(calcState.villains) || 1));
    const finalPot = P + 2 * B;
    const rake = calcState.rakeOn ? Math.min(5, finalPot * 0.05) : 0;
    const potOddsZero = (B / finalPot) * 100;
    const potOddsRaked = (B / Math.max(1, finalPot - rake)) * 100;
    const alpha = B / (P + B);
    const mdfTotal = (1 - alpha) * 100;
    const perPlayerDefend = (1 - Math.pow(alpha, 1 / N)) * 100;

    return `
      <div class="calc-card">
        <div class="sf-head">
          <h4>🧮 澳门 50/100 牌理速算器（含 5% Cap 5BB 抽水 & 多人 MDF 分摊）</h4>
          <label class="rake-toggle compact">
            <input type="checkbox" id="mcRake" ${calcState.rakeOn ? 'checked' : ''}/>
            <span class="rt-track"></span>
            <span class="rt-text">5% 抽水 (Cap 5BB)</span>
          </label>
        </div>
        <div class="calc-inputs">
          <label>下注前底池 (BB)
            <input type="number" id="mcPot" value="${P}" min="1" max="500" step="1"/>
          </label>
          <label>下注额 (BB)
            <input type="number" id="mcBet" value="${B}" min="1" max="500" step="1"/>
          </label>
          <label>面临对手数 (单挑/多人)
            <select id="mcVillains">
              <option value="1" ${N === 1 ? 'selected' : ''}>1 人（单挑 HU）</option>
              <option value="2" ${N === 2 ? 'selected' : ''}>2 人（3人底池）</option>
              <option value="3" ${N === 3 ? 'selected' : ''}>3 人（4人底池）</option>
              <option value="4" ${N === 4 ? 'selected' : ''}>4 人（5人底池）</option>
            </select>
          </label>
        </div>
        <div class="math-metrics-row">
          <div class="mm-card">
            <div class="mm-label">抓鸡保本所需胜率</div>
            <div class="mm-val">${potOddsRaked.toFixed(1)}%</div>
            <div class="mm-sub">零抽水 ${potOddsZero.toFixed(1)}% · 抽水 -${rake.toFixed(2)}BB</div>
          </div>
          <div class="mm-card">
            <div class="mm-label">纯空气诈唬保本弃牌率 α</div>
            <div class="mm-val text-gold">${(alpha * 100).toFixed(1)}%</div>
            <div class="mm-sub">对手弃牌 > ${(alpha * 100).toFixed(1)}% 即自动盈利</div>
          </div>
          <div class="mm-card">
            <div class="mm-label">${N === 1 ? '单挑 MDF 防守频率' : `${N + 1}人池单家 MDF 分摊`}</div>
            <div class="mm-val text-ok">${perPlayerDefend.toFixed(1)}%</div>
            <div class="mm-sub">${N === 1 ? `总防守 ${mdfTotal.toFixed(1)}%` : `总防守 ${mdfTotal.toFixed(1)}% 由 ${N} 家分摊！`}</div>
          </div>
        </div>
      </div>
    `;
  }

  function render(container) {
    const stats = loadStats();
    const dueList = getDueScenarios(SCENARIOS);
    const hands = loadLoggedHands();
    const overallAcc = stats.totalAttempts > 0 ? Math.round((stats.totalCorrect / stats.totalAttempts) * 100) : 0;
    const diagAcc = stats.diagAttempts > 0 ? Math.round((stats.diagCorrect / stats.diagAttempts) * 100) : 0;

    container.innerHTML = `
      <div class="mastery-shell">
        <!-- KPI Overview + Radar -->
        <section class="mastery-top-grid">
          <div class="radar-card">
            <div class="sf-head">
              <h4>🎯 六维牌理掌握度雷达</h4>
              <button class="btn btn-ghost btn-xs" id="resetStatsBtn">重置进度</button>
            </div>
            ${renderRadarSvg(stats)}
            <div class="stats-strip">
              <div><span>已完成场景</span><b>${stats.totalAttempts} 题</b></div>
              <div><span>方向准确率</span><b class="text-ok">${overallAcc}%</b></div>
              <div><span>牌理诊断率</span><b class="text-gold">${diagAcc}%</b></div>
              <div><span>累计 EV Loss</span><b class="text-danger">-${stats.totalEvLossBB.toFixed(1)} BB</b></div>
            </div>
          </div>

          <div class="review-card">
            <div class="sf-head">
              <h4>🧠 FSRS 遗忘曲线复习队列</h4>
              <span class="muted">高 EV 漏点与到期题自动排前</span>
            </div>
            <div class="review-list">
              ${dueList.slice(0, 8).map((item) => {
                const badge = item.status === 'leak'
                  ? `<span class="rv-badge rv-leak">漏点 -${item.card.lastEvLoss.toFixed(1)}BB</span>`
                  : item.status === 'due'
                    ? `<span class="rv-badge rv-due">待复习</span>`
                    : item.status === 'mastered'
                      ? `<span class="rv-badge rv-ok">已掌握</span>`
                      : `<span class="rv-badge rv-new">未练习</span>`;
                return `
                  <button class="rv-item" data-jump-sc="${item.scenario.id}">
                    <div class="rv-main">
                      <div class="rv-title">${escapeHtml(item.scenario.title)}</div>
                      <div class="rv-sub">${escapeHtml(item.scenario.street)} · ${item.scenario.effStack}BB · ${escapeHtml(item.scenario.villainPos)}</div>
                    </div>
                    ${badge}
                  </button>
                `;
              }).join('')}
            </div>
          </div>
        </section>

        <!-- Quick Macau Math Calculator -->
        ${renderMathCalc()}

        <!-- Live Macau Hand Logger -->
        <section class="logger-card">
          <div class="sf-head">
            <h4>📝 澳门 50/100 线下 30 秒极速手牌记录器</h4>
            <span class="muted">存在本地浏览器，随时复盘实战疑难手牌</span>
          </div>
          <form class="logger-form" id="liveHandForm">
            <div class="lf-row">
              <label>Hero 位置
                <select name="heroPos">
                  ${POSITIONS_9MAX.map((p) => `<option value="${p}" ${p === 'BTN' ? 'selected' : ''}>${p}</option>`).join('')}
                </select>
              </label>
              <label>有效筹码 (BB)
                <input type="number" name="effStack" value="150" min="20" max="500"/>
              </label>
              <label>对手画像
                <select name="archetype">
                  ${Object.values(MACAU_ARCHETYPES).map((a) => `<option value="${a.id}">${escapeHtml(a.shortName)}</option>`).join('')}
                </select>
              </label>
              <label>手牌
                <input type="text" name="heroHand" placeholder="如 AsJd"/>
              </label>
              <label>公共牌
                <input type="text" name="board" placeholder="如 Jh8h4c2d9s"/>
              </label>
            </div>
            <label class="lf-notes">行动线与困惑点（记下对手偏离了哪里、为什么拿不准）
              <textarea name="notes" rows="2" placeholder="例：CO紧弱大叔开池4BB，我在BB跟注，河牌完成同花他打75%，感觉他诈唬不足但还是硬跟输给同花..."></textarea>
            </label>
            <div class="lf-footer">
              <button type="submit" class="btn btn-primary btn-sm">💾 保存到我的实战复盘本</button>
            </div>
          </form>

          ${hands.length > 0 ? `
            <div class="logged-list">
              ${hands.map((h) => `
                <div class="logged-item">
                  <div class="li-head">
                    <span><b>${escapeHtml(h.heroPos)}</b> · ${escapeHtml(h.effStack)}BB · 手牌 <b>${escapeHtml(h.heroHand || '--')}</b> · 牌面 <b>${escapeHtml(h.board || '翻前')}</b> · 对手: ${escapeHtml(MACAU_ARCHETYPES[h.archetype]?.shortName || h.archetype)}</span>
                    <button class="btn btn-ghost btn-xs" data-del-hand="${h.id}">删除</button>
                  </div>
                  <p class="li-notes">${escapeHtml(h.notes || '无备注')}</p>
                </div>
              `).join('')}
            </div>
          ` : `<p class="muted empty-log">还没有记录实战手牌。下次在澳门打完一手拿不准的牌，30 秒记在这里再进沙盒验证！</p>`}
        </section>
      </div>
    `;

    // Bind events
    container.querySelectorAll('[data-jump-sc]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (onJumpScenario) onJumpScenario(btn.dataset.jumpSc);
      });
    });

    const resetBtn = container.querySelector('#resetStatsBtn');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        if (confirm('确定要清空所有练习统计与 FSRS 复习记录吗？')) {
          resetStats();
          render(container);
        }
      });
    }

    const bindCalc = () => {
      calcState.pot = Number(container.querySelector('#mcPot')?.value) || 20;
      calcState.bet = Number(container.querySelector('#mcBet')?.value) || 15;
      calcState.villains = Number(container.querySelector('#mcVillains')?.value) || 1;
      calcState.rakeOn = Boolean(container.querySelector('#mcRake')?.checked);
      render(container);
    };
    ['#mcPot', '#mcBet', '#mcVillains', '#mcRake'].forEach((sel) => {
      const el = container.querySelector(sel);
      if (el) el.addEventListener('change', bindCalc);
    });

    const form = container.querySelector('#liveHandForm');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(form);
        saveLoggedHand({
          heroPos: fd.get('heroPos'),
          effStack: fd.get('effStack'),
          archetype: fd.get('archetype'),
          heroHand: String(fd.get('heroHand') || '').trim(),
          board: String(fd.get('board') || '').trim(),
          notes: String(fd.get('notes') || '').trim(),
        });
        render(container);
      });
    }

    container.querySelectorAll('[data-del-hand]').forEach((btn) => {
      btn.addEventListener('click', () => {
        deleteLoggedHand(btn.dataset.delHand);
        render(container);
      });
    });
  }

  return { render };
}
