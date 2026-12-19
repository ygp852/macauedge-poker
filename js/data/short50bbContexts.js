// MacauEdge 50/100 — Bespoke 50BB Short-Stack Tourist Contexts for ALL 24 Masterclass Boards
// Injected cleanly into Slot 5 (index 4: UTG -> BTN -> 3-Bet -> 4-Bet -> 50BB 短筹 -> 多人池) via boardTaxonomy.js.

const SHORT_50BB_PLAYERS = [
  {
    id: 'hero',
    name: 'CO/BTN 开池',
    range: 'AA-33,AKs-A2s,KQs-K7s,QJs-Q8s,JTs-J8s,T9s-T8s,98s-97s,87s,76s,AKo-ATo,KQo-KTo,QJo',
  },
  {
    id: 'v1',
    name: '50BB 短筹游客',
    range: 'JJ-22,AQs-A2s,KQs-K4s,QJs-Q5s,JTs-J6s,T9s-T7s,98s-97s,87s,76s,AQo-A7o,KQo-K9o,QJo-Q9o,JTo-J9o,T9o',
  },
];

function makeShort50bb(fields) {
  return {
    id: 'short_50bb',
    label: '50BB 短筹游客 (低 SPR ≈ 3.8)',
    short: '50BB 短筹',
    potType: '短筹低 SPR 局 · 游客宽范围',
    potBB: 10,
    effStackBB: 40,
    players: SHORT_50BB_PLAYERS,
    ...fields,
  };
}

