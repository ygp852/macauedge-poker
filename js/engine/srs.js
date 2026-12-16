// FSRS-inspired Spaced Repetition & 6-Dimension Poker Principle Mastery Tracker + Live Hand Logger.

const STORAGE_KEY_STATS = 'macauedge_stats_v1';
const STORAGE_KEY_HANDS = 'macauedge_hands_v1';

export const PRINCIPLE_DIMENSIONS = [
  { id: 'preflop_rake', name: '翻前构建与高抽水/深筹', short: '翻前/抽水' },
  { id: 'range_texture', name: '范围/坚果优势与牌面纹理', short: '范围/牌面' },
  { id: 'multiway', name: '多人底池牌理', short: '多人底池' },
  { id: 'math_mdf', name: '赔率/组合计数与MDF', short: '赔率/MDF' },
  { id: 'blockers', name: '阻断牌与牌型结构', short: '阻断牌' },
  { id: 'exploit', name: '漏洞识别与剥削偏移', short: '剥削调整' },
];

function defaultStats() {
  const dims = {};
  for (const d of PRINCIPLE_DIMENSIONS) {
    dims[d.id] = { attempts: 0, correct: 0, totalEvLoss: 0 };
  }
  return {
    totalAttempts: 0,
    totalCorrect: 0,
    totalEvLossBB: 0,
    diagAttempts: 0,
    diagCorrect: 0,
    dimensions: dims,
    cards: {}, // scenarioId -> { reps, stability, difficulty, dueAt, lastEvLoss, wrongCount }
    history: [], // recent 50 attempts
  };
}

export function loadStats() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_STATS);
    if (!raw) return defaultStats();
    const parsed = JSON.parse(raw);
    const base = defaultStats();
    return {
      ...base,
      ...parsed,
      dimensions: { ...base.dimensions, ...(parsed.dimensions || {}) },
      cards: parsed.cards || {},
      history: parsed.history || [],
    };
  } catch {
    return defaultStats();
  }
}

export function saveStats(stats) {
  try {
    localStorage.setItem(STORAGE_KEY_STATS, JSON.stringify(stats));
  } catch {
    // ignore storage quota errors
  }
}

export function resetStats() {
  const fresh = defaultStats();
  saveStats(fresh);
  return fresh;
}

// Record a training scenario attempt and schedule next FSRS review interval
export function recordAttempt(scenario, { isOptimal, evLossBB, diagCorrectCount, diagTotalCount, chosenActionLabel }) {
  const stats = loadStats();
  const now = Date.now();
  const loss = Math.max(0, Number(evLossBB) || 0);

  stats.totalAttempts += 1;
  if (isOptimal) stats.totalCorrect += 1;
  stats.totalEvLossBB += loss;

  if (diagTotalCount > 0) {
    stats.diagAttempts += diagTotalCount;
    stats.diagCorrect += diagCorrectCount;
  }

  for (const dimId of scenario.principles || []) {
    if (!stats.dimensions[dimId]) {
      stats.dimensions[dimId] = { attempts: 0, correct: 0, totalEvLoss: 0 };
    }
    stats.dimensions[dimId].attempts += 1;
    if (isOptimal) stats.dimensions[dimId].correct += 1;
    stats.dimensions[dimId].totalEvLoss += loss;
  }

  // Simplified FSRS scheduling (stability in hours)
  const prev = stats.cards[scenario.id] || {
    reps: 0,
    stability: 4, // hours
    difficulty: 5.0,
    dueAt: now,
    lastEvLoss: 0,
    wrongCount: 0,
  };

  let newStability = prev.stability;
  let newDifficulty = prev.difficulty;
  let wrongCount = prev.wrongCount;

  if (isOptimal && loss < 0.3) {
    newStability = prev.reps === 0 ? 24 : Math.min(24 * 30, prev.stability * (2.3 - 0.1 * prev.difficulty));
    newDifficulty = Math.max(1.5, prev.difficulty - 0.35);
  } else if (loss < 1.2) {
    // Minor leak
    newStability = Math.max(4, prev.stability * 1.15);
    newDifficulty = Math.min(9.0, prev.difficulty + 0.2);
  } else {
    // Major leak -> re-review soon!
    newStability = 0.25; // 15 minutes
    newDifficulty = Math.min(9.5, prev.difficulty + 0.85);
    wrongCount += 1;
  }

  stats.cards[scenario.id] = {
    reps: prev.reps + 1,
    stability: newStability,
    difficulty: newDifficulty,
    dueAt: now + newStability * 3600 * 1000,
    lastEvLoss: loss,
    wrongCount,
    lastAttemptAt: now,
  };

  stats.history.unshift({
    ts: now,
    scenarioId: scenario.id,
    title: scenario.title,
    street: scenario.street,
    isOptimal,
    evLossBB: loss,
    chosenActionLabel,
  });
  stats.history = stats.history.slice(0, 60);

  saveStats(stats);
  return stats;
}

// Get prioritized review queue (due & high EV loss first)
export function getDueScenarios(scenarios) {
  const stats = loadStats();
  const now = Date.now();
  const scored = scenarios.map((sc) => {
    const card = stats.cards[sc.id];
    if (!card) return { scenario: sc, priority: 50, status: 'new', card: null };
    const overdueHrs = (now - card.dueAt) / 3600000;
    if (card.lastEvLoss >= 1.0 || overdueHrs >= 0) {
      return {
        scenario: sc,
        priority: 100 + card.lastEvLoss * 15 + Math.max(0, overdueHrs),
        status: card.lastEvLoss >= 1.0 ? 'leak' : 'due',
        card,
      };
    }
    return { scenario: sc, priority: 10, status: 'mastered', card };
  });
  scored.sort((a, b) => b.priority - a.priority);
  return scored;
}

// Live Macau Hand Logger persistence
export function loadLoggedHands() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_HANDS);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveLoggedHand(hand) {
  const list = loadLoggedHands();
  const item = {
    id: 'hand_' + Date.now(),
    createdAt: Date.now(),
    ...hand,
  };
  list.unshift(item);
  try {
    localStorage.setItem(STORAGE_KEY_HANDS, JSON.stringify(list.slice(0, 100)));
  } catch {
    // ignore
  }
  return list;
}

export function deleteLoggedHand(id) {
  const list = loadLoggedHands().filter((h) => h.id !== id);
  try {
    localStorage.setItem(STORAGE_KEY_HANDS, JSON.stringify(list));
  } catch {
    // ignore
  }
  return list;
}
