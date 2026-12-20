// BB Defense & Squeeze Postflop Masterclasses — Batch 1 & 2 (DAY 1 to DAY 12)
// Mirrors the exact 24 Flop Masterclass boards from Big Blind (BB) OOP Defender & Squeeze 3-Bettor perspective.

export const BB_POSTFLOP_BOARDS_1_12 = [
  // ==================== DAY 1: Ks 9h 4d ====================
  {
    boardId: 'flop_k94r',
    dayLabel: 'DAY 1',
    flop: 'Ks9h4d',
    title: '干燥静态高牌面',
    bbStatus: '劣势止损面',
    bbStatusKind: 'disadv',
    coreLogic: [
      'K 高绝对干燥彩虹面，加注方拥有压倒性顶对大踢脚（AK/KQ/KJ）与 KK/AA 优势；大盲面对小 C-bet 绝不能硬扛 MDF，无后门杂牌直接果断弃牌。',
      '没有同花听牌，只有极窄的 QT/JT/T8 卡顺——因此大盲的 Check-Raise 诈唬只能从「带后门花的弱 4x、QJ/QT 卡顺」里精挑，严禁乱抓纯空气反击！',
      '一旦进入澳门 3-4 人多人池，你的 K8/K7 弱顶对面对前位 C-bet 立刻从稳跟降级为防踢脚反杀的谨慎防守，9x 中对无后门直接弃！',
    ],
    contexts: {
      vs_utg: {
        actionSplit: { fold: 44, call: 50, xr: 6, donk: 0 },
        headline: '极度劣势防守：超额弃牌 44%+，绝不乱 Check-Raise 撞 UTG 钢板',
        why: 'UTG 范围里堆满了 AA/KK/AK/KQ/KJ/99，而大盲既没有 KK 也没有 AK。在绝对静态彩虹面上，UTG 高频打 33% 小注压榨你，大盲只需守住 Kx、9x、带后门的 4x 与 QT/JT 卡顺，其余无后门高牌（如 A8/Q7）干脆秒弃，绝不硬凑 MDF！',
        xrBluffs: '仅极低频（~6%）：用带后门花的 QTs/JTs/T8s 或极少 43s 搭配 44/K9/94 平衡，千万别拿 KQ/KJ 顶对去 XR 自我隔离。',
        pitfall: '澳门最常见漏钱点：觉得“对手只打 33% 便宜，我拿 A6o/QTo 浮跟一条街看看”——干燥虹面转牌没听牌可买，无位置浮跟就是交学费！',
      },
      vs_btn: {
        actionSplit: { fold: 34, call: 54, xr: 12, donk: 0 },
        headline: '宽范围攻防：保卫所有 9x/4x，用「低对 + 后门」精准反击 BTN 满频小注',
        why: 'BTN 偷盲范围宽达 45%，在这个牌面几乎 100% 拿空气打 33% C-bet。大盲除了轻松跟住全部 Kx、9x、4x 和 A 高后门牌，还可以把 Check-Raise 提速到 12% 左右惩罚 BTN 的高频空气注。',
        xrBluffs: '优选：带后门同花的底对（如 5h4h/6h4h 转半诈唬）、卡顺后门（QhTh/JhTh/QhJh）、以及带黑桃后门的 9x 以下弱连张（Ts8s/8h7h）。',
        pitfall: '不要把你全部的 44/K9 暗三两对都慢打！面对爱高频 C-bet 的按钮位，直接翻牌 XR 做大底池收割他 KQ/KJ/AK 的钱。',
      },
      multiway: {
        actionSplit: { fold: 58, call: 37, xr: 5, donk: 0 },
        headline: '3-4 人多人池：防守责任分摊！9x 无后门直接弃，只留强 Kx/两对/暗三',
        why: 'HJ 开 + BTN 跟 + BB 跟的 3 人池里，HJ 敢对着 2 个人在 K94r 下注，范围已经极其偏强（极少纯空气）。身后还有 BTN 替你分担防守义务，大盲必须大刀阔斧弃掉无后门的 9x、弱 4x 与全部卡顺！',
        donkRule: '0% Donk 领打。K94r 极度利于加注方，多人池领打只会暴露自己的 Kx 中等牌力或把空气吓跑。',
        pitfall: '千万别照搬单挑习惯拿 A9o/T9s 在 3 人池硬跟前位半池 C-bet——后面 BTN 随时可能拿着 KJ/K9/44 夹击你！',
      },
      squeeze_oop: {
        actionSplit: { cbetSmall: 72, cbetBig: 12, check: 16 },
        headline: 'BB 挤压后 3BP（SPR≈3.5）：手握绝对顶张优势，全范围高频 25%–33% 小 C-bet 碾压',
        why: '你翻前大盲挤压 18BB 被 BTN 跟进后，你范围里独享 AA/KK/AK/KQ，而 BTN 主要是 QQ–77、AQs、KQs、JTs。在干燥 K94r 上，高频打 25%–30% 小注让对手手里的 QQ/JJ/TT/AQ 极其窒息，直接轻松拿池！',
        keyHands: 'AA/KK/AK/KQ/A5s/A4s 几乎全频打 28% 小注；只把极少数中对 JJ/TT 与弱 Kx（如 KTs）混入过牌保护过牌范围。',
        pitfall: '绝不要在低 SPR 干燥 K 高面乱打 75% 重注——那样只会打飞对手所有 JJ/TT/AQ 空气，只留强 K 和 99 跟你硬拼！',
      },
    },
    quiz: [
      {
        hand: '9c 8c',
        q: '【3 人多人池】HJ 开 3.5BB，BTN 平跟，你大盲拿 9♣8♣ 跟注。翻牌 Ks 9h 4d，你过牌，HJ 对着 2 个人直接打 50% 底池 C-bet。大盲最正确的逻辑是？',
        options: [
          'A. 必须按单挑 MDF 跟注，中对有 5 张补牌',
          'B. 直接冷静弃牌：多人池有身后 BTN 分担防守责任，98 无后门花面对前位多人 C-bet 极易被 Kx/99/TT+ 碾压，且身后随时遭夹击',
          'C. Check-Raise 到 3x 试探 HJ 到底有没有 K',
          'D. 转成纯诈唬推全下代表 44 暗三',
        ],
        correct: 1,
        explain: '多人池第一铁律「防守责任分摊」：单挑面对半池 C-bet 98s 必跟；但 3 人池 HJ 敢打半池已经极强，且你夹在中间无位置，无后门弱中对直接弃牌最省钱！',
      },
      {
        hand: 'Qh Th',
        q: '【BB vs BTN 单挑】BTN 开 3BB，你大盲平跟。翻牌 Ks 9h 4d，BTN 打 33% 满频小注，你手里是 Q♥T♥。为什么这手牌是顶级 Check-Raise 诈唬候选？',
        options: [
          'A. 因为它已经赢了 BTN 的所有 Kx',
          'B. 因为它没摊牌价值，却有顶张高牌 + J 卡顺听牌 + 红桃后门同花（转牌掉红桃/J/Q 都能继续施压），且阻断了 BTN 的 KQ/KJ 顶对！',
          'C. 因为 QTh 在任何多人池都必须 100% Check-Raise',
          'D. 因为应该直接弃牌，不值 33% 赔率',
        ],
        correct: 1,
        explain: '干燥高牌面 BB 反击 XR 诈唬的黄金模板：零摊牌价值 + 顺子/后门花多条转牌弹药 + 阻断对手强顶对（Q 阻断 KQ）！',
      },
    ],
  },

  // ==================== DAY 2: Jh 9h 7c ====================
  {
    boardId: 'flop_j97tt',
    dayLabel: 'DAY 2',
    flop: 'Jh9h7c',
    title: '湿润中低连接双色面',
    bbStatus: '优势反击面',
    bbStatusKind: 'adv',
    coreLogic: [
      '中低湿润双色面（J-9-7）是大盲的天然主场！大盲拥有最厚的 T8 天顺、J9/97/J7 两对和 99/77 暗三，坚果厚度与加注方分庭抗礼甚至反超！',
      '面对前位/后位 C-bet，大盲绝不能像干燥高牌面那样一味被动跟注——这里必须用高频率 Check-Raise（18%–24%）保护两对/顺子，并惩罚对手的高张超对（AA/KK/QQ）！',
      '如果加注方在多人池不敢轻举妄动高频过牌，大盲在 J97 双色面拥有极高的「反向领打（Donk Bet）」价值，主动向听牌和超对收保护税！',
    ],
    contexts: {
      vs_utg: {
        actionSplit: { fold: 30, call: 50, xr: 16, donk: 4 },
        headline: '大盲主场反击：坚果优势在大盲！高频 Check-Raise 折磨 UTG 的 AA/KK/QQ',
        why: 'UTG 几乎没有 T8o、J7s、97s，甚至很少 77；而大盲把 T8、J9、97、77 全收在兜里！当 UTG 拿着 AA/KK/QQ 在 J97tt 持续下注时，他极度害怕掉红桃、T、8、6——大盲用 16% 左右激进 XR 直接让 UTG 的超对陷入地狱！',
        xrBluffs: '优选：带红桃高张的卡顺（Ah8c、KhTc、QhTc）、带草花/红桃的 8x 听顺（86s、T6s）、以及低红桃听花（6h5h、5h4h）。强坚果听花（AhKh/AhQh）反而留一半平跟保护跟注范围。',
        pitfall: '不要在这里慢打 T8 顺子或 77 暗三！超过半数转牌（任意红桃、T、8、6、Q、K）都会瞬间冻死行动或反杀你，翻牌直接 XR 做大底池！',
      },
      vs_btn: {
        actionSplit: { fold: 25, call: 47, xr: 22, donk: 6 },
        headline: '高烈度互殴：22% 重炮 Check-Raise + 少量领打，绝不让 BTN 免费买牌',
        why: 'BB vs BTN 在 J97tt 是最激烈的肉搏牌面：双方都有 T8/两对/听花，但大盲拥有更多非同花 T8o、J9o、97o。面对 BTN 小注，大盲可以把 XR 拉到 22% 以上，把 BTN 的弱顶对（J6/J5）和纯高张（AK/AQ/KQ）直接打飞！',
        xrBluffs: '用弱 8x（K8/Q8/86/85）、无摊牌红桃单张高牌（AhTd、Kh8d）、以及低听花（5h4h/6h4h）构成猛烈 XR 诈唬池；9x/7x 带红桃稳健平跟。',
        pitfall: '不要盲目拿无红桃的顶对弱踢脚（如 J5o）去 XR！被反推时极其难受，稳健 Check-Call 控池即可。',
      },
      multiway: {
        actionSplit: { fold: 38, call: 36, xr: 12, donk: 14 },
        headline: '3-4 人多人池：允许 14% 价值 Donk 领打！XR 彻底收紧为纯强牌+强复合听牌',
        why: '在 3-4 人底池的 J97 双色面，加注方（HJ/CO）拿 AK/AQ/QQ 往往会害怕被夹击而选择过牌！如果你在大盲拿着 T8 顺子、J9 两对、77 暗三干等过牌，经常全场过牌白送 3 个人免费转牌！因此多人池大盲直接用 40%–50% 底池尺度 Donk 领打反而最赚钱！',
        donkRule: '可精选 14% 频率 Donk 领打（40%–50% 底池）！领打范围：T8 顺子、J9/97 两对、77 暗三 + 强复合听牌（QhTh、Th8h、8h6h）保护范围。面对前位下注则 XR 极度偏强，不再拿纯空气卡顺 XR。',
        pitfall: '多人池拿纯中对（如 A9o 无红桃）面对前位 C-bet 别硬撑——3 个人里有人中 Jx/顺子/大听花的概率极高，转牌几乎张张惊魂！',
      },
      squeeze_oop: {
        actionSplit: { cbetSmall: 20, cbetBig: 22, check: 58 },
        headline: 'BB 挤压后 3BP（SPR≈3.5）：大盲翻前极强却「错过中低连接」，高频过牌 58% 防反杀！',
        why: '注意角色反转！当你翻前挤压 18BB 被 BTN 跟进时，你范围里全是 AA/KK/QQ/AK/AQ，而 BTN 的 3-Bet 跟注范围堆满了 JJ/99/77/JTs/T9s/98s/87s！在 J97tt 上 BTN 反而击中更重，你必须大量过牌（Check-Call 超对、Check-Jam 强听牌/强超对），绝不盲目满频 C-bet 送死！',
        keyHands: 'AA/KK/QQ 混入大量 Check-Call 保护过牌范围；JJ/T8s/AhQh/KhQh 打 60%–75% 极化大注或直接 Check-Raise 推全下！AK/AQ 无红桃直接过牌放弃。',
        pitfall: '新手挤压后最常犯的致命错：在 J97 双色面拿 AK/AQ 习惯性打 33% 小 C-bet，被 BTN 拿着 JTs/99/T8s 直接推全下打飞 18BB！',
      },
    },
    quiz: [
      {
        hand: 'Ts 8d',
        q: '【4 人多人池】HJ 开 3.5BB，CO、BTN、你(BB) 全部平跟进池。翻牌 Jh 9h 7c，你中了天顺 T♠8♦。为什么这里大盲直接 Donk 领打 50% 比过牌等加注方 C-bet 更优？',
        options: [
          'A. 因为 T8 怕转牌掉黑桃',
          'B. 因为 4 人极湿面 HJ 拿 AK/AQ/QQ 极可能选择保守过牌，一旦全场过牌你白白送给 3 个人免费买红桃/公对/更高顺，直接领打立刻收割超对与听牌保护税',
          'C. 因为多人池大盲任何牌都要 100% 领打',
          'D. 因为领打能把所有听花直接打弃牌',
        ],
        correct: 1,
        explain: '多人池极湿低中面是大盲「价值 Donk 领打」的黄金教科书场景！加注方在 4 人池会疯狂收缩 C-bet 频率，你绝不能让天顺/两对被白看转牌。',
      },
      {
        hand: 'As Kc',
        q: '【BB 翻前挤压 18BB 被 BTN 跟进】进入 3-Bet 池（SPR=3.5），翻牌 Jh 9h 7c，你手里是 A♠K♣（无红桃）。最稳健的逻辑是？',
        options: [
          'A. 既然我是挤压方，全范围无脑打 33% 小 C-bet',
          'B. 直接打 100% 满池代表 AA/KK 吓跑对手',
          'C. 冷静过牌放弃！BTN 跟 3-Bet 的范围里堆满 JJ/99/JTs/T9s/98s/87s，你的无红桃 AK 几乎零胜率且零阻断，把筹码留给强牌和带红桃听牌',
          'D. 过牌然后面对 BTN 下注直接全下 Check-Raise 诈唬',
        ],
        correct: 2,
        explain: '低 SPR 挤压池最忌讳「不管什么牌面都惯性 C-bet」！J97tt 极度命中 BTN 的 3-Bet 跟注范围，无红桃 AK 没有任何持续进攻的数学依据，果断过牌止损！',
      },
    ],
  },

  // ==================== DAY 3: Ad Jc 6s ====================
  {
    boardId: 'flop_aj6r',
    dayLabel: 'DAY 3',
    flop: 'AdJc6s',
    title: 'A高大牌封顶面',
    bbStatus: '劣势止损面',
    bbStatusKind: 'disadv',
    coreLogic: [
      'A-J-6 彩虹面是加注方（尤其前位 UTG/HJ）范围优势最大、大盲被封顶最惨的牌面之一（大盲没有 AA/JJ/AK/AQ/AJs）！',
      '大盲的核心生存法则不是硬刚，而是「用弱 A 和 Jx 低调控池 + 坚决超额弃牌所有 6x 以下无后门杂牌」，千万别拿 A7/A5 顶对去 Check-Raise 自杀！',
      '但角色一旦互换为「BB 翻前挤压 3BP」，A-J-6r 立刻变成你的提款机——满频 25%–30% 小 C-bet 直接把对手的 KK/QQ/TT/99 压得喘不过气！',
    ],
    contexts: {
      vs_utg: {
        actionSplit: { fold: 48, call: 47, xr: 5, donk: 0 },
        headline: '绝对封顶劣势：弃牌近一半！只守 Ax/Jx/强 6x，几乎绝不 Check-Raise',
        why: 'UTG 范围里有海量 AA/JJ/AK/AQ/AJ，而你大盲连 AK/AQ/JJ 都在翻前 3-Bet 走了！面对 UTG 打 33% 小注，你的所有 6x 以下杂牌、中低口袋对（55–22）、无后门 Qx/Kx 全部冷血弃牌，绝不被“便宜赔率”拖下水。',
        xrBluffs: '几乎为 0（仅 ~5% 极精选：66/A6s/J6s 搭配极少数 QT/KT 卡顺后门花）。拿到 A9/A8 也只乖乖跟注，绝不 XR！',
        pitfall: '澳门玩家最爱在这里拿 KQ/KT 没后门硬跟 33% 小注买 4 张 T 顺子——在 UTG 高频多街施压下，单卡顺无位置买牌铁亏！',
      },
      vs_btn: {
        actionSplit: { fold: 38, call: 52, xr: 10, donk: 0 },
        headline: '面对 BTN 偷盲：稳健守住全部 Ax/Jx/带后门 6x，用卡顺精选 10% 反击',
        why: 'BTN 范围比 UTG 宽得多（包含大量 98/87/75/K4 等纯空气），所以你大盲的 A2–AT 和所有 Jx 都是铁跟牌。但依然因为大盲缺 AA/JJ/AK，XR 频率保持克制（约 10%）。',
        xrBluffs: '用强卡顺（KQs/KTs/QTs，特别带后门同花）与极少数低 6x 转半诈唬（65s/76s 带后门花）平衡你的 A6/J6/66 价值 XR。',
        pitfall: '面对 BTN 翻牌打 75% 大注时，直接弃掉弱 6x 和弱 J（如 J7o），因为按钮位敢在 AJ6r 打重注通常已经极化为强 Ax 或听顺。',
      },
      multiway: {
        actionSplit: { fold: 60, call: 36, xr: 4, donk: 0 },
        headline: '3-4 人多人池：A5o/A4o 弱顶对开始拉响警报！无后门 Jx/6x 全部秒弃',
        why: '3 人以上底池的 AJ6r，加注方对着 2-3 人持续下注几乎必有强 Ax 或 JJ/66。你大盲拿着 J9/JT 中对和 66 以下小对面对前位 C-bet 几乎零盈利，直接弃掉 60% 垃圾；就连弱 A（A7/A5/A4）也只勉强跟一条街，转牌遇二枪立刻准备弃牌！',
        donkRule: '0% Donk 领打。多人池绝不在 A-J 高牌面抢先领打暴露自己弱 A 范围。',
        pitfall: '多人池拿 A8o 被前位连开两枪还硬抓三街——在澳门 50/100 几乎 90% 撞上 AQ/AK/AJ/AT！',
      },
      squeeze_oop: {
        actionSplit: { cbetSmall: 78, cbetBig: 10, check: 12 },
        headline: 'BB 挤压后 3BP（SPR≈3.5）：大盲翻身做老大！78% 高频小 C-bet 全面收割',
        why: '你翻前挤压 18BB，范围里全是 AA/AK/AQ/AJ/JJ，而对手平跟 3-Bet 的范围堆满了 KK/QQ/TT/99/88/KQs/QJs！在 AJ6r 上你的范围优势爆表，高频打 25%–30% 小注让对手中对和 KK/QQ 痛不欲生！',
        keyHands: '几乎所有价值牌（AA/AK/AQ/AJ/JJ）和阻断挤压牌（A5s/KQs/KTs）全打 28% 小注；KK/QQ 反而可以混入过牌抓鸡或小注控池。',
        pitfall: '拿着 KK/QQ 在 AJ6r 挤压池别慌着连打三街重注！打一枪 25% 或直接 Check-Call 抓对手的 KQ/KT 偷鸡最赚。',
      },
    },
    quiz: [
      {
        hand: 'Ac 7d',
        q: '【BB vs UTG 单挑】UTG 紧开 3.5BB，你大盲平跟 A♣7♦。翻牌 Ad Jc 6s，UTG 打 33% 小注。为什么这里 A7o 只能 Check-Call，绝不能 Check-Raise？',
        options: [
          'A. 因为 A7o 应该直接翻牌弃牌',
          'B. 因为 UTG 范围里有海量 AA/JJ/AK/AQ/AJ，你拿 A7o Check-Raise 会把对手所有 KQ/TT/99 打飞，留下的全是将你踢脚碾压的强 A 和暗三',
          'C. 因为 A7o 没有方块阻断牌',
          'D. 因为 UTG 绝不会在 AJ6r 拿空气 C-bet',
        ],
        correct: 1,
        explain: '核心逻辑「自我隔离定律」：弱顶对在对手顶层优势巨大的牌面上 XR，只会让比你差的牌全弃、比你好的牌全跟或反推，是最典型的亏钱动作！',
      },
      {
        hand: 'Kc Qc',
        q: '【BB 翻前挤压 18BB 被 CO 跟进】3-Bet 池 SPR=3.5，翻牌 Ad Jc 6s，你手里是 K♣Q♣（顺子卡听 T）。为什么应该直接打 25%–30% 小 C-bet 而不是过牌？',
        options: [
          'A. 因为挤压后大盲在 AJ6r 拥有压倒性范围优势（独享 AA/AK/AQ/JJ），28% 小注能直接逼弃 CO 大量 99–77/T9s/98s 拿池，被跟还有 4 张坚果 T 听顺！',
          'B. 因为 KQ 已经是坚果牌',
          'C. 因为应该直接打 120% 超池全下',
          'D. 因为 CO 范围里一定有 AA',
        ],
        correct: 0,
        explain: '挤压进入 AJ6r 后角色彻底互换！低廉的 28% 小注只需 22% 弃牌率即保本，就能轻松清理掉对手所有中低对子与同花连张，同时 KQ 还保留卡顺坚果兜底。',
      },
    ],
  },

  // ==================== DAY 4: 8s 7s 6d ====================
  {
    boardId: 'flop_876tt',
    dayLabel: 'DAY 4',
    flop: '8s7s6d',
    title: '纯低连接双色面',
    bbStatus: '优势反击面',
    bbStatusKind: 'adv',
    coreLogic: [
      '8-7-6 双色面是全扑克界「大盲反杀加注方」最凶残的牌面！大盲独享 T9/95/54 海量顺子、87/86/76 全套两对和 88/77/66 暗三，坚果密度碾压一切前位！',
      '在这个牌面上，大盲不仅拥有 20%–26% 的暴力 Check-Raise 权利，甚至在单挑对抗 UTG 和多人底池中都拥有合法的「高频 Donk 领打权（15%–25%）」！',
      '反向提醒：当你翻前挤压 18BB 进到 8-7-6 双色面时，必须立刻刹车——你手里全是 AA/KK/AK，而对手跟 3-Bet 的 99/88/77/T9s/98s 完美命中，切忌无脑 C-bet！',
    ],
    contexts: {
      vs_utg: {
        actionSplit: { fold: 24, call: 44, xr: 20, donk: 12 },
        headline: '大盲绝对霸主：12% 主动 Donk 领打 + 20% 暴力 XR，把 UTG 的 AA/KK 打到怀疑人生',
        why: 'UTG 在 9 人桌几乎没有 95/54/86/76，连 T9s 都只有 4 组！而你大盲范围里堆满了顺子和两对。UTG 拿 AA/KK/AK 在这里极其害怕，往往被迫高频过牌——因此大盲直接领打 33%–50% 或面对下注直接 XR，就能彻底剥削 UTG 的范围真空！',
        xrBluffs: '用单张 9/5 卡顺（如 A9/K9/Q9/A5 带黑桃）、低黑桃听花（5s3s/4s3s）搭配海量顺子/两对狂轰 XR！',
        pitfall: '千万别在这里拿 T9/54 顺子或两对慢打过牌！任何 9、5、T、4、黑桃、公对都会让牌面彻底失控或冻死 UTG 的超对付钱意愿！',
      },
      vs_btn: {
        actionSplit: { fold: 26, call: 46, xr: 20, donk: 8 },
        headline: '双雄死磕：高频 Check-Raise 保护顺子两对，防 BTN 无限买牌',
        why: 'BTN 宽范围也带有 T9s/87s/76s/65s，但大盲依然保有 T9o/87o/76o/95s/54o 的顺子两对数量优势。面对 BTN 下注，大盲保持 20% 猛烈 XR 与 46% 宽平跟。',
        xrBluffs: '优选：带黑桃的高张听顺（As9c/Ks9c/Qs9c）、单张 5 听顺（A5/K5 带黑桃）以及弱 6x 转半诈唬。',
        pitfall: '手里是纯单对 8x（如 K8o 无黑桃无顺子听牌）别拿去 XR——在 876tt 上顶对单对在面对反推时胜率极惨，乖乖 Check-Call 即可。',
      },
      multiway: {
        actionSplit: { fold: 34, call: 30, xr: 14, donk: 22 },
        headline: '3-4 人多人池：22% 强力 Donk 领打主场！绝不给 3 个高张免费看转牌',
        why: '澳门 4 人池翻牌掉 8♠7♠6♦，前位加注者 80% 会选择过牌控池（怕撞大盲顺子暗三）。你大盲只要中了顺子、两对、暗三、或者强复合听牌（如 9♠8♣、A♠9♠、K♠9♠），直接用 50%–65% 底池尺度 Donk 领打，立刻把后面老板们的 TT/JJ/QQ/单张大黑桃全部拉进来收重税！',
        donkRule: '强烈推荐 22% 频率 Donk 领打（50%–65% 底池）！范围：T9/95/54 顺子 + 87/86/76 两对 + 88/77/66 暗三 + 强复合听牌（9♠7♣/A♠9♠/A♠5♠）。',
        pitfall: '多人池拿纯 8x 单对（如 A8o 无黑桃）面对领打或前位重注必须冷静准备弃牌——4 人在 876tt 打大池，单对 8 几乎永远落后！',
      },
      squeeze_oop: {
        actionSplit: { cbetSmall: 12, cbetBig: 18, check: 70 },
        headline: 'BB 挤压后 3BP（SPR≈3.5）：70% 高频过牌防守！你的超对在这里极其脆弱',
        why: '翻前你挤压 18BB 后，自己范围里几乎零 54/86/76/66，而跟进你的 CO/BTN 范围里满是 99/88/77/T9s/98s/87s/76s！这里绝对不能满频 C-bet：过牌 70%，把 AA/KK/QQ 放进 Check-Call 或 Check-Raise 防守反击，AK/AQ 无黑桃干脆过牌弃！',
        keyHands: 'AA/KK/QQ（特别带黑桃）大量 Check-Call；带黑桃高张（AsKs/AsQs）可打极化大注或 Check-Jam 听坚果花；纯无黑桃 AK/AQ 直接过牌放弃。',
        pitfall: '挤压池在 876tt 上拿 AA/KK 无脑打 33% 小注，遇到对手加注立刻进退两难——过牌控池或极化强打才是正解。',
      },
    },
    quiz: [
      {
        hand: '8d 7c',
        q: '【BB vs UTG 单挑】UTG 开 3.5BB，你大盲平跟 8♦7♣。翻牌 8s 7s 6d，为什么大盲在这里可以直接考虑 33%–50% Donk 领打，或者在面对 UTG 下注时 100% Check-Raise？',
        options: [
          'A. 因为 876tt 牌面极其干燥，不怕任何转牌',
          'B. 因为 UTG 范围在 876tt 上严重真空且会高频过牌，而超过一半转牌（任意黑桃、T、9、5、4、公对）会破坏你的两对牌力，必须趁翻牌立刻收割 UTG 的 AA–99 价值',
          'C. 因为 87 两对在翻牌已经是绝对不会输的坚果',
          'D. 因为领打是为了把 UTG 的 AK 打弃牌',
        ],
        correct: 1,
        explain: '低连接双色面是经典的「大盲范围反超 + 高动态脆弱两对」模型：绝不慢打、绝不让 UTG 免费过牌买牌！',
      },
      {
        hand: 'Kd Kh',
        q: '【BB 翻前挤压 18BB 被 BTN 跟进】3-Bet 池（SPR=3.5），翻牌 8s 7s 6d，你手里是 K♦K♥（无黑桃）。最合理的翻牌策略思路是？',
        options: [
          'A. 像在 A-J-6r 一样全范围无脑打 25% 小 C-bet',
          'B. 大量纳入过牌范围（Check-Call 一街看转牌变化）：BTN 跟 3-Bet 的范围里充满 88/77/99/T9s/87s，你作为挤压方在此面并无范围优势，过牌保护整体范围并控池最稳',
          'C. 直接翻牌弃牌，因为太湿了',
          'D. 翻牌直接 3.5x 超池推全下',
        ],
        correct: 1,
        explain: '记住挤压 3-Bet 池铁律：干燥高牌面高频小 C-bet；纯低湿连接面（876tt/765r）大盲挤压范围彻底落空，必须 70%+ 高频过牌保护！',
      },
    ],
  },

  // ==================== DAY 5: Qc Qd 5s ====================
  {
    boardId: 'flop_qq5r',
    dayLabel: 'DAY 5',
    flop: 'QcQd5s',
    title: '公对子干燥面',
    bbStatus: '劣势止损面',
    bbStatusKind: 'disadv',
    coreLogic: [
      '高公对干燥面（Q-Q-5r）是典型的「两极化极慢节奏牌面」：大盲手里 Qx 三条组合密度不低（尤其对后位），但加注方拥有全部 AA/KK/AQ/KQ 高张优势。',
      '面对加注方满频 25%–33% 小 C-bet，大盲的 A 高（AT/A9/A8）和所有口袋对（JJ–22）以及 5x 都是轻松抓鸡牌——千万别一看到公对 Q 就吓得把 66/A9 全弃了！',
      '核心秘诀：公对面上对手几乎没有听牌，你中了 Qx 三条（尤其弱 Q 如 Q8/Q7）不要急着翻牌 XR 把对手的空气全打飞，多慢打一街再在转牌收网！',
    ],
    contexts: {
      vs_utg: {
        actionSplit: { fold: 36, call: 56, xr: 8, donk: 0 },
        headline: '稳健抓鸡：保卫所有口袋对 + 5x + 强 A 高，Qx 三条多慢打少 XR',
        why: '公对 Q 面极其干燥，UTG 会拿几乎 100% 范围（包含 AK/AJ/AT/KJ/TT/99）打 25%–33% 小 C-bet。大盲不需要惊慌，所有 5x、中低口袋对（TT–22）和 A 高都具备极佳抓鸡赔率，同时把大部分 Qx 埋伏在跟注范围里保护自己！',
        xrBluffs: '极低频（~8%）：仅用少量完全无摊牌价值的后门同花连张（如 7s6s/6s4s/JsTs）搭配极少数 55 葫芦和强 AQ/KQ 平衡。',
        pitfall: '不要在 Q-Q-5r 上看到对手打 33% 就把 77/66/A9 弃掉！对手翻牌手里有 Q 的概率其实不到 12%，弃掉中对等于白白被抢劫！',
      },
      vs_btn: {
        actionSplit: { fold: 28, call: 58, xr: 14, donk: 0 },
        headline: '高频浮跟反击：面对 BTN 100% 小注，用 A 高、5x、后门高张宽跟并在转牌夺权',
        why: 'BTN 在 Q-Q-5r 几乎闭眼满频小注，大盲面对 25%–33% 只需不到 22% 胜率即保本！所有 5x、全部口袋对、所有 A 高、甚至带后门花的 K 高（K9s/K8s）都能轻松平跟，同时混入 14% 轻 XR 逼弃 BTN 大量空气。',
        xrBluffs: '优选：带后门同花且无摊牌价值的垃圾连张（8s7s/7s6s/6s4s/4s3s）与 Kx/Jx 空气阻断牌（如 JsTs/Ks7s）。',
        pitfall: '绝不要拿 Q9/Q8 三条在这里 100% XR！牌面几乎零听牌，你 XR 只会打跑 BTN 所有的空气和 K 高，慢打让对手转牌继续开枪或中对送钱。',
      },
      multiway: {
        actionSplit: { fold: 52, call: 43, xr: 5, donk: 0 },
        headline: '3-4 人多人池：A 高与弱 5x 迅速收缩弃牌，只守 Qx、强 5x 与中高对子',
        why: '多人池里加注方不再拿纯空气在 Q-Q-5r 胡乱 C-bet，一旦前位对着 2–3 人持续下注，往往真有 Qx、AA/KK 或 55/JJ。大盲把 A 高、小口袋对（44–22）和弱 5x 果断弃掉，绝不替身后人买单！',
        donkRule: '0% Donk 领打。公对 Q 面极度干燥，多人池拿 Qx 领打只会吓跑所有人，过牌引诱前位或后位偷鸡最赚。',
        pitfall: '多人池拿 66/77 面对前位半池 C-bet 习惯性跟注，结果转牌随便掉一张 A/K/J/T 就完全打不了！',
      },
      squeeze_oop: {
        actionSplit: { cbetSmall: 80, cbetBig: 6, check: 14 },
        headline: 'BB 挤压后 3BP（SPR≈3.5）：80% 超高频 25% 极小 C-bet 榨干对手所有口袋对',
        why: '你挤压范围里独享 AA/KK/AQ/KQ，而对手主要是 JJ–66/AJs/KJs/JTs。在干燥 Q-Q-5r 上打 25% 极小注，成本极低却能疯狂榨取对手中对与 A 高的粘性跟注，同时直接打弃所有错失连张！',
        keyHands: 'AA/KK/AQ/KQ/A5s/KJs 全频打 25% 小注；只留极少 QJs 或 JJ/TT 过牌诱导。',
        pitfall: '挤压池在公对面上打 75% 大注是典型新手错误——直接把对手所有 JJ/TT/99/AK 全打飞，只剩 Qx 跟你撞车！',
      },
    },
    quiz: [
      {
        hand: '7d 7h',
        q: '【BB vs BTN 单挑】BTN 开 3BB，你大盲平跟 7♦7♥。翻牌 Qc Qd 5s，BTN 打 30% 小注。很多新手怕对面有 Q 直接弃牌，为什么数学上这里 77 是 100% 铁跟？',
        options: [
          'A. 因为 77 应该 Check-Raise 试探对手有没有 Q',
          'B. 因为牌面已有两张 Q（大幅阻断对手有 Q 的概率），BTN 在 Q-Q-5r 上会拿近 100% 范围（海量 AK/AJ/KT/98/87）打 30% 小注，77 对抗其范围胜率高达 65%+，弃牌等于白送钱',
          'C. 因为转牌一定能买到 7 变成葫芦',
          'D. 因为 77 只在 4 人池才需要跟注',
        ],
        correct: 1,
        explain: '公对面第一反直觉规律：牌面出现两张 Q 后，牌堆里只剩 2 张 Q，对手真中三条的概率极低！面对按钮位小 C-bet，口袋对和 5x 都是暴利抓鸡牌。',
      },
      {
        hand: 'Qh 8h',
        q: '【BB vs BTN 单挑】你在大盲拿 Q♥8♥ 中了三条 Q，翻牌 Qc Qd 5s，BTN 打 33% 小注。为什么多数时候应该优先「平跟慢打」而不是立刻 Check-Raise？',
        options: [
          'A. 因为 Q8 踢脚太小，怕输给 55 葫芦所以不敢加注',
          'B. 因为牌面极度干燥几乎零听牌（不怕被免费反超），且你手里占了第 3 张 Q 导致对手极少有 Q 跟你打大池——平跟让对手的空气/中对在转牌继续送钱期望最高',
          'C. 因为公对面规则禁止翻牌 Check-Raise',
          'D. 因为准备转牌弃牌',
        ],
        correct: 1,
        explain: '「干燥公对锁牌原理」：当你手里握着第 3 张 Q 时，全牌堆只剩 1 张 Q！对手几乎不可能有 Q 跟你翻牌干大池，慢打一街诱使对手转牌中对或连开二枪才是印钞核心。',
      },
    ],
  },

  // ==================== DAY 6: Ts 7s 3s ====================
  {
    boardId: 'flop_t73sss',
    dayLabel: 'DAY 6',
    flop: 'Ts7s3s',
    title: '单色同花面',
    bbStatus: '优势反击面',
    bbStatusKind: 'adv',
    coreLogic: [
      '单色中低同花面（T♠7♠3♠）是大盲极强的均势/反超战场：大盲翻前平跟了全套低中小黑桃同花（9s6s/8s6s/6s5s/5s4s/Ks2s–As2s），同花密度极高！',
      '单色面铁律：「单张大黑桃（As/Ks/Qs/Js）」就是你的核武器，而「无黑桃的顶对/中对」极度脆弱、绝不膨大底池！',
      '无论单挑还是多人池，单色面上小尺度（25%–33%）占主导——大盲面对小注要高频平跟全部带黑桃的牌，Check-Raise 只围绕「中小同花 + 单张 As/Ks 阻断牌 + 暗三」展开。',
    ],
    contexts: {
      vs_utg: {
        actionSplit: { fold: 34, call: 54, xr: 12, donk: 0 },
        headline: '同花密度抗衡：守住全部带黑桃高张/中对，用低同花 + As 阻断精准 XR',
        why: 'UTG 虽然拥有 AsKs/AsQs 等顶级坚果花，但大盲手里有成堆的中低黑桃同花（98s/86s/65s/54s/A5s–A2s）和 77/33 暗三！面对 UTG 33% 小注，大盲必须防守所有黑桃同花、带黑桃单张的 7x/Tx/高牌，无黑桃的弱 7x/3x 果断弃掉。',
        xrBluffs: '优选：手里握着单张高黑桃但没成花的牌（As9c/As8c/Ks9c/Qs9c，卡死对手坚果花且转牌有 20% 买坚果花！），搭配中低成品花和 77/33 暗三价值 XR。',
        pitfall: '拿着无黑桃的顶对（如 KdTc）在单色面疯狂 Check-Raise 是纯送钱行为——只能打跑空气，被跟注几乎必撞同花或单张大黑桃！',
      },
      vs_btn: {
        actionSplit: { fold: 28, call: 56, xr: 16, donk: 0 },
        headline: '反击按钮位：16% Check-Raise 惩罚 BTN 无黑桃高张，绝不慢打中小成品花',
        why: 'BTN 在单色面经常拿无黑桃的 AK/AQ/JJ 打 25%–33% 试探注。大盲可以用中小黑桃同花（怕转牌第 4 张黑桃毁掉牌力！）+ 单张 As/Ks/Qs 高黑桃积极 XR，直接把 BTN 的无黑桃高牌打飞！',
        xrBluffs: '单张高黑桃（As8d/Ks9d/Qs8d/Js9d）是最完美的单色面 XR 诈唬，既阻断对手坚果花又有极强转牌买花权益！',
        pitfall: '拿到小同花（如 6s5s）千万别想着慢打三街——转牌只要掉第 4 张黑桃，你 6 高同花瞬间变纯抓鸡垃圾！翻牌直接 XR 收割超对和单张黑桃的价值！',
      },
      multiway: {
        actionSplit: { fold: 50, call: 38, xr: 7, donk: 5 },
        headline: '3-4 人多人池：无黑桃顶对立刻降级！没有黑桃阻断绝不乱跟多街',
        why: '在 3-4 人底池的 T♠7♠3♠ 单色面，场上至少有 1 个人已经成花或握着 As/Ks 买坚果花的概率暴涨！你大盲如果手里一张黑桃都没有（比如 KhTd 顶对或 88/99），面对前位对着多人下注直接高度警惕，无黑桃 7x/3x 秒弃！',
        donkRule: '极低频（~5%）：仅在极多人（4-5人）且拿脆弱小同花/暗三怕全场过牌掉第 4 张黑桃时，可偶尔打 33% 保护领打。',
        pitfall: '多人池拿无黑桃的 88/99 或 KTo 跟注两街——在澳门 50/100 几乎是在给对手的成品花或大黑桃送大礼包！',
      },
      squeeze_oop: {
        actionSplit: { cbetSmall: 48, cbetBig: 8, check: 44 },
        headline: 'BB 挤压后 3BP（SPR≈3.5）：看手里有没有黑桃决定进攻！48% 极小注 + 44% 过牌控池',
        why: '挤压进入 T♠7♠3♠ 后，你手里带黑桃的超对（AsAh/KsKh/QsQh）和坚果花直接打 25%–33% 极小注施压；而无黑桃的 AK/AQ/JJ/QQ 大量放进过牌保护范围，绝不在单色面硬推重注！',
        keyHands: 'AsAh/KsKh/AsKs/AsQs/As5s（带大黑桃）稳打 28% 小注；无黑桃 KK/QQ 过牌 Check-Call 控池；无黑桃 AQ/AJ 果断过牌放弃。',
        pitfall: '挤压池在单色面拿无黑桃 AA/KK 直接打 75% 重注——只会被对手成品花或暗三轻松推光！',
      },
    },
    quiz: [
      {
        hand: '6s 5s',
        q: '【BB vs BTN 单挑】BTN 开 3BB，你大盲平跟 6♠5♠，翻牌 Ts 7s 3s 你直接中了小同花！面对 BTN 打 33% C-bet，为什么中小同花要高频 Check-Raise 而不是慢打？',
        options: [
          'A. 因为 65s 是绝对坚果，慢打会显得太弱',
          'B. 因为 6 高同花极度害怕转牌掉第 4 张黑桃（一旦掉黑桃，对手任何单张 A♠/K♠/Q♠/J♠/9♠/8♠ 都瞬间反杀你），翻牌 XR 趁现在领先立刻向对手顶对/超对/单张黑桃抽重税！',
          'C. 因为 65s 翻牌已经输给暗三 TT 了',
          'D. 因为单色面必须拿所有牌 100% XR',
        ],
        correct: 1,
        explain: '单色面核心逻辑「小花怕四张花」：拿 AsKs 坚果花可以慢打，但拿 6s5s/8s6s 小同花必须翻牌主动 XR 保护并立刻榨取价值！',
      },
      {
        hand: 'As 8d',
        q: '【BB vs UTG 单挑】翻牌 Ts 7s 3s，UTG 打 33% 小注，你大盲手里是 A♠8♦（没成花，也没对子）。为什么这手牌是单色面最顶级的 Check-Raise 诈唬牌？',
        options: [
          'A. 因为 A8 已经靠 A 高赢了 UTG 的范围',
          'B. 因为手里的 A♠ 直接删掉了 UTG 全部 A♠x♠ 坚果同花，逼弃 UTG 大量无黑桃高牌与中对；就算被跟注，转牌还有 9 张黑桃买坚果同花兜底！',
          'C. 因为应该直接弃牌，没中对子不能玩',
          'D. 因为它阻断了 77 暗三',
        ],
        correct: 1,
        explain: '单色面 XR 诈唬第一密码：单张 A♠（或 K♠）= 删坚果阻断 + 买坚果听牌双合一！',
      },
    ],
  },

  // ==================== DAY 7: Kh Qc Jh ====================
  {
    boardId: 'flop_kqjtt',
    dayLabel: 'DAY 7',
    flop: 'KhQcJh',
    title: '三张高牌连接双色面',
    bbStatus: '劣势止损面',
    bbStatusKind: 'disadv',
    coreLogic: [
      'K-Q-J 双色面是加注方（尤其前位）的超级核爆面：对手独享全套 KK/QQ/JJ 暗三、AK/AQ/KQ/KJ 和最多 AT 天顺！大盲虽有 T9 顺子和部分 AT/两对，但整体范围被严重碾压。',
      '大盲生存铁律：「顶对 Kx 以下单对极其脆弱，99/88/77/66 等纯中低口袋对直接变 0 胜率垃圾秒弃！」绝不迷恋口袋对！',
      '反击只走极化精兵路线：拿 T9/AT 顺子、强两对和强红桃听花+顺子复合听牌（如 AhTh/Th8h）积极 XR，其余中庸牌乖乖跟注控池或弃牌。',
    ],
    contexts: {
      vs_utg: {
        actionSplit: { fold: 45, call: 47, xr: 8, donk: 0 },
        headline: '重度劣势防守：所有 99–22 秒弃，只靠 AT/T9 顺子与红桃复合听牌守阵地',
        why: 'UTG 开局范围里几乎全是高张大牌，K-Q-J 双色面直接把 UTG 85% 以上的手牌全都击中了（顶对/两对/暗三/顺子/大听顺）！大盲手里大量中低口袋对、低同花连张在这里彻底报废，必须痛快弃牌 45%+，不送死！',
        xrBluffs: '仅 ~8%：必须带极强听牌股权（如 Ah9h/Ah8h/Th8h/Ts9c 等听坚果花或两头顺），绝不拿纯空气或弱单对去 XR 撞 UTG 的 AT/KK/QQ/JJ！',
        pitfall: '千万别拿 99/88/77 或无红桃的 Q9/J9 在这里死扛——对手随便一张 A/K/Q/J/T 都能把你打爆！',
      },
      vs_btn: {
        actionSplit: { fold: 36, call: 50, xr: 14, donk: 0 },
        headline: '对抗 BTN：防守所有 Kx/Qx/带顺听的 Jx，用 T9/两对 + 高红桃听牌反击 14%',
        why: 'BTN 偷盲范围里有不少没中这个高牌面的中小杂牌（87s/76s/65s/55–22），所以大盲的 Kx、Qx、带 T 或红桃的 Jx 都可以稳健防守，并用 T9/AT 顺子 + 红桃坚果听花做 14% 精锐 XR。',
        xrBluffs: '带红桃的 T 听顺（Th9d/Th8d）、红桃坚果花听牌（Ah5h–Ah2h）、以及 9h8h/8h7h 听花带顺。',
        pitfall: '拿 K9o/Q8o 这种带踢脚隐患的弱单对别去 XR！稳健平跟看转牌是否安全（不掉 A/T/红桃）再决定。',
      },
      multiway: {
        actionSplit: { fold: 58, call: 36, xr: 6, donk: 0 },
        headline: '3-4 人多人池：单对 Qx/Jx 直接成弃牌重灾区！只留顺子、两对、强听花、强 Kx',
        why: '3-4 个人看 K-Q-J 双色面，场上有人中顺子（AT/T9）、两对（KQ/KJ/QJ）或大听花的概率接近 100%！大盲无位置夹在中间，所有单对 Jx、无后门弱 Qx、纯卡顺（如 A8o）面对前位下注直接冷血弃牌！',
        donkRule: '0% Donk 领打。高牌面多人池绝不抢打，留着 T9/AT 顺子在对手持续下注时直接 Check-Raise 重锤！',
        pitfall: '多人池拿 QTo/JTo 中个中对/底对带卡顺就舍不得弃，买中 A 或 9 甚至还可能撞上更大的 AT 天顺或红桃同花！',
      },
      squeeze_oop: {
        actionSplit: { cbetSmall: 64, cbetBig: 18, check: 18 },
        headline: 'BB 挤压后 3BP（SPR≈3.5）：全面碾压！64% 小注压榨对手中对，强牌/听花可打大注',
        why: '大盲挤压范围（AA/KK/QQ/JJ/AK/AQ/ATs/KQs）在这个三高牌面上全面暴击！对手平跟 3-Bet 的 TT–66/98s/87s 瞬间失去呼吸权，高频 30% 小注即可横扫底池！',
        keyHands: 'ATs/KK/QQ/JJ/AK/AQ/Ah5h 全部积极持续下注；AA 在这里反而相对脆弱（怕对手 KQ/QJ/T9），可以稳健打 30% 控池或混入过牌抓鸡。',
        pitfall: '挤压池在 KQJtt 上拿 AA 无脑全下送死！这里 AA 只是「单对大超对」，远远不是坚果，打小注控池看转牌安全再收价值！',
      },
    },
    quiz: [
      {
        hand: '8s 8c',
        q: '【BB vs UTG 单挑】UTG 开 3.5BB，你大盲平跟 8♠8♣。翻牌 Kh Qc Jh，UTG 打 33% 便宜小注。为什么 88 哪怕赔率极好也必须直接弃牌？',
        options: [
          'A. 因为 88 应该 Check-Raise 代表 T9 顺子',
          'B. 因为 UTG 范围里超过 80% 都是 K/Q/J/A/T 高牌（已经领先 88 或拥有巨量补牌），88 只有 2 张 8 暗三补牌且没红桃，无位置跟注几乎 0 Equity 实现率',
          'C. 因为 88 在翻牌前本来就该弃牌',
          'D. 因为 88 阻断了顺子',
        ],
        correct: 1,
        explain: '三高连接面核心铁律：中低口袋对（99–22）在面对前位开局时直接归零！绝不要因为“才 33% 便宜”就给对手送一条街死钱。',
      },
      {
        hand: 'As Ac',
        q: '【BB 翻前挤压 18BB 被 BTN 跟进】3-Bet 池 SPR=3.5，翻牌 Kh Qc Jh，你手里是 A♠A♣（无红桃）。最成熟的牌理认知是？',
        options: [
          'A. AA 永远是绝对坚果，直接翻牌超池推全下',
          'B. 认清 AA 在 K-Q-J 双色面上只是「强单对 + 卡顺 T 阻断」：打 25%–33% 小注或过牌控池，绝不在对手加注时无脑打光撞 KQ/QJ/T9/JJ！',
          'C. 直接翻牌过牌弃牌',
          'D. 翻牌打 100% 满池保护 AA',
        ],
        correct: 1,
        explain: '牌名不值钱，牌面结构才值钱！在 K-Q-J 双色面上，挤压方的 AA 虽然领先 TT/AK/AQ，但被 KQ/QJ/JJ/T9 吊打，必须降速控池打小注！',
      },
    ],
  },

  // ==================== DAY 8: As 7s 3d ====================
  {
    boardId: 'flop_a73tt',
    dayLabel: 'DAY 8',
    flop: 'As7s3d',
    title: 'A高两低双色听花面',
    bbStatus: '劣势止损面',
    bbStatusKind: 'disadv',
    coreLogic: [
      'A-7-3 双色面虽然有黑桃听花，但「A 高 + 两张断层低牌」让加注方手握全部强 A（AK/AQ/AJ/AT）和 AA，大盲范围依然整体劣势！',
      '大盲的暗器藏在低部：73s/A7o/A3o/33/77 两对暗三，加上海量黑桃听花（KsQs/QsJs/JsTs/9s8s/6s5s）和 54 轮子两头顺！',
      '面对前位大注，大盲的弱 A（A6/A5/A4/A2）只乖乖跟注绝不 XR；XR 留给 77/33/A7/A3 价值 + 带黑桃或 54/65/64 的轮子听牌！',
    ],
    contexts: {
      vs_utg: {
        actionSplit: { fold: 38, call: 52, xr: 10, donk: 0 },
        headline: '守住全套 Ax + 黑桃听花，只用 77/33/A7/A3 与低轮子/黑桃听牌做 10% 精锐反击',
        why: 'UTG 在 A-7-3 双色面范围极强，会高频打 33% 或极化 66% C-bet。大盲必须靠所有 Ax、黑桃听花、54 顺子听牌和强 7x（带黑桃或好踢脚）守阵地，无黑桃的中口袋对（66/55/44/22）和无后门高牌（KQ/KJ/QJ）直接痛快弃牌！',
        xrBluffs: '优选：54s（两头顺听牌，特别 5s4s 超级听牌）、65s/64s 卡顺听花、低黑桃听花（9s8s/8s6s/6s4s），搭配 A7/A3/77/33 做价值 XR。',
        pitfall: '不要把你所有黑桃坚果听花（KsQs/QsJs）全拿去 XR！留一半在跟注范围里，否则转牌掉黑桃时你的跟注范围里没有大花，会被对手随便打爆！',
      },
      vs_btn: {
        actionSplit: { fold: 30, call: 54, xr: 16, donk: 0 },
        headline: '对抗 BTN：所有 7x/3x/黑桃听牌全线防守，16% Check-Raise 惩罚按钮位高频小注',
        why: 'BTN 范围很宽，在 A-7-3 双色面会拿大量没中牌的 Kx/Qx/Jx 打 33% 小 C-bet。大盲除了防守全部 Ax、7x、黑桃听花和带后门 3x，还可以把 XR 提高到 16%，收割 BTN 顶对（AQ/AJ/AT）并打飞空气！',
        xrBluffs: '54/65/64 轮子听顺 + 低黑桃听花（8s5s/6s4s/5s2s）+ 极少量带黑桃的 3x（如 4s3c）转半诈唬。',
        pitfall: '不要拿 A9o/A8o 这种中等顶对去 XR——被跟注往往撞上更大的 Ax 或强黑桃听花，稳健 Check-Call 是印钞打法。',
      },
      multiway: {
        actionSplit: { fold: 54, call: 40, xr: 6, donk: 0 },
        headline: '3-4 人多人池：无黑桃的 7x/3x/口袋对全部秒弃！只留强听花、两对暗三、较好 Ax',
        why: '3 人以上在 A-7-3 双色面，加注方敢对着多人下注，几乎必然有好 A 或强黑桃听花。大盲夹在中间，无黑桃的 7x（如 K7/87）、3x、88–44 全部直接弃牌，弱 A（A4o/A2o）面对半池以上大注也果断准备放手！',
        donkRule: '0% Donk 领打。A 高面多人池大盲领打毫无优势，安静过牌用暗三/两对埋伏 Check-Raise 最痛。',
        pitfall: '多人池拿 6s5s 这种小黑桃听花跟注大池时，时刻警惕背后可能有人握着 KsQs/JsTs 压制你的同花（反向隐含赔率）！',
      },
      squeeze_oop: {
        actionSplit: { cbetSmall: 72, cbetBig: 12, check: 16 },
        headline: 'BB 挤压后 3BP（SPR≈3.5）：72% 高频 30% 小注掌控全场，KK/QQ 稳健混入过牌',
        why: '翻前你大盲挤压 18BB，范围里全是 AA/AK/AQ/AJ/A5s–A4s，在这个 A 高双色面拥有巨大范围优势！30% 小注能轻松逼弃对手大量 TT–88、KQs(非黑桃)、QJs，同时向对手弱 A 和听花收税！',
        keyHands: 'AA/AK/AQ/AJ/A5s/KsQs 全频打 30% 小注；KK/QQ（尤其带黑桃的 KsKd/QsQd）可混入过牌抓鸡或小注保护。',
        pitfall: '挤压池在 A-7-3 双色面拿无黑桃 KK/QQ 硬打三街送价值——对手跟进 3-Bet 的 Ax 永远不会弃，控池两街即可！',
      },
    },
    quiz: [
      {
        hand: '5h 4h',
        q: '【BB vs BTN 单挑】翻牌 As 7s 3d，BTN 打 33% 小注，你大盲手里是 5♥4♥（无黑桃，但有 6/2 两头顺听牌）。为什么 54s 是极佳的 Check-Raise 半诈唬牌？',
        options: [
          'A. 因为 54s 摊牌能赢 BTN 的 KQ',
          'B. 因为 54s 零摊牌价值（平跟不中就白输），却有 8 张干净顺子补牌，XR 既能直接打飞 BTN 大量 KQ/KJ/QJ 空气收池，被跟注后转牌中顺还能隐蔽清台对手的强 A！',
          'C. 因为 54s 阻断了对手的 AA',
          'D. 因为应该直接弃牌，怕掉黑桃',
        ],
        correct: 1,
        explain: '低断层 A 高面上，54/65/64 轮子听顺零摊牌、高隐蔽性，是平衡大盲 A7/A3/77/33 价值 Check-Raise 的最佳半诈唬引擎！',
      },
      {
        hand: '9d 9c',
        q: '【3 人多人池】HJ 开 3.5BB，BTN 跟注，你大盲跟注 9♦9♣。翻牌 As 7s 3d，HJ 对着 2 个人打 55% 底池 C-bet。大盲最理智的做法是？',
        options: [
          'A. 99 是强口袋对，必须跟注一街看转牌',
          'B. Check-Raise 到 3x 逼走 HJ 的弱 A',
          'C. 冷血秒弃！无黑桃 99 在 3 人池面对前位 A 高面 55% 重注几乎必落后于 Ax，且身后还有 BTN 未表态，只有 2 张 9 补牌（还不干净），果断止损！',
          'D. 先跟注翻牌，转牌不管掉什么都全下',
        ],
        correct: 2,
        explain: '多人池无位置中对（88–TT）遇到 A 高面持续下注是最经典止损局：别心疼翻前好牌 99，这里弃牌就是长期印钞！',
      },
    ],
  },

  // ==================== DAY 9: 7c 7s 4s ====================
  {
    boardId: 'flop_774tt',
    dayLabel: 'DAY 9',
    flop: '7c7s4s',
    title: '低公对子双色面',
    bbStatus: '优势反击面',
    bbStatusKind: 'adv',
    coreLogic: [
      '低公对双色面（7-7-4tt）是大盲的超级反杀主场！前位加注者范围里几乎没有 7x（最多只有 87s/76s 两三组），而大盲手里塞满了 A7/K7/Q7/J7/T7/97/87/76/75/74 和 44 葫芦！',
      '记住低公对双色面的两条核心战术：① 大盲可以高频 Check-Raise（18%–24%）折磨对手的高超对和空气；② 面对前位紧范围甚至可以开发 10%–15% 的「小尺度 Donk 领打」抢先收权！',
      '特别注意：与 Q-Q-5r 干燥面不同，7-7-4 带双色黑桃听花！你拿弱 7x 三条不要过度慢打，面对黑桃听牌和高牌必须及时做大底池收保护税！',
    ],
    contexts: {
      vs_utg: {
        actionSplit: { fold: 26, call: 46, xr: 18, donk: 10 },
        headline: '大盲坚果碾压：UTG 几乎没有 7x！18% 暴力 XR + 10% 领打疯狂折磨 UTG 超对',
        why: '9 人桌 UTG 范围里 7x 组合数不到 3 组，而大盲手握 25+ 组 7x 三条与 44 葫芦！在 7-7-4 双色面上，大盲是绝对的坚果拥有者。无论是主动领打 33% 还是面对 C-bet 积极 XR，UTG 的 AK/AQ/JJ/TT 都极其难受！',
        xrBluffs: '优选：带黑桃的高张听花（AsQs/AsJs/KsQs/QsJs）、顺子听牌（65s/65o/53s），以及单张 6/5 带黑桃后门（如 6s5d），搭配海量 7x 三条和 44 葫芦！',
        pitfall: '千万别在这里拿 A7/K7 慢打两街！牌面有双黑桃和 65 顺听，且 UTG 的 AA/KK/QQ/JJ 面对你翻牌 XR 往往不信邪必跟，翻牌立刻造大底池！',
      },
      vs_btn: {
        actionSplit: { fold: 24, call: 50, xr: 20, donk: 6 },
        headline: '高频缠斗：保卫全部 4x、口袋对、A 高与黑桃听花，20% 激进 XR 收割 BTN',
        why: 'BTN 在低公对面会高频拿空气和高张打 33% 小注。大盲拥有更厚的 7x 三条（包含大量非同花 Q7o/J7o/T7o/97o/87o），面对 BTN 小注可以极宽防守 + 20% 高频 XR！',
        xrBluffs: '65/53 听顺、低黑桃听花（9s6s/8s5s/6s3s/5s2s）、以及带黑桃单张的高牌（As8c/Ks6c）。',
        pitfall: '拿到 4x 对子（如 A4/54）不要轻易弃牌，但也别拿去 XR——稳健 Check-Call 抓 BTN 的海量高张空气！',
      },
      multiway: {
        actionSplit: { fold: 38, call: 32, xr: 14, donk: 16 },
        headline: '3-4 人多人池：16% 价值 Donk 领打偷袭！绝不放任前位在低公对面免费过牌',
        why: '多人池的 7-7-4 双色面，加注方拿 AK/AQ/KQ 经常怕撞到大盲的 7x 而直接过牌！如果你在大盲拿着 7x 三条或 44 葫芦干等，经常白送 3 个人免费买黑桃和超对！直接打 35%–50% Donk 领打，逼迫老板的 JJ/TT/99/88 和黑桃听花付钱！',
        donkRule: '极佳 Donk 领打面！用强 7x（A7/K7/97/87/76）、44 葫芦 + 强黑桃听花（AsQs/6s5s）打 40% 保护领打。',
        pitfall: '多人池手里拿无黑桃的 A 高或 33/22 小对面对前位 C-bet 直接秒弃，多人低公对面别硬充英雄！',
      },
      squeeze_oop: {
        actionSplit: { cbetSmall: 46, cbetBig: 10, check: 44 },
        headline: 'BB 挤压后 3BP（SPR≈3.5）：手握全套超对却无 7x，半频 25% 极小注 + 44% 过牌防偷袭',
        why: '角色反转！大盲挤压后范围里全是 AA–TT/AK/AQ，完全没有 7x；而 BTN 跟 3-Bet 的范围里有 87s/76s/A7s！不能无脑重注，用 25%–30% 极小注压榨对手 99/88/AQ/KQ，同时把部分 JJ/TT/无黑桃高张放进过牌控池！',
        keyHands: 'AA/KK/QQ（特别带黑桃）打 28% 小注，遇到对手加注保持冷静观察；无黑桃 AQ/AJ 可混入过牌，带黑桃坚果听花（AsKs/AsQs）积极小注施压。',
        pitfall: '低公对 3BP 最忌讳打 75% 大注——只会把对手的 66/55/KQ 全打走，留下 7x 和强花把你反推！',
      },
    },
    quiz: [
      {
        hand: 'Kd 7d',
        q: '【BB vs UTG 单挑】UTG 紧开 3.5BB，你大盲跟注 K♦7♦。翻牌 7c 7s 4s 你中了强三条！为什么这里比在 Q-Q-5r 上更应该直接 Check-Raise（甚至偶尔 Donk 领打），而不是一味慢打？',
        options: [
          'A. 因为 K7 踢脚太小怕输给 UTG 的 A7o',
          'B. 因为 UTG 在 774tt 几乎没有 7x，但手握大量 AA/KK/QQ/JJ/TT 和黑桃听花——面对双色听花面，直接 XR 既保护手牌免受黑桃反杀，又能趁 UTG 拿超对不信邪时翻牌直接做大底池！',
          'C. 因为 K7 准备在转牌弃牌',
          'D. 因为 UTG 一定会弃掉 AA/KK',
        ],
        correct: 1,
        explain: '低公对双色面（774tt）vs 高公对彩虹面（QQ5r）的核心区别：774tt 对手有大量愿意付钱的大超对（AA–TT）且有黑桃听牌威胁，翻牌立刻 XR 做大底池收益暴增！',
      },
      {
        hand: '6s 5d',
        q: '【BB vs BTN 单挑】翻牌 7c 7s 4s，BTN 打 33% 小注，你大盲拿着 6♠5♦（两头顺听牌 + 黑桃 6 后门）。最核心的打法思路是？',
        options: [
          'A. 直接弃牌，因为牌面已经成公对，顺子可能撞葫芦',
          'B. 积极纳入 Check-Raise 半诈唬池！你在 774tt 上拥有海量 7x 三条作为靠山，65o 零摊牌价值且手握 8 张顺子补牌，XR 既逼弃 BTN 海量高张空气，被跟注后转牌中顺依然狂赚',
          'C. 只能平跟，绝不能加注',
          'D. 直接翻牌推 150BB 全下',
        ],
        correct: 1,
        explain: '当你大盲拥有巨大坚果优势（海量 7x）时，必须用 65/53 这类零摊牌强听牌去做足 XR 半诈唬，才能让你手里的 7x 三条永远有人不信邪买单！',
      },
    ],
  },

  // ==================== DAY 10: Qd Tc 8s ====================
  {
    boardId: 'flop_qt8r',
    dayLabel: 'DAY 10',
    flop: 'QdTc8s',
    title: '中高连接彩虹面',
    bbStatus: '均势缠斗面',
    bbStatusKind: 'even',
    coreLogic: [
      'Q-T-8 彩虹面是极具张力的「中高动态连接面」：双方都有 J9 天顺和两对暗三，但加注方多顶层 AA/KK/AQ/KQ，大盲多非同花 J9o、Q8o、T8o 和 97 顺听！',
      '因为是彩虹面（无直接同花听牌），所有顺子听牌（KJ/J9/97/AJ/K9）的价值急剧放大！大盲防守时紧盯「中对+听顺」与「高牌+听顺」，无听牌低口袋对（77–22）直接变脆弃牌！',
      '多人池中 Q-T-8r 极其凶险：单对 Qx 弱踢脚（如 Q7/Q6）和单对 Tx 面对前位重注立刻缩水，切忌在 3-4 人池拿单对拼命！',
    ],
    contexts: {
      vs_utg: {
        actionSplit: { fold: 34, call: 52, xr: 14, donk: 0 },
        headline: '均势博弈：凭 J9 顺子与 Q8/T8 两对反击 14%，弃掉全部 77 以下无听牌小对',
        why: 'UTG 范围虽有 AA/KK/QQ/TT/AQ/KQ/KJs，但 UTG 几乎没有 J9o、Q8s/Q8o、T8o、88！大盲手里塞满了 J9 顺子和 Q8/T8 两对，面对 UTG C-bet 可以稳健防守并打出 14% 犀利 XR 施压 UTG 的超对和 AQ/KQ！',
        xrBluffs: '优选：97s/97o（两头顺听牌，零摊牌但 8 张补牌！）、K9s/J7s/AJ 卡顺带后门花，搭配 J9 顺子、QT/Q8/T8 两对和 88 暗三！',
        pitfall: '千万别在这里拿 66/55/44 甚至 77（无 9 听顺）硬跟 UTG 下注！牌面满屏高张连接，低口袋对几乎毫无出路。',
      },
      vs_btn: {
        actionSplit: { fold: 28, call: 54, xr: 18, donk: 0 },
        headline: '高频肉搏：18% Check-Raise 打穿 BTN 宽范围，守住所有单对与卡顺听牌',
        why: '面对 BTN 45% 宽范围，大盲的 Qx、Tx、8x、KJ/J9/97/K9/A9 全部具备极佳防守价值。用 J9/两对/暗三 + 97/K9/J7 等丰富顺听打 18% XR，让 BTN 宽范围极难应对！',
        xrBluffs: '97 顺听、K9s/J7s/96s 带后门花卡顺、以及极少弱 8x（如 87s/86s）转半诈唬。',
        pitfall: '拿着 KJ（两头高顺听牌 + 高张）对抗 BTN 时，留大部分平跟看转牌买坚果顺，不必 100% 全推 XR（避免被对手暗三/两对反推打飞优质补牌）。',
      },
      multiway: {
        actionSplit: { fold: 50, call: 40, xr: 8, donk: 2 },
        headline: '3-4 人多人池：单对 8x 与弱 Tx 直接撤退！只用顺子/两对/强顺听/好 Qx 迎战',
        why: '3-4 个人看 Q-T-8r，场上有人拿着 J9、两对、暗三或 KJ/97 强听顺的概率极高！前位敢对着多人持续下注，你大盲夹在中间拿 8x 单对（如 A8/K8）或弱 Tx（如 T7/T6）直接弃牌，不给多人顺子送钱！',
        donkRule: '基本不领打（~2%）。Q-T-8r 加注方依然会频繁 C-bet 保护高牌与两对，过牌留给 J9 顺子和 88 暗三打 Check-Raise 收益更高。',
        pitfall: '多人池拿单卡顺（如 AJo 只有 4 张 K 且未必干净）硬跟大注——被身后加注或转牌买不中极度亏钱！',
      },
      squeeze_oop: {
        actionSplit: { cbetSmall: 42, cbetBig: 20, check: 38 },
        headline: 'BB 挤压后 3BP（SPR≈3.5）：混合攻防！强牌与强顺听施压，无听牌 AK/AJ 控池过牌',
        why: '你挤压范围里有 AA/KK/QQ/AQ/KQ/KJs，但对手平跟 3-Bet 也有大量 TT/88/QTs/J9s/KJs！这里不能像干燥面那样无脑 80% 小注，需要 38% 过牌保护，把强牌（QQ/TT/KQ/J9s）与优质顺听（AK/AJ/KJ）混打小注/大注！',
        keyHands: 'AA/KK/AQ/KQ 打 33%–50% 保护价值；KJ/AK（带卡顺/两头顺）积极施压；JJ 极其尴尬（怕 Q 又挡 J9），优先过牌控池抓鸡！',
        pitfall: '挤压池在 Q-T-8r 拿 JJ/99 无脑持续打重注——只会被 Qx/两对/顺子轻松接盘！',
      },
    },
    quiz: [
      {
        hand: '9h 7h',
        q: '【BB vs UTG 单挑】翻牌 Qd Tc 8s，UTG 打 50% 底池 C-bet，你大盲拿着 9♥7♥（两头顺听牌，补 J 或 6 成顺）。为什么 97s 比 AJo 更适合作为 Check-Raise 半诈唬？',
        options: [
          'A. 因为 97s 摊牌能赢 UTG 的空气',
          'B. 因为 97s 拥有 8 张两头顺补牌且零摊牌价值，还阻断了 UTG 的 J9s 顺子；而 AJo 有 A 高摊牌 + 仅 4 张 K 卡顺，适合平跟而不适合 XR 撞钢板',
          'C. 因为 97s 是彩虹面坚果',
          'D. 因为 AJo 应该直接弃牌',
        ],
        correct: 1,
        explain: '中高连接彩虹面 XR 选牌铁律：选零摊牌的「8 张两头顺（97）」，留有 A 高摊牌价值的「4 张卡顺（AJ）」进平跟池！',
      },
      {
        hand: 'Jh Js',
        q: '【BB 翻前挤压 18BB 被 BTN 跟进】3-Bet 池 SPR=3.5，翻牌 Qd Tc 8s，你手里是 J♥J♠。为什么这里 JJ 应当高频选择「过牌控池」而不是连开大注？',
        options: [
          'A. 因为 JJ 在 Q-T-8r 上是典型中庸抓鸡牌（带卡顺 9 兼双阻断对手 J9 顺子）：下注只会打跑更弱的 99/AJ，留下所有 Qx/TT/88 压死你；过牌保护过牌范围兼抓鸡最赚',
          'B. 因为 JJ 准备直接过牌弃牌',
          'C. 因为 JJ 应该直接翻牌全下',
          'D. 因为 BTN 范围里没有 Qx',
        ],
        correct: 0,
        explain: '挤压池中庸牌处理核心：JJ 在 Q-T-8r 既不是价值大怪兽也不是空气，且手里两张 J 狠狠阻断对手 J9 天顺——完美坐镇过牌控池范围！',
      },
    ],
  },

  // ==================== DAY 11: 9d 5c 2s ====================
  {
    boardId: 'flop_952r',
    dayLabel: 'DAY 11',
    flop: '9d5c2s',
    title: '低离散干燥彩虹面',
    bbStatus: '均势缠斗面',
    bbStatusKind: 'even',
    coreLogic: [
      '9-5-2 彩虹面是全扑克界最干燥的低牌面！没有任何直接同花或两头顺听牌，大盲手握 95/92/52 两对与 55/22 暗三，但加注方手握全套 AA/KK/QQ/JJ/TT 绝对大超对！',
      '大盲打法的核心矛盾：加注方在 9-5-2r 上 60% 以上的范围（AK/AQ/AJ/KQ/KJ/QJ/JT）全没中牌！因此你大盲的所有 9x、5x、2x、小口袋对（88–33）和强 A 高都是极佳防守牌！',
      '同时大盲必须开发高频「轻 Check-Raise 诈唬」（用带后门花的高张卡顺如 87/86/76/64/43），狠狠惩罚加注方满频 33% 空气 C-bet！',
    ],
    contexts: {
      vs_utg: {
        actionSplit: { fold: 30, call: 56, xr: 14, donk: 0 },
        headline: '反压前位错牌：守住所有 9x/5x/2x/A高，用 87/76/64 后门听牌精准 XR 14%',
        why: 'UTG 范围里大牌比例极高（AK/AQ/AJ/KQ/KJ 全都彻底错过 9-5-2r），但同时 UTG 也有全部 AA–TT 大超对。大盲面对 UTG 小注只需稳守对子+A高，并用 95/55/22/99 + 带后门花的 87s/76s/64s/43s 做 14% 犀利 XR！',
        xrBluffs: '优选：带后门同花的卡顺/双后门牌（7d6d/8d7d/6c4c/4s3s/Td8d），既不挡 UTG 的弃牌空气（AK/AQ/KQ），转牌又有极强后门连动！',
        pitfall: '千万别拿 5x/2x 对子面对 33% 小注随便弃牌！UTG 超过一半范围都是没中的纯高张，你的 5x/2x 胜率高达 55%+！',
      },
      vs_btn: {
        actionSplit: { fold: 24, call: 56, xr: 20, donk: 0 },
        headline: '惩罚按钮位满频偷鸡：20% 激进 XR + 宽浮跟，绝不让 BTN 白拿低燥池',
        why: 'BTN 在 9-5-2r 上几乎闭眼 100% 打 33% 小 C-bet。大盲除了轻松跟住全部 9x、5x、2x、口袋对和 A 高/K 高后门，更应该用 20% 强硬 XR 把 BTN 海量没中的空气直接扫出底池！',
        xrBluffs: '带后门的 87/86/76/64/43/T8/J8 + 极少数弱 2x（如 32s/42s）转半诈唬，搭配 95/92/52/55/22 价值 XR！',
        pitfall: '面对 BTN 33% 小注千万别弃掉 A 高（A8–AT/AJ）！在 9-5-2r 上 A 高摊牌经常直接领先按钮位一半以上的范围。',
      },
      multiway: {
        actionSplit: { fold: 48, call: 42, xr: 10, donk: 0 },
        headline: '3-4 人多人池：A 高与无后门 2x 直接弃牌，只留 9x/强 5x/66–88/暗三两对',
        why: '多人池中加注方拿 AK/AQ 面对 2–3 人往往不会乱打，一旦前位持续下注，极高概率是 TT–AA 大超对或 A9/K9/99。大盲必须迅速砍掉 A 高浮跟和垃圾 2x，XR 彻底收紧为纯两对/暗三（95/55/22/99）！',
        donkRule: '0% Donk 领打。干燥低面即使多人过牌也不怕被瞬间反杀，留着 55/22 暗三诱敌深入最赚。',
        pitfall: '多人池拿 AQo/AJo 高牌想着“万一大家全没中呢”硬跟前位半池注——在 3-4 人池几乎必撞超对或 9x！',
      },
      squeeze_oop: {
        actionSplit: { cbetSmall: 68, cbetBig: 14, check: 18 },
        headline: 'BB 挤压后 3BP（SPR≈3.5）：手握全套 AA–TT 超对压制！68% 高频 30% 小注收割',
        why: '翻前挤压 18BB 被跟进后，你的超对厚度（AA/KK/QQ/JJ/TT）在干燥 9-5-2r 上简直无解！高频打 28%–33% 小注，让对手的 AK/AQ/KQ/88/77/66 极其煎熬，轻松掌控低 SPR 底池！',
        keyHands: 'AA–TT/AK/AQ/A5s/KQs 几乎全频打 30% 小注；只留极少 88/77 或弱 A 高混入过牌抓鸡。',
        pitfall: '挤压池拿 AK/AQ 错过 9-5-2r 就立刻怂着过牌放弃！你范围里满满的超对掩护着你，30% 小注一枪就能直接打飞对手大量 KQ/KJ/QJs/JTs！',
      },
    },
    quiz: [
      {
        hand: 'Ah 5h',
        q: '【BB vs BTN 单挑】BTN 开 3BB，你大盲跟注 A♥5♥。翻牌 9d 5c 2s，BTN 打 33% 满频小注。最合理的打法是？',
        options: [
          'A. 立刻弃牌，中对 5 怕撞上 9x 或超对',
          'B. 稳健 Check-Call！在极干低面 9-5-2r 上，中对 5 带 A 顶踢脚胜率远超 65%，稳稳吃下 BTN 海量空气 C-bet，且不需 XR 自我隔离',
          'C. 100% Check-Raise 代表 55 暗三',
          'D. 直接翻牌推全下保护中对',
        ],
        correct: 1,
        explain: '低干面防守核心：中对强踢脚（A5/K5）属于典型中等摊牌价值牌——跟注稳赢对手海量空气，绝不能弃，也没必要 XR 赶走空气！',
      },
      {
        hand: '7d 6d',
        q: '【BB vs BTN 单挑】翻牌 9d 5c 2s，BTN 打 33% 小注，你大盲拿着 7♦6♦（卡顺 8 + 方块后门花 + 两张活高牌）。为什么它是最完美的 Check-Raise 诈唬牌？',
        options: [
          'A. 因为它已经领先按钮位全部范围',
          'B. 因为它零摊牌价值（7 高摊牌赢不了任何牌），却带 8 卡顺 + 方块后门花，且完全不阻断按钮位最容易弃牌的 AK/AQ/KQ/KJ 空气！',
          'C. 因为 76s 应该直接秒弃',
          'D. 因为它阻断了 99 暗三',
        ],
        correct: 1,
        explain: '干燥低面 XR 诈唬密码：选低位卡顺+后门花（76s/87s/64s/43s），绝不阻断对手的高张弃牌范围，转牌弹药又最足！',
      },
    ],
  },

  // ==================== DAY 12: Kd Td 6c ====================
  {
    boardId: 'flop_kt6tt',
    dayLabel: 'DAY 12',
    flop: 'KdTd6c',
    title: 'K高连接双色听花面',
    bbStatus: '劣势止损面',
    bbStatusKind: 'disadv',
    coreLogic: [
      'K-T-6 双色面是兼具高牌优势与大量听牌（方块听花 + QJ/Q9/J9/98/87 顺听）的高动态战场：加注方拥有 KK/TT/AK/KQ/KJ/KT 明显优势，大盲则靠 66/K6/T6 + 丰富方块花与顺听咬住！',
      '大盲的核心技巧是「用强顺听/低方块花精准 Check-Raise，同时把无方块的弱单对 T/6 压低投入」——不要拿 JTo/T9o 无方块去硬拼大注！',
      '多人池中 K-T-6 双色面暗流涌动：单对 K 弱踢脚（K8/K7）和单对 T 面对前位大注极易被压制，防守必须高度向方块听花、强两头顺（QJ）和两对暗三倾斜！',
    ],
    contexts: {
      vs_utg: {
        actionSplit: { fold: 38, call: 50, xr: 12, donk: 0 },
        headline: '谨慎反击：守住所有 Kx/强 Tx/听花/QJ，用 66/K6/T6 + 低方块花/卡顺做 12% XR',
        why: 'UTG 在 K-T-6 双色面顶层极厚（AA/KK/TT/AK/KQ/KJ/KT/QJs），大盲绝不能像在低面一样盲目反击。稳健守住 Kx、Tx、方块听花和 QJ/Q9/J9 顺听，用 66/K6/T6 价值搭配 12% 精选听牌 XR！',
        xrBluffs: '优选：低方块听花（9d8d/8d7d/7d5d/5d4d）、以及带方块高张的卡顺（Ad9c/Qd9c/Jd8c），强方块坚果听花（AdQd/AdJd）留一半进平跟保护跟注范围！',
        pitfall: '千万别拿 99/88/77（无方块）在 K-T-6 双色面硬跟 UTG 大注——不仅落后全部 Kx/Tx，连转牌掉 A/Q/J/方块全都让你崩溃！',
      },
      vs_btn: {
        actionSplit: { fold: 30, call: 54, xr: 16, donk: 0 },
        headline: '对抗 BTN：16% XR 施压，用方块听牌+顺听全面接管高动态底池',
        why: 'BTN 范围宽广，会在 K-T-6 双色面高频下注。大盲除了防守全部 Kx、Tx、强 6x、方块听花和顺听，可以用 K6/T6/66/KT 搭配低方块听花、Q9/J9/J8 听顺打出 16% 凌厉 XR！',
        xrBluffs: '低方块听花（8d7d/7d5d/6d5d）、Q9/J9 带方块单张顺听、以及带方块后门的弱 6x（如 7d6h）转半诈唬。',
        pitfall: '不要把你所有顶对 K（如 K9o/K8o）拿去 XR！在 K-T-6 双色面上，弱 Kx 踢脚被 KQ/KJ/KT/AK 严重压制，老老实实 Check-Call 控池。',
      },
      multiway: {
        actionSplit: { fold: 52, call: 40, xr: 8, donk: 0 },
        headline: '3-4 人多人池：无方块 6x 与弱 Tx 秒弃！只用坚果听牌、两对暗三与强 Kx 参战',
        why: '3-4 个人看 K-T-6 双色面，加注方对着多人下注几乎绝不含纯空气，且身后跟注者范围里藏着大量方块听花和 QJ 顺听！你大盲无方块的 6x、弱 Tx（T8/T7）和中对（99/88/77）直接冷血弃牌，绝不交冤枉钱！',
        donkRule: '0% Donk 领打。K 高双色面加注方有极强范围优势，大盲多人池绝不领打，拿到 66/KT/K6/T6 埋伏 XR 最狠。',
        pitfall: '多人池拿 QJo（无方块）面对前位重注 + 身后加注时要算清：你的 8 张顺子补牌里有 2 张方块是毒牌（补出对手同花），实际干净补牌只有 6 张！',
      },
      squeeze_oop: {
        actionSplit: { cbetSmall: 56, cbetBig: 20, check: 24 },
        headline: 'BB 挤压后 3BP（SPR≈3.5）：76% 主动进攻！强 Kx/大听牌大胆做池，JJ/QQ 控池过牌',
        why: '大盲挤压后手握 AA/KK/AK/KQ/KJ/KT/AdQd/AdJd 全面优势！打 33% 小注或 60% 保护大注直接压迫对手的 QQ/JJ/99/88/AQs；但你自己的 QQ/JJ 在 K-T-6 双色面非常脆弱，优先放入 24% 过牌控池范围！',
        keyHands: 'AA/KK/AK/KQ/AdJd/Ad5d 积极持续下注（面对方块双色面，大牌可偏向 50%–65% 收保护税）；QQ/JJ（尤其无方块）优先 Check-Call 控池！',
        pitfall: '挤压池拿 QQ/JJ 在 K-T-6 双色面连开两枪重注，只会把比你弱的 99/88 全打弃，撞死在所有 Kx/TT/方块花手里！',
      },
    },
    quiz: [
      {
        hand: 'Qd Jc',
        q: '【4 人多人池】HJ 开 3.5BB，CO、BTN、你(BB) 全部跟注。翻牌 Kd Td 6c，你手里是 Q♦J♣（两头顺听牌 + Q♦ 阻断同花），HJ 对着 3 人直接打 65% 大注，CO 跟着平跟！大盲应该如何思考？',
        options: [
          'A. 立刻推全下诈唬把所有人吓跑',
          'B. 算清底池赔率 + 补牌污染：面对 2 人行动，你虽然有 8 张 A/9 顺子补牌，但 Ad 和 9d 两张方块可能瞬间送对手同花！由于多人底池赔率极好且你有 Q♦ 阻断部分强花，可跟注买 6 张干净顺子，但绝不盲目 XR 推光！',
          'C. 因为有 8 张补牌，直接 Check-Raise 到 4x 价值加注',
          'D. 直接把 QJo 当纯空气弃牌',
        ],
        correct: 1,
        explain: '多人池双色面听顺必考逻辑「毒牌扣减」：8 张表面补牌要扣掉 2 张补花毒牌（仅剩 6 张干净补牌），不能当成单挑纯坚果听牌盲目 Check-Raise 打光，按多人好赔率稳健平跟看安全转牌最赚！',
      },
      {
        hand: '8d 7d',
        q: '【BB vs BTN 单挑】翻牌 Kd Td 6c，BTN 打 33% 小注，你大盲拿着 8♦7♦（方块听花 + 9 卡顺）。为什么 8d7d 是极佳的 Check-Raise 半诈唬牌？',
        options: [
          'A. 因为 8 高已经赢了 BTN 的 Kx',
          'B. 因为低同花听牌（8d7d）零摊牌价值、且带 9 卡顺额外 3 张补牌（共 12 张补牌！），XR 立刻逼弃 BTN 大量弱牌，被跟注后转牌中花/顺直接重创对手',
          'C. 因为应该留着 8d7d 直接弃牌',
          'D. 因为 8d7d 阻断了对手的 KK 暗三',
        ],
        correct: 1,
        explain: '低同花听牌 + 卡顺 = 12 张补牌的复合怪兽！相比有 A 高摊牌的 Ad5d，零摊牌的 8d7d/9d8d/7d5d 更适合放进 Check-Raise 进攻池！',
      },
    ],
  },
];
