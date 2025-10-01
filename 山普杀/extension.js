game.import("extension", function (lib, game, ui, get, ai, _status) {
  return {
    name: "山普杀", content: function (config, pack) { }, precontent: function () { }, help: {}, config: {}, package: {
      character: {
        character: {
          "ty_wym": ["female", "qun", "3/3/0", ["ty_wym_th", "ty_wym_lx", "ty_wym_qt"], []],
          "ty_wcy": ["male", "qun", "4/4/0", ["ty_wcy_yh", "ty_wcy_yz"], []],
          "ty_sp": ["male", "qun", "2/4/0", ["ty_sp_js", "ty_sp_fh", "ty_sp_tb"], []],
          "ty_sp_hs": ["male", "qun", "1/1/0", ["ty_sp_hs_xs", "ty_sp_hs_gm"], []],
          "ty_sp_xp": ["male", "qun", "1/1/0", ["ty_sp_xp_sx", "ty_sp_xp_dy"], []],
          "ty_kx": ["male", "qun", "2/2/0", ["ty_kx_cz", "ty_kx_zs", "ty_kx_xb"], []],
          "ty_kx_hx": ["male", "qun", "1/1/0", ["ty_kx_hx_tt", "ty_kx_hx_xr"], []]
        },
        translate: {
          "ty_wym": "王雨嫚",
          "ty_wcy": "王成阳",
          "ty_sp": "山普",
          "ty_sp_hs": "山普-海兽",
          "ty_sp_xp": "小普",
          "ty_kx": "卡西",
          "ty_kx_hx": "卡西-海星",
        },
      },
      card: {
        card: {
        },
        translate: {
        },
        list: [],
      },
      skill: {
        skill: {
          "ty_mopai": {
            enable: "phaseUse",
            filterTarget(card, player, target) {
              return true;
            },
            selectTarget: [1, 2],
            content: function () {
              target.draw(5);
            },
            "_priority": 0,
          },
          "ty_binsi": {
            enable: "phaseUse",
            filterTarget(card, player, target) {
              return true;
            },
            selectTarget: [1, 2],
            content: function () {
              target.damage(2);
            },
            "_priority": 0,
          },
          "ty_wym_qt": {
            trigger: {
              player: "damageBegin1",
            },
            locked: true,
            forced: true,
            filter: function (event, player) {
              //筛选没过滤掉等于1的雷电伤害，所以只要受到雷电伤害就会触发，但基本不影响具体效果

              return event.nature == "thunder"; // 布尔表达式‘event.nature == 'thunder'’，如果等式成立则为真，即返回true
              // 此代码等价于：
              // filter: function(event, player) {
              //     if (event.nature == 'thunder') {
              //         return true;   // 或者 1
              //     }
              //     else {
              //         return false;  // 或者 0
              //     }
              // }
            },
            content: function () {
              if (trigger.num > 1) {
                trigger.num = 1;
                game.log(player, "发动【祈天】，受到的雷电伤害锁定为1点");
              }
            },
            "_priority": 0,
          },
          "ty_wym_lx": {
            enable: "phaseUse",
            usable: 1,
            filterTarget: true,
            content: function () {
              "step 0";
              event.count = 0;
              event.goto(1);

              ("step 1");
              // 目标进行闪电判定
              target.judge(function (card) {
                return 0; // 不改变判定牌本身
              });

              ("step 2");
              if (result.card) {
                // 判定牌交给目标
                target.gain(result.card, "gain2");
                game.log(target, "获得了判定牌", result.card);

                // 判定成功条件：黑桃2-9
                var success =
                  result.card.suit == "spade" &&
                  result.card.number >= 2 &&
                  result.card.number <= 9;

                if (success) {
                  // 判定成功 → 被判定者受到3点雷电伤害
                  target.damage(3, "thunder");
                } else {
                  // 判定失败 → 最多重复3次
                  if (event.count < 2) {
                    // event.count从0开始，最多3次
                    event.count++;
                    event.goto(1);
                  }
                }
              }
            },
            "_priority": 0,
          },
          "ty_wym_th": {
            trigger: {
              source: "damageBegin",
              player: "useCardToPlayered",
            },
            filter: function (event, player) {
              return event.card && event.card.name == "sha"; //有牌，且为杀
            },
            content: function () {
              // ====== 情况1：伤害时增伤 ======
              if (trigger.name == "damage") {
                //事件为伤害事件时，即造成伤害时增伤
                var target = trigger.player; //定义目标为玩家，即定义target = trigger.player，var是定义变量的意思，var是旧写法，可用let或const替代
                var X = target.countCards("h") - target.hp; //X为手牌数与体力的差值
                if (X < 1) X = 1; //且至少为1
                trigger.num += X; //伤害+X
              }
              // ====== 情况2：雷杀伪强命 ======
              if (
                trigger.name == "useCardToPlayered" &&
                trigger.card.nature == "thunder"
              ) {
                //事件为使用牌，且牌属性为雷电时
                var target = trigger.target;
                var X = target.countCards("h") - target.hp;
                if (X < 1) X = 1;

                var spadeCards = target.getCards("he").filter(function (card) {
                  //定义spadeCards为目标的手牌+装备区牌中所有黑桃2-9的牌
                  return (
                    card.suit == "spade" && card.number >= 2 && card.number <= 9
                  ); //牌的花色为黑桃且点数为2-9
                });

                if (spadeCards.length >= X) {
                  //spadeCards不小于X时，其中.length用于获取数组元素数量
                  target.chooseToDiscard("he", X, function (card) {
                    //目标选择弃置牌，h为手牌区，e为装备区，若加入true则为强制弃置
                    return (
                      card.suit == "spade" &&
                      card.number >= 2 &&
                      card.number <= 9
                    );
                  });
                } else {
                  // 关键：直接让这次杀不可闪
                  trigger.getParent().directHit.add(target); //event.getParent()是当前技能事件的上一级父事件，直接将目标加入不可闪避列表
                }
              }
            },
            "_priority": 0,
          },
          "ty_wcy_yh": {
            group: ["ty_wcy_yh_damage", "ty_wcy_yh_discard"],
            subSkill: {
              damage: {
                trigger: {
                  global: "damageEnd",
                },
                filter: function (event, player) {
                  //火焰伤害且不为自己技能触发的

                  return event.nature == "fire" && !event._fromYongHuo; //动态定义一个_fromYongHuo，不需要提前定义
                },
                content: async function (event, trigger, player) {
                  //async异步函数声明
                  //await等待选择目标，直到选择完成后再继续执行后续代码，目标为场上存活角色
                  var result = await player
                    .chooseTarget(
                      "请选择一名角色，对其造成1点火焰伤害",
                      (card, player, target) => target.isAlive()
                    )
                    .forResult();

                  if (result.bool && result.targets.length) {
                    //result.bool选择后为真，且result.targets不为空
                    const target = result.targets[0]; //用于接收我们选择的角色，本技能未用 cost 函数，点 取消 后依旧认为发动过技能
                    let evt = target.damage(1, player, "fire"); //将事件改为对目标造成1点火焰伤害，player为伤害来源（玩家）
                    evt._fromYongHuo = true; // 标记此伤害为“咏火”技能造成，防止无限触发
                  }
                },
                sub: true,
                sourceSkill: "ty_wcy_yh",
                "_priority": 0,
              },
              discard: {
                trigger: {
                  global: ["loseAfter", "loseAsyncAfter"],
                },
                filter: function (event, player) {
                  // 1. 排除非弃牌类型事件，且排除标记为不触发的事件（event.getlx === false）
                  if (event.type != "discard" || event.getlx === false)
                    return false;
                  // 2. 复制失去的牌数组，避免修改原数组
                  var cards = event.cards.slice(0);
                  // 3. 获取父事件，移除父事件中已处理的牌（避免重复触发）
                  var evt = event.getl(player); // 注：规范写法应为event.getParent()，《必修一 3.1.6 事件与触发》
                  if (evt && evt.cards) cards.removeArray(evt.cards);
                  // 4. 遍历牌数组，筛选"非判定牌、梅花花色、进入弃牌区"的牌
                  for (var i = 0; i < cards.length; i++) {
                    // 关键修改：用get.name()判牌名，get.nature()判火属性（必修二7.1.1卡牌属性函数）
                    const isFireSha =
                      get.name(cards[i]) === "sha" &&
                      get.nature(cards[i]) === "fire"; // 火杀：牌名=杀+属性=火
                    const isHuoGong = get.name(cards[i]) === "huogong"; // 火攻：仅需牌名=火攻
                    if (
                      (isFireSha || isHuoGong) &&
                      get.position(cards[i], true) == "d"
                    ) {
                      return true;
                    }
                  }
                  return false; // 不满足条件，不触发
                },
                direct: true,
                content: function () {
                  var cards = [],
                    cards2 = trigger.cards.slice(0),
                    // 获取父事件，移除已处理的牌
                    evt = trigger.getl(player); // 注：规范写法应为trigger.getParent()，《必修一 3.1.6 事件与触发》
                  if (evt && evt.cards) cards2.removeArray(evt.cards);
                  // 遍历筛选符合条件的牌（逻辑同filter，确保获得的牌与筛选条件一致）
                  for (var i = 0; i < cards2.length; i++) {
                    const isFireSha =
                      get.name(cards2[i]) === "sha" &&
                      get.nature(cards2[i]) === "fire";
                    const isHuoGong = get.name(cards2[i]) === "huogong";
                    if (
                      (isFireSha || isHuoGong) &&
                      get.position(cards2[i], true) == "d"
                    ) {
                      cards.push(cards2[i]);
                    }
                  }
                  // 若有符合条件的牌，执行获得操作
                  if (cards.length) {
                    // player.gain(...)：角色获得牌，"gain2"为标准获得动画（《必修一 3.2.3 牌操作》）
                    player.gain(cards, "gain2");
                  }
                },
                sub: true,
                sourceSkill: "ty_wcy_yh",
                "_priority": 0,
              },
            },
            "_priority": 0,
          },
          "ty_wcy_yz": {
            trigger: {
              player: "damageEnd",
            },
            filter: function (event, player) {
              return event.source && event.source !== player; // 有来源且不是自己
            },
            async content(event, trigger, player) {
              var source = trigger.source; //定义来源为触发目标
              if (!source || !source.isAlive()) return; //来源必须存在且存活

              // 摸牌 + 展示
              for (let i = 0; i < 3; i++) {
                //限制最多为3次
                await player.draw(1); //摸一张牌
                player.showHandcards(); //展示手牌

                // 定义哪些是伤害牌
                let isDamageCard = function (card, player) {
                  var name = get.name(card); //定义名字为卡牌名字
                  return (
                    name == "sha" ||
                    name == "juedou" ||
                    name == "nanman" ||
                    name == "wanjian" ||
                    name == "huogong"
                  );
                };
                const hasUsableDamageCard = player.hasCard(isDamageCard, "h"); //定义‘有伤害牌’变量，有的话就不能再摸牌了
                //使用伤害牌
                let result = await player
                  .chooseToUse({
                    prompt:
                      "请选择一张伤害牌对 " + get.translation(source) + " 使用",
                    filterCard: function (card, player) {
                      return isDamageCard(card, player); //使用牌必须是伤害牌
                    },
                    filterTarget: function (card, player, target) {
                      return target == source; //使用目标必须是伤害来源
                    },
                  })
                  .forResult();

                if (hasUsableDamageCard) {
                  break;
                } else {
                  game.log(player, "手牌没有伤害牌，继续摸牌");
                }
              }
            },
            "_priority": 0,
          },
          "ty_sp_js": {
            trigger: {
              global: "dying",
            },
            filter: function (event, player) {
              return event.player.hp < 1;
            },
            content: function () {
              let target = trigger.player;
              target.recover(1 - target.hp);
              player.loseMaxHp(1);
              target.addTempSkill(["ty_sp_js_immunity", "ty_sp_js_bancard"], {
                player: "phaseBegin",
              }); //获得免伤和锁牌效果，直到自己回合开始
            },
            subSkill: {
              immunity: {
                charlotte: true,
                trigger: {
                  player: "damageBegin2",
                },
                forced: true,
                content: function () {
                  trigger.cancel(); //免伤
                  if (get.type(card, "basic") == "basic") return false;
                },
                sub: true,
                sourceSkill: "ty_sp_js",
                "_priority": 0,
              },
              bancard: {
                charlotte: true,
                mod: {
                  cardEnabled: function (card, player) {
                    //无法使用
                    return false;
                  },
                  cardRespondable: function (card, player) {
                    //无法响应（打出）
                    return false;
                  },
                  cardSavable: function (card, player) {
                    //濒死时无法救桃
                    return false;
                  },
                },
                sub: true,
                sourceSkill: "ty_sp_js",
                "_priority": 0,
              },
            },
            "_priority": 0,
          },
          "ty_sp_fh": {
            locked: true,
            forced: true,
            trigger: {
              global: ["loseMaxHpEnd", "gainMaxHpEnd", "dyingBegin"],
            },
            filter: function (event, player) {
              return true; // 任意角色体力上限变化时都触发
            },
            content: function () {
              // ---------- 部分1：体力上限变化 ----------
              if (trigger.name == "loseMaxHp" || trigger.name == "gainMaxHp") {
                if (!player.storage.ty_sp_fh_extra1) {
                  player.storage.ty_sp_fh_extra1 = 0; //初始化为0
                }
                player.storage.ty_sp_fh_extra1++;
                player.addSkill("ty_sp_fh_extra1");
              }
              // ---------- 部分2：进入濒死 ----------
              if (trigger.name == "dying") {
                if (!player.storage.ty_sp_fh_extra2) {
                  player.storage.ty_sp_fh_extra2 = 0;
                }
                if (player.storage.ty_sp_fh_extra2 < 5) {
                  player.storage.ty_sp_fh_extra2++;
                }
                player.addSkill("ty_sp_fh_extra2");
              }
            },
            subSkill: {
              "extra1": {
                locked: true,
                forced: true,
                mark: true,
                marktext: "癌变",
                intro: {
                  content: function (storage) {
                    return "手牌上限+" + storage;
                  },
                },
                mod: {
                  maxHandcard: function (player, num) {
                    return num + (player.storage.ty_sp_fh_extra1 || 0);
                  },
                },
                sub: true,
                sourceSkill: "ty_sp_fh",
                "_priority": 0,
              },
              "extra2": {
                locked: true,
                forced: true,
                mark: true,
                marktext: "退化",
                intro: {
                  content: function (storage, player) {
                    return (
                      "摸牌阶段额外摸 " +
                      (player.storage.ty_sp_fh_extra2 || 0) +
                      " 张牌"
                    );
                  },
                },
                trigger: {
                  player: "phaseDrawBegin2",
                },
                frequent: true,
                filter: function (event, player) {
                  return !event.Fixed;
                },
                async content(event, trigger, player) {
                  trigger.num += player.storage.ty_sp_fh_extra2 || 0;
                },
                sub: true,
                sourceSkill: "ty_sp_fh",
                "_priority": 0,
              },
            },
            "_priority": 0,
          },
          "ty_sp_tb": {
            juexingji: true,
            forced: true,
            trigger: {
              player: "phaseZhunbei",
            },
            filter: function (event, player) {
              return player.maxHp <= 1; // 当体力上限为1时
            },
            content: function () {
              var extra1 = player.storage.ty_sp_fh_extra1 || 0;
              var extra2 = player.storage.ty_sp_fh_extra2 || 0;
              //player.maxHp = extra1;
              //player.hp = 2;
              player.awakenSkill("ty_sp_tb"); // 技能生效
              player.discard(player.getCards("h"));
              //player.update();  // 刷新面板
              player.phaseDraw();
              if (extra1 > extra2) {
                player.init("ty_sp_hs"); //将武将替换为海兽
              } else {
                player.init("ty_sp_xp"); //将武将替换为小普
              }
              player.maxHp = extra1;
              player.hp = 2;
            },
            "_priority": 0,
          },
          "ty_sp_hs_xs": {
            group: ["ty_sp_hs_xs_damage", "ty_sp_hs_xs_gain"],
            subSkill: {
              damage: {
                trigger: {
                  source: "damageBegin1",
                },
                filter: function (event, player) {
                  var target = event.player;
                  return target && target.hp * 2 <= target.maxHp;
                },
                content: function (event, trigger, player) {
                  trigger.num++; // 增加伤害
                  trigger._ty_sp_hs_xs = true; // 给这次伤害打个标记
                },
                sub: true,
                sourceSkill: "ty_sp_hs_xs",
                "_priority": 0,
              },
              gain: {
                forced: true,
                trigger: {
                  global: "dying",
                },
                filter: function (event, player) {
                  var damage = event.getParent("damage");
                  return damage && damage._ty_sp_hs_xs;
                },
                content: function (event, trigger, player) {
                  var target = trigger.player;
                  if (target.countCards("h") > 0) {
                    player.gain(
                      trigger.player.getCards("h"),
                      trigger.player,
                      "give"
                    );
                    player.logSkill("ty_sp_hs_xs", target);
                  }
                },
                sub: true,
                sourceSkill: "ty_sp_hs_xs",
                "_priority": 0,
              },
            },
            "_priority": 0,
          },
          "ty_sp_hs_gm": {
            trigger: {
              player: "damageEnd",
            },
            filter: function (event, player) {
              return event.source && event.source !== player;
            },
            content: function () {
              var source = trigger.source;
              if (!source || !source.isAlive()) return; //来源必须存在且存活

              if (player.hp <= 1) {
                source.damage(2, player);
                player.die();
              } else {
                player.loseHp(1);
                source.damage(1, player);
              }
            },
            "_priority": 0,
          },
          "ty_sp_xp_sx": {
            locked: true,
            forced: true,
            mod: {
              cardname: function (card, player, target) {
                if (
                  get.color(card) === "red" &&
                  game.hasPlayer(function (current) {
                    return _status.currentPhase != player;
                  })
                ) {
                  return "tao";
                }
              },
            },
            "_priority": 0,
          },
          "ty_sp_xp_dy": {
            juexingji: true,
            forced: true,
            trigger: {
              player: "phaseZhunbei",
            },
            filter(event, trigger, player) {
              return (
                player.hp <= 1 && player.countCards("h", { color: "red" }) === 0
              );
            },
            async content(event, trigger, player) {
              // 1. 使用chooseControl实现二选一（必修二2.3节核心用法）
              const result = await player
                .chooseControl()
                .set("controls", ["选项一", "选项二"]) // 选项按钮
                .set("choiceList", [
                  "获得【假死】和【崩坏】", // 选项一说明
                  "获得【英姿】", // 选项二说明
                ])
                .set("prompt", "请选择一项觉醒效果")
                .forResult();

              if (result.control === "选项一") {
                player.addSkill(["ty_sp_js", "benghuai"]);
              } else if (result.control === "选项二") {
                player.addSkill("reyingzi");
              }
              player.awakenSkill("ty_sp_xp_dy"); // 标记觉醒完成
            },
            "_priority": 0,
          },
          "ty_kx_cz": {
            group: ["ty_kx_cz_damage", "ty_kx_cz_dying"],
            subSkill: {
              damage: {
                usable: 1,
                trigger: {
                  player: "damageEnd",
                },
                filter: function (event, player) {
                  return true;
                },
                content: function () {
                  let X;
                  X = player.maxHp - player.countCards("h");
                  if (X < 0) X = 0;
                  player.draw(X);
                },
                sub: true,
                sourceSkill: "ty_kx_cz",
                "_priority": 0,
              },
              dying: {
                usable: 1,
                trigger: {
                  player: "dying",
                },
                filter: function (event, player) {
                  return player.countCards("h");
                },
                content: function () {
                  let X;
                  X = player.countCards("h");
                  player.chooseToDiscard("h", X, true)
                  player.recover(1);
                },
                sub: true,
                sourceSkill: "ty_kx_cz",
                "_priority": 0,
              },
            },
            "_priority": 0,
          },
          "ty_kx_zs": {
            locked: true,
            forced: true,
            trigger: {
              player: ["gainMaxHpAfter", "loseMaxHpAfter", "phaseZhunbei"],
              global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
            },
            frequent: true,
            filter: function (event, player) {
              return player.countCards('h') > player.maxHp;
            },
            content: function () {
              const X = player.countCards('h') - player.maxHp;
              if (X > 0) {
                player.chooseToDiscard(true, X, 'h');
                player.gainMaxHp();
              }
            }
          },
          "ty_kx_xb": {
            juexingji: true,
            forced: true,
            trigger: {
              player: "phaseZhunbei",
            },
            filter: function (event, player) {
              return player.isMaxMaxHp(true);
            },
            content: function () {
              let X1 = player.maxHp;
              let X2 = player.hp;
              player.init("ty_kx_hx");
              player.maxHp = X1;
              player.hp = X2;
            }
          },
          "ty_kx_hx_tt": {
            group: ["ty_kx_hx_tt_draw", "ty_kx_hx_tt_maxhand"],
            subSkill: {
              maxhand: {
                locked: true,
                forced: true,
                mod: {
                  maxHandcard: function (player, num) {
                    num -= player.maxHp;
                    if (num < 0) num = 0;
                    return num;
                  },
                },
                sub: true,
                sourceSkill: "ty_kx_hx_tt",
                "_priority": 0,
              },
              draw: {
                locked: true,
                forced: true,
                trigger: {
                  player: "phaseDrawBegin2",
                },
                frequent: true,
                filter: function (event, player) {
                  return !event.Fixed;
                },
                content() {
                  trigger.num += player.maxHp;
                },
                sub: true,
                sourceSkill: "ty_kx_hx_tt",
                "_priority": 0,
              },
            },

          },
          "ty_kx_hx_xr": {
            group: ["ty_kx_hx_xr_disequip", "ty_kx_hx_xr_changequip", "ty_kx_hx_xr_sha"],
            subSkill: {
              changequip: {
                locked: true,
                forced: true,
                mod: {
                  cardname: function (card, player, target) {
                    if (get.subtype(card, false) == 'equip1'
                      || get.subtype(card, false) == 'equip2'
                      || get.subtype(card, false) == 'equip3'
                      || get.subtype(card, false) == 'equip4'
                      || get.subtype(card, false) == 'equip5') return 'tao';
                  },
                }
              },
              disequip: {
                locked: true,
                forced: true,
                trigger: {
                  global: "phaseZhunbei"
                },
                filter: function () {
                  return true;
                },
                content: function () {
                  player.disableEquip(1);
                  player.disableEquip(2);
                  player.disableEquip(3);
                  player.disableEquip(4);
                  player.disableEquip(5);
                  player.removeSkill("ty_kx_hx_xr_disequip")
                }
              },
              sha: {
                locked: true,
                forced: true,
                trigger: {
                  player: "recoverEnd"
                },
                filter: function () {
                  return true;
                },
                content: function () {
                  player.addMark("ty_kx_hx_xr_sha_mark", 1);
                  player.addTempSkill("ty_kx_hx_xr_sha_extra", "phaseJieshuEnd");
                }
              },
              "sha_extra": {//目前没效果
                mod: {
                  cardUsable: function (card, player, num) {
                    if (get.name(card) == "sha") return num + player.countMark("ty_kx_hx_xr_sha_mark");
                  }
                },
                onremove: function (player) {
                  player.clearMark("ty_kx_hx_xr_sha_mark");
                }
              }
            },

          },
        },
        translate: {
          "ty_binsi": "2伤",
          "ty_mopai": "5牌",
          "ty_wym_qt": "祈天",
          "ty_wym_qt_info": "锁定技。你受到的雷电伤害至多为1点。",
          "ty_wym_lx": "落霄",
          "ty_wym_lx_info": "出牌阶段限一次，你可以令一名角色进行不可被响应的【闪电】判定并令其获得判定牌，若判定失败则重复此判定流程（最多3次）。",
          "ty_wym_th": "霆华",
          "ty_wym_th_info": "当你使用【杀】造成伤害时，你可以令此伤害值+X。若你使用的是【雷杀】，目标角色须弃置X张♠2-9的牌，否则此【杀】不可被【闪】响应（X为目标角色的手牌数减去其体力值且至少为1）。",
          "ty_wcy_yh": "吟火",
          "ty_wcy_yh_info": "当场上有非此技能造成的火焰伤害生效后，你可以分配1点火焰伤害。当其他角色的火焰伤害牌因弃置进入弃牌堆后，你可以获得此牌。",
          "ty_wcy_yz": "睚眦",
          "ty_wcy_yz_info": "当你受到伤害后，你可以摸一张牌，展示所有手牌并对伤害来源使用一张伤害牌（无距离次数限制）。若其中没有伤害牌，重复此流程（最多3次）。",
          "ty_sp_js": "假死",
          "ty_sp_js_info": "当有角色进入濒死时，你可以令其将体力回复至1点，然后你扣除1点体力上限，其无法使用和打出牌且免疫任何伤害，直到其回合开始时。",
          "ty_sp_fh": "分化",
          "ty_sp_fh_info": "锁定技。当有角色体力上限变化时，你的手牌上限+1；当有角色进入濒死时，你于摸牌阶段摸牌数+1（最多不超过5）。",
          "ty_sp_tb": "蜕变",
          "ty_sp_tb_info": "觉醒技。准备阶段，若你的体力上限为1，你弃置所有手牌，然后将体力上限至调整为手牌上限并将体力调整至2点。随后立即执行一个摸牌阶段。然后若你的体力上限大于手牌数，你将武将牌替换至“山普-海兽”，否则你将武将牌替换至“小普”。",
          "ty_sp_hs_xs": "凶噬",
          "ty_sp_hs_xs_info": "当你造成伤害时，若其体力值不大于其体力上限的一半，你可以令此伤害+1。然后若其因此进入濒死状态，你获得其所有手牌。",
          "ty_sp_hs_gm": "共役",
          "ty_sp_hs_gm_info": "当你受到其他角色造成的伤害后，你可以失去1点体力，对伤害来源造成1点伤害。若你因此进入濒死状态，此伤害+1，然后你立即死亡。",
          "ty_sp_xp_sx": "宿心",
          "ty_sp_xp_sx_info": "锁定技。你的回合外，你的红色手牌视为【桃】。",
          "ty_sp_xp_dy": "夺忆",
          "ty_sp_xp_dy_info": "觉醒技。准备阶段，若你的体力值为1，且没有红色手牌。你选择一项：1.获得【假死】和【崩坏】；2.获得【英姿】。",
          "ty_kx_cz": "残肢",
          "ty_kx_cz_info": "每回合每项各限一次。当你受到伤害后，你可以将手牌摸至体力上限；当你进入濒死时，你可以弃置所有手牌，然后回复1点体力。",
          "ty_kx_zs": "增生",
          "ty_kx_zs_info": "锁定技。当你手牌数大于体力上限时，你将手牌数调整至体力上限，然后增加1点体力上限。",
          "ty_kx_xb": "星变",
          "ty_kx_xb_info": "觉醒技。准备阶段，若你体力上限为全场唯一最多，你将武将牌替换至“卡西-海星”。",
          "ty_kx_hx_tt": "吞天",
          "ty_kx_hx_tt_info": "锁定技。你于摸牌阶段额外摸X张牌；你的手牌上限-X（X为你的体力上限）。",
          "ty_kx_hx_xr": "息肉",
          "ty_kx_hx_xr_info": "锁定技。你废除所有装备栏，你的装备牌视为【桃】；每当你回复体力后，你本回合使用【杀】次数+1。",
        },
      },
      intro: "",
      author: "Vesir",
      diskURL: "",
      forumURL: "",
      version: "1.0",
    }, files: { "character": ["ty_kx.jpg", "ty_kx_hx.jpg", "ty_sp.jpg", "ty_wcy.jpg", "ty_wym.jpg", "ty_sp_xp.jpg", "ty_sp_hs.jpg"], "card": [], "skill": [], "audio": [] }
  }
})