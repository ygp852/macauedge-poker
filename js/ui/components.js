// Shared visual helpers: four-color poker cards, range breakdown bars, strategy bars, formatting.

import { RANKS, SUITS, SUIT_SYMBOLS, cardRank, cardSuit, parseCards } from '../engine/cards.js';
import { BUCKET_META } from '../engine/rangeAnalyzer.js';

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function renderRichText(str) {
  return escapeHtml(str)
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/`([^`]+)`/g, '<code class="inline-code">$1</code>')
    .replace(
      /(?<![A-Za-z0-9])([AKQJT98765432])([shdc])([AKQJT98765432])([shdc])([AKQJT98765432])([shdc])(?![A-Za-z0-9])/g,
      (_, r1, s1, r2, s2, r3, s3) =>
        `${r1}${SUIT_SYMBOLS[s1]}${r2}${SUIT_SYMBOLS[s2]}${r3}${SUIT_SYMBOLS[s3]}`
    )
    .replace(
      /(?<![A-Za-z0-9])([AKQJT98765432])([shdc])([AKQJT98765432])([shdc])(?![A-Za-z0-9])/g,
      (_, r1, s1, r2, s2) => `${r1}${SUIT_SYMBOLS[s1]}${r2}${SUIT_SYMBOLS[s2]}`
    );
}

export function formatBoardPretty(flopStr) {
  try {
    return parseCards(flopStr)
      .map((c) => RANKS[cardRank(c)] + SUIT_SYMBOLS[SUITS[cardSuit(c)]])
      .join('');
  } catch {
    return String(flopStr ?? '');
  }
}

export function renderCard(cardInput, size = 'md') {
  const c = typeof cardInput === 'number' ? cardInput : parseCards(cardInput)[0];
  if (c === undefined || c === null) return '';
  const r = RANKS[cardRank(c)];
  const s = SUITS[cardSuit(c)];
  const sym = SUIT_SYMBOLS[s];
  return `<span class="pcard pcard-${size} suit-${s}" aria-label="${r}${sym}">
    <span class="pcard-rank">${r}</span>
    <span class="pcard-suit">${sym}</span>
  </span>`;
}

export function renderCards(cardsInput, size = 'md') {
  if (!cardsInput || (Array.isArray(cardsInput) && cardsInput.length === 0)) return '';
  const list = Array.isArray(cardsInput) ? cardsInput : parseCards(cardsInput);
  return `<span class="pcard-row">${list.map((c) => renderCard(c, size)).join('')}</span>`;
}

export function actionColor(kind, idx = 0) {
  if (kind === 'fold') return '#475569';
  if (kind === 'check' || kind === 'call') return '#10b981';
  if (kind === 'raise') return '#e11d48';
  // Bets: small = amber, med = orange, overbet = crimson
  if (idx <= 1) return '#f59e0b';
  if (idx === 2) return '#f97316';
  return '#ef4444';
}

export function renderFreqBar(actions, probs, compact = false) {
  const segs = actions
    .map((a, idx) => {
      const pct = Math.max(0, (probs[idx] || 0) * 100);
      if (pct < 0.8) return '';
      const bg = actionColor(a.kind, idx);
      const showText = !compact && pct >= 14;
      return `<div class="freq-seg" style="width:${pct.toFixed(1)}%;background:${bg}" title="${escapeHtml(a.label)}: ${pct.toFixed(1)}%">${showText ? `${pct.toFixed(0)}%` : ''}</div>`;
    })
    .join('');

  const legend = compact
    ? ''
    : `<div class="freq-legend">${actions
        .map((a, idx) => {
          const pct = Math.max(0, (probs[idx] || 0) * 100);
          return `<span class="freq-pill"><i class="dot" style="background:${actionColor(a.kind, idx)}"></i>${escapeHtml(a.label)} <b>${pct.toFixed(1)}%</b></span>`;
        })
        .join('')}</div>`;

  return `<div class="freq-bar ${compact ? 'compact' : ''}">${segs}</div>${legend}`;
}

export function renderRangeBreakdownBars(players) {
  return `
    <div class="range-bars-wrap">
      ${players
        .map((p) => {
          const segs = BUCKET_META.map((m) => {
            const pct = p.pcts[m.id] || 0;
            if (pct < 1.2) return '';
            return `<div class="rb-seg" style="width:${pct.toFixed(1)}%;background:${m.color}" title="${m.name}: ${pct.toFixed(1)}%">${pct >= 11 ? `${m.short} ${pct.toFixed(0)}%` : ''}</div>`;
          }).join('');
          return `
            <div class="rb-player">
              <div class="rb-head">
                <span class="rb-name">${escapeHtml(p.name)}</span>
                <span class="rb-stats">
                  胜率 <b>${p.equity.toFixed(1)}%</b> · 坚果(两对+) <b>${p.nutShare.toFixed(1)}%</b> · 强牌+ <b>${p.strongPlusShare.toFixed(1)}%</b> · 组合 ${Math.round(p.totalCombos)}
                </span>
              </div>
              <div class="rb-track">${segs}</div>
            </div>
          `;
        })
        .join('')}
      <div class="rb-legend">
        ${BUCKET_META.map((m) => `<span><i class="dot" style="background:${m.color}"></i>${m.short}</span>`).join('')}
      </div>
    </div>
  `;
}

export function fmtSignedBB(val) {
  const n = Number(val) || 0;
  const sign = n > 0.005 ? '+' : '';
  return `${sign}${n.toFixed(2)} BB`;
}
