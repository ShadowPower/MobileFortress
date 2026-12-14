'use strict';
// All coordinates in the simulation use a 600-unit wide world. Y is relative to the road.
const Fortress = (() => {
  const elements = [
    ['烈焰', '#ff7351', '灼烧'],
    ['寒霜', '#57eaff', '减速'],
    ['雷电', '#ffdf51', '跳电'],
    ['强酸', '#a4f762', '易伤'],
    ['虚空', '#ce91ff', '牵引'],
  ];
  const mixtures = {
    '01': ['融爆', '范围爆炸'],
    '02': ['超载', '连锁电弧'],
    '03': ['燃蚀', '群体灼烧'],
    '04': ['坍缩', '聚拢爆炸'],
    12: ['碎冰', '重击定身'],
    13: ['霜蚀', '群体易伤'],
    14: ['零域', '范围冻结'],
    23: ['感电', '电弧易伤'],
    24: ['雷暴', '大范围雷击'],
    34: ['湮灭', '生命伤害与溅射'],
  };
  // Name, base damage, area radius, special behavior
  const shells = [
    ['连珠弹', 9, 0, '双击'],
    ['穿刺弹', 15, 0, '贯穿'],
    ['爆裂弹', 40, 38, '爆炸'],
    ['震地弹', 32, 45, '击退'],
    ['霰星弹', 14, 0, '散射'],
    ['冰晶弹', 23, 29, '减速'],
    ['追光弹', 21, 0, '多重'],
    ['流火弹', 35, 34, '灼烧'],
    ['光矛弹', 59, 0, '贯穿'],
    ['破甲弹', 78, 0, '易伤'],
  ];
  // Name, price, cadence in seconds, color, purpose
  const parts = {
    salvage: ['回收机', 65, 4.5, '#ffb958', '每轮回收 3 个零件'],
    well: ['凝晶井', 55, 0.92, '#4fe7dc', '双通道分别提取元素'],
    press: ['弹药厂', 60, 0.52, '#ffb04c', '优先补充最先用完的弹药'],
    medic: ['维修站', 100, 4, '#7af5ae', '每轮恢复 6 点装甲'],
    boost: ['增幅器', 85, 0, '#ff95dd', '四邻设施效率 +30%'],
    rapid: ['速射塔', 65, 0.55, '#69e0fa', '高频挂元素'],
    cannon: ['重炮塔', 80, 1.38, '#ff9164', '范围压制'],
    fan: ['散射塔', 85, 1.05, '#ffbd54', '近群散射'],
    missile: ['飞弹塔', 100, 1.32, '#e894ff', '追踪多目标'],
    rail: ['轨道塔', 115, 1.65, '#81aaff', '远距离强击'],
  };
  const kinds = Object.keys(parts),
    guns = kinds.slice(5);
  // Field guide, name, health, speed, attack, reach, size and behavior
  const enemies = {
    blob: ['布丁团', 57, 23, 9, 0, 1, '成群弹跳'],
    bun: ['跳跳兔', 48, 37, 11, 0, 1, '疾走潮加速冲锋'],
    wing: ['棉花蝠', 62, 27, 10, 92, 1, '远程攻击，夜翼潮射程提高'],
    cap: ['蘑菇仔', 110, 18, 14, 0, 1, '护盾潮减伤，反应或星落可破盾'],
    sprout: ['花铃精', 65, 21, 8, 60, 1, '每 3 秒治疗附近魔物'],
    fox: ['焰尾狐', 72, 29, 15, 0, 1, '半血后突进一次'],
    ghost: ['云朵灵', 49, 25, 9, 79, 1, '闪烁前进，免疫寒霜减速'],
    snail: ['宝石蜗牛', 134, 16, 18, 0, 1, '自带可击碎护盾，抵抗击退'],
    bee: ['蜜糖蜂', 45, 41, 8, 45, 1, '飞行，连续快速射击'],
    cub: ['棕糖熊', 124, 24, 17, 0, 1, '攻城重击，免疫定身'],
    jelly: ['星水母', 77, 23, 12, 104, 1, '命中时损耗过载能量'],
    wyrm: ['小翡翠龙', 98, 30, 14, 68, 1, '附近友军移速提高'],
    lamb: ['泡泡羊', 88, 22, 11, 46, 1, '每 3 秒给身边两只魔物施加护盾'],
    mail: ['星邮狸', 62, 36, 14, 0, 1, '入场后突进，击破可回复半颗星落'],
    crown: ['布丁大王', 3400, 21, 22, 0, 2, '果冻冲击　重击车体'],
    queen: ['月兔女王', 7800, 23, 25, 36, 2, '月步　率队向前跳跃'],
    monarch: ['星菇领主', 16700, 23, 28, 55, 2, '孢子云　群体治疗'],
    specter: ['幽灯公爵', 28200, 24, 30, 68, 2, '幽光　消耗过载能量'],
    titan: ['蜜罐巨熊', 47000, 21, 32, 0, 2, '巨掌　短暂干扰生产'],
    dragon: ['天穹龙王', 68000, 25, 36, 70, 2, '龙鳞　伤害与群体护盾'],
  };
  const areas = ['风铃草原', '琥珀山谷', '浮光花海', '幽蓝群岛', '枫糖林地', '天穹之巅'];
  const levels = [
    ['果冻游行', 'blob blob bun', '试试冰火融爆'],
    ['蘑菇小径', 'cap blob bun', '蘑菇仔皮厚，试试重炮'],
    ['棉花来信', 'wing wing bun blob', '点击集火金色血条的魔物'],
    ['王冠试炼', 'cap bun blob wing', 'crown'],
    ['奔跑吧兔子', 'bun bun fox blob', '疾走潮　减速拦截兔群'],
    ['琉璃盾阵', 'cap cap blob fox', '护盾潮　用星落或反应破盾'],
    ['风中花铃', 'wing sprout wing bun mail', '夜翼潮　集火花铃精，击破星邮狸回星'],
    ['月光奔袭', 'fox bun sprout cap', 'queen'],
    ['蜂蜜陷阱', 'bee bee bun cap', '疾走潮　用范围弹清理蜂群'],
    ['宝石花园', 'snail cap bee sprout lamb', '护盾潮　优先击破会加盾的泡泡羊'],
    ['狐火之舞', 'fox wing fox sprout', '夜翼潮　小心焰尾狐半血突进'],
    ['盛放之时', 'bee snail sprout fox', 'monarch'],
    ['云中捉迷藏', 'ghost ghost bun wing mail', '疾走潮　云朵灵不怕减速'],
    ['星潮涌动', 'jelly cap snail ghost lamb', '护盾潮　水母会消耗过载能量'],
    ['午夜合唱', 'wing bee jelly sprout', '夜翼潮　留心远程魔物'],
    ['百鬼夜行', 'ghost jelly bun fox', 'specter'],
    ['偷蜜小队', 'cub bee bun fox', '疾走潮　棕糖熊无法定身'],
    ['甜心堡垒', 'cub cap snail sprout lamb', '护盾潮　用强酸打穿重甲'],
    ['翡翠旋风', 'wyrm wing bee cub', '夜翼潮　优先消灭加速光环'],
    ['蜂巢守卫', 'cub sprout bee snail', 'titan'],
    ['逆风飞行', 'wyrm bun fox ghost mail', '疾走潮　防备飞龙加速突袭'],
    ['云海重围', 'jelly snail cap wyrm lamb', '护盾潮　留一发星落救场'],
    ['星河漫游', 'wing sprout bee jelly ghost', '夜翼潮　多路远程齐射'],
    ['最后的天空', 'wyrm snail ghost cub sprout bee', 'dragon'],
  ];
  const finalWave = levels.length;
  function level(g) {
    return levels[(g.wave - 1) % finalWave];
  }
  const perks = {
    guard: ['偏转装甲', '受到的伤害降低 12%', 'shield'],
    hunter: ['猎星者', '对精英和首领伤害 +35%', 'star'],
    spark: ['电容阵列', '每次反应额外充能 2%', 'power'],
    recycle: ['余热回收', '25% 概率不消耗弹药与元素', 'gear'],
    core: ['应急冷却', '星落命中定身时间 +0.6 秒', 'gem'],
    echo: ['反应扩散', '范围反应半径 +22%', 'fire'],
    execute: ['终结协议', '秒杀低于 12% 生命的普通魔物', 'double'],
    lucky: ['幸运扳手', '暴击率 +15%，造成双倍伤害', 'star'],
    wide: ['加长底盘', '前后舱各增加一列', 'grid'],
    deep: ['拓宽甲板', '增加一整行甲板', 'grid'],
    force: ['星辉膛线', '全体炮塔伤害 +25%', 'power'],
    haste: ['高速齿轮', '全体射速 +22%', 'speed'],
    prod: ['双班工坊', '后舱生产效率 +40%', 'gear'],
    mix: ['元素共鸣', '反应伤害 +50%', 'gem'],
    armor: ['合金装甲', '装甲上限 +100，回复 140', 'shield'],
    cash: ['宝藏猎人', '立刻获得 160 零件', 'coin'],
    meteor: ['流星雨', '星落伤害 +60%，充能加快', 'star'],
    nova: ['糖果爆破', '击败魔物时产生连环爆炸', 'fire'],
    twin: ['幻影弹仓', '25% 概率额外发射一弹', 'double'],
    drain: ['再生核心', '每击败 5 只魔物修复 6 装甲', 'heart'],
    reserve: ['满仓增压', '开火前同种弹至少 12 枚时，直击伤害 +30%', 'gear'],
    frost: ['极光折射', '命中减速或定身目标时，直击伤害 +25%', 'gem'],
    encore: ['双子流星', '星落在原地追加一次半伤爆发，可破盾', 'star'],
    surge: ['沸腾引擎', '过载中每击破一只延长 0.15 秒，最多延长 2 秒', 'power'],
    conduit: ['引雷针', '每次破盾向附近 3 只魔物放电，返还 8% 过载', 'double'],
    flare: ['灼热印记', '灼烧每跳追加目标上限 1% 伤害，首领减半', 'fire'],
  };
  const relics = ['reserve', 'frost', 'encore', 'surge', 'conduit', 'flare'];
  const kits = [
    ['冰火号', 1, 0, '融爆', '减速聚怪，范围爆炸'],
    ['极光号', 1, 2, '碎冰', '连锁跳电，定身重击'],
    ['星蚀号', 3, 4, '湮灭', '虚空牵引，削弱强敌'],
  ];
  const routes = {
    sprint: ['顺风道', '魔物进入射程后移速 +25%'],
    prism: ['水晶洞', '每组的领头魔物带护盾'],
    swarm: ['蜂巢道', '每组额外出现一只蜜糖蜂'],
    storm: ['磁暴区', '弹药厂和凝晶井效率降低 25%'],
    thorns: ['荆棘谷', '魔物攻击伤害 +35%'],
  };
  function routeOffer(g) {
    if (g.wave % 4) return '';
    const ids = Object.keys(routes);
    // Each block of five junctions offers every detour exactly once.
    const index = g.wave / 4 - 1;
    const rng = stream({ seed: g.seed, wave: Math.floor(index / ids.length) + 1 }, 0xabc);
    for (let i = ids.length - 1; i; i--) {
      const j = Math.floor(rng() * (i + 1));
      [ids[i], ids[j]] = [ids[j], ids[i]];
    }
    return ids[index % ids.length];
  }
  function report() {
    return {
      direct: 0,
      reaction: 0,
      stars: 0,
      extra: 0,
      shots: 0,
      bare: 0,
      idle: 0,
      breaks: 0,
      combos: {},
      bursts: 0,
    };
  }
  function restore(g) {
    g.seed ??= 0;
    g.kit ??= 0;
    g.rng ??= (g.seed + 7382) >>> 0;
    g.lastCharge ??= -1;
    g.pressure ??= 0;
    g.flank ??= false;
    g.flankAt ??= null;
    g.damageTaken ??= 0;
    g.route ??= '';
    g.medals ??= 0;
    g.paidRoll ??= true;
    g.log ??= report();
    g.history ??= [];
    g.served ??= Array(shells.length).fill(-1);
    g.extended ??= 0;
    for (const key of Object.keys(perks)) g.buff[key] ??= 0;
    for (const u of g.units) {
      u.priority ??= 0;
      delete u.mode;
    }
    for (const f of g.foes) {
      f.ability ??= 2.7;
      if (f.elite) f.size = 1;
    }
    if (g.phase === 'win' && g.wave < finalWave) g.phase = 'reward';
    return g;
  }
  function roll(g) {
    g.rng = (Math.imul(1664525, g.rng) + 1013904223) >>> 0;
    return g.rng / 4294967296;
  }
  function vector(x, y) {
    return { x, y };
  }
  function board(g) {
    const w = { 6: 39, 8: 34, 10: 28, 12: 24 }[g.cols],
      h = { 3: 27, 4: 24, 5: 21, 6: 19 }[g.rows];
    return { w, h, left: 10, right: 10 + w * g.cols + g.rows * 5 + 9 };
  }
  function pos(g, c, r) {
    const b = board(g);
    return vector(b.left + (g.rows - r - 1) * 5 + (c + 0.5) * b.w, -38 - (g.rows - r - 0.5) * b.h);
  }
  function lane(g, r) {
    return -5 - (g.rows - 1 - r) * board(g).h;
  }
  function slot(g, c, r) {
    return g.units.find((u) => u.c === c && u.r === r);
  }
  function isGun(u) {
    return guns.includes(u.kind);
  }
  function near(g, u) {
    return g.units.filter((v) => Math.abs(v.c - u.c) + Math.abs(v.r - u.r) === 1);
  }
  function bonus(g, u) {
    return near(g, u).reduce(
      (n, v) => n + (v.kind === 'boost' ? 0.3 * v.lv : isGun(u) && ['press', 'well'].includes(v.kind) ? 0.15 : 0),
      0
    );
  }
  function period(g, u) {
    return (
      parts[u.kind][2] /
      (1 + bonus(g, u)) /
      (isGun(u)
        ? (1 + g.buff.haste * 0.22 + 0.13 * (u.lv - 1)) * (g.burst > 0 ? 1.65 : 1)
        : (1 + 0.4 * g.buff.prod + 0.48 * (u.lv - 1)) *
          (g.route === 'storm' && ['well', 'press'].includes(u.kind) ? 0.75 : 1) *
          (['salvage', 'medic'].includes(u.kind)
            ? 1 / (1 + 0.33 * g.units.filter((v) => v.kind === u.kind && v !== u).length)
            : 1))
    );
  }
  function create(kind, c, r, el = 0) {
    return {
      c,
      r,
      kind,
      lv: 1,
      priority: 0,
      el,
      pair: [0, 1],
      ammo: guns.indexOf(kind) * 2,
      cd: 0,
      kick: 0,
      spent: parts[kind][1],
      cycle: 0,
    };
  }
  function start(seed = Math.floor(Math.random() * 4294967296), kit = 0, hard = false) {
    const [, a, b] = kits[kit];
    const well = create('well', 2, 0);
    well.pair = [b, a];
    return restore({
      seed,
      kit,
      hard,
      lastCharge: -1,
      pressure: 0,
      damageTaken: 0,
      wave: 1,
      phase: 'drive',
      drive: 7,
      cols: 6,
      rows: 3,
      travel: 0,
      clock: 0,
      units: [
        create('salvage', 0, 1),
        create('press', 2, 1),
        well,
        create('rapid', 3, 1, a),
        create('cannon', 4, 1, b),
      ],
      hp: 400,
      max: 400,
      cash: 120,
      ammo: [12, 0, 9, 0, 0, 0, 0, 0, 0, 0],
      ess: elements.map((_, i) => (i === a || i === b ? 10 : 0)),
      foes: [],
      shots: [],
      queue: [],
      seq: 0,
      elapsed: 0,
      cleared: 0,
      total: 0,
      combo: 0,
      best: 0,
      comboTime: 0,
      focus: 0,
      charge: 0,
      burst: 0,
      stars: 2,
      kills: 0,
      react: 0,
      buff: Object.fromEntries(Object.keys(perks).map((k) => [k, 0])),
      events: [],
      choices: [],
      reroll: 1,
      repair: 0,
    });
  }
  function valid(g, c, r, kind) {
    return (
      parts[kind] &&
      Number.isInteger(c) &&
      Number.isInteger(r) &&
      r >= 0 &&
      c >= 0 &&
      r < g.rows &&
      c < g.cols &&
      c >= g.cols / 2 === guns.includes(kind)
    );
  }
  function expansion(g, key) {
    if (key === 'wide' && g.cols < 12) return 110 + 45 * (g.cols - 6);
    if (key === 'deep' && g.rows < 6) return 105 + 90 * (g.rows - 3);
    return Infinity;
  }
  function extend(g, key, free = false) {
    const price = expansion(g, key);
    if (!Number.isFinite(price) || (!free && g.cash < price)) return false;
    if (!free) g.cash -= price;
    const old = board(g).right;
    if (key === 'wide') {
      g.cols += 2;
      for (const u of g.units) u.c++;
    } else g.rows++;
    for (const f of g.foes) {
      f.x += Math.max(0, board(g).right - old) * Math.max(0, (600 - f.x) / (600 - old));
      f.y = lane(g, f.row) - (['wing', 'bee', 'jelly', 'wyrm', 'ghost'].includes(f.kind) ? 22 : 0);
    }
    return true;
  }
  function defaultElement(g, kind) {
    const preferred = [1, 0, 2, 3, 4][guns.indexOf(kind)];
    if (preferred === undefined) return 0;
    const { rates } = supplyRates(g);
    if (rates[preferred].made > 0) return preferred;
    const options = rates.map(({ made, use }, el) => ({ el, made, net: made - use })).filter((v) => v.made > 0);
    return options.sort((a, b) => b.net - a.net)[0]?.el ?? preferred;
  }
  // Shop, drag previews and placement need the same loadout, including both well channels.
  function prepareUnit(g, c, r, kind) {
    const u = create(kind, c, r, defaultElement(g, kind));
    if (kind === 'well') {
      const { rates } = supplyRates(g);
      const order = rates
        .map(({ made, use }, el) => ({ el, use, missing: use - made }))
        .filter((v) => v.use > 0)
        .sort((a, b) => b.missing - a.missing);
      u.pair = [order[0]?.el ?? 0, order[1]?.el ?? 1];
    }
    return u;
  }
  function build(g, c, r, kind) {
    if (!valid(g, c, r, kind) || slot(g, c, r) || g.cash < parts[kind][1]) return false;
    const u = prepareUnit(g, c, r, kind);
    u.cd = period(g, u);
    g.cash -= u.spent;
    g.units.push(u);
    return true;
  }
  function move(g, u, c, r) {
    if (!g.units.includes(u) || !valid(g, c, r, u.kind)) return false;
    const other = slot(g, c, r);
    if (other) Object.assign(other, { c: u.c, r: u.r });
    Object.assign(u, { c, r });
    return true;
  }
  function cost(u) {
    return Math.round(parts[u.kind][1] * 0.7 * u.lv);
  }
  function upgrade(g, u) {
    if (!g.units.includes(u) || u.lv >= 4 || g.cash < cost(u)) return false;
    g.cash -= cost(u);
    u.spent += cost(u);
    u.lv++;
    return true;
  }
  function sell(g, u) {
    if (!g.units.includes(u)) return;
    g.cash += Math.floor(0.8 * u.spent);
    g.units.splice(g.units.indexOf(u), 1);
  }
  function repair(g) {
    if (g.cash < 35 || g.hp >= g.max || g.repair > 0) return false;
    g.cash -= 35;
    g.repair = 8;
    g.hp = Math.min(g.max, g.hp + 75);
    return true;
  }
  function event(g, type, data = {}) {
    g.events.push({ type, ...data });
  }
  // Encounter and draft streams are independent of shot counts and rendering.
  function stream(g, offset) {
    let state = ((g.seed || 0) ^ Math.imul(g.wave, 0x9e3779b1) ^ offset) >>> 0;
    // Mix the high bits too, so adjacent seeds don't always draw the same first card.
    state = Math.imul(state ^ (state >>> 16), 0x7feb352d);
    state = Math.imul(state ^ (state >>> 15), 0x846ca68b);
    state ^= state >>> 16;
    return () => ((state = (Math.imul(1664525, state) + 1013904223) | 0) >>> 0) / 4294967296;
  }
  function offer(g, again = false) {
    const limits = { guard: 3, spark: 3, recycle: 3, core: 2, execute: 1, lucky: 4, echo: 2 };
    const list = Object.keys(perks).filter(
      (k) =>
        !(
          relics.includes(k) ||
          g.buff[k] >= limits[k] ||
          (k === 'deep' && g.rows >= 6) ||
          (k === 'wide' && g.cols >= 12) ||
          (k === 'twin' && g.buff.twin >= 3) ||
          (k === 'nova' && g.buff.nova >= 2)
        )
    );
    const cards = [],
      rng = stream(g, again ? (g.paidRoll ? 0xbeef : 0x571a) : 0x1337),
      choose = (list) => list[Math.floor(rng() * list.length)];
    const rare = relics.filter((k) => !g.buff[k] && (!again || !g.choices.includes(k)));
    if (g.wave % 4 === 0 && rare.length) cards.push(choose(rare));
    if (!again && [2, 7, 14].includes(g.wave) && g.cols < 12) cards.push('wide');
    if (!again && [4, 10, 17].includes(g.wave) && g.rows < 6) cards.push('deep');
    while (cards.length < 3)
      cards.push(choose(list.filter((k) => !cards.includes(k) && (!again || !g.choices.includes(k)))));
    g.choices = cards;
  }
  function reroll(g) {
    if (g.phase !== 'reward') return false;
    if (g.reroll) g.reroll--;
    else if (g.paidRoll && g.cash >= 65) {
      g.cash -= 65;
      g.paidRoll = false;
    } else return false;
    offer(g, true);
    return true;
  }
  function reward(g, key, detour = false) {
    if (g.phase !== 'reward' || !g.choices.includes(key)) return;
    g.buff[key]++;
    if (key === 'wide' || key === 'deep') extend(g, key, true);
    if (key === 'armor') {
      g.max += 100;
      g.hp = Math.min(g.max, g.hp + 140);
    }
    if (key === 'cash') g.cash += 160;
    if (g.wave % 4 === 0) g.route = detour ? routeOffer(g) : '';
    g.detour = false;
    g.wave++;
    g.drive = 8;
    g.phase = 'drive';
    g.choices = [];
    g.reroll = 1;
    g.paidRoll = true;
    g.repair = 0;
    g.combo = 0;
  }
  const flankLead = 2;
  const pairGap = 1.25;
  const flankPairs = (wave) => (wave >= 13 ? 2 : 1);
  function flankWarning(g) {
    if (g.phase !== 'battle' || g.flankAt == null) return false;
    const lastPair = g.flankAt + (flankPairs(g.wave) - 1) * pairGap;
    return g.elapsed >= g.flankAt - flankLead && g.elapsed < lastPair + 0.5;
  }
  function fight(g) {
    if (g.phase !== 'drive') return;
    g.phase = 'battle';
    g.elapsed = 0;
    g.drive = 0;
    g.cleared = 0;
    g.damageTaken = 0;
    g.log = report();
    g.rescued = false;
    const rng = stream(g, 0xcafe),
      wave = g.wave,
      idx = Math.min(24, wave);
    const n = Math.min(66, 7 + idx * 2 + Math.min(7, Math.max(0, wave - 3))),
      pool = level(g)[1].split(' ');
    const width = wave > 16 ? 6 : wave > 8 ? 5 : 4;
    // Reuse ordinary enemies and their random draws. On boss waves leave the first cast clear.
    const flankStart = Math.floor(n * (wave % 4 ? 0.32 : 0.68));
    g.flankAt = null;
    let flankCount = 0;
    for (let i = 0; i < n; i++) {
      const boss = wave % 4 === 0 && i === Math.floor(n * 0.42);
      const elite =
        wave >= 3 &&
        !boss &&
        (i === (wave % 4 ? Math.floor(n * 0.56) : n - 4) || (g.hard && wave >= 5 && i === width));
      const kind = boss ? level(g)[2] : elite || i === 0 ? pool[0] : pool[Math.floor(rng() * pool.length)];
      const row = boss || i === 0 ? 1 : Math.floor(rng() * g.rows);
      const flank = g.flank && !boss && !elite && i >= flankStart && flankCount < 2 * flankPairs(wave);
      let at = Math.floor(i / width) * (wave > 3 ? 2.42 : 2.75) + ((i % width) * 1.76) / width;
      if (flank) {
        g.flankAt ??= at;
        at = g.flankAt + Math.floor(flankCount / 2) * pairGap;
      }
      g.queue.push({
        at,
        kind,
        row: flank ? (flankCount % 2 ? g.rows - 1 : 0) : row,
        elite,
        flank,
        guarded: flank || (g.route === 'prism' && i % width === 0),
      });
      if (flank) flankCount++;
      if (g.route === 'swarm' && i % width === 0)
        g.queue.push({ at: at + 0.14, kind: 'bee', row: (row + 1) % g.rows });
    }
    if (g.flank) g.queue.sort((a, b) => a.at - b.at);
    g.total = g.queue.length;
    event(g, 'wave');
  }
  function spawn(g, { kind, row, elite = false, guarded = false, flank = false }) {
    const [, hp, speed, dmg, range, size] = enemies[kind],
      boss = size >= 2,
      w = Math.min(23, g.wave - 1);
    const scale =
      w < 12 ? 1.45 + 0.32 * w + 0.12 * w * w + 0.018 * w * w * w : 46 + 7 * (w - 11) + 0.38 * (w - 11) ** 2;
    const pacing = { 11: 0.8, 12: 0.9, 18: 0.94, 19: 0.79, 21: 0.86, 24: 0.91 }[g.wave] || 1;
    const max = Math.round(
      hp *
        (flank ? 1.2 : 1) *
        pacing *
        (boss ? 1 : scale) *
        (elite ? 2.95 : 1) *
        (g.route ? 1.18 : 1) *
        (g.hard ? 1.12 + w * w * 0.0012 : 1) *
        (1 + g.pressure / 100) *
        Math.pow(1.075, Math.max(0, g.wave - finalWave))
    );
    // The deck may have gained a row since the wave was scheduled.
    if (flank && row > 0) row = g.rows - 1;
    const y = lane(g, row) - (['wing', 'bee', 'jelly', 'wyrm', 'ghost'].includes(kind) ? 22 : 0);
    const shield = guarded || kind === 'snail' || (g.wave >= 5 && g.wave % 4 === 2 && kind === 'cap');
    const rush = flank || (g.wave >= 5 && g.wave % 4 === 1 && kind === 'bun');
    const sniper = g.wave >= 5 && g.wave % 4 === 3 && kind === 'wing';
    g.foes.push({
      id: ++g.seq,
      kind,
      elite,
      shield,
      rush,
      flank,
      sniper,
      x: 613,
      y,
      row,
      hp: max,
      max,
      boss,
      size,
      speed: (flank ? Math.max(speed, 40) : speed) * (1 + Math.min(0.46, w * 0.033)),
      power: dmg * (1 + w * 0.027) * (elite ? 1.5 : 1) * (g.route === 'thorns' ? 1.35 : 1),
      range: sniper ? Math.min(132, 430 - board(g).right) : Math.min(range, 430 - board(g).right),
      el: -1,
      linger: 0,
      fire: 0,
      slow: 0,
      weak: 0,
      ice: 0,
      cast: 0,
      spell: boss && g.wave >= 8 ? 2.5 : 3.45,
      ability: 2.7,
      atk: flank ? 0.42 : 0.6,
      flash: 0,
      bump: 0,
      t: roll(g) * 5,
    });
    if (boss || elite) event(g, boss ? 'boss' : 'elite', { kind });
  }
  function hitCar(g, f, spell) {
    const power = f.power * (spell ? 2.55 : 1);
    if (spell) {
      if (f.kind === 'queen') for (const n of g.foes) n.x = Math.max(board(g).right + 18, n.x - 42);
      if (f.kind === 'monarch') for (const n of g.foes) if (n.hp > 0) n.hp = Math.min(n.max, n.hp + n.max * 0.15);
      if (f.kind === 'specter') g.charge = Math.max(0, g.charge - 35);
      if (f.kind === 'titan') for (const u of g.units) if (!isGun(u)) u.cd += 2;
      if (f.kind === 'dragon') for (const n of g.foes) n.shield = true;
    }
    if (f.kind === 'jelly') g.charge = Math.max(0, g.charge - 4);
    const hit = Math.max(1, Math.round(power * (1 - 0.12 * g.buff.guard)));
    g.hp = Math.max(0, g.hp - hit);
    g.damageTaken += hit;
    event(g, 'hurt', { x: f.x, y: f.y - 12, tx: board(g).right, ty: lane(g, f.row) - 14 });
    if (!g.hp) {
      g.phase = 'loss';
      event(g, 'loss');
    } else if (!g.rescued && g.hp < g.max * 0.3) {
      g.rescued = true;
      g.stars = 2;
      g.charge = 100;
      event(g, 'rescue');
    }
  }
  function demand(g) {
    // Estimate reserve time at normal fire rate, ignoring free burst shots.
    const rates = Array(shells.length).fill(0);
    for (const u of g.units)
      if (isGun(u)) rates[u.ammo] += (1 - g.buff.recycle * 0.25) / period(g, u) / (g.burst > 0 ? 1.65 : 1);
    return rates
      .map((rate, i) => ({ i, rate, seconds: g.ammo[i] / rate }))
      .filter((v) => v.rate > 0)
      .sort(
        (a, b) => a.seconds - b.seconds || (a.seconds === 0 && g.served[a.i] - g.served[b.i]) || b.rate - a.rate
      );
  }
  function supplyRates(g) {
    const rates = elements.map(() => ({ made: 0, use: 0 }));
    let made = 0,
      use = 0;
    for (const u of g.units) {
      if (u.kind === 'well') for (const i of u.pair) rates[i].made += 1 / period(g, u);
      if (u.kind === 'press') made += 1 / period(g, u);
      if (isGun(u)) {
        const rate = (1 - g.buff.recycle * 0.25) / period(g, u) / (g.burst > 0 ? 1.65 : 1);
        rates[u.el].use += rate;
        use += rate;
      }
    }
    return { rates, made, use };
  }
  function supply(g, u) {
    u.cycle++;
    if (u.kind === 'well') for (const el of u.pair) g.ess[el] = Math.min(60, g.ess[el] + 1);
    if (u.kind === 'salvage') g.cash += 3;
    if (u.kind === 'medic') g.hp = Math.min(g.max, g.hp + 6);
    if (u.kind === 'press') {
      const next = demand(g).find((v) => g.ammo[v.i] < 60);
      if (!next) return false;
      g.ammo[next.i]++;
      g.served[next.i] = g.clock;
    }
    u.kick = 0.17;
  }
  const dist = (a, b) => Math.hypot(a.x - b.x, (a.y - b.y) * 0.7);
  const around = (g, p, r) => g.foes.filter((f) => f.hp > 0 && dist(p, f) <= r);
  function damage(g, f, d, col = '#fff6d3', source = 'extra', crit = false) {
    if (f.hp <= 0) return;
    const pierced = f.shield && (source === 'reaction' || source === 'stars');
    if (pierced) {
      f.shield = false;
      event(g, 'shatter', { x: f.x, y: f.y - 18 });
    }
    const num = Math.max(1, Math.round(d * (f.weak > 0 ? 1.3 : 1) * (f.shield ? 0.36 : 1)));
    const before = f.hp;
    f.hp -= num;
    f.flash = 0.085;
    if (!f.boss && !f.elite && g.buff.execute && f.hp < f.max * 0.12) f.hp = 0;
    g.log[source] += before - Math.max(0, f.hp);
    event(g, 'hit', { id: f.id, x: f.x, y: f.y - 19 * f.size, col, num, crit });
    const survived = f.hp > 0;
    if (pierced && g.buff.conduit) {
      g.charge = Math.min(100, g.charge + 8);
      zap(g, f, 3, 45 + g.wave * 12, false);
    }
    if (survived) return;
    g.kills++;
    if (f.kind === 'mail') {
      g.stars = Math.min(2, g.stars + 0.5);
      event(g, 'parcel', { x: f.x, y: f.y - 25 });
    }
    if (g.burst && g.buff.surge && g.extended < 2) {
      const add = Math.min(0.15, 2 - g.extended);
      g.extended += add;
      g.burst += add;
    }
    g.cleared++;
    g.cash += f.boss ? 40 : f.elite ? 15 : 2;
    g.combo++;
    g.comboTime = 2.6;
    g.best = Math.max(g.best, g.combo);
    if (g.combo % 5 === 0) {
      g.stars = Math.min(2, g.stars + 0.35);
      event(g, 'chain', { x: f.x, y: f.y - 25 });
    }
    if (g.kills % 5 === 0) g.hp = Math.min(g.max, g.hp + 6 * g.buff.drain);
    event(g, 'pop', { x: f.x, y: f.y - 10 * f.size, col, boss: f.boss });
    if (g.buff.nova)
      for (const n of around(g, f, 42)) damage(g, n, g.buff.nova * 18 * (1 + g.wave * 0.07), '#ffa4da');
  }
  function zap(g, f, n, d, weak, apply) {
    let from = f;
    for (const v of around(g, f, 145)
      .filter((v) => v !== f)
      .sort((a, b) => dist(a, f) - dist(b, f))
      .slice(0, n)) {
      event(g, 'bolt', { x: from.x, y: from.y - 12, tx: v.x, ty: v.y - 12 });
      if (weak) v.weak = 3;
      if (apply) apply(v, d);
      else damage(g, v, d, '#fff684');
      from = v;
    }
  }
  function react(g, f, el, d, splash) {
    if (el < 0 || f.hp <= 0) return;
    const old = f.el;
    f.el = el;
    f.linger = 3.2;
    if (el === 0) f.fire = 2.6;
    if (el === 1) f.slow = 2.1;
    if (el === 2) zap(g, f, 1, d * 0.32);
    if (el === 3) f.weak = 2.5;
    if (el === 4) for (const v of around(g, f, 48)) if (!v.boss) v.x += (f.x - v.x) * 0.4;
    if (old === -1 || old === el) return;
    f.el = -1;
    g.react++;
    const key = [old, el].sort().join(''),
      color = elements[el][1];
    g.log.combos[key] = (g.log.combos[key] || 0) + 1;
    // A single area shot can ignite many targets. Limit overlapping secondary blasts.
    const apply = (v, amt) => {
      const scale = splash.has(v) ? 0.32 : 1;
      splash.add(v);
      damage(g, v, amt * scale, color, 'reaction');
    };
    const power = (28 + d * 0.85) * (1 + g.buff.mix * 0.5);
    if (!g.burst && g.clock - g.lastCharge > 0.11) {
      g.charge = Math.min(100, g.charge + 10 + g.buff.spark * 2);
      g.lastCharge = g.clock;
    }
    event(g, 'react', { x: f.x, y: f.y - 18, col: color, name: mixtures[key][0], key });
    if (key === '02' || key === '23') zap(g, f, 4, power * 0.82, key === '23', apply);
    const radius = { 12: 28, '01': 55, '03': 73, '04': 85, 13: 68, 14: 65, 24: 98 }[key] || 0;
    for (const v of radius ? around(g, f, radius * (1 + g.buff.echo * 0.22)) : [f]) {
      if (key === '03') v.fire = 5;
      if (key === '04' && !v.boss) v.x += (f.x - v.x) * 0.85;
      if ((key === '12' || key === '14') && !v.thaw && v.kind !== 'cub') {
        v.ice = Math.max(v.ice, v.boss ? 0.38 : key === '12' ? 0.58 : 1.25);
        v.thaw = v.ice + (v.boss ? 1.1 : 0.38);
      }
      if (key === '13') v.weak = 5;
      if (key === '24') event(g, 'bolt', { x: v.x + 4, y: v.y - 110, tx: v.x, ty: v.y - 8 });
      const amt =
        key === '34'
          ? power * 2 + Math.min(power * 6, v.max * 0.1)
          : power * (key === '12' ? 2.88 : key === '01' ? 1.55 : 1);
      apply(v, amt);
    }
    if (key === '34')
      for (const v of around(g, f, 45 * (1 + g.buff.echo * 0.22))) if (v !== f) apply(v, power * 0.55);
  }
  function fire(g, u, target) {
    const p = pos(g, u.c, u.r),
      free = g.burst > 0;
    const el = free || g.ess[u.el] > 0 ? u.el : -1;
    const stocked = g.buff.reserve && g.ammo[u.ammo] >= 12;
    g.log.shots++;
    if (el < 0) g.log.bare++;
    if (!free && roll(g) >= g.buff.recycle * 0.25) {
      g.ammo[u.ammo]--;
      if (el >= 0) g.ess[el]--;
    }
    const a = u.ammo;
    const candidates = g.foes.filter((v) => v.hp > 0 && v !== target && (a !== 4 || dist(v, target) < 85));
    const count = [2, 1, 1, 1, 4, 1, 3, 1, 1, 1][a] + (roll(g) < g.buff.twin * 0.25 ? 1 : 0);
    for (let i = 0; i < count; i++) {
      const f = (a === 4 || a === 6) && i && candidates.length ? candidates[(i - 1) % candidates.length] : target;
      const duration = a >= 8 ? 0.09 : Math.max(0.16, dist(f, p) / (a >= 6 ? 360 : a >= 2 && a <= 3 ? 480 : 690));
      g.shots.push({
        x: p.x + 10,
        y: p.y - 19,
        tx: f.x,
        ty: f.y - 10,
        id: f.id,
        a,
        el,
        stocked,
        t: -i * 0.065,
        duration,
        d: shells[a][1] * (1 + 0.25 * g.buff.force) * (1 + 0.38 * (u.lv - 1)) * (free ? 1.3 : 1),
      });
    }
    u.kick = 0.15;
    u.cd = period(g, u);
    event(g, 'shot', { a, x: p.x + 16, y: p.y - 19, el });
  }
  function impact(g, s, target) {
    const { a, d, el } = s,
      col = elements[el]?.[1] || '#fffce4',
      r = shells[a][2];
    event(g, 'impact', { x: s.tx, y: s.ty, col, r });
    const center = target || vector(s.tx, s.ty + 10);
    let hits = r ? around(g, center, r) : target ? [target] : [];
    if (a === 1 || a === 8)
      hits = g.foes
        .filter((f) => f.hp > 0 && f.x >= center.x - 6 && Math.abs(f.y - center.y) < 17)
        .sort((a, b) => a.x - b.x);
    const splash = new Set();
    for (const f of hits) {
      if (f.hp <= 0) continue;
      if (a === 3 && !f.boss && f.kind !== 'snail') f.x = Math.min(610, f.x + 15);
      if (a === 5) f.slow = 2.4;
      if (a === 7) f.fire = 3;
      if (a === 9) f.weak = 3.5;
      const power = (a === 1 || a === 8) && f !== target ? d * 0.72 : d;
      react(g, f, el, power, splash);
      const lucky = roll(g) < g.buff.lucky * 0.15;
      const bonus = (s.stocked ? 1.3 : 1) * (g.buff.frost && (f.slow || f.ice) ? 1.25 : 1);
      damage(
        g,
        f,
        power * bonus * (lucky ? 2 : 1) * (f.boss || f.elite ? 1 + 0.35 * g.buff.hunter : 1),
        col,
        'direct',
        lucky
      );
    }
  }
  function focus(g, x, y) {
    const closest = g.foes.filter((f) => f.hp > 0).sort((a, b) => dist(a, { x, y }) - dist(b, { x, y }))[0];
    if (closest && dist(closest, { x, y }) < 36) g.focus = closest.id;
    else g.focus = 0;
  }
  function quickStar(g) {
    if (g.phase !== 'battle' || g.stars < 1 || !g.foes.length) return false;
    const target =
      g.foes.find((f) => f.cast > 0) ||
      g.foes.find((f) => f.id === g.focus) ||
      g.foes.map((f) => ({ f, score: around(g, f, 58).length * 500 - f.x })).sort((a, b) => b.score - a.score)[0].f;
    return star(g, target.x, target.y);
  }
  function star(g, x, y) {
    if (g.phase !== 'battle') return false;
    focus(g, x, y);
    if (g.stars < 1) return false;
    g.stars--;
    g.shots.push({ x: x + 65, y: y - 230, tx: x, ty: y, t: 0, a: -1, duration: 0.32, el: 2 });
    if (g.buff.encore)
      g.shots.push({ x: x - 35, y: y - 180, tx: x, ty: y, t: -0.52, a: -1, duration: 0.32, el: 2, echo: true });
    event(g, 'star');
    return true;
  }
  function burst(g) {
    if (g.phase !== 'battle' || g.charge < 100 || g.burst > 0) return false;
    g.burst = 5;
    g.extended = 0;
    g.log.bursts++;
    g.charge = 0;
    event(g, 'burst');
    return true;
  }
  function step(g, dt) {
    if (!['drive', 'battle'].includes(g.phase)) return;
    g.clock += dt;
    g.repair = Math.max(0, g.repair - dt);
    g.comboTime -= dt;
    if (g.comboTime <= 0) g.combo = 0;
    g.burst = Math.max(0, g.burst - dt);
    g.stars = Math.min(2, g.stars + (dt * (1 + 0.35 * g.buff.meteor)) / 6);
    if (g.phase === 'drive') {
      g.travel += dt * 46;
      g.drive -= dt;
      if (g.drive <= 0) fight(g);
    } else {
      const warning = flankWarning(g);
      g.elapsed += dt;
      if (!warning && flankWarning(g)) event(g, 'flank');
      while (g.queue.length && g.elapsed >= g.queue[0].at) spawn(g, g.queue.shift());
    }
    for (const u of g.units) {
      u.kick = Math.max(0, u.kick - dt);
      u.cd = Math.max(0, u.cd - dt);
      if (u.kind === 'boost' || u.cd > 0) continue;
      if (!isGun(u)) {
        u.cd = supply(g, u) === false ? 0.2 : period(g, u);
        continue;
      }
      if (g.phase !== 'battle') continue;
      const score = (f) =>
        f.id === g.focus
          ? -500
          : f.x -
            (u.priority === 1
              ? f.elite || f.boss
                ? 270
                : 0
              : u.priority === 2
                ? f.range * 2
                : f.row === u.r
                  ? 85
                  : 0);
      let target;
      for (const f of g.foes) if (f.hp > 0 && f.x <= 482 && (!target || score(f) < score(target))) target = f;
      if (target && !g.ammo[u.ammo] && !g.burst) g.log.idle += dt;
      else if (target) fire(g, u, target);
    }
    for (const s of g.shots) {
      s.t += dt;
      if (s.t < 0) continue;
      let target = g.foes.find((f) => f.id === s.id && f.hp > 0);
      if (!target && s.a === 6 && s.t < s.duration * 0.85) {
        target = around(g, vector(s.tx, s.ty + 10), 100).sort((a, b) => a.x - b.x)[0];
        if (target) s.id = target.id;
      }
      if (target) {
        s.tx = target.x;
        s.ty = target.y - 10 * target.size;
      }
      if (s.t < s.duration) continue;
      if (s.a === -1) {
        event(g, 'meteor', { x: s.tx, y: s.ty });
        for (const f of around(g, vector(s.tx, s.ty), 64)) {
          damage(
            g,
            f,
            (78 + g.wave * 6 + g.wave * g.wave * 1.45) * (1 + 0.6 * g.buff.meteor) * (s.echo ? 0.5 : 1),
            '#fff487',
            'stars'
          );
          if (s.echo) continue;
          if (f.boss && f.cast > 0) {
            f.cast = 0;
            f.ice = 1.4;
            g.charge = Math.min(100, g.charge + 26);
            damage(g, f, f.max * 0.078, '#fff488', 'stars');
            g.log.breaks++;
            event(g, 'break', { x: f.x, y: f.y - 36 });
          } else if (!f.boss) {
            if (f.kind !== 'snail') f.x = Math.min(610, f.x + 24);
            f.ice = 0.5 + 0.6 * g.buff.core;
          }
        }
      } else impact(g, s, target);
    }
    g.shots = g.shots.filter((s) => s.t < s.duration);
    for (const f of g.foes) {
      f.t += dt;
      if (f.fire > 0 && Math.floor((f.fire - dt) * 2) < Math.floor(f.fire * 2))
        damage(g, f, 4 + g.wave * 0.45 + g.buff.flare * f.max * (f.boss ? 0.005 : 0.01), '#ff9c50');
      if (f.hp <= 0) continue;
      for (const k of ['flash', 'bump', 'ice', 'weak', 'slow', 'fire', 'linger']) f[k] = Math.max(0, f[k] - dt);
      if (!f.linger) f.el = -1;
      if (f.thaw) f.thaw = Math.max(0, f.thaw - dt);
      if (f.boss) {
        if (!f.enraged && f.hp <= f.max * 0.5) {
          f.enraged = true;
          if (!f.cast) f.spell = Math.min(g.wave >= 12 ? 1.5 : 2.2, f.spell);
          if (g.hard) {
            const guards = ['lamb', 'mail'];
            if (g.route) guards.push('lamb', 'mail');
            guards.forEach((kind, i) => {
              spawn(g, { kind, row: i % 2 ? g.rows - 1 : 0, guarded: true });
              const guard = g.foes[g.foes.length - 1];
              guard.x = 505 + 20 * i;
              guard.ability = 0.7;
            });
            g.total += guards.length;
          }
          event(g, 'rage', { x: f.x, y: f.y - 18 });
        }
        if (f.cast > 0) {
          f.cast = Math.max(0, f.cast - dt);
          if (f.cast === 0) {
            hitCar(g, f, true);
            if (!g.hp) return;
          }
          continue;
        }
        if ((f.spell -= dt) <= 0) {
          f.spell = f.enraged ? 4.4 : 5.2;
          f.cast = f.windup = f.enraged ? 2 : 2.4;
          event(g, 'warn', { x: f.x, y: f.y });
          continue;
        }
      }
      if (f.kind === 'cub') f.ice = 0;
      if (f.ice) continue;
      const stop = board(g).right + f.range + f.size * 9 + (g.rows - f.row - 1) * 3;
      if (f.kind === 'ghost') f.slow = 0;
      if (f.kind === 'mail' && f.x <= 465 && !f.dashed) {
        f.dashed = true;
        event(g, 'dash', { x: f.x, y: f.y - 10 });
        f.x = Math.max(stop, f.x - 61);
      }
      if (f.kind === 'fox' && f.hp < f.max * 0.5 && !f.dashed) {
        f.dashed = true;
        f.x = Math.max(stop, f.x - 52);
      }
      if ((f.ability -= dt) <= 0) {
        f.ability = 3;
        if (f.kind === 'lamb') {
          const friends = around(g, f, 90)
            .filter((v) => v !== f && !v.shield)
            .sort((a, b) => a.x - b.x)
            .slice(0, 2);
          for (const v of friends) {
            v.shield = true;
            event(g, 'bubble', { x: f.x, y: f.y - 19, tx: v.x, ty: v.y - 12 });
          }
        }
        if (f.kind === 'sprout') {
          for (const v of around(g, f, 64)) {
            if (v.hp >= v.max) continue;
            v.hp = Math.min(v.max, v.hp + v.max * (v.boss ? 0.018 : 0.09));
            event(g, 'heal', { x: v.x, y: v.y - 15 });
          }
        }
        if (f.kind === 'ghost') f.x = Math.max(stop, f.x - 29);
      }
      if (f.x > stop) {
        const wind = g.foes.some((n) => n.kind === 'wyrm' && n !== f && n.hp > 0 && dist(n, f) < 85) ? 1.27 : 1;
        const pace = f.flank ? 2.55 : f.rush ? 1.6 : wind;
        const speed =
          f.speed *
          (f.x > 485 ? 2.45 : (pace * (g.route === 'sprint' ? 1.25 : 1) * (482 - board(g).right)) / (482 - 268)) *
          (f.slow > 0 ? (f.boss ? 0.87 : 0.61) : 1);
        f.x = Math.max(stop, f.x - speed * dt);
      } else if ((f.atk -= dt) <= 0) {
        f.atk = f.boss ? 1.45 : f.kind === 'bee' ? 0.77 : 1.28;
        f.bump = 0.24;
        hitCar(g, f, false);
        if (!g.hp) return;
      }
    }
    g.foes = g.foes.filter((f) => f.hp > 0);
    if (g.phase === 'battle' && !g.foes.length && !g.queue.length) {
      // Limited, observable adjustment for the next wave only.
      if (g.wave >= 3 && g.wave < finalWave) {
        const stress = g.damageTaken / g.max;
        const delta = g.hp < g.max * 0.35 || stress > 0.5 ? -9 : stress > 0.22 ? -4 : stress < 0.06 ? 4 : 0;
        g.pressure = Math.max(-18, Math.min(18, g.pressure + delta));
      }
      g.cash += payout(g);
      if (g.route && g.wave % 4 === 0) g.medals++;
      g.history.unshift({
        ...g.log,
        wave: g.wave,
        taken: g.damageTaken,
        max: g.max,
        route: g.route,
        time: g.elapsed,
      });
      g.history.length = Math.min(24, g.history.length);
      // Decide once at clear so repairs and deck changes cannot reroll the next formation.
      g.flank =
        g.wave >= 5 &&
        g.pressure >= 12 &&
        g.hp >= g.max * 0.65 &&
        g.history.length >= 2 &&
        g.history.slice(0, 2).every((v) => v.taken < (v.max ?? g.max) * 0.12);
      g.shots = [];
      g.burst = 0;
      g.phase = g.wave === finalWave ? 'win' : 'reward';
      offer(g);
      event(g, 'clear');
    }
  }
  function payout(g) {
    return 45 + g.wave * 3 + (g.route ? 45 : 0);
  }
  return {
    kits,
    routes,
    relics,
    routeOffer,
    payout,
    reroll,
    restore,
    supplyRates,
    focus,
    quickStar,
    defaultElement,
    prepareUnit,
    expansion,
    extend,
    demand,
    areas,
    levels,
    level,
    finalWave,
    elements,
    mixtures,
    shells,
    parts,
    kinds,
    guns,
    enemies,
    perks,
    board,
    pos,
    lane,
    slot,
    isGun,
    near,
    bonus,
    period,
    start,
    valid,
    build,
    move,
    cost,
    upgrade,
    sell,
    repair,
    offer,
    reward,
    fight,
    flankWarning,
    star,
    burst,
    step,
  };
})();
if (typeof module !== 'undefined') module.exports = Fortress;
