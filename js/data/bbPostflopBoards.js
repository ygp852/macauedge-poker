// Unified export for all 24 Masterclass Boards in Big Blind (BB) Defense & Squeeze Perspective
// Includes shared realistic Macau 50/100 9-max ranges for live Multiway / 1v1 / 3BP Range vs Range calculation!

import { BB_POSTFLOP_BOARDS_1_12 } from './bbPostflopBoards1.js';
import { BB_POSTFLOP_BOARDS_13_24 } from './bbPostflopBoards2.js';
import { sortAndLabelBoards } from './boardTaxonomy.js';

export const BB_POSTFLOP_BOARDS = sortAndLabelBoards(
  [...BB_POSTFLOP_BOARDS_1_12, ...BB_POSTFLOP_BOARDS_13_24],
  'boardId'
);

// Authentic Macau 50/100 9-max ranges plugged into live analyzeMultiwaySpot() on every board!
export const BB_CONTEXT_META = [
  {
    id: 'vs_utg',
    short: 'BB vs UTG 单挑',
    sub: '对抗前位紧开',
    players: [
      {
        id: 'bb',
        name: 'BB 大盲防守 (Hero)',
        range:
          'JJ:0.5, TT-22, AQs:0.4, AJs-A2s, KQs-K9s, QJs-Q9s, JTs-J9s, T9s-T8s, 98s-54s, AQo-AJo, KQo',
      },
      {
        id: 'utg',
        name: 'UTG 前位紧开 (13%)',
        range: 'AA-66, AKs-ATs, A5s-A4s, KQs-KTs, QJs-QTs, JTs, T9s, 98s, AKo-AJo, KQo',
      },
    ],
  },
  {
    id: 'vs_btn',
    short: 'BB vs BTN 单挑',
    sub: '对抗按钮位宽开',
    players: [
      {
        id: 'bb',
        name: 'BB 大盲防守 (Hero)',
        range:
          '88-22, ATs-A2s, KTs-K2s, QTs-Q4s, JTs-J7s, T9s-T7s, 98s-54s, 86s, 75s, 64s, AJo:0.5, ATo-A7o, KQo, KJo:0.5, K9o, QJo:0.5, QTo-Q9o, JTo-J9o, T9o',
      },
      {
        id: 'btn',
        name: 'BTN 按钮偷盲 (42%)',
        range:
          'AA-22, AKs-A2s, KQs-K5s, QJs-Q6s, JTs-J7s, T9s-T7s, 98s-54s, 86s, 75s, AKo-A7o, KQo-K9o, QJo-Q9o, JTo-J9o, T9o',
      },
    ],
  },
  {
    id: 'multiway',
    short: '澳门 3-4 人多人池',
    sub: 'HJ开 + BTN跟 + BB跟',
    players: [
      {
        id: 'bb',
        name: 'BB 大盲多人防守 (Hero)',
        range:
          'TT-22, ATs-A2s, KJs-K5s, QJs-Q8s, JTs-J8s, T9s-T7s, 98s-54s, 86s, 75s, 64s, KQo:0.5, KJo, QJo, JTo',
      },
      {
        id: 'hj',
        name: 'HJ 中位开局 (20%)',
        range: 'AA-55, AKs-A8s, A5s-A2s, KQs-K9s, QJs-Q9s, JTs-J9s, T9s, 98s, 87s, AKo-ATo, KQo-KJo, QJo',
      },
      {
        id: 'btn',
        name: 'BTN 封顶平跟 (16%)',
        range: 'JJ:0.3, TT-22, AQs:0.4, AJs-A8s, A5s-A2s, KQs-K9s, QJs-Q9s, JTs-J9s, T9s, 98s-65s, AQo:0.4, AJo, KQo',
      },
    ],
  },
  {
    id: 'squeeze_oop',
    short: 'BB 挤压翻后 (3BP)',
    sub: '挤压 18BB 被 BTN 跟',
    players: [
      {
        id: 'bb',
        name: 'BB 挤压进攻方 (Hero OOP)',
        range: 'AA-TT, AKs-AJs, A5s-A2s, KQs-KTs, QJs:0.6, AKo-AJo, KQo:0.7',
      },
      {
        id: 'btn',
        name: 'CO/BTN 跟进挤压 (IP)',
        range: 'QQ:0.4, JJ-66, AQs-ATs, KQs-KTs, QJs-QTs, JTs, T9s, 98s, 87s, AQo',
      },
    ],
  },
];
