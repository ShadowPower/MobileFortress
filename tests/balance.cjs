// Reproducible runs. No edits to inventory, enemy health or perk offers.
const F = require('../src/engine.js');
const runs = Number(process.argv[2]) || 12;
const actions =
  process.argv.length > 3
    ? process.argv.slice(3)
    : ['regular', 'idle', 'builder', 'active', 'normal', 'blizzard', 'lightning', 'acid', 'void', 'rail', 'mixed'];
function simulate(strategy, seed, waves) {
  const g = F.start(seed, Number(process.env.KIT || 0), !!process.env.HARD);
  const main = g.units[4].el,
    secondary = g.units[3].el;
  let score = 0,
    dmg = 0,
    starCount = 0,
    interrupts = 0,
    bursts = 0,
    spent = 0,
    minAmmo = 99,
    seconds = 0;
  let clean = 0;
  const active = !['idle', 'builder'].includes(strategy);
  const element = { blizzard: 0, lightning: 2, acid: 3, void: 4 }[strategy];
  for (let wave = 1; wave <= F.finalWave; wave++) {
    if (strategy !== 'idle') {
      const [recycler, press, well, rapid, heavy] = g.units;
      const buy = (k) => {
        if (k && k.lv < 4 && F.upgrade(g, k)) spent++;
      };
      const add = (c, r, k, el) => {
        c += g.cols / 2;
        if (F.build(g, c, r, k)) {
          const u = F.slot(g, c, r);
          if (F.isGun(u)) u.el = el === 0 ? main : el === 1 ? secondary : el;
          if (k === 'well') u.pair = [main, secondary];
          spent++;
        }
      };
      if (element !== undefined) {
        well.pair = [1, element];
        heavy.el = element;
      }
      if (g.hp < g.max - 70) F.repair(g);
      if (strategy === 'regular') {
        if (wave >= 2) add(0, 0, seed % 2 ? 'fan' : 'cannon', 0);
        if (wave >= 5) add(0, 2, seed % 3 ? 'rail' : 'rapid', 1);
        if (wave >= 7) add(-2, 1, 'well');
        if (wave >= 8) add(-2, 0, 'press');
        if (wave >= 11) add(1, 0, 'missile', 0);
        if (wave >= 14) add(1, 2, 'cannon', 1);
        if (wave >= 17) add(-2, 2, 'medic');
      } else if (strategy === 'normal') {
        if (wave >= 2) add(0, 0, 'fan', 0);
        if (wave >= 5) add(0, 2, 'rail', 1);
        if (wave >= 7) add(-2, 1, 'well');
        if (wave >= 8) add(-2, 0, 'press');
        if (wave >= 10) add(1, 0, 'missile', 0);
        if (wave >= 12) add(1, 2, 'cannon', 1);
        if (wave >= 15) add(-1, 2, 'boost');
        if (wave >= 17) add(-2, 2, 'medic');
        if (wave >= 18) add(2, 1, 'rail', 0);
      } else if (strategy === 'mixed') {
        add(0, 2, 'rail', 3);
        add(-1, 2, 'well');
        add(0, 0, 'fan', 2);
        const v = F.slot(g, g.cols / 2 - 1, 2);
        if (v) v.pair = [2, 3];
      } else if (strategy === 'rail') {
        add(0, 2, 'rail', 0);
        add(0, 0, 'rail', 1);
      } else if (element !== undefined) {
        add(0, 2, 'cannon', element);
        add(0, 0, 'rapid', 1);
      }
      if (press.lv < 3) buy(press);
      if (well.lv < 3) buy(well);
      for (let v of g.units.filter(F.isGun)) buy(v);
      if (strategy === 'mixed') {
        if (wave >= 6) add(-2, 1, 'boost');
        if (wave >= 8) add(1, 2, 'missile', 1);
      }
      if (g.cash > 180) {
        buy(press);
        buy(well);
      }
    }
    const stats = waves[wave - 1];
    stats.entered++;
    stats.pressure += g.pressure;
    let t = 0;
    for (; t < 60 * 95 && ['drive', 'battle'].includes(g.phase); t++) {
      if (active && g.phase === 'battle') {
        const boss = g.foes.find((f) => f.boss);
        if (t % (strategy === 'regular' ? 162 : strategy === 'normal' ? 72 : 15) === 0) {
          if (boss?.cast > 0.4 && g.stars >= 1) {
            if (F.star(g, boss.x, boss.y)) starCount++;
          } else if (g.foes.length >= 4 && g.stars >= (strategy === 'normal' ? 1.25 : 1.7)) {
            const first = g.foes.find((f) => f.x < 500);
            if (first && F.star(g, first.x, first.y)) starCount++;
          }
          if ((boss || g.foes.length > 3) && F.burst(g)) bursts++;
          if (g.hp < g.max - 80) F.repair(g);
        }
      }
      const before = g.hp;
      F.step(g, 1 / 60);
      for (const e of g.events) {
        if (e.type === 'break') interrupts++;
        if (e.type === 'warn') stats.casts++;
      }
      g.events.length = 0;
      dmg += Math.max(0, before - g.hp);
      if (g.phase === 'battle') {
        minAmmo = Math.min(minAmmo, ...g.units.filter(F.isGun).map((u) => g.ammo[u.ammo]));
        seconds += 1 / 60;
      }
    }
    stats.damage += g.damageTaken;
    if (g.phase === 'loss') break;
    if (t === 60 * 95) throw Error('wave timed out');
    if (!g.damageTaken) {
      clean++;
      stats.clean++;
    }
    score++;
    if (g.phase === 'win') break;
    const priority = ['twin', 'mix', 'force', 'nova', 'haste', 'cash', 'prod', 'armor'];
    if (
      strategy !== 'regular' &&
      strategy !== 'normal' &&
      active &&
      g.reroll &&
      !g.choices.some((k) => priority.slice(0, 4).includes(k))
    ) {
      F.reroll(g);
    }
    F.reward(
      g,
      strategy === 'regular' && wave % 2
        ? g.choices[0]
        : active
          ? priority.find((k) => g.choices.includes(k)) || g.choices[0]
          : g.choices[0],
      !!process.env.DETOUR
    );
  }
  return {
    score,
    clean,
    hp: g.hp,
    dmg,
    starCount,
    interrupts,
    bursts,
    spent,
    minAmmo,
    seconds,
    react: g.react,
    cash: g.cash,
  };
}
const table = {};
for (const strategy of actions) {
  const waves = F.levels.map(() => ({ entered: 0, clean: 0, damage: 0, pressure: 0, casts: 0 }));
  const list = Array.from({ length: runs }, (_, i) =>
    simulate(strategy, i + Number(process.env.OFFSET || 0), waves)
  );
  if (process.env.WAVES) {
    console.log(strategy);
    console.table(
      waves
        .filter((v) => v.entered)
        .map((v, i) => ({
          wave: i + 1,
          entered: v.entered,
          clean: v.clean,
          avgDamage: +(v.damage / v.entered).toFixed(1),
          avgPressure: +(v.pressure / v.entered).toFixed(1),
          casts: v.casts,
        }))
    );
  }
  if (process.env.TRACE)
    console.log(strategy, list.map((t) => (t.score === 24 ? 'W' + t.hp : t.score + 1)).join(','));
  const avg = (k) => +(list.reduce((a, r) => a + r[k], 0) / runs).toFixed(1);
  table[strategy] = {
    wins: list.filter((x) => x.score === F.finalWave).length,
    ...Object.fromEntries(Object.keys(list[0]).map((k) => [k, avg(k)])),
  };
}
console.table(table);
