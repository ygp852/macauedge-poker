// MacauEdge 50/100 — Hand-Level Action Thresholds & High EV-Loss Redlines (24 Boards x 6 Contexts = 144 Spots)
// Architecture:
//   1) BOARD_HAND_ANATOMY stores PURE board-level hand classes (position-agnostic & percentage-agnostic!)
//   2) getContextHandGuide(mc, ctx) dynamically derives exact context phrasing from ctx.id, ctx.cbetFreq, ctx.sizing,
//      and live UTG-vs-BTN frequency comparison — structurally preventing position/sizing/frequency contradictions!

const BOARD_HAND_ANATOMY = {
  flop_jjj: {
    style: 'trips',
    ipCoreHands: '**QQ / TT / 99 / 88 / 77 / 66 口袋对** 与 **KK**（易受对手高张两街 11%–20% 反杀 → 优先用 20%–25% 极小注剥夺高张免费看牌权，并收 22–55 与 A 高价值！）',
    ipBluffHands: '**AK / AQ**（强 A 高带顶踢脚 + 低成本逼弃弱高张）与 **极小口袋对 22–55**（最怕任意高张反杀，小注保护收益极高）',
    ipCheckHands: '**AA（顶葫芦，落后牌反杀率仅 0.56% 且严重阻断对手 Ax 浮跟）与含 J 四条（J♥，0% 被反杀）**——最优先放进 10%–15% 过牌诱捕池让对手转牌中大葫芦来付钱；搭配 **无对中弱高张（KQ/KT/65s）** 免费看牌找配对',
    ipCoreCut: '**QQ–66 易被高张反杀的口袋对 + KK + AK/AQ** 优先 20%–25% 小注保护与推进；需要抽 10%–15% 过牌时，**最优先拿 AA / 含 J 四条慢打诱捕**，并搭配 KQ/65s 等无对牌免费看转牌。',
    ipBoardTrap: '① 拿 **AA 或四条 J** 乱打 75% 重注会把全部中小口袋对与 A 高吓跑；② 拿 **TT–66** 误以为「无需保护」盲目过牌，等于白送对手 Qx/Kx/Ax 两街高达 11%–20% 的免费反杀成大葫芦机会！',
    ip4bpCore: '**QQ / KK / TT–99** 与 **AK / AQ** 用 **20% 极小注**保护并剥离无对高张；SPR 2.2 下极小注即可轻松两街套池。',
    ip4bpCheck: '**AA**（0.56% 反杀率 + 严重阻断 Ax）与偶发 **KK** 最适合低频过牌诱导对手 AK/AQ 在转牌主动偷鸡。',
    ip50Core: '所有 **66–KK 葫芦** 与 **AK/AQ** 用 **25%–33% 小注**保护并留住短码游客的任意口袋对和 A 高，转牌直接重锤套池；**AA / 四条 J** 可极小注诱捕。',
    ipMwCore: '仅 **AA / KK / QQ / 含 J 四条** 与强 **AK** 打 **25%–33% 小注**；多人池对手口袋对撞车率陡增，**TT 以下小葫芦与弱高张** 优先过牌控池。',
    oopRaiseValHands: '任意 **含 J 四条（J♥）**（可慢打或极小加注诱导）与埋伏的 **AA / KK**',
    oopRaiseBlfHands: '极少量 **无高张纯阻断空气**（如 T9s/87s）偶发极小过牌加注，但在澳门 50/100 几乎无需诈唬加注',
    oopCallHands: '所有 **22–TT 口袋对（全是葫芦！）** 与 **AK / AQ / A 高** 面对极小注全部轻松跟注',
    oopFoldHands: '面对极小注仅弃掉 **无对无 A 的纯垃圾（94o/83s）**；面对翻牌+转牌连续重注，**66 以下小葫芦与无对 A 高** 果断止损。',
  },

  flop_ak8ccc: {
    style: 'mono_hi',
    ipCoreHands: '已成草花同花（**Q♣J♣ / J♣T♣**）、带 **Q♣/J♣** 的顶对（**AQ♣/AJ♣**）及 **AA / KK / AK 顶两对**（注意 A♣K♣8♣ 在牌面，**Q♣ 是坚果同花牌！**）',
    ipBluffHands: '单张大草花听牌（**Q♣x / J♣x / T♣x**，哪怕没中对子）——靠高成花补牌与坚果阻断，小注 EV 最高',
    ipCheckHands: '**无草花的中等对子与弱 Kx**（无草花 **QQ / JJ / TT / KQ / KJ**）以及 **无草花纯空气（Q9o/JTo）**',
    ipCoreCut: '**成花 / 带 Q♣·J♣ 的 Ax / 大草花单张听牌**优先小注；**无草花 QQ–99 与弱 Kx** 最优先过牌控池。',
    ipBoardTrap: '单色面乱打 **66%–75% 大注** 是顶级 EV 损红线——会把对手所有没花的单对全打跑，留下的全是已成花或 Q♣ 大听花，自己瞬间撞墙！',
    ip4bpCore: '带草花的 **AQ/AJ/QQ/JJ**、**AA/KK/AK** 及任意草花听牌用 **20%–25% 小注**高频压制，SPR 2.2 下极好掌控底池。',
    ip4bpCheck: '无草花的 **QQ / JJ / TT** 可优先过牌控池，防止无同花补牌时撞上对手已成草花反推全下。',
    ip50Core: '成花、**AK / AQ / 强 Kx** 与带 **Q♣/J♣** 强听牌打 **25%–33%** 稳步套池；绝不拿无草花垃圾跟短码硬拼。',
    ipMwCore: '仅用 **已成草花同花、AK 顶两对、88 暗三、带 Q♣ 的顶对** 打 **33% 小注**；**无草花单对 Ax/Kx/QQ** 全部直接过牌控池！',
    oopRaiseValHands: '**Q♣/J♣ 领衔的已成大草花同花** 与 **88 暗三**（面对小注积极 X/R 建池并防第四张草花毁牌面）',
    oopRaiseBlfHands: '手握 **Q♣ 或 J♣** 阻断坚果同花的单张大听花（如 **Q♣To / J♣9o**）',
    oopCallHands: '所有 **Ax / Kx**（尤其带草花）、**任意中小草花同花** 与带 **T♣+** 的听花',
    oopFoldHands: '**无草花的 8x 以下弱对、无草花 JTo/Q9o 纯空气** 直接秒弃；遇持续重注时 **无草花弱 Kx / 中对** 绝不头铁抓鸡。',
  },

  flop_t73sss: {
    style: 'mono_lo',
    ipCoreHands: '已成黑桃同花（**A♠x♠ / K♠x♠**）、带 **A♠/K♠** 的大超对（**A♠A / K♠K / Q♠Q**）及 **TT / 77 暗三**',
    ipBluffHands: '单张 **A♠ / K♠ / Q♠** 强阻断听花（如 **A♠Jo / K♠Qo**）——阻断顶花且自带坚果追花权益，小注最赚',
    ipCheckHands: '**无黑桃的裸超对（无黑桃 AA/KK/QQ/JJ）**、**无黑桃顶对 Tx（KT/QT）** 与全部 **无黑桃空气**',
    ipCoreCut: '核心分界线就在 **「手里有没有大黑桃（A♠/K♠/Q♠）」**——成花、暗三与带大黑桃的超对/高张优先小注，裸超对与无黑桃牌高优先过牌。',
    ipBoardTrap: '拿 **无黑桃的裸 AA/KK/QQ** 在单色低面狂打 **75% 重注** 是极大 EV 损：好牌（成花/暗三）全留着清你台，差牌全跑光！',
    ip4bpCore: '带黑桃的 **AA/KK/QQ/JJ** 与 **A♠K / A♠Q** 用 **20%–25% 小注**稳步推进，SPR 2.2 下大黑桃超对几乎不怕转牌变数。',
    ip4bpCheck: '无黑桃的 **KK / QQ / JJ** 与无黑桃 **AK/AQ** 优先过牌控池，留着在安全转牌跟注抓鸡。',
    ip50Core: '成花、暗三、带黑桃超对与 **AT/KT** 打 **33%–50%** 准备两街打光；无黑桃高张垃圾直接过牌放弃。',
    ipMwCore: '只打 **已成同花、TT/77/33 暗三、A♠ 坚果听花**（33%–50%）；**所有无黑桃超对（哪怕 AA/KK！）全员过牌！**',
    oopRaiseValHands: '**已成中小黑桃同花** 与 **77 / 33 / T7s**（趁对手带 A♠ 超对还肯付且第四张黑桃未出时主动 X/R 建池）',
    oopRaiseBlfHands: '带 **A♠ / K♠** 的低对或单张坚果花听牌（如 **A♠7o / K♠6o / Q♠9o**）',
    oopCallHands: '任意 **已成同花**、带 **9♠+** 的单张听花、**带黑桃的 Tx / 7x** 以及强 **AT/KT**',
    oopFoldHands: '**无黑桃的 7x 弱对、3x 底对、无黑桃高张垃圾（KQ/QJ 无黑桃）** 面对持续施压果断弃牌。',
  },

  flop_986ccc: {
    style: 'mono_lo',
    ipCoreHands: '**A♣/K♣ 领衔的大草花同花、T♣7♣ 同花顺、99/88 暗三** 与带 **A♣/K♣** 的强超对/高张',
    ipBluffHands: '仅用带 **A♣ / K♣** 且连顺的超级组合听牌（如 **A♣T / K♣T / Q♣J**）低频小注，**严禁拿普通无花高张诈唬**',
    ipCheckHands: '**无草花的裸 AA/KK/QQ/JJ**、**全部单对 9x/8x**、**无草花 AK/AQ** 与无花空气',
    ipCoreCut: '**没成花、没顺子、也没带 A♣/K♣ 强听牌的单对与高张，一律优先过牌保命**，用过牌剥夺防守方的 X/R 印钞机。',
    ipBoardTrap: '拿 **无草花 AA/KK/QQ** 或 **AK** 在 9♣8♣6♣ 单色连张面上习惯性高频 C-Bet，会高频撞上成花、T7/75 顺子与暗三两对，单手 EV 损极高！',
    ip4bpCore: '4-Bet 池对手几乎无 75/T7 与小草花，**带草花的 AA/KK/QQ/JJ** 与 **A♣K/A♣Q** 用 **20%–25% 小注**控节奏套池。',
    ip4bpCheck: '无草花的 **KK / QQ / AK** 仍优先过牌，防对手慢打的 **TT / JJ / 99** 或偶发草花同花。',
    ip50Core: '仅用 **成花、顺子、带草花大超对、A♣ 强听牌** 打 **33%–50%** 准备跟光；裸单对和无花高张直接过牌控池。',
    ipMwCore: '只用 **A♣/K♣ 坚果花、同花顺、A♣T 超级听牌** 小中注，其余 **90%+ 全员过牌！**',
    oopRaiseValHands: '**成花、T7/75 成顺、98 两对、66/88/99 暗三**（面对进攻方小注高频 X/R 或在对手过牌后转牌领打）',
    oopRaiseBlfHands: '手握 **A♣ / K♣ / Q♣** 的单张大听花，或 **T♣x / 7♣x** 顺花双抽组合',
    oopCallHands: '任意 **成花 / 成顺 / 两对 / 暗三**、带 **J♣+** 的听花以及带 **草花单张的 9x/8x**',
    oopFoldHands: '**无草花单对 8x/6x、无草花纯顺听（T5o/J7o 无草花）** 遇重压立刻止损——追一个被同花统治的裸顺子是典型大漏水！',
  },

  flop_qq5r: {
    style: 'paired_hi',
    ipCoreHands: '**AA / KK / JJ–66 口袋对** 与 **QJ / QT 明三条**（25% 极小注既收 5x 与高张税，又保护 **66–TT** 剥夺对手 A/K/J 高张 13%–23% 的免费反杀权益！）',
    ipBluffHands: '几乎所有带高张或双后门的牌（**AK / AJ / KJ / JTs / T9s / 87s**）——极低成本逼弃对手大量无对空气',
    ipCheckHands: '**顶踢脚明三条（AQ / KQ，锁死桌面 Q 且反杀率仅 7%）与四条 QQ / 55·Q5 葫芦**（最适合混入 10%–15% 过牌诱捕池保护过牌范围）以及 **无后门垃圾（76o/64o）**',
    ipCoreCut: '**AA–66 口袋对 / 弱踢脚三条 Q / 带高张与后门牌** 大面积 25% 小注压制与保护；需要抽牌过牌时优先拿 **AQ/KQ 顶三条与 QQ/Q5 超级怪兽** 慢打诱捕，搭配无后门垃圾。',
    ipBoardTrap: '拿 **AQ/KQ 明三条 Q 或 AA/KK** 急着打 **75% 大注** 会亏掉海量价值——对手范围里大多是高张和弱 5x，大注直接把付钱客户全吓跑！',
    ip4bpCore: '几乎 **全范围 20%–25% 小注**（AA/KK/AK/AQ/JJ–99 全打），SPR 2.2 下极小注就能把对手逼进绝境。',
    ip4bpCheck: '仅极低频拿 **AQ 明三条或 QQ 四条** 慢打过牌诱导对手 AK/JJ 偷鸡。',
    ip50Core: '**AA / KK / JJ–88 / 明三条 Q** 与 **AK / AJ** 全用 **25%–33%** 诱导短码游客的 5x、口袋对和 A 高跟注，转牌直接重锤套池。',
    ipMwCore: '保留 **明三条 Q、55 葫芦、AA–TT、强 AK/AJ** 打 **33% 小注**；**88 以下小对与纯无高张垃圾（76s/64s）** 直接过牌！',
    oopRaiseValHands: '**弱踢脚明三条 Q（Q9s/Q8s/Q7s）** 与 **55 葫芦**（趁对手 AA/KK/AK 高频小注时小加注套池）',
    oopRaiseBlfHands: '带 **后门花+后门顺** 的低牌（**76s / 64s / 87s**）或 **A4s/A3s** 偶发小额 X/R，逼弃对手未中 K/J 高张',
    oopCallHands: '所有 **明三条 Q、任意 5x、22–JJ 口袋对、强 A 高（AK–AT）** 面对小注稳健防守',
    oopFoldHands: '面对小注先扔 **无 A 无后门的纯垃圾（K4o/J7o/93o）**；转牌再吃重注时 **A 高与 22–44** 果断止损。',
  },

  flop_kkjtt: {
    style: 'paired_hi',
    ipCoreHands: '**AK / KQ / KT 三条 K**、**JJ / KJ 葫芦**、**AA** 与 **AJ / QJ 强顶对**（红桃听花存在，小中注同步拿价值+防免费牌）',
    ipBluffHands: '**A♥x♥ / Q♥T♥ / T♥9♥ 红桃听花** 与 **AQ / AT / QT 顺子听牌**（高阻断 + 强成牌权益，下注 EV 极高）',
    ipCheckHands: '**无红桃的弱中对（QQ / TT / 99 / 88）** 与 **无红桃无顺听纯空气（76o/65o）**',
    ipCoreCut: '**三条 K / 葫芦 / AA / 强 Jx + 红桃或 AQ·AT·QT 顺听** 优先下注；**无红桃 QQ/TT–88 与纯空气** 最优先过牌控池。',
    ipBoardTrap: '拿 **无红桃 QQ/TT** 乱打 66% 重注等于自我孤立（被 Kx/JJ 吊打、差牌全跑）；反之拿 **AK/KJ** 面对红桃听花完全慢打也易白送转牌红桃/T。',
    ip4bpCore: '**AA / AK / KQ / JJ / AJ** 与红桃强听牌 **20%–25% 小注**高频推进，对手海量 QQ/TT 极度难受。',
    ip4bpCheck: '无红桃的 **QQ / TT** 优先过牌控池，留着在安全转牌抓对手 AQ/AT 诈唬。',
    ip50Core: '**三条 K、JJ、AA、AJ/QJ** 与 **A♥x♥ 坚果听花** 打 **33%–50%** 向短码的红桃听牌、顺听和弱 Jx 收费，转牌直接全下。',
    ipMwCore: '只打 **三条 K、葫芦、A♥ 强听花、顶对 AJ**（33%–50%）；**QQ / TT / 弱 Jx 与所有无红桃空气** 全员过牌！',
    oopRaiseValHands: '**弱踢脚三条 K（K9s–K5s）** 与 **JJ / KJ 葫芦**（对抗进攻方强 Jx 与红桃听牌直接 X/R 做大底池）',
    oopRaiseBlfHands: '**Q♥T♥ / T♥9♥ / A♥x♥ 红桃强听花** 或 **QT / T9 顺听带红桃**，兼具高权益与反压制力',
    oopCallHands: '所有 **Kx、Jx、红桃听花、AQ/AT/QT 顺子听牌** 与 **带红桃的 QQ/TT/99**',
    oopFoldHands: '**无红桃的 88–22 小对与无红桃无顺听弱高张（A7o/Q8o）** 遇持续下注果断弃牌；多人池里 **弱 Jx（J8s/J7s）** 遇重注立刻止损。',
  },

  flop_tt4r: {
    style: 'paired_lo',
    ipCoreHands: '**JJ–KK 超对、66–99 口袋对** 与 **QT / JT 明三条 T**（**66–99** 面对 A/K/Q/J 高张两街反杀率高达 17%–23%，极需 25%–33% 小注保护并向 4x/小对抽税！）',
    ipBluffHands: '**AK / AQ / KQ / QJ / J9s（双高张或带后门花/顺）**——极低成本打跑大量未中空气并保住补高对权益',
    ipCheckHands: '**AA（落后牌反杀率仅 6% 且阻断 Ax 浮跟）与顶踢脚明三条 AT / KT、44 葫芦**（最适合混入 10%–15% 过牌诱捕池保护过牌范围）以及 **零后门垃圾（75o/63o）**',
    ipCoreCut: '**66–KK 口袋对 / 中弱三条 T / 双高张强后门** 优先 25%–33% 小注保护与拿价值；需要抽牌过牌时优先拿 **AA 与 AT/KT 顶三条** 慢打诱捕，搭配零后门垃圾。',
    ipBoardTrap: '拿 **AA/KK** 在彩虹 TT4 上盲打 **75% 重注** 是巨大 EV 漏水：把对手全部 4x、55–99 和 A 高直接逼跑；反之拿 **66–99** 盲目过牌又白送 A/K/Q/J 高张 17%–23% 免费反杀！',
    ip4bpCore: '**JJ–KK / 99–88 与 AK/AQ/KQ** 几乎 **全范围 20%–25% 极小注**推进，4-Bet 池对手几乎没有 Tx，极小注全面压制。',
    ip4bpCheck: '仅极低频拿 **AA**（极低被反杀率 + 阻断 Ax）慢打过牌诱导对手 AK/AQ 偷鸡。',
    ip50Core: '**JJ–AA 大超对、88–99** 与 **明三条 T** 用 **33%–50%** 稳步扩池，锁死转牌全下收割短码游客的 4x、55–77 与顽固 A 高。',
    ipMwCore: '只用 **明三条 T、44 葫芦、QQ–AA** 打 **25%–33% 小注**（遇加注立刻高度警惕明三条 T！）；**JJ 以下对子与无后门高张** 全部过牌。',
    oopRaiseValHands: '**T9s / T8s / T7s / KT 明三条 T** 与 **44 葫芦**（防守方在公对 T 面上三条密度极高，面对小注高频 X/R 建池）',
    oopRaiseBlfHands: '带 **双后门（J9s / Q8s / 76s / 65s）** 或 **A5s/A3s** 的小额过牌加注，逼弃对手未中 K/Q/J 高张',
    oopCallHands: '全部 **明三条 T、任意 4x、22–99 口袋对** 与 **带后门花的 A 高 / KQ / QJ** 面对小注稳健防守',
    oopFoldHands: '**无后门低牌垃圾（93o/85o/62s）** 翻牌直接秒弃；转牌面对第二枪重注时 **A 高与弱 4x** 果断止损。',
  },

  flop_774tt: {
    style: 'paired_lo',
    ipCoreHands: '**88–AA 超对（尤其带黑桃阻断）**、**7x 三条** 与 **44 葫芦**（坚持小注防被三条 7 反杀成巨底池）',
    ipBluffHands: '**A♠x♠ / K♠x♠ / Q♠x♠ 黑桃同花听牌** 与 **65s / 86s / 53s 顺子听牌**（高权益半诈唬，被加注也能从容继续）',
    ipCheckHands: '**无黑桃的 88–TT 脆弱中对**、**无黑桃纯高张（KQo/QJo/AJo 无黑桃）** 与 **无后门垃圾**',
    ipCoreCut: '**超对带黑桃 / 7x 三条 / 强黑桃听花 / 强顺听** 优先小注；**无黑桃 88–TT 与无黑桃高张** 最优先过牌控池。',
    ipBoardTrap: '在 7♣7♠4♠ 上拿 **AA/KK/QQ 乱打 75% 重注** 是教科书级大亏：一旦对手握有 7x 三条，你打大注等于主动帮对方把三条喂成巨底池！',
    ip4bpCore: '4-Bet 池 **全场 0 组三条 7**！**AA–99 与 AK/AQ** 用 **25% 极小注（85%–95%）** 全范围无情施压。',
    ip4bpCheck: '仅极少数 **无黑桃 99 / 88** 偶发过牌保护过牌范围。',
    ip50Core: '**99–AA 超对、44、强黑桃听花** 打 **33%–50%** 稳步套池，防短码游客用 4x、66/55 和黑桃听牌便宜看牌。',
    ipMwCore: '仅用 **7x 三条、44、带黑桃 AA/KK、A♠ 强听花** 打 **25%–33% 小注**试探，**遇任何人加注立即准备弃掉裸超对！**',
    oopRaiseValHands: '**海量 7x 三条（A7s/K7s/87s/76s/75s）** 与 **44 葫芦**（低公对面上三条密度压制，高频 X/R 惩罚过度 C-Bet）',
    oopRaiseBlfHands: '**65s / 53s / 86s 顺听牌**、**低黑桃同花听牌（9♠6♠/8♠5♠）** 与 **A♠x** 阻断坚果听花',
    oopCallHands: '所有 **7x、4x、55–66/88+、任意黑桃听花、顺听** 与 **带黑桃单张的 A/K 高**',
    oopFoldHands: '**无黑桃无顺听的高张（QTo/J9o 无黑桃）与 33/22 无黑桃** 果断止损；**弱 4x** 转牌遇重枪不硬抓。',
  },

  flop_a88r: {
    style: 'paired_hi',
    ipCoreHands: '**AK / AQ / AJ 强顶对**、**AA / A8 葫芦** 与 **8x 三条**（小注持续向对手弱 Ax、中小口袋对和 K/Q 高张抽税）',
    ipBluffHands: '**KQ / KJ / QJ / JTs / 76s（带后门花/顺）**——借强 Ax 范围优势用极小注逼弃对手海量无对空气',
    ipCheckHands: '**KK / QQ / JJ 夹心大口袋对**（实测对手已有 28.7% 的 Ax/8x 直接领先你，且落后牌反杀率仅 6.3%——高撞墙 + 低保护需求，过牌抓鸡 EV 远高于下注！）与 **无后门垃圾**',
    ipCoreCut: '**所有 Ax / 8x 明三条 / 带后门高张空气** 优先极小注；**KK / QQ / JJ 夹心大口袋对** 是最标准的过牌控池主力！',
    ipBoardTrap: '拿 **KK / QQ / JJ** 在 A♦8♣8♠ 上习惯性下注（尤其半池以上）是高频漏水——77–22 全弃、Ax/8x 全跟或反加，过牌 EV 明显更高！',
    ip4bpCore: '**AA / AK / AQ / A5s–A4s** 与几乎全范围 **20%–25% 极小注**压制，对手范围里的 QQ/JJ/KK 极度煎熬。',
    ip4bpCheck: '**KK / QQ / JJ** 可混入 30%–40% 过牌控池，防止撞上对手 AK/AQ 主动送两条街。',
    ip50Core: '**所有 Ax（A9+）、AA、8x** 用 **33%–50%** 稳步做大底池准备转牌全下收割短码弱 Ax；**KK–TT** 控池抓鸡不急着打光。',
    ipMwCore: '只用 **AQ+ / AA / 8x 三条** 打 **25%–33% 小注**试探（绝不打大注，遇加注高度警惕 8x！）；**KK–99 与纯空气全过！**',
    oopRaiseValHands: '**海量 8x 三条（A8/K8s/98s/87s/86s）**（制裁进攻方强 Ax 的头号核武器，面对小注积极 X/R 建池）',
    oopRaiseBlfHands: '带 **后门花+顺的 76s / 65s / 97s** 或 **无 A 弱高张带后门（QTs/J9s）** 偶发小额 X/R，逼弃对手 KK–99 与空气',
    oopCallHands: '所有 **Ax（无论踢脚）、8x 三条、99–22 口袋对（面对小注先跟一条街）**',
    oopFoldHands: '**无 A 无对纯空气（K6o/Q9o/J5s 无后门）** 秒弃；转牌遇第二枪重注时 **77 以下小口袋对与无 8 的 K 高** 冷血放弃。',
  },

  flop_ak9r: {
    style: 'dry_hi',
    ipCoreHands: '**AA / KK / 99 / AK 顶两对**、**AQ / AJ / AT 强顶对**（范围压制面，按当前尺度持续抽取弱 Kx/9x 价值）',
    ipBluffHands: '**QJs / QTs / JTs 卡顺听牌**（自带顺子补牌 + 阻断对手 KQ/KJ，下注 EV 极高！）与带后门花的弱高张',
    ipCheckHands: '**弱 Kx（KT/K8s）与中等口袋对（QQ / JJ / TT）**——打不动 Ax 又赶跑更差牌，最优先过牌抓鸡',
    ipCoreCut: '**AQ+ / 两对+ / QJ·QT·JT 卡顺** 必打（若走大注线则它们独享大注）；**弱 Kx、QQ–TT 夹心对与无后门低牌** 最优先过牌或切小注。',
    ipBoardTrap: '拿 **QQ / JJ / TT** 在 A♠K♦9♣ 上打 **66%+ 大注** 是重度负 EV 操作——被所有 Ax/Kx 碾压，过牌控池抓鸡才赚最多！',
    ip4bpCore: '几乎 **95% 全范围 20%–25% 极小注**推进——4-Bet 进攻方垄断 **AA / KK / AK / AQ**，SPR 2.2 下极小注锁死对手 QQ/JJ。',
    ip4bpCheck: '仅 **JJ / TT** 偶发过牌保命，不把中对打成无意义诈唬。',
    ip50Core: '**所有 Ax（AT+）、AK、KK、99** 与强 **KQ** 直接 **33%–50%** 迅速套池，转牌推光收割短码游客的弱 Kx/9x/卡顺。',
    ipMwCore: '只用 **AQ+ / AK / 99 / K9 / QJ–JT 强卡顺** 打 **50%–66%** 价值；**QQ / JJ / TT / 弱 Kx 与纯空气** 全部过牌！',
    oopRaiseValHands: '**99 暗三、A9s / K9s 两对**（隐蔽怪兽！对抗进攻方强 Ax 直接 X/R 建池）',
    oopRaiseBlfHands: '**QJs / QTs / JTs 卡顺听牌**（带后门花更佳）——有 4 张坚果顺子补牌且阻断对手 KQ/AJ',
    oopCallHands: '所有 **Ax、Kx、9x（面对小注）**、**QJ/QT/JT 卡顺** 与 **带后门花的 QQ–TT**',
    oopFoldHands: '**无顺听的 88–22、无后门低牌（86s/75s/64o）** 面对小注即可开始弃牌；面对大注时 **弱 9x 与 TT 以下对子** 冷血秒弃！',
  },

  flop_aj6r: {
    style: 'dry_hi',
    ipCoreHands: '**AA / JJ / 66 / AJ 顶两对**、**AK / AQ / AT 强顶对**（按当前尺度稳健建立底池，切忌过度慢打浪费价值）',
    ipBluffHands: '**KQs / KTs / QTs 强卡顺听牌**（4 张坚果顺补牌 + 双高张阻断）与带后门花的 **98s / 87s / 75s**',
    ipCheckHands: '**KK / QQ / TT–77 夹心口袋对** 与 **弱 Jx（JT/J9s）**——夹在 Ax 和空气中间，过牌抓鸡 EV 远高于下注',
    ipCoreCut: '**AT+ / 两对+ / KQ·KT·QT 卡顺** 必打（走大注线时它们打大注）；**A9–A2 弱顶对、弱 Jx 与 KK/QQ 夹心对** 优先过牌或小注。',
    ipBoardTrap: '拿 **KK / QQ** 在 A♦J♣6♠ 上硬打大注会自我孤立；相反，拿 **AK/AQ/AJ** 在澳门黏池全程过牌慢打也会白白少赢半个买入！',
    ip4bpCore: '**AA / JJ / AK / AQ / AJ** 与全范围 **25% 小注**高频压制，SPR 2.2 下极小注轻松锁死对手 KK/QQ。',
    ip4bpCheck: '**KK / QQ / TT** 可混入 25%–35% 过牌控池，留着在安全转牌防偷鸡。',
    ip50Core: '**AT+ 强顶对、AJ、AA、JJ** 直接打 **50%–66%** 提前做大底池，转牌丝滑全下收割短码的弱 Ax 与 Jx；**KK/QQ** 改打小注或过牌抓鸡。',
    ipMwCore: '仅用 **AQ+ / AJ / JJ / 66 / KQ–QT 强顺听** 打 **50%–66%** 价值；**KK / QQ / 弱 Jx / 纯空气** 一律过牌！',
    oopRaiseValHands: '**66 暗三、A6s / J6s 两对**（隐藏暗三两对，面对进攻方 AK/AQ 直接 X/R 建池）',
    oopRaiseBlfHands: '**KQs / KTs / QTs 卡顺** 与 **带后门花的 87s / 75s / 54s**（不阻断对手弃牌范围，转牌出后门可连开）',
    oopCallHands: '所有 **Ax、强 Jx（KJ/QJ/JT）、KQ/KT/QT 卡顺** 与 **6x（面对小注）**',
    oopFoldHands: '**无后门的 55–22、弱 6x（面对大注）、无顺听垃圾高张（K8o/Q9o）** 直接弃牌；多人池 **A7o 以下弱 Ax** 遇重注加注立刻警惕踢脚反杀！',
  },

  flop_k94r: {
    style: 'dry_hi',
    ipCoreHands: '**AA / AK / KQ / KJ 强顶对**、**99 / 44 / K9s 两对+**（干燥 K 高面，强顶对与两对稳定收取弱 Kx/9x/中对价值）',
    ipBluffHands: '**QJs / QTs / JTs 卡顺听牌（带后门花）** 与 **A5s–A2s / 76s / 65s 双后门**——低成本拿满弃牌率且转牌发展性强',
    ipCheckHands: '**QQ / JJ / TT 中等口袋对**、**A9s / 98s 中对**、**零后门垃圾（86o/75o）** 与偶发慢打的 **KK 顶暗三**（锁死全部 Kx）',
    ipCoreCut: '**KQ+ / AA / 两对+ / 强卡顺后门** 必打；**QQ–TT、弱 9x、无后门空气** 及偶发慢打的 **KK 顶暗三** 最优先进入过牌池。',
    ipBoardTrap: '拿 **QQ / JJ / TT** 在 K♠9♥4♦ 上打 **75% 大注**（或拿 **KK 顶暗三**在干燥面狂轰超池）都是典型高 EV 损错打：前者自我孤立、后者吓跑唯一能付钱的弱牌！',
    ip4bpCore: '**AA / AK / KQ / KK** 与几乎全范围 **25%–33% 小注**（SPR 2.2 下极小注即可两街打光，留住对手 QQ/JJ/AQ）。',
    ip4bpCheck: '仅 **KK 顶暗三**（极强阻断）与 **QQ / JJ** 偶发 20% 过牌抓对手 AQ/AJ 诈唬。',
    ip50Core: '**AA / AK / KQ / KJ / 99 / 44** 用 **33%–50%** 稳步推进，两街打光收割短码的弱 Kx/9x/A 高；**QQ–TT** 小注试探或过牌抓鸡。',
    ipMwCore: '只用 **KQ+ / AA / 两对+ / 强后门 QJs** 打 **50%–66%** 价值；**QQ–TT / 9x / 弱 Kx（K8s 以下）与空气** 全员过牌！',
    oopRaiseValHands: '**44 / 99 暗三、K9s / K4s 两对**（干燥 K 高面反击进攻方 AK/AA 的纯坚果核武器，果断 X/R 建池）',
    oopRaiseBlfHands: '**QJs / QTs / JTs 卡顺听牌**（带后门花）与 **76s / 65s / 53s 双后门（后门花+后门顺）**',
    oopCallHands: '所有 **Kx、强 9x（A9/T9/98）、TT–55 口袋对（面对小注）** 与 **强 A 高带后门（AQ/AJ/AT）**',
    oopFoldHands: '**无后门的 33–22、无对无顺听低牌（86o/75o）** 面对小注即可弃牌；面对 **75% 大注** 时 **无后门 A 高、弱 4x 与 88 以下对子** 冷血秒弃！',
  },

  flop_qt8r: {
    style: 'wet_hi',
    ipCoreHands: '**J9 坚果顺、QQ / TT / 88 暗三、QT 两对** 与 **AA / KK / AQ 脆弱强牌**（动态顺面必须重注保护权益并向听顺收费！）',
    ipBluffHands: '**KJ / AJ 双卡顺（8 Outs 超级顺听）与 K9s / J7s / 97s 强顺子听牌**（带后门花更佳）——阻断 J9 顺子且翻盘补牌极多',
    ipCheckHands: '**弱顶对（Q9s/Q7s）、中对（AT/KT/JT）、弱对（99/8x）** 与 **无顺听纯空气（65s/54s/A4s）**',
    ipCoreCut: '清晰切在 **AQ / KQ**：**AQ+ / 超对 / 两对+ / 顺子 + KJ·AJ·97 强顺听** 必打重注；**Q9s 以下弱 Qx、所有 Tx/8x、99 与无听牌空气** 果断过牌！',
    ipBoardTrap: '拿 **AA / KK / AQ / 暗三** 在 Q♦T♣8♠ 上打 **25% 小注或过牌慢打** 是单手亏 1.5–3 BB 的致命红线——A/K/J/9/7 半副牌都会毁掉牌面！',
    ip4bpCore: '4-Bet 池对手也大量持有 **QQ / TT / JJ**，改用 **25%–33% 小注**控池套池：**QQ/TT/AA/KK/AQ** 推进，**AK / KJ / AJ** 兼具顺听+高张高频小注。',
    ip4bpCheck: '无顺听的 **99 / JJ** 优先过牌控池，防止在小 SPR 里撞上对手 QQ/TT 暗三。',
    ip50Core: '**AA / KK / AQ / KQ / 两对+ / J9 顺子** 与 **KJ / AJ / AK 强顺听** 直接打 **66%–80%**，两街全下绝不给短码便宜买顺！',
    ipMwCore: '只用 **J9 顺子、暗三、QT 两对、KJ/AJ 顶级顺听** 打 **75%** 重注；**裸单对 AA/KK/AQ** 在 4 人动态顺面也要高频过牌控池！',
    oopRaiseValHands: '**J9 坚果顺、88 / TT 暗三、QT / Q8 / T8 两对**（动态顺面必须立刻 X/R 建池并剥夺对手免费买顺）',
    oopRaiseBlfHands: '**97s / KJ / AJ / K9s 两头或双卡顺听牌** 或 **A9s / J8s 带一对+顺听**',
    oopCallHands: '所有 **Qx、强 Tx（AT/KT/JT）、AK/AJ/KJ/K9 强顺听** 与 **带顺听的 99 / 8x**',
    oopFoldHands: '**无顺听小口袋对（77–22）、无顺听弱 8x（面对大注）、A7o–A2o 纯空气** 直接秒弃——绝不拿 77/66 在 QT8 顺面抓鸡！',
  },

  flop_952r: {
    style: 'dry_lo',
    ipCoreHands: '**TT–AA 全部大超对**、**99 / 55 暗三** 与 **A9s / K9s 强顶对**（低干燥面超对极强，主动收费防高张免费反超）',
    ipBluffHands: '**双高张带后门花/顺听（AK / AQ / KQ / QJ / 87s / 76s / 64s / 43s）**——高张自带 6 张反超补牌且逼弃大量低牌垃圾',
    ipCheckHands: '**弱 9x（Q9s/J9s 弱踢脚）、中对（66–88 / A5s / 54s）** 与 **无后门弱高张（K7o/Q8o/J7o）**',
    ipCoreCut: '**TT–AA 超对 / A9–K9 / 强双高张+顺听** 优先下注；**66–88 中对、5x/2x、弱 9x 与无后门低高张** 优先进入过牌池。',
    ipBoardTrap: '拿 **TT–AA 大超对** 在干燥 9♦5♣2♠ 上过度害怕低面而全员过牌，会白白放对手 KQ/QJ/87 免费看转牌反超——它和 876tt 完全不同，超对必须主动收费！',
    ip4bpCore: '**TT–AA 全超对** 与 **AK / AQ / KQ** 用 **25% 小注（85%+）** 全范围碾压，对手几乎没有 99/55/22。',
    ip4bpCheck: '仅极少数 **无后门 KQ / QJ** 偶发过牌保护过牌线。',
    ip50Core: '**TT–AA 全部超对** 与 **A9/K9** 直接打 **50%–66%**，准备转牌全下，狠狠收割短码游客的 9x、5x、66–88 和乱飘高张！',
    ipMwCore: '只用 **TT–AA 大超对、99/55 暗三、A9 顶对** 打 **50%** 价值；**所有未中高张（AK/AQ/KQ）与 88 以下对子** 全部过牌！',
    oopRaiseValHands: '**55 / 22 / 99 暗三、95s 两对**（低干燥面反击大超对的核心武器，面对下注果断 X/R 建池）',
    oopRaiseBlfHands: '**87s / 76s / 64s / 43s / A3s / A4s 顺子听牌（带后门花）**——不阻断弃牌范围且转牌中顺直接清台大超对',
    oopCallHands: '所有 **9x、5x、66–88 口袋对、两头/卡顺听牌** 与 **带后门花的强 A 高（AK–AT）**',
    oopFoldHands: '**无后门弱高张（K8o/Q7o/J6o）与弱 2x（面对重注）** 直接弃牌；转牌遇第二枪大注时 **裸 5x 与 33–44** 果断止损。',
  },

  flop_765r: {
    style: 'wet_lo',
    ipCoreHands: '**98 坚果顺、84 / 43 顺子、77 / 66 / 55 暗三、76 两对** 及 **AA / KK / QQ 顶级大超对**（低连张湿面精选强牌打重注保护）',
    ipBluffHands: '**带两头顺听的高张（A8s / K8s / Q8s / T8s / A4s）** 与 **97s / 87s**——握有 8 或 4 阻断顺子且反杀补牌多',
    ipCheckHands: '**88–JJ 中小超对（极易被顺子/两对/高张反杀）**、**单对 7x/6x/5x** 与 **无顺听高张（AK/AQ/KQ）**',
    ipCoreCut: '**QQ+ 顶级超对 / 暗三顺子两对 + 含 8·4 强顺听** 用大注极化进攻；**JJ 以下超对、弱单对与无顺听高张** 高优先过牌保命！',
    ipBoardTrap: '在 7♣6♦5♠ 上拿 **AK / AQ / 99 / TT** 习惯性打 **33% 范围小注** 是全书最亏 EV 的坏习惯之一——等于给防守方的 98/84/76/65/暗三免费送 X/R 筹码！',
    ip4bpCore: '4-Bet 池 **全桌 0 暗三 0 顺子 0 两对**！**AA–TT 超对** 与全范围用 **25% 极小注（85%–95%）** 全面称王套池。',
    ip4bpCheck: '仅少量 **无后门 AQ / KQ** 偶发过牌控池。',
    ip50Core: '**99–AA 强超对、暗三、顺子** 与 **A8/98** 直接打 **66%–80%** 两街全下；**AK/AQ 没中直接过牌**。',
    ipMwCore: '只用 **98 顺子、77/66/55 暗三、76 两对** 打 **75%+** 重注；**包括 AA/KK 在内的所有裸超对全员过牌！**',
    oopRaiseValHands: '**98 / 84 / 43 顺子、76 / 65 / 75 两对、77 / 66 / 55 暗三**（低连张面坚果极密集，面对 C-Bet 高频 X/R 收割！）',
    oopRaiseBlfHands: '**含 8 或 4 的单对+听顺（87/86/85/54/64）** 与 **A8s / K8s / 94s**——强阻断顺子且不怕被跟注',
    oopCallHands: '所有 **顺子/两对/暗三、任意 7x/6x/5x、88+、含 8/9/4/3 的两头或卡顺听牌**',
    oopFoldHands: '**无 8 无 4 的纯高张空气（KQ/KJ/QJ/AT 无听牌）与 33/22** 面对重注立刻秒弃！',
  },

  flop_kqjtt: {
    style: 'wet_hi',
    ipCoreHands: '**AT 坚果顺、T9 顺子、KK / QQ / JJ 暗三、KQ / KJ / QJ 两对** 与 **A♥x♥ 坚果同花听牌**',
    ipBluffHands: '**A♥9♥ / A♥5♥ 坚果红桃听花** 与 **T♥8♥ / 9♥8♥ 顺花双抽听牌**——阻断顺子/坚果花且权益极高',
    ipCheckHands: '**无红桃的 AA / AK / AQ（单对在三高湿面极脆弱！）**、**弱 Qx / 弱 Jx**、**TT（卡顺+中对控池）**',
    ipCoreCut: '**AT/T9 顺子 / 暗三 / 两对 + 红桃强组合听牌** 优先打价值或极化；**无红桃 AA / AK / AQ 与单对 Qx/Jx** 高优先过牌控池（切忌硬打三条街！）。',
    ipBoardTrap: '在 K♥Q♣J♥ 上拿 **无红桃 AA 或 AK** 连开三枪重注是澳门 50/100 输光整叠筹码的头号元凶——对手跟注范围挤满两对、暗三、AT 顺与红桃强听牌！',
    ip4bpCore: '4-Bet 池 **ATs / KK / QQ / JJ / KQs / 带红桃 AA·AK** 用 **25%–33% 小注**控池套池，绝不盲目打大注自毁。',
    ip4bpCheck: '**无红桃的 AA / AK / AQ** 高度优先过牌控池（SPR 2.2 下既保护过牌范围，又能抓对手偷鸡）。',
    ip50Core: '**AT/T9 顺子、暗三、两对、A♥x♥/T♥x♥ 超级听牌** 与 **带红桃 AK/AA** 打 **60%–75%** 两街打光；**弱单对 Qx/Jx** 控池不硬拼。',
    ipMwCore: '只用 **AT/T9 顺子、暗三、KQ 顶两对、A♥T♥ 超级听牌** 打 **66%–80%**；**裸单对 AA / AK 在 4 人池全员过牌！**',
    oopRaiseValHands: '**AT / T9 顺子、JJ / QQ 暗三、QJ / KJ / KQ 两对**（双色三高面立刻 X/R 建池并向单对+听牌重收费）',
    oopRaiseBlfHands: '**A♥x♥ 坚果花听、T♥8♥ / 9♥8♥ 顺花双抽、含 T 的红桃听牌**',
    oopCallHands: '所有 **两对+、顺子、强顶对（AK/KQ）、任意红桃听花** 与 **带顺听的 Ax / Tx（KT/QT/JT）**',
    oopFoldHands: '**无红桃无顺听的 99–22、弱 Jx（J8s/J7s 无红桃）与纯空气** 直接秒弃——无顺无花单小对胜率趋近于零！',
  },

  flop_qj4tt: {
    style: 'wet_hi',
    ipCoreHands: '**AA / KK / AQ / KQ 强顶对超对**、**QQ / JJ / 44 暗三、QJ 顶两对**（双高湿面保护权益并向黑桃听花+顺听收费）',
    ipBluffHands: '**A♠x♠ / K♠x♠ 强黑桃听花、K♠T / A♠T / T9s 两头顺/强卡顺听牌**——高反超补牌 + 阻断顶对',
    ipCheckHands: '**弱顶对（Q9s/Q8s）、中对（AJ/KJ/JT）、TT–77 中口袋对** 与 **无黑桃无顺听纯空气（86o/75o）**',
    ipCoreCut: '清晰切在 **KQ / AQ**：**KQ+ / AA–KK / 两对+ + 强黑桃/顺听** 必打；**QT 以下弱 Qx、所有 Jx、TT 以下对子与纯空气** 优先过牌控池！',
    ipBoardTrap: '拿 **AA / KK / AQ / QJ** 在 Q♠J♦4♠ 湿面慢打过牌会亏掉巨额保护 EV（对手黑桃听花+KT/T9/AT 顺听全免费买牌）；反之拿 **KJ / AJ / TT** 硬打大注等于自我孤立！',
    ip4bpCore: '4-Bet 池双方都大量持有 **QQ / JJ / AQ / KQ**，改用 **25%–33% 小注**控节奏：**AA/KK/AQ/KQ/QQ/JJ** 推进，**A♠K / K♠T♠** 强听牌施压。',
    ip4bpCheck: '无黑桃的 **TT / 99** 与无黑桃 **AK（仅卡顺）** 优先过牌控池，防止撞上对手 QQ/JJ/AQ 瞬间清台。',
    ip50Core: '**AA / KK / AQ / KQ / 两对+ / 暗三** 与 **A♠x♠ / K♠T♠ 强组合听牌** 直接 **66%–75%** 准备两街打光，绝不让短码便宜追花追顺！',
    ipMwCore: '仅用 **AQ+ / AA–KK / 两对+ / A♠T♠·K♠T♠ 顶级组合听牌** 打 **66%–75%**；**弱 Qx、所有 Jx、TT 与纯空气** 一律过牌！',
    oopRaiseValHands: '**44 暗三、QJ / Q4s / J4s 两对**（隐蔽两对暗三，趁牌面湿润且对手超对/顶对爱付钱时果断 X/R 建池）',
    oopRaiseBlfHands: '**T9s / K9s / KTs 顺听（带黑桃更佳）**、**A♠5♠ / K♠8♠ / 9♠8♠ 黑桃听花**（高权益 + 阻断坚果花）',
    oopCallHands: '所有 **Qx、强 Jx（KJ/AJ/JT）、任意黑桃听花、KT/AT/T9 顺子听牌** 与 **带黑桃的 4x**',
    oopFoldHands: '**无黑桃无顺听的 99–55、无黑桃弱 4x（面对大注）与无听牌低牌** 立刻秒弃！',
  },

  flop_kt6tt: {
    style: 'wet_hi',
    ipCoreHands: '**AA / AK / KQ / KJ 强顶对超对**、**KK / TT / 66 暗三、KT 两对**（方块听花+顺听极多，必须主动向听牌收费！）',
    ipBluffHands: '**A♦x♦ / Q♦x♦ 方块强听花、QJs / Q9s / J9s / AQs 顺听牌**——阻断顶对并握有海量转牌强听补牌',
    ipCheckHands: '**弱 Kx（K9s/K8s）、所有中对 Tx（AT/QT/JT）、JJ/QQ 夹心对** 与 **无方块无顺听空气（85o/74o）**',
    ipCoreCut: '**KJ+ / AA / 两对+ + 方块听花/QJ·J9 顺听** 必打；**QQ/JJ 夹心对、所有 Tx、弱 Kx 与无听牌空气** 优先过牌控池！',
    ipBoardTrap: '把湿润双色 K♦T♦6♣ 当成干燥 K94r 闭眼全范围乱打，或拿 **QQ / JJ** 在此面硬打大注，都是澳门极常见的高 EV 损漏水！',
    ip4bpCore: '4-Bet 池进攻方垄断 **AA / KK / AK** 而对手挤满 **QQ / JJ / AQ**，用 **25%–33% 小注（75%–85%）** 无情压榨 QQ/JJ。',
    ip4bpCheck: '仅 **无方块的 QQ / JJ** 优先过牌控池，留着在安全转牌防偷鸡。',
    ip50Core: '**AA / AK / KQ / KJ / 两对+ / 暗三** 与 **A♦x♦ / Q♦J♦ 强听牌** 直接 **66%–75%** 两街套池，向短码的方块听花与弱 Kx/Tx 猛收费！',
    ipMwCore: '仅用 **KQ+ / AA / 两对+ / A♦Q♦·Q♦J♦ 顶级听牌** 打 **66%–75%**；**QQ / JJ / Tx / 弱 Kx 与无听牌空气** 全员过牌！',
    oopRaiseValHands: '**66 / TT 暗三、KT / K6s / T6s 两对**（双色连张面面对进攻方 AK/AA/KQ 毫不手软，直接 X/R 建池）',
    oopRaiseBlfHands: '**Q♦J♦ / Q♦9♦ / J9s / QJs 强顺花组合听牌** 与 **A♦5♦ / 9♦8♦ 方块听花**',
    oopCallHands: '所有 **Kx、强 Tx（AT/QT/JT）、任意方块听花、QJ/AQ/J9 顺听** 与 **带方块的 JJ/QQ/6x**',
    oopFoldHands: '**无方块的 99–77/55–22、无方块弱 6x（面对重注）、无顺无花纯空气（A8o/A7o 无方块）** 直接秒弃！',
  },

  flop_a73tt: {
    style: 'dry_hi',
    ipCoreHands: '**AK / AQ / AJ 强顶对**、**AA / 77 / 33 暗三、A7s 两对**（A♠ 在牌面，**K♠ 是坚果听花牌！**）',
    ipBluffHands: '**K♠x♠ / Q♠x♠ / J♠x♠ 黑桃听花**（无 A♠ 阻断困扰！）与 **65s / 54s / 64s 顺听及带黑桃后门高张（KQs/KJs）**',
    ipCheckHands: '**KK / QQ / JJ / TT–88 夹心口袋对**（在 A 高面过牌抓鸡 EV 最高）与 **无黑桃弱 7x / 纯空气（K9o/Q8o）**',
    ipCoreCut: '**AJ+ / 两对+ / 暗三 + 强黑桃听花** 必打（走大注极化线时它们打大注）；**A9–A2 弱顶对、KK–88 夹心对与无黑桃垃圾** 优先过牌或小注。',
    ipBoardTrap: '拿 **KK / QQ / JJ** 在 A♠7♠3♦ 上打 **66%+ 大注** 是重度亏 EV 错打；同时在多人池拿无黑桃中对/弱 Ax 硬打极易撞上暗三与强 Ax！',
    ip4bpCore: '**AA / AK / AQ / A5s–A4s** 与几乎全范围 **25% 极小注（85%–95%）**，SPR 2.2 下极小注锁死对手 KK/QQ/JJ。',
    ip4bpCheck: '**无黑桃的 KK / QQ / JJ** 可混入 25% 过牌控池，防止撞上对手 AK/AQ 白送两街。',
    ip50Core: '**AT+ 强顶对、两对+、暗三** 与 **K♠x♠ 强听花** 直接打 **50%–66%** 锁死两街打光，收割短码的弱 Ax、7x 与黑桃听牌；**KK–88** 控池抓鸡。',
    ipMwCore: '只用 **AQ+ / 两对+ / 暗三 / K♠Q♠·K♠J♠ 顶级黑桃听花** 打 **50%–66%**；**KK–88、非黑桃中对与空气** 全员过牌！',
    oopRaiseValHands: '**77 / 33 暗三、A7s / A3s / 73s 两对**（隐蔽两对暗三，对抗进攻方 AK/AQ 直接 X/R 建池）',
    oopRaiseBlfHands: '**K♠x♠ / Q♠x♠ 强黑桃听花** 与 **65s / 54s / 64s 顺听（带黑桃更佳）**',
    oopCallHands: '所有 **Ax（无论踢脚）、强 7x（K7/87/76）、任意黑桃听花、54s/65s 顺听** 与 **带黑桃的 88–TT（面对小注）**',
    oopFoldHands: '**无黑桃的 66–22、无黑桃弱 3x（面对大注）、无黑桃非 A 高张（KQ/KJ/QJ 无黑桃）** 秒弃；多人池 **A8o 以下弱 Ax** 遇重注加注立刻止损！',
  },

  flop_a54tt: {
    style: 'wet_hi',
    ipCoreHands: '**AK / AQ / AJ 强顶对**、**AA / 55 / 44 暗三、A5s / A4s 顶两对、32s 顺子**（A♥ 在牌面，**K♥ 是坚果听花牌！**）',
    ipBluffHands: '**K♥x♥ / Q♥x♥ 红桃听花、76s / 63s / 62s 顺听与 K3s / Q3s 带红桃卡顺**（高权益半诈唬，既可成花又能中 2/3/6 轮子顺反杀！）',
    ipCheckHands: '**KK / QQ / JJ / TT–66 夹心口袋对**（在 A 高轮子湿面极其脆弱）与 **无红桃无顺听弱高张（K9o/Q8o/J9o）**',
    ipCoreCut: '**AJ+ / A5–A4 两对 / 暗三 + K♥Q♥ 红桃与 76/63 顺听** 必打；**KK–66 全部夹心对子与无听牌垃圾** 最优先过牌！',
    ipBoardTrap: '拿 **KK / QQ / JJ** 在 A♥5♣4♥ 上盲目下大注是巨大 EV 损——既被所有 Ax 碾压，又怕 54/A5/A4/32 反杀；另外 **A5s/A4s 顶两对** 务必加速造池防红桃与 2/3/6！',
    ip4bpCore: '4-Bet 池进攻方自带 **AA / AK / AQ + A5s / A4s 顶两对**（翻前 4-Bet 诈唬全变超级坚果！），**90%+ 全范围 25% 极小注**碾压全场！',
    ip4bpCheck: '仅 **无红桃的 KK / QQ / JJ** 可低频混入过牌控池。',
    ip50Core: '**AT+ 强顶对、A5/A4 两对、暗三、强红桃听花** 直接 **50%–66%** 两街全下，狠狠收割短码游客的弱 Ax、红桃听牌和 66–TT！',
    ipMwCore: '只用 **AQ+ / A5–A4 两对 / 暗三 / K♥x♥ 顶听花** 打 **50%–66%** 直白价值；**KK–66 与纯空气** 全部过牌！',
    oopRaiseValHands: '**32s 顺子、54s / A5s / A4s 两对、55 / 44 暗三**（轮子面隐蔽两对暗三极多，对抗进攻方 AK/AQ 直接 X/R 建池并防免费红桃/顺子！）',
    oopRaiseBlfHands: '**K♥x♥ / Q♥x♥ 红桃听花、76s / 63s 顺听（带红桃更佳）** 与 **65s / 64s 带一对+卡顺**',
    oopCallHands: '所有 **Ax、5x/4x（尤其带红桃或顺听）、任意红桃听花、63/76/K3 顺听**',
    oopFoldHands: '**无红桃的 KQ / KJ / QJ / JT 纯高张（0 顺听 0 听花）与无红桃 99–66（面对重注）** 果断弃牌！',
  },

  flop_j97tt: {
    style: 'wet_hi',
    ipCoreHands: '**T8 坚果顺、JJ / 99 / 77 暗三、J9 两对** 及 **AA / KK / QQ / AJ 脆弱强牌**（高度动态湿面，必须重注向红桃听花与海量顺听收费！）',
    ipBluffHands: '**A♥x♥ / K♥x♥ / Q♥x♥ 红桃强听花、KT / QT / Q8s / T9s 顺花组合听牌**——高反超补牌 + 阻断 T8 坚果顺',
    ipCheckHands: '**弱顶对（J8s/J6s）、中对（A9/K9/T9/88）、TT（易撞顺/两对）** 与 **无红桃无顺听纯空气（A5o/K4o/64o）**',
    ipCoreCut: '**QQ+ / AJ / 两对+ / T8 顺子 + 红桃/T8 相关强听牌** 必打重注；**KJ 以下单对、TT–88、无听牌高张** 高优先过牌保命！',
    ipBoardTrap: '在 J♥9♥7♣ 上打 **33% 范围小注**（单挑深筹）或拿 **AA/KK/QQ** 过牌慢打都是单手亏 **1.5–3 BB** 的顶级红线——红桃与 K/Q/T/8/6 瞬间改写牌面！',
    ip4bpCore: '4-Bet 池对手极少 T8/J9/97，**JJ / AA / KK / QQ** 与 **带红桃 AK/AQ** 用 **25%–33% 小注（70%–80%）** 丝滑两街套池。',
    ip4bpCheck: '无红桃的 **AK / AQ** 在 4BP 可混入 30% 过牌保命，不白送给对手 JJ/QQ。',
    ip50Core: '**AA / KK / QQ / AJ / KJ / 两对+ / 顺子** 与 **A♥x♥ / Q♥T♥ 强组合听牌** 直接 **66%–85%** 准备两街全下，绝不让短码便宜看转牌！',
    ipMwCore: '只用 **T8 顺子、暗三、J9 两对、A♥T♥/Q♥T♥ 超级听牌** 打 **75%+**；**裸单对 AA/KK/QQ 在 4 人湿面高频过牌控池！**',
    oopRaiseValHands: '**T8 顺子、99 / 77 暗三、J9 / J7 / 97 两对**（坚果爆发面！面对进攻方超对/顶对果断 X/R 建池并重收费）',
    oopRaiseBlfHands: '**Q♥T♥ / K♥T♥ / 8♥6♥ 顺花双抽、A♥x♥ 坚果听花** 与 **T9 / 87 带一对+顺听**',
    oopCallHands: '所有 **顺子/两对/暗三、Jx、强 9x（A9/T9/98）、任意红桃听花、T/8 相关顺听**',
    oopFoldHands: '**无红桃无顺听的 66–22、无红桃弱 7x（面对大注）、无听牌高张（AK/AQ 无红桃无顺听）** 果断弃牌！',
  },

  flop_t62tt: {
    style: 'dry_lo',
    ipCoreHands: '**JJ–AA 全部大超对**、**AT / KT / QT 强顶对**、**TT / 66 / 22 暗三**（草花听花存在，中大注向听花与弱 Tx 收费）',
    ipBluffHands: '**A♣x♣ / K♣x♣ / Q♣x♣ / J♣x♣ 草花听花**、**98s / 87s / 54s / 43s 顺听（带草花更佳）** 及 **带单张草花的双高张（A♣K / K♣Q）**',
    ipCheckHands: '**弱顶对（T9s/T8s）、中对（77–99 / A6s / 65s）** 与 **无草花纯空气（J8o/Q7o/K5o）**',
    ipCoreCut: '**JJ–AA / QT+ / 暗三 + 草花听花/强顺听** 必打；**77–99、6x、弱 Tx 与无草花空气** 最优先放入过牌池！',
    ipBoardTrap: '拿 **JJ–AA 大超对** 在 T♣6♣2♦ 双色面打极小注或慢打过牌，会白白放草花听花与 KQ/QJ 高张便宜反超；反之拿 **77–99 无草花** 硬打大注等于自我孤立！',
    ip4bpCore: '4-Bet 池大超对全面碾压！**JJ–AA / TT** 与带草花 **AK/AQ/KQ** 用 **25%–33% 小注（75%–85%）** 轻松两街套池。',
    ip4bpCheck: '无草花的 **AK / AQ / KQ** 可混入 20%–30% 过牌控池，防止撞上对手 JJ–AA 慢打。',
    ip50Core: '**JJ–AA 超对、AT/KT/QT 强顶对、暗三** 与 **A♣x♣ 坚果听花** 直接 **66%–75%**，准备转牌全下收割短码的草花听牌与弱 Tx/6x！',
    ipMwCore: '只用 **JJ–AA 大超对、AT/KT、暗三、A♣ 坚果听花** 打 **55%–66%** 向三家听花收费；**77–99、弱 Tx、无草花高张** 全部过牌！',
    oopRaiseValHands: '**66 / 22 / TT 暗三、T6s / 62s 两对**（低双色面反击进攻方大超对的核心武器，面对中大注果断 X/R 建池）',
    oopRaiseBlfHands: '**9♣8♣ / 8♣7♣ / 5♣4♣ 顺花双抽、A♣x♣ 坚果听花** 与 **98s / 54s / 43s 顺听带草花后门**',
    oopCallHands: '所有 **Tx、强 6x（A6/76/65）、77–99、任意草花听花、顺听** 与 **带草花单张的 AK/AQ**',
    oopFoldHands: '**无草花的 55–33、无草花 2x（面对中大注）、无草花高张（KQ/KJ/QJ 无草花）** 直接弃牌；多人池 **弱 Tx（T7s 以下）** 遇重注加注警惕暗三/超对！',
  },

  flop_876tt: {
    style: 'wet_lo',
    ipCoreHands: '**T9 坚果顺、95 顺、88 / 77 / 66 暗三、87 两对** 与 **带黑桃的大超对（A♠A / K♠K / Q♠Q）**（低湿杀人面精选强牌打重注！）',
    ipBluffHands: '**A♠9♠ / K♠9♠ / Q♠9♠ / J♠9♠（含 9 黑桃两头顺+听花）与 A♠T♠**——阻断 T9/95 顺子且握有 12–15 张翻盘补牌',
    ipCheckHands: '**无黑桃的 AA/KK/QQ、所有 99–JJ 中超对、全部单对 8x/7x/6x** 与 **无黑桃高张（AK/AQ/KQ）**',
    ipCoreCut: '**真坚果（顺子/暗三/两对）+ 带黑桃顶级超对 + 含 9/T 黑桃强听牌** 精选重注；**无黑桃超对、单对 8x/7x/6x 与无听牌高张** 高优先过牌避雷！',
    ipBoardTrap: '在 8♠7♠6♦ 深筹单挑里习惯性打 **33% 范围小注** 或拿 **无黑桃 JJ/TT/QQ** 猛打，是全书 EV 损最高的头号自杀行为——防守方挤满 T9/95/87/76/86/暗三/黑桃听花！',
    ip4bpCore: '4-Bet 池 **全桌 0 暗三 0 顺子 0 两对**！**AA–TT 大超对** 与全范围用 **25%–33% 小注（80%–90%）** 全面称王套池。',
    ip4bpCheck: '仅 **无黑桃的 AK / AQ / KQ** 优先过牌保命，不白送给对手 99–QQ。',
    ip50Core: '**T9/95 顺子、暗三、两对、带黑桃大超对（QQ+）** 与 **A♠9♠ / K♠9♠ 超级听牌** 直接 **75%–100%** 两街全下；**无黑桃未中高张一律过牌放弃！**',
    ipMwCore: '只用 **T9 坚果顺、88/77/66 暗三、A♠9♠ 超级组合听牌** 打重注；**所有裸超对（含 AA/KK）全员过牌！**',
    oopRaiseValHands: '**T9 / 95 / 54 顺子、87 / 76 / 86 两对、88 / 77 / 66 暗三**（低湿绝对主场！面对任何 C-Bet 高频 X/R 直接收割！）',
    oopRaiseBlfHands: '**含 9 或 5 的黑桃花顺听牌（9♠7/9♠6/5♠x♠/T♠8）** 与 **A♠x♠ 坚果黑桃听花**',
    oopCallHands: '所有 **顺子/两对/暗三、黑桃听花、含 9/T/5 顺听** 与 **带黑桃或顺听的 8x/7x/6x**',
    oopFoldHands: '**无黑桃无顺听的高张（AK/AQ/KQ/KJ 无黑桃）与 44–22 无黑桃** 面对大注立刻秒弃！',
  },

  flop_542tt: {
    style: 'wet_lo',
    ipCoreHands: '**77–AA 大超对**、**A5s / A4s 顶对强听**、**A3s / 63s 顺子** 与 **55 / 44 / 22 暗三**（区别于 876tt，进攻方自带海量超对 + A5s/A4s/A3s！）',
    ipBluffHands: '**A♠x♠ / K♠x♠ / Q♠x♠ 黑桃听花**（尤其 **A♠6♠ / 7♠6♠** 顺花双抽！）与 **65s / 64s / 76s / K3s / Q3s 顺听牌**',
    ipCheckHands: '**无黑桃的弱 66 / 中弱单对（5x/4x 弱踢脚）** 与 **无黑桃无顺听的普通高张（KJ/QJ/KT/QT 无黑桃）**',
    ipCoreCut: '**77–AA 超对 / A5–A4 / 暗三顺子 + 黑桃听花/6·3 相关顺听** 必打；**无黑桃无 A 的普通高张（KJ/QJ/QT）与弱 2x** 优先过牌！',
    ipBoardTrap: '把 5♠4♠2♦ 当成 876tt 过度懦弱全员过牌会丢掉海量超对与 A5s/A4s 价值；但在 **4 人池** 拿无黑桃裸超对无脑重注又会撞上三家里的 A3/63/54/暗三！',
    ip4bpCore: '4-Bet 池进攻方自带 **AA–99 全超对 + A5s/A4s 顶对 + A3s 顺子**！**85%–95% 全范围 25% 极小注**彻底碾压对手！',
    ip4bpCheck: '仅 **无黑桃的 KQ / AQ** 偶发过牌控池。',
    ip50Core: '**77–AA 全部超对、A5/A4、暗三、顺子** 与 **A♠x♠ 强听花** 直接 **66%–75%** 两街全下，狠狠惩罚短码的 5x/4x、黑桃听花与乱追高张！',
    ipMwCore: '只用 **带黑桃强超对（QQ+）、暗三、A3/63 顺子、A♠ 强黑桃听花** 打 **66%+**；**无黑桃中小超对与高张全员过牌！**',
    oopRaiseValHands: '**A3 / 63 顺子、54 / 52 / 42 两对、55 / 44 / 22 暗三**（轮子湿面隐蔽怪兽极多，面对进攻方超对立刻 X/R 建池！）',
    oopRaiseBlfHands: '**6♠x♠ / 7♠6♠ / K♠3♠ 顺花双抽、A♠x♠ 坚果听花** 与 **65s / 64s / K3s 带一对或高张的顺听**',
    oopCallHands: '所有 **顺子/两对/暗三、任意 5x/4x、66+ 口袋对、黑桃听花、含 3/6 顺听** 与 **带黑桃或卡顺的 A 高**',
    oopFoldHands: '**无黑桃无 3/6 顺听的非 A 高张（KQ/KJ/QJ/JT 无黑桃）** 面对重注立刻秒弃！',
  },

  flop_aq5tt: {
    style: 'dry_hi',
    ipCoreHands: '**AA / QQ / 55 暗三、AQ / A5s 顶两对、AK / AJ / AT 强顶对**（A♠ 在牌面，**K♠ 是全场最高坚果听花牌！**）',
    ipBluffHands: '**K♠x♠ / J♠T♠ / T♠9♠ 黑桃听花**（无 A♠ 阻断！）与 **KJ / KT / JT 卡顺听牌**（尤其带黑桃单张）',
    ipCheckHands: '**无黑桃的 KK / JJ / TT–66 夹心口袋对**、**弱 Qx（QT/Q9）** 与 **无黑桃无顺听纯空气（87o/76o）**',
    ipCoreCut: '**AT+ 强顶对 / 两对+ / 暗三 + K♠·J♠T♠ 黑桃听花与 KJ/KT/JT 卡顺** 必打；**KK/JJ/TT 夹心口袋对、弱 Qx 与无听牌垃圾** 最优先过牌控池！',
    ipBoardTrap: '拿 **无黑桃 KK / JJ / TT** 在 A♠Q♥5♠ 上硬打大注等于自我孤立（所有 Ax/Qx 全跟或反加，差牌全弃）；同时切忌把 A♠Q♥5♠ 错当成 Q♠J♦4♠ 过度保守错失海量高频小注价值！',
    ip4bpCore: '**AA / QQ / AK / AQ / A5s 两对** 与全范围 **20%–25% 极小注（85%–95%）** 全面压制，SPR 2.2 下极小注锁死对手 KK/JJ/KQs。',
    ip4bpCheck: '仅 **无黑桃的 KK / JJ** 可低频混入过牌控池，防撞上对手 AQ/AK 白送两街。',
    ip50Core: '**AT+ 强顶对、AQ、AA、QQ、55** 与 **K♠x♠ 强听花** 直接打 **50%–66%** 锁死两街打光，收割短码的弱 A、Qx 与黑桃听牌；**KK/JJ/TT** 控池抓鸡。',
    ipMwCore: '只用 **AQ+ / AA / QQ / A5 / 55 / K♠J♠·K♠T♠ 顶级听花** 打 **50%–66%**；**KK/JJ/TT、弱 Qx 与无听牌空气** 全员过牌！',
    oopRaiseValHands: '**55 暗三、A5s / Q5s 两对**（隐蔽暗三两对，对抗进攻方 AK/AJ 直接 X/R 建池并向听花收费）',
    oopRaiseBlfHands: '**K♠x♠ 坚果听花、J♠T♠ / K♠J♠ 顺花双抽** 与 **带黑桃单张的 KJ / KT / JT 卡顺**',
    oopCallHands: '所有 **Ax、强 Qx（KQ/QJ/QT）、任意黑桃听花、KJ/KT/JT 顺听** 与 **带黑桃单张的 5x**',
    oopFoldHands: '**无黑桃的 44–22、无黑桃弱 5x（面对大注）、无黑桃无顺听垃圾高张（K8o/J8o）** 秒弃；多人池 **A8o 以下弱踢脚 Ax** 遇重注加注立刻警惕踢脚反杀！',
  },

  flop_952tt: {
    style: 'dry_lo',
    ipCoreHands: '**TT–AA 全部大超对**、**99 / 55 / 22 暗三** 与 **A9s / K9s 强顶对**（虽无天顺但大盲坚果 3 倍领先 + 黑桃听花多，中大注向听花与 9x 收费）',
    ipBluffHands: '**A♠x♠ / K♠x♠ / Q♠x♠ 黑桃听花**（尤其 **A♠4♠ / A♠3♠ / 7♠6♠ / 4♠3♠** 顺花双抽！）与 **带黑桃高张/顺听（87s/76s/64s/43s）**',
    ipCheckHands: '**无黑桃的 66–88 中对、弱 9x（Q9/J9 弱踢脚）、5x** 与 **无黑桃无顺听的高张空气（KQ/QJ/KJ 无黑桃）**',
    ipCoreCut: '**TT–AA 超对 / A9–K9 / 暗三 + 黑桃听花/顺听** 优先打 50%–66%；**66–88、5x、弱 9x 与无黑桃高张空气** 最优先过牌防大盲 X/R！',
    ipBoardTrap: '在 9♠5♠2♦ 上拿 **无黑桃高张（KQ/QJ）无脑全范围小注** 会频繁撞上大盲 3 倍领先的 55/22/95s 与黑桃听花 X/R；反之拿 **TT–AA** 误当 876tt 全员过牌也会白送海量听花免费转牌！',
    ip4bpCore: '4-Bet 池全桌 0 暗三 0 两对！**TT–AA 全超对** 与带黑桃 **AK/AQ/KQ** 用 **25%–33% 小注（80%–90%）** 轻松两街套池。',
    ip4bpCheck: '仅 **无黑桃的 AQ / KQ** 可混入 20%–30% 过牌控池。',
    ip50Core: '**TT–AA 全部超对、A9/K9、暗三** 与 **A♠x♠ 强听花** 直接 **60%–75%** 准备转牌全下，狠狠收割短码的 9x、5x、66–88 与黑桃听牌！',
    ipMwCore: '只用 **TT–AA 大超对、99/55 暗三、A9 顶对、A♠ 坚果听花** 打 **55%–66%**；**所有无黑桃未中高张与 88 以下对子** 全员过牌！',
    oopRaiseValHands: '**55 / 22 / 99 暗三、95s 两对**（纯低双色面大盲坚果 3 倍领先！面对进攻方大超对果断高频 X/R 收割！）',
    oopRaiseBlfHands: '**A♠4♠ / A♠3♠ / 7♠6♠ / 6♠4♠ / 4♠3♠ 顺花双抽、A♠x♠/K♠x♠ 黑桃听花** 与 **87s / 76s / 64s / 43s 顺听**',
    oopCallHands: '所有 **9x、5x、66–88 口袋对、任意黑桃听花、两头/卡顺听牌** 与 **带黑桃单张的强 A 高（AK–AT）**',
    oopFoldHands: '**无黑桃无顺听的弱高张（K8o/Q7o/J7o）与无黑桃 2x（面对中大注）** 直接弃牌；转牌遇重枪时 **裸 5x 与 33–44** 果断止损。',
  },
};

