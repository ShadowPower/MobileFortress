'use strict';
const canvas = document.querySelector('#world'),
  ui = document.querySelector('#ui');
// Keep a logical pixel on a whole number of display pixels, including at fractional DPR.
let density = 0;
function resize() {
  Art.clearSky();
  const d = (density = window.devicePixelRatio || 1),
    rect = canvas.parentNode.getBoundingClientRect();
  const w = Math.round(rect.width * d),
    h = Math.round(rect.height * d);
  const scale = Math.max(1, Math.min(Math.floor(h / 294), Math.floor(w / 504), Math.round(w / 608)));
  canvas.width = Math.floor(w / scale);
  canvas.height = Math.floor(h / scale);
  canvas.style.width = (canvas.width * scale) / d + 'px';
  canvas.style.height = (canvas.height * scale) / d + 'px';
  canvas.style.left = (Math.floor((w % scale) * 0.5) + Math.round(rect.x * d) - rect.x * d) / d + 'px';
  canvas.style.top = Math.floor((h % scale) * 0.5) / d + 'px';
  canvas.style.right = canvas.style.bottom = 'auto';
  canvas.parentNode.style.setProperty(
    '--px',
    Math.max(1, Math.round(Math.min(4, Math.max(1.5, innerWidth * 0.0023)) * d)) / d + 'px'
  );
  canvas.dataset.scale = scale;
}
resize();
window.addEventListener('resize', resize);
const paths = {
  sound: 'M1 6H4V5H6V3H8V13H6V11H4V10H1ZM10 5H11V6H12V10H11V11H10ZM12 2H13V3H14V5H15V11H14V13H13V14H12V12H13V4H12Z',
  mute: 'M1 6H4V5H6V3H8V13H6V11H4V10H1ZM10 5H12V7H13V5H15V7H14V9H15V11H13V9H12V11H10V9H11V7H10Z',
  full: 'M1 1H7V3H3V7H1ZM9 1H15V7H13V3H9ZM1 9H3V13H7V15H1ZM13 9H15V15H9V13H13Z',
  play: 'M3 1H5V2H7V3H8V4H10V5H11V6H13V7H15V9H13V10H11V11H10V12H8V13H7V14H5V15H3Z',
  book: 'M1 2H6V3H10V2H15V13H10V14H6V13H1ZM3 4V11H6V12H7V5H6V4ZM9 5V12H10V11H13V4H10V5Z',
  gear: 'M6 1H10V3H12V2H14V4H13V6H15V10H13V12H14V14H12V13H10V15H6V13H4V14H2V12H3V10H1V6H3V4H2V2H4V3H6ZM6 5V6H5V10H6V11H10V10H11V6H10V5Z',
};
function icon(name) {
  return (
    '<svg aria-hidden="true" viewBox="0 0 16 16" fill="currentColor" shape-rendering="crispEdges"><path fill-rule="evenodd" d="' +
    paths[name] +
    '"/></svg>'
  );
}
function button(action, text, cls = 'btn', label = '') {
  return (
    '<button class="' +
    cls +
    '" data-act="' +
    action +
    '" ' +
    (label ? 'aria-label="' + label + '" title="' + label + '"' : '') +
    '>' +
    text +
    '</button>'
  );
}
function sq(k, title, ic = k) {
  return button(k, icon(ic), 'btn square', title);
}
Object.assign(paths, {
  close: 'M2 2H5V4H7V6H9V4H11V2H14V5H12V7H10V9H12V11H14V14H11V12H9V10H7V12H5V14H2V11H4V9H6V7H4V5H2Z',
  pause: 'M3 2H7V14H3ZM9 2H13V14H9Z',
  coin: 'M5 1H11V2H13V4H15V12H13V14H11V15H5V14H3V12H1V4H3V2H5ZM6 5V6H5V10H6V11H10V10H11V6H10V5Z',
  star: 'M7 1H9V3H10V5H15V7H13V9H11V11H12V14H10V13H9V12H7V13H6V14H4V11H5V9H3V7H1V5H6V3H7Z',
  grid: 'M1 1H7V7H1ZM9 1H15V7H9ZM1 9H7V15H1ZM9 9H15V15H9Z',
  shield: 'M2 3H5V2H7V1H9V2H11V3H14V10H13V12H11V14H9V15H7V14H5V12H3V10H2ZM5 5V9H6V11H7V12H8V4H7V5Z',
  power: 'M8 1H14V3H12V5H10V7H14V9H12V11H10V13H8V15H4V13H5V11H6V9H2V7H4V5H6V3H8Z',
  speed: 'M1 2H3V4H5V6H7V10H5V12H3V14H1V11H3V9H5V7H3V5H1ZM8 2H10V4H12V6H14V10H12V12H10V14H8V11H10V9H12V7H10V5H8Z',
  gem: 'M6 1H10V3H12V5H14V10H12V12H10V14H9V15H7V14H6V12H4V10H2V5H4V3H6ZM6 4V6H5V8H7V6H8V4Z',
  fire: 'M6 1H8V3H10V5H11V7H12V5H13V7H14V12H12V14H10V15H6V14H4V13H2V7H4V9H5V6H7V3H6ZM7 9V11H6V13H10V10H9V8H8V9Z',
  heart: 'M2 3H6V4H7V5H9V4H10V3H14V5H15V9H13V11H11V13H9V15H7V13H5V11H3V9H1V5H2Z',
  double: 'M2 3H5V1H7V12H5V14H2ZM9 3H12V1H14V12H12V14H9Z',
  plus: 'M6 2H10V6H14V10H10V14H6V10H2V6H6Z',
});
const F = Fortress,
  $ = (s) => document.querySelector(s),
  dialog = $('#dialog'),
  toast = $('#toast');
let drag = null,
  suppressClick = false;
let g = null,
  modal = '',
  parents = [],
  tab = 0,
  selected = { c: 0, r: 0 },
  moving = null,
  hover = null,
  pointer = null,
  speed = 1,
  timer = 0,
  stamp = 0;
const edits = [];
// Only changes within the same paused workshop may be undone.
function deckState() {
  const { cols, rows, cash, units } = g;
  return {
    cols,
    rows,
    cash,
    units: structuredClone(units),
    selected: { ...selected },
    positions: g.foes.map(({ x, y }) => ({ x, y })),
  };
}
function remember(state) {
  edits.push(state);
  if (edits.length > 24) edits.shift();
}
function undo() {
  if (!edits.length || modal !== 'deck' || drag) return;
  const { positions, selected: at, ...state } = edits.pop();
  Object.assign(g, state);
  positions.forEach((p, i) => Object.assign(g.foes[i], p));
  selected = at;
  moving = null;
  sync();
  save();
  workshop();
}
let lastFrame = 0,
  clock = 0,
  acc = 0,
  delay = 0,
  updateIn = 0,
  saveIn = 0;
const read = (k, d) => {
  try {
    return JSON.parse(localStorage.getItem('mf1.' + k)) ?? d;
  } catch {
    return d;
  }
};
function write(k, v) {
  try {
    localStorage.setItem('mf1.' + k, JSON.stringify(v));
    return true;
  } catch {
    return false;
  }
}
let settings = read('settings', { sfx: 65, music: 38, mute: false, shake: true, numbers: true });
let kit = settings.kit ?? 0,
  hard = !!settings.hard;
let record = read('record', 0),
  resume = read('run', null);