export const SHORT_50BB_BY_BOARD_ID = {
  // ==================== 抽屉 1 · 特殊面 ====================
  flop_jjj: makeShort50bb({
    cbetFreq: '极高频 80%–90%（任意口袋对/强 A 高稳步套池）',
    sizing: '25%–33% 小注留住全部弱口袋对与高张',
    rangeAdvText: '游客宽范围里塞满没中对子的垃圾高张（K9o/Q8o/T9o）与大量小口袋对 22–99',
    nutAdvText: '50BB 下所有 TT–AA 葫芦与强 A 高（AK/AQ）两街轻松打光！',
    teacherExplain: '50BB 短码下公三条 J♣J♦J♠ 几乎没有反向隐含赔率：游客拿任意 22–99 小葫芦甚至 A9o/KQo 都舍不得弃牌，用大口袋对（TT–AA）打 25%–33% 小注留住他们，转河牌稳稳收光 40BB！',
    macauExploit: '短筹游客在 JJJ 上极爱拿 44/55 或 A高直接全下反推，你手握 99–AA 葫芦笑纳全下，绝不乱用无 A 垃圾高张去偷鸡！',
  }),
  flop_ak8ccc: makeShort50bb({
    cbetFreq: '高频 65%–75%（弱 A/强 K 与带草花牌果断推进）',
    sizing: '25%–33% 小注压制，强牌两街套池',
    rangeAdvText: 'A♣K♣ 锁在桌上 + 游客满手非同花杂牌，对手直接成花占比远低于常客！',
    nutAdvText: '50BB 下两对 AK、顶对带草花（如 AQc/KQc）及大草花听牌均可稳健套池',
    teacherExplain: '短筹游客翻前用海量杂色牌（A9o/A7o/KJo/K9o）跟注，直接翻牌成草花同花的概率被大幅稀释！在 50BB 低 SPR 下，你的 AK/AQ/AJ 及带大草花强牌放心推进价值，不必像 200BB 深筹那样过度忌惮慢打同花。',
    macauExploit: '面对 50BB 短筹游客在 A♣K♣8♣ 上拿弱 A/弱 K 绝不会弃牌，用强 Ax/Kx 打小中注稳步收割，同时彻底砍掉无草花纯空气！',
  }),
  flop_t73sss: makeShort50bb({
    cbetFreq: '中等 50%（带黑桃超对/顶对果断推进）',
    sizing: '33%–50% 控制节奏或诱导全下',
    rangeAdvText: '游客范围里充斥大量非同花垃圾牌，真正直接成花的比例反而低于 Reg！',
    nutAdvText: 'CO/BTN 握有顶同花与大超对优势',
    teacherExplain: '很有趣的数学对比：短筹游客翻前用海量杂色牌（A8o/K9o/Q9o/J9o）跟注，导致他范围里「两张都是黑桃」的直接成花占比反而稀释了！在 50BB 低 SPR 下，带黑桃的超对/顶对可以直接打价值准备跟光，不再怕深筹反向隐含赔率。',
    macauExploit: '遇到短码游客，拿带黑桃大超对/顶对稳步打 40%–50% 价值；但无黑桃的空气依然老实过牌！',
  }),
  flop_986ccc: makeShort50bb({
    cbetFreq: '带草花大超对/成花/强听牌打 33%–50%',
    sizing: '33%–50% 控节奏准备跟光',
    rangeAdvText: '游客满手杂色牌反而稀释了直接成花率，带草花大超对（AcAd/KcKd）优势显著',
    nutAdvText: '低 SPR 下带草花 AA/KK 与暗三可果断套池',
    teacherExplain: '50BB 短码下带草花大超对（如 AcAd/KcKd/QcQd）既有强成牌又有坚果花兜底，可以直接打价值套池；无草花裸高张依然老实过牌放弃！',
    macauExploit: '面对短码游客，分清手里「有没有大草花」就能轻松决定是打光还是过牌！',
  }),

  // ==================== 抽屉 2 · 公对子 ====================
  flop_qq5r: makeShort50bb({
    cbetFreq: '极高频 80%–90%（大超对与强高张全速压榨）',
    sizing: '25%–33% 小注留住 5x/中小对子',
    rangeAdvText: '干燥高公对面对 42% 游客宽范围，对手 80% 以上手里只有 5x、22–JJ 中小对子或纯高张',
    nutAdvText: '50BB 下 AA/KK/JJ/TT 直接两街轻松打光，中 Qx 明三条继续小注慢榨',
    teacherExplain: '在 50BB 短筹局里，Q♣Q♦5♠ 几乎没有听牌威胁：游客拿 5x、66–JJ 甚至 A高都会支付两条街。AA/KK/JJ 打 33%–50% 稳步做大底池准备两街套池，而明三条 Q 则继续 25% 超小注防把对手打跑！',
    macauExploit: '短筹游客在干燥公对面上极爱拿中小对子（66–TT）死跟到底，拿 AA/KK 别慢打，稳步收割 40BB！',
  }),
  flop_kkjtt: makeShort50bb({
    cbetFreq: '高频 70%（强 Jx/大超对/红桃听牌直接打价值）',
    sizing: '33%–50% 向听牌与弱 Jx 收费并准备套池',
    rangeAdvText: '游客宽范围里充满弱 Jx（J9o/J8o/QJo）、红桃听花与 QT/T9 卡顺',
    nutAdvText: '50BB 下 AA、AJ/QJ 顶二对与明三条 K 全部直接两街打光！',
    teacherExplain: '对比 150BB 深筹的谨慎控池：有效筹码缩到 50BB 后，游客拿 J9/JT/QT/红桃听牌都会爽快打光！你的明三条 K、AA 甚至 AJ 顶踢脚都不必发抖，直接打 45%–50% 两街稳稳套池！',
    macauExploit: '短筹游客在 K♥K♦J♥ 上最爱用红桃听牌或弱 Jx 直接全下反推，你握有 Kx/AA/AJ 果断笑纳跟注！',
  }),
  flop_tt4r: makeShort50bb({
    cbetFreq: '高频 75%–85%（JJ–AA 大超对全速收割）',
    sizing: '33%–50% 锁定两街打光',
    rangeAdvText: '干燥中公对面对游客 42% 宽范围，对手手里海量 4x、55–99 口袋对与高张',
    nutAdvText: '50BB 下 JJ–AA 超对两街直接打光，远不必担心对手偶有的三条 T',
    teacherExplain: '50BB 短筹下，对手范围里被你 JJ–AA 碾压的 4x、66–99 与 A高/K高组合数是明三条 T 的 6 倍以上！不要像深筹那样过度防三条，稳打 33%–50% 把 40BB 丝滑打光！',
    macauExploit: '澳门短筹游客在 TT4r 上拿 77/88/99 几乎不可能弃牌，你拿 JJ–AA 稳步价值下注就是纯提款机！',
  }),
  flop_774tt: makeShort50bb({
    cbetFreq: '超对/强听牌稳健打价值推进',
    sizing: '33%–50% 锁定两街打光',
    rangeAdvText: '游客 42% 极宽范围里充满了没中的高张、4x、55/66 和单黑桃听花',
    nutAdvText: '50BB 下 AA–99 超对直接向游客的 4x/中对/黑桃听牌打光！',
    teacherExplain: '面对 50BB 短筹游客，不要因为害怕那 ~7% 的三条 7 就拿 KK/QQ 过牌发抖——游客手里超过 80% 是 4x、中口袋对（55/66/88/99）、A高和黑桃听花，稳打 40%–50% 轻松打光！',
    macauExploit: '50BB 短码下，低公对上的大超对直接两街打光；200BB 深筹则保持极小尺度控池！',
  }),
  flop_a88r: makeShort50bb({
    cbetFreq: '高频 80%+（所有强 Ax 与大对子果断套池）',
    sizing: '33%–50% 两街轻松打光',
    rangeAdvText: '游客宽范围里有海量被踢脚碾压的弱 A（A9o–A2o）、99–JJ 与高张',
    nutAdvText: '50BB 下 AK/AQ/AJ 直接成为两街套池强牌，不必因怕 8x 弃掉顶对！',
    teacherExplain: '对比 150BB 深筹要高度忌惮 BB 明三条 8：50BB 短筹下游客的弱 A（A7o/A6s/A4s/A2s）和口袋对多如牛毛，AK/AQ/AJ 在低 SPR 下胜率极其厚实，稳打 33%–50% 两街套池就是最高 EV！',
    macauExploit: '短筹游客拿弱 A 在 A88r 上永远舍不得扔，拿 AK/AQ 稳步价值收割，但手里无 A 空气少硬偷！',
  }),

  // ==================== 抽屉 3 · 非公对彩虹面 ====================
  flop_ak9r: makeShort50bb({
    cbetFreq: '极高频 80%–90%（强 Ax/强 Kx 迅速做大底池）',
    sizing: '33%–50% 锁定两街打光',
    rangeAdvText: '游客宽范围里有海量被主导的弱 A（A8o–A2o）、弱 K（KJo–K9o）与 QJ/QT 卡顺',
    nutAdvText: '50BB 下 AQ/AJ/AT 甚至 KQ 都具备极强两街打光价值',
    teacherExplain: '在 50BB 低 SPR 下，A♠K♦9♣ 上你手握 AK/AQ/AJ/AA/KK/99 面对短筹游客几乎稳赢不输——游客拿任意弱 A、弱 K 或 QJ/JT 卡顺都会爽快跟到底，直接中注推进两街收光 40BB！',
    macauExploit: '遇到短筹游客在 AK9r 上用弱 A 或 KQ 全下反推，你的 AQ/AJ/AK 毫无压力跟光，同时砍掉无听牌空气诈唬！',
  }),
  flop_aj6r: makeShort50bb({
    cbetFreq: '高频 75%–85%（强 Ax 两街丝滑全下）',
    sizing: '50%–66% 直接建池准备转牌全下',
    rangeAdvText: '游客宽范围里塞满被主导的弱 A（A9o–A2o）、弱 J（KJo/QJo/JTo）与 KQ/KT 卡顺',
    nutAdvText: '50BB 下 AK/AQ/AJ/AT 全部直接成为两街打光印钞机',
    teacherExplain: '50BB 面对短筹游客，不需要像 200BB 那样等到转河牌才祭出超池大炮——翻牌直接用 AK/AQ/AJ/AA/JJ 打 50%–66%，转牌稳稳推光剩余筹码，让游客手里全部弱 A 和 Jx 一次付清！',
    macauExploit: '短筹游客在 AJ6r 上见 A 必跟光，你中大 A 果断打价值，绝不花哨慢打！',
  }),
  flop_k94r: makeShort50bb({
    cbetFreq: '高频 80%+（所有强 Kx 与 AA 两街收割）',
    sizing: '33%–50% 稳步做大底池两街套池',
    rangeAdvText: '绝对干燥 K 高面面对 42% 游客宽范围，对手满手弱 K（K8–K2）、9x、55–QQ 与纯高张',
    nutAdvText: '50BB 下 AK/KQ/KJ/KT/AA 全部具备绝对两街打光价值',
    teacherExplain: '50BB 短码下，干燥 K♠9♥4♦ 是最省心的价值收割机：游客拿弱 K、9x 甚至 TT/JJ/QQ 都会跟注两条街！强 Kx 和 AA 直接打 40%–50% 提前造池，转牌轻松推光 40BB！',
    macauExploit: '短筹游客在 K94r 上爱用弱 K 或中对 9x 跟到底，拿 AK/KQ/KJ 别只打 25% 蚊子注，直接 45%–50% 提前把池做大！',
  }),
  flop_qt8r: makeShort50bb({
    cbetFreq: '强顶对/超对直接打大注准备套池',
    sizing: '66%–80% 两街全下',
    rangeAdvText: '游客范围里充满弱 Qx（Q9/Q7/Q6）、弱 Tx 和各种单卡顺',
    nutAdvText: '低 SPR 下 AA/KK/AQ/KQ 都是绝对打光价值牌',
    teacherExplain: '50BB 面对短筹游客，AQ/KQ/AA/KK 在 Q♦T♣8♠ 上直接打 70%–80% 重注，转牌无论砖头还是次高张直接推进打光，不要让游客免费买顺子！',
    macauExploit: '短筹游客在 QT8r 上拿 KJ/J9/QJ/JT/KT/Q9 根本舍不得弃，重注就是印钞！',
  }),
  flop_952r: makeShort50bb({
    cbetFreq: '极高频 75%–85%（TT–AA 超对与强 9x 果断打光）',
    sizing: '50%–66% 两街全下',
    rangeAdvText: '无花无顺的干燥低面，游客手里海量弱 9x、5x、66–88 与没中的高张',
    nutAdvText: '50BB 下 TT–AA 超对与 A9/K9 顶对两街稳稳收割 40BB！',
    teacherExplain: '9♦5♣2♠ 本身就是大超对的绝对天堂，叠加 50BB 短筹后更是毫无后顾之忧！游客拿任意 9x、66–88 甚至带两高张都会支付，TT–AA 与 A9/K9 直接打 50%–66% 两街丝滑推光！',
    macauExploit: '短筹游客在低干燥面最爱不信你有牌拿 9x/77/88 抓鸡到底，拿大超对毫不犹豫两街打光！',
  }),
  flop_765r: makeShort50bb({
    cbetFreq: '强超对（99–AA）果断重注两街套池',
    sizing: '66%–80% 两街全下',
    rangeAdvText: '无同花听牌 + 低 SPR：游客宽范围里大量 7x/6x/8x 卡顺都会支付',
    nutAdvText: '50BB 下大超对直接两街打光！',
    teacherExplain: '没有同花听牌进一步提高了 50BB 短筹局超对的胜率稳定性——直接打 70%–80% 两街收割短筹游客！',
    macauExploit: '面对 50BB 短筹游客，99–AA 毫不犹豫直接推进打光！',
  }),

  // ==================== 抽屉 4 · 非公对双色听花面 ====================
  flop_kqjtt: makeShort50bb({
    cbetFreq: '强顶对/两对/强听牌果断大注套池',
    sizing: '60%–75% 两街全下',
    rangeAdvText: '游客宽范围里塞满单对 Kx/Qx/Jx、单卡顺（如 T9/A9）与红桃听牌',
    nutAdvText: '50BB 下 AK/KQ/KJ/AA/KK/AT 顺子全部直接两街打光！',
    teacherExplain: '200BB 深筹时你在 K♥Q♣J♥ 上拿 AK/AA 怕撞 AT 顺子与两对不敢硬拼；但一到 50BB 短码（后手仅 40BB），游客用任意 K9/Q9/JT/单听花都会跟你打光，你的 AK/AA/两对/顺子直接重注套池就是最高 EV！',
    macauExploit: '面对 50BB 短筹游客，K♥Q♣J♥ 上强顶对 AK 和大超对 AA 果断两街打光，但彻底停止用纯空气偷鸡！',
  }),
  flop_qj4tt: makeShort50bb({
    cbetFreq: '强 Qx/超对/强听牌果断大注推进',
    sizing: '66%–75% 两街全下',
    rangeAdvText: '游客范围里有海量被压制的弱 Qx（Q9/Q8/Q7）、弱 Jx 和各种顺花听牌',
    nutAdvText: '低 SPR 下 AA/KK/AQ/KQ/QT 直接打光价值极厚！',
    teacherExplain: '50BB 下无需纠结，AQ/KQ/AA/KK 直接打 70% 收割游客全部弱 Qx、Jx 与听牌！',
    macauExploit: '面对 50BB 短码游客，Q♠J♦4♠ 上连 QT/AJ 都具备极佳薄价值与套池能力！',
  }),
  flop_kt6tt: makeShort50bb({
    cbetFreq: '强顶对/超对/强听牌果断大注套池',
    sizing: '66%–75% 准备转牌全下',
    rangeAdvText: '游客范围里充满弱 Kx（K9/K8/K7/K5）、弱 Tx 和各种方块听花/顺抽',
    nutAdvText: '低 SPR 下 AK/KQ/KJ/AA 直接全速两街打光！',
    teacherExplain: '50BB 下，KJ 以上强顶对对抗短筹游客的宽范围已具备压倒性打光价值！绝不慢打，翻牌 70% → 转牌推进收割 40BB！',
    macauExploit: '遇到短码游客在 KT6dd 上用弱 Kx 或方块听牌全下反推，AK/KQ/AA 笑纳跟注！',
  }),
  flop_a73tt: makeShort50bb({
    cbetFreq: '强 Ax 直接大注建池套池',
    sizing: '50%–66% 锁定两街打光',
    rangeAdvText: '游客范围里有海量被主导的弱 Ax（A9o/A8o/A6s/A4s/A2s）与任意黑桃听花',
    nutAdvText: '50BB 下 AK/AQ/AJ 直接成为绝对打光价值牌',
    teacherExplain: '50BB 短筹下，即使游客偶有 A7/77/33，他范围里「被你踢脚碾压的弱 Ax + 黑桃听牌」组合数是两对/暗三的 6 倍以上！AK/AQ/AJ 毫不犹豫两街打光！',
    macauExploit: '对抗 50BB 短筹游客中 A，不要怕他有 A7 而过牌慢打——他拿着 A8/A5/KsTs 巴不得把 40BB 送给你！',
  }),
  flop_a54tt: makeShort50bb({
    cbetFreq: '强 Ax 直接大注建池打光',
    sizing: '50%–66% 两街全下',
    rangeAdvText: '游客范围里有大量被主导的 A9o/A8o/A7o/红桃听牌与 5x/4x',
    nutAdvText: '50BB 下 AK/AQ/AJ/A5/A4 全部果断套池',
    teacherExplain: '低 SPR 下无需惧怕对手偶有的 55/44/32，游客拿任何弱 Ax 或红桃听牌都会爽快付光 40BB！',
    macauExploit: '面对 50BB 短筹游客，AK/AQ/AJ 稳打两街全下，同时砍掉无红桃空气诈唬！',
  }),
  flop_j97tt: makeShort50bb({
    cbetFreq: '价值重注 + 强听牌打光',
    sizing: '66%–85% 准备两街打光',
    rangeAdvText: 'CO/BTN 高对/强 Jx 胜率远超短筹游客宽范围',
    nutAdvText: '低 SPR 下 AA/KK/AJ 直接成为套池强牌',
    teacherExplain: '有效筹码一变成 50BB（翻牌后手仅 41BB），反向隐含赔率瞬间消失！200BB 深筹时你拿 KK/AJ 在 J97tt 上怕输掉 200BB 不敢轻举妄动；但 50BB 短码下，游客用任意 Jx、9x、单听牌都愿意跟你打光，AA/KK/QQ/AJ 直接打 75% 准备转牌全下就是最高 EV！',
    macauExploit: '遇到澳门 50BB 短筹游客，在 J97tt 上拿超对/顶对顶踢脚果断打重注套池，同时彻底停止用无听牌空气（如 A3o/K5s）去诈唬他！',
  }),
  flop_t62tt: makeShort50bb({
    cbetFreq: '超对/强顶对直接大注两街套池',
    sizing: '66%–75% 准备转牌全下',
    rangeAdvText: '游客范围里充满弱 Tx（T9/T8/T7）、6x、草花听牌与小口袋对',
    nutAdvText: '50BB 下 AT/KT/AA–JJ 全部直接两街打光！',
    teacherExplain: '无顺子听牌 + 50BB 短筹 = 顶对顶踢脚 AT 和大超对的纯收割天堂！绝不慢打，两街丝滑全下！',
    macauExploit: '短筹游客在 T62cc 上拿任意草花或 KT/QT/JT 绝不弃牌，直接重注套池！',
  }),
  flop_876tt: makeShort50bb({
    cbetFreq: '强超对/顶对/强听牌果断大注打光',
    sizing: '75%–100% 两街全下',
    rangeAdvText: '面对 42% 极宽游客范围，大超对（AA–TT）原始胜率依然稳健',
    nutAdvText: '低 SPR 下拒绝听牌赔率比控池更重要',
    teacherExplain: '对比 200BB 深筹：50BB 短码下你只剩 40BB 后手，游客用任何单对 8/7/6、任何两高张+卡顺（如 Q9/J9）或黑桃听花都会全下！此时 AA/KK/QQ 绝不软弱过牌，直接重注打光收割短筹游客！',
    macauExploit: '有效筹码改变一切！50BB 拿 AA 在 876tt 上敢于直接打光；200BB 拿 AA 在 876tt 上则懂得随时控池撤退。',
  }),
  flop_542tt: makeShort50bb({
    cbetFreq: '所有 77–AA 超对与 A5/A4 果断重注套池',
    sizing: '66%–75% 两街全下',
    rangeAdvText: '游客范围里塞满被主导的 5x/4x、66、黑桃听花与高张卡顺',
    nutAdvText: '50BB 下 88–AA 全是两街打光印钞机',
    teacherExplain: '50BB 短筹码下，超对 88–AA 面对游客宽范围胜率极高，绝不因为害怕极少数的 55/44/A3 而慢打给游客免费看黑桃或高张！',
    macauExploit: '对短筹游客在 542ss 上拿超对直接打 70% 两街全下，连 AK 带黑桃/卡顺也具备极佳进攻价值！',
  }),
};