function parsePctMid(str) {
  const m = String(str || '').match(/(\d+)\s*%?\s*[–\-~]\s*(\d+)\s*%/);
  if (m) return (Number(m[1]) + Number(m[2])) / 2;
  const s = String(str || '').match(/(\d+)\s*%/);
  return s ? Number(s[1]) : 50;
}

function isBigSizingCtx(sizingStr) {
  const s = String(sizingStr || '');
  return /60%|66%|70%|75%|80%|85%|100%/.test(s) && !/^严格 25%|20%–25%|25% 小/.test(s);
}

/**
 * Generates 100% context-consistent Attacker (IP) & Defender (OOP) hand-threshold guide
 * for all 24 boards x 6 contexts (144 spots).
 */
export function getContextHandGuide(mc, ctx) {
  const a = BOARD_HAND_ANATOMY[mc.id];
  if (!a) return null;

  const cid = ctx.id;
  const isTrips = a.style === 'trips';
  const isPaired = a.style === 'paired_hi' || a.style === 'paired_lo';
  const isMonotone = a.style === 'mono_hi' || a.style === 'mono_lo';
  const isRainbow = new Set([mc.flop[1], mc.flop[3], mc.flop[5]]).size === 3;

  // Board-accurate terminology (zero impossible "暗三/听牌/顺听" leaks on Trips or Rainbow Paired boards!)
  const monsterPhrase = isTrips
    ? '含 J 四条 / 顶级葫芦'
    : isPaired
      ? '明三条 / 葫芦 / 四条'
      : isMonotone
        ? '已成同花 / 暗三 / 两对'
        : '暗三 / 两对 / 坚果牌';
  const drawPhrase = isTrips
    ? '高张补葫芦牌（AK/AQ）'
    : isPaired && isRainbow
      ? '强高张与双后门牌（AK/AQ/后门花顺）'
      : isMonotone
        ? '已成同花 / 单张大花坚果听牌'
        : isRainbow
          ? '强两头顺/双后门听牌'
          : '坚果同花听牌/顺花组合听牌';
  const weakDrawPhrase = isTrips
    ? '无对弱高张'
    : isPaired && isRainbow
      ? '无后门弱高张'
      : isMonotone
        ? '无花弱单对与纯空气'
        : isRainbow
          ? '弱卡顺（4 Outs）'
          : '非坚果小听花与弱卡顺';
  const ctxBig = isBigSizingCtx(ctx.sizing);

  const utgCtx = mc.contexts.find((c) => c.id === 'utg_bb_srp');
  const btnCtx = mc.contexts.find((c) => c.id === 'btn_bb_srp');
  const utgMid = utgCtx ? parsePctMid(utgCtx.cbetFreq) : 50;
  const btnMid = btnCtx ? parsePctMid(btnCtx.cbetFreq) : 50;

  if (cid === 'utg_bb_srp') {
    const oopCut = isTrips
      ? `面对 UTG **${ctx.sizing}** 极小注：底池赔率极好，**所有 22+ 口袋对（全是葫芦！）与强 A 高**全部轻松跟注，仅用含 J 四条与极少阻断牌慢打/轻加注。`
      : isPaired
        ? `面对 UTG **${ctx.sizing}** 小注：底池赔率极好，除无后门垃圾外几乎全部对子${isRainbow ? '与高张' : '、高张与同花听牌'}先防守，并用 **${monsterPhrase}** 积极 X/R 惩罚过度小注。`
        : ctxBig
          ? `面对 UTG **${ctx.sizing}** 重注：无听牌弱对与纯高张冷血弃牌，只用坚果+强听牌 X/R，绝不帮大注买单。`
          : `面对 UTG **${ctx.sizing}** 小注：底池赔率极好，除无后门垃圾外几乎全部对子与听牌先防守，并用隐藏 **${monsterPhrase}** 积极 X/R 惩罚过度小注。`;
    return {
      ipTitle: '⚔️ 进攻方（UTG）手牌分工与 EV 红线',
      oopTitle: '🛡️ 防守方（BB）跟注 / 加注 / 弃牌临界线',
      ipThreshold: `本局 UTG 进攻频率 **${ctx.cbetFreq}**，推荐尺度 **${ctx.sizing}**。分界线：${a.ipCoreCut}`,
      ipCore: a.ipCoreHands,
      ipBluff: a.ipBluffHands,
      ipCheck: a.ipCheckHands,
      ipRedline: a.ipBoardTrap,
      oopCutLine: oopCut,
      oopRaiseVal: a.oopRaiseValHands,
      oopRaiseBlf: a.oopRaiseBlfHands,
      oopCall: a.oopCallHands,
      oopFoldRedline: a.oopFoldHands,
    };
  }

  if (cid === 'btn_bb_srp') {
    let btnCompareIntro = '';
    const btnHitLabel = isTrips
      ? '口袋对葫芦与高张'
      : isPaired
        ? `明三条/葫芦${isRainbow ? '' : '/听花'}`
        : `中低连接/暗三两对${isRainbow ? '' : '/小同花'}`;
    if (btnMid > utgMid + 2) {
      btnCompareIntro = `本面 BTN 自己带齐了${btnHitLabel}，进攻频率（**${ctx.cbetFreq}**）反而**高于 UTG**、过牌池更小！推荐尺度 **${ctx.sizing}**。分界线：${a.ipCoreCut}`;
    } else if (btnMid < utgMid - 2) {
      btnCompareIntro = `本面 BTN 范围更宽、夹杂大量弱牌与空气，进攻频率（**${ctx.cbetFreq}**）比 UTG 回落、过牌池扩大；推荐尺度 **${ctx.sizing}**。分界线：${a.ipCoreCut}`;
    } else {
      btnCompareIntro = `本面 BTN 进攻频率（**${ctx.cbetFreq}**）与 UTG 基本持平，但手牌更宽需严格剔除无后门垃圾；推荐尺度 **${ctx.sizing}**。分界线：${a.ipCoreCut}`;
    }

    const btnOopCut = isTrips
      ? `BTN 宽范围打 **${ctx.sizing}** 极小注含大量空气，**BB 防守拉满**：全部 22+ 口袋对葫芦与所有 A/K 高张轻松防守，仅弃最差无高张垃圾！`
      : isPaired
        ? `BTN 宽范围打 **${ctx.sizing}** 小注含大量空气，**BB 防守频率拉满**：除无后门纯垃圾外全部跟注，并用 **${monsterPhrase}${isRainbow ? '' : '/听花'}** 积极 X/R 夺权！`
        : ctxBig
          ? `BTN 宽范围打 **${ctx.sizing}** 大注时诈唬略多，**顶对与强听牌绝不乱弃**；但无听牌小对与纯空气仍按红线冷血止损。`
          : `BTN 宽范围打 **${ctx.sizing}** 小注含大量空气，**BB 防守频率拉满**：除无后门纯垃圾外全部跟注，并用 **${monsterPhrase}/强听牌** 积极 X/R 夺权！`;

    return {
      ipTitle: '⚔️ 进攻方（BTN 宽范围）手牌分工与 EV 红线',
      oopTitle: '🛡️ 防守方（BB 单挑宽范围）临界线',
      ipThreshold: btnCompareIntro,
      ipCore: a.ipCoreHands,
      ipBluff: isTrips
        ? `${a.ipBluffHands}（BTN 宽范围里优先用强高张与小口袋对推进，纯低垃圾无对牌直接过牌放弃！）`
        : `${a.ipBluffHands}（BTN 宽范围里**优先挑带高张/后门${isRainbow ? '' : '/听花'}的牌**，别把全部无后门垃圾塞进 C-Bet！）`,
      ipCheck: `${a.ipCheckHands}；此外 BTN 多出的**大量无后门纯垃圾${isTrips ? '' : '与极弱底对'}**优先直接过牌放弃。`,
      ipRedline: a.ipBoardTrap,
      oopCutLine: btnOopCut,
      oopRaiseVal: a.oopRaiseValHands,
      oopRaiseBlf: `${a.oopRaiseBlfHands}（面对 BTN 宽范围可比打 UTG 多加 1–2 档高阻断诈唬）`,
      oopCall: a.oopCallHands,
      oopFoldRedline: a.oopFoldHands,
    };
  }

  if (cid === 'co_btn_3bp') {
    const oop3bpCut = isTrips
      ? `CO 面对 BTN **${ctx.sizing}** 极小注：3BP 里 CO 握有全部 66–QQ 口袋对葫芦与强 Ax，几乎全范围轻松先跟一条街，用偶发含 J 四条/AA 诱捕！`
      : isPaired
        ? `CO 面对 BTN **${ctx.sizing}** 小注：底池赔率极佳，所有对子与强高张先稳健防守，用 **${monsterPhrase}** 积极 X/R 夺权！`
        : ctxBig
          ? `CO 面对 BTN **${ctx.sizing}** 中大注：守住全部强顶对、两对+与强听牌，果断扔掉无补牌夹心高张，不拿边缘单对死扛到底！`
          : `CO 面对 BTN **${ctx.sizing}** 小注：底池赔率极佳，所有对子、强高张带后门与听牌先稳健防守，用 **${monsterPhrase}** 积极 X/R 夺权！`;
    const oop3bpRaiseNote = isTrips
      ? '（CO 在 3BP 中同样保有强葫芦与极少四条，面对 BTN 持续小注以跟注控池/诱捕为主）'
      : isPaired
        ? '（CO 在 3BP 中保有明三条与葫芦，面对 BTN 持续 C-Bet 择机 X/R 建池）'
        : '（CO 在 3BP 中独有中低暗三与同花两对，面对 BTN 持续 C-Bet 直接 X/R 锁死套池）';

    return {
      ipTitle: '⚔️ 进攻方（BTN 3-Bet 方 · SPR≈6.3）手牌分工',
      oopTitle: '🛡️ 防守方（CO 跟注 3-Bet · OOP）临界线',
      ipThreshold: `3-Bet 池双方范围高度浓缩（SPR≈6.3），进攻频率 **${ctx.cbetFreq}**、尺度收敛至 **${ctx.sizing}**。**强成牌价值门槛下移**，分界线：${a.ipCoreCut}`,
      ipCore: `${a.ipCoreHands}（3-Bet 池 SPR 仅 6.3，强价值牌用 **${ctx.sizing}** 稳步扩池、切忌无意义慢打）`,
      ipBluff: isTrips
        ? `${a.ipBluffHands}（3BP 优先选强 A 高与小口袋对推进，无对弱高张直接放弃）`
        : `${a.ipBluffHands}（3BP 优先选**高张阻断 + ${isPaired && isRainbow ? '双后门' : '强听牌/后门'}**，无补牌弱连张直接放弃）`,
      ipCheck: `${a.ipCheckHands}（CO 跟注 3-Bet 范围浓缩、高牌/口袋对密度极高，**过牌诱捕与控池抓鸡同样关键**）`,
      ipRedline: `3-Bet 池两大红线：① **${isTrips ? '拿无对弱高张乱打被跟注还硬开多枪' : '拿中等夹心对子硬打被 CO 过牌加注还头铁硬跟'}**；② ${a.ipBoardTrap}`,
      oopCutLine: oop3bpCut,
      oopRaiseVal: `${a.oopRaiseValHands}${oop3bpRaiseNote}`,
      oopRaiseBlf: `${a.oopRaiseBlfHands}（3BP 诈唬 X/R 必须带强权益或坚果阻断，绝不用纯空气硬推）`,
      oopCall: `${a.oopCallHands}（CO 范围里的中大口袋对与强牌以稳健跟注控池为主）`,
      oopFoldRedline: `${a.oopFoldHands} 特别警告：3BP 里 **${isTrips ? '无对高张与小口袋对' : '被踢脚主导的弱顶对/无后门中对'}** 遇转牌重锤必须舍得扔！`,
    };
  }

  if (cid === 'four_bet_pot') {
    const redline4bp2 = isTrips
      ? '拿任意大口袋对葫芦在这么浅的底池里被吓弃'
      : isPaired && isRainbow
        ? '拿明三条/葫芦/大超对在这么浅的底池里被吓弃'
        : `拿顶对/超对/${isMonotone ? '大花听牌' : isRainbow ? '强顺听' : '坚果听花'}在这么浅的底池里被吓弃`;
    return {
      ipTitle: '⚔️ 进攻方（4-Bet 方 · SPR≈2.2 浅筹）手牌分工',
      oopTitle: '🛡️ 防守方（跟注 4-Bet 方 · SPR≈2.2）临界线',
      ipThreshold: `4-Bet 池 **SPR 仅 ≈2.2**，进攻频率 **${ctx.cbetFreq}**、仅用 **${ctx.sizing}** 就能在转牌轻松全下——临界点不在“打多大”，而在**哪些强牌顺势套池、哪些无补牌高张过牌保命**！`,
      ipCore: a.ip4bpCore,
      ipBluff: isTrips
        ? `4BP 范围几乎无垃圾——未成葫芦的 **AK / AQ** 用 **${ctx.sizing}** 极小注逼弃对手未中 KQ/AQ，EV 极高！`
        : `4BP 范围几乎无垃圾——未中对子的 **AK / AQ / A5s–A4s（带高张或后门）** 用 **${ctx.sizing}** 极小注逼弃对手同款未中高张，EV 极高！`,
      ipCheck: a.ip4bpCheck,
      ipRedline: `4-Bet 池最大 EV 损红线：① **在 SPR 2.2 乱打 75% 大注**（把差牌全吓跑、只留下比你大的怪兽）；② **${redline4bp2}**！`,
      oopCutLine: isTrips
        ? `SPR ≈ 2.2 时底池赔率极度宽松：**全部 QQ–AA 大葫芦都是纯套池牌（永不弃牌）**；面对极小注 AK/AQ 先跟一条街看转牌是否成大葫芦。`
        : `SPR ≈ 2.2 时底池赔率极度宽松：**${monsterPhrase}、顶对/超对与 ${drawPhrase} 都是纯套池牌（永不弃牌）**；仅无后门纯未中高张可果断止损。`,
      oopRaiseVal: `4BP 里 **${monsterPhrase} / AA–KK 顶级大牌** 多以跟注诱导为主，仅在高度动态牌面用强牌直接小加注全下防免费牌。`,
      oopRaiseBlf: isTrips || (isPaired && isRainbow)
        ? '4BP 干燥公对/公三条面几乎 **0 诈唬加注**——用高张直接平跟实现补牌权益远胜瞎推。'
        : `极少量 **带${isMonotone ? '大花单张' : isRainbow ? '强顺听+双高张' : '坚果花听牌或强顺听'}的 AKs / AQs / KQs** 可直接全下夺取弃牌率（纯空气 0 诈唬推）。`,
      oopCall: isTrips
        ? '**全部口袋对葫芦（TT–AA）** 以及面对极小注的 **AK / AQ** 必须先跟一条街。'
        : `**全部顶对、全部超对、${drawPhrase}** 以及面对极小注的 **中等口袋对（QQ–99）** 必须先跟一条街。`,
      oopFoldRedline: isTrips
        ? '**完全无对的 KQ / A5s 面对转牌全下压力** 立刻止损；千万别在 4BP 拿无对高张跟到底！'
        : '**完全没中且无补牌的纯高张（如无后门的 AQ/KQ 面对持续套池压力）** 立刻止损；千万别在 4BP 拿无补牌高张英雄抓鸡！',
    };
  }

  if (cid === 'short_50bb') {
    return {
      ipTitle: '⚔️ 进攻方（面对澳门 50BB 短码游客 · SPR≈4）手牌分工',
      oopTitle: '🛡️ 防守/反击视角（50BB 浅筹 · 无隐含赔率）临界线',
      ipThreshold: `面对 50BB 短码游客（翻后仅剩 ~40BB），推荐尺度 **${ctx.sizing}**。**价值套池门槛大幅下移、纯空气诈唬归零！强成牌直接两街打光**，拒绝多街纯空气诈唬！`,
      ipCore: a.ip50Core,
      ipBluff: isTrips || (isPaired && isRainbow)
        ? `**仅用强高张（AK/AQ）小注试探**；**彻底砍掉所有无对纯空气诈唬**（短码游客翻牌极爱跟注甚至全下抓鸡，纯诈唬严重负 EV！）。`
        : `**仅用高权益强听牌（${drawPhrase}）半诈唬推进**；**彻底砍掉所有无补牌纯空气诈唬**（短码游客翻牌极爱跟注甚至全下抓鸡，纯诈唬严重负 EV！）。`,
      ipCheck: `${a.ipCheckHands}；特别注意：**所有无补牌纯空气在 50BB 池 100% 过牌放弃**，省下筹码专打直白价值！`,
      ipRedline: '打 50BB 短码游客两大高 EV 损红线：① **拿纯空气试图连续两枪吓跑短码**（根本唬不走！）；② **拿大超对/强顶对/大葫芦过度慢打**，错过两街轻松清台短码的印钞机会！',
      oopCutLine: isTrips
        ? '50BB 短筹没有隐含赔率：**TT–AA 大葫芦与四条 J** 直接准备打光；**无对弱高张** 遇重注冷血秒弃！'
        : `50BB 短筹没有隐含赔率：**${monsterPhrase} / 顶对好踢脚 / 超对 / ${drawPhrase}** 直接准备打光；**弱小对子 / ${weakDrawPhrase}** 缺少翻倍赔率，遇重注冷血秒弃！`,
      oopRaiseVal: `**所有 ${monsterPhrase}、大超对、强顶对好踢脚** 面对短码直接加注/推全下套池，不给任何免费看牌机会。`,
      oopRaiseBlf: isTrips || (isPaired && isRainbow)
        ? '**0 纯空气过牌加注**！干燥公对/公三条面打短码只打直白价值，不花里胡哨瞎推。'
        : `**只用强组合听牌（${isMonotone ? '大花单张+对子/两高' : isRainbow ? '两头顺+双高张/顶对+顺听' : '花顺双抽/顶对+听花'}）** 直接推全下打满权益；**0 纯空气过牌加注**！`,
      oopCall: isTrips
        ? '**全部中大口袋对葫芦（88+）** 在 SPR≈4 下直接跟注或跟光；无对 A 高仅跟极小注。'
        : `**所有顶对、大超对、${drawPhrase}** 在 SPR≈4 下直接跟注或跟光；绝不被短码瞎推吓跑强单对。`,
      oopFoldRedline: isTrips
        ? '**无对弱高张（KQ/QJ/KT）与 55 以下极小葫芦** 面对 50BB 连续重锤立刻止损！'
        : `**${weakDrawPhrase}、弱底对、无后门高张与小口袋对** 面对 50BB 重注立刻秒弃——浅筹追弱牌数学上铁亏！`,
    };
  }

  // multiway_4way
  return {
    ipTitle: '⚔️ 进攻方（澳门 4 人多人池）手牌分工与 EV 红线',
    oopTitle: '🛡️ 防守方（4 人多人池 · 防守压力分摊）临界线',
    ipThreshold: `澳门 4 人池进攻频率骤降至 **${ctx.cbetFreq}**、尺度 **${ctx.sizing}**，**价值门槛暴涨、纯空气归零**！三家共同分摊防守责任，未达核心强牌${isTrips || (isPaired && isRainbow) ? '' : '/顶级强听牌'}一律直接过牌！`,
    ipCore: a.ipMwCore,
    ipBluff: isTrips || (isPaired && isRainbow)
      ? '**严禁单挑式纯空气诈唬！** 4 人池只打直白价值，其余未中牌全部免费看转牌！'
      : `**严禁单挑式纯空气诈唬！** 仅允许用 **${drawPhrase}** 半诈唬扩池（成牌直接收割三家深筹），其余弱听牌全部免费看转牌！`,
    ipCheck: isTrips
      ? '**所有 TT 以下中小葫芦与无对高张**——在 4 人公三条池直接过牌控池，三家里藏着大口袋对或 J♥ 的概率大幅上升！'
      : '**全部中等对子、弱踢脚顶对、无补牌高张与纯空气**，以及动态湿面上的 **裸超对**——在 4 人池直接无条件过牌，这是全澳门最省钱的动作！',
    ipRedline: `澳门 4 人池头号高 EV 损红线：**沿用单挑肌肉记忆拿弱牌/裸空气连打三家**！场上 3 个对手时，**${monsterPhrase}** 撞车概率翻倍暴涨！`,
    oopCutLine: `4 人池防守门槛比单挑高一整档：**边缘弱对、${weakDrawPhrase}** 面对下注（尤其前面还有人跟注时）果断冷血秒弃！`,
    oopRaiseVal: `${a.oopRaiseValHands}（多人池里 **${monsterPhrase}** 直接加注做大底池，收割其余两家的支付！）`,
    oopRaiseBlf: isTrips || (isPaired && isRainbow)
      ? '**多人池 0 诈唬 X/R**（公对/公三条面几乎唬不走三家，纯打价值即可！）。'
      : `**仅限 ${drawPhrase}** 偶发 X/R 建池；**0 弱听牌/纯空气 X/R**（多人池几乎唬不走三家！）。`,
    oopCall: isTrips
      ? '**中大口袋对葫芦（99+）与含 J 四条** 稳健防守；无对高张与极小口袋对遇多方下注果断弃牌。'
      : `**强顶对好踢脚（单注控池）、${monsterPhrase}、${drawPhrase}**（避免追被主导的弱牌）。`,
    oopFoldRedline: isTrips
      ? '**所有无对高张与 66 以下小口袋对** 面对多人池连续施压果断秒弃！'
      : `**所有弱底对/中对、被主导的弱踢脚顶对、${weakDrawPhrase}与纯高张** 必须秒弃——多人池里“赔率好跟一手”的弱牌正是长期最大漏水口！`,
  };
}