// Apply a binary alpha cutoff only to text, preserving translucency in the scene.
const sharpen = (nodes) => {
  for (const node of nodes) {
    if (node.parentElement?.closest('mf-t')) continue;
    if (node.nodeType === 3 && node.textContent.trim()) {
      const wrap = document.createElement('mf-t');
      node.replaceWith(wrap);
      wrap.append(node);
    } else if (node.nodeType === 1 && node.localName !== 'mf-t') sharpen([...node.childNodes]);
  }
};
new MutationObserver((list) => list.forEach((change) => sharpen(change.addedNodes))).observe($('#game'), {
  childList: true,
  subtree: true,
});
const area = () => F.areas[Math.floor((g.wave - 1) / 4) % F.areas.length];
let expression = 0,
  expressionTime = 0;
function emote(mood, duration) {
  if (expression === 4 && expressionTime > 0.2 && mood === 1) return;
  expression = mood;
  expressionTime = duration;
}
const coin = (n) => '<span class="money">' + icon('coin') + n + '</span>';
const element = (i) =>
  '<span class="element" style="color:' + F.elements[i][1] + '">' + icon('gem') + F.elements[i][0] + '</span>';
const num = (n) => String(n).padStart(2, '0');
const portrait = (m) => '<img class="portrait" alt="车长小满" src="' + Art.captain(m).toDataURL() + '">';
const srcCache = new Map();
function sprite(u) {
  const k = typeof u === 'string' ? u : u.kind,
    el = k === 'well' ? (u.pair?.[0] ?? 0) : (u.el ?? [1, 0, 2, 3, 4][F.guns.indexOf(k)] ?? 0);
  const img = Art.facility(k, el, 0, 0, u.pair?.[1]);
  if (!srcCache.has(img)) srcCache.set(img, img.toDataURL());
  return '<img class="sprite" alt="" src="' + srcCache.get(img) + '">';
}
function tell(text, seconds = 2) {
  toast.textContent = text;
  toast.classList.add('show');
  timer = seconds;
}
function save() {
  resume = g && g.phase !== 'loss' ? g : null;
  return write('run', resume);
}
function menu() {
  ui.innerHTML =
    '<div class="topright">' +
    sq('sound', settings.mute ? '开启声音' : '静音', settings.mute ? 'mute' : 'sound') +
    sq('full', '全屏') +
    '</div><div class="start">' +
    button('start', icon('play') + (resume ? '继续远征' : '开始远征'), 'btn gold') +
    '<div class="links">' +
    (!resume
      ? button('kit', icon('gem') + F.kits[kit][0] + (hard ? ' 险境' : ''), 'kitlink', '更换出发配置') + '<i></i>'
      : '') +
    button('guide', icon('book') + '战地手册', '') +
    '<i></i>' +
    button('options', icon('gear') + '系统设置', '') +
    '</div></div>' +
    (record ? '<div class="record">最高纪录　' + record + ' 波</div>' : '');
}
function start(fresh = false, seed) {
  g = fresh || !resume ? F.start(seed, kit, hard) : F.restore(resume);
  expressionTime = 0;
  timer = 0;
  toast.classList.remove('show');
  speed = 1;
  acc = 0;
  delay = 0;
  pointer = hover = null;
  Art.reset();
  hud();
  closeModal();
  if (!['drive', 'battle'].includes(g.phase)) openModal(g.phase);
  Sound.play('start');
  save();
}
function hud() {
  ui.innerHTML =
    '<div class="status panel">' +
    portrait(0) +
    '<div class="vitals"><div class="row"><b>' +
    F.kits[g.kit][0] +
    (g.hard ? ' ★' : '') +
    '</b><span id="fund"></span></div><div class="hp"><i></i><span id="hp"></span></div></div></div>' +
    '<div class="wave panel"><div class="row"><strong id="wave"></strong><span id="zone"></span></div><div id="count"></div></div>' +
    '<div class="topright tools">' +
    button('speed', '1×', 'btn square', '切换速度') +
    sq('guide', '战地手册', 'book') +
    sq('pause', '暂停') +
    '</div>' +
    '<div id="callout"></div><div class="bar">' +
    button('deck', icon('grid') + '甲板改装', 'btn gold build') +
    button('repair', '', 'btn repair') +
    button('stock', '', 'btn stocks', '查看库存') +
    button('stars', '', 'btn stars', '快捷星落 Q　优先打断蓄力') +
    button('action', '', 'btn gold action') +
    '</div>';
  stamp = '';
  sync();
}
function html(sel, txt) {
  const a = $(sel);
  if (a && a._v !== txt) {
    a.innerHTML = txt;
    a._v = txt;
  }
}
function sync() {
  if (!g) return;
  const drive = g.phase === 'drive',
    boss = g.foes.find((f) => f.boss && f.hp > 0);
  html('#fund', coin(g.cash));
  html('#hp', Math.ceil(g.hp) + ' / ' + g.max);
  $('.hp i').style.width = (g.hp / g.max) * 100 + '%';
  $('.hp').classList.toggle('low', g.hp < g.max * 0.3);
  const mood =
    g.phase === 'loss'
      ? 5
      : expressionTime > 0
        ? expression
        : g.burst
          ? 2
          : g.hp < g.max * 0.3
            ? 3
            : g.phase === 'reward'
              ? 1
              : 0;
  if (stamp !== mood) {
    const face = $('.status img');
    face.src = Art.captain(mood).toDataURL();
    face.classList.toggle('ouch', mood === 4);
    stamp = mood;
  }
  html('#wave', '第 ' + num(g.wave) + ' 波');
  html('#zone', (g.wave > F.finalWave ? '无尽 ' : '') + (g.route ? F.routes[g.route][0] : area()));
  html(
    '#count',
    drive
      ? F.level(g)[0] + '　' + Math.ceil(g.drive) + 's'
      : boss
        ? '<span class="danger">' +
          F.enemies[boss.kind][0] +
          '　' +
          Math.ceil((100 * boss.hp) / boss.max) +
          '%</span>'
        : '击破　' + g.cleared + ' / ' + g.total
  );
  html('[data-act=speed]', speed + '×');
  html('.repair', icon('plus') + (g.repair > 0 ? Math.ceil(g.repair) + 's' : '维修 ' + coin(35)));
  $('.repair').disabled = g.repair > 0 || g.hp >= g.max || g.cash < 35;
  const guns = g.units.filter(F.isGun),
    types = [...new Set(guns.map((u) => u.ammo))];
  const dry = guns.find((u) => !g.ammo[u.ammo]),
    low = guns.find((u) => !g.ess[u.el]);
  let stock = types.map((i) => F.shells[i][0] + ' ' + g.ammo[i]).join('　');
  if (types.length > 2) stock = '弹药 ' + types.reduce((a, i) => a + g.ammo[i], 0) + '　' + types.length + ' 类';
  const warn = dry ? '缺少' + F.shells[dry.ammo][0] : low ? '缺少' + F.elements[low.el][0] : '';
  html(
    '.stocks',
    '<span>' +
      (warn ? '<b class="danger">' + warn + '</b>' : stock || '尚未安装炮塔') +
      '</span><span class="stockline">' +
      g.ess.map((n, i) => '<span style="color:' + F.elements[i][1] + '">' + icon('gem') + n + '</span>').join('') +
      '</span>'
  );
  html(
    '.stars',
    '<span>' +
      icon('star') +
      '星落 ×' +
      Math.floor(g.stars) +
      '</span><small>' +
      (g.stars >= 1
        ? boss?.cast
          ? '点击打断！'
          : '快捷施放 Q'
        : Math.ceil((6 * (1 - g.stars)) / (1 + g.buff.meteor * 0.35)) + 's 后就绪') +
      '</small>'
  );
  $('.stars').classList.toggle('interrupt', !!boss?.cast && g.stars >= 1);
  html(
    '.action',
    drive
      ? icon('speed') + '立即迎敌'
      : g.burst
        ? icon('power') + '爆发 ' + g.burst.toFixed(1) + 's'
        : icon('power') + '过载 ' + g.charge + '%'
  );
  $('.action').classList.toggle('charging', !drive && !g.burst && g.charge < 100);
  $('.action').style.setProperty('--charge', g.charge + '%');
  const flank = F.flankWarning(g);
  let hint = '';
  if (boss?.cast > 0) hint = F.enemies[boss.kind][6].split('　')[0] + '！星落打断 Q　' + boss.cast.toFixed(1) + 's';
  else if (flank) hint = g.elapsed < g.flankAt ? '双路突袭将至！留好星落' : '双路突袭！星落或元素反应可破盾';
  else if (drive && g.flank && g.drive > 5) hint = '本波有双路突袭，记得守住上下两路';
  else if (drive && g.wave > 1)
    hint = g.wave % 4 ? F.level(g)[2] : F.enemies[F.level(g)[2]][0] + '　留一发星落打断蓄力！';
  else if (drive) hint = '点车顶的 ＋ 建造设施，右侧装炮塔，左侧管生产。';
  else if (g.burst > 0) hint = '全车过载！无限弹药　射速提升';
  else if (g.charge === 100) hint = '元素过载就绪！按空格或点击右下角';
  else if (g.wave === 1 && g.elapsed < 9) hint = '点击魔物释放星落，瞄准聚在一起的怪群！';
  html('#callout', drive || g.phase === 'battle' ? hint : '');
  $('#callout').classList.toggle('warn', boss?.cast > 0 || flank);
}
function closeModal() {
  cancelDrag();
  edits.length = 0;
  modal = '';
  ui.inert = false;
  parents = [];
  dialog.innerHTML = '';
  moving = null;
  delay = 0;
  pointer = hover = null;
  if (g) sync();
}
function back() {
  if (modal === 'kit') {
    kit = settings.kit ?? 0;
    hard = !!settings.hard;
  }
  if (parents.length) openModal(parents.pop());
  else closeModal();
}
function openModal(name) {
  cancelDrag();
  ui.inert = true;
  modal = name;
  pointer = hover = null;
  if (name === 'guide' || name === 'stock') tab = 0;
  render();
}
function frame(title, content, cls = '', locked = false) {
  dialog.innerHTML =
    '<div class="shade"><section role="dialog" aria-modal="true" aria-label="' +
    title +
    '" class="panel modal ' +
    cls +
    '"><header><h2>' +
    title +
    '</h2>' +
    (g && modal === 'deck'
      ? coin(g.cash) + (edits.length ? button('undo', '撤销', 'btn', '撤销上一步 Ctrl Z') : '')
      : '') +
    (locked ? '' : sq('back', '关闭', 'close')) +
    '</header>' +
    content +
    '</section></div>';
}
function tabs(titles) {
  return (
    '<div class="tabs">' +
    titles.map((s, i) => button('tab-' + i, s, i === tab ? 'btn active' : 'btn')).join('') +
    '</div>'
  );
}
function render() {
  if (modal === 'deck') return workshop();
  if (modal === 'kit') return loadout();
  if (modal === 'options') {
    frame(
      '系统设置',
      '<div class="list">' +
        [
          ['music', '背景音乐'],
          ['sfx', '游戏音效'],
        ]
          .map(
            ([key, label]) =>
              '<label>' +
              label +
              '<input type="range" min="0" max="100" data-key="' +
              key +
              '" value="' +
              settings[key] +
              '"><output>' +
              settings[key] +
              '</output></label>'
          )
          .join('') +
        [
          ['mute', '全部静音'],
          ['shake', '屏幕震动'],
          ['numbers', '伤害数字'],
        ]
          .map(
            ([key, label]) =>
              '<div class="row">' +
              label +
              button('setting-' + key, settings[key] ? '开启' : '关闭', settings[key] ? 'btn active' : 'btn') +
              '</div>'
          )
          .join('') +
        button('full', icon('full') + '切换全屏') +
        (resume && !g ? button('reset', '重新开始远征') : '') +
        '</div>',
      'compact'
    );
  }
  if (modal === 'pause')
    frame(
      '远征暂停',
      '<div class="list">' +
        button('back', icon('play') + '继续游戏', 'btn gold') +
        button('guide', '战地手册') +
        button('options', '系统设置') +
        button('reset', '重新开始') +
        button('home', '保存并返回标题') +
        '</div>',
      'compact'
    );
  if (modal === 'reset')
    frame(
      '重新开始？',
      '<p>将清除本次远征的进度，保留最高纪录。</p><div class="list">' +
        button('kit', '选择出发配置', 'btn gold') +
        button('back', '取消') +
        '</div>',
      'compact'
    );
  if (modal === 'stock') inventory();
  if (modal === 'report')
    frame(
      '第 ' + num(g.wave) + ' 波战报',
      recap(g.log, g.damageTaken) +
        '<p>用时 ' +
        g.elapsed.toFixed(1) +
        ' 秒　打断 ' +
        g.log.breaks +
        ' 次</p><div class="catalog">' +
        Object.entries(g.log.combos)
          .map(([k, n]) => '<div>' + F.mixtures[k][0] + ' ×' + n + '</div>')
          .join('') +
        '</div><p class="muted">待弹为各塔因缺弹停火的累计秒数。素弹表示开火时缺少填装元素。</p><footer>' +
        button('back', '返回改装', 'btn gold') +
        '</footer>'
    );
  if (modal === 'guide') manual();
  if (modal === 'reward') rewards();
  if (modal === 'loss' || modal === 'win') {
    const win = modal === 'win';
    frame(
      win ? '穿越天穹之巅！' : '堡垒被击破',
      '<div class="result">' +
        '<p>' +
        (win ? '二十四波防线全部突破！' : '这次到达了第 ' + g.wave + ' 波。') +
        '</p>' +
        '<p>击破 ' +
        g.kills +
        '　反应 ' +
        g.react +
        '　最高连击 ' +
        g.best +
        '</p><p>' +
        F.kits[g.kit][0] +
        (g.hard ? '　险境' : '　标准') +
        '　险路勋章 ' +
        g.medals +
        '</p>' +
        recap(g.log, g.damageTaken) +
        '<div class="list">' +
        (win ? button('endless', '继续无尽远征', 'btn gold') : button('fresh', '再次出发', 'btn gold')) +
        button('retry', '重试同一地图') +
        button('kit', '更换出发配置') +
        button('finish', '返回标题') +
        '</div></div>',
      'outcome',
      true
    );
  }
}
function loadout() {
  frame(
    '出发配置',
    '<h3>选择初始车组</h3><div class="cards">' +
      F.kits
        .map(([name, a, b, combo, desc], i) =>
          button(
            'load-' + i,
            '<div class="duo">' +
              sprite({ kind: 'rapid', el: a }) +
              sprite({ kind: 'cannon', el: b }) +
              '</div><strong>' +
              name +
              '</strong><span>' +
              element(a) +
              ' + ' +
              element(b) +
              '</span><b>' +
              combo +
              '</b><span>' +
              desc +
              '</span>',
            'btn card' + (kit === i ? ' active' : '')
          )
        )
        .join('') +
      '</div>' +
      '<div class="tabs">' +
      button('level-0', '标准', 'btn' + (!hard ? ' active' : '')) +
      button('level-1', '险境', 'btn' + (hard ? ' active' : '')) +
      '</div>' +
      '<p class="muted">' +
      (hard
        ? '魔物生命 +12% 至 75%，第五波起双精英。首领半血召唤护卫。'
        : '先沿主路熟悉配装。每击败一名首领，可选择挑战接下来四波的险路。') +
      '</p>' +
      '<footer>' +
      button('fresh', icon('play') + '开始远征', 'btn gold') +
      '</footer>',
    'loadout'
  );
}
const amount = (n) => (n >= 10000 ? (n / 10000).toFixed(1) + '万' : Math.round(n));
function recap(log, taken) {
  const kinds = [
    ['direct', '直击', '#ffb866'],
    ['reaction', '反应', '#62e6ed'],
    ['stars', '星落', '#ffe870'],
    ['extra', '其他', '#d89afe'],
  ];
  const sum = kinds.reduce((n, [k]) => n + log[k], 0);
  const favorite = Object.entries(log.combos).sort((a, b) => b[1] - a[1])[0];
  return (
    '<div class="recap"><div class="row"><b>本波伤害 ' +
    amount(sum) +
    '</b><span>承伤 ' +
    taken +
    '</span><span>过载 ' +
    log.bursts +
    ' 次</span></div>' +
    '<div class="distribution">' +
    kinds
      .map(([k, , color]) => '<i style="background:' + color + ';width:' + (100 * log[k]) / (sum || 1) + '%"></i>')
      .join('') +
    '</div>' +
    '<div class="row">' +
    kinds
      .map(
        ([k, label, color]) =>
          '<span style="color:' + color + '">' + label + ' ' + Math.round((100 * log[k]) / (sum || 1)) + '%</span>'
      )
      .join('') +
    '</div>' +
    '<div class="row muted"><span>' +
    (favorite ? F.mixtures[favorite[0]][0] + ' ×' + favorite[1] : '未触发反应') +
    '</span><span>素弹 ' +
    log.bare +
    ' / ' +
    log.shots +
    '</span><span>待弹 ' +
    log.idle.toFixed(1) +
    's</span></div></div>'
  );
}
function inventory() {
  const { rates, made, use } = F.supplyRates(g);
  const rate = (a, b) =>
    '<span class="' + (a + 1e-6 < b ? 'danger' : 'muted') + '">' + a.toFixed(2) + ' / ' + b.toFixed(2) + '</span>';
  const history = (
    g.phase === 'battle' ? [{ ...g.log, wave: g.wave, taken: g.damageTaken, time: g.elapsed, route: g.route }] : []
  ).concat(g.history);
  const content = [
    '<p class="row"><span>元素库存</span><span>产出 / 需求　每秒</span></p><div class="flows">' +
      rates
        .map(
          ({ made, use }, i) =>
            '<div class="row">' + element(i) + '<span>' + g.ess[i] + ' / 60</span>' + rate(made, use) + '</div>'
        )
        .join('') +
      '</div>' +
      '<p class="muted">按持续开火估算，过载期间不消耗。红色表示库存耗尽后需要补产能。</p>',
    '<p class="row"><span>每秒产出 / 需求</span>' +
      rate(made, use) +
      '</p><div class="flows">' +
      F.shells
        .map(([name], i) => {
          const need = F.demand(g).find((v) => v.i === i);
          return (
            '<div class="row"><span>' +
            name +
            '　' +
            F.parts[F.guns[i >> 1]][0] +
            '</span><span>' +
            g.ammo[i] +
            ' / 60</span><span class="' +
            (need && !g.ammo[i] ? 'danger' : 'muted') +
            '">' +
            (need ? need.seconds.toFixed(1) + 's' : '闲置') +
            '</span></div>'
          );
        })
        .join('') +
      '</div><p class="muted">右列为现有库存可持续开火时间。弹药厂会自动补缺。</p>',
    '<p>' +
      F.kits[g.kit][0] +
      '　' +
      (g.hard ? '险境' : '标准') +
      '　险路勋章 ' +
      g.medals +
      '</p>' +
      (g.route ? '<p class="danger">' + F.routes[g.route].join('　') + '，魔物生命 +18%</p>' : '') +
      '<div class="catalog">' +
      (Object.keys(F.perks)
        .filter((k) => g.buff[k])
        .map((k) => '<div><b>' + F.perks[k][0] + ' ×' + g.buff[k] + '</b><br>' + F.perks[k][1] + '</div>')
        .join('') || '通过一波即可获得改装。') +
      '</div>',
    '<p class="muted">按实际扣除生命统计，待弹为各塔因缺弹停火的累计秒数。最多保留最近 24 波战报。</p><div class="history">' +
      (history
        .map(
          (v) =>
            '<h4>第 ' +
            num(v.wave) +
            ' 波　' +
            F.level(v)[0] +
            '　' +
            v.time.toFixed(1) +
            's　打断 ' +
            v.breaks +
            ' 次</h4>' +
            recap(v, v.taken)
        )
        .join('') || '首次迎敌后可以查看战报。') +
      '</div>',
  ];
  frame(
    '补给仓',
    tabs(['元素', '炮弹', '改装', '战报']) +
      content[tab] +
      '<footer>' +
      button('deck', '前往甲板', 'btn gold') +
      '</footer>'
  );
}
function manual() {
  let text = [
    '<div class="intro">' +
      '<div><h3>车长小满，准备出发！</h3>穿过 6 个地区，守住 24 波来袭的魔物。每 4 波遇到一名首领，通关后可挑战无尽远征。</div></div>' +
      '<p><b>行进</b>　自动生产补给。点击车顶空位建造，点击设施改装。打开面板会暂停时间。也能跳过备货，立即迎敌。</p>' +
      '<p><b>迎战</b>　遇敌自动停车。点魔物集火并施放星落，右键只集火。点底栏星落或按 Q，优先打断蓄力，其次攻击集火目标或密集怪群。每 5 连击回复 35% 星落，最多存 2 颗。留一颗打断首领蓄力！</p>' +
      '<p><b>爆发</b>　异种元素引发反应，充能满后点过载，5 秒内免费装填、攻速和伤害提升。每波装甲首次跌破 30% 时，紧急充满过载与星落。清场后任选一种改装。</p>' +
      '<p class="muted">空格 迎敌 / 过载　 Q 星落　 R 维修　 B 甲板　 P 暂停</p>',
    '<h3>车尾生产　车头迎击</h3><p>拖放设备可建造、移动和换位。甲板最多扩建至 12 列 × 6 行。蓝区建生产设施，橙区装炮塔。炮塔优先打本行目标，也会支援其他行。相邻指上下左右四格，贴着弹药厂或凝晶井的炮塔射速 +15%。增幅器能提高相邻设备效率。</p>' +
      '<p>弹药厂根据炮塔射速和库存，自动优先补充最早耗尽的弹种。凝晶井的两条通道可自由指定。每次开火需要一枚对应弹和一份元素，缺元素发素弹，缺弹停火。弹种同时见底时轮流补给。点底栏库存可查缺口和战报。重复安装回收机或维修站，同类设备单台效率会降低。</p>' +
      '<p><b>试试这个搭配</b>　把寒霜速射塔和烈焰重炮塔放在同一行，高频附着寒霜，再引爆怪群。多建炮塔记得同步升级后舱产能。</p>',
    '<p>3.2 秒内命中两种不同元素，消耗附着并触发反应。反应充能 10%，同一瞬间只算一次，过载期间暂停反应充能。同一弹体触发的多次范围反应，重叠伤害降至 32%。定身结束后魔物短暂免疫再次冻结，星落仍然有效。</p><div class="catalog reactions">' +
      Object.entries(F.mixtures)
        .sort()
        .map(
          ([k, [name, desc]]) =>
            '<div>' + element(+k[0]) + ' + ' + element(+k[1]) + '<br><b>' + name + '</b>　' + desc + '</div>'
        )
        .join('') +
      '</div>',
    '<div class="catalog">' +
      F.guns
        .map(
          (k, i) =>
            '<div class="intro">' +
            sprite(k) +
            '<div><b>' +
            F.parts[k][0] +
            '</b><br>' +
            F.shells
              .slice(i * 2, i * 2 + 2)
              .map((a) => a[0] + '　' + a[1] + '　' + a[3])
              .join('<br>') +
            '</div></div>'
        )
        .join('') +
      '</div><p>数值为单次命中的基础伤害。连珠弹双击，霰星弹散射 4 次，追光弹追踪 3 次，目标消失会寻找附近魔物。贯穿弹对次要目标的弹体伤害为 72%。</p>',
    '<p>金色血条的精英拥有更多生命和更高攻击力。护盾减伤 64%，星落或元素反应能打碎护盾。首领半血后蓄力从 2.4 秒缩短至 2 秒。星落飞行 0.32 秒，打断成功时追加伤害并充能。</p><div class="catalog">' +
      Object.entries(F.enemies)
        .map(
          ([k, a], i) =>
            '<div class="intro"><img class="sprite" src="' +
            Art.critter(k, 1).toDataURL() +
            '"><div><b>' +
            a[0] +
            '</b><br>' +
            a[6] +
            '</div></div>'
        )
        .join('') +
      '</div>',
    '<p>每个地区结束可选险路。挑战四波，魔物生命 +18%，每波多获得 45 零件，击败首领获得一枚勋章。险境难度从第 5 波起每波增加一只精英，首领半血召唤护卫。</p><p>每波结束后，下一波魔物的基础生命根据战损小幅调整，浮动不超过 18%。' +
      (g ? '当前调整 ' + (g.pressure >= 0 ? '+' : '') + g.pressure + '%。' : '') +
      '</p><p><b>双路突袭</b>　第 6 波起，连续两波损伤很低且装甲充足时，可能有带盾魔物从上下两路同时冲来。第 13 波起会连冲两次。留意右侧箭头，等魔物出现后用星落或元素反应破盾。过载可以覆盖两次冲锋。</p><div class="catalog">' +
      F.areas
        .map(
          (name, i) =>
            '<div><b>' +
            name +
            '</b>' +
            F.levels
              .slice(i * 4, i * 4 + 4)
              .map(([s], j) => '<div>' + num(i * 4 + j + 1) + '　' + s + (j === 3 ? ' ★' : '') + '</div>')
              .join('') +
            '</div>'
        )
        .join('') +
      '</div>',
  ][tab];
  frame(
    '战地手册',
    tabs(['玩法', '生产', '反应', '弹种', '魔物', '地图']) + '<article>' + text + '</article>',
    'manual'
  );
}
function rewards() {
  const next = F.level({ wave: g.wave + 1 }),
    boss = (g.wave + 1) % 4 === 0;
  const incoming = [...new Set(next[1].split(' '))];
  if (boss) incoming.unshift(next[2]);
  const route = F.routes[F.routeOffer(g)];
  const tip =
    g.log.idle > 1
      ? '缺弹停火 ' + g.log.idle.toFixed(1) + ' 秒，试试升级弹药厂'
      : g.log.bare > g.log.shots * 0.15
        ? '本波发射 ' + g.log.bare + ' 枚素弹，检查凝晶井通道'
        : boss
          ? F.enemies[next[2]][0] + '　用星落打断蓄力'
          : next[2];
  const stats = Object.values(g.log.combos).reduce((a, b) => a + b, 0);
  const preview =
    '<div class="preview"><div><b>下一波　' +
    next[0] +
    (g.flank ? '　<span class="danger">双路突袭</span>' : '') +
    '</b><small>' +
    tip +
    '</small></div><div class="monsters">' +
    incoming
      .map(
        (k) =>
          '<img alt="' +
          F.enemies[k][0] +
          '" title="' +
          F.enemies[k][0] +
          '" src="' +
          Art.critter(k, 1).toDataURL() +
          '">'
      )
      .join('') +
    '</div></div>';
  const fork = route
    ? '<div class="fork"><div class="tabs">' +
      button('road-0', '主路　' + F.areas[Math.floor(g.wave / 4) % 6], 'btn' + (!g.detour ? ' active' : '')) +
      button('road-1', '险路　' + route[0], 'btn' + (g.detour ? ' active' : '')) +
      '</div>' +
      '<small>险路持续 4 波，魔物生命 +18%，每波多得 45 零件<br>' +
      route[1] +
      '，击败首领获得勋章</small></div>'
    : '';
  const refresh = g.reroll
    ? button('reroll', '免费刷新  1 / 1')
    : g.paidRoll
      ? button('reroll', '再次刷新 ' + coin(65), 'btn' + (g.cash < 65 ? ' dim' : ''))
      : '<span class="muted">已用完刷新次数</span>';
  frame(
    '第 ' + num(g.wave) + ' 波　突破',
    '<div class="row pay"><span>承伤 ' +
      g.damageTaken +
      '　反应 ' +
      stats +
      '　过载 ' +
      g.log.bursts +
      '</span><span>奖励 ' +
      coin(F.payout(g)) +
      '</span></div>' +
      preview +
      fork +
      '<div class="row"><h4>选一项改装，沿' +
      ((route ? g.detour : g.route) ? '险路' : '主路') +
      '出发</h4><span>' +
      coin(g.cash) +
      '</span></div><div class="cards">' +
      g.choices
        .map((k) => {
          const [name, desc, ic] = F.perks[k],
            rare = F.relics.includes(k);
          return button(
            'pick-' + k,
            icon(ic) +
              '<strong>' +
              name +
              '</strong><span>' +
              desc +
              '</span>' +
              (rare ? '<small>首领珍藏</small>' : g.buff[k] ? '<small>已选 ×' + g.buff[k] + '</small>' : ''),
            'btn card' + (rare ? ' rare' : '')
          );
        })
        .join('') +
      '</div><footer>' +
      button('report', '本波战报') +
      refresh +
      '</footer>',
    'rewards',
    true
  );
}
const cell = () => F.slot(g, selected.c, selected.r);
const shopSprite = (kind) => sprite(F.prepareUnit(g, selected.c, selected.r, kind));
function workshop() {
  try {
    renderWorkshop();
  } catch (error) {
    // An empty dialog with an inert HUD would leave no way to resume on touch screens.
    console.error('甲板界面渲染失败', error);
    moving = null;
    edits.length = 0;
    openModal('pause');
    tell('甲板显示出错，游戏已暂停');
  }
}
function renderWorkshop() {
  const { c, r } = selected,
    u = cell(),
    front = c >= g.cols / 2,
    bg = front ? '前舱　炮塔' : '后舱　生产';
  let slots = '';
  for (let y = 0; y < g.rows; y++)
    for (let x = 0; x < g.cols; x++) {
      const tile = F.slot(g, x, y),
        active = c === x && r === y;
      const label = '第' + (y + 1) + '行第' + (x + 1) + '列 ' + (tile ? F.parts[tile.kind][0] : '空位');
      const valid = !moving || F.valid(g, x, y, moving.kind);
      slots += button(
        'tile-' + x + '-' + y,
        tile ? sprite(tile) + '<small>' + tile.lv + '</small>' : icon('plus'),
        'tile ' + (x < g.cols / 2 ? 'rear' : 'front') + (active ? ' chosen' : '') + (!valid ? ' dim' : ''),
        label
      );
    }
  const left =
    '<div class="plan"><div class="zones"><span>后舱　生产</span><span>前舱　炮塔</span></div><div class="tiles" style="--cols:' +
    g.cols +
    '">' +
    slots +
    '</div>' +
    '<p id="drop-status">' +
    (moving
      ? '选择同区目标格，可与另一设施交换。'
      : '第 ' + (r + 1) + ' 行　第 ' + (c + 1) + ' 列　　' + g.cols + ' × ' + g.rows + ' 甲板') +
    '</p>' +
    (moving
      ? button('cancel', '取消移动')
      : '<p class="muted">拖入设施建造　拖动换位　已暂停</p><div class="grow">' +
        ['wide', 'deep']
          .map((key, i) => {
            const cost = F.expansion(g, key);
            return Number.isFinite(cost)
              ? button(
                  'expand-' + key,
                  (i ? '增加一行 ' : '增加两列 ') + coin(cost),
                  'btn' + (cost > g.cash ? ' dim' : '')
                )
              : '';
          })
          .join('') +
        '</div>') +
    '</div>';
  let detail = '';
  if (!u) {
    detail =
      '<h3>' +
      bg +
      '</h3><div class="list install">' +
      (front ? F.guns : F.kinds.slice(0, 5))
        .map((k) => {
          const [name, price, , , desc] = F.parts[k];
          return button(
            'buy-' + k,
            shopSprite(k) + '<span><b>' + name + '</b><small>' + desc + '</small></span>' + coin(price),
            'btn item' + (g.cash < price ? ' dim' : '')
          );
        })
        .join('') +
      '</div>';
  } else {
    const [name, , , col, desc] = F.parts[u.kind];
    const sec = F.period(g, u),
      bonus = Math.round(F.bonus(g, u) * 100);
    const stats =
      u.kind === 'boost'
        ? '四邻效率 +' + 30 * u.lv + '%'
        : (F.isGun(u) ? (1 / sec).toFixed(2) + ' 次/秒' : sec.toFixed(2) + ' 秒/轮') + '　相邻 +' + bonus + '%';
    detail =
      '<div class="intro">' +
      sprite(u) +
      '<div><h3 style="color:' +
      col +
      '">' +
      name +
      ' Lv.' +
      u.lv +
      '</h3><span>' +
      stats +
      '</span></div></div>';
    const elems = (channel, checked) =>
      '<div class="pickers">' +
      F.elements
        .map((a, i) => button('el-' + channel + '-' + i, element(i), 'btn' + (checked === i ? ' active' : '')))
        .join('') +
      '</div>';
    if (front) {
      const id = F.guns.indexOf(u.kind) * 2;
      detail +=
        '<div class="pickers aim">' +
        ['本行优先', '精英优先', '远程优先']
          .map((label, i) => button('aim-' + i, label, 'btn' + (u.priority === i ? ' active' : '')))
          .join('') +
        '</div>';
      detail +=
        '<h4>专用弹种</h4><div class="pickers bullets">' +
        [id, id + 1]
          .map((i) => {
            let a = F.shells[i];
            return button(
              'ammo-' + i,
              a[0] +
                ' ×' +
                g.ammo[i] +
                '<small>' +
                Math.round(a[1] * (1 + g.buff.force * 0.25) * (1 + 0.38 * (u.lv - 1))) +
                ' 伤害　' +
                a[3] +
                '</small>',
              'btn' + (u.ammo === i ? ' active' : '')
            );
          })
          .join('') +
        '</div><h4>填装元素　库存 ' +
        g.ess[u.el] +
        '</h4>' +
        elems(0, u.el);
      const hasAmmo = g.units.some((v) => v.kind === 'press'),
        hasEl = g.units.some((v) => v.kind === 'well' && v.pair.includes(u.el));
      detail +=
        '<small class="' +
        (!hasAmmo || !hasEl ? 'danger' : 'muted') +
        '">' +
        (!hasAmmo
          ? '未安装弹药厂。'
          : !hasEl
            ? '凝晶井未生产此元素，耗尽后将发射素弹。'
            : F.elements[u.el][2] + '　每次消耗 1 枚炮弹和 1 份元素') +
        '</small>';
    } else if (u.kind === 'well') {
      detail +=
        '<h4>提取通道 A　库存 ' +
        g.ess[u.pair[0]] +
        '</h4>' +
        elems(0, u.pair[0]) +
        '<h4>提取通道 B　库存 ' +
        g.ess[u.pair[1]] +
        '</h4>' +
        elems(1, u.pair[1]) +
        '<small>每轮各提取 1 份，可选择相同元素。</small>';
    } else if (u.kind === 'press') {
      const needs = F.demand(g),
        supply = g.units.filter((v) => v.kind === 'press').reduce((n, v) => n + 1 / F.period(g, v), 0);
      const use = needs.reduce((n, v) => n + v.rate, 0);
      detail +=
        '<h4>自动供弹　' +
        (1 / sec).toFixed(2) +
        ' 枚/秒</h4><small class="' +
        (supply < use ? 'danger' : 'muted') +
        '">全车产能 ' +
        supply.toFixed(1) +
        '　持续开火消耗 ' +
        use.toFixed(1) +
        ' 枚/秒</small>' +
        '<div class="needs">' +
        (needs
          .map(
            ({ i, seconds }) =>
              '<div class="row"><span>' +
              F.shells[i][0] +
              ' ×' +
              g.ammo[i] +
              '</span><span>' +
              seconds.toFixed(1) +
              ' 秒</span></div>'
          )
          .join('') || '等待安装炮塔') +
        '</div><small>按常规射速估算，优先补充最先用完的弹药。</small>';
    } else
      detail +=
        '<p>' +
        (u.kind === 'boost' ? '四邻生产和射速加成，可叠加。' : desc + '。重复安装时单台效率递减') +
        '。</p>';
    detail +=
      '<div class="ops">' +
      (u.lv < 4 ? button('up', '升级 ' + coin(F.cost(u)), 'btn gold') : button('max', '已满级')) +
      button('move', '移动') +
      button('sell', '拆除 ' + coin(Math.floor(u.spent * 0.8))) +
      '</div>';
  }
  frame('甲板改装', '<div class="layout">' + left + '<div class="detail">' + detail + '</div></div>', 'workshop');
}
function act(key) {
  if (delay > 0) return;
  const [cmd, arg, b] = key.split('-'),
    n = +arg;
  Sound.init();
  Sound.play('tap');
  if (cmd === 'start') return start();
  if (cmd === 'load') {
    kit = n;
    return render();
  }
  if (cmd === 'level') {
    hard = !!n;
    return render();
  }
  if (cmd === 'fresh' || cmd === 'retry') {
    if (cmd === 'retry' || modal === 'loss') {
      kit = g.kit;
      hard = !!g.hard;
    }
    Object.assign(settings, { kit, hard });
    mix();
    return start(true, cmd === 'retry' ? g.seed : undefined);
  }
  if (cmd === 'back') return back();
  if (cmd === 'sound') {
    settings.mute = !settings.mute;
    mix();
    return menu();
  }
  if (cmd === 'setting') {
    settings[arg] = !settings[arg];
    mix();
    return render();
  }
  if (cmd === 'full') {
    const p = document.fullscreenElement
      ? document.exitFullscreen()
      : document.documentElement.requestFullscreen?.();
    if (p) p.catch(() => tell('浏览器未允许全屏'));
    else tell('当前浏览器不支持全屏');
    return;
  }
  if (['guide', 'options', 'reset', 'kit', 'report'].includes(cmd)) {
    if (modal) parents.push(modal);
    return openModal(cmd);
  }
  if (cmd === 'tab') {
    tab = n;
    return render();
  }
  if (!g) return;
  if (cmd === 'home' || cmd === 'finish') {
    if (cmd === 'home' && !save()) return tell('保存失败，浏览器存储不可用');
    if (cmd === 'finish') {
      resume = null;
      write('run', null);
    }
    g = null;
    closeModal();
    menu();
    return;
  }
  if (cmd === 'endless') {
    g.phase = 'reward';
    save();
    return openModal('reward');
  }
  if (cmd === 'road') {
    g.detour = !!n;
    save();
    return render();
  }
  if (cmd === 'reroll') {
    if (!F.reroll(g)) return tell('零件不足');
    save();
    return render();
  }
  if (cmd === 'pick') {
    F.reward(g, arg, g.detour);
    Sound.play('buy');
    save();
    Art.reset();
    return closeModal();
  }
  if (cmd === 'pause' || cmd === 'stock') return openModal(cmd);
  if (cmd === 'speed') {
    speed = speed === 1 ? 1.5 : speed === 1.5 ? 2 : 1;
    return sync();
  }
  if (cmd === 'deck') {
    selected = { c: g.cols / 2, r: 0 };
    for (let c = g.cols - 1; c >= g.cols / 2; c--)
      for (let r = g.rows - 1; r >= 0; r--) if (!F.slot(g, c, r)) selected = { c, r };
    return openModal('deck');
  }
  if (cmd === 'stars') {
    if (!F.quickStar(g)) tell(g.stars < 1 ? '星落正在充能' : '等待魔物进入战场', 1);
    return sync();
  }
  if (cmd === 'repair' && F.repair(g)) {
    Sound.play('buy');
    sync();
    return;
  }
  if (cmd === 'action') {
    if (g.phase === 'drive') F.fight(g);
    else if (!F.burst(g)) tell(g.burst ? '过载已开启' : '触发元素反应，充能到 100% 后开启过载');
    return sync();
  }
  if (modal !== 'deck') return;
  if (cmd === 'undo') return undo();
  const u = cell();
  const before =
    (cmd === 'tile' && moving) || ['expand', 'buy', 'up', 'sell', 'el', 'ammo', 'aim'].includes(cmd)
      ? deckState()
      : null;
  switch (cmd) {
    case 'tile':
      if (moving && !F.move(g, moving, n, +b)) return tell('只能移动到同一功能区');
      selected = { c: n, r: +b };
      moving = null;
      break;
    case 'expand':
      if (!F.extend(g, arg)) return tell('零件不足');
      if (arg === 'wide') selected.c++;
      moving = null;
      Sound.play('buy');
      break;
    case 'cancel':
      moving = null;
      break;
    case 'buy':
      if (!F.build(g, selected.c, selected.r, arg)) return tell('零件不足');
      Sound.play('buy');
      break;
    case 'up':
      if (!F.upgrade(g, u)) return tell('零件不足');
      Sound.play('buy');
      break;
    case 'move':
      moving = u;
      break;
    case 'sell':
      F.sell(g, u);
      moving = null;
      break;
    case 'el':
      if (u.kind === 'well') u.pair[n] = +b;
      else u.el = +b;
      break;
    case 'ammo':
      u.ammo = n;
      break;
    case 'aim':
      u.priority = n;
      break;
  }
  if (before) remember(before);
  sync();
  save();
  render();
}
function mix() {
  write('settings', settings);
  Sound.mix(settings);
}
function point(e) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: Art.unproject(g, ((e.clientX - rect.left) / rect.width) * canvas.width),
    y: ((e.clientY - rect.top) / rect.height) * canvas.height - Art.ground(canvas.height),
  };
}
function interactive() {
  return g && !modal && ['drive', 'battle'].includes(g.phase);
}
document.addEventListener('click', (e) => {
  if (suppressClick && e.detail) {
    suppressClick = false;
    return;
  }
  const key = e.target.closest('button')?.dataset.act;
  if (key) act(key);
  else if (e.target.classList.contains('shade') && !['reward', 'win', 'loss'].includes(modal)) back();
});
document.addEventListener('input', (e) => {
  const key = e.target.dataset.key;
  if (!key) return;
  settings[key] = +e.target.value;
  e.target.nextElementSibling.textContent = e.target.value;
  mix();
});
document.addEventListener('pointerdown', () => Sound.init(), { once: true });
canvas.addEventListener('pointermove', (e) => {
  if (!interactive()) return;
  pointer = point(e);
  hover = Art.cellAt(g, pointer.x, pointer.y);
  canvas.style.cursor = hover ? 'pointer' : g.phase === 'battle' ? 'crosshair' : 'default';
});
canvas.addEventListener('pointerleave', () => {
  pointer = hover = null;
});
canvas.addEventListener('contextmenu', (e) => e.preventDefault());
canvas.addEventListener('pointerdown', (e) => {
  if (!interactive() || (e.button !== 0 && e.button !== 2)) return;
  const p = point(e),
    at = Art.cellAt(g, p.x, p.y);
  if (at) {
    if (e.button !== 0) return;
    const existing = F.slot(g, at.c, at.r);
    if (existing) armDrag(e, existing, existing.kind, true);
    else {
      selected = at;
      Sound.play('tap');
      openModal('deck');
    }
  } else if (g.phase === 'battle' && p.x > F.board(g).right - 5) {
    const target = g.foes
      .filter((f) => Math.abs(f.x - p.x) < 15 * f.size && p.y <= f.y + 5 && p.y >= f.y - 38 * f.size)
      .sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0];
    if (e.button === 2 || e.shiftKey) {
      F.focus(g, target?.x ?? p.x, target?.y ?? p.y);
      tell(g.focus ? '集火目标已锁定' : '已解除集火', 0.65);
    } else if (!F.star(g, target?.x ?? p.x, target?.y ?? p.y) && g.focus) tell('集火目标已锁定', 0.7);
  }
});
document.addEventListener('keydown', (e) => {
  if (drag) {
    if (e.code === 'Escape') cancelDrag();
    return;
  }
  if (modal === 'deck' && (e.ctrlKey || e.metaKey) && e.code === 'KeyZ') {
    e.preventDefault();
    return undo();
  }
  if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.code === 'Escape' || e.code === 'KeyP') {
    if (modal && !['reward', 'loss', 'win'].includes(modal)) back();
    else if (interactive()) act('pause');
    return;
  }
  if (modal) return;
  if (e.code === 'Space') {
    e.preventDefault();
    if (interactive()) act('action');
    else if (!g) act('start');
  }
  if (e.code === 'KeyB' && interactive()) act('deck');
  if (e.code === 'KeyQ' && interactive()) act('stars');
  if (e.code === 'KeyR' && interactive()) act('repair');
  if (e.code === 'KeyG' && interactive()) act('guide');
});
window.addEventListener('blur', cancelDrag);
document.addEventListener('visibilitychange', () => {
  if (document.hidden && interactive()) {
    save();
    openModal('pause');
  }
  lastFrame = 0;
});
window.addEventListener('pagehide', () => {
  if (g) save();
});
function dispatch() {
  for (const e of g.events) {
    Art.effect(e, settings.numbers);
    Sound.play(e.type === 'clear' && g.phase === 'win' ? 'win' : e.type, e.key ?? e.a);
    if (e.type === 'hurt') emote(4, 0.72);
    if (e.type === 'shatter' || e.type === 'break') emote(1, 0.7);
    if (e.type === 'burst') emote(2, 1.1);
    if (e.type === 'rescue') tell('紧急充能！星落与过载就绪', 1.7);
    if (e.type === 'clear' || e.type === 'loss') {
      record = Math.max(record, g.wave - (e.type === 'loss' ? 1 : 0));
      write('record', record);
      cancelDrag();
      ui.inert = true;
      if (g.phase === 'win') speed = 1;
      delay = g.phase === 'win' ? 1.8 : 0.87;
    }
  }
  g.events.length = 0;
  if (delay) save();
}
function loop(t) {
  if (density !== window.devicePixelRatio) resize();
  const dt = lastFrame ? Math.min(0.09, (t - lastFrame) / 1000) : 0;
  lastFrame = t;
  clock += dt;
  timer -= dt;
  if (timer <= 0) toast.classList.remove('show');
  if (!g) {
    Sound.setMode('menu');
    Art.title(canvas, clock);
  } else {
    if (!modal) expressionTime -= dt;
    Sound.setMode(modal || delay > 0 ? 'pause' : g.phase, g.wave, g.burst > 0);
    if (interactive() && !drag?.active) {
      acc += dt * speed;
      while (acc >= 1 / 60 && interactive()) {
        F.step(g, 1 / 60);
        acc -= 1 / 60;
      }
      dispatch();
      if ((saveIn -= dt) < 0) {
        saveIn = 3;
        save();
      }
    }
    if (delay > 0 && (delay -= dt) <= 0) {
      sync();
      openModal(g.phase);
    }
    if (!modal && (updateIn -= dt) <= 0) {
      sync();
      updateIn = 0.075;
    }
    Art.play(canvas, g, modal || drag?.active ? 0 : dt * speed, hover, settings.shake, pointer);
  }
  requestAnimationFrame(loop);
}
// Pointer capture keeps a drag alive across grid gaps and outside the panel.
function armDrag(e, u, kind, world) {
  if (drag || e.button !== 0 || !e.isPrimary) return;
  drag = {
    id: e.pointerId,
    x: e.clientX,
    y: e.clientY,
    u,
    kind,
    world,
    active: false,
    origin: e.target,
    info: $('#drop-status')?.textContent,
  };
  e.target.setPointerCapture(e.pointerId);
}
function dropCell(e) {
  if (drag.world) {
    const p = point(e);
    return Art.cellAt(g, p.x, p.y);
  }
  const node = document.elementFromPoint(e.clientX, e.clientY)?.closest('.tile');
  if (!node) return null;
  const [, x, y] = node.dataset.act.split('-');
  return { c: +x, r: +y, node };
}
function legal(at) {
  return (
    at &&
    F.valid(g, at.c, at.r, drag.kind) &&
    (drag.u || (!F.slot(g, at.c, at.r) && g.cash >= F.parts[drag.kind][1]))
  );
}
function previewDrop(e) {
  const d = drag,
    at = dropCell(e);
  d.ghost.style.left = Math.round(e.clientX) + 'px';
  d.ghost.style.top = Math.round(e.clientY) + 'px';
  d.ghost.classList.toggle('invalid', !legal(at));
  if (d.world) {
    hover = legal(at) ? at : null;
    return;
  }
  dialog
    .querySelectorAll('.landing,.blocked,.linked')
    .forEach((el) => el.classList.remove('landing', 'blocked', 'linked'));
  let hint = '移到可用格子上，松开放置';
  if (at) {
    const { c, r, node } = at,
      v = F.slot(g, c, r);
    node.classList.add(legal(at) ? 'landing' : 'blocked');
    if (!legal(at)) hint = !F.valid(g, c, r, d.kind) ? '功能区不匹配' : v ? '该格已有设施' : '零件不足';
    else {
      const u = d.u || { kind: d.kind, lv: 1 },
        moved = { ...u, c, r };
      const projected = { ...g, units: g.units.filter((a) => a !== u && a !== v).concat(moved) };
      if (v && v !== u) projected.units.push({ ...v, c: u.c, r: u.r });
      const rate = Math.round(F.bonus(projected, moved) * 100);
      hint =
        (v && v !== u ? '交换位置' : d.u ? '移动' : '建造') +
        '　' +
        F.parts[d.kind][0] +
        '　' +
        (d.kind === 'boost' ? '增幅四邻 +' + 30 * u.lv + '%' : '相邻加成 +' + rate + '%');
      for (const a of F.near(projected, moved)) {
        const cell = $('[data-act=tile-' + a.c + '-' + a.r + ']');
        cell?.classList.add('linked');
      }
    }
  }
  html('#drop-status', hint);
}
function cancelDrag() {
  if (!drag) return;
  const d = drag;
  drag = null;
  if (d.origin.hasPointerCapture(d.id)) d.origin.releasePointerCapture(d.id);
  d.ghost?.remove();
  hover = null;
  if (d.active) {
    suppressClick = true;
    setTimeout(() => (suppressClick = false), 0);
    for (const el of dialog.querySelectorAll('.tile'))
      el.classList.remove('landing', 'blocked', 'linked', 'invalid', 'source');
    if (d.info && $('#drop-status')) html('#drop-status', d.info);
  }
}
dialog.addEventListener('pointerdown', (e) => {
  if (modal !== 'deck' || moving) return;
  const el = e.target.closest('.tile,.item');
  if (!el) return;
  const [cmd, x, y] = el.dataset.act.split('-');
  if (cmd === 'buy') armDrag(e, null, x, false);
  if (cmd === 'tile') {
    const u = F.slot(g, +x, +y);
    if (u) armDrag(e, u, u.kind, false);
  }
});
document.addEventListener('pointermove', (e) => {
  if (!drag || drag.id !== e.pointerId) return;
  const d = drag;
  if (!d.active) {
    if (Math.hypot(d.x - e.clientX, d.y - e.clientY) < 6) return;
    d.active = true;
    d.ghost = document.createElement('div');
    d.ghost.className = 'ghost';
    d.ghost.innerHTML = d.u ? sprite(d.u) : shopSprite(d.kind);
    document.body.append(d.ghost);
    for (const tile of dialog.querySelectorAll('.tile')) {
      const [, x, y] = tile.dataset.act.split('-');
      tile.classList.toggle('invalid', !legal({ c: +x, r: +y }));
      if (d.u?.c === +x && d.u.r === +y) tile.classList.add('source');
    }
  }
  previewDrop(e);
});
document.addEventListener('pointerup', (e) => {
  if (!drag || drag.id !== e.pointerId) return;
  const d = drag,
    at = dropCell(e),
    ok = legal(at);
  cancelDrag();
  if (!d.active) {
    if (d.world) {
      selected = { c: d.u.c, r: d.u.r };
      Sound.play('tap');
      openModal('deck');
    }
    return;
  }
  if (!ok) {
    if (at) tell('无法放在这里', 0.8);
    return;
  }
  if (!d.world) remember(deckState());
  if (d.u) F.move(g, d.u, at.c, at.r);
  else F.build(g, at.c, at.r, d.kind);
  selected = { c: at.c, r: at.r };
  Sound.play('buy');
  save();
  sync();
  if (!d.world) workshop();
});
document.addEventListener('pointercancel', cancelDrag);
Sound.mix(settings);
menu();
requestAnimationFrame(loop);
